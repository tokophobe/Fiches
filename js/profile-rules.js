/* ============================================================
   Fiches — règles « profil élève / profil enseignant » (v256, Q6 de la
   spécification). Logique pure, sans écran ni stockage : testée dans
   tests/profile-rules.test.js.

   Un évènement d'agenda appartient à un profil :
   - échéance donnée par l'enseignant à sa classe (classShare) → enseignant ;
   - échéance reçue d'une classe suivie (sharedEventId) → élève ;
   - évènement personnel → le profil où il a été créé (champ `profile`),
     « élève » pour ceux créés avant la v256.
   Les révisions (mode sprint, Révisions prioritaires, Renforcer) ne
   tiennent compte que des évènements du profil élève.
   ============================================================ */
(function (root) {
  "use strict";

  function eventProfile(ev) {
    if (!ev) return "student";
    if (ev.classShare && ev.classShare.classId) return "teacher";
    if (ev.sharedEventId) return "student";
    return ev.profile === "teacher" ? "teacher" : "student";
  }

  /** L'évènement s'affiche-t-il dans l'agenda du profil `role`
   *  ("student" | "teacher") ? v320 : `studentClassIds` (facultatif) =
   *  classes rejointes en élève ; une échéance qu'on a soi-même donnée à
   *  une classe dont on est aussi élève (même compte dans les deux
   *  profils) s'affiche aussi côté élève — l'appli ne crée pas de copie
   *  « élève » des classes dont on est l'enseignant. */
  function eventVisibleInProfile(ev, role, studentClassIds) {
    if (role !== "teacher" && ev && ev.classShare && ev.classShare.classId && studentClassIds && studentClassIds.has(ev.classShare.classId)) return true;
    return eventProfile(ev) === (role === "teacher" ? "teacher" : "student");
  }

  /** L'évènement compte-t-il pour les révisions (sprint, priorités) ?
   *  v325 : comme pour l'agenda (v320), une échéance donnée à une classe
   *  dont on est aussi élève compte aussi pour ses révisions. */
  function eventCountsForRevisions(ev, studentClassIds) {
    if (ev && ev.classShare && ev.classShare.classId && studentClassIds && studentClassIds.has(ev.classShare.classId)) return true;
    return eventProfile(ev) === "student";
  }

  /** v275 : publier une boîte dans la Librairie (et voir ses boîtes
   *  publiées / non publiées) est réservé au profil enseignant. */
  function canPublishToLibrary(role) {
    return role === "teacher";
  }

  const api = { eventProfile, eventVisibleInProfile, eventCountsForRevisions, canPublishToLibrary };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ProfileRules = api;
})(typeof window !== "undefined" ? window : globalThis);
