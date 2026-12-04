import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export type Answer = string | number | null;
export type Solver = (input: string) => string | number;

export interface Expected {
  part1: { example: string; answer: Answer }[];
  part2: { example: string; answer: Answer }[];
  input: { part1: Answer; part2: Answer };
}

export const emptyExpected = (examples: string[]): Expected => ({
  part1: examples.map((example) => ({ example, answer: null })),
  part2: examples.map((example) => ({ example, answer: null })),
  input: { part1: null, part2: null },
});

export function readExpected(dir: string): Expected {
  const file = join(dir, 'expected.json');
  if (!existsSync(file)) return emptyExpected([]);
  return JSON.parse(readFileSync(file, 'utf8')) as Expected;
}

/**
 * Drop this in a day's solution.test.ts:
 *
 *   import { part1, part2 } from './solution.ts';
 *   import { runExampleTests } from '../../../lib/testkit.ts';
 *   runExampleTests(import.meta.url, { part1, part2 });
 *
 * Cases whose expected answer is still null are skipped, so the suite stays
 * green until you fill the answers in from the puzzle text.
 */
export function runExampleTests(
  metaUrl: string,
  solvers: { part1?: Solver; part2?: Solver },
  imported?: Expected,
): void {
  const dir = dirname(fileURLToPath(metaUrl));
  // Prefer the statically imported JSON: it puts expected.json in the module
  // graph, so `node --test --watch` re-runs when you fill an answer in.
  const expected = imported ?? readExpected(dir);

  for (const part of [1, 2] as const) {
    const solver = solvers[`part${part}`];
    const cases = expected[`part${part}`] ?? [];

    for (const [i, c] of cases.entries()) {
      const name = `part${part} — ${c.example}`;
      const file = join(dir, 'examples', c.example);
      test(name, { skip: skipReason(solver, c.answer, file, i) }, () => {
        assert.equal(String(solver!(readFileSync(file, 'utf8'))), String(c.answer));
      });
    }

    const real = expected.input?.[`part${part}`] ?? null;
    const inputFile = join(dir, 'input.txt');
    test(`part${part} — real input`, { skip: skipReason(solver, real, inputFile) }, () => {
      assert.equal(String(solver!(readFileSync(inputFile, 'utf8'))), String(real));
    });
  }
}

function skipReason(solver: Solver | undefined, answer: Answer, file: string, i?: number): string | false {
  if (!solver) return 'no solver exported yet';
  if (answer === null || answer === undefined) {
    return i === undefined
      ? 'no confirmed answer yet (submit fills this in)'
      : 'expected answer not filled in yet — see expected.json';
  }
  if (!existsSync(file)) return `missing ${file}`;
  return false;
}
