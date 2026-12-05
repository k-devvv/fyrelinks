"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  CheckCircle2,
  Copy,
  Monitor,
  RotateCcw,
  Search,
  Smartphone,
} from "lucide-react";

interface AdFields {
  headline1: string;
  headline2: string;
  headline3: string;
  description1: string;
  description2: string;
  url: string;
}

interface SimulatorState {
  searchQuery: string;
  ourAd: AdFields;
  competitorAd: AdFields;
  ourAdFirst: boolean;
  device: "desktop" | "mobile";
}

const HEADLINE_LIMIT = 30;
const DESCRIPTION_LIMIT = 90;
const STORAGE_KEY = "fyrelinkz-competitor-ads-simulator-v1";

const DEFAULT_STATE: SimulatorState = {
  searchQuery: "best local ai workflow tools",
  ourAd: {
    headline1: "FyreLinkz AI Resource Hub",
    headline2: "Local AI & ComfyUI Guides",
    headline3: "Zero-Fluff Hardware Specs",
    description1:
      "Practical AI hardware guides, VRAM calculators, and tested local model benchmarks.",
    description2:
      "Built for creators running open-weights models without cloud lock-in.",
    url: "https://fyrelinkz.com/hardware/vram-calculator",
  },
  competitorAd: {
    headline1: "Enterprise Cloud AI Suite",
    headline2: "Scale GPU Clusters Fast",
    headline3: "Start Your 14-Day Trial",
    description1:
      "Deploy managed inference endpoints in minutes with usage-based cloud billing.",
    description2:
      "Book a demo with our sales team to unlock custom enterprise pricing tiers.",
    url: "https://example-competitor.com/ai-cloud",
  },
  ourAdFirst: true,
  device: "desktop",
};

function parseDisplayUrl(rawUrl: string): {
  domain: string;
  breadcrumb: string;
  fullGreenUrl: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      domain: "example.com",
      breadcrumb: "https://example.com",
      fullGreenUrl: "https://example.com",
    };
  }

  try {
    const normalized = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const parsed = new URL(normalized);
    const domain = parsed.hostname.replace(/^www\./i, "");
    const segments = parsed.pathname
      .split("/")
      .filter(Boolean)
      .slice(0, 2);
    const breadcrumb =
      segments.length > 0
        ? `https://${domain} › ${segments.join(" › ")}`
        : `https://${domain}`;
    return {
      domain,
      breadcrumb,
      fullGreenUrl: breadcrumb,
    };
  } catch {
    const clean = trimmed.replace(/^https?:\/\//i, "").split("/")[0] || "example.com";
    return {
      domain: clean,
      breadcrumb: `https://${clean}`,
      fullGreenUrl: `https://${clean}`,
    };
  }
}

function buildHeadlinePreview(ad: AdFields): string {
  const parts = [ad.headline1, ad.headline2, ad.headline3]
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts.join(" | ") : "Your Ad Headline Appears Here";
}

function buildDescriptionPreview(ad: AdFields): string {
  const parts = [ad.description1, ad.description2]
    .map((part) => part.trim())
    .filter(Boolean);
  return parts.length > 0
    ? parts.join(" ")
    : "Your ad description text will appear here. Add Description 1 and Description 2 to preview how it reads in search results.";
}

function getOverLimitCount(ad: AdFields): number {
  let count = 0;
  if (ad.headline1.length > HEADLINE_LIMIT) count += 1;
  if (ad.headline2.length > HEADLINE_LIMIT) count += 1;
  if (ad.headline3.length > HEADLINE_LIMIT) count += 1;
  if (ad.description1.length > DESCRIPTION_LIMIT) count += 1;
  if (ad.description2.length > DESCRIPTION_LIMIT) count += 1;
  return count;
}

interface FieldCounterProps {
  label: string;
  value: string;
  limit: number;
  isTextarea?: boolean;
  placeholder: string;
  onChange: (value: string) => void;
}

function AdInputField({
  label,
  value,
  limit,
  isTextarea = false,
  placeholder,
  onChange,
}: FieldCounterProps) {
  const length = value.length;
  const isOver = length > limit;
  const isNear = !isOver && length >= Math.floor(limit * 0.9);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
          {label}
        </label>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
            isOver
              ? "bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
              : isNear
                ? "bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300"
                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
          }`}
        >
          {isOver && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
          {length}/{limit}
        </span>
      </div>

      {isTextarea ? (
        <textarea
          rows={2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 ${
            isOver
              ? "border-rose-500 bg-rose-50/40 text-slate-900 focus:ring-rose-500/30 dark:border-rose-500 dark:bg-rose-950/20 dark:text-slate-100"
              : "border-slate-300 bg-white text-slate-900 focus:border-orange-500 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          }`}
        />
      ) : (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-lg border px-3 py-2 text-sm transition-colors focus:outline-none focus:ring-2 ${
            isOver
              ? "border-rose-500 bg-rose-50/40 text-slate-900 focus:ring-rose-500/30 dark:border-rose-500 dark:bg-rose-950/20 dark:text-slate-100"
              : "border-slate-300 bg-white text-slate-900 focus:border-orange-500 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          }`}
        />
      )}

      {isOver && (
        <p className="flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Exceeds Google Ads {limit}-character limit by {length - limit}{" "}
          {length - limit === 1 ? "character" : "characters"} — may be truncated.
        </p>
      )}
    </div>
  );
}

interface AdEditorCardProps {
  title: string;
  badge: string;
  badgeClass: string;
  ad: AdFields;
  onChange: (updated: AdFields) => void;
  onCopy: () => void;
  copied: boolean;
}

function AdEditorCard({
  title,
  badge,
  badgeClass,
  ad,
  onChange,
  onCopy,
  copied,
}: AdEditorCardProps) {
  const overCount = getOverLimitCount(ad);

  const updateField = (field: keyof AdFields, value: string) => {
    onChange({ ...ad, [field]: value });
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-950/70">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {title}
          </h2>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}>
            {badge}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {overCount > 0 ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/80 dark:text-rose-300">
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              {overCount} over limit
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              All limits OK
            </span>
          )}
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>

      <div className="space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <AdInputField
            label="Headline 1"
            value={ad.headline1}
            limit={HEADLINE_LIMIT}
            placeholder="Primary keyword or brand"
            onChange={(v) => updateField("headline1", v)}
          />
          <AdInputField
            label="Headline 2"
            value={ad.headline2}
            limit={HEADLINE_LIMIT}
            placeholder="Key value proposition"
            onChange={(v) => updateField("headline2", v)}
          />
          <AdInputField
            label="Headline 3"
            value={ad.headline3}
            limit={HEADLINE_LIMIT}
            placeholder="Call to action"
            onChange={(v) => updateField("headline3", v)}
          />
        </div>

        <div className="grid grid-cols-1 gap-3">
          <AdInputField
            label="Description 1"
            value={ad.description1}
            limit={DESCRIPTION_LIMIT}
            isTextarea
            placeholder="Describe your product or service benefit clearly (max 90 chars)"
            onChange={(v) => updateField("description1", v)}
          />
          <AdInputField
            label="Description 2"
            value={ad.description2}
            limit={DESCRIPTION_LIMIT}
            isTextarea
            placeholder="Add supporting proof, pricing, or call to action (max 90 chars)"
            onChange={(v) => updateField("description2", v)}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
            Display / Final URL
          </label>
          <input
            type="text"
            value={ad.url}
            onChange={(e) => updateField("url", e.target.value)}
            placeholder="https://fyrelinkz.com/your-landing-page"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </section>
  );
}

interface SerpAdResultProps {
  label: string;
  isOurAd: boolean;
  ad: AdFields;
}

function SerpAdResult({ label, isOurAd, ad }: SerpAdResultProps) {
  const { domain, fullGreenUrl } = parseDisplayUrl(ad.url);
  const headlineText = buildHeadlinePreview(ad);
  const descriptionText = buildDescriptionPreview(ad);
  const overCount = getOverLimitCount(ad);

  return (
    <article
      className={`rounded-xl border p-4 transition ${
        isOurAd
          ? "border-blue-200/80 bg-white"
          : "border-slate-200/90 bg-white"
      }`}
    >
      {/* Top Sponsored + Identifier Row */}
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="text-[12px] font-bold leading-4 text-[#202124]">
          Sponsored
        </span>
        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
            isOurAd
              ? "bg-orange-100 text-orange-800"
              : "bg-slate-100 text-slate-600"
          }`}
        >
          {label}
        </span>
      </div>

      {/* Site Favicon + Domain + Green URL Row */}
      <div className="mb-1.5 flex items-center gap-2.5">
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#dadce0] bg-[#f1f3f4] text-[11px] font-bold uppercase text-[#202124]"
          aria-hidden="true"
        >
          {domain.slice(0, 1)}
        </div>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[14px] font-normal text-[#202124]">
            {domain}
          </div>
          <div className="truncate text-[12px] font-normal text-[#006621]">
            {fullGreenUrl}
          </div>
        </div>
      </div>

      {/* Blue Headline Link */}
      <h3 className="mb-1 text-[20px] font-normal leading-[1.3] text-[#1a0dab] hover:underline cursor-pointer break-words">
        {headlineText}
      </h3>

      {/* Description Copy */}
      <p className="text-[14px] font-normal leading-[1.58] text-[#4d5156] break-words">
        {descriptionText}
      </p>

      {overCount > 0 && (
        <div className="mt-2.5 flex items-center gap-1.5 rounded-md bg-rose-50 px-2.5 py-1.5 text-[11px] font-medium text-rose-700">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {overCount} {overCount === 1 ? "field exceeds" : "fields exceed"} Google Ads character limits.
        </div>
      )}
    </article>
  );
}

export default function CompetitorAdsSimulator() {
  const [state, setState] = useState<SimulatorState>(DEFAULT_STATE);
  const [copiedTarget, setCopiedTarget] = useState<"our" | "competitor" | null>(
    null
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<SimulatorState>;
        if (parsed && parsed.ourAd && parsed.competitorAd) {
          setState({
            searchQuery: parsed.searchQuery ?? DEFAULT_STATE.searchQuery,
            ourAd: { ...DEFAULT_STATE.ourAd, ...parsed.ourAd },
            competitorAd: {
              ...DEFAULT_STATE.competitorAd,
              ...parsed.competitorAd,
            },
            ourAdFirst:
              typeof parsed.ourAdFirst === "boolean"
                ? parsed.ourAdFirst
                : DEFAULT_STATE.ourAdFirst,
            device: parsed.device === "mobile" ? "mobile" : "desktop",
          });
        }
      }
    } catch {
      // Ignore malformed local storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  const handleReset = () => {
    setState(DEFAULT_STATE);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleSwapOrder = () => {
    setState((prev) => ({ ...prev, ourAdFirst: !prev.ourAdFirst }));
  };

  const handleCopyAd = async (target: "our" | "competitor") => {
    const ad = target === "our" ? state.ourAd : state.competitorAd;
    const text = [
      `Headline 1: ${ad.headline1}`,
      `Headline 2: ${ad.headline2}`,
      `Headline 3: ${ad.headline3}`,
      `Description 1: ${ad.description1}`,
      `Description 2: ${ad.description2}`,
      `URL: ${ad.url}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const orderedAds = state.ourAdFirst
    ? [
        { key: "our", label: "Our Ad", isOurAd: true, ad: state.ourAd },
        {
          key: "competitor",
          label: "Competitor Ad",
          isOurAd: false,
          ad: state.competitorAd,
        },
      ]
    : [
        {
          key: "competitor",
          label: "Competitor Ad",
          isOurAd: false,
          ad: state.competitorAd,
        },
        { key: "our", label: "Our Ad", isOurAd: true, ad: state.ourAd },
      ];

  return (
    <div className="my-6 space-y-5">
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-950/70">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300">
            100% Local-First · Saved in Browser
          </span>
          <span className="text-xs text-slate-600 dark:text-slate-400">
            Headlines: max 30 chars · Descriptions: max 90 chars
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSwapOrder}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            {state.ourAdFirst ? "Show Competitor First" : "Show Our Ad First"}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Sample
          </button>
        </div>
      </div>

      {/* Main Split-Screen Layout */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Ad Copy Inputs */}
        <div className="space-y-5 lg:col-span-6">
          <AdEditorCard
            title="Our Ad"
            badge="Your Copy"
            badgeClass="bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-300"
            ad={state.ourAd}
            onChange={(updated) => setState((prev) => ({ ...prev, ourAd: updated }))}
            onCopy={() => handleCopyAd("our")}
            copied={copiedTarget === "our"}
          />

          <AdEditorCard
            title="Competitor Ad"
            badge="Benchmark"
            badgeClass="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            ad={state.competitorAd}
            onChange={(updated) =>
              setState((prev) => ({ ...prev, competitorAd: updated }))
            }
            onCopy={() => handleCopyAd("competitor")}
            copied={copiedTarget === "competitor"}
          />
        </div>

        {/* RIGHT COLUMN: Live Google SERP Preview */}
        <div className="lg:sticky lg:top-6 lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-[#f8f9fa] p-4 shadow-sm sm:p-5">
            {/* Preview Header & Device Toggle */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#202124]">
                  Live Google Search SERP Preview
                </h2>
                <p className="text-xs text-[#5f6368]">
                  Simulated ad auction placement (zero live scraping)
                </p>
              </div>

              <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setState((p) => ({ ...p, device: "desktop" }))}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    state.device === "desktop"
                      ? "bg-[#1a73e8] text-white"
                      : "text-[#5f6368] hover:text-[#202124]"
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setState((p) => ({ ...p, device: "mobile" }))}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    state.device === "mobile"
                      ? "bg-[#1a73e8] text-white"
                      : "text-[#5f6368] hover:text-[#202124]"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                  Mobile
                </button>
              </div>
            </div>

            {/* Simulated Google Search Container */}
            <div
              className={`mx-auto rounded-2xl border border-[#dadce0] bg-white p-4 shadow-sm transition-all sm:p-5 ${
                state.device === "mobile" ? "max-w-[390px]" : "w-full"
              }`}
            >
              {/* Mock Google Search Bar */}
              <div className="mb-5 flex items-center gap-3 rounded-full border border-[#dfe1e5] bg-white px-4 py-2 shadow-sm">
                <Search
                  className="h-4 w-4 shrink-0 text-[#9aa0a6]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  aria-label="Simulated Google search query"
                  value={state.searchQuery}
                  onChange={(e) =>
                    setState((prev) => ({
                      ...prev,
                      searchQuery: e.target.value,
                    }))
                  }
                  placeholder="Enter simulated search query..."
                  className="w-full bg-transparent text-[14px] text-[#202124] focus:outline-none"
                />
              </div>

              {/* SERP Ads Stack */}
              <div className="space-y-4">
                {orderedAds.map((item) => (
                  <SerpAdResult
                    key={item.key}
                    label={item.label}
                    isOurAd={item.isOurAd}
                    ad={item.ad}
                  />
                ))}
              </div>

              {/* Simulated Organic Result Hint */}
              <div className="mt-5 border-t border-[#ebebeb] pt-4 opacity-60">
                <div className="mb-1 h-3 w-40 rounded bg-[#e8eaed]" />
                <div className="mb-2 h-4 w-64 rounded bg-[#d2e3fc]" />
                <div className="h-3 w-full rounded bg-[#f1f3f4]" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
