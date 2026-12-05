"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Activity,
  CalendarClock,
  ExternalLink,
  Search,
  ShieldCheck,
} from "lucide-react";
import rawData from "@/data.json";

interface CompetitorRecord {
  domain: string;
  transparencyUrl: string;
  totalActiveAds: string;
  earliestRunDate: string;
  scrapedAt?: string;
}

interface CompetitorData {
  updatedAt: string;
  competitors: CompetitorRecord[];
}

const data = rawData as CompetitorData;

function normalizeDomainInput(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return "";
  try {
    const withProtocol = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const hostname = new URL(withProtocol).hostname;
    return hostname.replace(/^www\./i, "");
  } catch {
    return trimmed
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .split("/")[0];
  }
}

function parseAdCount(raw: string): number {
  const cleaned = raw.replace(/[~,\s]/g, "").toUpperCase();
  const match = cleaned.match(/^([\d.]+)([KMB])?$/);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  if (Number.isNaN(num)) return 0;
  const suffix = match[2];
  if (suffix === "K") return Math.round(num * 1000);
  if (suffix === "M") return Math.round(num * 1000000);
  if (suffix === "B") return Math.round(num * 1000000000);
  return Math.round(num);
}

function formatUpdatedAt(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

export default function CompetitorIntelDashboard() {
  const sortedCompetitors = useMemo(() => {
    return [...(data.competitors || [])]
      .map((item) => ({
        ...item,
        numericAds: parseAdCount(item.totalActiveAds),
      }))
      .sort((a, b) => b.numericAds - a.numericAds);
  }, []);

  const maxAds = useMemo(() => {
    return Math.max(...sortedCompetitors.map((c) => c.numericAds), 1);
  }, [sortedCompetitors]);

  const [query, setQuery] = useState<string>(
    sortedCompetitors[0]?.domain ?? ""
  );
  const [selectedDomain, setSelectedDomain] = useState<string>(
    sortedCompetitors[0]?.domain ?? ""
  );
  const [notFoundDomain, setNotFoundDomain] = useState<string | null>(null);

  const activeRecord = useMemo(() => {
    return (
      sortedCompetitors.find(
        (c) => c.domain.toLowerCase() === selectedDomain.toLowerCase()
      ) ?? null
    );
  }, [sortedCompetitors, selectedDomain]);

  const handleAnalyze = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const normalized = normalizeDomainInput(query);
    if (!normalized) return;

    const match = sortedCompetitors.find(
      (c) =>
        c.domain.toLowerCase() === normalized ||
        c.domain.toLowerCase().includes(normalized)
    );

    if (match) {
      setSelectedDomain(match.domain);
      setQuery(match.domain);
      setNotFoundDomain(null);
    } else {
      setNotFoundDomain(normalized);
    }
  };

  const handleSelectRow = (domain: string) => {
    setSelectedDomain(domain);
    setQuery(domain);
    setNotFoundDomain(null);
  };

  return (
    <div className="my-6 rounded-2xl border border-slate-800 bg-[#0B0F19] p-5 text-slate-100 shadow-xl sm:p-7">
      {/* Top Header + Last Updated */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/90 pb-5">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Static Snapshot · Zero External APIs
          </span>
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Competitor Intelligence Overview
          </h2>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2 text-right">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Last Updated
          </div>
          <div className="text-xs font-semibold text-emerald-300 tabular-nums">
            {formatUpdatedAt(data.updatedAt)}
          </div>
        </div>
      </div>

      {/* Single URL Search Bar */}
      <form
        onSubmit={handleAnalyze}
        className="mb-6 flex flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter competitor domain URL (e.g., competitor-example.com)"
            aria-label="Competitor domain URL"
            className="w-full rounded-xl border border-slate-700 bg-[#111827] py-3 pl-10 pr-4 text-sm text-white placeholder-slate-400 transition focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/25"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
        >
          Analyze
        </button>
      </form>

      {notFoundDomain && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-200">
          No entry found for <strong>{notFoundDomain}</strong> in{" "}
          <code>data.json</code>. Showing metrics for{" "}
          <strong>{selectedDomain || "the top tracked domain"}</strong> instead,
          or pick a domain from the table below.
        </div>
      )}

      {/* KPI Dashboard Cards */}
      {activeRecord && (
        <div className="mb-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Card 1: Total Active Ads */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
              <span>Total Active Ads</span>
              <Activity className="h-4 w-4 text-orange-400" aria-hidden="true" />
            </div>
            <div className="text-3xl font-extrabold tracking-tight text-white tabular-nums">
              {activeRecord.totalActiveAds}
            </div>
            <p className="mt-1.5 truncate text-xs text-slate-400">
              Domain: <span className="text-slate-200">{activeRecord.domain}</span>
            </p>
          </div>

          {/* Card 2: Earliest Ad Date */}
          <div className="rounded-xl border border-slate-800 bg-[#111827] p-5">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
              <span>Earliest Ad Date</span>
              <CalendarClock
                className="h-4 w-4 text-cyan-400"
                aria-hidden="true"
              />
            </div>
            <div className="text-3xl font-extrabold tracking-tight text-white">
              {activeRecord.earliestRunDate}
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              First observed active campaign date
            </p>
          </div>

          {/* Card 3: Google Ads Transparency Center Link */}
          <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#111827] p-5">
            <div>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Ads Transparency Center
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                Inspect all verified creatives, formats, and regional run
                history for <strong>{activeRecord.domain}</strong>.
              </p>
            </div>
            <a
              href={activeRecord.transparencyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-orange-500/40 bg-orange-500/15 px-4 py-2.5 text-xs font-semibold text-orange-300 transition hover:bg-orange-500/25"
            >
              View Google Ads Transparency
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Competitor Comparison Table */}
      <section className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827]">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              Competitor Comparison Table
            </h3>
            <p className="text-xs text-slate-400">
              Ranked by active ad volume from <code>data.json</code>
            </p>
          </div>
          <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-300 tabular-nums">
            {sortedCompetitors.length} domains
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Domain</th>
                <th className="px-5 py-3">Active Ads</th>
                <th className="px-5 py-3">Relative Volume</th>
                <th className="px-5 py-3">Earliest Ad Date</th>
                <th className="px-5 py-3 text-right">Transparency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {sortedCompetitors.map((item, idx) => {
                const pct = Math.max(
                  6,
                  Math.round((item.numericAds / maxAds) * 100)
                );
                const isSelected =
                  activeRecord?.domain.toLowerCase() ===
                  item.domain.toLowerCase();

                return (
                  <tr
                    key={item.domain}
                    onClick={() => handleSelectRow(item.domain)}
                    className={`cursor-pointer transition ${
                      isSelected
                        ? "bg-orange-500/10"
                        : "hover:bg-slate-800/40"
                    }`}
                  >
                    <td className="px-5 py-3.5 text-xs font-bold text-slate-400 tabular-nums">
                      #{idx + 1}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-white">
                      {item.domain}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-orange-300 tabular-nums">
                      {item.totalActiveAds}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="h-2.5 w-32 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-300">
                      {item.earliestRunDate}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <a
                        href={item.transparencyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
                      >
                        Open
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
