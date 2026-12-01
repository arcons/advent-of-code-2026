#!/usr/bin/env node
/**
 * Run your solution and print the answer.
 *
 *   npm run solve -- 1                 # both parts, real input
 *   npm run solve -- 2026 1 2          # year, day, part
 *   npm run solve -- 1 --example=01    # run against examples/01.txt
 */
import { solve, fmtMs, type Part } from '../lib/solve.ts';
import { parseArgs, die } from '../lib/cli.ts';

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const { year, day, part } = parseArgs(argv);
  const example = argv.find((a) => a.startsWith('--example'))?.split('=')[1] ?? undefined;
  const wanted: Part[] = part ? [part] : [1, 2];

  console.log(`${year} day ${day}${example ? ` (examples/${example}.txt)` : ''}`);
  for (const p of wanted) {
    try {
      const { answer, ms } = await solve(year, day, p, example);
      console.log(`  part${p}: ${answer}   (${fmtMs(ms)})`);
    } catch (e) {
      console.log(`  part${p}: — ${e instanceof Error ? e.message : e}`);
    }
  }
}

main().catch(die);
