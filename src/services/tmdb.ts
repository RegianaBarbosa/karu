import { Drama, OriginTag } from '../types/karu';

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';
const CACHE_KEY = 'karu_tmdb_cache_v1';
const CACHE_TTL_MS = 1000 * 60 * 60 * 12;

interface TmdbShowResult {
  id: number;
  name: string;
  original_name: string;
  overview: string;
  first_air_date?: string;
  poster_path?: string | null;
  vote_average: number;
  vote_count: number;
  origin_country?: string[];
}

function mapCountryToOriginTag(countries?: string[]): OriginTag | null {
  if (!countries || countries.length === 0) return null;
  if (countries.includes('KR')) return 'K-Drama';
  if (countries.includes('CN') || countries.includes('HK')) return 'C-Drama';
  if (countries.includes('JP')) return 'J-Drama';
  if (countries.includes('TH') || countries.includes('TW')) return 'T-Drama';
  return null;
}

const ORIGIN_GRADIENTS: Record<OriginTag, [string, string, string]> = {
  'K-Drama': ['#2B123F', '#6C47FF', '#FF2E74'],
  'C-Drama': ['#1E1442', '#5B21B6', '#A78BFA'],
  'J-Drama': ['#1F1B2E', '#B45309', '#FFB800'],
  'T-Drama': ['#22143D', '#7C3AED', '#C4B5FD']
};

export function hasTmdbToken(): boolean {
  return Boolean(import.meta.env.VITE_TMDB_ACCESS_TOKEN);
}

/**
 * Busca títulos asiáticos no TMDB quando VITE_TMDB_ACCESS_TOKEN estiver configurado.
 * Aplica RN-001 (apenas origens asiáticas suportadas) e RN-007 (cache local resiliente).
 */
export async function searchTmdbAsianDramas(query: string): Promise<Drama[]> {
  const token = import.meta.env.VITE_TMDB_ACCESS_TOKEN;
  const trimmed = query.trim();
  if (!token || trimmed.length < 2) return [];

  const cacheRaw = localStorage.getItem(CACHE_KEY);
  const cache: Record<string, { ts: number; data: Drama[] }> = cacheRaw
    ? JSON.parse(cacheRaw)
    : {};
  const cacheEntry = cache[trimmed.toLowerCase()];
  if (cacheEntry && Date.now() - cacheEntry.ts < CACHE_TTL_MS) {
    return cacheEntry.data;
  }

  try {
    const url = `${TMDB_BASE}/search/tv?query=${encodeURIComponent(trimmed)}&language=pt-BR&include_adult=false`;
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      }
    });
    if (!response.ok) return [];

    const payload = (await response.json()) as { results?: TmdbShowResult[] };
    const mapped: Drama[] = (payload.results ?? [])
      .map((item): Drama | null => {
        const originTag = mapCountryToOriginTag(item.origin_country);
        if (!originTag) return null;
        const year = item.first_air_date
          ? Number(item.first_air_date.slice(0, 4))
          : 2024;

        return {
          id: `tmdb-${item.id}`,
          tmdbId: item.id,
          titlePt: item.name || item.original_name,
          originalTitle: item.original_name,
          originTag,
          year: Number.isNaN(year) ? 2024 : year,
          status: 'Finalizado',
          genres: ['Drama'],
          synopsis:
            item.overview ||
            'Sinopse em português ainda não disponível no TMDB.',
          totalEpisodes: 16,
          avgEpisodeMinutes: 60,
          rating: Math.max(0.5, Math.min(5, Math.round((item.vote_average / 2) * 2) / 2)),
          ratingsCount: item.vote_count,
          streamingOn: ['TMDB'],
          posterGradient: ORIGIN_GRADIENTS[originTag],
          posterAccent: '#FFB800',
          posterUrl: item.poster_path
            ? `${TMDB_IMAGE_BASE}${item.poster_path}`
            : undefined,
          sealCounts: {
            conforto: 0,
            ost_impecavel: 0,
            plot_twist: 0,
            ressaca_dorameira: 0
          },
          episodes: Array.from({ length: 16 }, (_, idx) => ({
            number: idx + 1,
            title: `Episódio ${idx + 1}`,
            durationMinutes: 60
          }))
        };
      })
      .filter((d): d is Drama => d !== null);

    cache[trimmed.toLowerCase()] = { ts: Date.now(), data: mapped };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    return mapped;
  } catch {
    return [];
  }
}
