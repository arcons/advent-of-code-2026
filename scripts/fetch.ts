#!/usr/bin/env node
/**
 * Pull a day's puzzle text, personal input and worked examples, and scaffold
 * the solution + test files. Safe to re-run: it never overwrites your code,
 * and re-fetches the puzzle text so part 2 appears once you unlock it.
 *
 *   npm run fetch -- 1              # day 1 of AOC_YEAR
 *   npm run fetch -- 2026 7         # explicit year
 *   npm run fetch -- 2026 --all     # every unlocked day of that year
 */
import { mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fetchPuzzleHtml, fetchInput } from '../lib/aoc.ts';
import { articles, codeBlocks, toMarkdown, title } from '../lib/html.ts';
import { paths, pad } from '../lib/paths.ts';
import { ROOT, defaultYear } from '../lib/config.ts';
import { emptyExpected, readExpected, type Expected } from '../lib/testkit.ts';
import { parseArgs, die } from '../lib/cli.ts';

const TEMPLATES = join(ROOT, 'templates');

export async function fetchDay(year: number, day: number, force = false): Promise<void> {
  const p = paths(year, day);
  mkdirSync(p.examples, { recursive: true });

  const html = await fetchPuzzleHtml(year, day);
  const parts = articles(html);
  if (!parts.length) throw new Error(`No puzzle text found for ${year} day ${day} — not unlocked, or the session cookie is stale.`);

  const name = title(html) ?? `Day ${day}`;
  const md = [`# ${name}`, '', `<https://adventofcode.com/${year}/day/${day}>`, '', ...parts.map(toMarkdown)].join('\n');
  writeFileSync(p.puzzle, md);

  // Examples: every <pre><code> block in the puzzle, numbered in order.
  const blocks = parts.flatMap(codeBlocks);
  const written: string[] = [];
  for (const [i, block] of blocks.entries()) {
    const file = `${pad(i + 1)}.txt`;
    const dest = join(p.examples, file);
    if (!existsSync(dest) || force) writeFileSync(dest, block);
    written.push(file);
  }

  if (!existsSync(p.input) || force) {
    writeFileSync(p.input, await fetchInput(year, day));
  }

  // expected.json: keep answers you have already filled in, add any new examples.
  const prev: Expected = existsSync(p.expected) ? readExpected(p.dir) : emptyExpected([]);
  const merged = emptyExpected(written);
  for (const part of [1, 2] as const) {
    merged[`part${part}`] = written.map((example) => ({
      example,
      answer: prev[`part${part}`]?.find((c) => c.example === example)?.answer ?? null,
    }));
  }
  merged.input = prev.input ?? { part1: null, part2: null };
  writeFileSync(p.expected, JSON.stringify(merged, null, 2) + '\n');

  // Code files: created once, never clobbered.
  for (const [tpl, dest] of [['solution.ts', p.solution], ['solution.test.ts', p.test]] as const) {
    if (existsSync(dest)) continue;
    const body = readFileSync(join(TEMPLATES, tpl), 'utf8')
      .replaceAll('__YEAR__', String(year))
      .replaceAll('__DAY__', String(day))
      .replaceAll('__TITLE__', name);
    writeFileSync(dest, body);
  }

  const inputLines = readFileSync(p.input, 'utf8').replace(/\n$/, '').split('\n').length;
  console.log(`✔ ${name}`);
  console.log(`  ${relative(ROOT, p.dir)}/ — puzzle.md, input.txt (${inputLines} lines), ${written.length} example(s), solution.ts, solution.test.ts`);
  if (parts.length === 1) console.log('  part 2 is still locked; re-run this after you submit part 1');
  console.log(`  next: fill expected answers in ${relative(ROOT, p.expected)}, then solve in ${relative(ROOT, p.solution)}`);
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);

  if (argv.includes('--all')) {
    const yearArg = argv.find((a) => /^\d{4}$/.test(a));
    const year = yearArg ? Number(yearArg) : defaultYear();
    const last = lastUnlockedDay(year);
    if (!last) return console.log(`No days unlocked yet for ${year}.`);
    for (let day = 1; day <= last; day++) {
      try {
        await fetchDay(year, day, argv.includes('--force'));
      } catch (e) {
        console.error(`✖ day ${day}: ${e instanceof Error ? e.message : e}`);
      }
    }
    return;
  }

  const { year, day, flags } = parseArgs(argv);
  await fetchDay(year, day, flags.has('force'));
}

/** Day N unlocks at midnight EST (UTC-5) on Dec N. */
function lastUnlockedDay(year: number): number {
  const now = new Date();
  const est = new Date(now.getTime() - 5 * 3600_000);
  if (est.getUTCFullYear() < year) return 0;
  if (est.getUTCFullYear() > year) return 25;
  if (est.getUTCMonth() < 11) return 0;
  return Math.min(25, est.getUTCDate());
}

// Only run when invoked directly — submit.ts imports fetchDay from here.
if (import.meta.filename === process.argv[1]) main().catch(die);

