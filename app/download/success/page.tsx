import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Download } from "lucide-react";

export const metadata: Metadata = {
  title: "Payment Successful — Download Lead List | FyreLinkz",
  description: "Your FyreLinkz Data Foundry CSV lead list is ready to download.",
};

export default function DownloadSuccessPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center text-white">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-8 shadow-2xl">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Payment Successful.
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          Your lead list is ready. Click below to download the CSV.
        </p>

        <a
          href="/leads.csv"
          download
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download CSV (/leads.csv)
        </a>

        <Link
          href="/"
          className="mt-5 inline-block text-xs font-medium text-zinc-500 transition hover:text-zinc-300"
        >
          ← Back to FyreLinkz Data Foundry
        </Link>
      </div>
    </main>
  );
}
