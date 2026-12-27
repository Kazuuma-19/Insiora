import type { QueryClient } from "@tanstack/react-query";
import { createRouter, type RouterHistory } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export function createAppRouter(options: { queryClient: QueryClient; history?: RouterHistory }) {
  const { queryClient, ...routerOptions } = options;
  return createRouter({
    ...routerOptions,
    routeTree,
    context: { queryClient },
    // 先読みしたデータの鮮度は TanStack Query の staleTime だけで管理するため、Router 側では常に loader を呼ぶ
    defaultPreloadStaleTime: 0,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
