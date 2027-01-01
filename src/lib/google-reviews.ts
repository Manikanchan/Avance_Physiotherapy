import { clinic } from "@/lib/clinic";
import { googleReviewsSeed } from "@/lib/google-reviews-seed";

export type GoogleReview = {
  id: string;
  author: string;
  rating: number;
  text: string;
  relativeTime: string;
  profileUrl?: string;
  photoUrl?: string;
};

export type GoogleReviewsPayload = {
  name: string;
  rating: number | null;
  total: number | null;
  mapsUrl: string;
  writeReviewUrl: string;
  reviewsUrl: string;
  reviews: GoogleReview[];
  source: "google" | "fallback";
};

const PLACE_ID =
  process.env.GOOGLE_PLACE_ID?.trim() ||
  process.env.NEXT_PUBLIC_GOOGLE_PLACE_ID?.trim() ||
  clinic.googlePlaceId;

export function googleMapsUrl(placeId = PLACE_ID) {
  return `https://www.google.com/maps/place/?q=place_id:${placeId}`;
}

export function googleWriteReviewUrl(placeId = PLACE_ID) {
  return `https://search.google.com/local/writereview?placeid=${placeId}`;
}

function fallbackPayload(): GoogleReviewsPayload {
  return {
    name: clinic.name,
    rating: 5,
    total: googleReviewsSeed.length,
    mapsUrl: googleMapsUrl(),
    writeReviewUrl: googleWriteReviewUrl(),
    reviewsUrl: googleMapsUrl(),
    reviews: googleReviewsSeed,
    source: "fallback",
  };
}

type PlacesNewReview = {
  name?: string;
  rating?: number;
  text?: { text?: string };
  relativePublishTimeDescription?: string;
  publishTime?: string;
  authorAttribution?: {
    displayName?: string;
    uri?: string;
    photoUri?: string;
  };
};

type PlacesNewDetails = {
  displayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  googleMapsLinks?: {
    placeUri?: string;
    writeAReviewUri?: string;
    reviewsUri?: string;
  };
  reviews?: PlacesNewReview[];
  error?: { message?: string; status?: string };
};

/**
 * Live Google place rating + reviews via Places API (New).
 * Note: Google often returns rating/count but omits the `reviews[]` array
 * for some listings; write/view URLs still come from the API when available.
 */
export async function getGoogleReviews(): Promise<GoogleReviewsPayload> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY?.trim();
  if (!apiKey || !PLACE_ID) {
    return fallbackPayload();
  }

  const resource = `https://places.googleapis.com/v1/places/${encodeURIComponent(PLACE_ID)}?languageCode=en&regionCode=IN`;
  const fieldMask = [
    "id",
    "displayName",
    "rating",
    "userRatingCount",
    "googleMapsUri",
    "googleMapsLinks",
    "reviews",
    "reviewSummary",
  ].join(",");

  try {
    const res = await fetch(resource, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": fieldMask,
      },
      next: { revalidate: 60 * 60 * 12 },
    });

    const data = (await res.json()) as PlacesNewDetails;

    if (!res.ok) {
      console.warn(
        "[google-reviews]",
        res.status,
        data.error?.message ?? data.error?.status ?? "request failed",
      );
      return fallbackPayload();
    }

    const reviews = (data.reviews ?? [])
      .filter(
        (r) =>
          r.authorAttribution?.displayName &&
          (r.text?.text?.trim() || typeof r.rating === "number"),
      )
      .map((r, i) => ({
        id:
          r.name ??
          `${r.publishTime ?? i}-${r.authorAttribution!.displayName}`,
        author: r.authorAttribution!.displayName!.trim(),
        rating: Math.min(5, Math.max(0, Number(r.rating) || 0)),
        text: (r.text?.text ?? "").trim(),
        relativeTime: r.relativePublishTimeDescription ?? "",
        profileUrl: r.authorAttribution?.uri,
        photoUrl: r.authorAttribution?.photoUri,
      }));

    const links = data.googleMapsLinks;

    return {
      name: data.displayName?.text ?? clinic.name,
      rating: typeof data.rating === "number" ? data.rating : null,
      total:
        typeof data.userRatingCount === "number" ? data.userRatingCount : null,
      mapsUrl: links?.placeUri ?? data.googleMapsUri ?? googleMapsUrl(),
      writeReviewUrl: links?.writeAReviewUri ?? googleWriteReviewUrl(),
      reviewsUrl: links?.reviewsUri ?? links?.placeUri ?? googleMapsUrl(),
      // Places API often omits review text for this listing — use curated Google reviews.
      reviews: reviews.length > 0 ? reviews : googleReviewsSeed,
      source: "google",
    };
  } catch (err) {
    console.warn("[google-reviews] fetch failed", err);
    return fallbackPayload();
  }
}
