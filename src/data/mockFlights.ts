import { type TransferPartner, transferPartners } from "@/data/transferPartners";

export interface MockFlight {
  id: string;
  airline: string;
  flightNumber: string;
  origin: string;
  originCity: string;
  destination: string;
  destinationCity: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  cabin: "economy" | "business" | "first";
  cashPrice: number; // USD
  legs?: {
    from: string;
    to: string;
    departureTime: string;
    arrivalTime: string;
  }[];
}

export interface FlightWithValues extends MockFlight {
  partnerValues: {
    partner: TransferPartner;
    milesRequired: number;
    effectiveRatio: number;
    centsPerPoint: number;
    valueSource?: "observed_award" | "modeled";
  }[];
}

// Approximate miles needed per cabin class for popular routes (simplified)
const milesEstimates: Record<string, Record<string, { economy: number; business: number; first: number }>> = {
  "JFK-LHR": {
    BA: { economy: 13000, business: 60000, first: 85000 },
    AV: { economy: 22000, business: 63000, first: 87000 },
    TK: { economy: 15000, business: 45000, first: 70000 },
    AF: { economy: 18000, business: 53000, first: 80000 },
    SQ: { economy: 22000, business: 56000, first: 86000 },
  },
  "LAX-NRT": {
    SQ: { economy: 20000, business: 56000, first: 86000 },
    CX: { economy: 20000, business: 50000, first: 67500 },
    AV: { economy: 25000, business: 63000, first: 87000 },
    TK: { economy: 17500, business: 47500, first: 72500 },
    AF: { economy: 25000, business: 58000, first: 85000 },
  },
  "SFO-CDG": {
    AF: { economy: 18000, business: 53000, first: 80000 },
    AV: { economy: 22000, business: 63000, first: 87000 },
    TK: { economy: 15000, business: 45000, first: 70000 },
    BA: { economy: 13000, business: 60000, first: 85000 },
    TP: { economy: 20000, business: 51500, first: 75000 },
  },
  "ORD-DXB": {
    EK: { economy: 27500, business: 72500, first: 102500 },
    EY: { economy: 25000, business: 62000, first: 90000 },
    TK: { economy: 17500, business: 47500, first: 72500 },
    QR: { economy: 25000, business: 70000, first: 95000 },
    AV: { economy: 27000, business: 70000, first: 95000 },
  },
  "MIA-GRU": {
    AV: { economy: 15000, business: 45000, first: 65000 },
    AF: { economy: 20000, business: 55000, first: 80000 },
    ET: { economy: 22000, business: 51000, first: 75000 },
    BA: { economy: 15000, business: 50000, first: 72000 },
    TK: { economy: 17500, business: 47500, first: 70000 },
  },
};

export const popularRoutes = [
  { origin: "JFK", originCity: "New York", destination: "LHR", destinationCity: "London" },
  { origin: "LAX", originCity: "Los Angeles", destination: "NRT", destinationCity: "Tokyo" },
  { origin: "SFO", originCity: "San Francisco", destination: "CDG", destinationCity: "Paris" },
  { origin: "ORD", originCity: "Chicago", destination: "DXB", destinationCity: "Dubai" },
  { origin: "MIA", originCity: "Miami", destination: "GRU", destinationCity: "São Paulo" },
];

const mockFlights: MockFlight[] = [
  // JFK-LHR
  { id: "f1", airline: "British Airways", flightNumber: "BA 178", origin: "JFK", originCity: "New York", destination: "LHR", destinationCity: "London", departureTime: "7:30 PM", arrivalTime: "7:15 AM+1", duration: "6h 45m", stops: 0, cabin: "economy", cashPrice: 487 },
  { id: "f2", airline: "British Airways", flightNumber: "BA 178", origin: "JFK", originCity: "New York", destination: "LHR", destinationCity: "London", departureTime: "7:30 PM", arrivalTime: "7:15 AM+1", duration: "6h 45m", stops: 0, cabin: "business", cashPrice: 3842 },
  { id: "f3", airline: "Turkish Airlines", flightNumber: "TK 2", origin: "JFK", originCity: "New York", destination: "LHR", destinationCity: "London", departureTime: "11:00 PM", arrivalTime: "2:40 PM+1", duration: "12h 40m", stops: 1, cabin: "economy", cashPrice: 398 },
  { id: "f4", airline: "Turkish Airlines", flightNumber: "TK 2", origin: "JFK", originCity: "New York", destination: "LHR", destinationCity: "London", departureTime: "11:00 PM", arrivalTime: "2:40 PM+1", duration: "12h 40m", stops: 1, cabin: "business", cashPrice: 2650 },
  { id: "f5", airline: "Air France", flightNumber: "AF 9", origin: "JFK", originCity: "New York", destination: "LHR", destinationCity: "London", departureTime: "5:45 PM", arrivalTime: "10:30 AM+1", duration: "9h 45m", stops: 1, cabin: "business", cashPrice: 3120 },
  // LAX-NRT
  { id: "f6", airline: "Singapore Airlines", flightNumber: "SQ 37", origin: "LAX", originCity: "Los Angeles", destination: "NRT", destinationCity: "Tokyo", departureTime: "12:05 PM", arrivalTime: "4:45 PM+1", duration: "11h 40m", stops: 0, cabin: "economy", cashPrice: 712 },
  { id: "f7", airline: "Singapore Airlines", flightNumber: "SQ 37", origin: "LAX", originCity: "Los Angeles", destination: "NRT", destinationCity: "Tokyo", departureTime: "12:05 PM", arrivalTime: "4:45 PM+1", duration: "11h 40m", stops: 0, cabin: "business", cashPrice: 5280 },
  { id: "f8", airline: "Cathay Pacific", flightNumber: "CX 883", origin: "LAX", originCity: "Los Angeles", destination: "NRT", destinationCity: "Tokyo", departureTime: "1:30 PM", arrivalTime: "8:10 PM+1", duration: "14h 40m", stops: 1, cabin: "business", cashPrice: 4150 },
  { id: "f9", airline: "Turkish Airlines", flightNumber: "TK 10", origin: "LAX", originCity: "Los Angeles", destination: "NRT", destinationCity: "Tokyo", departureTime: "9:20 PM", arrivalTime: "8:00 AM+2", duration: "18h 40m", stops: 1, cabin: "economy", cashPrice: 545 },
  // SFO-CDG
  { id: "f10", airline: "Air France", flightNumber: "AF 85", origin: "SFO", originCity: "San Francisco", destination: "CDG", destinationCity: "Paris", departureTime: "3:30 PM", arrivalTime: "11:05 AM+1", duration: "10h 35m", stops: 0, cabin: "economy", cashPrice: 520 },
  { id: "f11", airline: "Air France", flightNumber: "AF 85", origin: "SFO", originCity: "San Francisco", destination: "CDG", destinationCity: "Paris", departureTime: "3:30 PM", arrivalTime: "11:05 AM+1", duration: "10h 35m", stops: 0, cabin: "business", cashPrice: 4100 },
  { id: "f12", airline: "TAP Portugal", flightNumber: "TP 237", origin: "SFO", originCity: "San Francisco", destination: "CDG", destinationCity: "Paris", departureTime: "10:50 PM", arrivalTime: "5:20 PM+1", duration: "13h 30m", stops: 1, cabin: "economy", cashPrice: 445 },
  // ORD-DXB
  { id: "f13", airline: "Emirates", flightNumber: "EK 236", origin: "ORD", originCity: "Chicago", destination: "DXB", destinationCity: "Dubai", departureTime: "9:15 PM", arrivalTime: "7:05 PM+1", duration: "12h 50m", stops: 0, cabin: "economy", cashPrice: 780 },
  { id: "f14", airline: "Emirates", flightNumber: "EK 236", origin: "ORD", originCity: "Chicago", destination: "DXB", destinationCity: "Dubai", departureTime: "9:15 PM", arrivalTime: "7:05 PM+1", duration: "12h 50m", stops: 0, cabin: "business", cashPrice: 6200 },
  { id: "f15", airline: "Qatar Airways", flightNumber: "QR 728", origin: "ORD", originCity: "Chicago", destination: "DXB", destinationCity: "Dubai", departureTime: "8:00 PM", arrivalTime: "9:30 PM+1", duration: "16h 30m", stops: 1, cabin: "business", cashPrice: 5400 },
  // MIA-GRU
  { id: "f16", airline: "Avianca", flightNumber: "AV 254", origin: "MIA", originCity: "Miami", destination: "GRU", destinationCity: "São Paulo", departureTime: "10:00 PM", arrivalTime: "8:30 AM+1", duration: "8h 30m", stops: 0, cabin: "economy", cashPrice: 420 },
  { id: "f17", airline: "Avianca", flightNumber: "AV 254", origin: "MIA", originCity: "Miami", destination: "GRU", destinationCity: "São Paulo", departureTime: "10:00 PM", arrivalTime: "8:30 AM+1", duration: "8h 30m", stops: 0, cabin: "business", cashPrice: 2850 },
  { id: "f18", airline: "British Airways", flightNumber: "BA 248", origin: "MIA", originCity: "Miami", destination: "GRU", destinationCity: "São Paulo", departureTime: "6:30 PM", arrivalTime: "9:00 AM+1", duration: "12h 30m", stops: 1, cabin: "economy", cashPrice: 510 },
];

function getPartnerCode(airlineName: string): string | null {
  const map: Record<string, string> = {
    "British Airways": "BA",
    "Turkish Airlines": "TK",
    "Air France": "AF",
    "Singapore Airlines": "SQ",
    "Cathay Pacific": "CX",
    "TAP Portugal": "TP",
    "Emirates": "EK",
    "Qatar Airways": "QR",
    "Avianca": "AV",
    "Etihad": "EY",
    "Ethiopian Airlines": "ET",
  };
  return map[airlineName] || null;
}

export function searchFlights(
  origin: string,
  destination: string,
  cabin?: "economy" | "business" | "first"
): FlightWithValues[] {
  const routeKey = `${origin}-${destination}`;
  const routeMiles = milesEstimates[routeKey];

  const flights = mockFlights.filter(
    (f) =>
      f.origin === origin &&
      f.destination === destination &&
      (!cabin || f.cabin === cabin)
  );

  return flights.map((flight) => {
    const partnerValues: FlightWithValues["partnerValues"] = [];

    if (routeMiles) {
      // Get the partner that operates this flight first
      const operatingCode = getPartnerCode(flight.airline);

      // Show all partners that have award pricing for this route
      for (const [code, miles] of Object.entries(routeMiles)) {
        const partner = transferPartners.find((p) => p.code === code);
        if (!partner) continue;

        const milesRequired = miles[flight.cabin];
        const effectiveRatio = 1 + partner.bonusPercent / 100;
        const capitalOneMilesNeeded = Math.ceil(milesRequired / effectiveRatio);
        const centsPerPoint = (flight.cashPrice * 100) / capitalOneMilesNeeded;

        partnerValues.push({
          partner,
          milesRequired: capitalOneMilesNeeded,
          effectiveRatio,
          centsPerPoint: Math.round(centsPerPoint * 100) / 100,
          valueSource: "modeled",
        });
      }

      // Sort by best value (highest cents per point)
      partnerValues.sort((a, b) => b.centsPerPoint - a.centsPerPoint);
    }

    return { ...flight, partnerValues };
  });
}
