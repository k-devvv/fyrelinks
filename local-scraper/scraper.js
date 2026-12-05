const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");
const { chromium } = require("playwright-extra");
const stealth = require("puppeteer-extra-plugin-stealth")();

chromium.use(stealth);

// Replace with your target domains
const DOMAINS = ["makemytrip.com", "agoda.com", "goibibo.com"];
const REPO_ROOT = path.join(__dirname, "..");
const OUTPUT_FILE = path.join(REPO_ROOT, "data.json");
const SKIP_PUSH = process.argv.includes("--no-push");

function parseAdStats(pageText) {
  // Match patterns like "120 ads", "~1.2K ads", "0 ads"
  const adsMatch = pageText.match(/(~?[\d,.]+[KMB]?)\s+ads?\b/i);
  const totalActiveAds = adsMatch ? adsMatch[1] : "0";

  // Match visible date strings (e.g., "Jan 12, 2024" or "2024-01-12")
  const dateMatches =
    pageText.match(
      /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},\s+\d{4}\b|\b\d{4}-\d{2}-\d{2}\b/g
    ) || [];

  let earliestRunDate = null;
  if (dateMatches.length > 0) {
    const parsedDates = dateMatches
      .map((raw) => ({ raw, time: Date.parse(raw) }))
      .filter((item) => !Number.isNaN(item.time))
      .sort((a, b) => a.time - b.time);

    if (parsedDates.length > 0) {
      earliestRunDate = parsedDates[0].raw;
    }
  }

  return { totalActiveAds, earliestRunDate };
}

async function scrapeDomain(page, domain) {
  const url = `https://adstransparency.google.com/?region=anywhere&domain=${encodeURIComponent(domain)}`;
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });

  // Wait for SPA content to finish rendering
  await page.waitForTimeout(6000);

  const pageText = await page.evaluate(() => document.body.innerText || "");
  const { totalActiveAds, earliestRunDate } = parseAdStats(pageText);

  return {
    domain,
    transparencyUrl: url,
    totalActiveAds,
    earliestRunDate: earliestRunDate || "N/A",
    scrapedAt: new Date().toISOString(),
  };
}

function gitAutoPush() {
  if (SKIP_PUSH) {
    console.log("Skipping git auto-push (--no-push).");
    return;
  }

  try {
    execSync("git add data.json", { cwd: REPO_ROOT, stdio: "inherit" });

    // Only commit if data.json actually changed
    try {
      execSync("git diff --cached --quiet", { cwd: REPO_ROOT });
      console.log("No changes to data.json. Skipping commit.");
      return;
    } catch {
      // Non-zero exit means there are staged changes to commit
    }

    execSync('git commit -m "Daily Scrape"', {
      cwd: REPO_ROOT,
      stdio: "inherit",
    });
    execSync("git push", { cwd: REPO_ROOT, stdio: "inherit" });
    console.log("Git push completed.");
  } catch (err) {
    console.error("Git auto-push failed:", err.message);
  }
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 },
    locale: "en-US",
  });
  const page = await context.newPage();

  const results = {
    updatedAt: new Date().toISOString(),
    competitors: [],
  };

  try {
    for (const domain of DOMAINS) {
      console.log(`Scraping ${domain}...`);
      const entry = await scrapeDomain(page, domain);
      results.competitors.push(entry);
    }

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(results, null, 2), "utf8");
    console.log(`Saved ${OUTPUT_FILE}`);
  } finally {
    await browser.close();
  }

  gitAutoPush();
}

main().catch((err) => {
  console.error("Scraper error:", err);
  process.exit(1);
});
