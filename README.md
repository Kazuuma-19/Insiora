# Insiora

Toggl に記録した時間を見返し、時間の使い方をふり返るアプリ。作る機能の範囲は [要件定義](docs/specs/requirements.md) を参照。

## 開発環境

ツールのバージョンは `mise.toml` で固定している。Node のパッケージは pnpm workspace で管理し、ロックファイルはルートの `pnpm-lock.yaml` 1 つにまとめる。決定の経緯は [ADR 0002](docs/adr/common/0002-package-manager.md) を参照。

### セットアップ

```sh
mise install
pnpm install
```

`pnpm install` はリポジトリのルートで実行する。workspace の全パッケージ（`frontend/` など）の依存関係がまとめて入る。

### frontend

| やりたいこと | コマンド |
| --- | --- |
| 開発サーバーを起動する | `pnpm --filter frontend dev` |
| ビルドする | `pnpm --filter frontend build` |
| ビルド結果を確認する | `pnpm --filter frontend preview` |
| テストを実行する | `pnpm --filter frontend test` |
| テストを監視モードで実行する | `pnpm --filter frontend test:watch` |
| 依存パッケージを追加する | `pnpm --filter frontend add <パッケージ名>` |

`npm` や `yarn` は使わない。`frontend/package-lock.json` のような別のロックファイルを作らないようにするため。

#### ルートの追加

画面は `frontend/src/routes/` にファイルを置いて追加する。開発サーバーの起動中かビルド時に、TanStack Router の Vite プラグインが `frontend/src/routeTree.gen.ts` を生成する。

- `routeTree.gen.ts` は手で編集せず、ルートの変更と一緒にコミットする。ビルドは型チェックを先に行うため、コミットしていないと失敗する
- ルートの構成を変えた後は、開発サーバーを起動して生成し直してからビルドする

## GitHub Actions の lockfile

ワークフローで使う action は、GitHub 公式の lockfile（`.github/workflows/actions.lock`）でコミット SHA に固定している。決定の経緯は [ADR 0024](docs/adr/ci/0024-github-actions-pinning.md) を参照。

### 準備

```sh
gh extension install github/gh-actions-lock
```

### 更新方法

| やりたいこと | コマンド |
| --- | --- |
| `uses:` を変えた、action を使うワークフローを追加した | `gh actions-lock` |
| `v1` などの動くタグを、新しいコミットに進める | `gh actions-lock --relock` |
| lockfile とワークフローが合っているか確認する | `gh actions-lock --verify` |

`gh actions-lock` は lockfile を更新し、`uses:` を正確なバージョン（`@v7.0.1` など）に書き換える。実行後は、ワークフローと lockfile を一緒にコミットする。

### 運用

- lockfile は手で編集しない
- PR では `verify-lockfile` ワークフローが lockfile を検証する。必須チェック（`verify`）のため、失敗している間はマージできない
- リポジトリのポリシー「Require lockfile」が有効なため、lockfile に載っていないワークフローは実行されない
- Dependabot が action を更新する時は、lockfile も同じ PR で更新される
- lockfile の差分を確認する。`commit` が変わっていれば実行されるコードが変わる。`owner_id` や `repo_id` が変わった時は原因を調べる

## GitHub Actions の linter

ワークフローは actionlint と zizmor で検査する。`.github/workflows/` を変えたコミットの pre-commit と、PR の `workflow-lint` で動く。決定の経緯は [ADR 0026](docs/adr/ci/0026-workflow-linter.md) を参照。

| やりたいこと | コマンド |
| --- | --- |
| 構文とシェルを検査する | `actionlint` |
| セキュリティ上の問題を検査する | `zizmor --offline .github/workflows` |

- zizmor が `unpinned-uses` を指摘した時は、action が lockfile に載っていない。`gh actions-lock` を実行する
- 修正しない指摘は、該当行に `# zizmor: ignore[ルール名] 理由` を書いて抑止する

## AI にタスクを任せる

Issue に `ai:ready` ラベルを付けると、Claude Code の Scheduled task が実装して PR を作る。流れと人と AI の分担は [docs/ai-tasks/README.md](docs/ai-tasks/README.md) を参照。
