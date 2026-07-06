"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Dumbbell,
  UtensilsCrossed,
  ShoppingCart,
  Scale,
  ClipboardList,
  Settings,
  LogOut,
  Moon,
  Sun,
  MoreHorizontal,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { useTheme } from "@/components/providers/theme-provider";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { signOutAction } from "@/app/(auth)/actions";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/dashboard", icon: LayoutDashboard, key: "dashboard" },
  { href: "/workouts", icon: Dumbbell, key: "workouts" },
  { href: "/diet", icon: UtensilsCrossed, key: "diet" },
  { href: "/shopping", icon: ShoppingCart, key: "shopping" },
  { href: "/measurements", icon: Scale, key: "measurements" },
  { href: "/plan", icon: ClipboardList, key: "plan" },
  { href: "/settings", icon: Settings, key: "settings" },
] as const;

// Abas fixas na barra inferior (mais usadas); o resto vai pro menu "Mais".
const PRIMARY_NAV = NAV.slice(0, 3);
const MORE_NAV = NAV.slice(3);

export function AppShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("nav");
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row">
      <Sidebar pathname={pathname} t={t} />
      <main className="flex-1 pb-20 md:pb-0">
        <MobileTopBar />
        <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-8 md:py-8">
          {children}
        </div>
      </main>
      <BottomNav pathname={pathname} t={t} />
    </div>
  );
}

function MobileTopBar() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <div className="sticky top-0 z-20 flex h-12 items-center justify-between gap-2 border-b border-border bg-background/95 px-4 backdrop-blur md:hidden">
      <div className="flex items-center gap-2">
        <Dumbbell className="h-4 w-4 text-primary" />
        <span className="text-sm font-semibold tracking-tight">
          Shape Tracker
        </span>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        aria-label="trocar tema"
      >
        {resolvedTheme === "dark" ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}

function Sidebar({
  pathname,
  t,
}: {
  pathname: string;
  t: ReturnType<typeof useTranslations>;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-sidebar text-sidebar-foreground md:flex">
      <div className="flex h-14 items-center gap-2 px-4">
        <Dumbbell className="h-5 w-5 text-primary" />
        <span className="font-semibold tracking-tight">Shape Tracker</span>
      </div>
      <Separator />
      <nav className="flex-1 space-y-1 overflow-y-auto p-2">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {t(item.key)}
            </Link>
          );
        })}
      </nav>
      <Separator />
      <div className="flex items-center justify-between gap-2 p-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          aria-label="trocar tema"
        >
          {resolvedTheme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </Button>
        <form action={signOutAction}>
          <Button variant="ghost" size="sm" type="submit" className="gap-2">
            <LogOut className="h-4 w-4" /> {t("logout")}
          </Button>
        </form>
      </div>
    </aside>
  );
}

function BottomNav({
  pathname,
  t,
}: {
  pathname: string;
  t: ReturnType<typeof useTranslations>;
}) {
  const [moreOpen, setMoreOpen] = React.useState(false);
  const moreActive = MORE_NAV.some((item) => pathname.startsWith(item.href));

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex items-stretch border-t border-border bg-background/95 backdrop-blur md:hidden">
      {PRIMARY_NAV.map((item) => {
        const Icon = item.icon;
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs",
              active ? "text-primary" : "text-muted-foreground",
            )}
          >
            <Icon className="h-5 w-5" />
            <span className="truncate">{t(item.key)}</span>
          </Link>
        );
      })}

      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs",
              moreActive ? "text-primary" : "text-muted-foreground",
            )}
          >
            <MoreHorizontal className="h-5 w-5" />
            <span className="truncate">Mais</span>
          </button>
        </SheetTrigger>
        <SheetContent side="bottom" className="pb-[env(safe-area-inset-bottom)]">
          <SheetHeader>
            <SheetTitle>Mais opções</SheetTitle>
          </SheetHeader>
          <nav className="grid grid-cols-3 gap-2 p-4 pt-0">
            {MORE_NAV.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreOpen(false)}
                  className={cn(
                    "flex flex-col items-center justify-center gap-1.5 rounded-lg border border-border p-4 text-xs transition-colors",
                    active
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-accent",
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span className="truncate">{t(item.key)}</span>
                </Link>
              );
            })}
            <form action={signOutAction} className="contents">
              <button
                type="submit"
                className="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-border p-4 text-xs text-muted-foreground transition-colors hover:bg-accent"
              >
                <LogOut className="h-5 w-5" />
                <span className="truncate">{t("logout")}</span>
              </button>
            </form>
          </nav>
        </SheetContent>
      </Sheet>
    </nav>
  );
}
