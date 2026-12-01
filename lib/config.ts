import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

/** Minimal .env loader: KEY=VALUE lines, # comments, optional quotes. */
export function loadEnv(): void {
  const file = join(ROOT, '.env');
  if (!existsSync(file)) return;
  for (const raw of readFileSync(file, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

export function session(): string {
  loadEnv();
  const s = process.env.AOC_SESSION?.trim();
  if (!s) {
    throw new Error(
      'AOC_SESSION is not set.\n' +
        '  1. Log in at https://adventofcode.com\n' +
        '  2. DevTools > Application > Cookies > copy the "session" value\n' +
        '  3. cp .env.example .env  and paste it in as AOC_SESSION=...',
    );
  }
  return s;
}

export function userAgent(): string {
  loadEnv();
  return process.env.AOC_USER_AGENT?.trim() || 'github.com/advent-of-code-runner (zero-dep node client)';
}

export function defaultYear(): number {
  loadEnv();
  const fromEnv = process.env.AOC_YEAR?.trim();
  if (fromEnv) return Number(fromEnv);
  const now = new Date();
  // Puzzles for year N unlock in December of year N.
  return now.getMonth() === 11 ? now.getFullYear() : now.getFullYear() - 1;
}
