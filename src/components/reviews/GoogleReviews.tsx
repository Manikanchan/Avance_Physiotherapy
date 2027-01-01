import { getGoogleReviews } from "@/lib/google-reviews";
import { ReviewsShowcase } from "./ReviewsShowcase";

export async function GoogleReviews() {
  const data = await getGoogleReviews();
  return <ReviewsShowcase data={data} />;
}

export function GoogleReviewsFallback() {
  return (
    <section className="border-t border-[#e8e0f0] bg-[#f7f4fa] py-10">
      <div className="container-narrow px-4 sm:px-8 lg:px-12">
        <div className="h-8 w-48 animate-pulse rounded bg-[#e8e0f0]" />
        <div className="mt-6 flex gap-4 overflow-hidden">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-[7.5rem] w-[26rem] shrink-0 animate-pulse rounded-2xl bg-white/70"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
