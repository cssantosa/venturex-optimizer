import { type TransferPartner } from "@/data/transferPartners";
import { ArrowRight, Clock, Flame, TrendingUp, Zap } from "lucide-react";

interface TransferCardProps {
  partner: TransferPartner;
  style?: React.CSSProperties;
}

const dealConfig = {
  hot: { label: "Hot Deal", icon: Flame, className: "bg-destructive text-destructive-foreground" },
  warm: { label: "Bonus Active", icon: TrendingUp, className: "bg-accent text-accent-foreground" },
  normal: { label: "", icon: null, className: "" },
} as const;

export function TransferCard({ partner, style }: TransferCardProps) {
  const deal = dealConfig[partner.dealTier];
  const [baseNumRaw, baseDenRaw] = partner.ratio.split(":");
  const baseNum = Number(baseNumRaw);
  const baseDen = Number(baseDenRaw);
  const ratioIsValid = Number.isFinite(baseNum) && Number.isFinite(baseDen) && baseNum > 0 && baseDen > 0;
  const effectiveDen = ratioIsValid ? baseDen * (1 + partner.bonusPercent / 100) : 1 + partner.bonusPercent / 100;
  const effectiveRatio = partner.bonusPercent > 0
    ? `${ratioIsValid ? baseNum : 1}:${Number(effectiveDen.toFixed(2)).toString()}`
    : partner.ratio;

  return (
    <div
      className="group relative rounded-xl border border-border bg-card p-5 transition-shadow duration-300 ease-out hover:shadow-lg hover:shadow-primary/5"
      style={style}
    >
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl leading-none">{partner.logoEmoji}</span>
          <div>
            <h3 className="font-display text-base font-semibold leading-tight text-foreground">
              {partner.airline}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {partner.alliance} · {partner.region}
            </p>
          </div>
        </div>
        {deal.icon && (
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${deal.className}`}>
            <deal.icon className="h-3 w-3" />
            {deal.label}
          </span>
        )}
      </div>

      {/* Transfer ratio */}
      <div className="mt-4 flex items-center gap-2">
        <div className="flex items-center gap-1.5 rounded-lg bg-muted px-3 py-2">
          <span className="text-sm font-medium text-foreground">Capital One</span>
          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">{partner.code}</span>
        </div>
        <span className={`font-display text-lg font-bold tabular-nums ${partner.bonusPercent > 0 ? 'text-bonus' : 'text-foreground'}`}>
          {effectiveRatio}
        </span>
        {partner.bonusPercent > 0 && (
          <span className="ml-auto text-xs text-muted-foreground">
            (base {partner.ratio} + {partner.bonusPercent}%)
          </span>
        )}
      </div>

      {/* Bonus expiry */}
      {partner.bonusExpiry && (
        <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          Bonus ends {partner.bonusExpiry}
        </p>
      )}

      {/* Sweet spots */}
      <div className="mt-3 space-y-1">
        {partner.sweetSpots.map((spot) => (
          <p key={spot} className="text-sm text-muted-foreground">
            ✦ {spot}
          </p>
        ))}
      </div>

      {/* Hover indicator */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 rounded-b-xl bg-accent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </div>
  );
}
