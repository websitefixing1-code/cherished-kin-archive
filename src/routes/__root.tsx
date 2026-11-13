import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  ClientOnly,
  useRouterState,
} from "@tanstack/react-router";
import { Suspense, useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { SupportFAB } from "@/components/SupportFAB";
import { InstallAppPopup } from "@/components/InstallAppPopup";
import { WelcomePopup } from "@/components/WelcomePopup";
import { LoadingScreen } from "@/components/LoadingScreen";
import { NotificationPermissionModal } from "@/components/NotificationPermissionModal";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { BottomNav } from "@/components/BottomNav";
import { AnnouncementBanner } from "@/components/announcements/AnnouncementBanner";
import { swapManifest } from "@/hooks/usePWAInstall";
import NotFound from "@/views/NotFound";

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Something went wrong. Try refreshing or head back home.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Try again
          </button>
          <a href="/" className="inline-flex items-center justify-center rounded-md border border-input px-4 py-2 text-sm font-medium text-foreground">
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
      { name: "viewport", content: "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" },
      { title: "Baba Gaming" },
      { name: "description", content: "Instant game top-ups and premium digital subscriptions at Baba Gaming." },
      { name: "theme-color", content: "#030712" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Baba Gaming" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "Baba Gaming" },
      { property: "og:description", content: "Instant game top-ups and premium digital subscriptions at Baba Gaming." },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      { rel: "manifest", href: "/manifest.json" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Dancing+Script:wght@600;700&family=Poppins:wght@300;400;500;600;700&family=Inter:wght@400;500;600;700;800&family=Orbitron:wght@500;600;700;800;900&family=Rajdhani:wght@500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: () => <NotFound />,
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

function useLegacyHashAndPwa() {
  const router = useRouter();
  const pathname = router.state.location.pathname;
  useEffect(() => {
    // Old links used "/#/page" — send them to "/page".
    const h = window.location.hash;
    if (h.startsWith("#/")) {
      router.navigate({ href: h.slice(1), replace: true } as never);
    }
  }, []);
  useEffect(() => {
    try {
      const isAdmin = window.location.pathname.startsWith("/admin");
      swapManifest(isAdmin);
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches || (window.navigator as any).standalone === true;
      if (standalone && !isAdmin && localStorage.getItem("installed_as_admin_app") === "true" && pathname === "/") {
        router.navigate({ href: "/admin", replace: true } as never);
      }
    } catch {}
  }, [pathname]);
}

function AppShell() {
  useLegacyHashAndPwa();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAdminArea = pathname.startsWith("/admin");
  const isAuthPage = pathname === "/login" || pathname === "/signup" || pathname === "/reset-password";
  return (
    <AuthProvider>
      <Suspense fallback={<LoadingScreen />}>
        {!isAuthPage && <AnnouncementBanner />}
        <Outlet />
      </Suspense>
      <BottomNav />
      <SupportFAB />
      {!isAuthPage && <InstallAppPopup />}
      {!isAdminArea && !isAuthPage && <WelcomePopup />}
      {!isAuthPage && <NotificationPermissionModal />}
    </AuthProvider>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ClientOnly fallback={null}>
          <Toaster />
          <Sonner />
          <OfflineIndicator />
          <AppShell />
        </ClientOnly>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
