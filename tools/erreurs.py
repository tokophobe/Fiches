#!/usr/bin/env python3
"""27 déc. 2026 : messages d'erreur de l'appli et de Darwin Admin (table
client_errors, onglet « Erreurs » de Darwin Admin), lus par la fonction
claude_client_errors (supabase/claude_erreurs_migration.sql), avec le
même code d'accès que les remarques (secret réseau, jamais écrit ici).

Utilisation :
  python3 tools/erreurs.py nouvelles   -> erreurs vues depuis 2 jours (lancé tout
                                          seul au début de chaque demande, voir
                                          .claude/settings.json) ; rien s'il n'y en a pas
  python3 tools/erreurs.py toutes [JOURS]  -> toutes les erreurs des JOURS derniers jours (30)
"""
import os
import sys
import urllib.error

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from remarques import bases, rpc  # noqa: E402


def lire(jours, silencieux):
    out = []
    for base in bases():
        try:
            lignes = rpc(base, "claude_client_errors", {"p_days": jours}) or []
        except urllib.error.HTTPError as e:
            if not silencieux:
                print(f"[{base}] lecture impossible : {e} (script supabase/claude_erreurs_migration.sql exécuté ?)", file=sys.stderr)
            continue
        except (urllib.error.URLError, OSError, ValueError) as e:
            if not silencieux:
                print(f"[{base}] lecture impossible : {e}", file=sys.stderr)
            continue
        for r in lignes:
            r["_base"] = base
            out.append(r)
    return out


def affiche(r):
    print(f"- [{r['_base']}] {r.get('app')} · {r.get('kind')} · {r.get('occurrences')} fois, {r.get('accounts')} compte(s) · dernière : {str(r.get('last_seen'))[:16]}")
    print(f"  Message : {(r.get('message') or '')[:300]}")
    print(f"  Versions : {', '.join(v for v in (r.get('versions') or []) if v)} · Pages : {', '.join(p for p in (r.get('pages') or []) if p)[:200]}")
    # v355 : un rapport de diagnostic (« (diag) ») garde toute sa pile.
    if "(diag)" in (r.get("message") or ""):
        print("  Détails : " + (r.get("stack") or ""))
        return
    pile = [l.strip() for l in (r.get("stack") or "").splitlines() if l.strip()][:4]
    if pile:
        print("  Pile : " + " | ".join(pile)[:400])


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "nouvelles"
    if cmd == "nouvelles":
        lignes = lire(2, True)
        if lignes:
            print(f"ERREURS DE L'APPLI OU DE DARWIN ADMIN DEPUIS 2 JOURS ({len(lignes)}) — à examiner et corriger :")
            for r in lignes:
                affiche(r)
    elif cmd == "toutes":
        jours = int(sys.argv[2]) if len(sys.argv) > 2 else 30
        lignes = lire(jours, False)
        print(f"{len(lignes)} erreur(s) sur {jours} jours.")
        for r in lignes:
            affiche(r)
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
