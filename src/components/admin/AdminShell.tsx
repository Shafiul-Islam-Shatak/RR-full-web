"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { ExternalLink, FolderTree, LayoutDashboard, LogOut, Menu, Package, Settings, ShoppingCart, TicketPercent, X } from "lucide-react";
import { LogoMark } from "@/components/store/Logo";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function NavLinks(props: { onNavigate?: () => void }) {
  return (
    <Suspense fallback={<NavList pathname="" {...props} />}>
      <ActiveNavLinks {...props} />
    </Suspense>
  );
}

function ActiveNavLinks(props: { onNavigate?: () => void }) {
  return <NavList pathname={usePathname()} {...props} />;
}

function NavList({ onNavigate, pathname }: { onNavigate?: () => void; pathname: string }) {
  return (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
              active ? "bg-rose text-white" : "text-ink-soft hover:bg-blush hover:text-ink"
            }`}
          >
            <Icon className="h-4.5 w-4.5" aria-hidden /> {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ children, logout }: { children: React.ReactNode; logout: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const footer = (
    <div className="mt-auto space-y-1 border-t border-line pt-4">
      <Link href="/" target="_blank" className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-ink-soft hover:bg-blush">
        <ExternalLink className="h-4.5 w-4.5" aria-hidden /> View store
      </Link>
      <form action={logout}>
        <button type="submit" className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-ink-soft hover:bg-blush">
          <LogOut className="h-4.5 w-4.5" aria-hidden /> Log out
        </button>
      </form>
    </div>
  );
  const brand = (
    <Link href="/admin" className="mb-6 flex items-center gap-2.5 px-2">
      <LogoMark className="h-8 w-8" />
      <span className="leading-tight">
        <span className="block font-display text-base font-semibold">Ruper Rahossho</span>
        <span className="block text-xs text-ink-soft">Admin panel</span>
      </span>
    </Link>
  );

  return (
    <div className="flex min-h-screen bg-[#f7f3f0]">
      <aside className="no-print sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-white p-4 lg:flex">
        {brand}
        <NavLinks />
        {footer}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" className="absolute inset-0 bg-ink/40" aria-label="Close menu" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white p-4">
            <div className="flex items-start justify-between">
              {brand}
              <button type="button" onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-blush" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavLinks onNavigate={() => setOpen(false)} />
            {footer}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="-ml-2 flex h-11 w-11 items-center justify-center rounded-full hover:bg-blush" aria-label="Open menu">
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display font-semibold">Admin</span>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
