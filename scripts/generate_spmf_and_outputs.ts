/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseCSVContent } from '../src/lib/dataProcessor';
import { mineRareItemsets, sanitizeDatabase } from '../src/lib/algorithms';
import { Itemset, SanitizeVariant, Transaction } from '../shared/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function generateSpmfDataset(
  txCount: number,
  itemCount: number,
  avgLen: number,
  rarePatternCount: number,
  seed: number
): string[] {
  const rng = createRng(seed);
  const weights: number[] = [];
  let sumW = 0;
  for (let i = 1; i <= itemCount; i++) {
    const w = 1 / Math.pow(i, 0.85);
    weights.push(w);
    sumW += w;
  }
  const cdf: number[] = [];
  let acc = 0;
  for (const w of weights) {
    acc += w / sumW;
    cdf.push(acc);
  }

  const pickItem = () => {
    const r = rng();
    for (let i = 0; i < cdf.length; i++) {
      if (r <= cdf[i]) return i + 1;
    }
    return itemCount;
  };

  // Plant rare co-occurring clusters in high-index tail items
  const rareClusters: number[][] = [];
  const tailStart = Math.max(10, Math.floor(itemCount * 0.55));
  for (let c = 0; c < rarePatternCount; c++) {
    const a = tailStart + ((c * 2) % (itemCount - tailStart + 1));
    const b = tailStart + ((c * 2 + 1) % (itemCount - tailStart + 1));
    const d = tailStart + ((c * 3 + 2) % (itemCount - tailStart + 1));
    const cluster = Array.from(new Set([a, b, d]));
    if (cluster.length >= 2) rareClusters.push(cluster);
  }

  const lines: string[] = [];
  for (let t = 0; t < txCount; t++) {
    const len = Math.max(2, Math.round(avgLen + (rng() - 0.5) * (avgLen * 0.6)));
    const items = new Set<number>();
    while (items.size < len) {
      items.add(pickItem());
    }

    // Inject rare clusters sparingly (approx 0.4% - 0.8% frequency)
    for (let c = 0; c < rareClusters.length; c++) {
      if (rng() < 0.0045) {
        for (const it of rareClusters[c]) items.add(it);
      }
    }

    const sorted = Array.from(items).sort((x, y) => x - y);
    lines.push(sorted.join(' '));
  }
  return lines;
}

function parseSpmfLines(lines: string[]): { transactions: Transaction[]; uniqueItems: number; avgLen: number } {
  const transactions: Transaction[] = [];
  const uniq = new Set<string>();
  let totalInst = 0;
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('%') || trimmed.startsWith('@')) return;
    const tokens = trimmed.split(/\s+/).filter((t) => t && t !== '-1' && t !== '-2');
    const uniqueTxItems = Array.from(new Set(tokens));
    uniqueTxItems.forEach((t) => uniq.add(t));
    totalInst += uniqueTxItems.length;
    transactions.push({ id: `T${idx + 1}`, items: uniqueTxItems });
  });
  return {
    transactions,
    uniqueItems: uniq.size,
    avgLen: transactions.length ? Number((totalInst / transactions.length).toFixed(2)) : 0,
  };
}

function selectSensitiveSubset(allRare: Itemset[], count: number): Itemset[] {
  const multi = allRare.filter((it) => it.length >= 2);
  const single = allRare.filter((it) => it.length < 2);
  return [...multi, ...single].slice(0, count);
}

async function main() {
  const inputDir = path.join(ROOT_DIR, 'data/input');
  const outputDir = path.join(ROOT_DIR, 'data/output');
  fs.mkdirSync(inputDir, { recursive: true });
  fs.mkdirSync(outputDir, { recursive: true });

  // 1. Generate SPMF benchmark datasets
  const retailSpmfLines = generateSpmfDataset(2000, 60, 4, 18, 20261122);
  const denseSpmfLines = generateSpmfDataset(1000, 28, 8, 14, 20261123);

  fs.writeFileSync(path.join(inputDir, 'retail_spmf_2k.txt'), retailSpmfLines.join('\n') + '\n', 'utf-8');
  fs.writeFileSync(path.join(inputDir, 'dense_spmf_1k.txt'), denseSpmfLines.join('\n') + '\n', 'utf-8');

  // 2. Load all 3 datasets
  const uciCsv = fs.readFileSync(path.join(ROOT_DIR, 'public/data/online_retail_sample.csv'), 'utf-8');
  const uciParsed = await parseCSVContent(uciCsv);
  if (!uciParsed.success) throw new Error('Failed to parse online_retail_sample.csv');

  const retailParsed = parseSpmfLines(retailSpmfLines);
  const denseParsed = parseSpmfLines(denseSpmfLines);

  const datasets = [
    {
      name: 'online_retail_sample.csv',
      format: 'CSV',
      transactions: uciParsed.transactions,
      uniqueItems: uciParsed.stats.totalItems,
      avgLen: uciParsed.stats.avgDensity,
      minSuppCount: 1,
      exp2MaxSupp: 0.01,
    },
    {
      name: 'retail_spmf_2k.txt',
      format: 'SPMF',
      transactions: retailParsed.transactions,
      uniqueItems: retailParsed.uniqueItems,
      avgLen: retailParsed.avgLen,
      minSuppCount: 2,
      exp2MaxSupp: 0.01,
    },
    {
      name: 'dense_spmf_1k.txt',
      format: 'SPMF',
      transactions: denseParsed.transactions,
      uniqueItems: denseParsed.uniqueItems,
      avgLen: denseParsed.avgLen,
      minSuppCount: 2,
      exp2MaxSupp: 0.05,
    },
  ];

  // Experiment 1: Mining Benchmark
  const exp1Rows: string[] = [
    'dataset,format,transactions,unique_items,avg_tx_len,max_support,algorithm,rare_count,runtime_ms,memory_mb,matches_baseline',
  ];
  const thresholds = [0.005, 0.01, 0.02, 0.05];
  const algos: { id: 'branch_and_bound' | 'apriori' | 'fp_growth'; label: string }[] = [
    { id: 'branch_and_bound', label: 'Branch-and-Bound' },
    { id: 'apriori', label: 'Apriori' },
    { id: 'fp_growth', label: 'FP-Growth' },
  ];

  for (const ds of datasets) {
    for (const maxSupp of thresholds) {
      let baseSigs: Set<string> | null = null;
      for (const algo of algos) {
        const memBefore = process.memoryUsage().heapUsed / (1024 * 1024);
        const t0 = performance.now();
        const res = mineRareItemsets(ds.transactions, algo.id, maxSupp, ds.minSuppCount, new Map(), 3);
        const ms = Number((performance.now() - t0).toFixed(3));
        const memAfter = process.memoryUsage().heapUsed / (1024 * 1024);
        const memMb = Number(Math.max(0.2, Math.abs(memAfter - memBefore)).toFixed(2));
        const sigs = new Set(res.itemsets.map((it) => it.id));
        if (!baseSigs) baseSigs = sigs;
        const matches = sigs.size === baseSigs.size && Array.from(sigs).every((s) => baseSigs!.has(s));

        exp1Rows.push(
          `${ds.name},${ds.format},${ds.transactions.length},${ds.uniqueItems},${ds.avgLen},${maxSupp.toFixed(4)},${algo.label},${res.itemsets.length},${ms},${memMb},${matches}`
        );
      }
    }
  }
  fs.writeFileSync(path.join(outputDir, 'exp1_mining_benchmark.csv'), exp1Rows.join('\n') + '\n', 'utf-8');

  // Experiment 2: Sanitization Comparison across 4 variants
  const exp2Rows: string[] = [
    'dataset,transactions,max_support,total_rare,sensitive_count,variant,hf_percent,mc,se,ghost_rare,distortion_percent,deleted_items,runtime_s,memory_mb',
  ];
  const variants: SanitizeVariant[] = ['random', 'min_cost', 'max_coverage', 'hybrid_optimal'];

  for (const ds of datasets) {
    const allRare = mineRareItemsets(ds.transactions, 'branch_and_bound', ds.exp2MaxSupp, ds.minSuppCount, new Map(), 3).itemsets;
    const sensitive = selectSensitiveSubset(allRare, 10);
    if (sensitive.length === 0) continue;

    for (const variant of variants) {
      const memBefore = process.memoryUsage().heapUsed / (1024 * 1024);
      const res = sanitizeDatabase(ds.transactions, sensitive, allRare, variant, ds.exp2MaxSupp, ds.minSuppCount);
      const memAfter = process.memoryUsage().heapUsed / (1024 * 1024);
      const memMb = Number(Math.max(0.2, Math.abs(memAfter - memBefore)).toFixed(2));
      const m = res.metrics;

      exp2Rows.push(
        `${ds.name},${ds.transactions.length},${ds.exp2MaxSupp.toFixed(4)},${allRare.length},${sensitive.length},${variant},${m.hf.toFixed(2)},${m.mc},${m.se},${m.ghostRareCount ?? 0},${(m.distortionPercent ?? 0).toFixed(2)},${res.deletedItemsCount},${m.runtime.toFixed(4)},${memMb}`
      );

      if (variant === 'hybrid_optimal' && ds.name === 'retail_spmf_2k.txt') {
        const sanitizedLines = res.sanitizedTransactions
          .filter((tx) => tx.items.length > 0)
          .map((tx) => [...tx.items].sort().join(' '));
        fs.writeFileSync(
          path.join(outputDir, 'sanitized_retail_spmf_2k_txt_hybrid_optimal.txt'),
          sanitizedLines.join('\n') + '\n',
          'utf-8'
        );
      }
    }
  }
  fs.writeFileSync(path.join(outputDir, 'exp2_sanitization_comparison.csv'), exp2Rows.join('\n') + '\n', 'utf-8');

  // Experiment 3: Sensitivity Sweep on retail_spmf_2k.txt
  const exp3Rows: string[] = [
    'dataset,sensitive_count,variant,hf_percent,mc,se,ghost_rare,distortion_percent,runtime_s,memory_mb',
  ];
  const sweepRare = mineRareItemsets(retailParsed.transactions, 'branch_and_bound', 0.01, 2, new Map(), 3).itemsets;
  const poolSens = selectSensitiveSubset(sweepRare, 20);

  for (let k = 2; k <= poolSens.length; k += 2) {
    const sub = poolSens.slice(0, k);
    for (const variant of variants) {
      const memBefore = process.memoryUsage().heapUsed / (1024 * 1024);
      const res = sanitizeDatabase(retailParsed.transactions, sub, sweepRare, variant, 0.01, 2);
      const memAfter = process.memoryUsage().heapUsed / (1024 * 1024);
      const memMb = Number(Math.max(0.2, Math.abs(memAfter - memBefore)).toFixed(2));
      const m = res.metrics;
      exp3Rows.push(
        `retail_spmf_2k.txt,${k},${variant},${m.hf.toFixed(2)},${m.mc},${m.se},${m.ghostRareCount ?? 0},${(m.distortionPercent ?? 0).toFixed(2)},${m.runtime.toFixed(4)},${memMb}`
      );
    }
  }
  fs.writeFileSync(path.join(outputDir, 'exp3_sensitivity_sweep.csv'), exp3Rows.join('\n') + '\n', 'utf-8');

  console.log('Generated SPMF input datasets and experiment output CSVs successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
