import test from "tape"

import { flatten } from "../flatten.js"

test("flatten - invalid", t => {
  // A request body can hold both "user.role" and { user: { role } }. Both
  // flatten to "user.role", so one role would be lost without an error
  t.throws(
    () => flatten({ "user": { role: "user" }, "user.role": "admin" }),
    /@asd14\/m\/flatten: expected 'user.role' to be 'Unique', got 'Duplicate'/,
    "given [a key that contains the separator, next to the same nested path] should [throw TypeError]"
  )

  t.throws(
    () => flatten({ "user.role": "admin", "user": { role: "user" } }),
    /expected 'user.role' to be 'Unique', got 'Duplicate'/,
    "given [the same collision in the other order] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'null' is not assignable to ... type 'string | number | readonly unknown[] | PlainObject'
    () => flatten(null),
    /expected 'input' to be 'Array' or 'Object', got 'Null'/,
    "given [null] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'Date' is not assignable to ... type 'string | number | readonly unknown[] | PlainObject'
    () => flatten(new Date(0)),
    /expected 'input' to be 'Array' or 'Object', got 'Date'/,
    "given [a Date] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'number' is not assignable to ... type 'readonly unknown[]'
    () => flatten(1, 42),
    /expected 'input' to be 'Array', got 'Number'/,
    "given [a level and a number] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type '(number | number[])[]' is not assignable to ... type 'PlainObject'
    () => flatten("level", [1, [2]]),
    /expected 'input' to be 'Object', got 'Array'/,
    "given [a separator and an array] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... 'a' does not exist in type 'readonly unknown[]'
    () => flatten(1)({ a: { b: 1 } }),
    /expected 'input' to be 'Array', got 'Object'/,
    "given [a level step and an object] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type 'number[][]' is not assignable to ... type 'PlainObject'
    () => flatten("/")([[1]]),
    /expected 'input' to be 'Object', got 'Array'/,
    "given [a separator step and an array] should [throw TypeError]"
  )

  // The options object of 10.x names the option it replaces
  t.throws(
    // @ts-expect-error ... type '{ level: number; }' is not assignable to ... type 'string | number'
    () => flatten({ level: 1 }, [1, [2]]),
    /expected 'level' to be 'Number', got 'Object'/,
    "given [an options object and an array] should [throw TypeError]"
  )

  t.throws(
    // @ts-expect-error ... type '{ level: number; }' is not assignable to ... type 'string | number'
    () => flatten({ level: 1 }, 42),
    /expected 'input' to be 'Array' or 'Object', got 'Number'/,
    "given [an options object and a number] should [throw TypeError, naming the input]"
  )

  t.throws(
    // @ts-expect-error ... type '{ separator: string; }' is not assignable to ... type 'string | number'
    () => flatten({ separator: "/" }, { a: { b: 1 } }),
    /expected 'separator' to be 'String', got 'Object'/,
    "given [an options object and an object] should [throw TypeError]"
  )

  t.end()
})
