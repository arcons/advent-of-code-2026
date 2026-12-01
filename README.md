# Advent of Code

Zero-install workspace for [Advent of Code](https://adventofcode.com). Node 24 runs
the TypeScript directly and `node --test` runs the tests, so there is nothing to
build and no runtime dependencies. (`npm install` only adds `tsc` for `npm run typecheck`
and editor types.)

## Setup

Your session cookie lives in `.env` (gitignored, already filled in):

```sh
cp .env.example .env   # paste the `session` cookie from adventofcode.com
```

## Daily loop

```sh
./aoc fetch 1              # pull puzzle text, your input, examples; scaffold code
./aoc solve 1              # run both parts against your real input
./aoc solve 1 --example=01 # run against examples/01.txt
npm test                   # run every day's example tests
./aoc submit 1 1           # run part 1 and post the answer (asks first)
```

Every command also works as `npm run fetch -- 1`, and takes an explicit year:
`./aoc fetch 2026 1`. Year defaults to `AOC_YEAR` in `.env`.

## What a day looks like

```
days/2026/01/
  puzzle.md          the puzzle, as Markdown          (gitignored)
  input.txt          your personal input              (gitignored)
  examples/01.txt    every code block from the puzzle (gitignored)
  expected.json      example answers — you fill these in
  solution.ts        export part1 / part2 here
  solution.test.ts   runs expected.json against your solvers
  attempts.json      what you submitted and what AoC said
```

Puzzle text and inputs are gitignored: Advent of Code asks that they not be
redistributed. Your code, and the answers in `expected.json`, are committed.

## How the tests work

`expected.json` pairs each example file with its answer:

```json
{ "part1": [{ "example": "01.txt", "answer": 1234 }],
  "part2": [{ "example": "01.txt", "answer": null }],
  "input": { "part1": null, "part2": null } }
```

Cases still set to `null` are **skipped**, so the suite is green before you start.
Read the expected answer out of the puzzle text, drop it in, and the case goes red
until your solver agrees. When you submit a correct answer it is written into
`input`, so `npm test` guards the finished day against later refactors.

## Submitting

`./aoc submit <day> <part>` runs your solver, shows the answer, asks for
confirmation, then posts it. It refuses to resend an answer you already tried,
refuses a part you have already solved (`--force` overrides), reports AoC's
"too high"/"too low" hint, honours the cooldown message, and pulls down part 2
automatically once part 1 is accepted. Add `--yes` to skip the prompt,
`--answer=1234` to post a value without running code.

## Helpers

`lib/parse.ts` has the usual suspects — `lines`, `blocks`, `numbers`, `grid`,
`sum`, `product`. Import what you need; delete what you don't.
