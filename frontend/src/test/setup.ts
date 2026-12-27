import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// globals: false のため、React Testing Library の自動クリーンアップが動かない。テストごとに明示的に DOM を片付ける
afterEach(() => {
  cleanup();
});
