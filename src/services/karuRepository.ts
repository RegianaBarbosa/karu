import { supabase } from '../lib/supabase';
import { Drama, ListStatus, SealId, UserDramaState } from '../types/karu';

/**
 * Garante que o título existe na tabela `public.titles` e retorna seu UUID.
 */
async function resolveTitleUuid(drama: Drama): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase
    .from('titles')
    .select('id')
    .eq('slug', drama.id)
    .maybeSingle();

  return data?.id ?? null;
}

export async function syncUserListStatus(
  userId: string,
  drama: Drama,
  status: ListStatus
): Promise<void> {
  if (!supabase) return;
  const titleId = await resolveTitleUuid(drama);
  if (!titleId) return;

  await supabase.from('user_titles').upsert(
    {
      user_id: userId,
      title_id: titleId,
      list_status: status,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'user_id,title_id' }
  );
}

export async function syncEpisodeToggle(
  userId: string,
  drama: Drama,
  episodeNumber: number,
  watched: boolean
): Promise<void> {
  if (!supabase) return;
  const titleId = await resolveTitleUuid(drama);
  if (!titleId) return;

  if (watched) {
    await supabase.from('episode_progress').upsert(
      {
        user_id: userId,
        title_id: titleId,
        episode_number: episodeNumber
      },
      { onConflict: 'user_id,title_id,episode_number' }
    );
  } else {
    await supabase
      .from('episode_progress')
      .delete()
      .eq('user_id', userId)
      .eq('title_id', titleId)
      .eq('episode_number', episodeNumber);
  }
}

export async function syncReviewToSupabase(
  userId: string,
  drama: Drama,
  rating: number,
  body: string,
  hasSpoiler: boolean,
  seals: SealId[]
): Promise<void> {
  if (!supabase) return;
  const titleId = await resolveTitleUuid(drama);
  if (!titleId) return;

  await supabase.from('reviews').upsert(
    {
      user_id: userId,
      title_id: titleId,
      rating,
      body,
      has_spoiler: hasSpoiler,
      seals,
      updated_at: new Date().toISOString()
    },
    { onConflict: 'user_id,title_id' }
  );
}

export async function syncReactionToSupabase(
  userId: string,
  drama: Drama,
  episodeNumber: number,
  emoji: string,
  body: string,
  hasSpoiler: boolean
): Promise<void> {
  if (!supabase) return;
  const titleId = await resolveTitleUuid(drama);
  if (!titleId) return;

  await supabase.from('episode_reactions').insert({
    user_id: userId,
    title_id: titleId,
    episode_number: episodeNumber,
    emoji,
    body,
    has_spoiler: hasSpoiler
  });
}

export async function fetchUserListFromSupabase(
  userId: string
): Promise<Record<string, UserDramaState> | null> {
  if (!supabase) return null;

  const [{ data: listRows, error: listErr }, { data: epRows }, { data: sealRows }] =
    await Promise.all([
      supabase
        .from('user_titles')
        .select('list_status, my_rating, updated_at, titles!inner(slug)')
        .eq('user_id', userId),
      supabase
        .from('episode_progress')
        .select('episode_number, titles!inner(slug)')
        .eq('user_id', userId),
      supabase
        .from('title_seal_votes')
        .select('seal_id, titles!inner(slug)')
        .eq('user_id', userId)
    ]);

  if (listErr || !listRows || listRows.length === 0) return null;

  const map: Record<string, UserDramaState> = {};

  for (const row of listRows as unknown as Array<{
    list_status: ListStatus;
    my_rating?: number;
    updated_at: string;
    titles: { slug: string };
  }>) {
    map[row.titles.slug] = {
      status: row.list_status,
      watchedEpisodes: [],
      myRating: row.my_rating ?? undefined,
      mySeals: [],
      updatedAt: 'Sincronizado'
    };
  }

  for (const ep of (epRows ?? []) as unknown as Array<{
    episode_number: number;
    titles: { slug: string };
  }>) {
    if (map[ep.titles.slug]) {
      map[ep.titles.slug].watchedEpisodes.push(ep.episode_number);
    }
  }

  for (const seal of (sealRows ?? []) as unknown as Array<{
    seal_id: SealId;
    titles: { slug: string };
  }>) {
    if (map[seal.titles.slug]) {
      map[seal.titles.slug].mySeals.push(seal.seal_id);
    }
  }

  return map;
}
