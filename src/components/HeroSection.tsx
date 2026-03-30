import { Link } from "react-router-dom";
import { Plane, Search } from "lucide-react";

interface HeroSectionProps {
  airlinePartnersCount: number;
  hotelPartnersCount: number;
  activeBonusesCount: number;
}

export function HeroSection({
  airlinePartnersCount,
  hotelPartnersCount,
  activeBonusesCount,
}: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden border-b border-border bg-primary px-4 pb-14 pt-20 text-primary-foreground sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center gap-2 text-sm font-medium text-primary-foreground/60">
          <Plane className="h-4 w-4" />
          VentureX Transfer Optimizer
        </div>
        <h1 className="mt-3 font-display text-3xl font-bold leading-[1.1] sm:text-4xl lg:text-5xl text-balance">
          Find the best airline
          <br />
          transfer deals
        </h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-primary-foreground/70">
          Compare transfer ratios, active bonuses, and sweet-spot redemptions across all Capital One airline partners — updated daily.
        </p>

        {/* Stats */}
        <div className="mt-8 flex flex-wrap gap-8">
          {[
            { value: String(airlinePartnersCount), label: "Airline partners" },
            { value: String(hotelPartnersCount), label: "Hotel partners" },
            { value: String(activeBonusesCount), label: "Active bonuses" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-2xl font-bold tabular-nums">{stat.value}</p>
              <p className="text-sm text-primary-foreground/50">{stat.label}</p>
            </div>
          ))}
        </div>

        <Link
          to="/search"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 font-medium text-accent-foreground transition-colors duration-150 hover:bg-accent/90 active:scale-[0.97]"
        >
          <Search className="h-4 w-4" />
          Search Flights
        </Link>
      </div>

      {/* Decorative */}
      <div className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 right-1/4 h-48 w-48 rounded-full bg-accent/5 blur-2xl" />
    </section>
  );
}
