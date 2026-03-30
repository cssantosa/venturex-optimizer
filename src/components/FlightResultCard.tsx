import { type FlightWithValues } from "@/data/mockFlights";
import { Clock, ArrowRight, TrendingUp } from "lucide-react";

interface FlightResultCardProps {
  flight: FlightWithValues;
  style?: React.CSSProperties;
}

function getCppColor(cpp: number): string {
  if (cpp >= 2) return "text-bonus";
  if (cpp >= 1.2) return "text-accent";
  return "text-muted-foreground";
}

function getCppLabel(cpp: number): string {
  if (cpp >= 2) return "Excellent value";
  if (cpp >= 1.5) return "Great value";
  if (cpp >= 1.2) return "Good value";
  return "Below average";
}

export function FlightResultCard({ flight, style }: FlightResultCardProps) {
  const bestValue = flight.partnerValues[0];

  return (
    <div
      className="rounded-xl border border-border bg-card p-5 transition-shadow duration-300 ease-out hover:shadow-lg hover:shadow-primary/5"
      style={style}
    >
      {/* Flight info header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-foreground">{flight.airline}</p>
          <p className="text-xs text-muted-foreground">{flight.flightNumber} · {flight.cabin.charAt(0).toUpperCase() + flight.cabin.slice(1)}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-xl font-bold text-foreground tabular-nums">${flight.cashPrice.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">cash price</p>
        </div>
      </div>

      {/* Route/time bar */}
      <div className="mt-3 flex items-center gap-3 rounded-lg bg-muted px-3 py-2.5">
        <div className="text-center">
          <p className="font-display text-sm font-bold text-foreground">{flight.origin}</p>
          <p className="text-xs text-muted-foreground">{flight.departureTime}</p>
        </div>
        <div className="flex flex-1 flex-col items-center">
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {flight.duration}
          </p>
          <div className="my-1 flex w-full items-center gap-1">
            <div className="h-px flex-1 bg-border" />
            <ArrowRight className="h-3 w-3 text-muted-foreground" />
          </div>
          <p className="text-xs text-muted-foreground">
            {flight.stops === 0 ? "Nonstop" : `${flight.stops} ${flight.stops === 1 ? "stop" : "stops"}`}
          </p>
        </div>
        <div className="text-center">
          <p className="font-display text-sm font-bold text-foreground">{flight.destination}</p>
          <p className="text-xs text-muted-foreground">{flight.arrivalTime}</p>
        </div>
      </div>

      {flight.legs && flight.legs.length > 1 && (
        <div className="mt-3 rounded-lg border border-border bg-card px-3 py-2">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Segment times
          </p>
          <div className="space-y-1.5">
            {flight.legs.map((leg, index) => (
              <div key={`${leg.from}-${leg.to}-${index}`}>
                <p className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{leg.from}</span> {leg.departureTime}
                  {" -> "}
                  <span className="font-medium text-foreground">{leg.to}</span> {leg.arrivalTime}
                </p>
                {index < flight.legs!.length - 1 && (
                  <p className="ml-1 mt-0.5 text-[11px] text-accent">
                    Layover in {leg.to}:{" "}
                    {formatLayoverDuration(leg.arrivalTime, flight.legs![index + 1].departureTime)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transfer partner values */}
      {flight.partnerValues.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Capital One Transfer Options
          </p>
          <div className="space-y-2">
            {flight.partnerValues.map((pv) => (
              <div
                key={pv.partner.id}
                className={`flex items-center justify-between rounded-lg border px-3 py-2 ${
                  pv === bestValue ? "border-bonus/30 bg-bonus/5" : "border-border"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-base leading-none">{pv.partner.logoEmoji}</span>
                  <div>
                    <p className="text-sm font-medium text-foreground">{pv.partner.airline}</p>
                    {pv.effectiveRatio > 1 && (
                      <p className="text-xs text-bonus">
                        Transfer at 1:{pv.effectiveRatio.toFixed(2).replace(/0$/, '')}
                      </p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-display text-sm font-bold text-foreground tabular-nums">
                    {pv.milesRequired.toLocaleString()} mi
                  </p>
                  <p className={`flex items-center justify-end gap-0.5 text-xs font-semibold tabular-nums ${getCppColor(pv.centsPerPoint)}`}>
                    {pv === bestValue && <TrendingUp className="h-3 w-3" />}
                    {pv.centsPerPoint.toFixed(1)}¢/pt
                    <span className="ml-1 font-normal text-muted-foreground">
                      · {getCppLabel(pv.centsPerPoint)}
                    </span>
                  </p>
                    <p className="text-[11px] text-muted-foreground">
                      {pv.valueSource === "observed_award" ? "Observed award miles" : "Modeled estimate"}
                    </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function parseFlightTimeToDate(value: string): Date | null {
  const trimmed = value.trim();
  const plusMatch = trimmed.match(/\+(\d+)$/);
  const dayOffset = plusMatch ? Number(plusMatch[1]) : 0;
  const baseTime = trimmed.replace(/\+\d+$/, "").trim();

  const timeMatch = baseTime.match(/^(\d{1,2}):(\d{2})\s*([AP]M)$/i);
  if (!timeMatch) return null;
  let hour = Number(timeMatch[1]) % 12;
  const minute = Number(timeMatch[2]);
  const meridiem = timeMatch[3].toUpperCase();
  if (meridiem === "PM") hour += 12;

  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  date.setDate(date.getDate() + dayOffset);
  return date;
}

function formatLayoverDuration(arrival: string, nextDeparture: string): string {
  const arrivalDate = parseFlightTimeToDate(arrival);
  const departureDate = parseFlightTimeToDate(nextDeparture);
  if (!arrivalDate || !departureDate) return "--";

  let minutes = Math.round((departureDate.getTime() - arrivalDate.getTime()) / 60000);
  if (minutes < 0) {
    minutes += 24 * 60;
  }
  if (minutes < 0) return "--";

  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}
