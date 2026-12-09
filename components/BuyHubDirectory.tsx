"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { BUY_GUIDES, GUIDE_GROUPS, type GuideGroup } from "@/lib/buy-guides";

export default function BuyHubDirectory() {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<"All" | GuideGroup>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BUY_GUIDES.filter((g) => {
      const matchesGroup = group === "All" || g.group === group;
      if (!matchesGroup) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.shortTitle.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.group.toLowerCase().includes(q)
      );
    });
  }, [query, group]);

  return (
    <section className="space-y-6" aria-labelledby="hub-directory-heading">
      {/* Search & Group Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative min-w-0 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AC, inverter, RO purifier, TV, laptop, chair..."
            aria-label="Filter buying matchers"
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] py-2.5 pl-9 pr-3 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <div
          className="flex w-full flex-wrap gap-2 lg:w-auto"
          role="group"
          aria-label="Filter by category group"
        >
          {(["All", ...GUIDE_GROUPS] as const).map((item) => {
            const active = group === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setGroup(item)}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[var(--accent)] text-[var(--accent-ink)]"
                    : "border border-[var(--line)] bg-[var(--paper)] text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Cards */}
      <h2 id="hub-directory-heading" className="sr-only">
        India Buying Matchers
      </h2>
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--muted)]">
          No category matched &ldquo;{query}&rdquo;. Try clearing the search or
          selecting All.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((guide) => (
            <article
              key={guide.slug}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--surface)] transition hover:border-[var(--accent)] hover:shadow-md"
            >
              <Link
                href={`/buy/${guide.slug}`}
                className="block overflow-hidden border-b border-[var(--line)] bg-[var(--raised)]"
                tabIndex={-1}
                aria-hidden="true"
              >
                <img
                  src={`/art/buy/${guide.slug}.webp`}
                  alt=""
                  width={800}
                  height={450}
                  loading="lazy"
                  className="aspect-[16/9] h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </Link>

              <div className="flex flex-1 flex-col justify-between p-5">
                <div className="space-y-2.5">
                  <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                    {guide.group}
                  </span>
                  <h3 className="text-base font-bold leading-snug text-[var(--ink)]">
                    <Link href={`/buy/${guide.slug}`} className="hover:underline">
                      {guide.shortTitle}
                    </Link>
                  </h3>
                  <p className="text-xs leading-relaxed text-[var(--muted)]">
                    {guide.summary}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3">
                  <span className="text-[11px] font-medium text-[var(--muted)]">
                    {guide.tiers.length} spec tiers
                  </span>
                  <Link
                    href={`/buy/${guide.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline"
                  >
                    Open matcher
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
