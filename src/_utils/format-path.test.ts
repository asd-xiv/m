import test from "tape"

import { _formatPath } from "./format-path.js"

test("_formatPath - valid", t => {
  t.equal(
    _formatPath(["todos", 0, "title"], "input"),
    "input.todos[0].title",
    "given [keys and an index] should [join the keys with dots and bracket the index]"
  )

  t.equal(
    _formatPath([], "$"),
    "$",
    "given [an empty path] should [return the root]"
  )

  t.equal(
    _formatPath(["$id", "_meta"], "$"),
    "$.$id._meta",
    "given [keys that start with $ or _] should [join them with dots]"
  )

  t.end()
})

test("_formatPath - edge", t => {
  t.equal(
    _formatPath(["a.b"], "$"),
    '$["a.b"]',
    "given [a key with a dot] should [quote it, so it reads apart from two keys]"
  )

  t.equal(
    _formatPath(["0"], "$"),
    '$["0"]',
    "given [a key that is a digit] should [quote it, so it reads apart from an index]"
  )

  t.equal(
    _formatPath(['say "hi"', ""], "$"),
    String.raw`$["say \"hi\""][""]`,
    "given [a key with quotes and an empty key] should [escape and quote each]"
  )

  t.end()
})
