"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";
import { Moon, Sun, Menu, X, Search, Upload, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState } from "react";

const navItems = [
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/candidates", label: "Candidates", icon: Search },
];

function TalentLogo() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-5 w-5"
    >
      <rect x="2" y="2" width="24" height="24" rx="7" className="fill-primary" />
      <path
        d="M8 14L12 18L20 10"
        stroke="white"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      aria-label="Toggle theme"
      className="text-muted-foreground hover:text-foreground transition-all duration-200"
    >
      <Sun className="h-[18px] w-[18px] dark:hidden" />
      <Moon className="hidden h-[18px] w-[18px] dark:block" />
    </Button>
  );
}

function NavLink({
  href,
  label,
  icon: Icon,
  isActive,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "relative inline-flex items-center gap-2 px-5 py-2 text-sm font-medium rounded-full transition-all duration-200",
        isActive
          ? "bg-gradient-to-r from-primary to-[oklch(0.6_0.15_220)] text-white shadow-lg shadow-primary/25"
          : "text-muted-foreground/70 hover:text-foreground hover:bg-accent/40"
      )}
      aria-current={isActive ? "page" : undefined}
    >
      <Icon className={cn(
        "h-[16px] w-[16px] transition-colors duration-200",
        isActive ? "text-white/90" : "text-muted-foreground/50"
      )} />
      <span>{label}</span>
      {isActive && (
        <span className="absolute -bottom-[1px] left-1/2 -translate-x-1/2 w-5 h-[3px] rounded-full bg-primary shadow-sm shadow-primary/50" />
      )}
    </Link>
  );
}

function DesktopNav() {
  const pathname = usePathname();
  return (
    <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-1.5 bg-muted/30 rounded-full p-1 ring-1 ring-border/20" role="tablist">
      {navItems.map((item) => (
        <NavLink
          key={item.href}
          href={item.href}
          label={item.label}
          icon={item.icon}
          isActive={pathname.startsWith(item.href)}
        />
      ))}
    </div>
  );
}

function MobileNav({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex flex-col gap-1 p-3">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-gradient-to-r from-primary to-[oklch(0.6_0.15_220)] text-white shadow-lg shadow-primary/20"
                : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
            )}
            aria-current={isActive ? "page" : undefined}
          >
            <Icon className={cn(
              "h-[18px] w-[18px] shrink-0",
              isActive ? "text-white/80" : "text-muted-foreground/50"
            )} />
            <span>{item.label}</span>
            {isActive && (
              <span className="ml-auto flex h-2 w-2 rounded-full bg-white/60" />
            )}
          </Link>
        );
      })}
    </div>
  );
}

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-3">
      <nav
        className="relative flex h-14 items-center justify-between rounded-2xl bg-background/70 backdrop-blur-xl px-5 shadow-lg shadow-black/5 ring-1 ring-black/5 dark:shadow-black/20 dark:ring-white/5"
        aria-label="Main navigation"
      >
        <Link
          href="/upload"
          className="flex items-center gap-2.5 group shrink-0 z-10"
          aria-label="Talent Pool Home"
        >
          <div className="flex items-center justify-center size-9 rounded-xl bg-gradient-to-br from-primary to-[oklch(0.6_0.15_220)] text-white shadow-lg shadow-primary/30 transition-all duration-300 group-hover:shadow-primary/50 group-hover:scale-105 group-active:scale-95">
            <TalentLogo />
          </div>
          <span className="hidden sm:inline text-base tracking-tight">
            <span className="font-bold text-foreground">Talent</span>
            <span className="font-semibold bg-gradient-to-r from-primary to-[oklch(0.6_0.15_220)] bg-clip-text text-transparent">Pool</span>
          </span>
        </Link>

        <DesktopNav />

        <div className="flex items-center gap-2 z-10">
          <ThemeToggle />
          <Avatar className="size-8 ring-2 ring-border/30 hover:ring-primary/40 transition-all duration-200 cursor-pointer">
            <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/5 text-primary text-xs font-semibold">
              <User className="h-[14px] w-[14px]" />
            </AvatarFallback>
          </Avatar>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <Button
              variant="ghost"
              size="icon-sm"
              className="md:hidden text-muted-foreground hover:text-foreground"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-[18px] w-[18px]" />
            </Button>
            <SheetContent side="right" showCloseButton={false} className="w-72 p-0 border-l border-border/20">
              <SheetTitle className="sr-only">Navigation menu</SheetTitle>
              <div className="flex flex-col h-full">
                <div className="flex items-center justify-between px-5 h-14 border-b border-border/10">
                  <div className="flex items-center gap-2.5">
                    <div className="flex items-center justify-center size-7 rounded-lg bg-gradient-to-br from-primary to-[oklch(0.6_0.15_220)] text-white shadow-sm">
                      <TalentLogo />
                    </div>
                    <span className="font-semibold text-sm">
                      <span className="text-foreground">Talent</span>
                      <span className="bg-gradient-to-r from-primary to-[oklch(0.6_0.15_220)] bg-clip-text text-transparent">Pool</span>
                    </span>
                  </div>
                  <Button variant="ghost" size="icon-sm" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="text-muted-foreground hover:text-foreground">
                    <X className="h-[18px] w-[18px]" />
                  </Button>
                </div>
                <div className="flex-1 pt-2">
                  <MobileNav onNavigate={() => setMobileOpen(false)} />
                </div>
                <div className="p-5 border-t border-border/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      <span className="text-sm text-muted-foreground">Theme</span>
                    </div>
                    <ThemeToggle />
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </div>
  );
}
