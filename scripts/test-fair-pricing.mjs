// Fair pricing E2E — schema check → RLS rate-card save → public read → benchmarks → helper logic
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n")
    .map((l) => l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/))
    .filter(Boolean)
    .map((m) => [m[1], m[2]])
);
const admin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const anon = () => createClient(env.SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? " — " + detail : ""}`);
};

// ---- 0. schema present? ----
const { error: colErr } = await admin.from("profiles").select("rate_card, rate_card_visibility").limit(1);
check("schema: profiles.rate_card columns exist", !colErr, colErr?.message);
const { error: viewErr } = await admin.from("rate_benchmarks").select("*").limit(1);
check("schema: rate_benchmarks view exists", !viewErr, viewErr?.message);
const { error: view2Err } = await admin.from("rate_benchmark_overall").select("*").maybeSingle();
check("schema: rate_benchmark_overall view exists", !view2Err, view2Err?.message);
if (colErr || viewErr || view2Err) {
  console.log("\nSCHEMA MISSING — run scripts/fair-pricing.sql in Supabase SQL Editor first.");
  process.exit(1);
}

// ---- 1. sign in demo creator + brand ----
const creatorClient = anon();
const { data: cAuth, error: cErr } = await creatorClient.auth.signInWithPassword({
  email: "creator.demo@lumiai.app", password: "DemoCreator#7mP4wR",
});
check("creator demo login", !cErr, cErr?.message);
const brandClient = anon();
const { data: bAuth, error: bErr } = await brandClient.auth.signInWithPassword({
  email: "brand.demo@lumiai.app", password: "DemoBrand#9xK2mQ",
});
check("brand demo login", !bErr, bErr?.message);
if (cErr || bErr) process.exit(1);
const creatorId = cAuth.user.id;
const brandId = bAuth.user.id;

// ---- 2. creator saves rate card through RLS (exactly what the UI does) ----
const card = {
  currency: "HKD",
  items: [
    { deliverable: "short-video", price: 1200 },
    { deliverable: "feed-post", price: 600 },
    { deliverable: "story-set", price: 350 },
  ],
  note: "E2E test card — includes one revision round.",
  updated_at: new Date().toISOString(),
};
const { error: saveErr } = await creatorClient
  .from("profiles")
  .update({ rate_card: card, rate_card_visibility: "public" })
  .eq("id", creatorId);
check("A1: creator saves rate card via RLS", !saveErr, saveErr?.message);

// ---- 3. brand reads the public rate card ----
const { data: pub, error: readErr } = await brandClient
  .from("profiles")
  .select("rate_card, rate_card_visibility")
  .eq("id", creatorId)
  .single();
check("A1: brand reads public rate card", !readErr && pub?.rate_card?.items?.length === 3, readErr?.message);

// ---- 4. brand cannot write someone else's rate card ----
const { error: hackErr } = await brandClient
  .from("profiles")
  .update({ rate_card: { currency: "HKD", items: [], note: "hack", updated_at: "" } })
  .eq("id", creatorId);
// RLS silently updates 0 rows; verify unchanged
const { data: after } = await admin.from("profiles").select("rate_card").eq("id", creatorId).single();
check("A1: brand cannot overwrite creator card", after?.rate_card?.items?.length === 3, hackErr?.message);

// ---- 5. seed 3 accepted offers in FRESH campaigns (unique per run, cleaned up after) ----
const runId = Date.now().toString(36);
const seededCampaignIds = [];
for (const [i, price] of [800, 1200, 1600].entries()) {
  const { data: nc, error: ncErr } = await admin.from("campaigns").insert({
    brand_id: brandId, title: `E2E-${runId}-${i}`, description: "seeded by fair-pricing E2E",
    budget: price, status: "active", niche: "Beauty",
  }).select().single();
  if (ncErr) { console.error("campaign seed failed:", ncErr.message); continue; }
  seededCampaignIds.push(nc.id);
  const { error: appErr } = await admin.from("applications").insert({
    campaign_id: nc.id, creator_id: creatorId, status: "accepted",
    message: "E2E benchmark seed", offered_price: price,
  });
  if (appErr) console.error("application seed failed:", appErr.message);
}
check("seed: 3 fresh campaigns + accepted offers", seededCampaignIds.length === 3, `seeded ${seededCampaignIds.length}`);

// expected values computed from raw rows (robust to pre-existing demo data)
const { data: rawAccepted } = await admin.from("applications").select("offered_price").eq("status", "accepted").gt("offered_price", 0);
const allPrices = (rawAccepted ?? []).map((r) => Number(r.offered_price)).sort((a, b) => a - b);
const expectedOverallMedian = allPrices.length % 2 === 1
  ? allPrices[(allPrices.length - 1) / 2]
  : (allPrices[allPrices.length / 2 - 1] + allPrices[allPrices.length / 2]) / 2;

const { data: benchRows, error: benchErr } = await brandClient.from("rate_benchmarks").select("*");
const beauty = benchRows?.find((r) => r.niche === "Beauty");
check("A2: Beauty benchmark present with real sample", !benchErr && beauty && beauty.sample_size >= 3, `n=${beauty?.sample_size}, median=${beauty?.median_price}`);
const { data: overall } = await brandClient.from("rate_benchmark_overall").select("*").maybeSingle();
check("A2: overall median matches raw computation", overall && Number(overall.median_price) === expectedOverallMedian, `view=${overall?.median_price} expected=${expectedOverallMedian}, n=${overall?.sample_size}`);

// ---- 6. helper logic (same functions the UI uses) ----
const { matchBenchmark, isLowPrice } = await import("../src/lib/rate-card.ts");
const m = matchBenchmark(benchRows ?? [], overall, "Beauty and skincare");
check("A2: free-text niche matches campaign niche", m.kind === "niche", m.kind);
const mOverall = matchBenchmark(benchRows ?? [], overall, "Underwater basket weaving");
check("A2: unknown niche falls back to overall", mOverall.kind === "overall", mOverall.kind);
check("A3: price below 70% of median → warn", isLowPrice(m.median * 0.5, m) === true);
check("A3: price at median → no warning", isLowPrice(m.median, m) === false);
const mNone = matchBenchmark([], null, "Beauty");
check("A2: no data → kind none (fallback text shows)", mNone.kind === "none");

// ---- 7. cleanup seeded rows so benchmarks stay real ----
await admin.from("applications").delete().in("campaign_id", seededCampaignIds);
await admin.from("campaigns").delete().in("id", seededCampaignIds);
const { data: afterClean } = await admin.from("campaigns").select("id").in("id", seededCampaignIds);
check("cleanup: seeded campaigns removed", (afterClean ?? []).length === 0);

console.log(`\n${results.filter((r) => r.ok).length}/${results.length} checks passed`);
process.exit(results.every((r) => r.ok) ? 0 : 1);
