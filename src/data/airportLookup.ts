export interface AirportOption {
  code: string;
  city: string;
  name: string;
  country?: string;
}

export interface MetroArea {
  city: string;
  airports: AirportOption[];
  primaryCode: string;
}

export interface AirportSuggestion {
  value: string;
  label: string;
  code: string;
}

const metros: MetroArea[] = [
  {
    city: "Dallas",
    primaryCode: "DFW",
    airports: [
      { code: "DFW", city: "Dallas", name: "Dallas/Fort Worth International Airport", country: "US" },
      { code: "DAL", city: "Dallas", name: "Dallas Love Field", country: "US" },
    ],
  },
  {
    city: "New York",
    primaryCode: "JFK",
    airports: [
      { code: "JFK", city: "New York", name: "John F. Kennedy International Airport", country: "US" },
      { code: "LGA", city: "New York", name: "LaGuardia Airport", country: "US" },
      { code: "EWR", city: "Newark", name: "Newark Liberty International Airport", country: "US" },
    ],
  },
  {
    city: "London",
    primaryCode: "LHR",
    airports: [
      { code: "LHR", city: "London", name: "Heathrow Airport", country: "UK" },
      { code: "LGW", city: "London", name: "Gatwick Airport", country: "UK" },
      { code: "LCY", city: "London", name: "London City Airport", country: "UK" },
    ],
  },
  {
    city: "Tokyo",
    primaryCode: "HND",
    airports: [
      { code: "HND", city: "Tokyo", name: "Haneda Airport", country: "JP" },
      { code: "NRT", city: "Tokyo", name: "Narita International Airport", country: "JP" },
    ],
  },
  {
    city: "Paris",
    primaryCode: "CDG",
    airports: [
      { code: "CDG", city: "Paris", name: "Charles de Gaulle Airport", country: "FR" },
      { code: "ORY", city: "Paris", name: "Orly Airport", country: "FR" },
    ],
  },
  {
    city: "Amsterdam",
    primaryCode: "AMS",
    airports: [{ code: "AMS", city: "Amsterdam", name: "Amsterdam Airport Schiphol", country: "NL" }],
  },
  {
    city: "Frankfurt",
    primaryCode: "FRA",
    airports: [{ code: "FRA", city: "Frankfurt", name: "Frankfurt Airport", country: "DE" }],
  },
  {
    city: "Munich",
    primaryCode: "MUC",
    airports: [{ code: "MUC", city: "Munich", name: "Munich Airport", country: "DE" }],
  },
  {
    city: "Berlin",
    primaryCode: "BER",
    airports: [{ code: "BER", city: "Berlin", name: "Berlin Brandenburg Airport", country: "DE" }],
  },
  {
    city: "Madrid",
    primaryCode: "MAD",
    airports: [{ code: "MAD", city: "Madrid", name: "Adolfo Suarez Madrid-Barajas Airport", country: "ES" }],
  },
  {
    city: "Barcelona",
    primaryCode: "BCN",
    airports: [{ code: "BCN", city: "Barcelona", name: "Josep Tarradellas Barcelona-El Prat Airport", country: "ES" }],
  },
  {
    city: "Rome",
    primaryCode: "FCO",
    airports: [
      { code: "FCO", city: "Rome", name: "Leonardo da Vinci-Fiumicino Airport", country: "IT" },
      { code: "CIA", city: "Rome", name: "Ciampino Airport", country: "IT" },
    ],
  },
  {
    city: "Milan",
    primaryCode: "MXP",
    airports: [
      { code: "MXP", city: "Milan", name: "Milan Malpensa Airport", country: "IT" },
      { code: "LIN", city: "Milan", name: "Milan Linate Airport", country: "IT" },
      { code: "BGY", city: "Milan", name: "Orio al Serio International Airport", country: "IT" },
    ],
  },
  {
    city: "Lisbon",
    primaryCode: "LIS",
    airports: [{ code: "LIS", city: "Lisbon", name: "Humberto Delgado Airport", country: "PT" }],
  },
  {
    city: "Porto",
    primaryCode: "OPO",
    airports: [{ code: "OPO", city: "Porto", name: "Francisco Sa Carneiro Airport", country: "PT" }],
  },
  {
    city: "Dublin",
    primaryCode: "DUB",
    airports: [{ code: "DUB", city: "Dublin", name: "Dublin Airport", country: "IE" }],
  },
  {
    city: "Zurich",
    primaryCode: "ZRH",
    airports: [{ code: "ZRH", city: "Zurich", name: "Zurich Airport", country: "CH" }],
  },
  {
    city: "Geneva",
    primaryCode: "GVA",
    airports: [{ code: "GVA", city: "Geneva", name: "Geneva Airport", country: "CH" }],
  },
  {
    city: "Vienna",
    primaryCode: "VIE",
    airports: [{ code: "VIE", city: "Vienna", name: "Vienna International Airport", country: "AT" }],
  },
  {
    city: "Brussels",
    primaryCode: "BRU",
    airports: [{ code: "BRU", city: "Brussels", name: "Brussels Airport", country: "BE" }],
  },
  {
    city: "Copenhagen",
    primaryCode: "CPH",
    airports: [{ code: "CPH", city: "Copenhagen", name: "Copenhagen Airport", country: "DK" }],
  },
  {
    city: "Stockholm",
    primaryCode: "ARN",
    airports: [{ code: "ARN", city: "Stockholm", name: "Stockholm Arlanda Airport", country: "SE" }],
  },
  {
    city: "Oslo",
    primaryCode: "OSL",
    airports: [{ code: "OSL", city: "Oslo", name: "Oslo Airport", country: "NO" }],
  },
  {
    city: "Helsinki",
    primaryCode: "HEL",
    airports: [{ code: "HEL", city: "Helsinki", name: "Helsinki Airport", country: "FI" }],
  },
  {
    city: "Prague",
    primaryCode: "PRG",
    airports: [{ code: "PRG", city: "Prague", name: "Vaclav Havel Airport Prague", country: "CZ" }],
  },
  {
    city: "Warsaw",
    primaryCode: "WAW",
    airports: [{ code: "WAW", city: "Warsaw", name: "Warsaw Chopin Airport", country: "PL" }],
  },
  {
    city: "Budapest",
    primaryCode: "BUD",
    airports: [{ code: "BUD", city: "Budapest", name: "Budapest Ferenc Liszt International Airport", country: "HU" }],
  },
  {
    city: "Athens",
    primaryCode: "ATH",
    airports: [{ code: "ATH", city: "Athens", name: "Athens International Airport", country: "GR" }],
  },
  {
    city: "Istanbul",
    primaryCode: "IST",
    airports: [
      { code: "IST", city: "Istanbul", name: "Istanbul Airport", country: "TR" },
      { code: "SAW", city: "Istanbul", name: "Sabiha Gokcen International Airport", country: "TR" },
    ],
  },
  {
    city: "Los Angeles",
    primaryCode: "LAX",
    airports: [{ code: "LAX", city: "Los Angeles", name: "Los Angeles International Airport", country: "US" }],
  },
  {
    city: "Chicago",
    primaryCode: "ORD",
    airports: [
      { code: "ORD", city: "Chicago", name: "O'Hare International Airport", country: "US" },
      { code: "MDW", city: "Chicago", name: "Midway International Airport", country: "US" },
    ],
  },
  {
    city: "Miami",
    primaryCode: "MIA",
    airports: [{ code: "MIA", city: "Miami", name: "Miami International Airport", country: "US" }],
  },
  {
    city: "Taipei",
    primaryCode: "TPE",
    airports: [
      { code: "TPE", city: "Taipei", name: "Taiwan Taoyuan International Airport", country: "TW" },
      { code: "TSA", city: "Taipei", name: "Taipei Songshan Airport", country: "TW" },
    ],
  },
  {
    city: "Jakarta",
    primaryCode: "CGK",
    airports: [
      { code: "CGK", city: "Jakarta", name: "Soekarno-Hatta International Airport", country: "ID" },
      { code: "HLP", city: "Jakarta", name: "Halim Perdanakusuma International Airport", country: "ID" },
    ],
  },
  {
    city: "Bali",
    primaryCode: "DPS",
    airports: [{ code: "DPS", city: "Bali", name: "Ngurah Rai International Airport", country: "ID" }],
  },
  {
    city: "Singapore",
    primaryCode: "SIN",
    airports: [{ code: "SIN", city: "Singapore", name: "Singapore Changi Airport", country: "SG" }],
  },
  {
    city: "Hong Kong",
    primaryCode: "HKG",
    airports: [{ code: "HKG", city: "Hong Kong", name: "Hong Kong International Airport", country: "HK" }],
  },
  {
    city: "Bangkok",
    primaryCode: "BKK",
    airports: [
      { code: "BKK", city: "Bangkok", name: "Suvarnabhumi Airport", country: "TH" },
      { code: "DMK", city: "Bangkok", name: "Don Mueang International Airport", country: "TH" },
    ],
  },
  {
    city: "Seoul",
    primaryCode: "ICN",
    airports: [
      { code: "ICN", city: "Seoul", name: "Incheon International Airport", country: "KR" },
      { code: "GMP", city: "Seoul", name: "Gimpo International Airport", country: "KR" },
    ],
  },
  {
    city: "Osaka",
    primaryCode: "KIX",
    airports: [
      { code: "KIX", city: "Osaka", name: "Kansai International Airport", country: "JP" },
      { code: "ITM", city: "Osaka", name: "Itami Airport", country: "JP" },
    ],
  },
  {
    city: "San Francisco",
    primaryCode: "SFO",
    airports: [
      { code: "SFO", city: "San Francisco", name: "San Francisco International Airport", country: "US" },
      { code: "OAK", city: "Oakland", name: "Oakland International Airport", country: "US" },
      { code: "SJC", city: "San Jose", name: "San Jose Mineta International Airport", country: "US" },
    ],
  },
  {
    city: "Washington",
    primaryCode: "IAD",
    airports: [
      { code: "IAD", city: "Washington", name: "Washington Dulles International Airport", country: "US" },
      { code: "DCA", city: "Washington", name: "Ronald Reagan Washington National Airport", country: "US" },
      { code: "BWI", city: "Baltimore", name: "Baltimore/Washington International Airport", country: "US" },
    ],
  },
  {
    city: "Houston",
    primaryCode: "IAH",
    airports: [
      { code: "IAH", city: "Houston", name: "George Bush Intercontinental Airport", country: "US" },
      { code: "HOU", city: "Houston", name: "William P. Hobby Airport", country: "US" },
    ],
  },
];

const allAirports = metros.flatMap((metro) => metro.airports);

function normalizeInput(value: string): string {
  return value.trim().toLowerCase();
}

export function resolveAirportCode(input: string): { code: string; alternatives: string[]; matchedLabel: string } | null {
  const normalized = normalizeInput(input);
  if (!normalized) return null;

  // Support values like "Dallas (DFW)" from typeahead selection.
  const bracketCodeMatch = input.match(/\(([A-Za-z]{3})\)/);
  if (bracketCodeMatch?.[1]) {
    const code = bracketCodeMatch[1].toUpperCase();
    const byCode = allAirports.find((airport) => airport.code === code);
    if (byCode) {
      const metro = metros.find((entry) => entry.airports.some((airport) => airport.code === byCode.code));
      const alternatives = metro ? metro.airports.map((airport) => airport.code) : [byCode.code];
      return {
        code: byCode.code,
        alternatives,
        matchedLabel: `${byCode.city} (${byCode.code})`,
      };
    }
  }

  const byCode = allAirports.find((airport) => airport.code.toLowerCase() === normalized);
  if (byCode) {
    const metro = metros.find((entry) => entry.airports.some((airport) => airport.code === byCode.code));
    const alternatives = metro ? metro.airports.map((airport) => airport.code) : [byCode.code];
    return {
      code: byCode.code,
      alternatives,
      matchedLabel: `${byCode.city} (${byCode.code})`,
    };
  }

  const metro = metros.find((entry) => entry.city.toLowerCase() === normalized);
  if (metro) {
    return {
      code: metro.primaryCode,
      alternatives: metro.airports.map((airport) => airport.code),
      matchedLabel: `${metro.city} (${metro.primaryCode})`,
    };
  }

  const byPartial = allAirports.find((airport) => {
    const haystack = `${airport.city} ${airport.name} ${airport.code}`.toLowerCase();
    return haystack.includes(normalized);
  });
  if (!byPartial) return null;
  const partialMetro = metros.find((entry) => entry.airports.some((airport) => airport.code === byPartial.code));
  return {
    code: byPartial.code,
    alternatives: partialMetro ? partialMetro.airports.map((airport) => airport.code) : [byPartial.code],
    matchedLabel: `${byPartial.city} (${byPartial.code})`,
  };
}

export const airportSearchOptions: string[] = allAirports.map(
  (airport) => `${airport.city} (${airport.code}) - ${airport.name}`,
);

export function searchAirportSuggestions(input: string, limit = 6): AirportSuggestion[] {
  const normalized = normalizeInput(input);
  if (!normalized) return [];

  const suggestions: Array<AirportSuggestion & { sortKey: number }> = [];
  for (const airport of allAirports) {
    const scoreCode = airport.code.toLowerCase().startsWith(normalized) ? 0 : 1;
    const scoreCity = airport.city.toLowerCase().startsWith(normalized) ? 0 : 1;
    const haystack = `${airport.city} ${airport.name} ${airport.code}`.toLowerCase();
    if (!haystack.includes(normalized)) continue;
    suggestions.push({
      value: `${airport.city} (${airport.code})`,
      label: `${airport.city} (${airport.code})`,
      code: airport.code,
      sortKey: scoreCode + scoreCity,
    });
  }

  return suggestions
    .sort((a, b) => a.sortKey - b.sortKey || a.label.localeCompare(b.label))
    .slice(0, limit)
    .map((item) => ({ value: item.value, label: item.label, code: item.code }));
}
