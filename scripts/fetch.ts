#!/usr/bin/env node
/**
 * Pull a day's puzzle text, personal input and worked examples, and scaffold
 * the solution + test files. Safe to re-run: it never overwrites your code,
 * and re-fetches the puzzle text so part 2 appears once you unlock it.
 *
 *   ./aoc fetch 1       # one day
 *   ./aoc fetch --all   # every unlocked day
 */
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fetchPuzzleHtml, fetchInput } from '../lib/aoc.ts';
import { articles, codeBlocks, toMarkdown, title } from '../lib/html.ts';
import { paths, pad } from '../lib/paths.ts';
import { ROOT, YEAR } from '../lib/config.ts';
import { emptyExpected, readExpected, type Expected } from '../lib/testkit.ts';
import { parseArgs, die } from '../lib/cli.ts';

const TEMPLATES = join(ROOT, 'templates');

export async function fetchDay(day: number, force = false): Promise<void> {
  const p = paths(day);
  mkdirSync(p.examples, { recursive: true });

  const html = await fetchPuzzleHtml(day);
  const parts = articles(html);
  if (!parts.length) throw new Error(`No puzzle text for day ${day} — not unlocked, or the session cookie is stale.`);

  const name = title(html) ?? `Day ${day}`;
  const md = [`# ${name}`, '', `<https://adventofcode.com/${YEAR}/day/${day}>`, '', ...parts.map(toMarkdown)].join('\n');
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

  if (!existsSync(p.input) || force) writeFileSync(p.input, await fetchInput(day));

  // expected.json: keep answers already filled in, add any new examples.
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
      .replaceAll('__YEAR__', String(YEAR))
      .replaceAll('__DAY__', String(day))
      .replaceAll('__TITLE__', name);
    writeFileSync(dest, body);
  }

  const inputLines = readFileSync(p.input, 'utf8').replace(/\n$/, '').split('\n').length;
  console.log(`✔ ${name}`);
  console.log(`  ${relative(ROOT, p.dir)}/ — puzzle.md, input.txt (${inputLines} lines), ${written.length} example(s)`);
  if (parts.length === 1) console.log('  part 2 is still locked; re-run this after you submit part 1');
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);

  if (argv.includes('--all')) {
    const last = lastUnlockedDay();
    if (!last) return console.log(`No days unlocked yet for ${YEAR}.`);
    for (let day = 1; day <= last; day++) {
      try {
        await fetchDay(day, argv.includes('--force'));
      } catch (e) {
        console.error(`✖ day ${day}: ${e instanceof Error ? e.message : e}`);
      }
    }
    return;
  }

  const { day, flags } = parseArgs(argv);
  await fetchDay(day, flags.has('force'));
}

/** Day N unlocks at midnight EST (UTC-5) on Dec N. */
function lastUnlockedDay(): number {
  const est = new Date(Date.now() - 5 * 3600_000);
  if (est.getUTCFullYear() < YEAR) return 0;
  if (est.getUTCFullYear() > YEAR) return 25;
  if (est.getUTCMonth() < 11) return 0;
  return Math.min(25, est.getUTCDate());
}

// Only run when invoked directly — submit.ts imports fetchDay from here.
if (import.meta.filename === process.argv[1]) main().catch(die);
