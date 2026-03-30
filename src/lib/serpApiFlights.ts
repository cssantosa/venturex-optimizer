import { transferPartners, type TransferPartner } from "@/data/transferPartners";
import type { FlightWithValues } from "@/data/mockFlights";
import { supabase } from "@/integrations/supabase/client";

type Cabin = "economy" | "business" | "first";
type TripType = "one_way" | "round_trip";
type StopsPreference = "any" | "nonstop" | "up_to_1";
type AwardObservation = { milesRequired: number; taxesAndFees: number };
type PartnerValuationMap = Map<
  string,
  {
    transferMultiplier: number;
    cppMin: number;
    cppMax: number;
  }
>;
type AwardObservationMap = Map<string, AwardObservation>;

let partnerValuationCache: Partial<Record<Cabin, { expiresAt: number; values: PartnerValuationMap }>> = {};
const PARTNER_CACHE_TTL_MS = 5 * 60 * 1000;

const airlineNameToPartnerCode: Record<string, string> = {
  "British Airways": "BA",
  "Turkish Airlines": "TK",
  "Air France": "AF",
  "KLM": "AF",
  "Singapore Airlines": "SQ",
  "Cathay Pacific": "CX",
  Emirates: "EK",
  "Qatar Airways": "QR",
  Avianca: "AV",
  Etihad: "EY",
  Ethiopian: "ET",
  Finnair: "AY",
};

function cabinFromSerpApi(value?: string): Cabin {
  const normalized = (value || "").toLowerCase();
  if (normalized.includes("first")) return "first";
  if (normalized.includes("business")) return "business";
  return "economy";
}

function buildPartnerValuesWithMap(
  cashPrice: number,
  airlineName: string,
  valuationMap: PartnerValuationMap,
  awardObservationMap?: AwardObservationMap,
) {
  const partnerCode = airlineNameToPartnerCode[airlineName];
  const primaryPartner =
    transferPartners.find((partner) => partner.code === partnerCode) || transferPartners[0];

  const candidates: TransferPartner[] = [primaryPartner, ...transferPartners]
    .filter((partner, index, arr) => arr.findIndex((item) => item.id === partner.id) === index)
    .slice(0, 4);

  return candidates
    .map((partner) => {
      const dbValue = valuationMap.get(partner.code);
      const effectiveTransferRate = dbValue?.transferMultiplier ?? 1;
      const cppMin = dbValue?.cppMin ?? 1.1;
      const cppMax = dbValue?.cppMax ?? 1.6;
      const modeledCpp = Math.max(1.0, (cppMin + cppMax) / 2);
      const observation = awardObservationMap?.get(partner.code);
      let milesRequired = 0;
      let centsPerPoint = 0;
      let valueSource: "observed_award" | "modeled" = "modeled";

      if (observation && observation.milesRequired > 0) {
        milesRequired = Math.ceil(observation.milesRequired / Math.max(effectiveTransferRate, 0.01));
        const netCashPrice = Math.max(0, cashPrice - observation.taxesAndFees);
        centsPerPoint = milesRequired > 0 ? (netCashPrice * 100) / milesRequired : 0;
        valueSource = "observed_award";
      } else {
        centsPerPoint = modeledCpp;
        milesRequired = Math.ceil((cashPrice * 100) / Math.max(centsPerPoint, 0.01));
      }

      return {
        partner: {
          ...partner,
          bonusPercent: partner.bonusPercent,
        },
        milesRequired,
        effectiveRatio: Number(effectiveTransferRate.toFixed(4)),
        centsPerPoint: Number(centsPerPoint.toFixed(2)),
        valueSource,
      };
    })
    .sort((a, b) => b.centsPerPoint - a.centsPerPoint);
}

function parseRatio(ratio: string): { ratioNum: number; ratioDen: number } {
  const [numRaw, denRaw] = ratio.split(":");
  const num = Number(numRaw);
  const den = Number(denRaw);
  if (!Number.isFinite(num) || !Number.isFinite(den) || num <= 0 || den <= 0) {
    return { ratioNum: 1, ratioDen: 1 };
  }
  return { ratioNum: num, ratioDen: den };
}

function buildFallbackPartnerValuationMap(cabin: Cabin): PartnerValuationMap {
  const defaultCppByCabin: Record<Cabin, { min: number; max: number }> = {
    economy: { min: 1.0, max: 1.4 },
    business: { min: 1.3, max: 2.2 },
    first: { min: 1.5, max: 2.8 },
  };
  const map: PartnerValuationMap = new Map();
  for (const partner of transferPartners) {
    const { ratioNum, ratioDen } = parseRatio(partner.ratio);
    const transferMultiplier = (ratioDen / ratioNum) * (1 + (partner.bonusPercent ?? 0) / 100);
    map.set(partner.code, {
      transferMultiplier,
      cppMin: defaultCppByCabin[cabin].min,
      cppMax: defaultCppByCabin[cabin].max,
    });
  }
  return map;
}

async function getPartnerValuationMap(
  cabin: Cabin,
): Promise<{ map: PartnerValuationMap; source: "supabase" | "fallback" }> {
  const now = Date.now();
  if (partnerValuationCache[cabin] && partnerValuationCache[cabin]!.expiresAt > now) {
    return { map: partnerValuationCache[cabin]!.values, source: "supabase" };
  }

  const fallback = buildFallbackPartnerValuationMap(cabin);
  const { data: ranges, error } = await supabase
    .from("partner_value_ranges")
    .select("partner_code, cpp_min, cpp_max, transfer_multiplier")
    .eq("active", true);

  if (error || !ranges?.length) {
    return { map: fallback, source: "fallback" };
  }

  const result: PartnerValuationMap = new Map();
  for (const row of ranges as Array<{
    partner_code: string;
    cpp_min: number;
    cpp_max: number;
    transfer_multiplier: number;
  }>) {
    result.set(row.partner_code, {
      transferMultiplier: Number(row.transfer_multiplier || 1),
      cppMin: Number(row.cpp_min || 1.0),
      cppMax: Number(row.cpp_max || 1.5),
    });
  }

  partnerValuationCache[cabin] = {
    values: result,
    expiresAt: now + PARTNER_CACHE_TTL_MS,
  };
  return { map: result, source: "supabase" };
}

async function getAwardObservationMap(
  origin: string,
  destination: string,
  cabin: Cabin,
): Promise<AwardObservationMap | null> {
  const { data, error } = await supabase
    .from("award_price_observations")
    .select("partner_code, origin, destination, cabin, miles_required, taxes_and_fees")
    .eq("origin", origin)
    .eq("destination", destination)
    .eq("cabin", cabin);

  if (error || !data) return null;
  const map: AwardObservationMap = new Map();
  for (const row of data as Array<{
    partner_code: string;
    miles_required: number;
    taxes_and_fees: number | null;
  }>) {
    map.set(row.partner_code, {
      milesRequired: Number(row.miles_required || 0),
      taxesAndFees: Number(row.taxes_and_fees || 0),
    });
  }
  return map;
}

export interface LiveSearchDebug {
  requestContext: {
    supabaseUrlPresent: boolean;
    origin: string;
    destination: string;
    cabin: Cabin;
    outboundDate: string;
    returnDate?: string;
    tripType?: TripType;
    stopsPreference?: StopsPreference;
    connectingAirports?: string[];
  };
  invokeErrorMessage?: string;
  directStatus?: number;
  directBody?: string;
  providerError?: string;
  providerStatus?: number;
  returnedOffers?: number;
}

export async function searchSerpApiFlights(
  origin: string,
  destination: string,
  cabin: Cabin,
  outboundDate: string,
  tripType: TripType,
  returnDate: string | undefined,
  stopsPreference: StopsPreference,
  connectingAirports: string[] = [],
): Promise<FlightWithValues[]> {
  const debug: LiveSearchDebug = {
    requestContext: {
      supabaseUrlPresent: Boolean(import.meta.env.VITE_SUPABASE_URL),
      origin,
      destination,
      cabin,
      outboundDate,
      returnDate,
      tripType,
      stopsPreference,
      connectingAirports,
    },
  };
  const { map: partnerValuationMap, source: partnerValuationSource } = await getPartnerValuationMap(cabin);
  const awardObservationMap = await getAwardObservationMap(origin, destination, cabin);

  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? import.meta.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ??
    import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      `Missing Supabase URL/key for function call | debug=${JSON.stringify(debug)}`,
    );
  }
  if (!supabaseAnonKey) {
    throw new Error(
      `Missing VITE_SUPABASE_ANON_KEY for function authorization | debug=${JSON.stringify(debug)}`,
    );
  }

  const response = await fetch(`${supabaseUrl}/functions/v1/serpapi-flight-search`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
    },
    body: JSON.stringify({
      origin,
      destination,
      cabin,
      outboundDate,
      returnDate,
      tripType,
      stopsPreference,
    }),
  });

  debug.directStatus = response.status;
  const rawBody = await response.text();
  debug.directBody = rawBody;

  let data: any = null;
  try {
    data = rawBody ? JSON.parse(rawBody) : null;
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(`Function HTTP ${response.status} | debug=${JSON.stringify(debug)}`);
  }
  if (!data || data.ok === false || data.error) {
    debug.providerError = data?.error;
    debug.providerStatus = data?.providerStatus;
    const detail = data?.providerStatus ? `${data.error} (provider status ${data.providerStatus})` : data?.error;
    throw new Error(
      `${detail || "No data returned from serpapi-flight-search function"} | debug=${JSON.stringify(debug)}`,
    );
  }

  const includeConnectingAirportCodes = connectingAirports.map((item) => item.trim().toUpperCase()).filter(Boolean);
  const offers = [...(data.best_flights || []), ...(data.other_flights || [])].filter((offer: any) => {
    if (!includeConnectingAirportCodes.length) return true;
    const flights = offer.flights || [];
    if (flights.length <= 1) return false;
    const stopCodes = flights
      .slice(0, -1)
      .map((segment: any) => segment?.arrival_airport?.id)
      .filter(Boolean);
    return stopCodes.some((code: string) => includeConnectingAirportCodes.includes(code));
  });
  debug.returnedOffers = offers.length;
  if (partnerValuationSource === "fallback") {
    debug.providerError = debug.providerError
      ? `${debug.providerError} | partner valuation fallback enabled`
      : "partner valuation fallback enabled";
  }

  return offers.slice(0, 10).map((offer: any, index: number) => {
    const firstLeg = offer.flights?.[0] || {};
    const lastLeg = offer.flights?.[offer.flights.length - 1] || firstLeg;
    const mappedLegs = (offer.flights || []).map((segment: any) => ({
      from: segment?.departure_airport?.id || "--",
      to: segment?.arrival_airport?.id || "--",
      departureTime: segment?.departure_airport?.time || "--",
      arrivalTime: segment?.arrival_airport?.time || "--",
    }));
    const airlineName = firstLeg.airline || "Unknown Airline";
    const price = Number(offer.price || 0);
    const parsedCabin = cabinFromSerpApi(firstLeg.travel_class) || cabin;
    const stops = Math.max((offer.flights?.length || 1) - 1, 0);

    return {
      id: `live-${origin}-${destination}-${index}`,
      airline: airlineName,
      flightNumber: firstLeg.flight_number ? `${firstLeg.airline} ${firstLeg.flight_number}` : "N/A",
      origin: firstLeg.departure_airport?.id || origin.toUpperCase(),
      originCity: firstLeg.departure_airport?.name || origin.toUpperCase(),
      destination: lastLeg.arrival_airport?.id || destination.toUpperCase(),
      destinationCity: lastLeg.arrival_airport?.name || destination.toUpperCase(),
      departureTime: firstLeg.departure_airport?.time || "--",
      arrivalTime: lastLeg.arrival_airport?.time || "--",
      duration: formatDurationMinutes(offer.total_duration),
      stops,
      cabin: parsedCabin,
      cashPrice: price,
      legs: mappedLegs,
      partnerValues: buildPartnerValuesWithMap(
        price,
        airlineName,
        partnerValuationMap,
        awardObservationMap ?? undefined,
      ),
    };
  });
}

function formatDurationMinutes(value: unknown): string {
  const minutes = Number(value);
  if (!Number.isFinite(minutes) || minutes <= 0) return "--";
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours <= 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}
