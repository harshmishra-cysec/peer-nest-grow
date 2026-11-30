import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Logo } from "@/components/brand/Logo";
import { HomeTopBar } from "@/components/home/HomeTopBar";
import type { HomeNavId } from "@/components/home/homeNavItems";
import { ROUTES } from "@/constants";
import { useAsyncData } from "@/hooks/useAsyncData";
import { TOKEN_STORAGE_KEY } from "@/services/apiClient";
import { getCurrentUser } from "@/services/userService";

interface AppShellProps {
  children: ReactNode;
  /** Public pages hide the signed-in navigation. */
  variant?: "public" | "app";
}

/**
 * The signed-in top bar used on every page except /home (which renders the
 * same <HomeTopBar /> itself). It shows the REAL logged-in user, never mock data.
 */
function SignedInTopBar() {
  const pathname = useLocation().pathname;
  const navigate = useNavigate();
  const { data: user } = useAsyncData(getCurrentUser, []);

  // No token means the visitor never logged in. Send them to the login page
  // instead of showing the app with nobody behind it.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_STORAGE_KEY)) {
      navigate({ to: ROUTES.auth });
    }
  }, [navigate]);

  const activeId: HomeNavId | null = pathname.startsWith(ROUTES.joinPreferences)
    ? "join-circle"
    : pathname.startsWith(ROUTES.makeCircle)
      ? "make-circle"
      : pathname === ROUTES.home
        ? "home"
        : null;

  const handleSelect = (id: HomeNavId) => {
    if (id === "join-circle") navigate({ to: ROUTES.joinPreferences });
    else if (id === "make-circle") navigate({ to: ROUTES.makeCircle });
    else if (id === "profile-progress") navigate({ to: ROUTES.profile });
    else if (id === "balanced-grouping") navigate({ to: ROUTES.home, hash: "about" });
    else navigate({ to: ROUTES.home });
  };

  // Placeholder with the same height as the real bar, so the page does not jump
  // while the user is loading.
  if (!user) {
    return (
      <header className="h-[5rem] shrink-0 border-b border-sky-100 bg-white/80 px-4 backdrop-blur-md sm:px-6">
        <div className="flex h-full items-center">
          <Logo />
        </div>
      </header>
    );
  }

  return <HomeTopBar user={user} selectedId={activeId} onSelect={handleSelect} />;
}

/**
 * Shared page shell. Every signed-in page gets the SAME <HomeTopBar />, so the
 * navigation looks identical everywhere. Nav items navigate to real routes here;
 * on /home they switch previews instead.
 */
export function AppShell({ children, variant = "app" }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      {variant === "app" ? (
        <div className="sticky top-0 z-40">
          <SignedInTopBar />
        </div>
      ) : (
        <header className="border-b bg-background/80 backdrop-blur">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6">
            <Logo />
            <Link
              to={ROUTES.auth}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Log in
            </Link>
          </div>
        </header>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>

      <footer className="border-t bg-card/60 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Logo />
          <p>Learn together. Grow with the right people.</p>
          <p>© {new Date().getFullYear()} SkillNest</p>
        </div>
      </footer>
    </div>
  );
}
