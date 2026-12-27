import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createAppRouter } from "./router";

function renderAt(path: string) {
  const router = createAppRouter({ history: createMemoryHistory({ initialEntries: [path] }) });
  render(<RouterProvider router={router} />);
}

describe("ルーティング", () => {
  it("/ でレイアウトの中にトップページを表示する", async () => {
    renderAt("/");

    expect(await screen.findByRole("heading", { name: "Hello World" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Insiora" })).toHaveAttribute("href", "/");
  });
});
