# 共通のコーディングルール

frontend・backend・CI のどれを変更する時にも守るルール。層ごとのルールは [frontend.md](frontend.md)、[backend.md](backend.md)、[design.md](design.md) を参照。

## 技術の決定

- 技術の選定は [ADR](../../docs/adr/README.md) に従う。ADR にないライブラリやツールを追加する前に、ADR を書くか、PR の説明で相談する
- ADR と違う方法を取りたい時は、コードだけを変えず、ADR の内容と変更履歴も更新する
- 新しい ADR の番号は、ディレクトリをまたいだ通し番号の次を使う

## 開発環境

- ツールのバージョンは `mise.toml` で固定する。バージョンを変える時は `mise.toml` を更新する
- Node のパッケージ管理は pnpm workspace を使い、`npm` や `yarn` は使わない。ロックファイルはルートの `pnpm-lock.yaml` 1 つにする（[ADR 0002](../../docs/adr/common/0002-package-manager.md)）
- `pnpm install` などはリポジトリのルートで実行し、特定のパッケージには `pnpm --filter <名前>` を使う

## API

- API は TypeSpec で定義し、frontend と backend の型は定義から生成する。生成されたコードは手で編集しない（[ADR 0011](../../docs/adr/common/0011-api-definition.md)）
- API を変える時は、先に定義を変え、frontend と backend の両方を定義に合わせる

## 日時

- 日時は UTC で保存・受け渡しし、利用者のタイムゾーンへの変換は集計と表示の時だけ行う（[ADR 0023](../../docs/adr/common/0023-date-time-handling.md)）
- API では ISO 8601 の文字列を使う。日時は `2026-11-18T12:00:00Z`、日付だけの値は `2026-11-18` の形にする
- 日付だけの値と日時を混ぜない。「1 日」「1 週間」で区切る処理では、区切りに使うタイムゾーンを明示的に受け取る

## 秘密情報

- API トークンやパスワードをコードやコミットに入れない。pre-commit と CI の gitleaks が検出する
- ログやエラーメッセージに秘密情報を出さない

## GitHub Actions

- action の `uses:` を変えた時やワークフローを追加した時は、`gh actions-lock` で `.github/workflows/actions.lock` を更新し、一緒にコミットする。lockfile は手で編集しない（[ADR 0024](../../docs/adr/ci/0024-github-actions-pinning.md)）
- 依存関係の更新は Renovate が行う。Dependabot の更新 PR の設定は追加しない（[ADR 0025](../../docs/adr/ci/0025-dependency-update.md)）

## コードの書き方

- 共通の処理は 1 か所にまとめ、同じ処理を繰り返し書かない
- コメントは、実装から読み取れないこと（理由、前提、外部の仕様による制約など）に絞って書く。コードをそのまま言い換えたコメントは書かない

## ドキュメントとコミット

- ドキュメントとコメントは日本語で書く。コードの識別子は英語にする
- コミットメッセージと PR のタイトルは Conventional Commits 形式（`feat: ...`、`fix: ...`、`docs: ...` など）にする
- PR の本文は [PR テンプレート](../../.github/pull_request_template.md) の見出しに沿って書く（API や `gh` で作る PR には自動で入らないため）。対応する issue があれば、先頭に `Closes #番号` を書く
- 使い方や手順が変わった時は、`README.md` や `docs/` も同じ PR で更新する
