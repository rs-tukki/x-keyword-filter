# X Search Keyword Filter

X の検索結果(`/search?q=...`)で、本文に検索キーワードをすべて含まないツイートを非表示にする Chrome 拡張です。

## インストール
1. `chrome://extensions` を開き、右上の「デベロッパーモード」をオン
2. 「パッケージ化されていない拡張機能を読み込む」で `dist` フォルダを選択

## 開発
    npm install
    npm run build      # dist/ を生成
    npm run typecheck
    npm test           # 検索クエリ解析のテスト

## 仕様
- `x.com/search` / `twitter.com/search` でのみ動作(他のページでは何もしない)
- スペース区切りの複数キーワードは AND(全てを本文に含むツイートのみ表示)
- `"フレーズ 検索"` は1語として扱う
- 検索オプション(`from:` `lang:` `since:` `until:` `filter:` `min_faves:` など)と除外指定(`-語`)はキーワードに含めない
- 大文字小文字・全角半角の違いは区別しない
- `OR` や括弧 `( )` を含む検索では、誤って隠さないようフィルタを無効化
- 本文は `data-testid="tweetText"` の内容で判定(画像のみのツイートは非表示、引用元のテキストは本文に含めない)

## ライセンス
MIT License(詳細は [LICENSE](./LICENSE) を参照)
