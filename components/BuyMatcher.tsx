"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, CheckCircle2, SlidersHorizontal } from "lucide-react";
import SmartLink from "@/components/SmartLink";
import { getBuyGuide, recommendGuide } from "@/lib/buy-guides";

export default function BuyMatcher({ slug }: { slug: string }) {
  const guide = getBuyGuide(slug);

  const initialValues = useMemo(() => {
    const map: Record<string, string> = {};
    if (guide) {
      for (const field of guide.fields) {
        map[field.id] = field.defaultValue;
      }
    }
    return map;
  }, [guide]);

  const [values, setValues] = useState<Record<string, string>>(initialValues);

  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  if (!guide) return null;

  const rec = recommendGuide(guide.slug, values);

  return (
    <section
      className="my-6 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-sm sm:p-7"
      aria-labelledby="matcher-heading"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 text-[var(--accent)]"
            aria-hidden="true"
          />
          <h2
            id="matcher-heading"
            className="text-base font-bold text-[var(--ink)] sm:text-lg"
          >
            Interactive Spec &amp; Budget Matcher
          </h2>
        </div>
        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
          India (amazon.in)
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Inputs */}
        <div className="min-w-0 space-y-4 lg:col-span-5">
          {guide.fields.map((field) => (
            <div key={field.id} className="space-y-1.5">
              <label
                htmlFor={`field-${field.id}`}
                className="block text-xs font-semibold uppercase tracking-wide text-[var(--muted)]"
              >
                {field.label}
              </label>
              <select
                id={`field-${field.id}`}
                value={values[field.id] ?? field.defaultValue}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    [field.id]: e.target.value,
                  }))
                }
                className="w-full min-w-0 max-w-full rounded-xl border border-[var(--line)] bg-[var(--paper)] px-3.5 py-2.5 text-sm font-medium text-[var(--ink)] transition focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--glow)]"
              >
                {field.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {/* Live Recommendation */}
        <div
          className="min-w-0 flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--raised)] p-5 lg:col-span-7"
          aria-live="polite"
        >
          <div className="space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
              Recommended Spec
            </span>
            <h3 className="text-xl font-extrabold leading-snug text-[var(--ink)] sm:text-2xl">
              {rec.headline}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              {rec.summary}
            </p>

            {rec.specs.length > 0 && (
              <dl className="grid grid-cols-1 gap-2.5 border-t border-[var(--line)] pt-3 sm:grid-cols-3">
                {rec.specs.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-[var(--line)] bg-[var(--surface)] px-3 py-2"
                  >
                    <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
                      {item.label}
                    </dt>
                    <dd className="mt-0.5 text-xs font-bold text-[var(--ink)]">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="mt-5 flex flex-col gap-2 border-t border-[var(--line)] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-[var(--muted)]">
              Live prices checked directly on Amazon India.
            </span>
            <SmartLink
              href={`/go/${rec.goSlug}`}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-center text-sm font-semibold text-[var(--accent-ink)] transition hover:opacity-90 sm:w-auto"
            >
              <span>{rec.ctaLabel}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </SmartLink>
          </div>
        </div>
      </div>

      {/* Budget & Spec Tiers */}
      <div className="mt-7 border-t border-[var(--line)] pt-6">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
          Compare {guide.shortTitle} Tiers
        </h3>
        <div
          className={`grid grid-cols-1 gap-4 ${
            guide.tiers.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"
          }`}
        >
          {guide.tiers.map((tier) => (
            <article
              key={tier.goSlug}
              className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--paper)] p-4"
            >
              <div className="space-y-1.5">
                <span className="inline-block rounded-full bg-[var(--surface)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
                  {tier.priceBand}
                </span>
                <h4 className="text-sm font-bold text-[var(--ink)]">
                  {tier.label}
                </h4>
                <p className="text-xs leading-relaxed text-[var(--muted)]">
                  {tier.note}
                </p>
              </div>
              <SmartLink
                href={`/go/${tier.goSlug}`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Check live price on Amazon.in</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </SmartLink>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
