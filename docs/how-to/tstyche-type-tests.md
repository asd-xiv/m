# Type tests (TSTyche)

Type tests are the type-level contract of every function. Users read `*.tst.ts`
files to understand what types flow in and out — what the function infers, what
it rejects, and how generics behave across calling conventions.

Write every type test as if it answers the question: "What will TypeScript infer
when I use this?". The reader should learn:

- **What types are inferred** — exact return types for each calling style
- **How generics propagate** — through pipe arrays, curried calls, and complex
  data shapes
- **Where to add type annotations** — when TypeScript cannot infer a type in a
  curried call, show exactly which function to annotate
- **What TypeScript rejects** — wrong input types produce specific,
  understandable errors

## Full example

```ts
// partition.tst.ts
import { describe, expect, test } from "tstyche"

import { partition } from "./partition.js"

const isEven = (input: number): boolean => input % 2 === 0

describe("partition", () => {
  test("partition - uncurried", () => {
    expect(partition(isEven, [1, 2, 3])).type.toBe<[number[], number[]]>()

    expect(partition(isEven, [])).type.toBe<[number[], number[]]>()

    expect(
      partition([item => item.id, id => id > 0], [{ id: 1 }, { id: 2 }])
    ).type.toBe<[{ id: number }[], { id: number }[]]>()
  })

  test("partition - curried", () => {
    expect(partition(isEven)([1, 2, 3])).type.toBe<[number[], number[]]>()

    {
      // you only need to type the 1st function in the pipe array, the rest
      // will get inferred
      const pickId = (item: { id: number }) => item.id
      const items = [{ id: 1 }, { id: 2 }]
      const partitionedItems = partition([pickId, id => id > 0])(items)

      expect(partitionedItems).type.toBe<[{ id: number }[], { id: number }[]]>()
    }
  })

  test("partition - invalid input", () => {
    // @ts-expect-error Type 'string' is not assignable to type 'number'
    partition(isEven, [1, "2", 3])

    // @ts-expect-error Type 'string' is not assignable to type 'number'
    partition(isEven)([1, "2", 3])
  })
})
```

## Conventions

### Grouping

Groups are `test("fn - group")` nested under a single `describe("fn")`:

| Group                | When to include                                                                     |
| :------------------- | :---------------------------------------------------------------------------------- |
| `fn - uncurried`     | Always — show the basic inferred types first                                        |
| `fn - curried`       | When function supports curried form — show how inference flows across the two calls |
| `fn - invalid input` | Always — show what TypeScript catches at compile time                               |
| `fn - aliases`       | When the function has aliases (`zipToObj`, `size`, etc.)                            |

Start with uncurried (simplest inference), then curried (inference across two
calls), then invalid (what TypeScript rejects).

### `{}` blocks for scoped test data

Same rules as runtime tests — use `{}` blocks when assertions need typed
variables or complex setup. In type tests, this is especially useful to show the
user where to place type annotations for curried inference:

```ts
test("partition - curried", () => {
  // simple — inference just works, user needs zero annotations
  expect(partition(isEven)([1, 2, 3])).type.toBe<[number[], number[]]>()

  // complex — show the user exactly where to annotate
  {
    // you only need to type the 1st function in the pipe array, the rest
    // will get inferred
    const pickId = (item: { id: number }) => item.id
    const items = [{ id: 1 }, { id: 2 }]
    const partitionedItems = partition([pickId, id => id > 0])(items)

    expect(partitionedItems).type.toBe<[{ id: number }[], { id: number }[]]>()
  }
})
```

The comment `// you only need to type the 1st function...` is intentional — it
teaches the user the minimal annotation strategy instead of letting them guess
or over-annotate.

### The type under test goes in `expect()`

Read an assertion left to right: expect this type to be, or to accept, that one.
Use `toBe` for an exact type, and `toBeAssignableFrom` for what a type accepts:

```ts
// Good — the test is about PlainObject, so it comes first
expect<PlainObject>().type.toBeAssignableFrom<{ name: string }>()

// Bad — the reader must turn the sentence around to find the subject
expect<{ name: string }>().type.toBeAssignableTo<PlainObject>()
```

### `@ts-expect-error` must include the error message

Put `// @ts-expect-error` on the line above the call that fails, followed by the
expected TypeScript error. TSTyche matches it against the whole message, with
every line under it, and `...` skips any part. It never matches the related
information, the notes TypeScript adds with a file and a line of their own, eg.
`An argument for 'value' was not provided`. Keep the types and the counts, they
say what went wrong. Skip the words around them, eg. `Argument of` and
`parameter of`. The test breaks if the error changes, and it tells the user what
error to expect when they misuse the API:

```ts
// Good — the types and the count, nothing else
// @ts-expect-error ... type 'number' is not assignable to ... type 'object'
write("name", "bob", 42)
// @ts-expect-error Expected 2-3 arguments, but got 1
write("name")

// Bad — TSTyche fails a directive without a message, and the user learns
// nothing about what went wrong
// @ts-expect-error
write("name", "bob", 42)
```

Run the type tests on TypeScript 7 too: `npm run type-test -- --target next`.

TypeScript 6 and 7 can word one error differently. Keep only the types both
name, and write both messages, and what the reader should do, in a comment
above:

```ts
// A level flattens an array. To flatten an object, pass a separator,
// eg. flatten("/")(user). TypeScript names only the types:
//   TS 6: Argument of type '{ a: number; }' is not assignable to
//         parameter of type 'readonly unknown[]'
//   TS 7: Type '{ a: number; }' is missing the following properties
//         from type 'readonly unknown[]': length, concat, join, slice,
//         and 26 more
// @ts-expect-error ... '{ a: number; }' ... 'readonly unknown[]'
flatten(1)(user)
```

When a call matches no overload, TypeScript 7 reports the error of the last
overload that takes as many arguments as the call passes. Quote that one:
TypeScript 6 lists it too.

`toRaiseError()` is deprecated in TSTyche 7, use the directive instead. Prefer
it over `.not.toBeCallableWith()` too: that one passes for any reason the call
fails, eg. a missing argument.

### Tests mirror realistic usage

Type tests should look like code the user would actually write. If the type test
uses realistic variable names and data shapes, the user can mentally map it to
their own codebase:

```ts
// Good — "I have objects with IDs, I want to partition by ID > 0"
const pickId = (item: { id: number }) => item.id
partition([pickId, id => id > 0])(items)

// Avoid — user has to decode type annotations before understanding the pattern
partition([(item: { id: number }) => item.id, (id: number) => id > 0])(items)
```
