import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  useNavigate,
  useHydrated,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { readAgeConfirmed, requiresAgeGate } from "../lib/age-gate";
import { AppShell } from "../components/AppShell";
import { LoadingSkeleton } from "../components/states";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Няма такава страница</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Страницата, която търсиш, не съществува или е преместена.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Към началото
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Страницата не се зареди
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Нещо се обърка при нас. Опитай пак или се върни в началото.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Опитай пак
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Към началото
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Replace these placeholders with the app's name and description when first building the app.
    // Each content route, / included, must still set its own head(). Never add og:image or
    // twitter:image here: every page without its own would inherit the root's preview image.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Кой да те изслуша?" },
      {
        name: "description",
        content:
          "Квартални герои отговарят с хумор и една малка добра стъпка. Развлечение, не терапия.",
      },
      { property: "og:title", content: "Кой да те изслуша?" },
      {
        property: "og:description",
        content:
          "Квартални герои отговарят с хумор и една малка добра стъпка. Развлечение, не терапия.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Lobster&family=Lora:ital,wght@1,500;1,600&family=Sofia+Sans:wght@400;500;600;700&family=Sofia+Sans+Extra+Condensed:wght@700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="bg">
      <head>
        <HeadContent />
      </head>
      <body>
        {/* One fixed, blurred picture behind every screen. */}
        <div aria-hidden="true" className="app-backdrop" />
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
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <AgeGuard>
        <Outlet />
      </AgeGuard>
    </QueryClientProvider>
  );
}

// Every screen except Welcome and /pomosht needs the 18+ confirmation, which lives on the device
// and can only be read after hydration.
function AgeGuard({ children }: { children: ReactNode }) {
  const pathname = useLocation({ select: (location) => location.pathname });
  const hydrated = useHydrated();
  const navigate = useNavigate();
  const gated = requiresAgeGate(pathname);
  const blocked = gated && hydrated && !readAgeConfirmed();

  useEffect(() => {
    if (blocked) void navigate({ to: "/", replace: true });
  }, [blocked, navigate]);

  if (!gated) return <>{children}</>;
  if (!hydrated || blocked) {
    return (
      <AppShell header={false}>
        <LoadingSkeleton />
      </AppShell>
    );
  }
  return <>{children}</>;
}
