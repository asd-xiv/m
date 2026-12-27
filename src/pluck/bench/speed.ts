import { Bench } from "tinybench"

import { map } from "../../map/map.ts"
import { read } from "../../read/read.ts"
import { pluck } from "../pluck.ts"

const POSTS = Array.from({ length: 1000 }, (_, id) => ({
  id,
  title: `post ${id}`,
  author: { name: `user ${id}` },
}))

const bench = new Bench({ time: 500, warmupIterations: 50 })

// The lambda shows the cost of the own-key check, which `read` and `pluck` make
// and `post.title` does not
bench
  .add("key: lambda", () => map(post => post.title, POSTS))
  .add("key: map(read)", () => map(read("title"), POSTS))
  .add("key: pluck", () => pluck("title", POSTS))
  .add("path: lambda", () => map(post => post.author.name, POSTS))
  .add("path: map(read)", () => map(read(["author", "name"]), POSTS))
  .add("path: pluck", () => pluck(["author", "name"], POSTS))

await bench.run()

console.log(`Speed, 1,000 posts, Node ${process.version} on ${process.arch}`)
console.table(bench.table())
