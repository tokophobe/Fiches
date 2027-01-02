-- ============================================================
-- v386 — « Mes points » enregistrés dans le compte (Q41, décidée le
-- 2 janv. 2027 : les points suivent l'élève sur tous ses appareils).
--
-- QUOI : une ligne par compte, par appareil et par jour, avec le nombre
-- de points gagnés ce jour-là sur cet appareil. L'appli additionne les
-- lignes de tous les appareils du compte pour afficher « Mes points ».
-- Un appareil n'écrit que ses propres lignes : deux appareils utilisés
-- le même jour ne s'écrasent donc jamais.
--
-- À FAIRE : exécuter ce script dans l'éditeur SQL de la base de TEST,
-- puis de la base RÉELLE (il peut être rejoué sans risque). Tant qu'il
-- n'est pas exécuté, l'appli garde les points sur l'appareil, comme avant.
--
-- SÉCURITÉ : chaque compte ne voit et ne modifie que ses propres lignes
-- (règles RLS). Les lignes disparaissent avec le compte.
-- ============================================================

create table if not exists public.daily_points (
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  device_id text not null,
  day date not null,
  points integer not null default 0 check (points >= 0),
  updated_at timestamptz not null default now(),
  primary key (owner_id, device_id, day)
);

alter table public.daily_points enable row level security;

drop policy if exists "daily_points_select_own" on public.daily_points;
create policy "daily_points_select_own" on public.daily_points
  for select using (owner_id = auth.uid());

drop policy if exists "daily_points_insert_own" on public.daily_points;
create policy "daily_points_insert_own" on public.daily_points
  for insert with check (owner_id = auth.uid());

drop policy if exists "daily_points_update_own" on public.daily_points;
create policy "daily_points_update_own" on public.daily_points
  for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists "daily_points_delete_own" on public.daily_points;
create policy "daily_points_delete_own" on public.daily_points
  for delete using (owner_id = auth.uid());
