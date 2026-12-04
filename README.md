# Advent of Code 2026

Zero-install workspace. Node 24 runs the TypeScript directly and `node --test`
runs the tests, so there is nothing to build and no runtime dependencies.
(`npm install` only adds `tsc` for `npm run typecheck` and editor types.)

The year is fixed at 2026 — `YEAR` in `lib/config.ts`. Every command takes a day,
and sometimes a part. That's it.

## Commands

```sh
./aoc fetch 4        # pull puzzle, input and examples; scaffold the day
./aoc fetch --all    # every unlocked day
./aoc solve 4        # run both parts on your real input
./aoc solve 4 1      # just part 1
./aoc solve 4 --example=01
./aoc test           # every test
./aoc test 4         # one day
./aoc watch 4        # one day, re-run on save
./aoc submit 4 1     # run part 1 and post it (asks first)
```

## A day

```
days/04/
  puzzle.md          the puzzle, as Markdown          (gitignored)
  input.txt          your personal input              (gitignored)
  examples/01.txt    every code block from the puzzle (gitignored)
  expected.json      example answers — you fill these in
  solution.ts        export part1 / part2 here
  solution.test.ts   runs expected.json against your solvers
  attempts.json      what you submitted and what AoC said
```

Puzzle text and inputs are gitignored: Advent of Code asks that they not be
redistributed. Your code and `expected.json` are committed.

## Tests

`expected.json` pairs each example file with its answer:

```json
{ "part1": [{ "example": "01.txt", "answer": 186276 }],
  "part2": [{ "example": "01.txt", "answer": null }],
  "input": { "part1": null, "part2": null } }
```

`null` means skip, so the suite is green before you start. Put the answer from
the puzzle text in and the case goes red until your solver agrees.

Leave the `input` block alone: `./aoc submit` writes your confirmed answer there
once AoC accepts it, and from then on `./aoc test` re-runs the real input too.
Putting an example's answer there will just fail.

## Helpers

`lib/parse.ts`: `lines`, `blocks`, `numbers`, `grid`, `sum`, `product`.
