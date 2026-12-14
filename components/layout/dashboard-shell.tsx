"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Calendar,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle,
  X,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { useMounted } from "@/hooks/use-mounted";
import { clearSession, getStoredUser, getToken } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import type { AuthUser } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const iconMap = {
  LayoutDashboard,
  BookOpen,
  Calendar,
  ClipboardCheck,
  GraduationCap,
  UserCircle,
} as const;

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const mounted = useMounted();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const user = React.useMemo<AuthUser | null>(
    () => (mounted ? getStoredUser() : null),
    [mounted]
  );

  React.useEffect(() => {
    if (!mounted) return;
    const token = getToken();
    if (!token || !user) {
      router.replace("/login");
    }
  }, [mounted, router, user]);

  function handleLogout() {
    clearSession();
    router.replace("/login");
  }

  if (!mounted || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Loading lecturer workspace...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-muted/20">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-sidebar text-sidebar-foreground md:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-sidebar-border px-5">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <GraduationCap className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{siteConfig.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              Lecturer Portal
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {siteConfig.navItems.map((item) => {
            const Icon = iconMap[item.icon];
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-sidebar-border p-4">
          <div className="mb-3 rounded-lg bg-muted/50 p-3">
            <p className="truncate text-sm font-medium">{user.full_name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
            <Badge variant="info" className="mt-2 capitalize">
              {user.role}
            </Badge>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full justify-start"
            onClick={handleLogout}
          >
            <LogOut className="size-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="flex h-14 items-center justify-between border-b border-border bg-background px-4 md:hidden">
          <div className="flex items-center gap-2">
            <GraduationCap className="size-5 text-primary" />
            <span className="text-sm font-semibold">Lecturer Portal</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </Button>
        </header>

        {mobileMenuOpen ? (
          <div className="border-b border-border bg-background p-3 md:hidden">
            <nav className="space-y-1">
              {siteConfig.navItems.map((item) => {
                const Icon = iconMap[item.icon];
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
                      active
                        ? "bg-accent text-accent-foreground"
                        : "text-muted-foreground"
                    )}
                  >
                    <Icon className="size-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <Button
                type="button"
                variant="outline"
                className="mt-2 w-full justify-start"
                onClick={handleLogout}
              >
                <LogOut className="size-4" />
                Sign Out
              </Button>
            </nav>
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
