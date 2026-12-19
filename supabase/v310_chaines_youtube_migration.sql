-- ============================================================
-- v310 — Chaînes YouTube utilisées dans la Librairie
-- (demande du propriétaire, 19 déc. 2026).
--
-- QUOI : dans Darwin Admin (Librairie → Chaînes YouTube), la liste des
-- chaînes dont viennent les vidéos des boîtes publiées. Pour chaque
-- chaîne, l'administrateur choisit un avis (à vérifier, utilisable,
-- à remplacer, bannie) et écrit un commentaire. Claude Code lit ces avis
-- avant de choisir une vidéo pour une boîte.
--
-- À FAIRE : exécuter ce script dans l'éditeur SQL de la base de TEST,
-- puis de la base RÉELLE (il peut être rejoué sans risque). Il a besoin
-- de admin_migration.sql (fonction is_admin) et de
-- v305_remarques_migration.sql (code d'accès de Claude).
--
-- SÉCURITÉ : les deux tables ne sont lisibles et modifiables que par un
-- administrateur. Claude n'a pas de compte : il passe par la fonction
-- claude_youtube_channels, protégée par le même code d'accès que les
-- remarques (en-tête x-remarques-token), et ne peut que lire.
-- ============================================================

-- Mémoire des vidéos déjà interrogées (chaîne et titre donnés par
-- YouTube) : Darwin Admin ne redemande que les vidéos nouvelles.
create table if not exists public.youtube_videos (
  video_id text primary key,
  channel_url text,                         -- adresse de la chaîne (vide si vidéo indisponible)
  channel_name text,
  title text,
  status int not null default 200,          -- 200 = OK ; 401/403 = privée ou non intégrable ; 404 = supprimée
  checked_at timestamptz not null default now()
);
alter table public.youtube_videos enable row level security;
drop policy if exists youtube_videos_admin_all on public.youtube_videos;
create policy youtube_videos_admin_all on public.youtube_videos
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Avis de l'administrateur sur chaque chaîne.
create table if not exists public.youtube_channels (
  channel_url text primary key,
  channel_name text not null default '',
  verdict text not null default 'a_verifier',
  comment text not null default '',
  first_seen timestamptz not null default now(),
  updated_at timestamptz
);
alter table public.youtube_channels drop constraint if exists youtube_channels_verdict_check;
alter table public.youtube_channels add constraint youtube_channels_verdict_check
  check (verdict in ('a_verifier', 'ok', 'a_remplacer', 'bannie'));
alter table public.youtube_channels enable row level security;
drop policy if exists youtube_channels_admin_all on public.youtube_channels;
create policy youtube_channels_admin_all on public.youtube_channels
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Pour Claude : chaque chaîne avec son avis, son commentaire et les
-- vidéos connues de cette chaîne.
create or replace function public.claude_youtube_channels()
returns table (
  channel_url text,
  channel_name text,
  verdict text,
  comment text,
  updated_at timestamptz,
  videos jsonb
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.claude_token_ok() then
    raise exception 'accès refusé' using errcode = '42501';
  end if;
  return query
    select c.channel_url, c.channel_name, c.verdict, c.comment, c.updated_at,
           coalesce((select jsonb_agg(v.video_id order by v.video_id)
                       from public.youtube_videos v
                      where v.channel_url = c.channel_url), '[]'::jsonb)
      from public.youtube_channels c
     order by c.channel_name;
end;
$$;
revoke all on function public.claude_youtube_channels() from public;
grant execute on function public.claude_youtube_channels() to anon;
