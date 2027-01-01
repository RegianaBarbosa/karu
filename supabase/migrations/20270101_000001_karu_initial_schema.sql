-- Karu — Schema Inicial Postgres + Row Level Security (ERS v1.1.0)
-- Compatível com Supabase Postgres 15+

create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. Perfis de Usuários (RF-001 a RF-007)
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-zA-Z0-9_]{3,24}$'),
  display_name text not null,
  avatar_url text,
  bio text default '',
  theme_preference text not null default 'dark' check (theme_preference in ('light', 'dark')),
  favorite_origins text[] not null default array['K-Drama']::text[],
  role text not null default 'member' check (role in ('member', 'curator', 'moderator')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 2. Catálogo Asiático + Curadoria Karu (RF-008 a RF-013, RN-001, RN-007)
-- ============================================================================
create table if not exists public.titles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  tmdb_id integer not null unique,
  title_pt text not null,
  original_title text not null,
  origin_tag text not null check (origin_tag in ('K-Drama', 'C-Drama', 'J-Drama', 'T-Drama')),
  year integer not null,
  status text not null default 'Finalizado' check (status in ('Finalizado', 'Em exibição')),
  genres text[] not null default '{}',
  synopsis text not null default '',
  total_episodes integer not null default 16 check (total_episodes > 0),
  avg_episode_minutes integer not null default 60 check (avg_episode_minutes > 0),
  poster_url text,
  backdrop_url text,
  streaming_on text[] not null default '{}',
  is_featured boolean not null default false,
  trending_rank integer,
  tmdb_synced_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists idx_titles_origin_tag on public.titles (origin_tag);
create index if not exists idx_titles_trending on public.titles (trending_rank) where trending_rank is not null;

-- ============================================================================
-- 3. Minha Lista e Progresso de Episódios (RF-014 a RF-021, RN-003, RN-004)
-- ============================================================================
create table if not exists public.user_titles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title_id uuid not null references public.titles (id) on delete cascade,
  list_status text not null check (
    list_status in ('assistindo', 'quero_assistir', 'concluido', 'pausado', 'abandonado')
  ),
  my_rating numeric(2, 1) check (my_rating >= 0.5 and my_rating <= 5.0),
  updated_at timestamptz not null default now(),
  unique (user_id, title_id)
);

create index if not exists idx_user_titles_user on public.user_titles (user_id, list_status);

create table if not exists public.episode_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title_id uuid not null references public.titles (id) on delete cascade,
  episode_number integer not null check (episode_number > 0),
  watched_at timestamptz not null default now(),
  unique (user_id, title_id, episode_number)
);

create index if not exists idx_episode_progress_user_title on public.episode_progress (user_id, title_id);

-- ============================================================================
-- 4. Selos Curativos, Avaliações e Reações Anti-Spoiler (RF-023 a RF-030)
-- ============================================================================
create table if not exists public.title_seal_votes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title_id uuid not null references public.titles (id) on delete cascade,
  seal_id text not null check (
    seal_id in ('conforto', 'ost_impecavel', 'plot_twist', 'ressaca_dorameira')
  ),
  created_at timestamptz not null default now(),
  unique (user_id, title_id, seal_id)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title_id uuid not null references public.titles (id) on delete cascade,
  rating numeric(2, 1) not null check (rating >= 0.5 and rating <= 5.0),
  body text not null default '',
  has_spoiler boolean not null default false,
  seals text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, title_id)
);

create index if not exists idx_reviews_title on public.reviews (title_id, created_at desc);

create table if not exists public.episode_reactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title_id uuid not null references public.titles (id) on delete cascade,
  episode_number integer not null check (episode_number > 0),
  emoji text not null default '🥹',
  body text not null check (char_length(body) >= 3 and char_length(body) <= 500),
  has_spoiler boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_reactions_title_ep on public.episode_reactions (title_id, episode_number, created_at desc);

-- ============================================================================
-- 5. Listas Personalizadas, Comunidade, Notificações e Denúncias
-- ============================================================================
create table if not exists public.custom_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 2 and 80),
  description text not null default '',
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.custom_list_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.custom_lists (id) on delete cascade,
  title_id uuid not null references public.titles (id) on delete cascade,
  position integer not null default 0,
  unique (list_id, title_id)
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles (id) on delete cascade,
  following_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null check (type in ('seguidor', 'curtida', 'episodio', 'conquista')),
  title text not null,
  body text not null,
  drama_slug text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications (user_id, read, created_at desc);

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('review', 'reaction', 'profile')),
  target_id uuid not null,
  reason text not null check (reason in ('spoiler_sem_aviso', 'assedio', 'spam', 'conteudo_improprio')),
  status text not null default 'aberta' check (status in ('aberta', 'resolvida', 'descartada')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 6. Trigger: criar perfil automaticamente no cadastro (auth.users)
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_handle text;
begin
  base_handle := regexp_replace(
    lower(coalesce(new.raw_user_meta_data ->> 'handle', split_part(new.email, '@', 1))),
    '[^a-z0-9_]',
    '',
    'g'
  );
  if char_length(base_handle) < 3 then
    base_handle := 'karu_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  insert into public.profiles (id, handle, display_name)
  values (
    new.id,
    base_handle || '_' || substr(replace(new.id::text, '-', ''), 1, 4),
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================================
-- 7. Row Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.titles enable row level security;
alter table public.user_titles enable row level security;
alter table public.episode_progress enable row level security;
alter table public.title_seal_votes enable row level security;
alter table public.reviews enable row level security;
alter table public.episode_reactions enable row level security;
alter table public.custom_lists enable row level security;
alter table public.custom_list_items enable row level security;
alter table public.follows enable row level security;
alter table public.notifications enable row level security;
alter table public.content_reports enable row level security;

-- Profiles: leitura pública, edição apenas pelo próprio usuário
create policy "Profiles públicos para leitura" on public.profiles
  for select using (true);
create policy "Usuário edita próprio perfil" on public.profiles
  for update using (auth.uid() = id);

-- Titles: leitura pública, escrita restrita a curadores
create policy "Catálogo público para leitura" on public.titles
  for select using (true);
create policy "Curadores gerenciam catálogo" on public.titles
  for all using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role in ('curator', 'moderator')
    )
  );

-- User Titles & Episode Progress: leitura pública (para perfil), escrita pelo dono
create policy "Listas visíveis para leitura" on public.user_titles
  for select using (true);
create policy "Usuário gerencia própria lista" on public.user_titles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Progresso visível ao próprio usuário" on public.episode_progress
  for select using (auth.uid() = user_id);
create policy "Usuário gerencia próprio progresso" on public.episode_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Selos, Avaliações e Reações
create policy "Selos públicos para leitura" on public.title_seal_votes
  for select using (true);
create policy "Usuário vota em selos" on public.title_seal_votes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Resenhas públicas para leitura" on public.reviews
  for select using (true);
create policy "Usuário gerencia próprias resenhas" on public.reviews
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Reações públicas para leitura" on public.episode_reactions
  for select using (true);
create policy "Usuário gerencia próprias reações" on public.episode_reactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Listas personalizadas
create policy "Listas públicas ou do dono" on public.custom_lists
  for select using (is_public or auth.uid() = user_id);
create policy "Usuário gerencia próprias listas personalizadas" on public.custom_lists
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Itens de listas visíveis conforme lista" on public.custom_list_items
  for select using (
    exists (
      select 1 from public.custom_lists l
      where l.id = list_id and (l.is_public or l.user_id = auth.uid())
    )
  );
create policy "Dono gerencia itens da lista" on public.custom_list_items
  for all using (
    exists (
      select 1 from public.custom_lists l
      where l.id = list_id and l.user_id = auth.uid()
    )
  );

-- Follows, Notificações e Denúncias
create policy "Follows públicos para leitura" on public.follows
  for select using (true);
create policy "Usuário gerencia quem segue" on public.follows
  for all using (auth.uid() = follower_id) with check (auth.uid() = follower_id);

create policy "Notificações apenas do destinatário" on public.notifications
  for select using (auth.uid() = user_id);
create policy "Destinatário marca notificações como lidas" on public.notifications
  for update using (auth.uid() = user_id);

create policy "Usuário autenticado cria denúncia" on public.content_reports
  for insert with check (auth.uid() = reporter_id);
create policy "Moderadores visualizam e atualizam denúncias" on public.content_reports
  for all using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'moderator'
    )
  );
