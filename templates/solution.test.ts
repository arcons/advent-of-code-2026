import { part1, part2 } from './solution.ts';
import { runExampleTests } from '../../lib/testkit.ts';
import expected from './expected.json' with { type: 'json' };

// Cases in expected.json with a null answer are skipped: put the number from
// the puzzle text in and the case goes red until your solver agrees.
// Importing the JSON (rather than reading it) means `./aoc watch` re-runs
// as soon as you save an answer.
runExampleTests(import.meta.url, { part1, part2 }, expected);
