import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import appCss from "../styles.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "LNV CAS — College Administration System" },
      {
        name: "description",
        content:
          "Lakshmi Narayanan Visalakshi College of Arts and Science — Administration System for college administration.",
      },
      { name: "theme-color", content: "#4274d9" },
      { property: "og:title", content: "LNV CAS — College Administration System" },
      { property: "og:description", content: "Lakshmi Narayanan Visalakshi College of Arts and Science — Administration System for college administration." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "LNV CAS — College Administration System" },
      { name: "twitter:description", content: "Lakshmi Narayanan Visalakshi College of Arts and Science — Administration System for college administration." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/f9555a67-c7ae-45b9-8699-72d5b2605ad6/id-preview-18724c05--981f0ec7-fe88-4cc1-b6ad-a65c0af20cdc.lovable.app-1784526950489.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/f9555a67-c7ae-45b9-8699-72d5b2605ad6/id-preview-18724c05--981f0ec7-fe88-4cc1-b6ad-a65c0af20cdc.lovable.app-1784526950489.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Urbanist:wght@400;500;600;700;800;900&family=Epilogue:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
    </QueryClientProvider>
  );
}
