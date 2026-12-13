// Token + fuzzy matching for the Ctrl+K command palette.
//
// Every query token must match somewhere (AND semantics, so "compress pdf
// 1mb" narrows instead of flooding). A token matches a word exactly, as a
// prefix, as a substring, or as a fuzzy subsequence ("psprt" → "passport").
// The first text passed is the title and scores higher than keywords, so
// title hits rank above keyword-only hits. Returns 0 (no match) to 1.

const normalize = (s: string): string =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // strip diacritics: "espana" finds "España"
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const wordsOf = (s: string): string[] => normalize(s).split(" ").filter(Boolean);

/** True when every char of `needle` appears in order inside `word`. */
const isSubsequence = (needle: string, word: string): boolean => {
  let i = 0;
  for (const ch of word) {
    if (ch === needle[i]) i += 1;
    if (i === needle.length) return true;
  }
  return i === needle.length;
};

const tokenScore = (token: string, words: string[]): number => {
  let best = 0;
  for (const word of words) {
    if (word === token) return 1;
    if (word.startsWith(token)) best = Math.max(best, 0.9);
    else if (word.includes(token)) best = Math.max(best, 0.75);
    // Fuzzy only for tokens long enough that a subsequence is meaningful,
    // and only against words not much longer than the token.
    else if (token.length >= 3 && word.length <= token.length + 4 && isSubsequence(token, word)) {
      best = Math.max(best, 0.5);
    }
  }
  return best;
};

/**
 * Score `query` against `texts` (title first, then keywords/aliases).
 * Empty query scores 1 so the full list shows.
 */
export const scoreSearch = (query: string, texts: string[]): number => {
  const tokens = wordsOf(query);
  if (tokens.length === 0) return 1;
  const titleWords = wordsOf(texts[0] ?? "");
  const otherWords = texts.slice(1).flatMap(wordsOf);
  let total = 0;
  for (const token of tokens) {
    const inTitle = tokenScore(token, titleWords);
    const score = inTitle > 0 ? 0.6 + 0.4 * inTitle : 0.6 * tokenScore(token, otherWords);
    if (score === 0) return 0; // AND: one unmatched token kills the result
    total += score;
  }
  return total / tokens.length;
};
