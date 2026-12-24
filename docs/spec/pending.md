# @asd14/m SPEC pending

## Deferred

- `tap(fn)`: a step that calls `fn` with its input and returns the input, for a
  side effect in a pipe, eg. a log. Ramda, lodash/fp and Remeda call it `tap`,
  and m 8 called it `spy`. Deferred 2026-12-04
- Type each step of a pipe array in a patcher or a matcher, as `filter` and
  `map` type theirs. Today `MorphismPipe` types the first input and the last
  output, and its middle steps are `any`, so
  `evolve({ id: [String, (n: number) => n + 1] }, todo)` type-checks. A feature
  to design on its own, not a fix
- `isDeepEqual(a, b)` throws a `RangeError` when `a` and `b` each contain
  themselves, eg. `a.self = a`. `isDeepEqual` enters the cycle until the stack
  overflows. SPEC rule 6 says m never enters an object from inside itself.
  Deferred 2026-12-08
- `flatten(Infinity, input)` returns `unknown[]`, so a step after it needs a
  cast. Give it an output type parameter that only the user sets, as SPEC
  principle 2 says. Deferred 2026-12-08
- `mapIndexed` accepts an array of steps, and passes its first step only the
  item, so no step sees the index. SPEC rule 4 lists an indexed callback as a
  function only. Removing the array is a breaking change. Deferred 2026-12-08
- `choose(type, { RegExp: regExp => regExp.source })`: a step that calls `type`
  on its input, then runs the branch under the key `type` returns, as a `switch`
  does. It returns an input that has no branch as it is. Deferred 2026-12-08
- A walk that calls its step on a value after the values inside it, eg. to
  render a value as text: the step gets an object whose values are already text.
  Deferred 2026-12-08
- A notation that a program can read back, eg. to restore `NaN`, a Map or a Set:
  an encoder and a decoder beside `toJsonValue`, which stays one-way. Two
  designs exist. The superjson library keeps the types in a table of paths
  beside the data, so a log tool still reads the data. The Transit format puts a
  tag next to each value. It escapes each string that looks like a tag. Deferred
  2026-12-08
- A walk that keeps its own stack, not the call stack, so `walk` and
  `toJsonValue` accept any depth that `JSON.parse` accepts. On Node 26,
  `toJsonValue` throws a `RangeError` past about 4,600 levels, while
  `JSON.stringify` and `JSON.parse` accept over a million. Deferred 2026-12-09
- Reuse what the walk returned for an object it already walked under another
  key, so the work stays linear and the result keeps the input's shared objects.
  Only for a step that takes no path, because the path is part of what the step
  reads, and only for a result without a cycle marker, which holds only under
  its first path. SPEC rule 6 promises that the walk enters the object under
  each key, so the change breaks it. Deferred 2026-12-09
- `compose(...fns)`: a `pipe` that reads from right to left, as `g(f(x))` does.
  Deferred 2026-12-22

## Open questions

- Map and Set as inputs: which functions take them, and what they return, eg.
  `filter` over a `Set`, or `keys(map)`. In 9.0 an object is a plain object, so
  `keys(new Map())` throws. `isDeepEqual` already compares both
- 9.0 removed these functions of m 8. Which ones should m add again?
  - Object: `hasKey`, `pluck`, `protoChain`, `rename`, `renameMany`
  - Array: `append`, `contains`, `move`, `prepend`, `replace`, `replaceWith`,
    `toggle`
  - Number: `gt`, `hist`, `isBetween`, `lt`, `random`
  - String: `toLower`, `toUpper`
  - Function: `cases`, `elapsedTime`, `raise`, `sequence`, `sequenceWhile`,
    `tryCatch`
