---
paths:
  - "backend/**/*"
---

# バックエンド

`backend/`（Spring Boot 4 + Java 25 + PostgreSQL）を変更する時のルール。全体のルールは [coding.md](coding.md) を参照。

## コマンド

- ビルドとテストは `backend/` で `./gradlew build`、`./gradlew test` を実行する
- 整形は `./gradlew spotlessApply` で行う。pre-commit（lefthook）でもステージした Java ファイルが整形される

## 構成

[ADR 0028](../../docs/adr/common/0028-architecture.md) に従う。

- モジュールは `sync`（取り込み）と `review`（ふり返り）の 2 つ。使ってよい向きは `sync` から `review` だけにする
- ほかのモジュールから使えるのは、モジュールの直下に置いた型だけにする。`sync` は `review` の窓口を呼び、記録と最後に取り込んだ時刻を渡す
- モジュールの中は `presentation`、`application`、`domain`、`infrastructure` に分ける。使ってよい向きは ADR 0028 の「層」の表に従う
- 期間、0 時での分割、合計、やり直しなどのルールは `domain` に書く。`domain` では Spring、JDBC、ほかの層を使わない
- API の生成した型と RabbitMQ のメッセージの型は `presentation`、Toggl の型は `sync` の `infrastructure` の外に出さない
- API だけで動かすものにはプロファイル `api`、取り込みだけで動かすものには `worker` を付ける
- クラスの名前は [用語集](../../docs/specs/glossary.md) に合わせる。新しい言葉を使う時は、用語集に足す

## 書式と静的解析

- 書式は Spotless + palantir-java-format に任せ、手で揃えない（[ADR 0003](../../docs/adr/backend/0003-java-formatter.md)）
- Error Prone の警告はコンパイル時に出る。警告を抑制する前に、コードを直せないか検討する（[ADR 0004](../../docs/adr/backend/0004-java-linter.md)）
- Qodana（JVM Community）の指摘も CI で確認する（[ADR 0007](../../docs/adr/backend/0007-static-analysis.md)）

## null 安全性

- JSpecify + NullAway で検査する。`com.insiora` 配下はすべて「既定は null 不可」として扱われる（[ADR 0017](../../docs/adr/backend/0017-null-safety.md)）
- パッケージを追加したら、`package-info.java` に `@NullMarked` を置く
- null になりうる所だけに `@org.jspecify.annotations.Nullable` を付ける
- 存在を確認していない `Optional` に `get()` を呼ばない
- 値を表すクラスは Lombok より `record` を使う。Lombok が生成したコードは NullAway が検査しないため

## DB

- DB アクセスは `JdbcClient` で SQL を直接書く。JPA、Spring Data のリポジトリ、jOOQ、MyBatis は使わない（[ADR 0016](../../docs/adr/backend/0016-db-access.md)）
- SQL には名前付きパラメーター（`:from` など）を使い、値を文字列連結で埋め込まない
- 結果は record にマッピングする
- 合計は SQL で計算せず、記録を読んで `domain` で計算する
- ほかのモジュールの表を SQL で読み書きしない
- スキーマの変更は Flyway のマイグレーション（`src/main/resources/db/migration/V<番号>__<内容>.sql`）で行う。適用済みのマイグレーションは書き換えず、新しいファイルを足す（[ADR 0001](../../docs/adr/backend/0001-db-migration.md)）

## 日時

- 日時は `Instant`、DB のカラムは `timestamptz` にする。集計で日や週を区切る時は、利用者のタイムゾーン（`ZoneId`）を引数で受け取る（[ADR 0023](../../docs/adr/common/0023-date-time-handling.md)）
- `LocalDateTime` やシステムのデフォルトのタイムゾーンに依存した処理を書かない

## API

- コントローラーは、TypeSpec から出力した OpenAPI をもとに openapi-generator（`spring`）で生成したインターフェースを実装する。生成されたコードは手で編集しない（[ADR 0014](../../docs/adr/backend/0014-backend-codegen.md)）

## 外部 API

- Toggl などの外部 API は、HTTP Service Client（`@HttpExchange` のインターフェース）で呼び出す。外部サービスごとにインターフェースとエラー処理を 1 か所にまとめる（[ADR 0022](../../docs/adr/backend/0022-external-api-client.md)）
- レート制限などのエラーは、サービスごとのクライアントの設定で扱い、呼び出し側に散らばらせない

## テスト

- `domain` のルールは、Spring と DB を使わない単体テストで確かめる
- テストは JUnit + AssertJ + Mockito で書く（[ADR 0008](../../docs/adr/backend/0008-backend-test.md)）
- DB を使うテストは Testcontainers の PostgreSQL で動かす。H2 などのインメモリ DB は使わない
- 外部 API を使う処理のテストでは、`@HttpExchange` のインターフェースをモックに差し替え、外部サービスに実際にアクセスしない
