import { Suspense } from "react";
import { NoticeBanner } from "@/components/notices/NoticeBanner";
import {
  GoogleReviews,
  GoogleReviewsFallback,
} from "@/components/reviews/GoogleReviews";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { MobileHudDock } from "./MobileHudDock";

export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-grid-wash relative flex min-h-full flex-1 flex-col">
      <Header />
      <NoticeBanner />
      <main className="relative flex-1 pb-[5.75rem] md:pb-0">{children}</main>
      <Suspense fallback={<GoogleReviewsFallback />}>
        <GoogleReviews />
      </Suspense>
      <Footer />
      <MobileHudDock />
    </div>
  );
}
