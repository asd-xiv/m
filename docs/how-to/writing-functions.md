# Writing functions

Every function in `@asd14/m` follows the same structure: a thin public shell
that handles currying and guards the arguments before the input, and an internal
helper, `_fn`, that guards the input and does the work.

- **Imperative inside, functional composition on the outside**: Users compose
  clean pipelines; internally, each primitive is a tight loop with no closures,
  no abstraction overhead, and no recursion unless it walks every depth, eg.
  `flatten`.
- **Input is never mutated**: Every function returns new arrays, new objects,
  new tuples. This is a core guarantee of the library. The types say it too: an
  array parameter is `readonly T[]`, a returned array is `T[]`.

## Full example

```ts
// partition.ts
import type { AnyMorphism, UnaryPredicate } from "../../types/function.js"

import { type } from "../type/type.js"
import { _toFunction } from "../_utils/to-function.js"

// --- Types ---

type PartitionFn = {
  <T>(fn: UnaryPredicate<T>, input: readonly T[]): [T[], T[]]
  <T>(fn: UnaryPredicate<T>): (input: readonly T[]) => [T[], T[]]

  // … and one overload pair per length of a pipe array, see 2a
}

// --- Internal helper ---

const _partition = (
  fn: AnyMorphism,
  input: unknown
): [unknown[], unknown[]] => {
  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/partition: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }

  const pass: unknown[] = []
  const fail: unknown[] = []

  for (let i = 0, length = input.length; i < length; i++) {
    if (fn(input[i]) === true) {
      pass.push(input[i])
    } else {
      fail.push(input[i])
    }
  }

  return [pass, fail]
}

// --- Public function ---

const partition = ((...params: unknown[]) => {
  const fn = _toFunction(params[0], { fnName: "partition", paramName: "fn" })

  // @signature (fn) => (input)
  if (params.length === 1) {
    return (input: unknown) => _partition(fn, input)
  }

  // @signature (fn, input)
  return _partition(fn, params[1])
}) as PartitionFn

export { partition }
export type { PartitionFn }
```

## Anatomy

### 1. Internal helper (`_fn`)

`_fn` is where the work happens. It receives all arguments in known positions —
no currying ambiguity, no `params.length` branching.

```ts
const _partition = (fn: AnyMorphism, input: unknown): [unknown[], unknown[]] => {
  // guard variable-position params here (see "Input guards" below)
  // ...
  // imperative loop — no library primitives
  for (let i = 0, length = input.length; i < length; i++) { ... }
}
```

**Use manual `for` loops**, not `Array.prototype.map/filter/reduce` and
definitely not other `@asd14/m` primitives like `map()` or `filter()`. Each
function is a leaf in the dependency graph — it should not pull in siblings.

Four exceptions:

- **`src/_utils/`** — the private primitives every function shares:
  `_toFunction` turns a function slot into one function, a pipe array included
  (see [pipe arrays](./pipe-arrays.md)). `_buildMatch` and `_buildPatch` check a
  matcher or a patcher once. `_setOwn` writes an own key
- **`isEqual`** — every value comparison uses SameValueZero, so `NaN` equals
  `NaN` everywhere. A copied comparison drifts
- **`type` and the type guards**, eg. `isPlainObject` — `type` names the wrong
  type in an error, and a type guard defines its concept once, eg. what a plain
  object is
- **The base function of a variant** — `filterWith` delegates to `filter`, see
  "The `*With` variant pattern" below

Everything else: write the loop.

### 2. Public function (currying shell)

The public function is a manual `params.length` switch that routes to `_fn`. No
`curry()` wrapper — manual branching is explicit, creates fewer closures, and
handles ambiguous first arguments (see
[decision 01](../decisions/01.use-manual-currying.md)).

```ts
const partition = ((...params: unknown[]) => {
  // guard fixed-position params here, once, at the first call
  const fn = _toFunction(params[0], { fnName: "partition", paramName: "fn" })

  // @signature (fn) => (input)
  if (params.length === 1) {
    return (input: unknown) => _partition(fn, input)
  }

  // @signature (fn, input)
  return _partition(fn, params[1])
}) as PartitionFn
```

Mark each branch with a `// @signature` comment. These comments are the currying
contract — a reader scanning the file should immediately see all calling
conventions without parsing the logic.

### 2a. Types

Pick the shape of the `*Fn` type by how a user calls the function. Each shape
types the call with no type from the user, see
[Typing your code](./typing-your-code.md):

| The function                                                             | Its `*Fn` type                                           |
| :----------------------------------------------------------------------- | :------------------------------------------------------- |
| accepts its input alone, so a user passes it bare, eg. `map(sort, rows)` | one signature over a union of argument lists, eg. `sort` |
| takes a matcher, eg. `filterWith`                                        | one signature with an optional input, eg. `filterWith`   |
| has a function slot, eg. `filter`                                        | one overload pair per pipe-array length, from 1 to 10    |
| anything else                                                            | one signature per number of arguments, eg. `write`       |

A bare function needs one signature: TypeScript reads a function passed as a
value by its last overload only, and cannot infer a generic overload from there.

```ts
// One tuple per call form, and the result of each
type SortParams =
  | readonly [input: readonly Sortable[]]
  | readonly [direction: SortDirection]
  | readonly [direction: SortDirection, input: readonly Sortable[]]

type SortFn = <Params extends SortParams>(
  ...params: Params
) => SortResult<Params>
```

A matcher function takes its item type from the input, from the type a declared
pipe expects, or from the matcher. Its signature infers the input as an optional
tail, and the shared types in `types/object.matcher.ts` pick the item type:

```ts
type FilterWithFn = <
  T extends PlainObject = never,
  M extends PlainObject = T,
  Input extends MatcherInput = readonly [],
>(
  ...params: readonly [match: MatcherFor<T, M, Input>, ...input: Input]
) => FilterWithResult<T, M, Input>
```

Two overloads with the same number of arguments compete. When neither fits,
TypeScript 7 reports the last one, so merge them into one signature:

```ts
// Bad: `write("name", "bob", 42)` blames the path
<I extends object, K extends string, V>(path: K, value: V, input: I): DeepWrite<I, [K], V>
<I extends object, const P extends WritePath, V>(path: P, value: V, input: I): DeepWrite<I, P, V>

// Good: one signature, and the error names the wrong argument on TS 6 and 7
<I extends object, const P extends string | WritePath, V>(path: P, value: V, input: I): DeepWrite<I, ToArray<P>, V>
```

Put the overload that returns a pipe step first. TypeScript types a failed call
by the first overload with at least as many parameters as the call has
arguments, so a wrong argument to a curried call then reports no second error on
its result:

```ts
// Bad: `const isDone: IsDone = isEqual("dnoe")` also reports
// `Type 'boolean' is not assignable to type 'IsDone'`
<T>(a: T, b: T): boolean
<T>(a: NoInfer<T>): (b: T) => boolean

// Good: one error, on "dnoe"
<T>(a: NoInfer<T>): (b: T) => boolean
<T>(a: T, b: T): boolean
```

When the result depends on an argument's type, pick it with a conditional type,
and end the cases with `never`.

### 3. Exports

Always at the end of the file:

```ts
export { partition }
export type { PartitionFn }
```

Types on a separate `export type` statement.

## Input guards

TS types vanish at runtime. API responses, JSON parsing, event payloads, all
bypass the type system. When a function receives wrong input mid-pipe, the error
surfaces as `cannot read property of undefined` three steps later.

Every public function throws `TypeError` with the function name and quoted
parameter name. The name may be a path to the bad part: `'fn[1]'` is an item of
a pipe array, `'patcher.tags'` a key, `'input[*]'` any item of the input:

```text
@asd14/m/partition: expected 'fn' to be 'Function' or 'Array', got '${type(fn)}'
@asd14/m/sort: expected 'input' to be 'Array', got '${type(input)}'
@asd14/m/filterWith: expected 'input[*]' to be 'Object', got '${type(item)}'
```

Where the check lives depends on whether the parameter's position is fixed:

- **Fixed-position params**: the ones before `input`, eg. `params[0]`. Guard
  them in the public function body:

```ts
const sort = ((...params: unknown[]) => {
  const direction = params[0]

  // direction is always params[0], regardless of curried or uncurried
  if (direction !== "asc" && direction !== "desc") {
    throw new TypeError(
      `@asd14/m/sort: expected 'direction' to be 'asc' or 'desc', got '${direction}'`
    )
  }
  // ...
```

- **Variable-position params** (`input`): position shifts between curried
  (`params[0]` of the returned function) and uncurried (`params[1]`). Guard it
  in `_fn`, the convergence point where positions are known:

```ts
const _partition = (fn: AnyMorphism, input: unknown): [unknown[], unknown[]] => {
  // input arrives here from both signatures
  if (!Array.isArray(input)) {
    throw new TypeError(
      `@asd14/m/partition: expected 'input' to be 'Array', got '${type(input)}'`
    )
  }
  // ...
```

The check itself is cheap - a single `typeof`, `Array.isArray`, or type-guard.
Negligible cost compared to the operation.

A parameter that accepts any value needs no check — there is nothing to reject.
For example the `input` of `i`, `type` and `toString`, or the `value` of
`defaultTo`.

## The `*With` variant pattern

Functions that accept a predicate (`filter`, `find`, `partition`) often have a
`*With` variant that accepts a matcher object instead. These are thin wrappers:

```ts
// filter-with.ts
const _filterWith = (
  predicate: (input: unknown) => boolean,
  input: unknown
): unknown[] => {
  // check input here, so the error names filterWith, not filter
  // ...
  return filter(predicate, input)
}

const filterWith = ((...params: unknown[]) => {
  const predicate = _buildMatch(params[0], {
    fnName: "filterWith",
    inputName: "input[*]",
  })
  // ...
```

The `*With` variant turns the matcher into a predicate once, via `_buildMatch`,
and delegates to the base function. No duplicated loop logic.

## File structure (HMVC + colocation)

Each function lives in its own directory with tests colocated. A group with its
own folder, eg. `src/number/`, holds the directories of its functions, see
`@tag` in [JSDoc](./jsdoc.md):

```text
src/
  partition/
    partition.ts          # implementation
    partition.tst.ts      # type tests (TSTyche)
    test/                 # runtime tests (Tape)
      valid.ts
      edge.ts
      invalid.ts
    with/
      partition-with.ts
      partition-with.tst.ts
      test/
  number/
    index.ts              # exports each function of the group
    round/
      round.ts
      round.test.ts
    _utils/
      build-rounding.ts   # a private primitive of the group
  _utils/
    to-function.ts        # a private primitive, never exported from index.ts
    to-function.test.ts
```

Variants (`*With`, `*By`) go in subdirectories. Everything about `partition`
lives under `src/partition/`. Elevate a private primitive that a second function
needs to the `_utils/` of the nearest folder above both, eg. `src/trim/_utils/`,
`src/number/_utils/` or `src/_utils/`. It keeps its `_` prefix.
