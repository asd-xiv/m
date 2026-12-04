# Pipe arrays

A function slot is a parameter that accepts a function. An array in a function
slot is a pipe. `filter([read("id"), isEqual(1)], items)` runs as
`filter(pipe(read("id"), isEqual(1)), items)`, with one difference: TypeScript
types each step of the array from `items`. See
[decision 05](../decisions/05.read-an-array-as-a-pipe.md).

The reader should learn:

- **Where it applies** — every function slot, and why a value slot never takes
  an array as its value
- **How a function supports it** — one call in the shell, one error format

A pipe array is not a function: it works only where an m function takes it. To
name a pipe and reuse it elsewhere, eg. in `Array.prototype.filter`, write
`pipe(...)`. When its first step is generic, declare its function type, eg.
`const findTitle: FindTitle = pipe(read("title"), trim)`.

## Full example

```ts
import { evolve, filter, filterWith, isEqual, read } from "@asd14/m"

const todo = { id: 1, tags: ["a"] }
const todos = [todo, { id: 2, tags: [] }]

filter([read("id"), isEqual(1)], todos)
// => [{ id: 1, tags: ["a"] }]

filterWith({ tags: [tags => tags.length, isEqual(0)] }, todos)
// => [{ id: 2, tags: [] }]

evolve({ tags: [tags => tags.length, count => `${count} tags`] }, todo)
// => { id: 1, tags: "1 tags" }

filter([read("id"), "x"], todos)
// throws "@asd14/m/filter: expected 'fn[1]' to be 'Function', got 'String'"
```

## Conventions

### Every function slot takes a pipe array

The shell turns the slot into a function once, at the first call, with
`_toFunction`. The internal `_filter` gets a function and never sees the array:

```ts
const filter = ((...params: unknown[]) => {
  const fn = _toFunction(params[0], { fnName: "filter", paramName: "fn" })

  // @signature (fn) => (input)
  if (params.length === 1) {
    return (input: unknown) => _filter(fn, input)
  }

  // @signature (fn, input)
  return _filter(fn, params[1])
}) as FilterFn
```

`_toFunction` checks each function of the array, and names the caller and the
path to the bad item:

```text
@asd14/m/filter: expected 'fn[1]' to be 'Function', got 'String'
@asd14/m/evolve: expected 'patcher.tags[0]' to be 'Function', got 'Number'
@asd14/m/update: expected 'patcher.tags' to be 'NonEmpty', got 'Empty'
```

A slot that passes more than one value, eg. `reduce`'s `(acc, item)` or
`uniteBy`'s `(a, b)`, takes a function only. A pipe passes one value.

### A plain value is never an array

A patcher, a matcher and `any`'s value slot take a value or a function. An array
there is a pipe, so the types reject an array literal:

```ts
// Bad — a type error, and a TypeError at runtime
update({ tags: [] }, todo)

// Good — a function returns the array
update({ tags: () => [] }, todo)
// => { id: 1, tags: [] }

// Bad — the array reads as a pipe
filterWith({ tags: ["a"] }, todos)

// Good — a predicate compares the array
filterWith({ tags: tags => isDeepEqual(tags, ["a"]) }, todos)
// => [{ id: 1, tags: ["a"] }]
```

The types state the rule once: `KeyMorphism` and `KeyMatcher` exclude
`readonly unknown[]` from their plain-value branch.

### A pipe passes one value

The first function of a pipe array gets only the item, even where the slot
passes more, eg. `mapIndexed`'s `(item, index, array)` or a patcher's
`(currentValue, source)`. To read the index, write a function, not an array.

### A generic step needs a fixed input type after it

TypeScript infers the whole array as one argument, in one pass. It binds the
first step to the input, but it cannot carry the output of a generic step, eg.
`read("title")` or `flatten(1)`, into the next step. A step with a fixed input
type gives it that type:

```ts
type Todo = { id: number; title: string; tags: string[] }

const todos: Todo[] = [{ id: 1, title: "Buy milk", tags: ["a"] }]

// Good — inc takes a number
map([read("id"), inc, toString], todos)
// => ["2"]

// Bad — `title` is `unknown` after the generic read("title")
filter([read("title"), title => title.length > 3], todos)

// Good — the lambda names its input
filter([read("title"), (title: string) => title.length > 3], todos)
// => [{ id: 1, title: "Buy milk", tags: ["a"] }]

// Bad — two generic steps in a row
map([read("tags"), flatten(1)], todos)

// Good — a pipe with a declared function type, whose steps TypeScript types
// from left to right
type FindTags = (todo: Todo) => string[]

const findTags: FindTags = pipe(read("tags"), flatten(1))

map(findTags, todos)
// => [["a"]]
```

### Show a pipe array in the type tests

Each function with a function slot shows one pipe array in its `.tst.ts`, typed
only in the first function. Each function with a value slot shows one
`// @ts-expect-error` above an array literal. See
[TSTyche type tests](./tstyche-type-tests.md).
