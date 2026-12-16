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
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${encodeURIComponent(
      placeId
    )}&fields=name,rating,user_ratings_total,reviews&language=es&key=${encodeURIComponent(apiKey)}`;

    const response = await fetch(url);
    const data = (await response.json()) as {
      status?: string;
      result?: {
        rating?: number;
        user_ratings_total?: number;
        reviews?: GoogleReviewItem[];
      };
    };

    if (data.status !== 'OK' || !data.result) {
      return res.status(502).json({
        success: false,
        error: `Google Places respondió con estado: ${data.status || 'DESCONOCIDO'}`,
      });
    }

    const reviews = Array.isArray(data.result.reviews) ? data.result.reviews : [];
    cache = {
      rating: data.result.rating ?? null,
      totalReviews: data.result.user_ratings_total ?? reviews.length,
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
