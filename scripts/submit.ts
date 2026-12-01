#!/usr/bin/env node
/**
 * Run a part and post the answer to adventofcode.com.
 *
 *   npm run submit -- 1 1                # day 1 part 1, asks before posting
 *   npm run submit -- 2026 1 2 --yes     # no prompt
 *   npm run submit -- 1 1 --answer=1234  # post a value instead of running code
 *
 * On a correct answer it records the answer in expected.json (so the test
 * suite locks it in) and re-fetches the puzzle to pull down part 2.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { relative } from 'node:path';
import { submitAnswer } from '../lib/aoc.ts';
import { solve, fmtMs } from '../lib/solve.ts';
import { paths } from '../lib/paths.ts';
import { ROOT } from '../lib/config.ts';
import { readExpected } from '../lib/testkit.ts';
import { parseArgs, die } from '../lib/cli.ts';
import { fetchDay } from './fetch.ts';

interface Attempt { part: 1 | 2; answer: string; verdict: string; at: string }

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const { year, day, part, flags } = parseArgs(argv, { wantPart: true });
  const p = paths(year, day);
  const override = argv.find((a) => a.startsWith('--answer'))?.split('=')[1];

  const expected = readExpected(p.dir);
  const already = expected.input?.[`part${part!}`];
  if (already !== null && already !== undefined && !flags.has('force')) {
    console.log(`part${part} of ${year} day ${day} is already solved (${already}). Pass --force to submit anyway.`);
    return;
  }

  let answer = override;
  if (!answer) {
    const r = await solve(year, day, part!, undefined);
    answer = r.answer;
    console.log(`part${part} → ${answer}   (${fmtMs(r.ms)})`);
  }

  const attempts = readAttempts(p.dir);
  const repeat = attempts.find((a) => a.part === part && a.answer === answer);
  if (repeat && !flags.has('force')) {
    console.log(`You already submitted ${answer} for part${part} (${repeat.verdict}). Not sending it again.`);
    return;
  }

  if (!flags.has('yes')) {
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const ok = await rl.question(`Submit ${answer} for ${year} day ${day} part ${part}? [y/N] `);
    rl.close();
    if (!/^y(es)?$/i.test(ok.trim())) return console.log('Not submitted.');
  }

  const verdict = await submitAnswer(year, day, part!, answer);
  attempts.push({ part: part!, answer, verdict: verdict.status, at: new Date().toISOString() });
  writeFileSync(`${p.dir}/attempts.json`, JSON.stringify(attempts, null, 2) + '\n');

  switch (verdict.status) {
    case 'correct': {
      console.log(`★ Correct! ${year} day ${day} part ${part} = ${answer}`);
      expected.input ??= { part1: null, part2: null };
      expected.input[`part${part!}`] = answer;
      writeFileSync(p.expected, JSON.stringify(expected, null, 2) + '\n');
      console.log(`  recorded in ${relative(ROOT, p.expected)} — \`npm test\` now guards it`);
      if (part === 1) {
        console.log('  pulling part 2…');
        await fetchDay(year, day);
      }
      break;
    }
    case 'incorrect':
      console.log(`✖ Wrong answer${verdict.hint ? ` — your answer is ${verdict.hint}` : ''}.`);
      console.log(`  ${verdict.message}`);
      break;
    case 'too-soon':
      console.log(`⏲ Too soon${verdict.waitSeconds ? ` — wait ${verdict.waitSeconds}s` : ''}. Nothing was counted against you.`);
      break;
    case 'wrong-level':
      console.log('↯ That part is already done (or part 1 is still open). Re-run `npm run fetch` for this day.');
      break;
    default:
      console.log(`? Unrecognised response:\n  ${verdict.message.slice(0, 400)}`);
  }
}

function readAttempts(dir: string): Attempt[] {
  const file = `${dir}/attempts.json`;
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Attempt[]) : [];
}

main().catch(die);
