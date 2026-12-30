#!/usr/bin/env node
/**
 * Zero-dependency Node.js 24 example for biboo/eu-epd-carbon-hub on Apify.
 *
 * Usage:
 *   Offline demo:  node examples/bom-carbon-calculator.mjs --demo
 *   Live API run:  APIFY_TOKEN=... node examples/bom-carbon-calculator.mjs --query "concrete" --nodes "oekobaudat,epditaly" --max 5
 */

import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ACTOR_ENDPOINT =
  'https://api.apify.com/v2/acts/biboo~eu-epd-carbon-hub/run-sync-get-dataset-items';

function parseArgs(argv) {
  const args = {
    demo: false,
    query: '',
    nodes: ['oekobaudat', 'ibu', 'epditaly'],
    maxItems: 5,
    mode: 'detailed',
    onlyValid: true,
  };

  for (let i = 2; i < argv.length; i++) {
    const flag = argv[i];
    if (flag === '--demo') args.demo = true;
    else if (flag === '--query' && argv[i + 1]) args.query = argv[++i];
    else if (flag === '--nodes' && argv[i + 1]) {
      args.nodes = argv[++i]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (flag === '--max' && argv[i + 1]) {
      args.maxItems = Math.max(1, Math.min(50, Number.parseInt(argv[++i], 10) || 5));
    } else if (flag === '--mode' && argv[i + 1]) {
      args.mode = argv[++i] === 'search' ? 'search' : 'detailed';
    }
  }
  return args;
}

async function loadDemoRecords() {
  const here = dirname(fileURLToPath(import.meta.url));
  const raw = await readFile(join(here, 'sample-output.json'), 'utf8');
  return JSON.parse(raw);
}

async function fetchLiveEpds(args) {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    throw new Error(
      'Missing APIFY_TOKEN environment variable. Set APIFY_TOKEN or pass --demo for offline sample output.',
    );
  }

  const input = {
    mode: args.mode,
    nodes: args.nodes,
    onlyValid: args.onlyValid,
    maxItems: args.maxItems,
  };
  if (args.query) {
    input.query = args.query;
  }

  const url = `${ACTOR_ENDPOINT}?token=${encodeURIComponent(token)}&memory=256`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Apify API error (${res.status}): ${text.slice(0, 300)}`);
  }

  return res.json();
}

function formatNumber(val) {
  return typeof val === 'number' && Number.isFinite(val) ? val.toFixed(2) : 'n/a';
}

async function main() {
  const args = parseArgs(process.argv);
  const records = args.demo ? await loadDemoRecords() : await fetchLiveEpds(args);

  if (!Array.isArray(records) || records.length === 0) {
    console.log('No EPD records matched your filters.');
    return;
  }

  const rows = records.map((r) => ({
    Node: r.node,
    Standard: r.en15804Standard ?? 'n/a',
    Product: String(r.name ?? '').slice(0, 48),
    Manufacturer: String(r.owner ?? 'n/a').slice(0, 26),
    Unit: r.declaredUnitText ?? 'n/a',
    'GWP A1-A3 (kg CO2e)': formatNumber(r.gwpTotalA1A3),
    'Module D': formatNumber(r.gwpTotalD),
    ValidUntil: r.validUntilDate ?? r.validUntilYear ?? 'n/a',
  }));

  console.log(
    `\nEU Construction EPD Embodied Carbon Report (${args.demo ? 'OFFLINE DEMO' : 'LIVE APIFY'} — ${records.length} records)\n`,
  );
  console.table(rows);

  const numericA1A3 = records
    .map((r) => r.gwpTotalA1A3)
    .filter((n) => typeof n === 'number' && Number.isFinite(n));

  if (numericA1A3.length > 0) {
    const sum = numericA1A3.reduce((acc, n) => acc + n, 0);
    console.log(
      `Summary: ${numericA1A3.length}/${records.length} records include GWP A1-A3 | Sum across 1 declared unit each = ${sum.toFixed(2)} kg CO2e`,
    );
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
