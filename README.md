[![npm version](https://badge.fury.io/js/%40asd14%2Fm.svg)](https://badge.fury.io/js/%40asd14%2Fm)
![coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)
![stage](https://img.shields.io/badge/stage-alpha-orange)

# @asd14/m

> [Point free](https://en.wikipedia.org/wiki/Tacit_programming) style,
> functional library for JavaScript, with native TypeScript support and focus on
> object arrays.

> [!WARNING]\
> Alpha: not recommended for production use.

- :evergreen_tree: **Immutable** - functions return new data, input is never
  mutated
- :link: **Dual signature** - `sort("desc", items)` (uncurried) or
  `sort("desc")(items)` (curried)
- :brain: **TypeScript** - smart sounding names like `UnaryMorphism` and
  other-worldly psychedelic types like
  [`ConvergeFn`](src/converge/converge.ts#L5)
- :shield: **100% test code coverage + type tests** via
  [tstyche](https://github.com/tstyche/tstyche)
- :boom: **Runtime validation** - Broken pipes say
  `@asd14/m/sort: expected 'input' to be 'Array', got 'Undefined'` instead of
  `cannot read property of undefined`
- :book: **Intuition driven** - `first` works on arrays and strings because both
  are ordered sequences

---

<!-- vim-markdown-toc GFM -->

- [Install](#install)
- [Use](#use)
- [Find a function](#find-a-function)
- ["With" pattern](#with-pattern)
- [|> pipe](#-pipe)
  - [An array is a pipe](#an-array-is-a-pipe)
- [Develop](#develop)
- [Contributors](#contributors)
- [Changelog](#changelog)

<!-- vim-markdown-toc -->

## Install

```bash
# humans
npm install @asd14/m
```

```sh
# ai
npx skills add asd-xiv/m/.ai
```

## Use

Import each function from the subpath of the kind of value you pass it:

```js
import { sep } from "node:path"
import { pipe } from "@asd14/m/function"
import { trim, split } from "@asd14/m/string"
import { dropLast, push, join } from "@asd14/m/array"

const removeTrailingSlash = source =>
  source[source.length - 1] === sep ? source.slice(0, -1) : source

const renameFile = newName =>
  pipe(
    removeTrailingSlash,
    split(sep),
    dropLast(1),
    push(trim({ chars: sep }, newName)),
    join(sep)
  )

renameFile("b.md")("/docs/a.md")
// => "/docs/b.md"
```

## Find a function

```sh
export TYPESAFE_API_KEY="…"
npx @asd14/m find "split an array by a predicate"
# => ---
# => function: partition
# => probability: 0.98
# => imports_from:
# =>   - "@asd14/m/array"
# => file: …/dist/src/partition/partition.d.ts
# => ---
# => …
npx @asd14/m fn take
# => ---
# => function: take
# => imports_from:
# =>   - "@asd14/m/array"
# =>   - "@asd14/m/string"
# => …
npx @asd14/m list fn
# => all       array          Test if all elements of an array satisfy …
# => …
```

> [!WARNING]\
> `find` sends `<usecase>` and the JSDoc of each function to TypeSafe: describe
> the job without PII, domain entities or concepts.

## "With" pattern

Some functions have a `*With` variant: `find` has `findWith`, `filter` has
`filterWith` etc. They take a matching object.

```js
import { find, findWith, filterWith } from "@asd14/m/array"
import { isSomething } from "@asd14/m/type-guard"

const todos = [
  { id: 1, name: "lorem", tagId: 2 },
  { id: 2, name: "ipsum", tagId: null },
  { id: 3, name: "dolor", tagId: null }
]
```

```js
/* Predicate fn */
find(item => item.id === 1, todos)
// => {id: 1, name: "lorem", tagId: 2}

/* Matching object */
findWith({ id: 1 }, todos)
// => {id: 1, name: "lorem", tagId: 2}

/* Matching object & predicate fn */
filterWith(
  {
    tagId: isSomething // same as `tagId: source => isSomething(source)`
  },
  todos
)
// => [{id: 1, name: "lorem", tagId: 2}]
```

## |> pipe

`x -> f -> g -> result`, _piping_, and `result = g(f(x))`, _composing_, differ
only in syntax: same input, same transformations, same order, same result.

Given that:

- we read from left to right
- [left/back is in the past, right/front is the future](https://medium.com/@cwodtke/the-intuitive-and-the-unlearnable-cccffd9a762)
- a lot of piping going on in your terminal or your CI _pipelines_

Choose the syntax that follows time: `input -> t0 -> t1 -> tn -> output`.

```js
import { sep } from "node:path"
import { pipe } from "@asd14/m/function"
import { split } from "@asd14/m/string"
import { join, push, dropLast } from "@asd14/m/array"

// Compose: g(f(x)), read from the inside out
const renameFileComposed = newName => filePath =>
  join(sep)(push(newName)(dropLast(1)(split(sep)(filePath))))

// Pipe: x -> f -> g, read left to right
const renameFilePiped = newName => filePath =>
  pipe(split(sep), dropLast(1), push(newName), join(sep))(filePath)

// Pipeline operator: a TC39 proposal, not in JavaScript yet
const renameFileOperator = newName => filePath =>
  filePath |> split(sep) |> dropLast(1) |> push(newName) |> join(sep)
```

### An array is a pipe

Where a function takes a function param, it also takes an array of functions and
pipes them. TypeScript types each step from the input, which `pipe()` cannot do:

```js
filter([read("id"), isEqual(1)], [{ id: 1 }, { id: 2 }])
// => [{ id: 1 }]
```

Why, and what it costs a patcher or a matcher:
[pipe arrays](docs/how-to/pipe-arrays.md).

## Develop

**Rules**:

```text
src/
  index.<tag>.ts       # re-exports each function with that @tag
  partition/
    partition.ts
    partition.test.ts  # runtime tests (tape)
    partition.tst.ts   # type tests (tstyche)
```

- The `@tag`s of a function pick its entry files, see
  [`@name` and `@tag`](docs/how-to/jsdoc.md#name-and-tag)
- 100% coverage, enforced by `c8 --100`

**Tools**:

```bash
npm run unit-test       # runtime tests (tape)
npm run type-test       # type tests (tstyche)
npm run typecheck:code  # tsc --noEmit
npm run lint            # eslint
npm run tdd             # watch mode
```

Or targeted:

```bash
npx tsx src/all/all.test.ts      # runtime test
npx tstyche src/all/all.tst.ts   # type test
npx eslint src/all/all.ts        # lint
npx tsc --noEmit src/all/all.ts  # typecheck
```

## Contributors

Thank you for contributing your time and knowledge:

- [David Gil](https://github.com/dgilperez)
- [Tom Mrazauskas](https://github.com/mrazauskas)

## Changelog

See the [releases section](https://github.com/asd-xiv/m/releases) for details.
