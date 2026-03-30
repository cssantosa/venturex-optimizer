import { useMemo, useState } from "react";
import { Plane, ArrowRight, ChevronDown } from "lucide-react";
import { popularRoutes } from "@/data/mockFlights";
import { resolveAirportCode, searchAirportSuggestions } from "@/data/airportLookup";

interface FlightSearchFormProps {
  onSearch: (
    origin: string,
    destination: string,
    cabin: "economy" | "business" | "first",
    outboundDate: string,
    tripType: "one_way" | "round_trip",
    returnDate?: string,
    stopsPreference?: "any" | "nonstop" | "up_to_1",
    connectingAirports?: string[],
    maxDurationHours?: number,
    maxPrice?: number,
    originAlternatives?: string[],
    destinationAlternatives?: string[],
  ) => Promise<void> | void;
  isSearching?: boolean;
}

const cabins = ["economy", "business", "first"] as const;

export function FlightSearchForm({ onSearch, isSearching = false }: FlightSearchFormProps) {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [cabin, setCabin] = useState<"economy" | "business" | "first">("economy");
  const [outboundDate, setOutboundDate] = useState(
    new Date(Date.now() + 1000 * 60 * 60 * 24 * 60).toISOString().slice(0, 10),
  );
  const [tripType, setTripType] = useState<"one_way" | "round_trip">("one_way");
  const [returnDate, setReturnDate] = useState(
    new Date(Date.now() + 1000 * 60 * 60 * 24 * 67).toISOString().slice(0, 10),
  );
  const [stopsPreference, setStopsPreference] = useState<"any" | "nonstop" | "up_to_1">("any");
  const [maxStops, setMaxStops] = useState(2);
  const [connectingAirportInput, setConnectingAirportInput] = useState("");
  const [connectingAirports, setConnectingAirports] = useState<string[]>([]);
  const [maxDurationHours, setMaxDurationHours] = useState(24);
  const [maxPrice, setMaxPrice] = useState(3000);
  const [showOriginSuggestions, setShowOriginSuggestions] = useState(false);
  const [showDestinationSuggestions, setShowDestinationSuggestions] = useState(false);
  const [showConnectingSuggestions, setShowConnectingSuggestions] = useState(false);
  const [originActiveIndex, setOriginActiveIndex] = useState(-1);
  const [destinationActiveIndex, setDestinationActiveIndex] = useState(-1);
  const [connectingActiveIndex, setConnectingActiveIndex] = useState(-1);

  const originSuggestions = useMemo(() => searchAirportSuggestions(origin), [origin]);
  const destinationSuggestions = useMemo(() => searchAirportSuggestions(destination), [destination]);
  const connectingSuggestions = useMemo(
    () =>
      searchAirportSuggestions(connectingAirportInput).filter(
        (item) => !connectingAirports.includes(item.code),
      ),
    [connectingAirportInput, connectingAirports],
  );

  const resolveStopsPreference = (): "any" | "nonstop" | "up_to_1" => {
    if (maxStops <= 0) return "nonstop";
    if (maxStops === 1) return "up_to_1";
    return "any";
  };

  const addConnectingAirport = () => {
    const resolved = resolveAirportCode(connectingAirportInput);
    if (!resolved) return;
    if (!connectingAirports.includes(resolved.code)) {
      setConnectingAirports((prev) => [...prev, resolved.code]);
    }
    setConnectingAirportInput("");
    setShowConnectingSuggestions(false);
  };

  const removeConnectingAirport = (code: string) => {
    setConnectingAirports((prev) => prev.filter((item) => item !== code));
  };

  const handleRouteClick = async (o: string, d: string) => {
    setOrigin(o);
    setDestination(d);
    await onSearch(
      o,
      d,
      cabin,
      outboundDate,
      tripType,
      returnDate,
      resolveStopsPreference(),
      connectingAirports,
      maxDurationHours,
      maxPrice,
      [o],
      [d],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedOrigin = resolveAirportCode(origin);
    const resolvedDestination = resolveAirportCode(destination);
    if (resolvedOrigin && resolvedDestination && outboundDate)
      await onSearch(
        resolvedOrigin.code,
        resolvedDestination.code,
        cabin,
        outboundDate,
        tripType,
        tripType === "round_trip" ? returnDate : undefined,
        resolveStopsPreference(),
        connectingAirports,
        maxDurationHours,
        maxPrice,
        resolvedOrigin.alternatives,
        resolvedDestination.alternatives,
      );
  };

  const selectOriginSuggestion = (value: string) => {
    setOrigin(value);
    setShowOriginSuggestions(false);
    setOriginActiveIndex(-1);
  };

  const selectDestinationSuggestion = (value: string) => {
    setDestination(value);
    setShowDestinationSuggestions(false);
    setDestinationActiveIndex(-1);
  };

  const selectConnectingSuggestion = (value: string) => {
    setConnectingAirportInput(value);
    setShowConnectingSuggestions(false);
    setConnectingActiveIndex(-1);
  };

  const handleSuggestionKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
    suggestions: { value: string }[],
    activeIndex: number,
    setActiveIndex: (value: number) => void,
    selectSuggestion: (value: string) => void,
    hideSuggestions: () => void,
  ) => {
    if (!suggestions.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((activeIndex + 1) % suggestions.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((activeIndex <= 0 ? suggestions.length : activeIndex) - 1);
      return;
    }
    if (event.key === "Enter" && activeIndex >= 0 && activeIndex < suggestions.length) {
      event.preventDefault();
      selectSuggestion(suggestions[activeIndex].value);
      return;
    }
    if (event.key === "Escape") {
      hideSuggestions();
      setActiveIndex(-1);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative flex-1">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wider">From</label>
          <input
            type="text"
            value={origin}
            onChange={(e) => {
              setOrigin(e.target.value);
              setShowOriginSuggestions(true);
              setOriginActiveIndex(-1);
            }}
            onFocus={() => setShowOriginSuggestions(true)}
            onBlur={() => setTimeout(() => setShowOriginSuggestions(false), 120)}
            onKeyDown={(event) =>
              handleSuggestionKeyDown(
                event,
                originSuggestions,
                originActiveIndex,
                setOriginActiveIndex,
                selectOriginSuggestion,
                () => setShowOriginSuggestions(false),
              )
            }
            placeholder="Dallas or DFW"
            disabled={isSearching}
            className="h-11 w-full rounded-lg border border-input bg-card px-3 font-display text-lg font-semibold text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
          {showOriginSuggestions && originSuggestions.length > 0 && (
            <div className="absolute z-20 mt-1 w-full rounded-lg border border-border bg-card shadow-lg">
              {originSuggestions.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectOriginSuggestion(item.value);
                  }}
                  className={`block w-full px-3 py-2 text-left text-sm text-foreground hover:bg-muted ${
                    originSuggestions[originActiveIndex]?.label === item.label ? "bg-muted" : ""
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="hidden items-center justify-center sm:pb-1 lg:flex">
          <ArrowRight className="h-5 w-5 text-muted-foreground" />
        </div>

        <div className="relative flex-1">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wider">To</label>
          <input
            type="text"
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value);
              setShowDestinationSuggestions(true);
              setDestinationActiveIndex(-1);
            }}
            onFocus={() => setShowDestinationSuggestions(true)}
            onBlur={() => setTimeout(() => setShowDestinationSuggestions(false), 120)}
            onKeyDown={(event) =>
              handleSuggestionKeyDown(
                event,
                destinationSuggestions,
                destinationActiveIndex,
                setDestinationActiveIndex,
                selectDestinationSuggestion,
                () => setShowDestinationSuggestions(false),
              )
            }
            placeholder="London or LHR"
            disabled={isSearching}
            className="h-11 w-full rounded-lg border border-input bg-card px-3 font-display text-lg font-semibold text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
          {showDestinationSuggestions && destinationSuggestions.length > 0 && (
            <div className="absolute z-20 mt-1 w-full rounded-lg border border-border bg-card shadow-lg">
              {destinationSuggestions.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectDestinationSuggestion(item.value);
                  }}
                  className={`block w-full px-3 py-2 text-left text-sm text-foreground hover:bg-muted ${
                    destinationSuggestions[destinationActiveIndex]?.label === item.label ? "bg-muted" : ""
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 lg:col-span-1">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wider">Cabin</label>
          <div className="relative">
            <select
              value={cabin}
              onChange={(e) => setCabin(e.target.value as typeof cabin)}
              disabled={isSearching}
              className="h-11 w-full appearance-none rounded-lg border border-input bg-card px-3 pr-8 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
            >
              {cabins.map((c) => (
                <option key={c} value={c}>
                  {c === "business" ? "Business class" : c === "first" ? "First class" : "Economy"}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>

        <div className="flex-1 lg:col-span-1">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wider">Trip type</label>
          <div className="relative">
            <select
              value={tripType}
              onChange={(e) => setTripType(e.target.value as "one_way" | "round_trip")}
              disabled={isSearching}
              className="h-11 w-full appearance-none rounded-lg border border-input bg-card px-3 pr-8 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
            >
              <option value="one_way">One-way</option>
              <option value="round_trip">Round trip</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>

        <div className="flex-1 lg:col-span-1">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wider">Stops</label>
          <div className="relative">
            <select
              value={resolveStopsPreference()}
              onChange={(e) => {
                const value = e.target.value as "any" | "nonstop" | "up_to_1";
                if (value === "nonstop") setMaxStops(0);
                else if (value === "up_to_1") setMaxStops(1);
                else setMaxStops(2);
              }}
              disabled={isSearching}
              className="h-11 w-full appearance-none rounded-lg border border-input bg-card px-3 pr-8 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
            >
              <option value="any">Any (layovers allowed)</option>
              <option value="nonstop">Non-stop only</option>
              <option value="up_to_1">Up to 1 stop</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>

        <div className="flex-1 lg:col-span-1">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wider">Date</label>
          <input
            type="date"
            value={outboundDate}
            onChange={(e) => setOutboundDate(e.target.value)}
            disabled={isSearching}
            className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
          />
        </div>

        <div className="flex-1">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wider">Return date</label>
          <input
            type="date"
            value={returnDate}
            onChange={(e) => setReturnDate(e.target.value)}
            disabled={isSearching || tripType !== "round_trip"}
            className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring/20 disabled:opacity-50"
          />
        </div>

        <div className="relative flex-1 sm:col-span-2 lg:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wider">Connecting airport (optional include list)</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={connectingAirportInput}
              onChange={(e) => {
                setConnectingAirportInput(e.target.value);
                setShowConnectingSuggestions(true);
                setConnectingActiveIndex(-1);
              }}
              onFocus={() => setShowConnectingSuggestions(true)}
              onBlur={() => setTimeout(() => setShowConnectingSuggestions(false), 120)}
              onKeyDown={(event) =>
                handleSuggestionKeyDown(
                  event,
                  connectingSuggestions,
                  connectingActiveIndex,
                  setConnectingActiveIndex,
                  selectConnectingSuggestion,
                  () => setShowConnectingSuggestions(false),
                )
              }
              placeholder="e.g. KEF or Reykjavik"
              disabled={isSearching || resolveStopsPreference() === "nonstop"}
              className="h-11 w-full rounded-lg border border-input bg-card px-3 text-sm font-medium text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:ring-2 focus:ring-ring/20 disabled:opacity-50"
            />
            <button
              type="button"
              onClick={addConnectingAirport}
              disabled={isSearching || resolveStopsPreference() === "nonstop"}
              className="h-11 rounded-lg border border-input px-3 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50"
            >
              Add
            </button>
          </div>
          {showConnectingSuggestions && connectingSuggestions.length > 0 && (
            <div className="absolute z-20 mt-1 w-full rounded-lg border border-border bg-card shadow-lg">
              {connectingSuggestions.map((item) => (
                <button
                  key={`${item.label}-connecting`}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selectConnectingSuggestion(item.value);
                  }}
                  className={`block w-full px-3 py-2 text-left text-sm text-foreground hover:bg-muted ${
                    connectingSuggestions[connectingActiveIndex]?.label === item.label ? "bg-muted" : ""
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
          {connectingAirports.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {connectingAirports.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => removeConnectingAirport(code)}
                  className="rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
                >
                  {code} ×
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 sm:col-span-2 lg:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Max total duration: {maxDurationHours}h
          </label>
          <input
            type="range"
            min={4}
            max={30}
            step={1}
            value={maxDurationHours}
            onChange={(e) => setMaxDurationHours(Number(e.target.value))}
            disabled={isSearching}
            className="h-11 w-full"
          />
        </div>

        <div className="flex-1 sm:col-span-2 lg:col-span-2">
          <label className="mb-1.5 block text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Max price: ${maxPrice}
          </label>
          <input
            type="range"
            min={100}
            max={8000}
            step={50}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            disabled={isSearching}
            className="h-11 w-full"
          />
        </div>

        <button
          type="submit"
          disabled={isSearching}
          className="h-11 rounded-lg bg-accent px-6 font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent/90 active:scale-[0.97]"
        >
          <Plane className="mr-2 inline-block h-4 w-4" />
          {isSearching ? "Searching..." : "Search"}
        </button>
      </form>
      {/* Quick route picks */}
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="text-xs text-muted-foreground leading-7">Popular:</span>
        {popularRoutes.map((r) => (
          <button
            key={`${r.origin}-${r.destination}`}
            onClick={() => handleRouteClick(r.origin, r.destination)}
            className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-muted active:scale-[0.97]"
          >
            {r.originCity} → {r.destinationCity}
          </button>
        ))}
      </div>
    </div>
  );
}
