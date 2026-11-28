# 0025. 依存関係の更新

## 決定

依存関係のバージョンの更新は、Renovate（Mend Renovate の GitHub App）で自動化する。脆弱性の検出には、GitHub の Dependabot alerts を併用する（Dependabot の更新 PR は使わない）。

| 項目 | 内容 |
| --- | --- |
| 導入 | Mend Renovate の GitHub App をリポジトリに入れ、ルートに `renovate.json` を置く |
| 対象 | `mise.toml`、`frontend/` の npm（pnpm への移行後は pnpm）、`backend/` の Gradle、`backend/Dockerfile`、`docker-compose.yaml`、GitHub Actions（`actions.lock` を含む） |
| ベースの設定 | `config:recommended` を extends する |
| PR のまとめ方 | minor と patch は、エコシステムごとに 1 つの PR にまとめる。major は依存関係ごとに別の PR にする |
| 頻度 | 週 1 回にまとめて PR を作る |
| 新しいリリースの寝かせ | `minimumReleaseAge` で、公開から 3 日たったバージョンだけを対象にする |
| 一覧の確認 | Dependency Dashboard（Issue）で、更新の予定と保留中のものを確認する |
| 脆弱性 | Dependabot alerts を有効にしたままにする。Renovate は alerts を読み取り、修正の PR を寝かせ期間なしで作る |

### 理由

- `mise.toml` に書いた Node、Java、lefthook、gitleaks のバージョンを更新できる。Dependabot には mise のエコシステムがなく、`mise.toml` は更新されない
- npm、Gradle、Docker、Actions など複数のエコシステムがあり、更新を依存関係ごとの PR にすると数が多くなる。Renovate は `packageRules` で、まとめ方や頻度を細かく設定できる
- `minimumReleaseAge` で公開直後のバージョンを避けられ、乗っ取られたパッケージが公開されてすぐ削除される、といったサプライチェーン攻撃の影響を受けにくくする
- Dependency Dashboard で、更新の状況を 1 か所で確認できる
- `actions.lock`（[0024](0024-github-actions-pinning.md)）がある場合、Renovate は action の更新時に `gh actions-lock` で lockfile も再生成する。lockfile とずれた PR は、`verify-lockfile.yml` の必須チェックで検出できる
- 脆弱性の情報は GitHub Advisory と直結した Dependabot alerts が最も早く、Renovate もこの alerts を元に修正の PR を作れる

## 比較案

| 案 | 名称 | 特徴 | 判定 |
| --- | --- | --- | --- |
| 1 | Renovate | 対応エコシステムが多く、PR のまとめ方を細かく設定できる | 採用 |
| 2 | Dependabot（version updates） | GitHub 公式で、設定が簡単 | 次点 |
| 3 | Renovate と Dependabot の分担 | Actions だけ Dependabot、それ以外は Renovate | 見送り |
| 4 | 手動で更新する（変更前の状態） | ツールを導入しない | 見送り |

## 案1: Renovate

### 概要

Mend が開発している OSS の依存関係の更新ツール。GitHub App として使うほか、セルフホストもできる。90 種以上のエコシステム（manager）に対応し、正規表現で任意のファイルのバージョンも更新できる。

### メリット

- `mise.toml`、docker-compose、Gradle、npm、pnpm、GitHub Actions を 1 つのツールで更新できる
- `packageRules` で、PR のまとめ方、頻度、自動マージの条件を細かく設定できる
- `minimumReleaseAge` で、公開直後のバージョンを避けられる
- Dependency Dashboard で、更新の一覧を確認・操作できる
- `actions.lock` の再生成に対応している

### デメリット

- 設定項目が多く、意図どおりに動かすには設定を読み込む必要がある
- `actions.lock` の再生成は experimental の扱いで、更新していない action の SHA まで変わる、といった不具合の報告がある
- `mise.toml` のツールによっては取得元を特定できず、更新されないことがある（`java = "corretto-25"` など）。導入後に Dependency Dashboard で検出されているか確認する必要がある
- GitHub 公式ではなく、別の GitHub App に権限を渡すことになる

## 案2: Dependabot（version updates）

### 概要

GitHub に組み込まれた依存関係の更新ツール。`.github/dependabot.yml` を置くだけで使える。

### メリット

- 追加の GitHub App が要らず、設定も簡単
- Dependabot alerts、security updates と一体になっている
- `actions.lock` の更新に正式に対応している
- `cooldown` で、公開直後のバージョンを避けられる

### デメリット

- mise に対応しておらず、`mise.toml` のバージョンは手動か自作のワークフローで更新する必要がある
- `groups` でまとめられるが、Renovate ほど細かい条件は書けない
- 自動マージには、自分でワークフローを書く必要がある
- 更新の一覧を確認する画面がない

## 案3: Renovate と Dependabot の分担

### 概要

`actions.lock` を確実に更新するため GitHub Actions だけ Dependabot に任せ、それ以外を Renovate に任せる方法。

### メリット

- `actions.lock` の更新を、正式に対応している Dependabot に任せられる

### デメリット

- 設定ファイルが 2 つになり、PR の作られ方や頻度がツールごとに違う
- Renovate 側で GitHub Actions を無効にする設定が必要になる
- Renovate の `actions.lock` の対応に問題が出た時の代替として残しておけば足りる

## 案4: 手動で更新する（変更前の状態）

### 概要

ツールを導入せず、必要な時に `npm outdated` や `mise outdated` などで確認して更新する方法。

### メリット

- ツールの導入や設定が要らない

### デメリット

- 更新を忘れやすく、古いバージョンや脆弱性が残りやすい
- 複数のエコシステムを、それぞれのツールで確認する手間がかかる

## 変更履歴

| 日付 | 内容 |
| --- | --- |
| 2026-11-28 | 初版作成 |
