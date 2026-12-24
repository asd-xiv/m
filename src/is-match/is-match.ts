import type { AnyMorphism } from "../../types/function.ts"
import type { KeyMatcher, Matcher } from "../../types/object.matcher.ts"
import type { PlainObject } from "../../types/object.ts"
import type { Simplify } from "../../types/simplify.ts"

import { _buildMatch } from "#self/_utils/build-match.ts"

// The keys of every member of a union, not only the ones all members share
type AnyKey<T> = T extends unknown ? keyof T : never

// The values of the key K in every member of a union, `undefined` for a member
// without it
type AnyValue<T, K> = T extends unknown
  ? K extends keyof T
    ? T[K]
    : undefined
  : never

// The matcher of a step, checked against the item type. One matcher for every
// member of a union, eg. `status` takes `"done" | "open"`, and a key one member
// has, eg. `doneAt`, takes `number | undefined`
type StepMatcher<T> = {
  [K in Extract<AnyKey<T>, string>]?: KeyMatcher<AnyValue<T, K>>
}

// The keys of a matcher that no member of the item type has. As the constraint
// of the item type, each one is an error, eg. a typo
type MissingKeys<M, T> = {
  [K in keyof M as K extends AnyKey<T> ? never : K]: unknown
}

// The item type a matcher gives when nothing else does: its keys, of any value.
// A mapped type, not `Record<keyof M, unknown>`: TypeScript leaves it
// unresolved, where `keyof M` reads the constraint of M, which reads T
type MatcherKeys<M> = { [K in keyof M]: unknown }

// The members of V that a predicate F can pass: a type guard drops each member
// it excludes, any other predicate keeps them all
type GuardKept<V, F, C = V> = C extends unknown
  ? F extends (input: V) => input is Exclude<V, C>
    ? never
    : C
  : never

// The values of a key that can pass its key matcher F. A matcher value that
// can be `undefined` may be missing, so it narrows nothing, nor does a pipe
type NarrowValue<V, F> = undefined extends F
  ? V
  : [F] extends [AnyMorphism]
    ? GuardKept<V, F>
    : [F] extends [readonly unknown[]]
      ? V
      : Extract<V, F> | Extract<F, V>

// The member U with each key of N narrowed to its type in N. A key whose type
// excludes `undefined` becomes required, eg. `at?: number` matched by
// `isSomething`
type NarrowKeys<U, N> = Simplify<
  {
    [
      K in keyof U as K extends keyof N
        ? undefined extends N[K]
          ? K
          : never
        : K
    ]: K extends keyof N ? N[K] : U[K]
  } & {
    [
      K in keyof U as K extends keyof N
        ? undefined extends N[K]
          ? never
          : K
        : never
    ]-?: K extends keyof N ? N[K] : never
  }
>

// The members of U that can match the matcher M, with each key of M narrowed
// to the values that pass. A member with a key no value can pass drops out.
// Over `Extract<keyof M, string>`, not `keyof M`: a key that M may lack would
// be optional in N too, and add `undefined` to the narrowed type
type NarrowItem<U, M> = U extends unknown
  ? {
      [K in Extract<keyof M, string>]: NarrowValue<
        K extends keyof U ? U[K] : undefined,
        M[K]
      >
    } extends infer N
    ? true extends {
        [K in keyof N]: [N[K]] extends [never] ? true : false
      }[keyof N]
      ? never
      : NarrowKeys<U, N>
    : never
  : never

type IsMatchFn = {
  // Curried: a type guard. The item type comes from the context, eg. the input
  // of `filter`, else from the keys of the matcher. First, because TypeScript
  // types a failed call by the first overload that takes its arguments: a step
  // with a wrong matcher stays a type guard, and the outer call reports no
  // second error
  <
    const M extends StepMatcher<NoInfer<T>>,
    T extends MissingKeys<M, T> & PlainObject = MatcherKeys<M> & PlainObject,
  >(
    match: M
  ): (input: T) => input is Extract<NarrowItem<T, M>, T>

  // Uncurried: the input gives the item type, and checks the matcher against it
  <T extends PlainObject>(match: Matcher<T>, input: T): boolean
}

/**
 * Determines if one object's properties are equal to another. Compares a
 * value with SameValueZero, as `Array.prototype.includes`: `NaN` equals `NaN`.
 * A function passes only when it returns `true`. An array in a matcher slot is
 * a pipe of functions, never a value: match an array with a predicate. Reads
 * only the own keys of the input.
 *
 * For each key of `match`, `isMatch` reads the input's value under that key,
 * `undefined` when the input lacks it, and compares the two. So
 * `{ ownerId: undefined }` matches an object that has no `ownerId`.
 *
 * Without the input, `isMatch` returns a type guard: `filter`, `find` and
 * `partition` keep the item types the matcher can pass, eg. the done tasks of
 * a union of done and open tasks.
 *
 * @param {Object} match - Subset of properties to test against
 * @param {Object} input - Object to test
 *
 * @returns {boolean} True if all matcher properties match the input
 *
 * @example
 * isMatch({ id: 2, parentId: null }, { id: 2, parentId: null, name: "John" })
 * // => true
 *
 * isMatch({
 *  id: 2,
 *  parentId: null,
 * })({
 *  id: 2,
 *  parentId: null,
 *  name: "John",
 * })
 * // => true
 *
 * isMatch({
 *  parentId: not(isEqual(null)),
 *  name: "John",
 * })({
 *  id: 2,
 *  parentId: null,
 *  name: "John",
 * })
 * // => false
 *
 * isMatch({ tags: tags => tags.length === 1 })({ tags: ["a"] })
 * // => true
 *
 * type Task =
 *   | { id: number; status: "done"; doneAt: number }
 *   | { id: number; status: "open" }
 *
 * const tasks: Task[] = [
 *   { id: 1, status: "done", doneAt: 1764806400 },
 *   { id: 2, status: "open" },
 * ]
 *
 * // The items are `{ id: number; status: "done"; doneAt: number }`
 * filter(isMatch({ status: "done" }), tasks)
 * // => [{ id: 1, status: "done", doneAt: 1764806400 }]
 *
 * @name isMatch
 * @tag Object
 *
 * @see {@link allWith}
 * @see {@link anyWith}
 * @see {@link filterWith}
 * @see {@link findWith}
 */
const isMatch = ((...params: unknown[]) => {
  const predicate = _buildMatch(params[0], {
    fnName: "isMatch",
    inputName: "input",
  })

  // @signature (match) => (input)
  if (params.length === 1) {
    return predicate
  }

  // @signature (match, input)
  return predicate(params[1])
}) as IsMatchFn

export { isMatch }
export type { IsMatchFn, Matcher }
