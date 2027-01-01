import { describe, expect, it } from "vitest"

import { judgeParity, shard } from "@/scripts/skeleton-lib"

describe("judgeParity", () => {
  it("compares the first paint with the filled scene when loading does not resolve", () => {
    const result = judgeParity({ piece: "agent-queue", width: 390, L0: 300, L1: 300, F: 301.5 }, 2)
    expect(result).toMatchObject({ resolves: false, content: 301.5, delta: -1.5, ok: true })
  })

  it("compares with the resolved scene when loading settles by itself", () => {
    const result = judgeParity({ piece: "usage-meter", width: 390, L0: 324, L1: 292, F: 368 }, 2)
    expect(result).toMatchObject({ resolves: true, content: 292, delta: 32, ok: false })
  })

  it("uses the resolved scene when the config says loading settles by itself, even if the height held", () => {
    const result = judgeParity({ piece: "usage-meter", width: 390, L0: 324, L1: 324, F: 368 }, 2, true)
    expect(result).toMatchObject({ resolves: true, content: 324, delta: 0, ok: true })
  })

  it("fails a row that could not be measured", () => {
    expect(judgeParity({ piece: "x", width: 390, error: "timeout" }, 2).ok).toBe(false)
  })
})

describe("shard", () => {
  it("splits a list into stable, disjoint parts that cover it", () => {
    const items = ["a", "b", "c", "d", "e"]
    const parts = [shard(items, "1/2"), shard(items, "2/2")]
    expect(parts).toEqual([["a", "c", "e"], ["b", "d"]])
    expect(shard(items, undefined)).toEqual(items)
  })

  it("rejects a malformed or out-of-range shard", () => {
    expect(() => shard([1], "3/2")).toThrow()
    expect(() => shard([1], "half")).toThrow()
  })
})
