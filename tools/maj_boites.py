#!/usr/bin/env python3
"""Mise à jour des boîtes toutes prêtes (bibliotheque.json), par lots.

Utilisation :
  python3 tools/maj_boites.py liste [N]          -> les N prochaines boîtes à revoir
  python3 tools/maj_boites.py montre CLE...      -> fiches des boîtes (pour relecture)
  python3 tools/maj_boites.py applique LOT.json  -> applique un lot de corrections, puis lance
                                                   tout seul les contrôles ET la qualité (19 nov. 2026)
  python3 tools/maj_boites.py verifie [CLE...]   -> contrôles (QCM complets, questions)
  python3 tools/maj_boites.py qualite [CLE...]   -> alertes à relire : indice dans la question,
                                                    bonne réponse trop détaillée, texte à trous
  python3 tools/maj_boites.py accepte CLE#N...   -> alerte de qualité relue et acceptée
  python3 tools/maj_boites.py accepte-rappel CLE#N... -> réponse de la fiche volontairement
                                                    absente des trous (relu, 25 nov. 2026)
  python3 tools/maj_boites.py accepte-unique CLE#N... -> question relue : elle n'attend bien
                                                    qu'une réponse (21 déc. 2026)
  python3 tools/maj_boites.py decoupe PLAN.json  -> découpe des boîtes trop larges

Format d'un lot (LOT.json) :
  { "cle-de-boite": {
      "link": "https://…",                    (lien « Pour aller plus loin » de la boîte)
      "cards": {
        "3": {"wrongs": ["…", "…", "…"]},      (fiche n° 3 : réponses fausses)
        "4": {"q": "…", "a": "…", "wrongs": […], "more": "…", "link": "…"},
        "5": [ {fiche 1}, {fiche 2} ],         (fiche coupée en plusieurs)
        "6": null,                             (fiche supprimée)
        "7": {"q2": "…", "a2": "…"}            (question poussée, spéc. §4.7)
      } } }

Format d'un plan de découpage (PLAN.json, 16 nov. 2026) — chaque fiche de la
boîte d'origine va dans exactement une partie :
  { "cle-de-boite": {
      "garde": {"name": "…", "description": "…", "link": "…", "fiches": [0, 1, …]},
      "nouvelles": [ {"key": "…", "name": "…", "description": "…", "link": "…",
                      "soustheme": "Titre court", "fiches": [12, 13, …]} ] } }
La boîte d'origine garde sa clé (et sa place dans le programme) avec les
fiches de « garde » ; les autres fiches y sont notées « retirées » (Darwin
Admin les enlève de la boîte publiée) et passent dans les nouvelles boîtes,
ajoutées juste après elle et rangées comme sous-thèmes du même chapitre dans
data/programme.json.

Les marqueurs `w` / `wq` (empreintes des anciennes versions de la fiche)
sont tenus à jour comme le fait Darwin Admin, pour que les boîtes déjà
publiées retrouvent leurs fiches. Une fiche coupée garde ses marqueurs sur
la première partie ; les autres sont nouvelles.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

FICHIER = Path(__file__).resolve().parent.parent / "bibliotheque.json"


def norm(s):
    s = str(s or "").replace("\r\n", "\n").replace("\r", "\n")
    return "\n".join(l.strip() for l in s.split("\n")).strip()


def fnv(s):
    h = 0x811C9DC5
    for ch in s:
        # même calcul que packHash (admin/admin.js) : charCodeAt = unités UTF-16
        for u in utf16_units(ch):
            h ^= u
            h = (h * 0x01000193) & 0xFFFFFFFF
    return format(h, "08x")


def utf16_units(ch):
    b = ch.encode("utf-16-le")
    return [b[i] | (b[i + 1] << 8) for i in range(0, len(b), 2)]


def pack_hash(s):
    return fnv(norm(s))


def pack_qa_hash(q, a):
    return fnv(norm(q) + "\u0001" + norm(a))


def as_list(v):
    return v if isinstance(v, list) else ([v] if v else [])


# Même détecteur que qcmQuestionNeedsChoices (js/settings-model.js), lancé
# avec node pour ne pas le réécrire.
def questions_a_revoir(questions):
    import subprocess

    racine = FICHIER.parent
    code = (
        "global.window=global;require('./js/settings-model.js');"
        "const f=(global.FichesSettingsModel||global.SettingsModel||{}).qcmQuestionNeedsChoices;"
        "const qs=JSON.parse(require('fs').readFileSync(0,'utf8'));"
        "if(!f){console.log('[]');process.exit(0);}"
        "console.log(JSON.stringify(qs.map((q,i)=>f(q)?i:-1).filter(i=>i>=0)));"
    )
    r = subprocess.run(["node", "-e", code], input=json.dumps(questions), capture_output=True, text=True, cwd=racine)
    try:
        return json.loads(r.stdout.strip() or "[]")
    except ValueError:
        print("détecteur QCM indisponible :", r.stderr[:300])
        return []


def plusieurs_questions(q):
    """Repère les fiches qui posent sans doute plusieurs questions."""
    q = q.replace("\n", " ")
    if q.count("?") > 1:
        return True
    return bool(re.search(r"\b(où et quand|quand et où|qui et quand|et pourquoi|et comment|et quand|et où|et qui|et quel(le)?s?)\b", q, re.I))


# Fiches « hors sujet » (14 nov. 2026, spéc. §5.7 règle 8) : une fiche doit
# porter sur le savoir de la boîte, pas sur l'organisation de l'école
# (nombre d'axes, de thèmes ou de notions d'un programme, déroulement d'une
# épreuve…). Ces questions sont admises seulement dans les boîtes de méthode.
HORS_SUJET = re.compile(
    r"(combien (d'|de )?(axes|thèmes|notions|entrées|chapitres|objets d'étude|questionnements)\b.*programme"
    r"|\b(axes?|thèmes?|notions?|entrées?|objets? d'étude) (du|de ce|d'un) programme"
    r"|programme (officiel |de [a-zé]+ )?(de|du|des) (cycle|seconde|première|terminale|[0-9]e\b|6e|5e|4e|3e)"
    r"|(fait|font)(-elle|-il)? partie du programme|une entrée du programme|cycle terminal"
    r"|(épreuve|sujets?) (de [a-zé]+ )?(du|au) (brevet|bac(calauréat)?)\b|coefficient de l'épreuve)",
    re.I)
# 16 nov. 2026 : les fiches de méthode d'exercice (dissertation,
# commentaire, introduction, problématique, plan…) n'ont leur place que
# dans une boîte de méthode, pas dans une boîte de connaissances.
METHODE_FICHE = re.compile(
    r"(dissertation|commentaire (de texte|composé|littéraire)|explication de texte|analyse linéaire"
    r"|étude (critique )?de documents?|paragraphe argumenté|réponse organisée"
    r"|(introduction|conclusion|problématique|annonce du plan|accroche)\b.*\b(copie|dissertation|commentaire|devoir|sujet)"
    r"|(étapes?|parties?) d'une (introduction|conclusion|dissertation)|plan (dialectique|thématique|analytique))",
    re.I)
BOITE_METHODE = re.compile(r"méthod|épreuve|oral\b|réussir|révisions? du|automatism|dissertation|commentaire|écrit d", re.I)


def hors_sujet(question, nom_boite):
    """Vrai si la fiche parle de l'organisation de l'école (ou de la méthode
    d'un exercice) dans une boîte qui n'est pas une boîte de méthode."""
    return bool(HORS_SUJET.search(question) or METHODE_FICHE.search(question)) and not BOITE_METHODE.search(nom_boite)


def charge():
    return json.loads(FICHIER.read_text(encoding="utf-8"))


def sauve(d):
    FICHIER.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def a_revoir(b):
    return (not b.get("link")) or any(not c.get("wrongs") for c in b["cards"])


def nouvelle_fiche(src, ch, garder_marques):
    q = ch.get("q", src.get("question", "") if src else "")
    a = ch.get("a", src.get("answer", "") if src else "")
    out = {"question": q, "answer": a}
    if src and garder_marques:
        old_qa, old_q = pack_qa_hash(src["question"], src["answer"]), pack_hash(src["question"])
        new_qa, new_q = pack_qa_hash(q, a), pack_hash(q)
        ws = ([old_qa] if old_qa != new_qa else []) + [x for x in as_list(src.get("w")) if x not in (old_qa, new_qa)]
        wqs = ([old_q] if old_q != new_q else []) + [x for x in as_list(src.get("wq")) if x not in (old_q, new_q)]
        if ws:
            out["w"] = ws if len(ws) > 1 else ws[0]
        if wqs:
            out["wq"] = wqs if len(wqs) > 1 else wqs[0]
    # 29 déc. 2026 : quand la question change, le complément et le lien de
    # l'ancienne fiche sont gardés s'ils ne sont pas redonnés : le signaler
    # (après un retrait de fiche, ils peuvent appartenir à la fiche voisine).
    if src and "q" in ch and ch["q"] != src.get("question"):
        for champ in ("more", "link"):
            if champ not in ch and src.get(champ):
                print(f"ATTENTION : {champ} gardé de l'ancienne fiche « {src.get('question', '')[:50]} » pour « {ch['q'][:50]} »")
    more = ch.get("more", src.get("more") if src else None)
    if more:
        out["more"] = more
    wrongs = ch.get("wrongs", src.get("wrongs") if src else None)
    if wrongs:
        out["wrongs"] = wrongs
    link = ch.get("link", src.get("link") if src else None)
    if link:
        out["link"] = link
    # Formes poussées (spéc. §4.7, v296) : question poussée q2/a2 et texte à
    # trous cloze ; gardées si le lot ne les change pas.
    # v322 : termes importants de la question (effet de mémorisation).
    for champ in ("q2", "a2", "cloze", "keys", "level2Only"):
        val = ch.get(champ, src.get(champ) if src else None)
        # 29 déc. 2026 : une liste de termes vide (calcul, « combien… ? ») est
        # gardée, pour que la fiche compte comme traitée (repère « à jour »).
        if val or (champ == "keys" and val == []):
            out[champ] = val
    return out


def retire(box, card):
    """Note l'empreinte d'une fiche retirée (et de ses anciennes versions)."""
    deja = as_list(box.get("retirees"))
    for h in [pack_qa_hash(card["question"], card["answer"])] + as_list(card.get("w")):
        if h not in deja:
            deja.append(h)
    box["retirees"] = deja


def applique(lot_path):
    d = charge()
    lot = json.loads(Path(lot_path).read_text(encoding="utf-8"))
    boxes = {b["key"]: b for b in d["boxes"]}
    for key, ch in lot.items():
        b = boxes.get(key)
        if not b:
            print("boîte inconnue :", key)
            continue
        if ch.get("link"):
            b["link"] = ch["link"]
        if ch.get("description"):
            b["description"] = ch["description"]
        cards = ch.get("cards", {})
        # 29 déc. 2026 : un indice au-delà de la fin de la boîte n'est pas
        # appliqué ; pour ajouter des fiches, donner une liste au dernier indice.
        hors = sorted((k for k in cards if not k.isdigit() or int(k) >= len(b["cards"])), key=lambda k: (len(k), k))
        if hors:
            print(f"ATTENTION {key} : indices ignorés (au-delà des {len(b['cards'])} fiches) : {', '.join(hors)}")
        new = []
        for i, c in enumerate(b["cards"]):
            k = str(i)
            if k not in cards:
                new.append(c)
            elif cards[k] is None:
                # v291 : fiche retirée — son empreinte est notée dans la
                # boîte (« retirees ») pour que Darwin Admin la supprime
                # aussi de la collection déjà publiée.
                retire(b, c)
                continue
            elif isinstance(cards[k], list):
                for j, part in enumerate(cards[k]):
                    new.append(nouvelle_fiche(c if j == 0 else None, part, j == 0))
            else:
                new.append(nouvelle_fiche(c, cards[k], True))
        b["cards"] = new
    sauve(d)
    controles_apres_enregistrement(list(lot.keys()))


def decoupe(plan_path):
    d = charge()
    plan = json.loads(Path(plan_path).read_text(encoding="utf-8"))
    prog_path = FICHIER.parent / "data" / "programme.json"
    prog = json.loads(prog_path.read_text(encoding="utf-8"))
    cles = {b["key"] for b in d["boxes"]}
    touchees = []
    for key, p in plan.items():
        i = next(j for j, b in enumerate(d["boxes"]) if b["key"] == key)
        b = d["boxes"][i]
        parts = [p["garde"]] + p["nouvelles"]
        vus = sorted(n for part in parts for n in part["fiches"])
        assert vus == list(range(len(b["cards"]))), f"{key} : chaque fiche doit aller dans une seule partie"
        cartes = b["cards"]
        nouvelles = []
        for part in p["nouvelles"]:
            assert part["key"] not in cles, part["key"]
            cles.add(part["key"])
            nb = {
                "key": part["key"], "name": part["name"], "level": b.get("level"),
                "description": part["description"], "link": part["link"],
                "cards": [cartes[n] for n in part["fiches"]],
                "priceTokens": b.get("priceTokens", 0),
                "taxonomy": b.get("taxonomy"), "tags": part.get("tags", b.get("tags", [])),
            }
            nouvelles.append({k: v for k, v in nb.items() if v is not None})
            for n in part["fiches"]:
                retire(b, cartes[n])
        b["name"], b["description"], b["link"] = p["garde"]["name"], p["garde"]["description"], p["garde"]["link"]
        b["cards"] = [cartes[n] for n in p["garde"]["fiches"]]
        d["boxes"][i + 1:i + 1] = nouvelles
        touchees += [key] + [nb["key"] for nb in nouvelles]
        # Programme : nouvelles boîtes en sous-thèmes du chapitre d'origine.
        place = False
        for niv in prog["niveaux"]:
            for m in niv["matieres"]:
                for c in m["chapitres"]:
                    dans_sous = next((k for k, st in enumerate(c.get("sousthemes", [])) if any(x["cle"] == key for x in st["boites"])), None)
                    if any(x["cle"] == key for x in c["boites"]) or dans_sous is not None:
                        st = c.setdefault("sousthemes", [])
                        pos = len(st) if dans_sous is None else dans_sous + 1
                        st[pos:pos] = [{"titre": part["soustheme"], "boites": [{"cle": part["key"], "titre": part["name"], "fiches": len(part["fiches"])}]} for part in p["nouvelles"]]
                        place = True
        if not place:
            print(f"(boîte {key} absente du programme : nouvelles boîtes à ranger à la main)")
    sauve(d)
    prog_path.write_text(json.dumps(prog, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    controles_apres_enregistrement(touchees)


def probleme_texte_a_trous(cloze):
    """Défauts d'un texte à trous (forme c, spéc. §4.7) : même règle que
    validCloze dans js/card-forms.js, plus les propositions en double."""
    if not isinstance(cloze, dict) or not isinstance(cloze.get("blanks"), list) or not cloze["blanks"]:
        return ["format incorrect"]
    out = []
    trous = len(re.findall(r"_{3,}", str(cloze.get("text", ""))))
    if trous != len(cloze["blanks"]):
        out.append(f"{trous} trou(s) « ___ » dans le texte pour {len(cloze['blanks'])} réponse(s)")
    # 22 déc. 2026 (remarques du propriétaire, spéc. §5.7 règle 11) : pas
    # d'application numérique qui renvoie à un exemple de la question (d),
    # invisible au moment du texte à trous (« soit ici … », « ici 3 … »).
    if re.search(r"\bsoit ici\b|\bici,? ?[−-]?\d|\bici [A-ZÉ(Δ]", str(cloze.get("text", ""))):
        out.append("le texte renvoie à un exemple qu'on ne voit pas (« soit ici … ») : énoncer la règle, sans calcul")
    for k, t in enumerate(cloze["blanks"], 1):
        props = [str(t.get("answer", "")).strip()] + [str(w).strip() for w in t.get("wrongs") or []]
        # v340 (Q30) : de 3 à 6 mauvaises réponses par trou, comme le QCM.
        if not 4 <= len(props) <= 7 or not all(props):
            out.append(f"trou {k} : il faut 1 réponse et de 3 à 6 mauvaises réponses")
        elif len({norm(x).lower() for x in props}) != len(props):
            out.append(f"trou {k} : propositions en double")
    texte = str(cloze.get("text", ""))
    if re.search(r"_{3,}\s*_{3,}", texte):
        out.append("deux trous collés (garder des mots visibles entre les trous)")
    # Article élidé ou non devant un trou, que les propositions ne suivent
    # pas toutes (« l'___ » avec une proposition qui commence par une
    # consonne) : la bonne réponse se devine. Mettre l'article DANS le trou.
    for k, (avant, t) in enumerate(zip(re.split(r"_{3,}", texte), cloze["blanks"]), 1):
        props = [str(t.get("answer", "")).strip()] + [str(w).strip() for w in t.get("wrongs") or []]
        voyelles = [commence_par_voyelle(x) for x in props if x]
        if re.search(r"(?:^|[\s(«])[lLdDjJ][’']\s*$", avant) and not all(voyelles):
            out.append(f"trou {k} : « {avant.strip()[-2:]} » devant le trou, mais toutes les propositions ne commencent pas par une voyelle (mettre l'article dans le trou)")
        elif re.search(r"(?:^|\s)(le|la|de|du|au|que|ce)\s*$", avant, re.I) and any(voyelles):
            out.append(f"trou {k} : « {avant.split()[-1]} » devant le trou, mais une proposition commence par une voyelle (mettre l'article dans le trou)")
        # 22 nov. 2026 (remarque du propriétaire, « l'offensive du ___ ») :
        # article devant le trou ET article dans certaines propositions
        # (« du de la Somme ») : la bonne réponse se devine. Un article
        # devant un nom propre (« du Marne ») ne se repère pas sûrement :
        # le relire.
        art = re.compile(r"^(le|la|les|l['’]|du|de|des|d['’]|au|aux|un|une)(\s|(?<=['’]))", re.I)
        if re.search(r"(?:^|\s)(le|la|les|du|des|au|aux|un|une)\s*$", avant, re.I) and any(art.match(x) for x in props if x):
            out.append(f"trou {k} : « {avant.split()[-1]} » devant le trou et un article dans une proposition (mettre l'article dans le trou, pour chaque proposition)")
    return out


VOYELLES = "aeiouyhàâäéèêëîïôöùûüœæ"


def commence_par_voyelle(t):
    t = str(t).strip().lower()
    return bool(t) and t[0] in VOYELLES


MOTS_VIDES = {"comment", "quelle", "quels", "quelles", "pourquoi", "combien", "dans", "avec", "pour", "entre", "leurs", "selon",
              "cette", "cela", "sont", "était", "étaient", "appelle", "appellent", "appelle-t-on", "nomme", "est-ce", "elles",
              "aussi", "plus", "moins", "après", "avant", "depuis", "pendant", "sous", "contre", "chez", "vers", "toute", "tous",
              "quand", "quelle", "quels", "lequel", "laquelle"}


def mots(t):
    """Mots significatifs (5 lettres ou plus, sans accents ni majuscules)."""
    t = unicodedata.normalize("NFD", str(t or "").lower())
    t = "".join(ch for ch in t if unicodedata.category(ch) != "Mn")
    return {m for m in re.findall(r"[a-z]{5,}", t) if m not in MOTS_VIDES}


def question_alternative(q, props):
    """Propositions du QCM citées dans la question sous forme d'alternative
    (« A ou B »), quand toutes ne le sont pas ; liste vide sinon."""
    props = [re.sub(r"<[^>]+>", " ", str(x)).split("\n")[0].strip() for x in props if str(x).strip()]
    if len(props) < 3:
        return []
    low = q.lower()
    def positions(x):
        return [m.start() for m in re.finditer(r"(?<!\w)" + re.escape(x.lower()) + r"(?!\w)", low)]
    cites = [x for x in props if positions(x)]
    if len(cites) == len(props):
        return []
    if len(cites) < 2:
        return alternative_courte(q, props)
    # 21 nov. 2026 : on regarde chaque apparition (« à » peut figurer aussi
    # plus tôt dans la phrase citée).
    for x in cites:
        for y in cites:
            if x == y:
                continue
            for px in positions(x):
                for py in positions(y):
                    entre = low[px + len(x):py]
                    if 0 < len(entre) <= 12 and re.search(r"\bou\b|\bor\b", entre):
                        return [x, y]
    return alternative_courte(q, props)


def alternative_courte(q, props):
    """23 nov. 2026 : « Le cuivre est-il conducteur ou isolant ? » avec des
    propositions plus longues (« Conducteur : il laisse passer le
    courant. ») : la question finit par « X ou Y ? », X et Y commencent
    chacun une proposition différente, et toutes ne sont pas citées."""
    m = re.search(r"(\w[\w'’-]*) ou (\w[\w'’-]*)\s*\?\s*$", q)
    if not m:
        return []
    def tete(p):
        p = re.sub(r"^(le|la|les|l['’]|un|une|des|du|de|c['’]est|en)\s*", "", p.lower().strip())
        return re.split(r"[\s:(.,]", p)[0]
    tetes = [tete(p) for p in props]
    x, y = m.group(1).lower(), m.group(2).lower()
    if x in tetes and y in tetes and tetes.index(x) != tetes.index(y):
        autres = [p for p in props if tete(p) not in (x, y)]
        if any(tete(p) not in q.lower() for p in autres):
            return [m.group(1), m.group(2)]
    return []


# Boîtes de langue et de grammaire : la forme (c) y est un petit exercice où
# deux formes s'opposent (« Noi [siamo] … voi [siete] ») ; une fausse
# réponse peut y être la bonne réponse de l'autre trou.
BOITE_DE_LANGUE = re.compile(r"(anglais|ang-|-ang|espagnol|esp-|-esp|allemand|all-|-all|ital|latin|lat-|grec|-fr-|francais|fr-|conjug|homophon|grammaire|orthograph|accord|verbe)", re.I)


def boite_de_langue(b):
    return bool(BOITE_DE_LANGUE.search(b.get("key", "")) or BOITE_DE_LANGUE.search(b.get("name", "")))


def fausses_trompeuses(cloze, langue=False):
    """24 nov. 2026 (remarque du propriétaire, « services marchands / non
    marchands ») : une fausse réponse ne doit pas être la bonne réponse d'un
    autre trou du même texte (sauf dans les boîtes de langue), ni contenir
    « seulement » / « uniquement » quand la bonne réponse ne le dit pas."""
    out = []
    blancs = cloze.get("blanks") or []
    reps = [norm(str(t.get("answer", ""))).lower() for t in blancs]
    for k, t in enumerate(blancs, 1):
        bonne = str(t.get("answer", ""))
        for w in t.get("wrongs") or []:
            w = str(w)
            if not langue and norm(w).lower() in reps and reps.index(norm(w).lower()) != k - 1:
                out.append(f"trou {k} : la fausse réponse « {w} » est la bonne réponse d'un autre trou")
            if re.search(r"\b(seulement|uniquement)\b", w, re.I) and not re.search(r"\b(seulement|uniquement)\b", bonne, re.I):
                out.append(f"trou {k} : « seulement » dans la fausse réponse « {w} » (la tournure trahit la bonne réponse)")
    return out


FIN_SEUL = re.compile(r"\s+seul(e|s|es)?(\s*[.)]?)$", re.I)


def fausses_en_seul(c):
    """28 nov. 2026 (remarque du propriétaire, « la Milice seule ») : une
    fausse réponse (QCM ou trou) qui finit par « seul(e)(s) » alors que la
    bonne réponse ne le dit pas : le mot ajouté la désigne comme fausse.
    « Un seul », « Une seule » (le nombre est la réponse) ne comptent pas."""
    out = []
    listes = []
    if c.get("wrongs"):
        listes.append(("QCM", c.get("answer", "").split("\n")[0], c["wrongs"]))
    for k, t in enumerate((c.get("cloze") or {}).get("blanks") or [], 1):
        listes.append((f"trou {k}", str(t.get("answer", "")), t.get("wrongs") or []))
    for ou, bonne, ws in listes:
        if re.search(r"\bseul", bonne, re.I):
            continue
        for w in ws:
            w = str(w)
            if FIN_SEUL.search(w) and not re.fullmatch(r"\W*(un|une|1|le|la)?\W*", FIN_SEUL.sub("", w), re.I):
                out.append(f"{ou} : « seul » au bout de la fausse réponse « {w} » (le retirer, ou « accepte-seul » s'il fait partie du sens)")
    return out


def complement_redit(reponse, complement):
    """Vrai si le complément « Pour aller plus loin » ne fait que répéter la
    réponse : chacune de ses lignes (puces et ponctuation retirées) se lit
    déjà telle quelle dans la réponse (22 nov. 2026, Triple Entente)."""
    def plat(t):
        t = re.sub(r"<[^>]+>", " ", t or "").lower()
        return " ".join(re.findall(r"[\wàâäéèêëîïôöùûüç'+−-]+", t))
    rep = plat(reponse)
    lignes = [plat(l) for l in (complement or "").split("\n")]
    lignes = [l for l in lignes if l]
    return bool(lignes) and all(l in rep for l in lignes)


# 21 déc. 2026 (remarques du propriétaire, spéc. §5.7 règle 12) : posée sans
# ses propositions (forme (b)), une question ne doit attendre qu'UNE réponse.
# Signe d'alerte : le complément cite d'autres bonnes réponses (« Aussi : … »,
# « Ou … », « Autres … ») alors que la question n'est ni une définition, ni
# une question qui écrit elle-même ses choix.
DEFINITION_Q = re.compile(r"^(Comment (appelle|dit|nomme|s'appelle|désigne|traduit|écrit|se nomme)|Qu'est-ce qu|Que (désigne|signifie|veut dire|représente)|Quel(le)? (type|sorte|nom|mot|terme|genre)|Traduis|Complète|Conjugue|Combien|En quelle|Quand|Qui |Calcule|Que vaut|Cite|Donne)", re.I)
AUTRES_REPONSES = re.compile(r"^\s*(Aussi|Autres?|Ou |Ou bien|Et aussi|Également)\b", re.I)


def plusieurs_reponses_possibles(c):
    """Vrai si la question (b) risque d'admettre plusieurs bonnes réponses."""
    q = c.get("question", "").strip()
    if DEFINITION_Q.match(q) or re.search(r":.+\bou\b.+\?", q):
        return False  # définition, ou choix écrits dans la question
    return bool(AUTRES_REPONSES.match(c.get("more") or ""))


def sans_accents(t):
    t = unicodedata.normalize("NFD", str(t or "").lower())
    return "".join(ch for ch in t if unicodedata.category(ch) != "Mn")


def termes_importants(c):
    """Termes importants de l'effet de mémorisation (champ `keys`, v322) :
    règles tirées des remarques du propriétaire du 24 déc. 2026 (spéc. §5.7
    règle 13). Renvoie la liste des problèmes."""
    keys = c.get("keys") or []
    if not keys:
        return []
    q = re.sub(r"<[^>]+>", " ", c["question"])
    qf = sans_accents(q)
    principale = re.sub(r"<[^>]+>", " ", c["answer"]).split("\n")[0]
    out = []
    # Question de calcul ou de conversion : pas d'effet.
    if re.search(r"\d", q) and re.match(r"\s*[-−]?\d", principale):
        out.append("question de calcul : pas de termes importants")
    for k in keys:
        # v343 : « !terme » = terme nié dans la question, barré pendant
        # l'effet ; le « ! » ne compte pas pour les contrôles.
        nie = k.strip().startswith("!")
        k = k.strip().lstrip("!").strip()
        kf = sans_accents(k)
        if not nie and re.search(r"(\bpas|\bsans|\bjamais)\s+(\w+\s+){0,3}$", qf[: qf.find(kf)] if kf in qf else ""):
            out.append(f"terme nié dans la question : l'écrire « !{k} » pour qu'il soit barré ({k})")
        # 31 déc. 2026 (remarque du propriétaire, « doute sceptique ») : un
        # terme opposé à la notion (« contrairement au plaisir », « diffère-t-il
        # du doute sceptique », « et non à son incipit ») est barré lui aussi.
        avant = qf[: qf.find(kf)] if kf in qf else ""
        if not nie and re.search(r"(contrairement (a|au|aux)|a la difference (de|du|des|d')|par opposition (a|au|aux)|differe(nt)?(-t-(il|elle|ils|elles))? (de|du|des|d')|se distingue(nt)?(-t-(il|elle|ils|elles))? (de|du|des|d')|s'oppose(nt)?(-t-(il|elle|ils|elles))? (a|au|aux)|\bet non( pas)?|ne pas confondre avec|plutot que|au lieu (de|du|d'))\s+(\S+\s+){0,3}$", avant):
            out.append(f"terme opposé à la notion : l'écrire « !{k} » pour qu'il soit barré ({k})")
        if kf not in qf:
            out.append(f"terme absent de la question ({k})")
            continue
        # 27 déc. 2026 (Q29) : un terme du chapitre reste entier (« serment
        # du Jeu de paume ») ; au-delà de 6 mots, le couper en deux, tout en
        # surbrillance (« Déclaration des droits de l'homme » + « et du citoyen »).
        if len(re.findall(r"\w+", k)) > 6:
            out.append(f"terme trop long, à couper en deux ({k})")
        # 27 déc. 2026 (Q29) : mots entiers (« Constitution » n'est pas
        # « constitutionnelle ») : le mot sur lequel porte la question reste
        # en surbrillance.
        commun = set(mots(k)) & set(mots(principale))
        if commun:
            out.append(f"terme qui est déjà dans la réponse ({k})")
    lettres = lambda t: len(re.findall(r"\w", t))
    if lettres(" ".join(k.lstrip("!") for k in keys)) > 0.85 * lettres(q):  # Q29 : 0,7 → 0,85
        out.append("presque toute la question est en termes importants")
    return out


MOIS = r"(janvier|février|fevrier|mars|avril|mai|juin|juillet|août|aout|septembre|octobre|novembre|décembre|decembre)"
SCIENCES_Q29 = {"mathématiques", "physique", "chimie", "physique-chimie", "sciences", "technologie", "nsi", "snt"}


def regles_q29(c, b):
    """Règles du 27 déc. 2026 (Q29, spéc. §5.7 règles 9 et 11) : réponse sur
    une ligne ; fausses réponses du QCM avec une date de même forme que la
    bonne ; date de la question remise en trou dans le texte à trous."""
    out = []
    rep = re.sub(r"<[^>]+>", " ", c["answer"]).strip()
    if "\n" in rep and not c.get("level2Only"):  # v341 : fiche-liste de méthode
        out.append("réponse sur deux lignes : la garder courte, le reste dans le texte à trous, la question poussée ou le complément")
    principale = rep.split("\n")[0]
    w = c.get("wrongs") or []
    def forme(t):
        return (bool(re.search(r"\b(1\d{3}|20\d{2})\b", t)), bool(re.search(r"\b\d{1,2}(er)?\s+" + MOIS, t, re.I)))
    if w and forme(principale)[0]:
        mal = [x for x in w if forme(x) != forme(principale)]
        if mal:
            out.append(f"fausses réponses sans date de même forme que la bonne ({mal[0]})")
    matiere = ((b.get("taxonomy") or {}).get("matiere") or "").lower()
    cl = c.get("cloze")
    if cl and matiere not in SCIENCES_Q29:
        trous = " ".join(str(t.get("answer", "")) for t in cl.get("blanks", []))
        for an in re.findall(r"\b(1\d{3}|20\d{2})\b", c["question"]):
            if an not in trous:
                out.append(f"date de la question ({an}) absente des trous du texte à trous")
    return out


def qualite(keys=None):
    """Défauts de qualité des fiches QCM (remarques du 18 nov. 2026, spéc.
    §5.7) : indice dans la question, bonne réponse plus détaillée que les
    fausses ; et textes à trous (article qui trahit, trous collés).
    Liste à relire : une alerte n'est pas toujours une erreur."""
    d = charge()
    stats = {"indice": 0, "détail": 0, "forme": 0, "texte à trous": 0, "formes poussées": 0, "infos hors trous": 0, "réponse hors trous": 0, "seul": 0, "plusieurs réponses": 0, "termes importants": 0, "trous longs": 0}
    for b in d["boxes"]:
        if keys and b["key"] not in keys:
            continue
        acceptees = set(as_list(b.get("qualite_ok")))
        # Noms déjà présents dans la boîte (titre, description, fiches (a)/(b)).
        contexte = " ".join([b.get("name", ""), b.get("description", "")] + [x["question"] + " " + x["answer"] + " " + (x.get("more") or "") for x in b["cards"]])
        for i, c in enumerate(b["cards"]):
            w = c.get("wrongs") or []
            # 21 nov. 2026 (remarque du propriétaire) : une question qui
            # propose une alternative tirée des propositions (« for ou
            # since ? ») laisse éliminer les autres sans réfléchir. Cette
            # alerte ne s'accepte pas : il faut reformuler la question.
            # 22 nov. 2026 (remarque du propriétaire) : complément qui ne fait
            # que répéter un morceau de la réponse.
            # 25 nov. 2026 (remarques du propriétaire) : la réponse apprise
            # en (a)/(b) revient en trou dans (c). Acceptation à part
            # (« accepte-rappel », champ rappel_ok) : les acceptations
            # d'autres alertes ne la cachent pas.
            if not c.get("level2Only") and reponse_hors_trous(c, exercice_de_langue(b)) and c["question"] not in set(as_list(b.get("rappel_ok"))):
                stats["réponse hors trous"] += 1
                print(f"[{b['key']}#{i}] texte à trous : la réponse de la fiche n'est pas un trou (la redemander en (c)) : {c['question'][:60]}")
            # 28 nov. 2026 : fausse réponse finie par « seul » (« la Milice
            # seule ») ; acceptation à part (« accepte-seul », champ seul_ok)
            # quand « seul » fait partie du sens ou que la bonne réponse est
            # une combinaison (« la règle et le compas »).
            if not boite_de_langue(b) and c["question"] not in set(as_list(b.get("seul_ok"))):
                for msg in fausses_en_seul(c):
                    stats["seul"] += 1
                    print(f"[{b['key']}#{i}] {msg} : {c['question'][:60]}")
            # 21 déc. 2026 : plusieurs bonnes réponses possibles sans les
            # propositions ; acceptation à part (« accepte-unique », champ
            # unique_ok) quand la question attend bien une seule réponse.
            if plusieurs_reponses_possibles(c) and c["question"] not in set(as_list(b.get("unique_ok"))):
                stats["plusieurs réponses"] += 1
                print(f"[{b['key']}#{i}] le complément cite d'autres bonnes réponses : préciser la question pour qu'elle n'en attende qu'une (ou « accepte-unique ») : {c['question'][:60]}")
            if complement_redit(c["answer"], c.get("more")) and c["question"] not in acceptees:
                stats["détail"] += 1
                print(f"[{b['key']}#{i}] le complément répète la réponse : le retirer ou y mettre une vraie explication : {c['question'][:70]}")
            # 24 déc. 2026 (v324) : une question qui cite ses propositions
            # (« Laquelle… : A, B, C ou D ? ») garde exactement ces 3 fausses
            # réponses ; on ne lui en ajoute pas d'autres.
            if len(w) > 3 and sum(1 for x in w if sans_accents(x).strip(" .") in sans_accents(c["question"])) >= 2:
                stats["indice"] += 1
                print(f"[{b['key']}#{i}] la question cite ses propositions : garder seulement ces 3 fausses réponses : {c['question'][:60]}")
            # 24 déc. 2026 : termes importants (effet de mémorisation) ; ne
            # s'acceptent pas : corriger le champ `keys`.
            for msg in termes_importants(c):
                stats["termes importants"] += 1
                print(f"[{b['key']}#{i}] termes importants : {msg} : {c['question'][:60]}")
            alt = question_alternative(c["question"], [c["answer"]] + w)
            if alt:
                stats["indice"] += 1
                print(f"[{b['key']}#{i}] la question propose une alternative ({' ou '.join(alt)}) : reformuler sans citer les propositions : {c['question'][:70]}")
            # 27 déc. 2026 (Q29, remarques du propriétaire) — ne s'acceptent pas.
            for msg in regles_q29(c, b):
                stats["forme"] += 1
                print(f"[{b['key']}#{i}] {msg} : {c['question'][:60]}")
            if c["question"] in acceptees:
                continue  # alerte relue et acceptée (commande « accepte »)
            # 31 déc. 2026 (Q39) : question qui cite plusieurs de ses
            # propositions sous forme de liste (« Lequel de ces agents est
            # mutagène : l'eau, les rayons UV… ou le glucose ? ») ; posée sans
            # ses propositions, elle ne se suffit pas. Les vrais exercices (comparer des nombres, choisir un
            # homophone) s'acceptent avec « accepte ».
            props_q = [re.sub(r"<[^>]+>", " ", str(x)).split("\n")[0].strip(" .") for x in [c["answer"]] + w]
            cites_q = [x for x in props_q if x and sans_accents(x) in sans_accents(c["question"])]
            if len(cites_q) >= 2 and re.search(r":[^?]*\bou\b", c["question"]):
                stats["indice"] += 1
                print(f"[{b['key']}#{i}] la question cite ses propositions en liste : la réécrire pour qu'elle se suffise (Q39) : {c['question'][:70]}")
            principale = re.sub(r"<[^>]+>", " ", c["answer"]).split("\n")[0].strip()
            if w:
                # Indice : un mot de la question qu'on retrouve dans la bonne
                # réponse et dans AUCUNE des fausses (sinon rien ne se devine).
                dans_fausses = set().union(*({m[:6] for m in mots(x)} for x in w))
                commun = ({m[:6] for m in mots(principale)} & {m[:6] for m in mots(c["question"])}) - dans_fausses
                if dans_fausses & {m[:6] for m in mots(c["question"])}:
                    commun = set()  # la question cite aussi des propositions fausses
                if commun:
                    stats["indice"] += 1
                    print(f"[{b['key']}#{i}] indice dans la question ({', '.join(sorted(commun))}) : {c['question'][:70]} → {principale[:40]}")
                plus_long = max(len(x) for x in w)
                if len(principale) > 1.6 * plus_long and len(principale) - plus_long > 15:
                    stats["détail"] += 1
                    print(f"[{b['key']}#{i}] bonne réponse plus détaillée que les fausses ({len(principale)} / {plus_long} caractères) : {principale[:60]}")
                # 19 nov. 2026 (remarques du propriétaire) : un mot présent
                # dans les 3 fausses et absent de la bonne (« seulement »…)
                # donne la forme de la bonne réponse.
                forme = set.intersection(*({m[:6] for m in mots(x)} for x in w)) - {m[:6] for m in mots(c["answer"])}
                forme &= {"seulem", "unique", "toujou", "jamais", "aucune"}  # mots qui restreignent
                if len(w) >= 3 and forme:
                    stats["forme"] += 1
                    print(f"[{b['key']}#{i}] fausses réponses de même forme ({', '.join(sorted(forme))}) : {c['question'][:70]}")
            if c.get("cloze"):
                for msg in probleme_texte_a_trous(c["cloze"]) + fausses_trompeuses(c["cloze"], boite_de_langue(b)):
                    stats["texte à trous"] += 1
                    print(f"[{b['key']}#{i}] texte à trous : {msg}")
            if c.get("cloze"):
                for msg in trous_trop_longs(c["cloze"]):
                    stats["trous longs"] += 1
                    print(f"[{b['key']}#{i}] texte à trous : {msg}")
            hors = infos_hors_trous(c, exercice_de_langue(b))
            if hors:
                stats["infos hors trous"] += 1
                print(f"[{b['key']}#{i}] texte à trous : information donnée en clair, à mettre en trou ({', '.join(hors)}) : {c['question'][:60]}")
            for msg in probleme_formes_poussees(c, contexte):
                stats["formes poussées"] += 1
                print(f"[{b['key']}#{i}] {msg} : {c['question'][:60]}")
    print("alertes :", ", ".join(f"{k} {v}" for k, v in stats.items()))
    return sum(stats.values())


def trous_trop_longs(cloze):
    """30 déc. 2026 (remarques du propriétaire, règle générale) : la bonne
    réponse d'un trou ne doit pas être plus complète que ses fausses
    réponses (elle se devinerait à sa longueur), et une réponse trop longue
    se coupe en plusieurs trous."""
    out = []
    for n, t in enumerate(cloze.get("blanks", []), 1):
        rep = str(t.get("answer", ""))
        fausses = [str(x) for x in t.get("wrongs", [])]
        plus_long = max((len(x) for x in fausses), default=0)
        # 31 déc. 2026 (Q38) : une ligne de code demandée en entier (requête
        # SQL, définition Python) reste un seul trou, comme le veut le format
        # des exercices de NSI ; seule la comparaison des longueurs compte.
        code = re.match(r"\s*(SELECT|INSERT|UPDATE|DELETE|CREATE|def )", rep)
        if len(rep) > 45 and not code:
            out.append(f"trou {n} : réponse trop longue ({len(rep)} caractères), à couper en plusieurs trous : {rep[:50]}")
        elif fausses and len(rep) > 1.4 * plus_long and len(rep) - plus_long > 12:
            out.append(f"trou {n} : bonne réponse plus complète que les fausses ({len(rep)} / {plus_long} caractères) : {rep[:50]}")
    return out


def controles_apres_enregistrement(keys):
    """19 nov. 2026 (demande du propriétaire) : à chaque enregistrement de
    boîtes, contrôles de base ET contrôles de qualité (spéc. §5.7, règles
    9 à 11) sur les boîtes touchées. S'il reste des alertes, l'outil le dit
    clairement et se termine en erreur : le lot est enregistré, mais il
    faut corriger chaque alerte ou l'accepter (« accepte CLE#N ») après
    relecture."""
    verifie(keys)
    print("\n— Contrôles de qualité (spéc. §5.7, règles 9 à 11) —")
    n = qualite(keys)
    if n:
        print(f"\n⚠ {n} alerte(s) de qualité sur les boîtes enregistrées : à corriger, "
              "ou à accepter après relecture (commande « accepte CLE#N »).")
        sys.exit(2)
    print("Qualité : aucune alerte.")


def texte_complete(cloze):
    """Texte à trous rempli avec les bonnes réponses."""
    morceaux = re.split(r"_{3,}", str(cloze.get("text", "")))
    out = morceaux[0]
    for t, suite in zip(cloze.get("blanks", []), morceaux[1:]):
        out += str(t.get("answer", "")) + suite
    return out


def infos(t):
    """Mots significatifs et nombres (dates…) d'un texte."""
    return mots(t) | set(re.findall(r"\d{3,}", t or ""))


# 21 nov. 2026 (remarque du propriétaire) : au stade (c), l'élève n'a pas
# encore vu la question (d) ; un texte à trous qui commence par « Il »,
# « Ce vers », « On »… ne dit pas de quoi il parle. Sont admis les phrases
# d'exercice (verbe entre parenthèses) et les transformations qui citent
# d'abord la phrase de départ entre guillemets.
# 22 nov. 2026 (2e remarque, Verdun) : aussi « C'est… ». Les renvois au
# milieu du texte (« s'y affrontent », « cette Déclaration ») ne se
# repèrent pas sûrement : à relire à chaque lot.
DEBUT_SANS_SUJET = re.compile(
    r"^(C['’]est|Ce|Cet|Cette|Ces|Il|Elle|Ils|Elles|On|Son|Sa|Ses|Leur|Leurs|Le premier|"
    r"La première|Le second|La seconde|Les deux|Chacun|Chacune|Celui|Celle|Ceux|Cela)\b")


def texte_a_trous_sans_sujet(cloze):
    """Vrai si le texte à trous commence par un mot qui renvoie à un sujet
    qu'il ne nomme pas (voir DEBUT_SANS_SUJET)."""
    t = (cloze or {}).get("text", "").strip()
    if not DEBUT_SANS_SUJET.match(t):
        return False
    avant = t.split("___")[0]
    if "(" in t or "«" in avant:
        return False
    # Tournures impersonnelles : « Il y a… », « Il faut… », « On dit que… »
    if re.match(r"^(Il y a|Il faut|Il suffit|Il existe|Il n'existe|On dit|On parle|On appelle|On distingue)\b", t):
        return False
    return True


# 24 nov. 2026 (remarque du propriétaire, « apologue ») : tant qu'une
# information est à apprendre, elle doit être un trou du texte (c). Hors
# des trous ne restent que ce que la question (d) donne déjà et les mots
# de liaison. Repère : un mot de la fiche (question, réponse ou complément
# de la forme (b)) écrit en clair dans le texte, absent de la question (d).
# Les citations « … » (vers, phrase de départ) et les boîtes de langue
# (phrases d'exercice) sont mises à part.
MOTS_DE_LIAISON = {"comme", "environ", "souvent", "chaque", "exemple", "surtout", "alors", "ainsi", "ensuite",
                   "toujours", "beaucoup", "autre", "autres", "abord", "certains", "certaines", "toutes", "faire",
                   "jusqu", "partir", "celui", "celle", "chacun", "chacune", "grace", "parce", "puisque", "lorsqu",
                   "lorsque", "quand", "comme", "notamment", "egalement", "encore", "seule", "seules", "seuls"}


# Boîtes d'exercices de langue (phrases à compléter) : langues étrangères,
# langues anciennes et grammaire ; pas les boîtes de littérature française.
EXERCICE_DE_LANGUE = re.compile(r"(anglais|ang-|-ang|espagnol|esp-|-esp|allemand|all-|-all|ital|latin|lat-|grec|"
                                r"conjug|homophon|grammaire|orthograph|accord|verbe|modes|temps|nature-fonction|ponctuation)", re.I)


def exercice_de_langue(b):
    return bool(EXERCICE_DE_LANGUE.search(b.get("key", "")) or EXERCICE_DE_LANGUE.search(b.get("name", "")))


def reponse_hors_trous(c, langue=False):
    """25 nov. 2026 (remarques du propriétaire) : ce qu'on a appris en (a)
    et (b) revient en trou dans (c), pour le consolider. Vrai si les mots
    importants de la réponse (1re ligne, sans parenthèses) et ses nombres
    ne sont pas, pour au moins la moitié, dans les réponses des trous."""
    cl = c.get("cloze")
    if not cl or langue:
        return False
    rep = re.sub(r"\(.*?\)", " ", str(c.get("answer", "")).split("\n")[0])
    trous = " ".join(str(t.get("answer", "")) for t in cl.get("blanks", []))
    cles = {m[:6] for m in mots(rep)}
    nombres = set(re.findall(r"\d+(?:[.,]\d+)?", rep))
    if not cles and not nombres:
        return False  # « Oui », « Non », formule… : rien à redemander
    dans = {m[:6] for m in mots(trous)}
    n_trous = set(re.findall(r"\d+(?:[.,]\d+)?", trous))
    # 25 nov. 2026 (remarque « utopie ») : pour « Qu'est-ce qu'une utopie ? »,
    # c'est le mot défini qui revient en trou (« Une [utopie] décrit une
    # société [idéale]… »), pas la définition entière.
    m = re.match(r"\s*qu['’]est-ce qu(?:e|['’])\s*(?:(?:un|une|le|la|les|des)\s+|l['’])?(.+?)\s*\?", str(c.get("question", "")), re.I)
    if m:
        defini = {x[:6] for x in mots(m.group(1))}
        if defini and defini <= dans:
            return False
    total = len(cles) + len(nombres)
    trouves = len(cles & dans) + len(nombres & n_trous)
    return trouves * 2 < total


def infos_hors_trous(c, langue=False):
    """Mots de la fiche donnés en clair dans le texte à trous (liste triée)."""
    cl = c.get("cloze")
    if not cl or langue:
        return []
    hors = re.sub(r"_{3,}", " ", str(cl.get("text", "")))
    hors = re.sub(r"«[^»]*»", " ", hors)
    donnes = {m[:5] for m in mots(c.get("q2") or "")}
    # 25 nov. 2026 (remarque « Cuba ») : le contexte de la question (a) doit
    # se retrouver dans (c) ; seuls les mots de la réponse et du complément
    # sont donc à mettre en trous.
    fiche = {m[:5] for m in mots(" ".join([c.get("answer", ""), c.get("more") or ""]))}
    return sorted({m for m in mots(hors) if m[:5] in fiche and m[:5] not in donnes and m not in MOTS_DE_LIAISON})


def probleme_formes_poussees(c, contexte=""):
    """Règles des formes (c) et (d) (spéc. §5.7 règle 11, 19 nov. 2026)."""
    out = []
    if texte_a_trous_sans_sujet(c.get("cloze")):
        out.append("texte à trous qui ne dit pas de quoi il parle (il commence par un pronom ou « ce ») : nommer le sujet")
    q2, a2, cloze = c.get("q2") or "", c.get("a2") or "", c.get("cloze")
    # v341 : une fiche-liste de méthode n'a pas de forme (b) : sa question
    # poussée peut reprendre la question et sa réponse, toute la liste.
    liste = bool(c.get("level2Only"))
    if q2 and not liste:
        mq, mq2 = mots(c["question"]), mots(q2)
        if mq and mq2 and len(mq & mq2) / len(mq | mq2) >= 0.6:
            out.append("question poussée trop proche de la question")
    if a2 and not liste:
        # 19 nov. 2026 (2e remarques) : la forme poussée doit demander plus
        # que la question (b), pas redire sa réponse.
        ia2 = infos(a2)
        if ia2 and len(ia2 & infos(c["question"] + " " + c["answer"])) / len(ia2) >= 0.7:
            out.append("réponse poussée presque identique à la question et à la réponse (b)")
    if q2:
        # Un nom propre qui « tombe du ciel » dans la question poussée doit
        # d'abord apparaître dans la fiche (question, réponse ou complément).
        connu = norm(" ".join([c["question"], c["answer"], c.get("more") or "", contexte])).lower()
        # 21 nov. 2026 : le premier mot d'une phrase citée (« Regarde ! … »,
        # phrase à traduire d'une boîte de langue) ou d'une réplique après un
        # tiret (« — Elle a douze ans ») n'est pas un nom.
        noms = {m for m in re.findall(r"(?<![.?!«—]\s)(?<!^)\b([A-ZÉÈ][a-zéèêëïîôûç]{3,})", q2)}
        nouveaux = sorted(n for n in noms if norm(n).lower() not in connu)
        if nouveaux:
            out.append(f"nom nouveau dans la question poussée, absent du reste de la boîte ({', '.join(nouveaux)})")
    if cloze and a2:
        # 21 nov. 2026 : dans un exercice de langue, le verbe à employer est
        # donné entre parenthèses (« (go) ») ; il ne compte pas dans la phrase.
        rempli = mots(re.sub(r"\([^()]*\)", " ", texte_complete(cloze)))
        if rempli and len(rempli & mots(a2)) / len(rempli) < 0.7:
            out.append("réponse poussée trop éloignée du texte à trous")
    if cloze and q2:
        devoile = set()
        for t in cloze.get("blanks", []):
            devoile |= infos(str(t.get("answer", ""))) & infos(q2)
        if devoile:
            out.append(f"question poussée qui donne une réponse du texte à trous ({', '.join(sorted(devoile))})")
    return out


def accepte(refs, champ="qualite_ok"):
    """Marque des alertes de qualité comme relues et acceptées (le mot
    commun fait partie de la notion à apprendre, la question cite ses
    propositions…) : « CLE#N » ; la question est notée dans le champ
    « qualite_ok » de la boîte, et la commande « qualite » ne la signale
    plus (tant que la question ne change pas)."""
    d = charge()
    boites = {b["key"]: b for b in d["boxes"]}
    for ref in refs:
        cle, _, n = ref.partition("#")
        b = boites[cle]
        q = b["cards"][int(n)]["question"]
        ok = as_list(b.get(champ))
        if q not in ok:
            b[champ] = ok + [q]
        print(f"accepté : [{ref}] {q[:70]}")
    sauve(d)


def verifie(keys=None):
    d = charge()
    pb = 0
    qs, where = [], []
    for b in d["boxes"]:
        if keys and b["key"] not in keys:
            continue
        # 18 nov. 2026 : toutes les boîtes ont une vidéo ; le contrôle vaut
        # désormais pour toute la Librairie (avant, seulement les boîtes modifiées).
        if not b.get("link"):
            print(f"[{b['key']}] pas de lien de boîte")
            pb += 1
        # 27 déc. 2026 : deux fiches identiques (même question, même réponse)
        # dans une boîte empêchent Darwin Admin de les retrouver : l'une
        # revient à chaque import comme « modifiée ou ajoutée ».
        vues = {}
        for i, c in enumerate(b["cards"]):
            cle = (norm(c["question"]), norm(c["answer"]))
            if cle in vues:
                print(f"[{b['key']}#{i}] fiche en double (comme la n° {vues[cle]}) : {c['question'][:60]}")
                pb += 1
            vues.setdefault(cle, i)
        for i, c in enumerate(b["cards"]):
            w = c.get("wrongs")
            if keys:
                # v324 : de 3 à 6 réponses fausses (3 tirées au hasard).
                if not c.get("level2Only") and (not w or not 3 <= len(w) <= 6):  # v341 : fiche-liste sans QCM
                    print(f"[{b['key']}#{i}] QCM incomplet : {c['question'][:60]}")
                    pb += 1
                elif w and len({norm(x) for x in w} | {norm(c["answer"])}) != len(w) + 1:
                    print(f"[{b['key']}#{i}] réponses en double : {c['question'][:60]}")
                    pb += 1
            if hors_sujet(c["question"], b.get("name", "")) or (c.get("q2") and hors_sujet(c["q2"], b.get("name", ""))):
                print(f"[{b['key']}#{i}] fiche hors sujet (programme, épreuve…) : {c['question'][:80]}")
                pb += 1
            if bool(c.get("q2", "").strip()) != bool(c.get("a2", "").strip()):
                print(f"[{b['key']}#{i}] question poussée sans réponse (ou l'inverse) : {c['question'][:60]}")
                pb += 1
            if c.get("cloze") is not None:
                for msg in probleme_texte_a_trous(c["cloze"]):
                    print(f"[{b['key']}#{i}] texte à trous : {msg} : {c['question'][:60]}")
                    pb += 1
            if w:
                qs.append(c["question"])
                where.append(f"{b['key']}#{i}")
    for i in questions_a_revoir(qs):
        print(f"[{where[i]}] question QCM qui renvoie aux propositions : {qs[i][:80]}")
        pb += 1
    print("contrôles :", "aucun problème" if not pb else f"{pb} problème(s)")


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "liste"
    if cmd == "liste":
        n = int(sys.argv[2]) if len(sys.argv) > 2 else 50
        d = charge()
        todo = [b for b in d["boxes"] if a_revoir(b)]
        print(f"{len(todo)} boîtes à revoir")
        for b in todo[:n]:
            print(b["key"], len(b["cards"]), "fiches", "" if b.get("link") else "(sans lien)")
    elif cmd in ("montre", "montre-reste"):
        d = charge()
        for b in d["boxes"]:
            if b["key"] not in sys.argv[2:]:
                continue
            print(f"=== {b['key']} | {b['name']} | {b.get('level','')} | {len(b['cards'])} fiches | lien: {b.get('link','')}")
            for i, c in enumerate(b["cards"]):
                if cmd == "montre-reste" and c.get("wrongs") and not plusieurs_questions(c["question"]):
                    continue
                q = c["question"].replace("\n", " / ")
                a = c["answer"].replace("\n", " / ")
                print(f"{i}. Q: {q}\n   R: {a}" + ("" if not c.get("wrongs") else f"\n   F: {' | '.join(c['wrongs'])}"))
    elif cmd == "applique":
        applique(sys.argv[2])
    elif cmd == "verifie":
        verifie(sys.argv[2:] or None)
    elif cmd == "qualite":
        qualite(sys.argv[2:] or None)
    elif cmd == "accepte":
        accepte(sys.argv[2:])
    elif cmd == "accepte-rappel":
        accepte(sys.argv[2:], "rappel_ok")
    elif cmd == "accepte-seul":
        accepte(sys.argv[2:], "seul_ok")
    elif cmd == "accepte-unique":
        accepte(sys.argv[2:], "unique_ok")
    elif cmd == "decoupe":
        decoupe(sys.argv[2])


if __name__ == "__main__":
    main()
