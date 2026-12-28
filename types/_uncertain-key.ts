// The keys of K that a list of type P can lack:
// - every key, when P is an array type, eg. `("id" | "name")[]`, because the
//   array can be empty
// - "name" in `["id", "name" | "password"]`, where the item can be "password"
// - "name" in `["id", string]` and `["id", any]`, where the item can be any
//   string
// - "name" in `["id", "name"] | ["id"]`
export type UncertainKey<P extends readonly string[], K> = P extends unknown
  ? K extends unknown
    ? number extends P["length"]
      ? K
      : true extends {
            [I in keyof P]: [Exclude<P[I], K>] extends [never] ? true : false
          }[number]
        ? never
        : K
    : never
  : never
