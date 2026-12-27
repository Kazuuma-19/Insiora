import { Link, Outlet, createRootRoute } from "@tanstack/react-router";

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="border-b border-gray-200 px-6 py-4">
        <Link to="/" className="font-bold">
          Insiora
        </Link>
      </header>
      <main className="px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
