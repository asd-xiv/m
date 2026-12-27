import { describe, expect, test } from "tstyche"

import { pick } from "./pick.ts"
import type { PlainObject } from "../../types/object.ts"

import { filterWith } from "../filter/with/filter-with.ts"
import { map } from "../map/map.ts"
import { pipe } from "../pipe/pipe.ts"

type User = { id: number; name: string; password: string; nickname?: string }

describe("pick", () => {
  test("pick - uncurried", () => {
    const input = { name: "Alice", age: 30, role: "admin" }

    expect(pick(["name", "age"], input)).type.toBe<{
      name: string
      age: number
    }>()

    {
      const input = { name: "Alice", age: 30 }

      // eslint-disable-next-line @typescript-eslint/no-empty-object-type -- Pick with never[] correctly produces {}
      expect(pick([], input)).type.toBe<{}>()
    }
  })

  test("pick - readonly keys", () => {
    const keys = ["name", "age"] as const
    const input = { name: "Alice", age: 30, role: "admin" }

    expect(pick(keys, input)).type.toBe<{ name: string; age: number }>()
    expect(pick(keys)(input)).type.toBe<{ name: string; age: number }>()
  })

  test("pick - curried", () => {
    const input = { name: "Alice", age: 30, role: "admin" }

    expect(pick(["name", "age"])(input)).type.toBe<{
      name: string
      age: number
    }>()

    // The input of `map` gives the step its type
    const users: User[] = []

    expect(map(pick(["id", "name"]), users)).type.toBe<
      { id: number; name: string }[]
    >()
  })

  test("pick - in a pipe with a declared type", () => {
    type FindPublicUsers = (users: User[]) => { id: number; name: string }[]

    const findPublicUsers: FindPublicUsers = pipe(
      filterWith({ id: 1 }),
      map(pick(["id", "name"]))
    )

    findPublicUsers([])

    type ToLabel = (user: User) => string

    const formatLabel = (user: { id: number; name: string }): string =>
      `${user.id} ${user.name}`

    // The first step of the pipe. The second one checks the type `pick` returns
    const toLabel: ToLabel = pipe(pick(["id", "name"]), formatLabel)

    toLabel({ id: 1, name: "Alice", password: "secret" })

    // `pick` returns no name
    // @ts-expect-error ... 'name' is missing in type '{ id: number; }' ...
    const findIds: FindPublicUsers = pipe(
      filterWith({ id: 1 }),
      map(pick(["id"]))
    )

    findIds([])
  })

  test("pick - optional key", () => {
    const user: User = { id: 1, name: "Alice", password: "secret" }

    expect(pick(["id", "nickname"], user)).type.toBe<{
      id: number
      nickname?: string
    }>()

    expect(pick(["id", "nickname"])(user)).type.toBe<{
      id: number
      nickname?: string
    }>()
  })

  test("pick - keys that are not literals", () => {
    const user: User = { id: 1, name: "Alice", password: "secret" }

    // Any field can be missing from the result, and any string can read it
    type LooseUser = {
      [key: string]: unknown
      id?: number
      name?: string
      password?: string
      nickname?: string
    }

    {
      const keys: string[] = ["id"]

      expect(pick(keys, user)).type.toBe<LooseUser>()
      expect(pick(keys)(user)).type.toBe<LooseUser>()

      // The same keys read the result
      expect(keys.map(key => pick(keys, user)[key])).type.toBe<unknown[]>()
      expect(keys.map(key => pick(keys)(user)[key])).type.toBe<unknown[]>()
    }

    {
      const key: string = "id"

      expect(pick([key], user)).type.toBe<LooseUser>()
      expect(pick([key])(user)).type.toBe<LooseUser>()

      // The other item is always "id"
      expect(pick(["id", key], user).id).type.toBe<number>()
      expect(pick(["id", key])(user).id).type.toBe<number>()
      expect(pick(["id", key], user).name).type.toBe<string | undefined>()
      expect(pick(["id", key])(user).name).type.toBe<string | undefined>()
    }

    // An `any` item can be any string too, so "name" can be missing
    {
      const text = '"id"'

      expect(pick(["id", JSON.parse(text)], user)).type.not.toBeAssignableTo<{
        name: string
      }>()
      expect(pick(["id", JSON.parse(text)])(user)).type.not.toBeAssignableTo<{
        name: string
      }>()
      expect(pick(["id", JSON.parse(text)], user).id).type.toBe<number>()
    }
  })

  test("pick - key that can be missing from the keys", () => {
    const user: User = { id: 1, name: "Alice", password: "secret" }

    // An array can have any of its keys, or none
    {
      const keys: ("id" | "name")[] = ["id"]

      expect(pick(keys, user)).type.toBe<{ id?: number; name?: string }>()
      expect(pick(keys)(user)).type.toBe<{ id?: number; name?: string }>()

      const adminKeys: "password"[] = []

      expect(pick(adminKeys, user)).type.toBe<{ password?: string }>()
      expect(pick(adminKeys)(user)).type.toBe<{ password?: string }>()

      // A spread makes every field optional, "id" too
      expect(pick(["id", ...adminKeys], user)).type.toBe<{
        id?: number
        password?: string
      }>()
      expect(pick(["id", ...adminKeys])(user)).type.toBe<{
        id?: number
        password?: string
      }>()
    }

    // The first item is always "id". The second one can be either key
    {
      const pickWithId = (key: "name" | "password") => {
        expect(pick(["id", key], user)).type.toBe<{
          id: number
          name?: string
          password?: string
        }>()
        expect(pick(["id", key])(user)).type.toBe<{
          id: number
          name?: string
          password?: string
        }>()
      }

      pickWithId("name")
    }

    // Both lists have "id". One of them lacks "password"
    {
      const pickFor = (isAdmin: boolean) => {
        const keys = isAdmin ? (["id", "password"] as const) : (["id"] as const)

        expect(pick(keys, user)).type.toBe<{ id: number; password?: string }>()
        expect(pick(keys)(user)).type.toBe<{ id: number; password?: string }>()
      }

      pickFor(true)
    }
  })

  test("pick - key of a Record", () => {
    const usersById: Record<string, User> = {}
    const usersByNumber: Record<number, User> = {}

    expect(pick(["8"], usersById)).type.toBe<{ "8"?: User }>()
    expect(pick(["8"])(usersById)).type.toBe<{ "8"?: User }>()

    expect(pick(["8"], usersByNumber)).type.toBe<{ "8"?: User }>()
    expect(pick(["8"])(usersByNumber)).type.toBe<{ "8"?: User }>()

    // Only the declared key is always there
    {
      const user: { id: number; [key: string]: unknown } = { id: 1 }

      expect(pick(["id", "name"], user)).type.toBe<{
        id: number
        name?: unknown
      }>()
      expect(pick(["id", "name"])(user)).type.toBe<{
        id: number
        name?: unknown
      }>()
    }
  })

  test("pick - number key", () => {
    // The keys are strings, as `Object.keys` returns them
    expect(pick(["1"], { 1: "a", b: true })).type.toBe<{ 1: string }>()
    expect(pick(["1"])({ 1: "a", b: true })).type.toBe<{ 1: string }>()

    // @ts-expect-error Type 'number' is not assignable to type 'string'.
    pick([1], { 1: "a" })

    // @ts-expect-error Type 'number' is not assignable to type 'string'.
    pick([1])({ 1: "a" })
  })

  test("pick - inside a generic function", () => {
    const user: User = { id: 1, name: "Alice", password: "secret" }

    // The constraint of T declares the key
    {
      const pickId = <T extends { id: number }>(input: T) => {
        expect(pick(["id"], input)).type.toBeAssignableTo<{ id: number }>()
        expect(pick(["id"])(input)).type.toBeAssignableTo<{ id: number }>()

        return [pick(["id"], input), pick(["id"])(input)] as const
      }

      expect(pickId(user)).type.toBe<
        readonly [{ id: number }, { id: number }]
      >()
    }

    // A list of K can lack a key of K
    {
      const pickSome = <T extends PlainObject, K extends keyof T & string>(
        keys: readonly K[],
        input: T
      ): Partial<Pick<T, K>> => pick(keys, input)

      expect(pickSome(["id"], user).id).type.toBe<number | undefined>()

      const pickAll = <T extends PlainObject, K extends keyof T & string>(
        keys: readonly K[],
        input: T
      ): Pick<T, K> =>
        // @ts-expect-error Type 'PickResult<T, readonly K[]>' is not assignable to ... 'Pick<T, K>'.
        pick(keys, input)

      pickAll(["id"], user)
    }
  })

  test("pick - type arguments", () => {
    const user: User = { id: 1, name: "Alice", password: "secret" }

    // The second one is the list of keys
    expect(pick<User, ["id"]>(["id"], user)).type.toBe<{ id: number }>()

    // The keys match the list, so no field is missing from the type
    // @ts-expect-error ... '["id", "password"]' is not assignable to parameter of type '["id"] ...
    pick<User, ["id"]>(["id", "password"], user)

    // @ts-expect-error Type 'string' does not satisfy the constraint 'readonly string[]'.
    pick<User, "id">(["id"], user)

    // The step takes the type of its input, so `pick(keys)` does not
    // @ts-expect-error Expected 2 arguments, but got 1.
    pick<User, ["id"]>(["id"])
  })

  test("pick - invalid input", () => {
    // @ts-expect-error Argument of type 'string' is not assignable to parameter of type 'readonly string[]'.
    pick("name", { name: "Alice" })

    // @ts-expect-error Argument of type 'number' is not assignable to parameter of type 'readonly string[]'.
    pick(42, { name: "Alice" })

    // The input is an object, even when a string has the key
    // @ts-expect-error ... is not assignable to type 'PlainObject'.
    pick(["length"])("Alice")
  })

  test("pick - mistyped key", () => {
    const user: User = { id: 1, name: "Alice", password: "secret" }
    const users: User[] = [user]

    // @ts-expect-error Type '"nam"' is not assignable to type 'keyof User'. Did you mean '"name"'?
    pick(["id", "nam"], user)

    // @ts-expect-error ... 'nam' is missing in type 'User' ...
    pick(["id", "nam"])(user)

    // @ts-expect-error ... 'nam' is missing in type 'User' ...
    map(pick(["id", "nam"]), users)
  })
})
