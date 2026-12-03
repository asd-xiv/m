import test from "tape"

import { _getChars, _trim } from "./trim.js"

test("_trim - valid", t => {
  t.deepEqual(
    [
      _trim("\n lorem \t", { name: "trim", chars: undefined, sides: "both" }),
      _trim("\n lorem \t", { name: "trim", chars: undefined, sides: "start" }),
      _trim("\n lorem \t", { name: "trim", chars: undefined, sides: "end" }),
    ],
    ["lorem", "lorem \t", "\n lorem"],
    "given [no chars] should [remove whitespace from the given sides]"
  )

  t.deepEqual(
    [
      _trim("/usr/local/", { name: "trim", chars: "/", sides: "both" }),
      _trim("/usr/local/", { name: "trim", chars: "/", sides: "start" }),
      _trim("/usr/local/", { name: "trim", chars: "/", sides: "end" }),
    ],
    ["usr/local", "usr/local/", "/usr/local"],
    "given [chars] should [remove them from the given sides]"
  )

  t.equal(
    _trim("\t lorem \t", { name: "trim", chars: "\t", sides: "both" }),
    " lorem ",
    "given [a tab as chars] should [remove only the tabs]"
  )

  t.equal(
    _trim("_-lorem-_-", { name: "trim", chars: "-_", sides: "both" }),
    "lorem",
    "given [chars with two characters] should [treat chars as a set]"
  )

  t.equal(
    _trim(".]hello^\\", { name: "trim", chars: ".]^\\", sides: "both" }),
    "hello",
    "given [chars that are regex special] should [remove them literally]"
  )

  t.equal(
    _getChars({}, { name: "trim" }),
    undefined,
    "given [options without chars] should [return undefined]"
  )

  t.end()
})

test("_trim - edge", t => {
  t.equal(
    _trim("😀😀a😀", { name: "trim", chars: "😀", sides: "both" }),
    "a",
    "given [an emoji as chars] should [remove it whole]"
  )

  t.equal(
    _trim("👍🏽a👍", { name: "trim", chars: "👍", sides: "both" }),
    "👍🏽a",
    "given [an emoji with a skin tone] should [keep it whole]"
  )

  t.equal(
    _trim("éae", { name: "trim", chars: "e", sides: "both" }),
    "éa",
    "given [an e with a combining accent] should [keep it whole]"
  )

  t.equal(
    _trim("a\r\n", { name: "trim", chars: "\n", sides: "end" }),
    "a\r",
    "given [a \\n as chars and a \\r\\n] should [remove the \\n only, as lodash]"
  )

  t.equal(
    _trim("\r\na\r\n\n", { name: "trim", chars: "\r\n", sides: "both" }),
    "a",
    "given [\\r\\n as chars] should [remove \\r and \\n in any order]"
  )

  t.equal(
    _trim(" a ", { name: "trim", chars: "", sides: "both" }),
    " a ",
    "given [empty chars] should [keep the input]"
  )

  t.equal(
    _trim("xxx", { name: "trim", chars: "x", sides: "both" }),
    "",
    "given [an input of only chars] should [return an empty string]"
  )

  t.end()
})

test("_trim - invalid input", t => {
  t.throws(
    () => _trim(42, { name: "trimEnd", chars: undefined, sides: "end" }),
    /@asd14\/m\/trimEnd: expected 'input' to be 'String', got 'Number'/,
    "given [a number as input] should [throw TypeError naming the caller]"
  )

  t.throws(
    () => _getChars("-", { name: "trimStart" }),
    /@asd14\/m\/trimStart: expected 'options' to be 'Object', got 'String'/,
    "given [a string as options] should [throw TypeError naming the caller]"
  )

  t.throws(
    () => _getChars({ chars: 42 }, { name: "trim" }),
    /@asd14\/m\/trim: expected 'options.chars' to be 'String', got 'Number'/,
    "given [a number as chars] should [throw TypeError]"
  )

  t.end()
})
