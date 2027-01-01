// Supabase Edge Function: tmdb-proxy
// Proxy seguro para API v3 do TMDB mantendo TMDB_ACCESS_TOKEN apenas no servidor (ERS 5.3, RN-001).

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

type OriginTag = 'K-Drama' | 'C-Drama' | 'J-Drama' | 'T-Drama';

function mapCountryToOriginTag(countries?: string[]): OriginTag | null {
  if (!countries || countries.length === 0) return null;
  if (countries.includes('KR')) return 'K-Drama';
  if (countries.includes('CN') || countries.includes('HK')) return 'C-Drama';
  if (countries.includes('JP')) return 'J-Drama';
  if (countries.includes('TH') || countries.includes('TW')) return 'T-Drama';
  return null;
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  const token = Deno.env.get('TMDB_ACCESS_TOKEN');
  if (!token) {
    return new Response(
      JSON.stringify({
        error: 'Chave TMDB_ACCESS_TOKEN não configurada no servidor.'
      }),
      { status: 503, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }

  try {
    const url = new URL(req.url);
    const query = url.searchParams.get('q')?.trim() ?? '';

    if (query.length < 2) {
      return new Response(
        JSON.stringify({ results: [] }),
        { status: 200, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const tmdbRes = await fetch(
      `${TMDB_BASE}/search/tv?query=${encodeURIComponent(query)}&language=pt-BR&include_adult=false`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json'
        }
      }
    );

    if (!tmdbRes.ok) {
      return new Response(
        JSON.stringify({ error: 'Falha ao consultar o TMDB.' }),
        { status: 502, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }

    const data = await tmdbRes.json();
    const results = (data.results ?? [])
      .map((item: Record<string, unknown>) => {
        const originTag = mapCountryToOriginTag(item.origin_country as string[] | undefined);
        if (!originTag) return null;
        const firstAir = String(item.first_air_date ?? '');
        const year = firstAir ? Number(firstAir.slice(0, 4)) : 2024;
        return {
          tmdbId: item.id,
          titlePt: item.name || item.original_name,
          originalTitle: item.original_name,
          originTag,
          year: Number.isNaN(year) ? 2024 : year,
          synopsis: item.overview || 'Sinopse em português ainda não disponível no TMDB.',
          rating: Math.max(
            0.5,
            Math.min(5, Math.round((Number(item.vote_average ?? 0) / 2) * 2) / 2)
          ),
          ratingsCount: Number(item.vote_count ?? 0),
          posterUrl: item.poster_path ? `${TMDB_IMAGE_BASE}${item.poster_path}` : undefined
        };
      })
      .filter(Boolean);

    return new Response(JSON.stringify({ results }), {
      status: 200,
      headers: {
        ...CORS_HEADERS,
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=3600'
      }
    });
  } catch {
    return new Response(
      JSON.stringify({ error: 'Erro interno no proxy TMDB.' }),
      { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  }
});
