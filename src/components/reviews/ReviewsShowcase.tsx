"use client";

import type { GoogleReview, GoogleReviewsPayload } from "@/lib/google-reviews";

function GoogleG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
      />
    </svg>
  );
}

function StarRow({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return (
    <span className="inline-flex gap-[2px]" aria-label={`${rating} out of 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className="h-3 w-3"
          aria-hidden
        >
          <path
            d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.1l-4.94 2.6.94-5.5-4-3.9 5.53-.8L10 1.5z"
            fill={i < full ? "#F5B301" : "none"}
            stroke={i < full ? "#F5B301" : "#D4CBE0"}
            strokeWidth="1.2"
          />
        </svg>
      ))}
    </span>
  );
}

function MarqueeCard({ review }: { review: GoogleReview }) {
  const text =
    review.text.length > 155
      ? `${review.text.slice(0, 152).trim()}…`
      : review.text;

  return (
    <article className="reviews-card relative flex w-[min(88vw,26.5rem)] shrink-0 flex-col justify-between overflow-hidden rounded-2xl bg-[#fcfbfd] px-5 py-4">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c9b0ef]/55 to-transparent"
        aria-hidden
      />
      <div
        className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full bg-gradient-to-b from-[#5eead4] via-[#6b2fb5]/50 to-transparent"
        aria-hidden
      />

      <p className="pl-3 font-display text-[0.95rem] leading-[1.45] tracking-[-0.015em] text-[#2a2138]">
        <span className="mr-1 text-[#6b2fb5]/35" aria-hidden>
          “
        </span>
        {text}
      </p>

      <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[#ebe4f3] pt-3 pl-3">
        <div className="min-w-0">
          <p className="truncate text-[0.8rem] font-semibold tracking-[-0.01em] text-[#1a1228]">
            {review.author}
          </p>
          <p className="mt-0.5 truncate text-[0.68rem] text-[#7a6e8c]">
            {review.relativeTime ? `${review.relativeTime} · ` : ""}
            Google
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <StarRow rating={review.rating} />
          <GoogleG className="h-3.5 w-3.5 opacity-90" />
        </div>
      </div>
    </article>
  );
}

function MarqueeTrack({ reviews }: { reviews: GoogleReview[] }) {
  const loop = [...reviews, ...reviews];
  return (
    <div className="reviews-marquee-track flex w-max gap-4 pr-4">
      {loop.map((review, i) => (
        <MarqueeCard key={`${review.id}-${i}`} review={review} />
      ))}
    </div>
  );
}

export function ReviewsShowcase({ data }: { data: GoogleReviewsPayload }) {
  const reviews = data.reviews;
  if (reviews.length === 0) return null;

  const rating = data.rating;
  const total = data.total;

  return (
    <section className="relative border-t border-[#e8e0f0] bg-[#f7f4fa] py-9 sm:py-12">
      <div className="container-narrow px-4 sm:px-8 lg:px-12">
        <div className="mb-5 flex flex-col gap-4 sm:mb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <GoogleG className="h-4 w-4" />
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-[#8a7a9c]">
                Verified on Google
              </p>
            </div>

            <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              {rating != null ? (
                <span className="font-display text-[2.5rem] leading-none tracking-[-0.045em] text-[#140c22] sm:text-[2.35rem]">
                  {rating.toFixed(1)}
                </span>
              ) : null}
              <div className="pb-1">
                {rating != null ? <StarRow rating={rating} /> : null}
                <p className="mt-1 text-[0.8rem] text-[#6d617f]">
                  {total != null
                    ? `${total} patient reviews for Avance Physiotherapy`
                    : "Patient reviews for Avance Physiotherapy"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 pb-0.5 text-[0.8rem] sm:gap-5">
            <a
              href={data.writeReviewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="tap-smooth inline-flex min-h-10 items-center rounded-full bg-[#6b2fb5] px-4 text-[0.78rem] font-semibold text-white shadow-[0_8px_20px_rgba(107,47,181,0.25)] sm:min-h-0 sm:rounded-none sm:bg-transparent sm:px-0 sm:font-medium sm:text-[#6b2fb5] sm:shadow-none sm:hover:text-[#4a1f70]"
            >
              Write a review
            </a>
            <span className="hidden h-3 w-px bg-[#d8cee6] sm:block" aria-hidden />
            <a
              href={data.reviewsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6d617f] transition hover:text-[#140c22]"
            >
              Read all on Google
            </a>
          </div>
        </div>

        <div className="reviews-marquee relative">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-10 bg-gradient-to-r from-[#f7f4fa] via-[#f7f4fa]/85 to-transparent sm:w-16"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-10 bg-gradient-to-l from-[#f7f4fa] via-[#f7f4fa]/85 to-transparent sm:w-16"
            aria-hidden
          />
          <div className="reviews-marquee-viewport overflow-hidden">
            <MarqueeTrack reviews={reviews} />
          </div>
        </div>
      </div>
    </section>
  );
}
