import type { RateBenchmark, RateBenchmarkOverall } from "@/types/marketplace";

// 真實成交樣本少過呢個數就唔公開顯示（保障隱私 + 避免誤導）
export const MIN_BENCHMARK_SAMPLE = 3;

export interface BenchmarkMatch {
  kind: "niche" | "overall" | "none";
  niche: string | null;
  sampleSize: number;
  median: number;
  min: number;
  max: number;
}

/**
 * 將 free-text niche（quote tool / profile）對返 campaign niche（dropdown 值）。
 * 先試 niche 精準/子字串匹配；唔得就 fallback 整體中位數；樣本不足就 none。
 */
export function matchBenchmark(
  rows: RateBenchmark[],
  overall: RateBenchmarkOverall | null,
  niche: string
): BenchmarkMatch {
  const needle = niche.trim().toLowerCase();
  const usable = rows.filter((r) => r.sample_size >= MIN_BENCHMARK_SAMPLE);
  let hit: RateBenchmark | undefined;
  if (needle) {
    hit =
      usable.find((r) => r.niche.toLowerCase() === needle) ??
      usable.find((r) => {
        const n = r.niche.toLowerCase();
        return needle.includes(n) || n.includes(needle);
      });
  }
  if (hit) {
    return {
      kind: "niche",
      niche: hit.niche,
      sampleSize: hit.sample_size,
      median: Number(hit.median_price),
      min: Number(hit.min_price),
      max: Number(hit.max_price),
    };
  }
  if (overall && overall.sample_size >= MIN_BENCHMARK_SAMPLE && overall.median_price != null) {
    return {
      kind: "overall",
      niche: null,
      sampleSize: overall.sample_size,
      median: Number(overall.median_price),
      min: Number(overall.min_price),
      max: Number(overall.max_price),
    };
  }
  return { kind: "none", niche: null, sampleSize: 0, median: 0, min: 0, max: 0 };
}

// 低於中位數 70% 就提示（唔禁止，只係俾資訊）
export const LOW_PRICE_RATIO = 0.7;

export function isLowPrice(price: number, benchmark: BenchmarkMatch): boolean {
  return benchmark.kind !== "none" && price > 0 && price < benchmark.median * LOW_PRICE_RATIO;
}
