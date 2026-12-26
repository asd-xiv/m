---
name: use-asd14-m
description: |
  Writes point-free pipelines with @asd14/m: finds, filters, sorts and updates
  arrays of objects without mutation. Use when package.json lists @asd14/m, or
  the code imports it.
metadata:
  version: "0.1.0"
---

@asd14/m is a point free style, functional library for TypeScript, with a focus
on object arrays, like Ramda. It does not export a `compose`: a `pipe` reads
left to right.

## Features

<!-- sh41: copied from the code and the text above the 'should' rule of each
principle in docs/SPEC.md, as the features of README.md are. Update the three
together -->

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
lambda, no `pipe` inside the `pipe`

**🧩 Types (try to) stay out of the way**

```ts
type FindTagIds = (todo: Todo) => number[]

// The declared type gives the pipe its input
const findTagIds: FindTagIds = pipe(read("tags"), flatten(1))

// `todos` gives the array of functions its input
filter([read("tagId"), isEqual(1)], todos)
```

Smart sounding names like `UnaryMorphism` and other-worldly psychedelic types
like `ConvergeFn` do the work, so your verbs read as plain JavaScript

**🌲 Immutable**

```ts
const todo = { title: "Buy milk", isDone: false }

update({ isDone: true }, todo)
// => { title: "Buy milk", isDone: true }
// `todo` is still { title: "Buy milk", isDone: false }
```

Functions return new data, input is never mutated

**🧭 Complete and actionable errors**

```ts
type SortIds = (response: { ids: number[] }) => number[]

const sortIds: SortIds = pipe(read("ids"), sort("desc"))

sortIds(JSON.parse("{}"))
// throws "@asd14/m/sort: expected 'input' to be 'Array', got 'Undefined'"
```

Broken pipes name the function, the part at fault, what it expected and what it
got, instead of `cannot read property of undefined`

**📖 Intuition driven**

```ts
first([3, 1, 2])
// => 3

first("abc")
// => "a"
```

`first` works on arrays and strings because both are ordered sequences

## TL;DR

**Install and import**:

- Add the package:\
  `npm install @asd14/m`
- Import a function from the subpath of the kind of value you pass it:\
  `import { take } from "@asd14/m/string"`
- Import a type:\
  `import type { PlainObject } from "@asd14/m/types"`

**`npx @asd14/m find`**:

- Find the functions that do a job, with `TYPESAFE_API_KEY` set:\
  `npx @asd14/m find "split an array by a predicate"`
- Describe the job without PII, domain entities or concepts: `find` sends it to
  TypeSafe

**`npx @asd14/m list`**:

- List the functions or the types, each with its subpaths:\
  `npx @asd14/m list fn`

**`npx @asd14/m fn`**:

- Print functions with their type, JSDoc and subpaths:\
  `npx @asd14/m fn filterWith pipe`

**`npx @asd14/m type`**:

- Print a type and every type under it:\
  `npx @asd14/m type MatcherFor`

**Pipes**:

- Pass every argument, or leave out the input to get a step for a pipe:\
  `sort("desc", items)` or `sort("desc")`
- Pass a pipe array, an array of steps, where m takes a function:\
  `filter([read("id"), isEqual(1)], todos)`
- Chain the steps, left to right:\
  `pipe(split("/"), dropLast(1), join("/"))(path)`
- Declare the function type of a pipe that starts with a step for any type:\
  `const findTagIds: FindTagIds = pipe(read("tags"), flatten(1))`
- Chain steps that return a Promise:\
  `pipeP(fetchUser, read("name"))(id)`

**Matchers**:

- Filter the objects that match an object:\
  `filterWith({ tagId: 2 }, todos)`
- Match a key with a predicate, or a pipe array:\
  `findWith({ email: [split("@"), last, isEqual("acme.com")] }, users)`
- Negate a test with `not`:\
  `countWith({ tagId: not(isSomething) }, todos)`

**Read and update**:

- Read a nested key, with a default:\
  `map([read(["user", "name"]), defaultTo("anonymous")], items)`
- Update the keys of an object with a value, a function or a pipe array:\
  `update({ done: true, id: inc, title: [trim, take(20)] }, todo)`
- Set a key to an array with a function, as an array is always a pipe:\
  `update({ tags: () => [] }, todo)`
- Update the objects that match:\
  `updateWith({ id: 2 }, { done: true }, todos)`

**Sort and compare**:

- Sort objects by several keys:\
  `sortWith({ role: "asc", age: "desc" }, users)`
- Compare two arrays or two objects by value:\
  `isDeepEqual(a, b)`

**Values at any depth**:

- Call a step on a value and on each value inside it, at any depth:\
  `walk<Todo>(when(isString, trim), input)`
- Turn any value into data that `JSON.stringify` accepts, eg. an Error:\
  `JSON.stringify(toJsonValue(entry))`

## Index

If you are unsure about a topic, read the docs below that cover it, instead of
answering on a guess.

Paths are relative to the package root: the m repo, or `node_modules/@asd14/m/`
in a project.

- `README.md`
- `docs/SPEC.md`
- `docs/spec/vocabulary.md`
- `docs/spec/rules.md`
- `docs/how-to/pipe-arrays.md`
- `docs/how-to/typing-your-code.md`
- `docs/explanation/curried-type-inference.md`

**`docs/decisions/`**:

- `01.use-manual-currying.md`
- `02.add-runtime-type-checks.md`
- `05.read-an-array-as-a-pipe.md`

**`docs/migrations/`**:

- `v<major>.md`: what a major version breaks, and how to update your code
