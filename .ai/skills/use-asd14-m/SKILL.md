---
name: use-asd14-m
description: |
  Writes point-free pipelines with @asd14/m: finds, filters, sorts and updates
  arrays of objects without mutation. Use when the project's package.json has
  @asd14/m, or the code imports from "@asd14/m".
metadata:
  version: "0.1.0"
---

@asd14/m is a point-free functional library for TypeScript, with a focus on
arrays of objects, like Ramda. It has no `compose`: a `pipe` reads left to
right.

## Features

<!-- sh41: a short form of the principles of docs/SPEC.md. Update both
together -->

- Data flows top-down through a pipe of steps, with no lambda to route it
  - An array of steps takes the place of a function, and TypeScript types each
    step from the input
  - An object filters or updates
- Types stay out of the way of the verbs
  - A pipe takes its types from a declared function type, so its steps read as
    plain JavaScript
- No function mutates its input
- An error names the function and the bad part:
  `@asd14/m/filter: expected 'fn[1]' to be 'Function', got 'String'`

## TL;DR

- Add the package:\
  `npm install @asd14/m`
- Import each function by name:\
  `import { pipe, filterWith } from "@asd14/m"`
- Import a type:\
  `import type { PlainObject } from "@asd14/m/types"`
- Import only the Number functions, so Node loads less:\
  `import { round } from "@asd14/m/number"`
- Print the type and the JSDoc of functions, with this skill's `scripts/`:\
  `node scripts/get-fn-info.js filterWith pipe`
- Print a type and every type under it, eg. one that a function's type names:\
  `node scripts/get-type-info.js MatcherFor`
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
- Filter, find or count the objects that match an object:\
  `filterWith({ tagId: 2 }, todos)`
- Match a key with a predicate, or a pipe array:\
  `filterWith({ email: [split("@"), last, isEqual("acme.com")] }, users)`
- Negate a test with `not`, never a `!` key:\
  `filterWith({ tagId: not(isSomething) }, todos)`
- Read a nested key, with a default:\
  `map([read(["user", "name"]), defaultTo("anonymous")], items)`
- Update the keys of an object with a value, a function or a pipe array:\
  `update({ done: true, id: inc, title: [trim, take(20)] }, todo)`
- Set a key to an array with a function, as an array is always a pipe:\
  `update({ tags: () => [] }, todo)`
- Update the objects that match:\
  `updateWith({ id: 2 }, { done: true }, todos)`
- Sort objects by their keys. `sortBy` takes a comparator:\
  `sortWith({ role: "asc", age: "desc" }, users)`
- Compare two arrays or two objects. `isEqual` compares with SameValueZero:\
  `isDeepEqual(a, b)`
- Call a step on a value and on each value inside it, at any depth:\
  `walk<Todo>(when(isString, trim), input)`
- Turn any value into data that `JSON.stringify` accepts, eg. an Error:\
  `JSON.stringify(toJsonValue(entry))`

## Index

<!-- sh41: the groups of dist/src/ are the toc of documentation.yml, in its
order -->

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

**`dist/src/`**, one `.d.ts` per function, with its signatures, JSDoc and
examples, eg. `filter/with/filter-with.d.ts` for `filterWith`:

- Function: `converge`, `curry`, `debounce`, `not`, `pipe`, `pipeP`, `throttle`,
  `when`
- Any value: `defaultTo`, `definedWins`, `i`, `isDeepEqual`, `isEmpty`,
  `isEqual`, `rightWins`, `somethingWins`, `toJsonNode`, `toJsonValue`, `type`,
  `walk`, `walkIndexed`, `walked`
- Array: `all`, `allWith`, `any`, `anyWith`, `count`, `countBy`, `countWith`,
  `distinct`, `distinctBy`, `drop`, `dropLast`, `endsWith`, `evolveMany`,
  `evolveWith`, `filter`, `filterWith`, `find`, `findIndex`, `findIndexWith`,
  `findWith`, `first`, `flatten`, `forEach`, `groupBy`, `indexBy`, `intersect`,
  `intersectBy`, `last`, `map`, `mapIndexed`, `mapMatrix`, `maxBy`, `minBy`,
  `partition`, `partitionWith`, `push`, `reduce`, `remove`, `removeWith`,
  `sort`, `sortBy`, `sortWith`, `slice`, `splitInGroupsOf`, `splitInGroupsWhen`,
  `startsWith`, `take`, `takeLast`, `unite`, `uniteBy`, `updateWith`,
  `upsertWith`, `zipToObject`
- Object: `evolve`, `isMatch`, `keys`, `merge`, `mergeBy`, `mergeDeepBy`,
  `pick`, `read`, `unflatten`, `update`, `values`, `write`
- String: `dedent`, `escape`, `escapeHTML`, `escapeRegExp`, `fuzzyMatch`,
  `isURI`, `join`, `split`, `toString`, `trim`, `trimEnd`, `trimStart`
- Number, in `number/`: `ceil`, `dec`, `floor`, `formatDuration`, `inc`, `max`,
  `min`, `round`, `sum`, `trunc`
- Type guard: `isArray`, `isBoolean`, `isFalse`, `isFunction`, `isNothing`,
  `isNumber`, `isPlainObject`, `isSomething`, `isString`, `isTrue`
