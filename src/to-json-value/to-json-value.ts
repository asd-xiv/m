import { toJsonNode } from "./node/to-json-node.js"
import { _formatPath } from "#self/_utils/format-path.ts"
import { _walk } from "#self/_utils/walk.ts"

// Only the user sets Output, see SPEC principle 2
type ToJsonValueFn = {
  <Output = unknown>(input: unknown): NoInfer<Output>
}

const _formatCycle = (path: readonly (string | number)[]): string =>
  `[Circular: ${_formatPath(path, "$")}]`

/**
 * Turn any value, at any depth, into data that `JSON.stringify` accepts, eg.
 * a log entry with an Error, a Map or a bigint inside.
 *
 * It follows `JSON.stringify`, except where `JSON.stringify` throws or drops
 * data: a bigint becomes its digits, an Error its name, message, stack, other
 * own keys and cause, a Map an object or its `[key, value]` pairs, a Set an
 * array, and a RegExp its text. See {@link toJsonNode} for each kind of value.
 *
 * Where an object contains itself, it puts a string with the path to that
 * object, eg. `"[Circular: $.users[0]]"`. An object under two keys, eg.
 * `{ left: a, right: a }`, does not contain itself: `toJsonValue` turns it into
 * data twice, once under each key.
 *
 * `JSON.parse` cannot restore what `toJsonValue` changed: it returns `null`
 * where the input had `NaN`, and an array where the input had a Set.
 *
 * TypeScript cannot know what comes out, so `toJsonValue` returns `unknown`.
 * Name the output type, eg. `toJsonValue<LogEntry>(entry)`.
 *
 * Input is never mutated. The result shares with the input each array and
 * object in which `toJsonValue` changes no value.
 *
 * It recurses once per level, and throws a `RangeError` on an input nested
 * deeper than the stack allows, about 4,000 levels. `JSON.stringify` and
 * `JSON.parse` accept over a million levels, so a parsed JSON text can be too
 * deep for `toJsonValue`.
 *
 * @param {*} input - Any value
 *
 * @returns {*} Data that `JSON.stringify` accepts
 *
 * @throws {RangeError} When the input is nested deeper than the stack allows,
 * about 4,000 levels
 *
 * @example
 * toJsonValue({ id: 1n, tags: new Set(["a"]), createdAt: new Date(0) })
 * // => { id: "1", tags: ["a"], createdAt: "1970-01-01T00:00:00.000Z" }
 *
 * toJsonValue(new Error("insert failed", { cause: new Error("connection reset") }))
 * // => {
 * //   name: "Error",
 * //   message: "insert failed",
 * //   stack: "Error: insert failed\n    at …",
 * //   cause: { name: "Error", message: "connection reset", stack: "…" },
 * // }
 *
 * const team = { name: "core", members: [] }
 *
 * team.members.push({ name: "ana", team })
 *
 * toJsonValue({ team })
 * // => {
 * //   team: {
 * //     name: "core",
 * //     members: [{ name: "ana", team: "[Circular: $.team]" }],
 * //   },
 * // }
 *
 * JSON.stringify(toJsonValue({ ratio: Number.NaN, onDone() {} }))
 * // => '{"ratio":null}'
 *
 * @name toJsonValue
 * @tag Any value
 *
 * @see {@link toJsonNode} to turn one value, eg. in a walk of your own
 * @see {@link walk} to call a step of your own on each value
 */
const toJsonValue = ((input: unknown) =>
  _walk(input, {
    enter: toJsonNode,
    cycle: _formatCycle,
    fnName: "toJsonValue",
  })) as ToJsonValueFn

export { toJsonValue }
export type { ToJsonValueFn }
