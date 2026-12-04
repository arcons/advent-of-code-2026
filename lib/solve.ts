import { existsSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { paths } from './paths.ts';
import { ROOT } from './config.ts';

export type Part = 1 | 2;

export async function loadSolvers(day: number) {
  const p = paths(day);
  if (!existsSync(p.solution)) {
    throw new Error(`No solution at ${relative(ROOT, p.solution)} — run \`./aoc fetch ${day}\` first.`);
  }
  return (await import(p.solution)) as Record<string, ((input: string) => unknown) | undefined>;
}

export function readInput(day: number, example?: string): string {
  const p = paths(day);
  const file = example ? join(p.examples, example.endsWith('.txt') ? example : `${example}.txt`) : p.input;
  if (!existsSync(file)) throw new Error(`Missing ${relative(ROOT, file)} — run \`./aoc fetch ${day}\`.`);
  return readFileSync(file, 'utf8');
}

export async function solve(day: number, part: Part, example?: string): Promise<{ answer: string; ms: number }> {
  const solvers = await loadSolvers(day);
  const fn = solvers[`part${part}`];
  if (typeof fn !== 'function') throw new Error(`solution.ts does not export part${part}`);
  const input = readInput(day, example);
  const t0 = performance.now();
  const answer = fn(input);
  const ms = performance.now() - t0;
  if (answer === undefined || answer === null || answer === '') throw new Error(`part${part} returned nothing`);
  return { answer: String(answer), ms };
}

export const fmtMs = (ms: number): string => (ms < 1000 ? `${ms.toFixed(1)}ms` : `${(ms / 1000).toFixed(2)}s`);
