-- ============================================================
-- 27 déc. 2026 : Claude lit lui-même les messages d'erreur
-- (onglet « Erreurs » de Darwin Admin), pour les vérifier à chaque
-- demande sans que le propriétaire ait à les recopier.
--
-- À FAIRE : exécuter ce script dans l'éditeur SQL de Supabase,
-- d'abord dans la base de TEST, puis dans la base RÉELLE.
-- Il s'appuie sur supabase/v305_remarques_migration.sql (code d'accès
-- claude_access, fonction claude_token_ok), déjà exécuté dans les deux.
-- Le script peut être rejoué sans danger.
--
-- SÉCURITÉ : lecture seule, réservée au porteur du code d'accès de Claude
-- (en-tête x-remarques-token, le même que pour les remarques). Aucune
-- adresse e-mail ni aucun identifiant de compte n'est renvoyé : seulement
-- le message, la pile d'appels, la page, la version, le navigateur, le
-- nombre de comptes touchés et les dates.
-- ============================================================

create or replace function public.claude_client_errors(p_days integer default 7)
returns table(
  fingerprint text, app text, kind text, message text, stack text,
  accounts bigint, occurrences bigint, first_seen timestamptz, last_seen timestamptz,
  versions text[], pages text[], user_agents text[]
)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.claude_token_ok() then
    raise exception 'Accès refusé.';
  end if;
  return query
  select e.fingerprint,
         min(e.app),
         min(e.kind),
         (array_agg(e.message order by e.last_seen desc))[1],
         (array_agg(e.stack order by e.last_seen desc))[1],
         count(distinct coalesce(e.user_id::text, 'anon-' || e.id)),
         sum(e.occurrences)::bigint,
         min(e.first_seen),
         max(e.last_seen),
         (array_agg(distinct e.app_version))[1:10],
         (array_agg(distinct e.page))[1:10],
         (array_agg(distinct e.user_agent))[1:5]
    from public.client_errors e
   where e.last_seen > now() - make_interval(days => greatest(1, least(coalesce(p_days, 7), 90)))
   group by e.fingerprint
   order by max(e.last_seen) desc
   limit 200;
end;
$$;
revoke all on function public.claude_client_errors(integer) from public;
grant execute on function public.claude_client_errors(integer) to anon;
