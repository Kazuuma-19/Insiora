import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { RouterProvider } from "@tanstack/react-router";
import "./index.css";
import { createQueryClient } from "./queryClient.ts";
import { createAppRouter } from "./router.ts";

const queryClient = createQueryClient();
const router = createAppRouter({ queryClient });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      {/* 本番ビルドでは何も表示しないコンポーネントに置き換わるため、開発時かどうかの分岐は書かない */}
      <ReactQueryDevtools />
    </QueryClientProvider>
  </StrictMode>,
);
