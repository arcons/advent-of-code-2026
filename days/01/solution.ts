// Day 1: Dusty Shed  —  https://adventofcode.com/2026/day/1
// Read the puzzle in ./puzzle.md. Input is ./input.txt (not committed).
import { lines, numbers, sum } from "../../lib/parse.ts";

export function part1(input: string): number | string {
  console.log("input", lines(input));
  const allNumbers = numbers(input);
  const mapCount = new Map<number, number>();
  for (const n of allNumbers) {
    mapCount.set(n, (mapCount.get(n) || 0) + 1);
  }
  // Get the three most common numbers and their counts
  const mostCommon = [...mapCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3);
  console.log("mostCommon", mostCommon);
  // multiple the three most common numbers together
  const product = mostCommon.reduce((acc, [num]) => acc * num, 1);
  console.log("product", product);
  return product;
}

export function part2(input: string): number | string {
  console.log("input", lines(input));
  const allNumbers = numbers(input);
  const mapCount = new Map<number, number>();
  for (const n of allNumbers) {
    mapCount.set(n, (mapCount.get(n) || 0) + 1);
  }
  // Get the three most common numbers and their counts
  const mostCommon = [...mapCount.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(-3, mapCount.size);
  console.log("mostCommon", mostCommon);
  // multiple the three most common numbers together
  const product = mostCommon.reduce((acc, [num]) => acc * num, 1);
  console.log("product", product);
  return product;
}
