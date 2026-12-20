import { Suspense } from "react";
import { Header } from "@/components/store/Header";
import { AnnouncementBar, Footer, FooterFallback } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import { SiteLogo, SiteLogoPlaceholder } from "@/components/store/SiteLogo";

export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Suspense fallback={<div className="h-8 bg-rose-dark sm:h-9" />}>
        <AnnouncementBar />
      </Suspense>
      <Header
        logo={
          <Suspense fallback={<SiteLogoPlaceholder />}>
            <SiteLogo />
          </Suspense>
        }
      />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Suspense fallback={<FooterFallback />}>
        <Footer />
      </Suspense>
      <CartDrawer />
    </>
  );
}
