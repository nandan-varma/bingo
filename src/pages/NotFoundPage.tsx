import { usePageMeta } from "@/lib/use-page-meta";

export function NotFoundPage() {
  usePageMeta("404 – Not Found · Bingo Game", "Play Bingo with friends");
  return (
    <main className="main">
      <div style={{ textAlign: "center" }}>
        <h1>404 - Not Found</h1>
        <p>This page could not be found.</p>
      </div>
    </main>
  );
}
