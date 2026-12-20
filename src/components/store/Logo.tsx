import Image from "next/image";
import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <defs>
        <linearGradient id="rr-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b5577a" />
          <stop offset="1" stopColor="#6e2a41" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="20" fill="url(#rr-g)" />
      <path d="M20 8c5 6.5 8 10.6 8 14.6A8 8 0 0 1 12 22.6C12 18.6 15 14.5 20 8Z" fill="#fbf7f4" opacity=".95" />
      <path d="M17.2 21.5c.4 2.6 2 4.2 4.6 4.6" stroke="#8e3b55" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/**
 * Shop logo linking home. `src` is the logo uploaded in Settings (falls back to the built-in mark);
 * `showName` keeps the shop name beside it (turn off when the uploaded logo already contains the name).
 */
export function Logo({ light = false, src, showName = true }: { light?: boolean; src?: string; showName?: boolean }) {
  const withName = showName || !src;
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Ruper Rahossho home">
      {src ? (
        <Image
          src={src}
          alt=""
          width={200}
          height={48}
          priority
          unoptimized={src.endsWith(".svg")}
          className={`w-auto object-contain ${withName ? "h-10 max-w-10" : "h-10 max-w-[180px] lg:h-12"}`}
        />
      ) : (
        <LogoMark />
      )}
      {withName && <span className="flex flex-col leading-none">
        <span className={`font-display text-xl font-semibold tracking-tight ${light ? "text-white" : "text-ink"}`}>
          Ruper Rahossho
        </span>
        <span className={`font-bn text-[12px] ${light ? "text-white/70" : "text-ink-soft"}`}>রূপের রহস্য</span>
      </span>}
    </Link>
  );
}
