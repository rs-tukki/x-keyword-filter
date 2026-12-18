import { matchesAll, parseQuery } from "./query";

const HIDDEN_ATTR = "data-kwf-hidden";

let lastHref = "";
let keywords: string[] = [];
let scheduled = false;

function injectStyle(): void {
  if (document.getElementById("kwf-style")) return;
  const style = document.createElement("style");
  style.id = "kwf-style";
  style.textContent = `[${HIDDEN_ATTR}] { display: none !important; }`;
  document.documentElement.appendChild(style);
}

/** 現在のURLが検索結果ページなら、本文に必要なキーワード一覧を返す。無効なら空配列 */
function resolveKeywords(): string[] {
  if (location.pathname !== "/search") return [];
  const q = new URLSearchParams(location.search).get("q");
  if (!q) return [];
  const parsed = parseQuery(q);
  return parsed.supported ? parsed.keywords : [];
}

/** ツイート本文を返す。引用ツイート内のテキストは本文に含めない */
function getTweetBody(article: Element): string {
  const candidates = Array.from(
    article.querySelectorAll<HTMLElement>('[data-testid="tweetText"]')
  );
  const own = candidates.find((el) => {
    const link = el.closest('[role="link"]');
    return !link || !article.contains(link);
  });
  return own?.textContent ?? "";
}

function restoreAll(): void {
  document
    .querySelectorAll(`[${HIDDEN_ATTR}]`)
    .forEach((el) => el.removeAttribute(HIDDEN_ATTR));
}

function update(): void {
  scheduled = false;

  if (location.href !== lastHref) {
    lastHref = location.href;
    keywords = resolveKeywords();
    restoreAll();
  }
  if (keywords.length === 0) return;

  document
    .querySelectorAll<HTMLElement>('article[data-testid="tweet"]')
    .forEach((article) => {
      const cell =
        article.closest<HTMLElement>('[data-testid="cellInnerDiv"]') ?? article;
      if (matchesAll(getTweetBody(article), keywords)) {
        cell.removeAttribute(HIDDEN_ATTR);
      } else {
        cell.setAttribute(HIDDEN_ATTR, "");
      }
    });
}

function schedule(): void {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(update);
}

injectStyle();
new MutationObserver(schedule).observe(document.body, {
  childList: true,
  subtree: true,
});
schedule();
