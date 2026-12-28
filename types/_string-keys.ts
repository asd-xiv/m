// `pick` and `omit` take keys as strings. This type turns each number key of T
// into one, eg. `1` into "1"
export type StringKeys<T> = {
  [K in keyof T as `${K & (string | number)}`]: T[K]
}
