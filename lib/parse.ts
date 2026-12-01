/** Small, boring helpers for chewing on puzzle input. Import what you need. */

export const lines = (input: string): string[] => input.replace(/\n+$/, '').split('\n');

export const blocks = (input: string): string[] => input.trim().split(/\n\s*\n/);

export const numbers = (input: string): number[] =>
  [...input.matchAll(/-?\d+/g)].map((m) => Number(m[0]));

export const grid = (input: string): string[][] => lines(input).map((l) => [...l]);

export const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);

export const product = (xs: number[]): number => xs.reduce((a, b) => a * b, 1);
