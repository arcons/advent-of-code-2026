import { session, userAgent } from './config.ts';

const BASE = 'https://adventofcode.com';

let lastRequest = 0;
const MIN_GAP_MS = 1_000; // be a polite client

async function throttle(): Promise<void> {
  const wait = lastRequest + MIN_GAP_MS - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastRequest = Date.now();
}

async function request(path: string, init: RequestInit = {}): Promise<string> {
  await throttle();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      cookie: `session=${session()}`,
      'user-agent': userAgent(),
      ...(init.headers ?? {}),
    },
  });
  const body = await res.text();
  if (res.status === 404) {
    throw new Error(`Not found: ${path} — that puzzle probably has not unlocked yet.`);
  }
  if (res.status === 400 || /Puzzle inputs differ by user/i.test(body)) {
    throw new Error('Advent of Code rejected the session cookie. It may have expired — log in again and update AOC_SESSION in .env.');
  }
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}\n${body.slice(0, 500)}`);
  return body;
}

export const fetchPuzzleHtml = (year: number, day: number) => request(`/${year}/day/${day}`);

export const fetchInput = (year: number, day: number) => request(`/${year}/day/${day}/input`);

export type SubmitVerdict =
  | { status: 'correct'; message: string }
  | { status: 'incorrect'; message: string; hint?: 'too high' | 'too low' }
  | { status: 'too-soon'; message: string; waitSeconds?: number }
  | { status: 'wrong-level'; message: string }
  | { status: 'unknown'; message: string };

export async function submitAnswer(
  year: number,
  day: number,
  part: 1 | 2,
  answer: string,
): Promise<SubmitVerdict> {
  const html = await request(`/${year}/day/${day}/answer`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ level: String(part), answer }).toString(),
  });
  const main = /<main[^>]*>([\s\S]*?)<\/main>/i.exec(html)?.[1] ?? html;
  const message = stripTags(main).replace(/\s+/g, ' ').trim();

  if (/That's the right answer/i.test(message)) return { status: 'correct', message };
  if (/That's not the right answer/i.test(message)) {
    const hint = /too high/i.test(message) ? 'too high' : /too low/i.test(message) ? 'too low' : undefined;
    return { status: 'incorrect', message, hint };
  }
  if (/You gave an answer too recently/i.test(message)) {
    const m = /You have (?:(\d+)m )?(\d+)s left to wait/i.exec(message);
    const waitSeconds = m ? Number(m[1] ?? 0) * 60 + Number(m[2]) : undefined;
    return { status: 'too-soon', message, waitSeconds };
  }
  if (/don't seem to be solving the right level/i.test(message)) return { status: 'wrong-level', message };
  return { status: 'unknown', message };
}

export function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, ''));
}

export function decodeEntities(s: string): string {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');
}
