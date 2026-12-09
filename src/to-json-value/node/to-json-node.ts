// engines.node promises Node 26, which has Error.isError from ES2026. This
// line adds its type, and no other newer built-in, to each program that
// compiles this file
/// <reference lib="esnext.error" />

import type { PlainObject } from "../../../types/object.js"

import { _setOwn } from "../../_utils/set-own.js"
import { isPlainObject } from "../../is/is.js"

// Only the user sets Output, see SPEC principle 2
type ToJsonNodeFn = {
  <Output = unknown>(input: unknown): NoInfer<Output>
}

const _toJsonError = (error: Error): PlainObject => {
  // name and message come from the prototype, stack from the error itself
  const result: PlainObject = {
    name: error.name,
    message: error.message,
    stack: error.stack,
  }
  const keys = Object.getOwnPropertyNames(error)

  for (let index = 0; index < keys.length; index++) {
    const key = keys[index]!

    if (
      key !== "name" &&
      key !== "message" &&
      key !== "stack" &&
      key !== "cause"
    ) {
      const value: unknown = Reflect.get(error, key)

      _setOwn(result, key, value)
    }
  }

  if (Object.hasOwn(error, "cause")) {
    result["cause"] = error.cause
  }

  return result
}

const _toJsonMap = (map: Map<unknown, unknown>): unknown => {
  for (const key of map.keys()) {
    if (typeof key !== "string") {
      return [...map]
    }
  }

  return Object.fromEntries(map)
}

const _toJsonType = (input: unknown): unknown => {
  if (
    input === undefined ||
    input === null ||
    typeof input === "string" ||
    typeof input === "boolean"
  ) {
    return input
  }

  if (typeof input === "number") {
    return Number.isFinite(input) ? input : null
  }

  if (typeof input === "bigint") {
    return String(input)
  }

  if (typeof input === "symbol" || typeof input === "function") {
    return undefined
  }

  if (Array.isArray(input) || isPlainObject(input)) {
    return input
  }

  if (Error.isError(input)) {
    return _toJsonError(input)
  }

  // instanceof compares with the constructors of this realm only. The tag
  // names the built-in type of a value from any realm, eg. a vm context. Each
  // cast follows a tag check, which TypeScript cannot read
  switch (Object.prototype.toString.call(input)) {
    case "[object Map]": {
      return _toJsonMap(input as Map<unknown, unknown>)
    }

    case "[object Set]": {
      return [...(input as Set<unknown>)]
    }

    case "[object RegExp]": {
      return RegExp.prototype.toString.call(input)
    }

    case "[object Number]":
    case "[object String]":
    case "[object Boolean]":
    case "[object BigInt]": {
      return _toJsonType((input as { valueOf: () => unknown }).valueOf())
    }

    default: {
      return { ...input }
    }
  }
}

/**
 * Turn one value into a string, a number, a boolean, `null`, `undefined`, an
 * array or a plain object, eg. a Map into a plain object. It leaves the values
 * inside the result as they are: `toJsonValue` calls `toJsonNode` on each of
 * them.
 *
 * It follows `JSON.stringify`, except where `JSON.stringify` throws or drops
 * data:
 *
 * | Value                                                    | Becomes                                                     | `JSON.stringify`          |
 * | :------------------------------------------------------- | :---------------------------------------------------------- | :------------------------ |
 * | a string, a boolean, `null`, `undefined`, a finite number | itself                                                      | the same                  |
 * | `NaN`, `Infinity`, `-Infinity`                           | `null`                                                      | the same                  |
 * | a symbol, a function                                     | `undefined`                                                 | the same                  |
 * | a value with `toJSON`, eg. a Date or a URL               | what `toJSON()` returns, through the other rows once        | the same                  |
 * | an array, a plain object                                 | itself                                                      | the same                  |
 * | a boxed value, eg. `new Number(NaN)`                     | its value, through the other rows                           | the same                  |
 * | any other object, eg. a class instance                   | a copy of its own enumerable keys                           | the same                  |
 * | `1n`, `Object(1n)`                                       | its digits, eg. `"1"`                                       | throws                    |
 * | an Error                                                 | `{ name, message, stack, ...each other own key, cause }`    | only its enumerable keys  |
 * | a Map with only string keys                              | an object                                                   | `{}`                      |
 * | any other Map                                            | its `[key, value]` pairs                                    | `{}`                      |
 * | a Set                                                    | an array                                                    | `{}`                      |
 * | a RegExp                                                 | its text, eg. `"/^c_\\d+$/i"`                               | `{}`                      |
 *
 * A value from another realm, eg. an Error from a `vm` context, gets the same
 * row, though it fails `instanceof`.
 *
 * Input is never mutated - always returns the value itself or a new one.
 *
 * @param {*} input - Any value
 *
 * @returns {*} A string, a finite number, a boolean, `null`, `undefined`, an
 * array or a plain object
 *
 * @example
 * toJsonNode(new Map([["ana", 1n]]))
 * // => { ana: 1n }: the walk of toJsonValue turns 1n into "1"
 *
 * toJsonNode(new Map([[2, "a"], ["2", "b"]]))
 * // => [[2, "a"], ["2", "b"]]
 *
 * toJsonNode(Number.NaN)
 * // => null
 *
 * const toLogValue = walk({
 *   enter: value => (value instanceof RegExp ? value.source : toJsonNode(value)),
 *   cycle: "[Circular]",
 * })
 *
 * toLogValue({ pattern: /^c_\d+$/i, ids: new Set([1n]) })
 * // => { pattern: "^c_\\d+$", ids: ["1"] }
 *
 * @name toJsonNode
 * @tag Any value
 *
 * @see {@link toJsonValue} to turn any value, at any depth
 * @see {@link walk} to call a step of your own on each value
 */
const toJsonNode = ((input: unknown) => {
  // JSON.stringify calls toJSON on an object, a function and a bigint
  if (
    (typeof input === "object" && input !== null) ||
    typeof input === "function" ||
    typeof input === "bigint"
  ) {
    const { toJSON } = input as { toJSON?: unknown }

    if (typeof toJSON === "function") {
      return _toJsonType(toJSON.call(input))
    }
  }

  return _toJsonType(input)
}) as ToJsonNodeFn

export { toJsonNode }
export type { ToJsonNodeFn }
