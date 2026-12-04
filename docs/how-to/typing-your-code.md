# Typing your code

m types a pipe from its input. You write a type only where nothing gives the
input: a pipe you name, or a lambda whose input TypeScript cannot see.

The reader should learn:

- **Where TypeScript types the steps for you**: a pipe array, a function passed
  as a step, an uncurried call
- **Where you write one type**: the function type of a pipe you name, or the
  input of a lambda

## Full example

```ts
import { filter, filterWith, isEqual, map, pipe, read, sort } from "@asd14/m"

type Todo = { id: number; done: boolean; title: string; ids: number[] }

const todos: Todo[] = [
  { id: 1, done: true, title: "Buy milk", ids: [3, 1] },
  { id: 2, done: false, title: "Call", ids: [2] },
]

// A pipe array: TypeScript types each step from `todos`
filter([read("id"), isEqual(1)], todos)
// => [{ id: 1, done: true, title: "Buy milk", ids: [3, 1] }]

// A function passed as a step
map(sort, [[3, 1], [2]])
// => [[1, 3], [2]]

// A pipe you name: declare its function type once
type FindDoneTitles = (todos: Todo[]) => string[]

const findDoneTitles: FindDoneTitles = pipe(
  filterWith({ done: true }),
  map(read("title"))
)

findDoneTitles(todos)
// => ["Buy milk"]
```

## Recipes

### Pass the steps as an array where m takes a function

A pipe array is an argument of the call, so TypeScript types each step from the
input. A `pipe()` call is a call of its own: TypeScript types its steps before
it sees the input.

```ts
// Bad: pipe() types read("id") before it sees `todos`, and fails
filter(pipe(read("id"), isEqual(1)), todos)

// Good
filter([read("id"), isEqual(1)], todos)

// Good: the lambda gets `Todo`
filter([todo => todo.tags, count, isEqual(0)], todos)
// => [{ id: 2, … }]
```

### Pass a function as a step

A function that accepts its input alone, eg. `sort`, `flatten`, `trim` or
`count`, works as a step without a call:

```ts
map(sort, [[3, 1], [2]])
// => [[1, 3], [2]]

map(trim, [" a ", "b "])
// => ["a", "b"]
```

### Declare the function type of a pipe you name

A step like `read("ids")` or `filterWith({ done: true })` works on any input, so
a pipe that starts with one needs its input type. Declare the function type of
the pipe, and keep it apart from the steps:

```ts
type FindSortedIds = (todo: Todo) => number[]

const findSortedIds: FindSortedIds = pipe(read("ids"), sort)

findSortedIds({ id: 1, done: true, title: "Buy milk", ids: [3, 1] })
// => [1, 3]
```

- A pipe is a function, so name it with a verb, eg. `find…`, `to…` or `is…`. Its
  type takes the same name in PascalCase
- TypeScript still rejects a step that does not take the output of the step
  before it, and a result that does not fit the declared type

### Name the input of a lambda after a generic step

In a pipe array, a step like `read("title")` returns the type of whatever it
reads, which TypeScript cannot carry into the next step. Name the input of the
lambda after it:

```ts
// Bad: `title` is `unknown`
filter([read("title"), title => title.length > 4], todos)

// Good
filter([read("title"), (title: string) => title.length > 4], todos)
// => [{ id: 1, … }]
```

Two such steps in a row, eg. `[read("tags"), flatten(1)]`, need a pipe with a
declared function type, passed in place of the array.

### Name the input of a lambda in a curried call

A curried call types its first part before it sees the input. Pass the input in
the same call, or name the input of the lambda:

```ts
// Bad: `done` is `any`
filterWith({ done: done => done })(todos)

// Good: the input is in the same call
filterWith({ done: done => done }, todos)
// => [{ id: 1, … }]

// Good
filterWith({ done: (done: boolean) => done })(todos)
// => [{ id: 1, … }]
```

In a pipe with a declared function type, the step needs neither: the declared
type gives `done` its type.

## Limits

- `pipe`, `pipeP` and a pipe array type up to 10 steps. Give a part of a longer
  chain its own pipe
