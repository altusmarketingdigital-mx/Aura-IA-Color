import { Request, Response } from 'express';

interface GoogleReviewItem {
  author_name: string;
  rating: number;
  relative_time_description: string;
  text: string;
  profile_photo_url?: string;
}

interface CachedReviews {
  rating: number | null;
  totalReviews: number;
  reviews: GoogleReviewItem[];
  expiresAt: number;
}

let cache: CachedReviews | null = null;
const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 horas

export const getGoogleReviews = async (_req: Request, res: Response) => {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;

  if (!apiKey || !placeId) {
    return res.json({
      success: true,
      configured: false,
      rating: null,
      totalReviews: 0,
      reviews: [],
    });
  }

  if (cache && cache.expiresAt > Date.now()) {
    return res.json({
      success: true,
      configured: true,
      rating: cache.rating,
      totalReviews: cache.totalReviews,
      reviews: cache.reviews,
    });
  }

  try {
    const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(
      placeId
    )}?languageCode=es`;

    const response = await fetch(url, {
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'id,displayName,rating,userRatingCount,reviews',
      },
    });

    const data = (await response.json()) as {
      rating?: number;
      userRatingCount?: number;
      reviews?: Array<{
        rating?: number;
        relativePublishTimeDescription?: string;
        text?: { text?: string };
        authorAttribution?: { displayName?: string; photoUri?: string };
      }>;
      error?: { message?: string };
    };

    if (!response.ok || data.error) {
      return res.status(502).json({
        success: false,
        error: data.error?.message || 'Error al consultar Places API (New).',
      });
    }

    const reviews: GoogleReviewItem[] = (Array.isArray(data.reviews) ? data.reviews : []).map((r) => ({
      author_name: r.authorAttribution?.displayName || 'Cliente de Google',
      rating: r.rating || 5,
      relative_time_description: r.relativePublishTimeDescription || 'Reciente',
      text: r.text?.text || '',
      profile_photo_url: r.authorAttribution?.photoUri,
    }));

    cache = {
      rating: data.rating ?? null,
      totalReviews: data.userRatingCount ?? reviews.length,
      reviews,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };

    return res.json({
      success: true,
      configured: true,
      rating: cache.rating,
      totalReviews: cache.totalReviews,
      reviews: cache.reviews,
    });
  } catch (error) {
    console.error('Error al consultar Google Places:', error);
    return res.status(500).json({
      success: false,
      error: 'No se pudieron obtener las reseñas de Google Maps.',
    });
  }
};
