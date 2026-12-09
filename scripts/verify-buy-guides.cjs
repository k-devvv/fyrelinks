const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

require.extensions[".ts"] = (module, filename) => {
  const code = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  }).outputText;
  module._compile(code, filename);
};

const {
  BUY_GUIDES,
  GUIDE_GROUPS,
  getBuyGuide,
  recommendGuide,
} = require(path.resolve("lib/buy-guides.ts"));
const { REDIRECT_MAP, resolveRedirect } = require(path.resolve("lib/redirects.ts"));

function assertAmazonIndiaRedirect(slug, context) {
  assert.ok(
    Object.prototype.hasOwnProperty.call(REDIRECT_MAP, slug),
    `${context}: goSlug "${slug}" missing from REDIRECT_MAP`
  );
  const tagged = resolveRedirect(slug, { FYRE_AFF_AMAZON_IN: "testtag-21" });
  assert.ok(
    tagged && tagged.includes("amazon.in") && tagged.includes("tag=testtag-21"),
    `${context}: resolveRedirect failed for "${slug}" (got ${tagged})`
  );
}

function fieldCombinations(fields) {
  let combos = [{}];
  for (const field of fields) {
    const next = [];
    for (const combo of combos) {
      for (const option of field.options) {
        next.push({ ...combo, [field.id]: option.value });
      }
    }
    combos = next;
  }
  return combos;
}

assert.equal(BUY_GUIDES.length, 12, "Expected 12 India buying guides");
assert.equal(
  new Set(BUY_GUIDES.map((g) => g.slug)).size,
  BUY_GUIDES.length,
  "All buying guide slugs must be unique"
);

// Verify GUIDE_GROUPS coverage
const guideGroupSet = new Set(BUY_GUIDES.map((g) => g.group));
for (const group of GUIDE_GROUPS) {
  assert.ok(guideGroupSet.has(group), `GUIDE_GROUPS entry "${group}" has no guides`);
}
for (const group of guideGroupSet) {
  assert.ok(GUIDE_GROUPS.includes(group), `Guide group "${group}" missing from GUIDE_GROUPS`);
}

// Verify getBuyGuide handles valid, unknown, and prototype-pollution-like slugs safely
assert.equal(getBuyGuide("unknown-guide-slug"), undefined, "Unknown slug must return undefined");
assert.equal(getBuyGuide("__proto__"), undefined, "__proto__ slug must return undefined");
assert.equal(getBuyGuide("constructor"), undefined, "constructor slug must return undefined");
assert.equal(resolveRedirect("__proto__"), undefined, "__proto__ redirect must return undefined");

let totalCombinations = 0;

for (const guide of BUY_GUIDES) {
  assert.equal(getBuyGuide(guide.slug)?.slug, guide.slug, `${guide.slug}: getBuyGuide lookup failed`);
  assert.ok(guide.title.trim() && guide.shortTitle.trim(), `${guide.slug}: titles required`);
  const svgPath = path.resolve(`public/art/buy/${guide.slug}.svg`);
  assert.ok(fs.existsSync(svgPath), `${guide.slug}: visual SVG asset missing`);
  const svgSource = fs.readFileSync(svgPath, "utf8");
  assert.equal(
    /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/.test(svgSource),
    false,
    `${guide.slug}: SVG contains unescaped ampersand`
  );
  assert.ok(guide.fields.length >= 2, `${guide.slug}: at least 2 interactive fields`);
  assert.ok(guide.tiers.length >= 2, `${guide.slug}: at least 2 tiers`);
  assert.ok(guide.avoidMistakes.length >= 3, `${guide.slug}: at least 3 mistakes`);
  assert.ok(guide.faqs.length >= 3, `${guide.slug}: at least 3 FAQs`);

  const combinations = fieldCombinations(guide.fields);
  assert.ok(combinations.length > 0, `${guide.slug}: expected option combinations`);

  for (const combo of combinations) {
    totalCombinations += 1;
    const rec = recommendGuide(guide.slug, combo);
    assert.ok(rec.headline.trim(), `${guide.slug}: headline required for ${JSON.stringify(combo)}`);
    assert.ok(rec.summary.trim(), `${guide.slug}: summary required for ${JSON.stringify(combo)}`);
    assert.ok(rec.ctaLabel.trim(), `${guide.slug}: ctaLabel required for ${JSON.stringify(combo)}`);
    assert.ok(rec.specs.length > 0, `${guide.slug}: specs required for ${JSON.stringify(combo)}`);
    assertAmazonIndiaRedirect(rec.goSlug, `${guide.slug} ${JSON.stringify(combo)}`);
  }

  for (const tier of guide.tiers) {
    assertAmazonIndiaRedirect(tier.goSlug, `${guide.slug} tier "${tier.label}"`);
  }
}

// Targeted regression checks for edge cases fixed in Phase 2
const gpuEntry = recommendGuide("laptop-finder", { workload: "gpu", budget: "entry" });
assert.match(gpuEntry.summary, /₹75k–₹85k\+/, "laptop-finder gpu+entry should clarify ₹75k–₹85k+ floor");

const laptopPowerBank = recommendGuide("chargers-power-banks", {
  devices: "laptop",
  priority: "battery",
});
assert.equal(
  laptopPowerBank.goSlug,
  "amazon-in-powerbank-65w",
  "chargers-power-banks laptop+battery must route to amazon-in-powerbank-65w"
);

console.log(
  `Buying guides verified: ${BUY_GUIDES.length} India matchers, ${totalCombinations} option combinations, GUIDE_GROUPS, and all /go/amazon-in-* redirects.`
);
