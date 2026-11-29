# AI にタスクを任せる運用

Issue にラベルを付けると、Claude Code の Scheduled task がクラウドで実装して PR を作る。人は外出先ならスマホ、家なら PC からレビューしてマージする。

## 目次

- [全体の流れ](#全体の流れ)
- [ラベルと状態](#ラベルと状態)
- [レビュー後の修正](#レビュー後の修正)
- [人と AI の分担](#人と-ai-の分担)
  - [担当の引き継ぎ](#担当の引き継ぎ)
- [同時実行](#同時実行)

## 全体の流れ

```mermaid
flowchart LR
    A["人: Issue を起票"] -->|ai:ready を付ける| B["Scheduled task<br/>（クラウド）"]
    B -->|実装して PR 作成| C["PR<br/>ai:review"]
    C --> D{"人: レビュー"}
    D -->|問題なし| E["マージ"]
    D -->|レビューコメント| F["Auto-fix<br/>同じブランチを修正"]
    C -.->|CI が失敗| F
    F -->|コメントに返信| C
```

## ラベルと状態

ラベルが状態とロックを兼ねる。`ai:running` の Issue は他の AI が取らない。

```mermaid
stateDiagram-v2
    direction LR
    [*] --> backlog: 起票
    backlog --> ready: 人が承認
    ready --> running: AI が着手
    running --> review: AI が PR 作成
    review --> review: Auto-fix が修正
    review --> [*]: 人がマージ

    backlog: ai:backlog
    ready: ai:ready
    running: ai:running（ロック）
    review: ai:review
```

## レビュー後の修正

AI が作った PR は Auto-fix が監視し、レビューコメントと CI の失敗に応じて同じブランチに修正を push する。

```mermaid
sequenceDiagram
    actor 人
    participant PR
    participant AI as Auto-fix

    人->>PR: Start a review でコメントを書きためる
    人->>PR: Submit review でまとめて送る
    PR->>AI: レビューコメント
    AI->>PR: 同じブランチに修正を push
    AI->>PR: 各コメントに返信
    PR-->>AI: CI が失敗したら、それも直す
    人->>PR: 再レビューしてマージ
```

- レビューコメントは 1 件ずつ送らず、Submit review でまとめて送る。書いている途中で修正が始まらないようにするため
- base ブランチとのコンフリクトには反応しない。気づいたら人が頼む
- 止めたい時は、セッションの Changes カードから Auto-fix をオフにする

## 人と AI の分担

assignee が 1 人でもいる Issue は人の担当で、AI は触らない。AI は assignee を使わず、状態はラベルだけで表す。

```mermaid
flowchart TD
    I["Issue"] --> Q1{"assignee がいる?"}
    Q1 -->|はい| H["人が作業<br/>AI は触らない"]
    Q1 -->|いいえ| Q2{"ai:ready?"}
    Q2 -->|いいえ| W["待機"]
    Q2 -->|はい| A["AI が着手"]
    A --> Q3{"PR 作成前に<br/>assignee を再確認"}
    Q3 -->|人が assign 済み| S["draft PR を残して中止"]
    Q3 -->|いない| P["PR を作成"]
```

- 自分で作業する時は、先に自分を assign する。`ai:*` ラベルは付けない
- AI のブランチは `claude/` で始まる。人のブランチは `claude/` 以外にする
- Issue の本文に `@claude` を書かない。書くと、起票や assign の時に GitHub Actions の Claude も動く
- AI の返信は自分の GitHub 名義で投稿される。返信に `@claude` が入ると GitHub Actions の Claude も動く

### 担当の引き継ぎ

```mermaid
sequenceDiagram
    actor 人
    participant Issue
    participant AI

    Note over 人,AI: AI の作業を人が引き取る
    AI->>Issue: claude/ ブランチで作業中
    人->>Issue: 自分を assign
    AI-->>Issue: 再確認で気づき、draft PR を残して中止
    人->>Issue: draft PR のブランチから続ける

    Note over 人,AI: 人の途中作業を AI に任せる
    人->>Issue: assign を外し ai:ready を付ける
    Issue->>AI: 起動
    AI->>Issue: 指定されたブランチの続きから PR を作成
```

## 同時実行

1 Issue = 1 ブランチ = 1 環境に分ける。並列で動かすのは、触る領域が違う Issue だけにする。

```mermaid
flowchart LR
    subgraph cloud["クラウド（タスクごとに別環境）"]
        S1["Issue #12<br/>claude/issue-12"]
        S2["Issue #13<br/>claude/issue-13"]
    end
    S1 --> P1["PR"]
    S2 --> P2["PR"]
    X["2 体目の AI"] -.->|ai:running なので取らない| S1
```
