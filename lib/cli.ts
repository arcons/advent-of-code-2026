export interface Args {
  day: number;
  part?: 1 | 2;
  flags: Set<string>;
}

/** Accepts flags (--force) plus one or two bare numbers: <day> [part]. */
export function parseArgs(argv: string[], opts: { wantPart?: boolean } = {}): Args {
  const flags = new Set<string>();
  const nums: number[] = [];

  for (const a of argv) {
    if (a.startsWith('--')) flags.add(a.replace(/^--/, '').split('=')[0]);
    else if (/^\d+$/.test(a)) nums.push(Number(a));
  }

  const day = nums.shift();
  if (day === undefined) throw new Error('Which day? e.g. `./aoc fetch 1`');
  if (day < 1 || day > 25) throw new Error(`Day must be 1-25, got ${day}`);

  let part: 1 | 2 | undefined;
  const p = nums.shift();
  if (p !== undefined) {
    if (p !== 1 && p !== 2) throw new Error(`Part must be 1 or 2, got ${p}`);
    part = p;
  }
  if (opts.wantPart && part === undefined) throw new Error('Which part? Add 1 or 2 to the command.');

  return { day, part, flags };
}

export function die(err: unknown): never {
  console.error(`\n✖ ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
}
