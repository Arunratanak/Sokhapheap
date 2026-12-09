import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Droplet, Gauge, Info, Wind } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Separator } from "@/components/ui/Separator";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/Tooltip";

export type Tone = "ok" | "caution" | "danger";
export type HeroVisualData =
  | {
      kind: "risk";
      title: string;
      subtitle: string;
      badge: string;
      riskBadge: string;
      riskLevels: { low: string; moderate: string; high: string };
      percent: number;
      percentText: string;
      caption: string;
      tiles: { tone: Tone; icon: "diabetes" | "bp" | "tb"; label: string; value?: string; status: string }[];
      next: { text: string; href: string };
    }
  | { kind: "lab"; title: string; subtitle: string; badge: string; rows: { tone: Tone; name: string; value: string; pill: string }[] }
  | {
      kind: "data";
      title: string;
      subtitle: string;
      seriesLabel: string;
      chartLabel: string;
      chartHint: string;
      bars: { label: string; name: string; kmText: string; km: number; top: boolean }[];
      stats: { value: string; label: string }[];
    };

const TILE_ICON = { diabetes: Droplet, bp: Gauge, tb: Wind } as const;
const TONE_CLASS: Record<Tone, string> = {
  ok: "text-emerald-800",
  caution: "text-amber-900",
  danger: "text-[#A3442F]",
};

export function HeroVisual({ data, active = true }: { data: HeroVisualData; active?: boolean }) {
  return (
    <div className="mx-auto w-full max-w-md select-none lg:max-w-none">
      <Card className="overflow-hidden rounded-2xl border-[#E2DDD2] bg-white p-5 text-[#18181B] shadow-none sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-label font-semibold text-[#18181B]">{data.title}</p>
            {data.kind === "data" && <p className="mt-1 text-caption text-[#57534E]">{data.subtitle}</p>}
          </div>
          {data.kind === "risk" && <Badge className="shrink-0">{data.badge}</Badge>}
          {data.kind === "lab" && <Badge className="shrink-0">{data.badge}</Badge>}
        </div>
        <Separator className="mb-4" />
        {data.kind === "risk" && <RiskCard data={data} />}
        {data.kind === "lab" && <LabCard data={data} />}
        {data.kind === "data" && <DataCard data={data} active={active} />}
      </Card>
    </div>
  );
}

function RiskCard({ data }: { data: Extract<HeroVisualData, { kind: "risk" }> }) {
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-4xl font-bold tracking-tight tabular-nums text-[#18181B]">{data.percentText}</p>
          <p className="mt-1 text-caption tabular-nums text-[#57534E]">{data.caption}</p>
        </div>
        <Badge variant="normal" className="text-caption tabular-nums">{data.riskBadge}</Badge>
      </div>

      <div
        role="img"
        aria-label={`${data.percentText} ${data.riskBadge}`}
        className="mt-5"
      >
        <div className="relative">
          <div className="flex h-2.5 gap-1 overflow-hidden rounded-full">
            <span className="flex-[5] bg-emerald-700" />
            <span className="flex-[15] bg-amber-600" />
            <span className="flex-[10] bg-[#A3442F]" />
          </div>
          <span
            aria-hidden
            className="absolute -top-1.5 size-[22px] -translate-x-1/2 rounded-full border-[3px] border-white bg-[#1F241D] ring-1 ring-[#1F241D]"
            style={{ left: `${Math.min(98, Math.max(2, (data.percent / 30) * 100))}%` }}
          />
        </div>
        <div className="mt-2 flex text-micro font-medium text-[#57534E]">
          <span className="flex-[5]">{data.riskLevels.low}</span>
          <span className="flex-[15] text-center">{data.riskLevels.moderate}</span>
          <span className="flex-[10] text-right">{data.riskLevels.high}</span>
        </div>
      </div>

      <ul className="mt-5 grid grid-cols-3 divide-x divide-[#E2DDD2] rounded-lg border border-[#E2DDD2]">
        {data.tiles.map((tile) => {
          const Icon = TILE_ICON[tile.icon];
          return (
            <li key={tile.label} className="flex min-w-0 flex-col gap-2 px-2.5 py-3 sm:px-3">
              <span className="flex items-start gap-1.5 text-micro font-medium leading-4 text-[#57534E]">
                <Icon aria-hidden size={14} className="mt-0.5 shrink-0" />
                <span>{tile.label}</span>
              </span>
              {tile.value && <span className="text-label font-semibold tabular-nums text-[#18181B]">{tile.value}</span>}
              <span className={`mt-auto text-micro font-semibold leading-4 ${TONE_CLASS[tile.tone]}`}>{tile.status}</span>
            </li>
          );
        })}
      </ul>

      <Separator className="my-4" />
      <Link href={data.next.href} className="inline-flex items-center gap-1.5 text-label font-semibold text-[#705D28] hover:underline">
        {data.next.text}
        <ArrowRight aria-hidden size={16} />
      </Link>
    </div>
  );
}

function LabCard({ data }: { data: Extract<HeroVisualData, { kind: "lab" }> }) {
  return (
    <ul className="divide-y divide-[#E2DDD2]">
      {data.rows.map((row) => (
        <li
          key={row.name}
          className={`grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 border-l-2 py-3 pl-3 ${
            row.tone === "caution" ? "border-l-amber-600 bg-[#FFFBF2]" : "border-l-transparent"
          }`}
        >
          <span className="min-w-0 text-caption font-semibold leading-5 tabular-nums text-[#18181B]">{row.name}</span>
          <span className="whitespace-nowrap text-caption font-semibold tabular-nums text-[#18181B]">{row.value}</span>
          <Badge variant={row.tone === "caution" ? "caution" : "normal"} className="whitespace-nowrap tabular-nums">
            {row.pill}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

function DataCard({ data, active }: { data: Extract<HeroVisualData, { kind: "data" }>; active: boolean }) {
  const initialIndex = Math.max(0, data.bars.findIndex((bar) => bar.top));
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const selected = data.bars[selectedIndex] ?? data.bars[initialIndex];
  const max = Math.max(1, ...data.bars.map((bar) => bar.km));

  return (
    <div>
      <figure aria-label={data.chartLabel}>
        <figcaption className="mb-3 flex items-start justify-between gap-2">
          <p className="text-micro font-medium text-[#57534E]">{data.seriesLabel}</p>
          <div className="flex min-w-0 items-start gap-1">
            {selected && (
              <p aria-live="polite" className="pt-1 text-right text-caption font-bold tabular-nums text-[#705D28]">
                {selected.name} · {selected.kmText}
              </p>
            )}
          <TooltipProvider delayDuration={250}>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  aria-label={data.chartHint}
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[#57534E] hover:bg-[#F7F5F0] hover:text-[#1F241D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#705D28]"
                >
                  <Info aria-hidden size={16} />
                </button>
              </TooltipTrigger>
              <TooltipContent>{data.chartHint}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          </div>
        </figcaption>

        <ul className="grid h-36 grid-cols-7 items-end gap-1">
          {data.bars.map((bar, index) => {
            const isSelected = index === selectedIndex;
            const height = Math.max(8, (bar.km / max) * 82);
            return (
              <li key={bar.name} className="h-full min-w-0">
                <button
                  type="button"
                  aria-label={`${bar.name}: ${bar.kmText}`}
                  aria-pressed={isSelected}
                  onMouseEnter={() => setSelectedIndex(index)}
                  onMouseLeave={() => setSelectedIndex(initialIndex)}
                  onFocus={() => setSelectedIndex(index)}
                  onBlur={() => setSelectedIndex(initialIndex)}
                  className="group flex h-full w-full flex-col items-center justify-end rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#705D28]"
                >
                  <span className="relative flex w-full flex-1 items-end justify-center">
                    {isSelected && (
                      <span
                        aria-hidden
                        className="absolute z-10 whitespace-nowrap text-micro font-bold tabular-nums text-[#1F241D]"
                        style={{ bottom: `calc(${height}% + 3px)` }}
                      >
                        {bar.kmText}
                      </span>
                    )}
                    <span
                      aria-hidden
                      className={`w-full rounded-t-sm transition-[height,background-color] duration-300 ease-enter ${
                        isSelected ? "bg-[#705D28]" : "bg-[#E5E0D5] group-hover:bg-[#D8D1C2]"
                      }`}
                      style={{ height: active ? `${height}%` : "0%", transitionDelay: active ? `${index * 25}ms` : "0ms" }}
                    />
                  </span>
                  <span
                    aria-hidden
                    className={`h-6 w-full truncate pt-1 text-center text-micro ${
                      isSelected ? "font-bold text-[#1F241D]" : "font-medium text-[#57534E]"
                    }`}
                  >
                    {bar.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </figure>

      <Separator className="my-4" />
      <ul className="grid grid-cols-3 divide-x divide-[#E2DDD2]">
        {data.stats.map((stat) => (
          <li key={stat.label} className="min-w-0 px-2 first:pl-0 last:pr-0">
            <p className="text-h3 font-bold tracking-tight tabular-nums text-[#18181B]">{stat.value}</p>
            <p className="mt-1 text-micro leading-4 tabular-nums text-[#57534E]">{stat.label}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
