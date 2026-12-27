import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { createQueryClient } from "./queryClient";
import { createAppRouter } from "./router";

function renderAt(path: string) {
  const queryClient = createQueryClient();
  const router = createAppRouter({
    queryClient,
    history: createMemoryHistory({ initialEntries: [path] }),
  });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}

describe("ルーティング", () => {
  it("/ でレイアウトの中にトップページを表示する", async () => {
    renderAt("/");

    expect(await screen.findByRole("heading", { name: "Hello World" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Insiora" })).toHaveAttribute("href", "/");
  });
});
