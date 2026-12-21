---
name: use-asd14-m
description: |
  Writes point-free pipelines with @asd14/m: finds, filters, sorts and updates
  arrays of objects without mutation. Use when package.json lists @asd14/m, or
  the code imports it.
metadata:
  version: "0.1.0"
---

@asd14/m is a point-free functional library for TypeScript, with a focus on
arrays of objects, like Ramda. It does not export a `compose`: a `pipe` reads
left to right.

## Features

<!-- sh41: a short form of the principles of docs/SPEC.md. Update both
together -->

- Data flows top-down through a pipe of steps, without a lambda to route it
  - An array of steps takes the place of a function, and TypeScript types each
    step from the input
  - An object filters or updates
- Types stay out of the way of the verbs
  - A pipe takes its types from a declared function type, so its steps read as
    plain JavaScript
- A function never mutates its input
- An error names the function and the bad part:
  `@asd14/m/filter: expected 'fn[1]' to be 'Function', got 'String'`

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
- `docs/how-to/pipe-arrays.md`
- `docs/how-to/typing-your-code.md`
- `docs/explanation/curried-type-inference.md`

**`docs/decisions/`**:

- `01.use-manual-currying.md`
- `02.add-runtime-type-checks.md`
- `05.read-an-array-as-a-pipe.md`
