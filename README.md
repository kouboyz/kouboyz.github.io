# kouboyz.github.io

松尾 宏介(Matsuo Kosuke)のプロフィールサイトです。

https://kouboyz.github.io/

## 技術スタック

- HTML / JavaScript
- [Tailwind CSS v4](https://tailwindcss.com/)
- Zen Kaku Gothic New（Google Fonts）
- GitHub Actions（自動デプロイ）

## ファイル構成

```
.
├── index.html
├── input.css          # Tailwind エントリーポイント
├── assets/
│   ├── output.css     # npm run build で生成
│   ├── portfolio.js   # JSON の読み込みと表示、ギャラリーの操作
│   ├── products/      # プロダクトのサムネイル
│   ├── qr.svg         # プロフィールサイトの QR コード
│   ├── profile.png    # プロフィール画像
│   ├── badge-pmp.png  # PMP バッジ画像
│   ├── badge-cal1.png # CAL-I バッジ画像
│   ├── badge-github-foundations.svg  # GitHub Foundations バッジ画像
│   └── favicon.svg    # ファビコン
├── data/
│   ├── profile.json   # 氏名・会社・bio・リンク
│   ├── products.json  # プロダクト
│   ├── talks.json     # 登壇情報
│   ├── articles.json  # 公開記事
│   └── badges.json    # 認定バッジ
└── .github/
    └── workflows/
        ├── ci.yml       # PR のビルドと構文チェック
        └── publish.yml  # GitHub Pages デプロイ
```

## コンテンツの更新

`data/` 以下の JSON ファイルでコンテンツを管理します。

### products.json

`assets/products/` に横長のサムネイル（推奨比率 2:1、WebP）を置き、配列の表示したい位置に項目を追加します。説明は 1 行に収まる長さが目安です。画面に収まらない場合のみ左右のボタンが表示されます。

```json
{
  "name": "GH-900 Study",
  "description": "GitHub認定試験の問題集",
  "url": "https://kouboyz.github.io/gh900-study/",
  "imageUrl": "assets/products/gh900-study.webp"
}
```

サムネイルには [GH-600 Study](https://kouboyz.github.io/gh600-study/) のアイコンと学習画面、[GH-900 Study](https://kouboyz.github.io/gh900-study/) と [Copilot Context Analyzer](https://github.com/kouboyz/copilot-analyzer) の画面、[いとまる社会部](https://kouboyz.dev/itomaru/social/) と [そなえて！](https://github.com/kouboyz/sonaete) のイラストを使用しています。

### talks.json

配列の先頭 4 件を表示し、5 件目以降は「ほかの登壇」にまとめます。

```json
{
  "title": "登壇タイトル",
  "event": "イベント名",
  "date": "YYYY-MM-DD",
  "url": "イベントページURL",
  "slidesUrl": "スライドURL（任意）",
  "videoUrl": "動画URL（任意）"
}
```

### articles.json

登壇レポートは `talkUrl` に `talks.json` の該当する `url` を指定すると、登壇の横に表示されます。`talkUrl` がない記事や対応する登壇がない記事は Articles に表示されます。

```json
{
  "title": "記事タイトル",
  "platform": "Zenn",
  "date": "YYYY-MM-DD",
  "url": "記事URL"
}
```

### badges.json

認定バッジは画像のみを横並びで表示します。`name` は画像の代替テキストとして使用します。
GitHub Foundations の画像は [Microsoft Learn](https://learn.microsoft.com/en-us/media/learn/certification/badges/github-foundations.svg?branch=main) から取得しています。

```json
{
  "name": "バッジ名",
  "issuer": "発行元",
  "badgeUrl": "バッジページURL",
  "imageUrl": "assets/badge-xxx.png"
}
```

## ローカル開発

```bash
npm ci
npm run build   # CSS を生成
npm run watch   # ファイル変更を監視して自動ビルド
```

ローカルサーバーはお好みのツールで起動してください。

```bash
python3 -m http.server 8080
```

HTML、JavaScript、CSS の変更後は `npm run build` を実行します。ビルド時に `index.html` 内の CSS と JavaScript の URL にファイルの内容に応じた `?v=...` が付きます。更新後も古いファイルが使われるのを防ぐため、`assets/output.css` と `index.html` の変更を一緒にコミットしてください。

## デプロイ

`main` ブランチに push すると GitHub Actions が自動でビルド・デプロイします。

GitHub リポジトリの **Settings → Pages → Source** を **GitHub Actions** に設定してください。
