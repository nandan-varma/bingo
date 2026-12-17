import { createBrowserRouter, RouterProvider } from "react-router";
import RootLayout from "@/components/RootLayout";

const router = createBrowserRouter([
  {
    Component: RootLayout,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import("@/pages/HomePage")).HomePage,
        }),
      },
      {
        path: "host/:id",
        lazy: async () => ({
          Component: (await import("@/pages/HostGamePage")).HostGamePage,
        }),
      },
      {
        path: "join/:id",
        lazy: async () => ({
          Component: (await import("@/pages/JoinGamePage")).JoinGamePage,
        }),
      },
      {
        path: "*",
        lazy: async () => ({
          Component: (await import("@/pages/NotFoundPage")).NotFoundPage,
        }),
      },
    ],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
