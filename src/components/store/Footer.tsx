import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/data";
import { Logo } from "./Logo";

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3Z" />
    </svg>
  );
}

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export async function Footer() {
  const s = await getSettings();
  return (
    <footer className="mt-20 bg-ink text-white/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo light src={s.logo || undefined} showName={s.showStoreNameWithLogo ?? true} />
          <p className="max-w-xs text-sm leading-relaxed text-white/70">{s.tagline}</p>
          <div className="flex gap-2">
            {s.facebookUrl && (
              <a href={s.facebookUrl} target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Facebook page">
                <FacebookIcon className="h-5 w-5" />
              </a>
            )}
            {s.instagramUrl && (
              <a href={s.instagramUrl} target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Instagram">
                <InstagramIcon className="h-5 w-5" />
              </a>
            )}
          </div>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Shop</h2>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/shop">All products</Link></li>
            <li><Link className="hover:text-white" href="/shop?sort=popular">Best sellers</Link></li>
            <li><Link className="hover:text-white" href="/shop?sort=newest">New arrivals</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Help</h2>
          <ul className="space-y-2.5 text-sm">
            <li><Link className="hover:text-white" href="/track">Track your order</Link></li>
            <li><Link className="hover:text-white" href="/cart">Your cart</Link></li>
            <li>Inside Dhaka delivery ৳{s.deliveryDhaka}</li>
            <li>Outside Dhaka delivery ৳{s.deliveryOutside}</li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Contact</h2>
          <ul className="space-y-3 text-sm">
            {s.phone && (
              <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0" aria-hidden /><a href={`tel:${s.phone}`} className="hover:text-white">{s.phone}</a></li>
            )}
            {s.email && (
              <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0" aria-hidden /><a href={`mailto:${s.email}`} className="hover:text-white">{s.email}</a></li>
            )}
            {s.address && (
              <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /><span>{s.address}</span></li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {s.storeName}. All rights reserved.</p>
          <p>Cash on Delivery · bKash · Nagad</p>
        </div>
      </div>
    </footer>
  );
}

export function FooterFallback() {
  return <footer className="mt-20 h-72 bg-ink" aria-hidden />;
}

export async function AnnouncementBar() {
  const s = await getSettings();
  if (!s.announcement) return null;
  return (
    <div className="bg-rose-dark px-4 py-2 text-center text-xs font-medium text-white sm:text-sm">{s.announcement}</div>
  );
}
