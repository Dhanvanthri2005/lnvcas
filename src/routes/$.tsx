import { createFileRoute } from "@tanstack/react-router";
import { ClientApp } from "@/lib/ClientApp";

// Splat route: any client-side path handled inside App.jsx (react-router-dom).
export const Route = createFileRoute("/$")({
  ssr: false,
  component: ClientApp,
});
