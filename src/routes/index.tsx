import { createFileRoute } from "@tanstack/react-router";
import { ClientApp } from "@/lib/ClientApp";

export const Route = createFileRoute("/")({
  ssr: false,
  component: ClientApp,
});
