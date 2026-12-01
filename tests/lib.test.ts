import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { lines, blocks, numbers, grid, sum, product } from '../lib/parse.ts';
import { articles, codeBlocks, toMarkdown, title } from '../lib/html.ts';
import { parseArgs } from '../lib/cli.ts';
import { runExampleTests } from '../lib/testkit.ts';

test('parse helpers', () => {
  assert.deepEqual(lines('a\nb\n'), ['a', 'b']);
  assert.deepEqual(blocks('a\n\nb\n'), ['a', 'b']);
  assert.deepEqual(numbers('a1 b-23'), [1, -23]);
  assert.deepEqual(grid('ab\ncd'), [['a', 'b'], ['c', 'd']]);
  assert.equal(sum([1, 2, 3]), 6);
  assert.equal(product([2, 3]), 6);
});

const PAGE = `<main><article class="day-desc"><h2>--- Day 1: Test ---</h2>
<p>Find the <em>biggest</em> number in <code>input</code>:</p>
<pre><code>1
22
3</code></pre>
<p>The answer is <em>22</em> &amp; done.</p></article></main>`;

test('html parsing', () => {
  const parts = articles(PAGE);
  assert.equal(parts.length, 1);
  assert.equal(title(PAGE), 'Day 1: Test');
  assert.deepEqual(codeBlocks(parts[0]), ['1\n22\n3\n']);
  const md = toMarkdown(parts[0]);
  assert.match(md, /## --- Day 1: Test ---/);
  assert.match(md, /\*\*biggest\*\*/);
  assert.match(md, /```\n1\n22\n3\n```/);
  assert.match(md, /& done\./);
});

test('arg parsing', () => {
  assert.deepEqual(pick(parseArgs(['2026', '7', '2'])), { year: 2026, day: 7, part: 2 });
  assert.equal(parseArgs(['2026', '7']).part, undefined);
  assert.equal(parseArgs(['2026', '7', '--yes']).flags.has('yes'), true);
  assert.throws(() => parseArgs(['2026', '0']), /Day must be 1-25/);
  assert.throws(() => parseArgs([]), /Which day/);
  const pickYear = parseArgs(['9']).year;
  assert.ok(pickYear >= 2015, 'falls back to a sensible year');
});

const pick = (a: ReturnType<typeof parseArgs>) => ({ year: a.year, day: a.day, part: a.part });

// The example harness itself: a throwaway day whose part1 answer is known.
const dir = mkdtempSync(join(tmpdir(), 'aoc-'));
mkdirSync(join(dir, 'examples'));
writeFileSync(join(dir, 'examples', '01.txt'), '1\n2\n3\n');
writeFileSync(join(dir, 'input.txt'), '10\n20\n');
writeFileSync(
  join(dir, 'expected.json'),
  JSON.stringify({
    part1: [{ example: '01.txt', answer: 6 }],
    part2: [{ example: '01.txt', answer: null }],
    input: { part1: 30, part2: null },
  }),
);
runExampleTests(pathToFileURL(join(dir, 'solution.test.ts')).href, {
  part1: (input) => sum(numbers(input)),
});
