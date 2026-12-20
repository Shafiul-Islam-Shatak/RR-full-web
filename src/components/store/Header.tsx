"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { cartCount, useCart, useHydrated } from "@/lib/cart-store";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop All" },
  { href: "/shop?sort=popular", label: "Best Sellers" },
  { href: "/track", label: "Track Order" },
];

function DesktopNav() {
  const pathname = usePathname();
  return (
    <nav className="ml-10 hidden items-center gap-1 lg:flex" aria-label="Main">
      {NAV.map((n) => {
        const active = n.href === "/" ? pathname === "/" : n.href === "/shop" ? pathname === "/shop" : pathname.startsWith(n.href.split("?")[0]) && !n.href.includes("?");
        return (
          <Link
            key={n.href}
            href={n.href}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${active ? "text-rose" : "text-ink-soft hover:text-ink"}`}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Header({ logo }: { logo: React.ReactNode }) {
  const items = useCart((s) => s.items);
  const openDrawer = useCart((s) => s.openDrawer);
  const hydrated = useHydrated();
  const count = hydrated ? cartCount(items) : 0;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const router = useRouter();

  function onSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q")?.toString().trim();
    setSearchOpen(false);
    setMenuOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-cream/85 backdrop-blur-md">
      <div className="container-x flex h-16 items-center gap-3 lg:h-20">
        <button
          type="button"
          className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-blush lg:hidden"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </button>

        {logo}

        <Suspense fallback={<div className="ml-10 hidden lg:block" />}>
          <DesktopNav />
        </Suspense>

        <div className="ml-auto flex items-center gap-1">
          <form onSubmit={onSearch} className="relative hidden md:block" role="search">
            <label htmlFor="header-search" className="sr-only">Search products</label>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden />
            <input
              id="header-search"
              name="q"
              type="search"
              placeholder="Search serum, cream, sunscreen…"
              className="h-11 w-64 rounded-full border border-line bg-white pl-10 pr-4 text-sm placeholder:text-ink-soft/70 focus:border-rose focus:outline-none focus:ring-2 focus:ring-rose/20 lg:w-72"
            />
          </form>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-blush md:hidden"
            aria-label="Search"
            onClick={() => setSearchOpen((v) => !v)}
          >
            <Search className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={openDrawer}
            className="relative flex h-11 w-11 items-center justify-center rounded-full hover:bg-blush"
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose px-1 text-[11px] font-semibold text-white">
                {count}
              </span>
            )}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={onSearch} className="container-x pb-3 md:hidden" role="search">
          <label htmlFor="mobile-search" className="sr-only">Search products</label>
          <input id="mobile-search" name="q" type="search" autoFocus placeholder="Search products…" className="field rounded-full" />
        </form>
      )}

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-ink/40" onClick={() => setMenuOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[82%] max-w-sm flex-col bg-cream p-5 shadow-xl">
            <div className="flex items-center justify-between">
              {logo}
              <button type="button" onClick={() => setMenuOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-blush" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={onSearch} className="mt-6" role="search">
              <label htmlFor="menu-search" className="sr-only">Search products</label>
              <input id="menu-search" name="q" type="search" placeholder="Search products…" className="field rounded-full" />
            </form>
            <nav className="mt-6 flex flex-col" aria-label="Mobile">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-line py-4 text-base font-medium text-ink"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
}
