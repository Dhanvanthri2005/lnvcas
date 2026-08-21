import { useEffect, useState } from "react";
// @ts-expect-error — JSX module without .d.ts
import App from "@/App.jsx";

/**
 * Client-only mount. The full app is a react-router-dom SPA nested inside
 * the TanStack Start shell, so we defer render until the browser has hydrated.
 */
export function ClientApp() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return (
      <div style={{ minHeight: "100dvh", background: "#fcffe7" }} />
    );
  }
  return <App />;
}
