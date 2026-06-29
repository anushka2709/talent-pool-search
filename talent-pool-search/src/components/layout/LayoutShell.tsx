"use client";

import { useRef, useState, useEffect } from "react";
import { Navbar } from "./Navbar";

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const headerRef = useRef<HTMLElement>(null);
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const height = entry.contentRect.height;
      if (height > 0) setHeaderHeight(height);
    });
    ro.observe(el);
    setHeaderHeight(el.getBoundingClientRect().height);
    return () => ro.disconnect();
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <header ref={headerRef} className="fixed inset-x-0 top-0 z-50">
        <Navbar />
      </header>
      <main style={{ paddingTop: headerHeight || 64 }} className="flex-1">
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>
    </div>
  );
}
