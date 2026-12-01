import { defaultYear } from './config.ts';

export interface Args {
  year: number;
  day: number;
  part?: 1 | 2;
  flags: Set<string>;
  rest: string[];
}

/**
 * Accepts, in any order: flags (--force), and 1-3 bare numbers meaning
 *   <day> | <year> <day> | <year> <day> <part>
 * A 4-digit number is always the year. Missing year falls back to AOC_YEAR.
 */
export function parseArgs(argv: string[], opts: { wantPart?: boolean } = {}): Args {
  const flags = new Set<string>();
  const rest: string[] = [];
  const nums: number[] = [];

  for (const a of argv) {
    if (a.startsWith('--')) flags.add(a.replace(/^--/, '').split('=')[0]);
    else if (/^\d+$/.test(a)) nums.push(Number(a));
    else rest.push(a);
  }

  let year: number | undefined;
  if (nums.length && nums[0] >= 2015 && nums[0] <= 2100) year = nums.shift();
  year ??= defaultYear();

  const day = nums.shift();
  if (day === undefined) {
    throw new Error('Which day? e.g. `npm run fetch -- 1` or `npm run fetch -- 2026 1`');
  }
  if (day < 1 || day > 25) throw new Error(`Day must be 1-25, got ${day}`);

  let part: 1 | 2 | undefined;
  const p = nums.shift();
  if (p !== undefined) {
    if (p !== 1 && p !== 2) throw new Error(`Part must be 1 or 2, got ${p}`);
    part = p;
  }
  if (opts.wantPart && part === undefined) throw new Error('Which part? Add 1 or 2 to the command.');

  return { year, day, part, flags, rest };
}

export function die(err: unknown): never {
  console.error(`\n✖ ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
}
