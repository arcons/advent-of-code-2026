import { part1, part2 } from './solution.ts';
import { runExampleTests } from '../../../lib/testkit.ts';

// Reads ./expected.json: each example file plus its expected answer.
// Cases with a null answer are skipped, so put the numbers from the puzzle
// text in expected.json and the tests light up.
runExampleTests(import.meta.url, { part1, part2 });
