export type EmojiPickerFixture = {
  status: "ready" | "loading" | "error" | "empty"
  recents: string[]
  query: string
  category: "recents" | "smileys" | "people" | "nature" | "food" | "travel" | "activities" | "objects" | "symbols" | "flags"
  locale: "es-MX" | "en"
  skinTone: 0 | 1 | 2 | 3 | 4 | 5
}

/** Catalog ready, a few recents from Taller Ladrillo. */
export const filled: EmojiPickerFixture = {
  status: "ready",
  recents: ["🎉", "👍", "🔥"],
  query: "",
  category: "smileys",
  locale: "es-MX",
  skinTone: 0,
}

/** Host asked for the empty catalog. */
export const empty: EmojiPickerFixture = {
  ...filled,
  status: "empty",
  recents: [],
}

/** Catalog request still in flight. */
export const loading: EmojiPickerFixture = {
  ...filled,
  status: "loading",
}

/** Catalog request failed. Retry restores filled. */
export const error: EmojiPickerFixture = {
  ...filled,
  status: "error",
}

/** Search that matches nothing in es-MX or EN. */
export const searchMiss: EmojiPickerFixture = {
  ...filled,
  query: "zzzz-sin-resultado",
}

/** Recents category with an empty list. */
export const recentsEmpty: EmojiPickerFixture = {
  ...filled,
  recents: [],
  category: "recents",
}

export const reactionSeed = ["👍", "❤️", "😂", "🎉", "🙏"] as const
