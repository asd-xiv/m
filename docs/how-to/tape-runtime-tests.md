# Runtime tests (Tape)

Tests are the primary way users learn how a function works. They look at the
files in `test/` folders to understand calling conventions, edge cases, and how
primitives compose together.

Write every test as if it's a usage example in a tutorial. The reader should
learn:

- **How to call it** — uncurried, curried, with a pipe array
- **What it returns** — concrete input/output pairs, not abstract descriptions
- **How it composes** — realistic setups with named functions, not synthetic
  inline lambdas
- **What happens when things go wrong** — clear error messages that guide the
  user to the fix

## Full example

The tests of `partition` live in `src/partition/test/`, one file per group:

```ts
// src/partition/test/valid.ts
import test from "tape"

import { isSomething } from "../../is/is.js"
import { partition } from "../partition.js"

const isEven = (input: number): boolean => input % 2 === 0

test("partition - valid", t => {
  t.deepEqual(
    partition(isEven, [1, 2, 3, 4, 5]),
    [
      [2, 4],
      [1, 3, 5]
    ],
    "given [isEven predicate and numbers] should [split into even and odd]"
  )

  t.deepEqual(
    partition(isEven, []),
    [[], []],
    "given [an empty array] should [return two empty arrays]"
  )

  {
    const items: { id: number; comments?: unknown[] }[] = [
      { id: 1, comments: [] },
      { id: 2 }
    ]

    t.deepEqual(
      partition([item => item.comments, isSomething], items),
      [[{ id: 1, comments: [] }], [{ id: 2 }]],
      "given [a pipe array] should [partition using the composed predicate]"
    )
  }

  // Curried
  t.deepEqual(
    partition(isEven)([1, 2, 3, 4, 5]),
    [
      [2, 4],
      [1, 3, 5]
    ],
    "given [isEven predicate curried] should [split into even and odd]"
  )

  t.end()
})
```

```ts
// src/partition/test/invalid.ts
import test from "tape"

import { partition } from "../partition.js"

const isEven = (input: number): boolean => input % 2 === 0

test("partition - invalid", t => {
  t.throws(
    () => {
      // @ts-expect-error ... type 'number' is not assignable to ... type 'UnaryPredicate<number>'
      partition(42, [1, 2])
    },
    /expected 'fn' to be 'Function' or 'Array', got 'Number'/,
    "given [a number as fn] should [throw TypeError]"
  )

  t.throws(
    () => {
      // @ts-expect-error ... type 'string' is not assignable to ... type 'readonly number[]'
      partition(isEven, "not-an-array")
    },
    /expected 'input' to be 'Array'/,
    "given [non-array input] should [throw TypeError]"
  )

  t.end()
})
```

## Conventions

### What a function's tests cover

A function's tests cover only its own behaviour, never the cases of a primitive
or library it calls. A private primitive that several functions share, eg.
`_trim`, has its own tests, with every case. Each function that calls it tests
only what it adds, eg. its signatures and its errors.

### Grouping

A function's tests live in `test/valid.ts`, `test/edge.ts` and
`test/invalid.ts`, without `.test` in the name. Each file contains one top-level
`test("fn - group")`:

| Group          | When to include                                                                                                                          |
| :------------- | :--------------------------------------------------------------------------------------------------------------------------------------- |
| `fn - valid`   | Always — calls that show its own behaviour, with input of the right type: uncurried calls first, then curried ones and calls in a `pipe` |
| `fn - edge`    | When the function has edge cases worth their own group                                                                                   |
| `fn - invalid` | Always — every call that throws, with its message. Covers the guards of both `fn` and `input`                                            |
| `fn - aliases` | When the function has aliases (`zipToObj`, `size`, etc.)                                                                                 |

Order matters: valid first (simplest call first, then composition), edge second,
invalid last (error contract). Mark the part of a group that comes from another
form with a one-line comment, eg. `// Curried` or `// In a pipe`.

### Description format

Always `"given [X] should [Y]"`. The brackets are literal — they visually
separate setup from expectation in test output.

Descriptions should read like a sentence a user would say: "given an empty
array, should return two empty arrays". Not implementation-speak like "handles
empty input correctly".

### `{}` blocks for scoped test data

When a test assertion needs typed variables or complex setup, wrap it in a `{}`
block. This avoids polluting the outer `test()` scope and lets you reuse
variable names like `items` across blocks:

```ts
test("partition - valid", t => {
  // simple assertions go directly — the reader sees the basic usage first
  t.deepEqual(partition(isEven, [1, 2, 3]), [[2], [1, 3]], "...")

  // complex setup gets its own block — like a second example in a tutorial
  {
    const items: { id: number; comments?: unknown[] }[] = [
      { id: 1, comments: [] },
      { id: 2 }
    ]

    t.deepEqual(
      partition([item => item.comments, isSomething], items),
      [[{ id: 1, comments: [] }], [{ id: 2 }]],
      "given [a pipe array] should [partition using the composed predicate]"
    )
  }

  t.end()
})
```

Use `{}` blocks when:

- The input needs an explicit type annotation (avoids inline `as` casts)
- Multiple variables are needed for a single assertion
- The same variable name is reused across tests in the same group

Do NOT use `{}` blocks for simple one-liner assertions.

### `@ts-expect-error` only for invalid input

Use `@ts-expect-error` exclusively in the `invalid` group, where the test passes
a wrong type on purpose, to test the runtime guard. Never use it to work around
type inference issues — if a test needs a cast, the API needs fixing.

Follow it with the TypeScript error, in the form of the type tests: the types
and the count, `...` for the rest. The reader sees what TypeScript says before
the runtime guard throws:

```ts
// Good
// @ts-expect-error ... type 'number' is not assignable to ... type 'string'
escapeHTML(42)

// Bad — says why the line is there, not what TypeScript reports
// @ts-expect-error -- testing runtime validation
escapeHTML(42)
```

TSTyche checks the message in a `*.tst.ts` file only. In a tape test, `tsc`
checks that the error exists, not its text.

### Runtime error messages reference parameter names

Error messages use quoted parameter names so it's clear which argument is wrong:

```text
// Good — immediately clear which param failed
@asd14/m/partition: expected 'fn' to be 'Function' or 'Array', got 'Number'
@asd14/m/partition: expected 'input' to be 'Array', got 'String'

// Bad — ambiguous, especially when multiple params could be "input"
@asd14/m/partition: expected 'Function' or 'Array', got 'Number'
```

Test regexes match these quoted names:

```ts
t.throws(
  () => {
    // @ts-expect-error ... type 'number' is not assignable to ... type 'UnaryPredicate<number>'
    partition(42, [1, 2])
  },
  /expected 'fn' to be 'Function' or 'Array', got 'Number'/,
  "given [a number as fn] should [throw TypeError]"
)
```

### Tests mirror realistic usage

Write tests the way you want users to write their code — with named functions,
readable pipelines, and realistic data shapes:

```ts
// Good — reads like real code, user can copy-paste this pattern
const pickId = (item: { id: number }) => item.id
partition([pickId, id => id > 0])(items)

// Avoid — hard to scan, type annotations clutter the assertion
partition([(item: { id: number }) => item.id, (id: number) => id > 0])(items)
```
