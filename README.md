# ミラクル集計（Netlify版）

SBの結果（負け／ミラクル／ミラクル無しで勝ち）を、その前のSB連敗数とミラクルアップ（なし／少しアップ／アップ／超アップ）と一緒に記録し、
ミラクル発生率と、連敗数ごとの発生率の変化を集計します。記録は Netlify Blobs（ストア名 `miracle-shukei`）に保存されます。

## 公開の手順
1. GitHub で新しいリポジトリを作る（誘導集計の「yudou」とは別）
2. このフォルダの**中身**（`public/`, `netlify/`, `netlify.toml`, `package.json`, `package-lock.json`, `README.md`, `.gitignore`）を
   「uploading an existing file」からドラッグ&ドロップでアップロード → Commit changes
3. Netlify で Add new project → Import an existing project → GitHub → 2のリポジトリを選んで Deploy
4. 「Make public」で公開（または Project configuration > General > Visitor access > Project visibility）
5. （任意）Environment variables に `PASSCODE`（合言葉）を追加して再デプロイ

## 使い方
- SBの結果ボタンを押すと、そのときの連敗数とミラクルアップ（なし／少しアップ／アップ／超アップ）が一緒に記録されます
- 負けると連敗数が＋1、ミラクルか勝ちで0に戻ります（試合が終わったら「0に戻す」）
- 連敗数とミラクルアップ（なし／少しアップ／アップ／超アップ）はそのスマホに記憶されます。ずれたら −／＋ で直せます
- いちばん下の「CSVでダウンロード」で全記録を保存できます

## アイコンを変えるには
`public/icon.png` を好きな正方形の画像（PNG、512×512 くらい）に差し替えて、同じ名前 `icon.png` のままアップロードしてください。
ブラウザのタブ・ブックマーク・スマホのホーム画面のアイコンが変わります（反映まで少し時間がかかることがあります）。
