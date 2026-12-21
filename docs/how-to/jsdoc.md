# JSDoc

JSDoc is the first thing a user sees, in their editor tooltip, before they open
the source file or read the online docs. Write it as a quick-start guide. What
does this function do, what goes in, what comes out, how to use it.

## Full example

```ts
/**
 * Split an array into two groups based on a predicate function or a pipe
 * array. Returns a tuple where the first element contains items that
 * satisfy the predicate and the second contains the rest.
 *
 * Input is never mutated - always returns a new tuple of new arrays.
 *
 * @param {Function|Array} fn - Predicate function or pipe array
 * @param {Array} input - Array to partition
 *
 * @returns {[Array, Array]} Tuple of [pass, fail] arrays
 *
 * @example
 * partition(x => x % 2 === 0, [1, 2, 3, 4, 5])
 * // => [[2, 4], [1, 3, 5]]
 *
 * partition(
 *   [read("comments"), isSomething],
 *   [{ id: 1, comments: [] }, { id: 2 }]
 * )
 * // => [[{ id: 1, comments: [] }], [{ id: 2 }]]
 *
 * type FindPositives = (input: number[]) => number[]
 *
 * const findPositives: FindPositives = pipe(partition(x => x > 0), first)
 *
 * findPositives([-1, 2, -3, 4])
 * // => [2, 4]
 *
 * @name partition
 * @tag Array
 *
 * @see {@link partitionWith} to split by a matcher
 * @see {@link filter} to keep only the items that pass
 * @see {@link filterWith} to keep only the items that match
 */
```

## Conventions

### Description

- The first paragraph gives the reader a mental model of what the function does.
  Leave its cases and internals to the paragraphs under it
  - Bad:
    `Loop over the keys of the patch, and recurse where both sides are plain objects`
  - Good:
    `Lay a patch object over a base object at every depth, using a strategy function to reconcile the two`
- Mention immutability: "Input is never mutated - always returns a new ..." This
  is a core library guarantee and users should see it without digging into the
  source

### `@param` and `@returns`

- Include type in braces and the parameter name
- Keep descriptions short, the examples show how to call the function

### `@example`

Show one example per call pattern: each overload of the function's `*Fn` type,
in this order:

1. **Input only**: a one-argument call that runs with the defaults, eg.
   `flatten(input)`
2. **Uncurried**: each overload with the input last, eg. `flatten(1, input)` and
   `flatten("/", input)`
3. **Curried**: each overload that returns a pipe step, shown inside a pipe with
   a declared function type, eg.
   `const findTagIds: FindTagIds = pipe(read("tags"), flatten(1))`. A pipe with
   no declared type cannot type a generic first step, eg. `read("tags")`
4. **Behaviour a reader cannot guess** from the types, eg. a `Date` stays a leaf

A reader who reads the examples top to bottom knows every way to call the
function. To check, count the overloads and the examples. The overloads of a
pipe array, one pair per length, count as one.

Each example shows the concrete return value as a `// =>` comment.

### `@throws`

Add one for each error a valid-looking call can throw, with an example of its
message:

```ts
@throws {TypeError} When two entries flatten to the same key, eg. the key
`"user.role"` next to `{ user: { role } }`:
`@asd14/m/flatten: expected 'user.role' to be 'Unique', got 'Duplicate'`
```

Leave out the guards every function has, eg. a number where an array goes: the
types catch those first.

### `@see`

Reference **semantically related** functions only, siblings and variants that
the user might reach for next. Say why the reader would go there:

```ts
// Good - "if partition doesn't fit, maybe filter or filterWith does"
@see {@link partitionWith} to split by a matcher
@see {@link filter} to keep only the items that pass

// Bad - no reason
@see {@link partitionWith}

// Bad - pipe is a general utility, not a related function
@see {@link pipe}
```

### `@name` and `@tag`

Add a `@tag` for each kind of input the function accepts, so a user finds it
under the namespace its most likely to be in:

```ts
// take(2, "abc") and take(2, [1, 2, 3])
/**
 * @name take
 * @tag Array
 * @tag String
 */

// max([3, 1, 2]) returns 3
/**
 * @name max
 * @tag Number
 * @tag Array
 */

// filterWith({ done: true }, todos): its matcher runs isMatch, which has
// @tag Object
/**
 * @name filterWith
 * @tag Array
 */
```

- Tags: `Function`, `AnyValue`, `Array`, `Object`, `String`, `Number`,
  `TypeGuard`. `@name` is the exported name
- Export the function from the entry file of each `@tag`:
  ```ts
  // src/index.array.ts, imported as @asd14/m/array
  export * from "./take/take.js"

  // src/index.string.ts, imported as @asd14/m/string
  export * from "./take/take.js"
  ```
- An entry file takes its tag in kebab case, eg. `src/index.any-value.ts` for
  `@tag AnyValue`. `src/index.ts` re-exports all 7
