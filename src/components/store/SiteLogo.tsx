import { getSettings } from "@/lib/data";
import { Logo } from "./Logo";

/** The header logo with the image and name choice from Settings. Render inside <Suspense> (it reads the DB). */
export async function SiteLogo() {
  const s = await getSettings();
  return <Logo src={s.logo || undefined} showName={s.showStoreNameWithLogo ?? true} />;
}

/** Same size as the logo, shown for a moment while settings load, so the header does not jump. */
export function SiteLogoPlaceholder() {
  return <span className="block h-10 w-40 shrink-0" aria-hidden />;
}
