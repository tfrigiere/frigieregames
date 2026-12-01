import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { LangProvider } from '@/lib/i18n';
import { AdminAccess } from '@/components/AdminAccess';
import { ProjectTabs } from '@/components/ProjectTabs';
import { LauncherSetup } from '@/components/LauncherSetup';
import { LangSwitch } from '@/components/LangSwitch';
import frigiereLogo from '@/assets/frigiere.png.asset.json';
import airportsTrailer from '@/assets/company-airports-trailer.mp4.asset.json';
import airportsPreview from '@/assets/company-airports-preview.jpg.asset.json';
import { TextIndentation } from '@/components/TextIndentation';

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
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
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Frigiere.games" },
      { name: "description", content: "Les projets de Frigiere : jeux et sites web." },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "Frigiere.games" },
      { property: "og:description", content: "Les projets de Frigiere : jeux et sites web." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Rajdhani:wght@400;600;700&display=swap",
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
      <LangProvider><AdminAccess><main className="min-h-screen bg-background bg-hero-glow">
        <div className="mx-auto flex max-w-6xl justify-end px-6 pt-5"><LangSwitch /></div>
        <header className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-6 pb-12 pt-8 md:flex-row md:justify-center md:gap-14">
          <Link to="/" aria-label="Frigiere.games"><img src={frigiereLogo.url} alt="Logo Frigiere.games" className="w-52 md:w-72" /></Link>
          <div className="text-title-3d text-center text-5xl font-black uppercase sm:text-6xl md:text-left md:text-7xl">Frigiere<span className="text-accent">.games</span></div>
        </header>
        <section aria-labelledby="airports-trailer-title" className="mx-auto max-w-3xl px-6 pb-12">
          <h2 id="airports-trailer-title" className="mb-5 text-center font-display text-xl font-bold text-foreground sm:text-2xl">Company Airports — Trailer officiel</h2>
          <video aria-label="Trailer officiel de Company Airports" src={airportsTrailer.url} poster={airportsPreview.url} controls playsInline preload="none" className="aspect-video w-full rounded-lg bg-secondary object-contain shadow-elevated" />
        </section>
        <TextIndentation /><ProjectTabs /><Outlet /><LauncherSetup />
      </main></AdminAccess></LangProvider>
    </QueryClientProvider>
  );
}
