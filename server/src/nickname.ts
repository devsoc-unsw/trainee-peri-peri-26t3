import { randomInt } from "node:crypto";

import { englishDataset, englishRecommendedTransformers, RegExpMatcher } from "obscenity";

const NICKNAME = /^[A-Za-z0-9_-]{1,16}$/;

// Real names and words that the filter would otherwise reject.
const ALLOWED = ["harshit", "ashit", "cumming", "shiitake", "rapeti"];

const dataset = englishDataset.build();
const profanity = new RegExpMatcher({
  ...dataset,
  whitelistedTerms: [...(dataset.whitelistedTerms ?? []), ...ALLOWED],
  ...englishRecommendedTransformers,
});

type NicknameResult =
  | { ok: true; nickname: string }
  | { ok: false; code: "nickname_invalid" | "nickname_profanity"; message: string };

// Missing or blank gets a generated "player-1234" name.
export function parseNickname(input: unknown): NicknameResult {
  const nickname = typeof input === "string" ? input.trim() : input;
  if (nickname === undefined || nickname === null || nickname === "") {
    return { ok: true, nickname: `player-${randomInt(1000, 10_000)}` };
  }
  if (typeof nickname !== "string" || !NICKNAME.test(nickname)) {
    return {
      ok: false,
      code: "nickname_invalid",
      message: "Use up to 16 letters, numbers, _ or -",
    };
  }
  if (profanity.hasMatch(nickname)) {
    return { ok: false, code: "nickname_profanity", message: "Please pick a different nickname" };
  }
  return { ok: true, nickname };
}
