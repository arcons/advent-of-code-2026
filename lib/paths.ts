import { join } from 'node:path';
import { ROOT } from './config.ts';

export const pad = (day: number) => String(day).padStart(2, '0');

export function dayDir(year: number, day: number): string {
  return join(ROOT, 'days', String(year), pad(day));
}

export const paths = (year: number, day: number) => {
  const dir = dayDir(year, day);
  return {
    dir,
    solution: join(dir, 'solution.ts'),
    test: join(dir, 'solution.test.ts'),
    puzzle: join(dir, 'puzzle.md'),
    input: join(dir, 'input.txt'),
    examples: join(dir, 'examples'),
    expected: join(dir, 'expected.json'),
  };
};
