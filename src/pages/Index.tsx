import { useState, useMemo, useEffect, useRef } from "react";
import { HeroSection } from "@/components/HeroSection";
import { FilterBar, type DealFilter } from "@/components/FilterBar";
import { TransferCard } from "@/components/TransferCard";
import { transferPartners, type Alliance, type TransferPartner } from "@/data/transferPartners";
import { supabase } from "@/integrations/supabase/client";

function normalizeAlliance(value: string): Alliance {
  const allowed: Alliance[] = ["Star Alliance", "Oneworld", "SkyTeam", "Independent", "Hotel"];
  return allowed.includes(value as Alliance) ? (value as Alliance) : "Independent";
}

function computeDealTier(bonusPercent: number): TransferPartner["dealTier"] {
  if (bonusPercent >= 20) return "hot";
  if (bonusPercent > 0) return "warm";
  return "normal";
}

function formatDateLabel(value?: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

const Index = () => {
  const [search, setSearch] = useState("");
  const [alliance, setAlliance] = useState<Alliance | "All">("All");
  const [dealFilter, setDealFilter] = useState<DealFilter>("All Deals");
  const [partnersData, setPartnersData] = useState<TransferPartner[]>(transferPartners);
  const [partnerDataSource, setPartnerDataSource] = useState<"live" | "fallback">("fallback");

  const filtered = useMemo(() => {
    return partnersData.filter((p) => {
      const matchesSearch =
        !search ||
        p.airline.toLowerCase().includes(search.toLowerCase()) ||
        p.code.toLowerCase().includes(search.toLowerCase());
      const matchesAlliance = alliance === "All" || p.alliance === alliance;
      const matchesDeal =
        dealFilter === "All Deals" ||
        (dealFilter === "Bonus Active" && p.bonusPercent > 0) ||
        (dealFilter === "Hot Deals" && p.dealTier === "hot");
      return matchesSearch && matchesAlliance && matchesDeal;
    });
  }, [search, alliance, dealFilter, partnersData]);
  const airlinePartnersCount = useMemo(
    () => partnersData.filter((partner) => partner.alliance !== "Hotel").length,
    [partnersData],
  );
  const hotelPartnersCount = useMemo(
    () => partnersData.filter((partner) => partner.alliance === "Hotel").length,
    [partnersData],
  );
  const activeBonusesCount = useMemo(
    () => partnersData.filter((partner) => partner.bonusPercent > 0).length,
    [partnersData],
  );

  // Scroll reveal
  const gridRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (gridRef.current) observer.observe(gridRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadPartners = async () => {
      const { data: partners, error: partnerError } = await supabase
        .from("transfer_partners")
        .select("id, code, name, alliance, base_ratio_num, base_ratio_den")
        .eq("active", true);

      if (partnerError || !partners?.length || cancelled) {
        if (!cancelled) {
          setPartnerDataSource("fallback");
          setPartnersData(transferPartners);
        }
        return;
      }

      const nowIso = new Date().toISOString();
      const partnerIds = partners.map((item) => item.id);
      const { data: promotions } = await supabase
        .from("transfer_promotions")
        .select("partner_id, bonus_percent, ends_at")
        .eq("active", true)
        .in("partner_id", partnerIds)
        .lte("starts_at", nowIso)
        .gte("ends_at", nowIso);

      const promotionByPartnerId = new Map<string, { bonusPercent: number; endsAt?: string }>();
      for (const promo of promotions || []) {
        const current = promotionByPartnerId.get(promo.partner_id);
        const value = Number(promo.bonus_percent || 0);
        if (!current || value > current.bonusPercent) {
          promotionByPartnerId.set(promo.partner_id, { bonusPercent: value, endsAt: promo.ends_at });
        }
      }

      const staticByCode = new Map(transferPartners.map((partner) => [partner.code, partner]));
      const mapped: TransferPartner[] = partners.map((partner) => {
        const fallback = staticByCode.get(partner.code);
        const promo = promotionByPartnerId.get(partner.id);
        const bonusPercent = promo?.bonusPercent ?? 0;
        return {
          id: partner.id,
          airline: partner.name,
          code: partner.code,
          alliance: normalizeAlliance(partner.alliance),
          ratio: `${partner.base_ratio_num}:${partner.base_ratio_den}`,
          bonusPercent,
          bonusExpiry: formatDateLabel(promo?.endsAt),
          sweetSpots: fallback?.sweetSpots ?? ["See partner program for current sweet spots."],
          dealTier: computeDealTier(bonusPercent),
          region: fallback?.region ?? "Global",
          logoEmoji: fallback?.logoEmoji ?? "✈️",
        };
      });

      if (!cancelled) {
        setPartnersData(mapped);
        setPartnerDataSource("live");
      }
    };

    void loadPartners();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <HeroSection
        airlinePartnersCount={airlinePartnersCount}
        hotelPartnersCount={hotelPartnersCount}
        activeBonusesCount={activeBonusesCount}
      />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-end">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
              partnerDataSource === "live"
                ? "bg-emerald-500/10 text-emerald-700"
                : "bg-amber-500/10 text-amber-700"
            }`}
          >
            {partnerDataSource === "live" ? "Live: Supabase data" : "Fallback: local data"}
          </span>
        </div>
        <FilterBar
          search={search}
          onSearchChange={setSearch}
          alliance={alliance}
          onAllianceChange={setAlliance}
          dealFilter={dealFilter}
          onDealFilterChange={setDealFilter}
        />

        <div ref={gridRef} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((partner, i) => (
            <TransferCard
              key={partner.id}
              partner={partner}
              style={{
                opacity: visible ? 1 : 0,
                animation: visible
                  ? `fade-up 0.6s cubic-bezier(0.16,1,0.3,1) ${80 * i}ms forwards`
                  : "none",
              }}
            />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="mt-16 text-center">
            <p className="text-lg font-medium text-foreground">No partners match your filters</p>
            <p className="mt-1 text-sm text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        )}

        <footer className="mt-16 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          Transfer ratios and bonuses are sourced from your configured data and may change. Always verify on the Capital One website before transferring.
        </footer>
      </main>
    </div>
  );
};

export default Index;
