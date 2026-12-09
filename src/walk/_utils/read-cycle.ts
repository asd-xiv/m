import type { PlainObject } from "../../../types/object.js"

import { _toFunction } from "../../_utils/to-function.js"

/**
 * Read the `cycle` option of `walk` and `walkIndexed`, and turn a pipe array
 * into a function, as SPEC rule 4 reads an array in a function slot.
 *
 * @example
 * _readCycle({ cycle: "[Circular]" }, { fnName: "walk" })
 * // => "[Circular]"
 *
 * _readCycle({ cycle: [read("length"), String] }, { fnName: "walk" })(["a", 0])
 * // => "2"
 *
 * _readCycle({}, { fnName: "walk" })
 * // => undefined
 */
const _readCycle = (
  options: PlainObject,
  { fnName }: { fnName: string }
): unknown => {
  const cycle = Object.hasOwn(options, "cycle") ? options["cycle"] : undefined

  return Array.isArray(cycle)
    ? _toFunction(cycle, { fnName, paramName: "options.cycle" })
    : cycle
}

export { _readCycle }
