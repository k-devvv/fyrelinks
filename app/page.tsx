import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FyreLinkz v2",
  description: "Something new is building.",
};

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#080B11] px-6 text-center text-slate-100">
      <div className="max-w-xl space-y-5">
        <span className="inline-flex items-center rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-orange-400">
          Coming Soon
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
          FyreLinkz v2
        </h1>
        <p className="text-base text-slate-400 sm:text-lg">
          Something new is building.
        </p>
      </div>
    </main>
  );
}
