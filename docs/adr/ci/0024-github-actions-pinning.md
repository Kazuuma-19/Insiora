# 0024. GitHub Actions の依存の固定

## 決定

GitHub Actions のワークフローで使う action を、GitHub 公式の lockfile（`gh actions-lock`）で固定する。

| 項目 | 内容 |
| --- | --- |
| lockfile | `.github/workflows/actions.lock` に、各 action のコミット SHA を記録する。手で編集せず、`gh actions-lock` で生成する |
| `uses:` の書き方 | 公式の最新版を、正確なバージョン（`actions/checkout@v7.0.1` など）で書く |
| 実行時の強制 | リポジトリの Actions のポリシー「Require lockfile」を Active にする。lockfile に載っていないワークフローは実行されない |
| PR での検証 | `verify-lockfile.yml` で `gh actions-lock --verify` を実行し、ルールセット `protect_main` の必須チェック（`verify`）にする |

運用は次のとおり。

- `uses:` を変えたり、action を使うワークフローを追加したりした時は、`gh actions-lock` を実行して lockfile も一緒にコミットする
- `v1` のような動くタグを新しいコミットに進める時は、`gh actions-lock --relock` を実行する
- lockfile の差分で `commit` が変わっていれば、実行されるコードが変わる。`owner_id` や `repo_id` の変化は通常起きないため、起きた時は原因を調べる

### 理由

- タグ（`@v4` など）は付け替えられるため、タグだけで参照すると、同じワークフローでも実行されるコードが変わりうる。lockfile でコミット SHA を固定すれば、実行されるコードが変わらない
- lockfile は、`uses:` から間接的に使われる action（`claude-code-action` が使う `oven-sh/setup-bun` など）も記録する
- `uses:` には読めるバージョン番号を残せるため、SHA を直接書くより、どのバージョンを使っているかが分かりやすい
- GitHub 公式のツールで、Dependabot が action を更新する時に lockfile も同じ PR で更新する
- 「Require lockfile」は、lockfile とずれたワークフローの実行を止める。ただし、ずれに気付くのはそのワークフローが動いた時になる。`claude.yml` のように `@claude` のコメントでしか動かないワークフローは、ずれたままマージされると後まで気付けない
- PR での検証を必須チェックにすると、どのワークフローのずれもマージ前に検出できる。upstream のタグが付け替えられたことも、警告として分かる

## 比較案

| 案 | 名称 | 特徴 | 判定 |
| --- | --- | --- | --- |
| 1 | `gh actions-lock`（GitHub 公式の lockfile） | lockfile でコミット SHA を固定し、実行時にも強制できる | 採用 |
| 2 | `uses:` にコミット SHA を直接書く | 追加のツールが要らない | 見送り |
| 3 | タグだけで参照する（変更前の状態） | 書き方が簡単 | 見送り |
| 4 | `gh-actions-lockfile`（サードパーティ） | lockfile に SHA と SHA-256 のハッシュを記録する | 見送り |

## 案1: `gh actions-lock`（GitHub 公式の lockfile）

### 概要

GitHub CLI の公式の拡張機能（`gh extension install github/gh-actions-lock`）。ワークフローを読み取り、各 action のタグをコミット SHA に解決して lockfile に記録する。2026 年 10 月に正式版になった。

### メリット

- 間接的に使われる action も固定できる
- 「Require lockfile」のポリシーで、実行時にも強制できる
- `uses:` に読めるバージョン番号を残せる
- Dependabot が lockfile の更新に対応している

### デメリット

- `uses:` を変えるたびに `gh actions-lock` を実行する必要がある
- 他のリポジトリの reusable workflow や、コンテナイメージは固定できない
- ツールのバージョンがまだ 1.0 未満で、仕様が変わる可能性がある

## 案2: `uses:` にコミット SHA を直接書く

### 概要

`actions/checkout@3d3c42e...` のように、`uses:` にコミット SHA を直接書く方法。pinact などのツールで書き換えることが多い。

### メリット

- lockfile やポリシーがなくても、実行されるコードが固定される

### デメリット

- どのバージョンかが SHA から読めず、コメントで補う必要がある
- 間接的に使われる action は固定できない

## 案3: タグだけで参照する（変更前の状態）

### 概要

`actions/checkout@v4` のように、タグだけで参照する方法。

### メリット

- 書き方が簡単で、追加の作業が要らない

### デメリット

- タグが付け替えられると、実行されるコードが気付かないうちに変わる

## 案4: `gh-actions-lockfile`（サードパーティ）

### 概要

npm で配布されているサードパーティのツール。action のコミット SHA と SHA-256 のハッシュを lockfile に記録する。

### メリット

- ハッシュで、action の中身が変わっていないかも確認できる

### デメリット

- GitHub 公式ではなく、「Require lockfile」のポリシーや Dependabot と連携しない

## 変更履歴

| 日付 | 内容 |
| --- | --- |
| 2026-11-28 | 初版作成 |
