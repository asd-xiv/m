import { isPlainObject } from "../../is/is.js"
import { type } from "../../type/type.js"

type TrimOptions = { chars?: string }

// One type for trim, trimStart and trimEnd
type TrimFn = {
  // Step: options now, input later
  (options: TrimOptions): (input: string) => string

  // Options and input together
  (options: TrimOptions, input: string): string

  // Whitespace only. Last, so `map(trim, inputs)` picks it
  (input: string): string
}

type TrimSides = "start" | "end" | "both"

// Characters as a person sees them, so `👍🏽` and a decomposed `é` stay
// whole. `\r\n` counts as two, as in lodash, so `{ chars: "\n" }` removes the
// `\n` of a Windows line ending
const _toCharacters = (text: string): string[] => {
  const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })
  const characters: string[] = []

  for (const { segment } of segmenter.segment(text)) {
    if (segment === "\r\n") characters.push("\r", "\n")
    else characters.push(segment)
  }

  return characters
}

const _trim = (
  input: unknown,
  {
    name,
    chars,
    sides,
  }: { name: string; chars: string | undefined; sides: TrimSides }
): string => {
  if (typeof input !== "string") {
    throw new TypeError(
      `@asd14/m/${name}: expected 'input' to be 'String', got '${type(input)}'`
    )
  }

  if (chars === undefined) {
    if (sides === "start") return input.trimStart()
    if (sides === "end") return input.trimEnd()

    return input.trim()
  }

  const set = new Set(_toCharacters(chars))
  const characters = _toCharacters(input)
  let start = 0
  let end = characters.length

  if (sides !== "end") {
    while (start < end && set.has(characters[start]!)) start++
  }

  if (sides !== "start") {
    while (end > start && set.has(characters[end - 1]!)) end--
  }

  return characters.slice(start, end).join("")
}

const _getChars = (
  options: unknown,
  { name }: { name: string }
): string | undefined => {
  if (!isPlainObject(options)) {
    throw new TypeError(
      `@asd14/m/${name}: expected 'options' to be 'Object', got '${type(options)}'`
    )
  }

  const { chars } = options

  if (chars !== undefined && typeof chars !== "string") {
    throw new TypeError(
      `@asd14/m/${name}: expected 'options.chars' to be 'String', got '${type(chars)}'`
    )
  }

  return chars
}

export { _getChars, _trim }
export type { TrimFn, TrimOptions, TrimSides }
