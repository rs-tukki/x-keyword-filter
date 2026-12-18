export type ParsedQuery = {
  /** 本文に含まれているべきキーワード(正規化済み) */
  keywords: string[];
  /** OR や括弧など、この拡張が正しく扱えない構文を含む場合は false */
  supported: boolean;
};

/** 全角/半角・大文字/小文字の違いを吸収する */
export function normalize(s: string): string {
  return s.normalize("NFKC").toLowerCase();
}

/** 空白で区切る。ただし "..." で囲まれた部分は1語として扱う */
function tokenize(q: string): string[] {
  const tokens: string[] = [];
  let cur = "";
  let inQuote = false;
  for (const ch of q) {
    if (ch === '"') {
      inQuote = !inQuote;
      cur += ch;
    } else if (!inQuote && /\s/.test(ch)) {
      if (cur) tokens.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur) tokens.push(cur);
  return tokens;
}

// from:xxx / lang:ja / since:2024-01-01 / filter:links / min_faves:10 など。
// https://... はキーワード扱いにするため除外。
const OPTION_RE = /^[a-z_]+:(?!\/\/)/i;

/** 検索対象とするキーワードを抽出する処理の本体 */
export function parseQuery(q: string): ParsedQuery {
  const keywords: string[] = [];
  for (const token of tokenize(q)) {
    const outsideQuotes = token.replace(/"[^"]*"/g, "");
    // OR や()構文は未サポート
    if (token === "OR" || /[()]/.test(outsideQuotes)) {
      return { keywords: [], supported: false };
    }
    if (token.startsWith("-")) continue; // 除外指定(-word, -filter:replies など)
    if (OPTION_RE.test(token)) continue; // 検索オプション
    const kw = normalize(token.replace(/"/g, "")).trim();
    if (kw) keywords.push(kw);
  }
  return { keywords, supported: true };
}

/** キーワードの一致検索 */
export function matchesAll(text: string, keywords: string[]): boolean {
  const body = normalize(text);
  return keywords.every((k) => body.includes(k));
}