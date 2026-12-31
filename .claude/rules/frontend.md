---
paths:
  - "frontend/**/*"
---

# フロントエンド

`frontend/`（React + TypeScript + Vite）を変更する時のルール。見た目のルールは [design.md](design.md)、全体のルールは [coding.md](coding.md) を参照。

## コマンド

- 依存関係の追加は `pnpm --filter frontend add <パッケージ名>` で行う
- 開発サーバーは `pnpm --filter frontend dev`、ビルドは `pnpm --filter frontend build` で動かす
- テストは `pnpm --filter frontend test` で実行する

## 構成

[ADR 0028](../../docs/adr/common/0028-architecture.md) に従う。

- `src/` は `routes`、`features`、`shared` に分ける。使ってよい向きは `routes` → `features` → `shared` だけにする
- `routes` は画面を組み立てるだけにし、部品やフックは `features` に置く
- `features` は backend のモジュールと同じ名前（`review`、`sync`）で分け、機能どうしは直接使わない
- 機能の中は `components`、`hooks`、`utils` に分ける。フォルダは、入れるものができた時に作る
- `shared` には、機能の名前が出てこないものだけを置く
- 機能の外を参照する時は、`@/` の別名で書く。相対パスは境界の検査をすり抜けるため

## リンターとフォーマッター

- リンターは oxlint、フォーマッターは oxfmt を使う。ESLint や Prettier は追加しない（[ADR 0005](../../docs/adr/frontend/0005-frontend-linter.md)、[ADR 0006](../../docs/adr/frontend/0006-frontend-formatter.md)）

## API とデータ取得

- API の型、TanStack Query のフック、MSW のハンドラーは、TypeSpec から出力した OpenAPI をもとに orval で生成する。生成されたファイルは手で編集しない（[ADR 0012](../../docs/adr/frontend/0012-frontend-codegen.md)）
- サーバーのデータは TanStack Query で取得し、`useState` や `useEffect` で取得・保持しない（[ADR 0013](../../docs/adr/frontend/0013-data-fetching.md)）
- 更新の後は、影響するデータを `invalidateQueries` で取得し直す。関連するデータを前方一致でまとめて扱えるように、クエリキーを階層で揃える
- backend がまだない API は、MSW のモックで開発する。モックのためにアプリのコードを変えない（[ADR 0015](../../docs/adr/frontend/0015-api-mock.md)）

## ルーティングと状態

- ルーティングは TanStack Router を使う（[ADR 0018](../../docs/adr/frontend/0018-routing.md)）
- 期間、プロジェクトなどの画面の条件は、検索パラメーターに持たせて型付きで検証する。URL で再現できる状態を、クライアントの状態として持たない
- データの先読みが必要な時は、ルートの `loader` で TanStack Query のキャッシュに読み込む

## 日付

- 日付と日時は Temporal の型で扱い、`Date` は使わない。未対応のブラウザには temporal-polyfill を使う（[ADR 0021](../../docs/adr/frontend/0021-date-library.md)）
- API から受け取った UTC の日時は、表示の時に利用者のタイムゾーンに変換する（[ADR 0023](../../docs/adr/common/0023-date-time-handling.md)）
- 日時は `Temporal.Instant` / `Temporal.ZonedDateTime`、日付だけの値は `Temporal.PlainDate`、時間の長さは `Temporal.Duration` と使い分ける

## スタイルと UI

- CSS は Tailwind CSS だけで書き、UI コンポーネントのライブラリは使わない。詳細は [design.md](design.md) を参照

## テスト

- 単体テストとコンポーネントのテストは Vitest + React Testing Library + jsdom で書く（[ADR 0009](../../docs/adr/frontend/0009-frontend-test.md)）
- テストは実装の詳細ではなく、利用者の操作と画面に表示される内容で確認する。要素はロールやラベル（`getByRole`、`getByLabelText`）で取得する
- テストでの API は MSW のハンドラーで差し替える
- 画面をまたぐ動作は Playwright の E2E テストで確認する（[ADR 0010](../../docs/adr/frontend/0010-e2e-test.md)）
