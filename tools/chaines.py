#!/usr/bin/env python3
"""v310 : avis du propriétaire sur les chaînes YouTube de la Librairie
(Darwin Admin → Librairie → Chaînes YouTube ; tables youtube_channels et
youtube_videos, supabase/v310_chaines_youtube_migration.sql).

À lancer AVANT de choisir une vidéo pour une boîte :
  python3 tools/chaines.py                 -> toutes les chaînes avec leur avis
  python3 tools/chaines.py avis            -> seulement celles qui ont un avis
                                              ou un commentaire
  python3 tools/chaines.py video ID|URL…   -> chaîne de chaque vidéo (demandée à
                                              YouTube) et avis du propriétaire

Avis : « bannie » = ne jamais l'utiliser (et remplacer ses vidéos) ;
« a_remplacer » = changer ses vidéos quand c'est possible, ne pas en
ajouter ; « ok » = utilisable ; « a_verifier » = pas encore regardée.
Lu dans la base réelle, par la fonction claude_youtube_channels (même code
d'accès que les remarques, ajouté tout seul par l'environnement).
"""
import json
import re
import sys
import urllib.error
import urllib.request

import remarques

LIBELLES = {"a_verifier": "à vérifier", "ok": "utilisable", "a_remplacer": "À REMPLACER", "bannie": "BANNIE"}


def chaines(base="reel"):
    return remarques.rpc(base, "claude_youtube_channels", {}, delai=15) or []


def chaine_de(video):
    m = re.search(r"(?:v=|youtu\.be/|embed/|shorts/)([\w-]{11})", video)
    vid = m.group(1) if m else video
    url = "https://www.youtube.com/oembed?format=json&url=" + urllib.request.quote("https://www.youtube.com/watch?v=" + vid, safe="")
    try:
        with urllib.request.urlopen(url, timeout=20, context=remarques.contexte_ssl()) as r:
            j = json.load(r)
            return vid, j.get("author_url"), j.get("author_name"), j.get("title")
    except urllib.error.HTTPError as e:
        return vid, None, f"vidéo indisponible ({e.code})", None


def ligne(c):
    txt = f"{LIBELLES.get(c['verdict'], c['verdict']):12} {c['channel_name'] or c['channel_url']}  ({len(c.get('videos') or [])} vidéos)  {c['channel_url']}"
    if c.get("comment"):
        txt += "\n             → " + c["comment"].replace("\n", "\n               ")
    return txt


def main():
    args = sys.argv[1:]
    try:
        liste = chaines()
    except (urllib.error.URLError, OSError, ValueError) as e:
        print(f"Lecture impossible ({e}). La migration v310 est-elle exécutée ?", file=sys.stderr)
        sys.exit(1)
    if args[:1] == ["video"]:
        par_url = {c["channel_url"]: c for c in liste}
        for v in args[1:]:
            vid, url, nom, titre = chaine_de(v)
            c = par_url.get(url)
            avis = LIBELLES.get(c["verdict"], c["verdict"]) if c else "chaîne nouvelle (pas d'avis)"
            print(f"{vid}  {nom} — {avis}" + (f"\n   « {titre} »" if titre else ""))
            if c and c.get("comment"):
                print("   → " + c["comment"])
        return
    if args[:1] == ["avis"]:
        liste = [c for c in liste if c["verdict"] != "a_verifier" or c.get("comment")]
    ordre = {"bannie": 0, "a_remplacer": 1, "ok": 2, "a_verifier": 3}
    for c in sorted(liste, key=lambda c: (ordre.get(c["verdict"], 9), (c["channel_name"] or "").lower())):
        print(ligne(c))
    print(f"{len(liste)} chaînes.")


if __name__ == "__main__":
    main()
