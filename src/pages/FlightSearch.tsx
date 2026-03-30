import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import { FlightSearchForm } from "@/components/FlightSearchForm";
import { FlightResultCard } from "@/components/FlightResultCard";
import { searchFlights, type FlightWithValues } from "@/data/mockFlights";
import { searchSerpApiFlights } from "@/lib/serpApiFlights";
import { resolveAirportCode } from "@/data/airportLookup";

const FlightSearch = () => {
  const [results, setResults] = useState<FlightWithValues[]>([]);
  const [searched, setSearched] = useState(false);
  const [route, setRoute] = useState({
    origin: "",
    destination: "",
    cabin: "",
    outboundDate: "",
    tripType: "one_way" as "one_way" | "round_trip",
    returnDate: "",
    stopsPreference: "any" as "any" | "nonstop" | "up_to_1",
    connectingAirports: [] as string[],
    maxDurationHours: 24,
    maxPrice: 3000,
    originLabel: "",
    destinationLabel: "",
  });
  const [isSearching, setIsSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState("");
  const [debugDetail, setDebugDetail] = useState("");

  const dedupeFlights = (flights: FlightWithValues[]): FlightWithValues[] => {
    const seen = new Set<string>();
    const result: FlightWithValues[] = [];
    for (const flight of flights) {
      const key = [
        flight.airline,
        flight.flightNumber,
        flight.origin,
        flight.destination,
        flight.departureTime,
        flight.arrivalTime,
        flight.cashPrice,
      ].join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(flight);
    }
    return result;
  };

  const applyClientFilters = (
    flights: FlightWithValues[],
    maxDurationHours: number,
    maxPrice: number,
  ): FlightWithValues[] => {
    return flights.filter((flight) => {
      const durationMatch = /(\d+)h(?:\s+(\d+)m)?/.exec(flight.duration);
      const durationMinutes = durationMatch
        ? Number(durationMatch[1]) * 60 + Number(durationMatch[2] || 0)
        : Number.POSITIVE_INFINITY;
      return durationMinutes <= maxDurationHours * 60 && flight.cashPrice <= maxPrice;
    });
  };

  const handleSearch = async (
    origin: string,
    destination: string,
    cabin: "economy" | "business" | "first",
    outboundDate: string,
    tripType: "one_way" | "round_trip",
    returnDate?: string,
    stopsPreference: "any" | "nonstop" | "up_to_1" = "any",
    connectingAirports: string[] = [],
    maxDurationHours: number = 24,
    maxPrice: number = 3000,
    originAlternatives: string[] = [],
    destinationAlternatives: string[] = [],
  ) => {
    setIsSearching(true);
    setSearchMessage("");
    setDebugDetail("");
    try {
      const originCodes = (originAlternatives.length ? originAlternatives : [origin]).slice(0, 2);
      const destinationCodes = (destinationAlternatives.length ? destinationAlternatives : [destination]).slice(0, 2);
      const routePairs = originCodes.flatMap((o) => destinationCodes.map((d) => ({ o, d })));

      const liveSearchResults = await Promise.all(
        routePairs.map(({ o, d }) =>
          searchSerpApiFlights(
            o,
            d,
            cabin,
            outboundDate,
            tripType,
            returnDate,
            stopsPreference,
            connectingAirports,
          ).catch(() => []),
        ),
      );
      const mergedLiveFlights = dedupeFlights(liveSearchResults.flat());
      const durationFiltered = applyClientFilters(mergedLiveFlights, maxDurationHours, maxPrice);
      if (durationFiltered.length > 0) {
        setResults(durationFiltered);
        setSearchMessage(
          routePairs.length > 1
            ? `Showing live SerpAPI results across ${routePairs.length} metro airport combinations.`
            : "Showing live SerpAPI results.",
        );
      } else {
        const fallbackFlights = routePairs.flatMap(({ o, d }) => searchFlights(o, d, cabin));
        const fallback = applyClientFilters(dedupeFlights(fallbackFlights), maxDurationHours, maxPrice);
        setResults(fallback);
        setSearchMessage(
          routePairs.length > 1
            ? `No live metro results found; showing mock fallback data for ${routePairs.length} airport combinations.`
            : "No live results found; showing mock fallback data.",
        );
      }
    } catch (error) {
      const fallback = applyClientFilters(searchFlights(origin, destination, cabin), maxDurationHours, maxPrice);
      setResults(fallback);
      const reason = error instanceof Error ? error.message : "Unknown SerpAPI error";
      setSearchMessage(`Live search unavailable (${reason}). Showing mock fallback data.`);
      if (typeof reason === "string" && reason.includes("| debug=")) {
        const [, debug] = reason.split("| debug=");
        setDebugDetail(debug || "");
      }
    } finally {
      setIsSearching(false);
      setSearched(true);
      setRoute({
        origin,
        destination,
        cabin,
        outboundDate,
        tripType,
        returnDate: returnDate || "",
        stopsPreference,
        connectingAirports,
        maxDurationHours,
        maxPrice,
        originLabel: resolveAirportCode(origin)?.matchedLabel || origin,
        destinationLabel: resolveAirportCode(destination)?.matchedLabel || destination,
      });
    }
  };

  // Scroll reveal
  const resultsRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!searched) return;
    setVisible(false);
    const timer = setTimeout(() => setVisible(true), 50);
    return () => clearTimeout(timer);
  }, [results, searched]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-primary px-4 py-6 text-primary-foreground sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <Link
            to="/"
            className="mb-4 inline-flex items-center gap-1.5 text-sm text-primary-foreground/60 transition-colors hover:text-primary-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Transfer Partners
          </Link>
          <h1 className="font-display text-2xl font-bold sm:text-3xl">
            <Search className="mr-2 inline-block h-6 w-6 text-primary-foreground/50" />
            Flight Search
          </h1>
          <p className="mt-1 text-sm text-primary-foreground/60">
            Find flights and compare Capital One transfer values
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <FlightSearchForm onSearch={handleSearch} isSearching={isSearching} />

        {searched && (
          <div ref={resultsRef} className="mt-10">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-foreground">
                {results.length} flight{results.length !== 1 ? "s" : ""} found
                <span className="ml-2 text-sm font-normal text-muted-foreground">
                  {route.originLabel || route.origin} → {route.destinationLabel || route.destination} · {route.cabin}
                  {route.outboundDate ? ` · ${route.outboundDate}` : ""}
                  {route.tripType === "round_trip" && route.returnDate ? ` → ${route.returnDate}` : ""}
                  {route.stopsPreference !== "any" ? ` · ${route.stopsPreference}` : ""}
                  {route.connectingAirports.length ? ` · via ${route.connectingAirports.join(", ")}` : ""}
                  {route.maxDurationHours ? ` · <=${route.maxDurationHours}h` : ""}
                  {route.maxPrice ? ` · <=$${route.maxPrice}` : ""}
                </span>
              </h2>
            </div>
            {searchMessage && (
              <p className="mb-4 rounded-md border border-border bg-muted px-3 py-2 text-sm text-muted-foreground">
                {searchMessage}
              </p>
            )}
            {debugDetail && (
              <pre className="mb-4 overflow-x-auto rounded-md border border-border bg-card px-3 py-2 text-xs text-foreground">
                {debugDetail}
              </pre>
            )}

            {results.length > 0 ? (
              <div className="space-y-4">
                {results.map((flight, i) => (
                  <FlightResultCard
                    key={flight.id}
                    flight={flight}
                    style={{
                      opacity: visible ? 1 : 0,
                      animation: visible
                        ? `fade-up 0.6s cubic-bezier(0.16,1,0.3,1) ${80 * i}ms forwards`
                        : "none",
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-card px-6 py-16 text-center">
                <p className="text-lg font-medium text-foreground">No flights found for this route</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try one of the popular routes above — mock data covers JFK↔LHR, LAX↔NRT, SFO↔CDG, ORD↔DXB, MIA↔GRU
                </p>
              </div>
            )}
          </div>
        )}

        <footer className="mt-16 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          Mock data for demo purposes. Prices and availability are illustrative. Connect your live data provider for production results.
        </footer>
      </main>
    </div>
  );
};

export default FlightSearch;
