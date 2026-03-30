import { Search } from "lucide-react";
import { type Alliance } from "@/data/transferPartners";

const alliances: (Alliance | "All")[] = ["All", "Star Alliance", "Oneworld", "SkyTeam", "Independent", "Hotel"];
const dealFilters = ["All Deals", "Bonus Active", "Hot Deals"] as const;
export type DealFilter = (typeof dealFilters)[number];

interface FilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  alliance: Alliance | "All";
  onAllianceChange: (v: Alliance | "All") => void;
  dealFilter: DealFilter;
  onDealFilterChange: (v: DealFilter) => void;
}

export function FilterBar({
  search,
  onSearchChange,
  alliance,
  onAllianceChange,
  dealFilter,
  onDealFilterChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      {/* Search */}
      <div className="relative max-w-xs flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search airlines…"
          className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/20"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* Alliance pills */}
        {alliances.map((a) => (
          <button
            key={a}
            onClick={() => onAllianceChange(a)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 active:scale-[0.97] ${
              alliance === a
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-secondary"
            }`}
          >
            {a}
          </button>
        ))}

        {/* Separator */}
        <div className="mx-1 hidden h-5 w-px bg-border sm:block" />

        {/* Deal filter */}
        {dealFilters.map((d) => (
          <button
            key={d}
            onClick={() => onDealFilterChange(d)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors duration-150 active:scale-[0.97] ${
              dealFilter === d
                ? "bg-accent text-accent-foreground"
                : "bg-muted text-muted-foreground hover:bg-secondary"
            }`}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}
