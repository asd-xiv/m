/**
 * A merge strategy that returns `left` or a defined `right`, so the merged key
 * keeps its type. `left` comes from the base, `right` from the patch.
 *
 * @example
 * const definedWins: PickStrategy = (left, right) =>
 *   right === undefined ? left : right
 */
type PickStrategy = <V>(left: V, right: V | undefined) => V

/**
 * A merge strategy that returns `left`, `right` or `undefined`, so the merged
 * key can be `undefined`. `left` comes from the base, `right` from the patch.
 *
 * @example
 * const rightWins: ReplaceStrategy = (left, right) => right
 */
type ReplaceStrategy = <V>(left: V, right: V | undefined) => V | undefined

/**
 * Whether `S` is a `PickStrategy`. A curried function, eg. `isEqual`, has a
 * signature of one argument that returns a function. TypeScript accepts it as
 * a `PickStrategy`, so the check rejects that shape first, and `any`.
 */
// `0 extends 1 & S` holds only for `any`, which passes every check
type IsPickStrategy<S> = 0 extends 1 & S
  ? false
  : S extends (left: never) => (...params: never[]) => unknown
    ? false
    : S extends PickStrategy
      ? true
      : false

export type { IsPickStrategy, PickStrategy, ReplaceStrategy }
