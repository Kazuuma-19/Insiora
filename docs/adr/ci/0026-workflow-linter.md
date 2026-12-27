# 0026. GitHub Actions のワークフローの linter

## 決定

GitHub Actions のワークフロー（`.github/workflows/`）を、actionlint と zizmor の両方で検査する。

| 項目 | 内容 |
| --- | --- |
| actionlint | 構文、式、`runs-on` などの誤りと、`run:` 内のシェルを検査する。シェルの検査に使う shellcheck も `mise.toml` で入れる |
| zizmor | スクリプトインジェクション、過剰な `permissions`、認証情報の残置、危険なトリガーなど、セキュリティ上の問題を検査する |
| 実行する場所 | lefthook の pre-commit（`.github/workflows/` を変えた時）と、PR の `workflow-lint.yml` |
| zizmor の実行モード | `--offline`。GitHub API を使う検査は行わない |
| `unpinned-uses` の扱い | 有効のままにする。zizmor は `actions.lock` を読み、lockfile に載っている action を固定済みとして扱うため、`uses:` はバージョンのまま書ける |
| 指摘を抑止する方法 | 該当行に `# zizmor: ignore[ルール名] 理由` を書く。設定ファイルでルール全体を無効にしない |

### 理由

- ワークフローの誤りは実行するまで気付きにくい。`claude.yml` のように PR では動かないワークフローは、マージ後に初めて失敗する
- actionlint は正しく動くか、zizmor は安全かを主に検査し、対象の重なりが小さい。片方だけでは見落としが残る
- shellcheck がないと、actionlint は `run:` のシェルの検査を黙って飛ばす。`mise.toml` で固定し、手元と CI の結果をそろえる
- `unpinned-uses` を有効にしておくと、`gh actions-lock`（[0024](0024-github-actions-pinning.md)）の実行忘れを、手元のコミット時に検出できる
- `--offline` なら、トークンの有無で結果が変わらず、手元と CI で同じ結果になる。既知の脆弱性がある action は Dependabot alerts（[0025](0025-dependency-update.md)）で、lockfile の SHA が upstream と合っているかは `verify-lockfile.yml` で検出する

## 比較案

| 案 | 名称 | 特徴 | 判定 |
| --- | --- | --- | --- |
| 1 | actionlint + zizmor | 構文とセキュリティの両方を検査できる | 採用 |
| 2 | actionlint のみ | 構文とシェルの検査が中心 | 見送り |
| 3 | zizmor のみ | セキュリティの検査が中心 | 見送り |
| 4 | linter を入れない（変更前の状態） | レビューと実行結果だけで確認する | 見送り |

## 案1: actionlint + zizmor

### 概要

どちらも、ワークフローのファイルを読み取るだけの OSS のコマンドラインツール。mise で入れられる。

### メリット

- 構文の誤りとセキュリティ上の問題を、どちらもマージ前に検出できる
- 数秒で終わり、pre-commit でも負担にならない

### デメリット

- バージョンを管理するツールが、shellcheck を含めて 3 つ増える
- 更新で新しいルールが増えると、変えていないワークフローに指摘が出ることがある
- actionlint は更新が止まり気味で、最終リリースは 2026-03-30 の v1.7.12、最後のコミットは 2026-04-19（2026-12-27 時点）。Actions の新しい構文に対応されない可能性がある
- mise で actionlint を使うと、非推奨の警告が出る。actionlint の作者ではなく mise の作者が、自作のフォーク [arbitre](https://github.com/jdx/arbitre) への移行を勧めているため（[mise#13960](https://github.com/jdx/mise/pull/13960)）。インストールと実行はできる

### arbitre への乗り換え

arbitre は更新が活発だが、公開から 3 か月弱で改名とメジャーバージョンの更新があり、変化が速いため、今は採用しない。次のどれかが起きた時に、乗り換えを検討する。

- actionlint が、Actions の正しい構文を誤ってエラーにする
- mise で actionlint をインストールできなくなる
- actionlint のリポジトリがアーカイブされる

arbitre はセキュリティの検査も持つため、乗り換える時は zizmor も置き換えられるかを合わせて確認する。

## 案2: actionlint のみ

### 概要

構文、式の型、`runs-on` のラベル、`run:` のシェルを検査するツールだけを使う。

### メリット

- 管理するツールが少ない
- `github.event` の値を `run:` に直接埋め込む書き方は検出できる

### デメリット

- `persist-credentials` の残置や危険なトリガーなど、多くのセキュリティ上の問題は検出できない

## 案3: zizmor のみ

### 概要

Actions 固有のセキュリティ上の問題を検査するツールだけを使う。

### メリット

- 管理するツールが少ない
- `actions.lock` に対応している

### デメリット

- 式の型、`runs-on` のラベルの誤り、シェルの問題は検出できない

## 案4: linter を入れない（変更前の状態）

### 概要

ワークフローの問題を、レビューと実際の実行結果だけで見つける。

### メリット

- ツールの導入や更新が要らない

### デメリット

- 誤りに気付くのが実行時になる
- セキュリティ上の問題はエラーにならず、気付かないまま残りやすい

## 変更履歴

| 日付 | 内容 |
| --- | --- |
| 2026-12-27 | 初版作成 |
