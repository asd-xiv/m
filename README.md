[![npm version](https://badge.fury.io/js/%40asd14%2Fm.svg)](https://badge.fury.io/js/%40asd14%2Fm)
![coverage](https://img.shields.io/badge/coverage-100%25-brightgreen)
![stage](https://img.shields.io/badge/stage-alpha-orange)

# @asd14/m

> A [point free][point-free] style, functional library for TypeScript, with a
> focus on object arrays.

[point-free]: https://en.wikipedia.org/wiki/Tacit_programming

> [!WARNING]\
> Alpha: dont use in production.

<!-- The features copy the code and the text above the 'should' rule of each
principle in docs/SPEC.md. Update them together -->

**🪶 Data flows top-down through pipes**

```ts
type FindTitles = (todos: Todo[]) => string[]

const findOpenTitles: FindTitles = pipe(
  filterWith({ isDone: false, tagId: isSomething }),
  sortWith({ createdAt: "desc" }),
  map([read("title"), trim, take(20)])
)

findOpenTitles(todos)
// => ["Buy milk", "Release v1"]
```

Where a function accepts a function param, it also allows an array of functions
which work as a pipe on the original function's input.

Some have a `*With` variant that takes a matcher object and works only on object
arrays: `find` has `findWith`, `filter` has `filterWith` etc. No extra routing
lambda, no `pipe` inside the `pipe`.

**🧩 Types (try to) stay out of the way**

```ts
type FindTagIds = (todo: Todo) => number[]

// The declared type gives the pipe its input
const findTagIds: FindTagIds = pipe(read("tags"), flatten(1))

// `todos` gives the array of functions its input
filter([read("tagId"), isEqual(1)], todos)
```

Smart sounding names like `UnaryMorphism` and other-worldly psychedelic types
like `ConvergeFn` do the work, so your verbs read as plain JavaScript.

**🌲 Immutable**

```ts
const todo = { title: "Buy milk", isDone: false }

update({ isDone: true }, todo)
// => { title: "Buy milk", isDone: true }
// `todo` is still { title: "Buy milk", isDone: false }
```

Functions return new data, input is never mutated.

**🧭 Complete and actionable errors**

```ts
type SortIds = (response: { ids: number[] }) => number[]

const sortIds: SortIds = pipe(read("ids"), sort("desc"))

sortIds(JSON.parse("{}"))
// throws "@asd14/m/sort: expected 'input' to be 'Array', got 'Undefined'"
```

Broken pipes name the function, the part at fault, what it expected and what it
got, instead of `cannot read property of undefined`.

**📖 Intuition driven**

```ts
first([3, 1, 2])
// => 3

first("abc")
// => "a"
```

`first` works on arrays and strings because both are ordered sequences.

## Table of contents

<!-- vim-markdown-toc GFM -->

- [Install](#install)
- [Use](#use)
- [Find a function](#find-a-function)
- [More docs](#more-docs)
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

## More docs

- **Pipe arrays**: what an array of functions costs a patcher or a matcher, in
  [docs/how-to/pipe-arrays.md](docs/how-to/pipe-arrays.md)
- **Types**: how to type your own functions and pipes, in
  [docs/how-to/typing-your-code.md](docs/how-to/typing-your-code.md)
- **Decisions**: why the code is this way, in
  [docs/DECISIONS.md](docs/DECISIONS.md)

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
- 100% coverage, enforced by `npm run coverage`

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
node --conditions=@asd14/m/source src/all/all.test.ts  # runtime test
npx tstyche src/all/all.tst.ts                         # type test
npx eslint src/all/all.ts                              # lint
npx tsc --noEmit src/all/all.ts                        # typecheck
```

## Contributors

Thank you for contributing your time and knowledge:

- [David Gil](https://github.com/dgilperez)
- [Tom Mrazauskas](https://github.com/mrazauskas)

## Changelog

See the [releases section](https://github.com/asd-xiv/m/releases) for details.
