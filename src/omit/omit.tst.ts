import { describe, expect, test } from "tstyche"

import { omit } from "./omit.ts"
import type { PlainObject } from "../../types/object.ts"

import { filterWith } from "../filter/with/filter-with.ts"
import { map } from "../map/map.ts"
import { pipe } from "../pipe/pipe.ts"

type User = { id: number; name: string; password: string; token?: string }

// eslint-disable-next-line no-restricted-syntax -- an app, or a library it uses, can have an enum
declare enum Field {
  Name = "name",
  Password = "password",
}

const user: User = { id: 1, name: "Ada", password: "x1" }
const USERS: User[] = [user]

describe("omit", () => {
  test("omit - uncurried", () => {
    expect(omit(["password", "token"], user)).type.toBe<{
      id: number
      name: string
    }>()

    // An optional field stays optional
    expect(omit(["id", "password"], user)).type.toBe<{
      name: string
      token?: string
    }>()

    expect(omit([], user)).type.toBe<User>()

    // What `JSON.parse` returns has no type to check
    expect(omit(["password"], JSON.parse("{}"))).type.toBeAssignableTo<
      Record<string, unknown>
    >()
  })

  test("omit - curried", () => {
    expect(omit(["password", "token"])(user)).type.toBe<{
      id: number
      name: string
    }>()

    // The input of `map` gives the step its type
    expect(map(omit(["password", "token"]), USERS)).type.toBe<
      { id: number; name: string }[]
    >()
  })

  test("omit - in a pipe with a declared type", () => {
    type FindPublicUsers = (users: User[]) => { id: number; name: string }[]

    const findPublicUsers: FindPublicUsers = pipe(
      filterWith({ id: 1 }),
      map(omit(["password", "token"]))
    )

    findPublicUsers(USERS)

    // `omit` returns no name
    // @ts-expect-error ... 'name' is missing in type '{ id: number; ...
    const findIds: FindPublicUsers = pipe(
      filterWith({ id: 1 }),
      map(omit(["name", "password"]))
    )

    findIds(USERS)
  })

  test("omit - readonly keys", () => {
    const keys = ["password", "token"] as const

    expect(omit(keys, user)).type.toBe<{ id: number; name: string }>()
    expect(omit(keys)(user)).type.toBe<{ id: number; name: string }>()
  })

  // The result can still have a field when the list can lack its key. The type
  // shows that field, eg. `password`, as optional
  test("omit - key that can be missing from the keys", () => {
    // Each key can be missing, as in an empty array
    {
      const keys: ("name" | "password")[] = ["name"]

      expect(omit(keys, user)).type.toBe<{
        id: number
        name?: string
        password?: string
        token?: string
      }>()
      expect(omit(keys)(user)).type.toBe<{
        id: number
        name?: string
        password?: string
        token?: string
      }>()

      // A spread makes the keys next to it optional too, though "id" is there
      expect(omit(["id", ...keys], user).id).type.toBe<number | undefined>()
    }

    // The first item is always "id". The second one can be either key
    {
      const omitWithId = (key: "name" | "password") => {
        expect(omit(["id", key], user)).type.toBe<{
          name?: string
          password?: string
          token?: string
        }>()
        expect(omit(["id", key])(user)).type.toBe<{
          name?: string
          password?: string
          token?: string
        }>()
      }

      omitWithId("name")
    }

    // Both lists have "id". One of them lacks "password"
    {
      const omitFor = (isAdmin: boolean) => {
        const keys = isAdmin ? (["id"] as const) : (["id", "password"] as const)

        expect(omit(keys, user)).type.toBe<{
          name: string
          password?: string
          token?: string
        }>()
        expect(omit(keys)(user)).type.toBe<{
          name: string
          password?: string
          token?: string
        }>()
      }

      omitFor(true)
    }
  })

  test("omit - keys that are not literals", () => {
    // Any key can be in the list, so any field can be missing from the result
    {
      const keys: string[] = ["id"]

      expect(omit(keys, user)).type.toBe<Partial<User>>()
      expect(omit(keys)(user)).type.toBe<Partial<User>>()
    }

    // A brand does not say which key it is
    {
      type Column = string & { __brand: "Column" }

      const columns = ["id"] as Column[]

      expect(omit(columns)(user)).type.toBe<Partial<User>>()

      // @ts-expect-error Type 'Column' is not assignable to type 'keyof User'.
      omit(columns, user)
    }

    // The other item is always "id"
    {
      const key: string = "name"

      expect(omit(["id", key], user)).type.toBe<Partial<Omit<User, "id">>>()
      expect(omit(["id", key])(user)).type.toBe<Partial<Omit<User, "id">>>()
    }

    // An `any` item can be any string too
    {
      const text = '"name"'

      expect(omit(["id", JSON.parse(text)], user)).type.toBe<
        Partial<Omit<User, "id">>
      >()
      expect(omit(["id", JSON.parse(text)])(user)).type.toBe<
        Partial<Omit<User, "id">>
      >()
    }
  })

  test("omit - keys from an enum", () => {
    expect(omit([Field.Password], user)).type.toBe<{
      id: number
      name: string
      token?: string
    }>()
    expect(omit([Field.Password])(user)).type.toBe<{
      id: number
      name: string
      token?: string
    }>()

    // The list can lack each key
    {
      const fields: Field[] = [Field.Name]

      expect(omit(fields, user)).type.toBe<{
        id: number
        name?: string
        password?: string
        token?: string
      }>()
      expect(omit(fields)(user)).type.toBe<{
        id: number
        name?: string
        password?: string
        token?: string
      }>()
    }

    // With a brand too
    {
      const secrets = [Field.Password] as (Field.Password & {
        __brand: "Secret"
      })[]

      expect(omit(secrets, user)).type.toBe<{
        id: number
        name: string
        password?: string
        token?: string
      }>()
      expect(omit(secrets)(user)).type.toBe<{
        id: number
        name: string
        password?: string
        token?: string
      }>()
    }
  })

  test("omit - key of a Record", () => {
    const usersById: Record<string, User> = {}
    const usersByNumber: Record<number, User> = {}

    expect(omit(["7"], usersById)).type.toBe<Record<string, User>>()
    expect(omit(["7"])(usersById)).type.toBe<Record<string, User>>()

    expect(omit(["7"], usersByNumber)).type.toBe<Record<number, User>>()
    expect(omit(["7"])(usersByNumber)).type.toBe<Record<number, User>>()

    // TypeScript's `Omit<T, "id">` loses the type of `name` here
    {
      const todo: { id: number; name: string; [key: string]: unknown } = {
        id: 1,
        name: "Buy milk",
      }

      expect(omit(["id"], todo)).type.toBe<{
        name: string
        [key: string]: unknown
      }>()
      expect(omit(["id"])(todo)).type.toBe<{
        name: string
        [key: string]: unknown
      }>()
    }
  })

  test("omit - number key", () => {
    // The keys are strings, as `Object.keys` returns them
    expect(omit(["1"], { 1: "a", b: true })).type.toBe<{ b: boolean }>()
    expect(omit(["1"])({ 1: "a", b: true })).type.toBe<{ b: boolean }>()

    // @ts-expect-error Type 'number' is not assignable to type 'string'.
    omit([1], { 1: "a" })

    // @ts-expect-error Type 'number' is not assignable to type 'string'.
    omit([1])({ 1: "a" })
  })

  test("omit - union of objects", () => {
    type Account =
      | { kind: "admin"; id: number; password: string }
      | { kind: "guest"; id: number }

    const findAccount = (): Account => ({ kind: "guest", id: 1 })

    // Each member keeps its own fields
    expect(omit(["id"], findAccount())).type.toBe<
      { kind: "admin"; password: string } | { kind: "guest" }
    >()
    expect(omit(["id"])(findAccount())).type.toBe<
      { kind: "admin"; password: string } | { kind: "guest" }
    >()

    // Only one member has the key
    // @ts-expect-error Type '"password"' is not assignable to type '"id" | "kind"'.
    omit(["password"], findAccount())
  })

  test("omit - inside a generic function", () => {
    // The constraint of T declares the key that stays
    {
      const omitPassword = <T extends { id: number; password: string }>(
        input: T
      ) => {
        expect(omit(["password"], input)).type.toBeAssignableTo<{
          id: number
        }>()
        expect(omit(["password"])(input)).type.toBeAssignableTo<{
          id: number
        }>()

        return omit(["password"], input)
      }

      expect(omitPassword(user)).type.toBe<{
        id: number
        name: string
        token?: string
      }>()
    }

    // A list of K can lack a key of K, so its field can stay
    {
      const omitSome = <T extends PlainObject, K extends keyof T & string>(
        keys: readonly K[],
        input: T
      ) => omit(keys, input)

      expect(omitSome(["password"], user).password).type.toBe<
        string | undefined
      >()
    }
  })

  test("omit - type arguments", () => {
    // The second one is the list of keys
    expect(omit<User, ["password"]>(["password"], user)).type.toBe<{
      id: number
      name: string
      token?: string
    }>()

    // The keys match the list, so the type hides no field of the result
    // @ts-expect-error ... '["name"]' is not assignable to parameter of type '["name", "password"] ...
    omit<User, ["name", "password"]>(["name"], user)
  })

  test("omit - invalid input", () => {
    // @ts-expect-error Argument of type 'string' is not assignable to parameter of type 'readonly string[]'.
    omit("password", user)

    // @ts-expect-error Argument of type 'string' is not assignable to parameter of type 'readonly string[]'.
    omit("password")

    // The input is an object, even when a string has the key
    // @ts-expect-error ... is not assignable to type 'PlainObject'.
    omit(["length"])("Ada")
  })

  test("omit - mistyped key", () => {
    // @ts-expect-error Type '"pasword"' is not assignable to type 'keyof User'. Did you mean '"password"'?
    omit(["pasword"], user)

    // @ts-expect-error ... 'pasword' is missing in type 'User' ...
    omit(["pasword"])(user)

    // @ts-expect-error ... 'pasword' is missing in type 'User' ...
    map(omit(["pasword"]), USERS)
  })
})
