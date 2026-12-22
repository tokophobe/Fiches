// v316 : sons des révisions (js/sounds.js).
const test = require("node:test");
const assert = require("node:assert");
const Sounds = require("../js/sounds.js");

test("chaque moment de la révision a son son", () => {
  for (const n of ["flip", "click", "select", "good", "wrong", "fail", "rate-again", "rate-hard", "rate-good", "rate-easy"]) {
    assert.ok(Sounds.recipe(n), n);
  }
  assert.strictEqual(Sounds.recipe("inconnu"), null);
});

test("les sons restent doux et courts", () => {
  for (const n of Sounds.names()) {
    for (const p of Sounds.recipe(n)) {
      assert.ok(p.v * Sounds.MASTER <= 0.25, `${n} : volume trop fort`);
      assert.ok(p.t + p.d <= 0.6, `${n} : son trop long`);
      if (!p.noise) assert.ok(p.f >= 200 && p.f <= 1400, `${n} : note trop grave ou trop aiguë`);
    }
  }
});

test("les sons de l'évaluation montent de « je ne savais pas » à « parfaitement »", () => {
  const top = (n) => Math.max(...Sounds.recipe(n).map((p) => p.f));
  assert.ok(top("rate-again") < top("rate-hard"));
  assert.ok(top("rate-hard") < top("rate-good"));
  assert.ok(top("rate-good") < top("rate-easy"));
});

test("le retournement de fiche et le clic des boutons restent feutrés", () => {
  const flip = Sounds.recipe("flip")[0];
  assert.ok(flip.filter === "lowpass" && flip.from <= 900 && flip.a >= 0.08, "souffle grave, filtré, montée lente");
  assert.ok(flip.v * Sounds.MASTER <= 0.06, "souffle discret");
  for (const p of Sounds.recipe("click")) {
    assert.ok(p.noise, "clic de baguettes : un claquement, pas une note");
    assert.ok(p.d <= 0.03 && p.v * Sounds.MASTER <= 0.08, "clic très court et discret");
  }
});

test("les sons sont activés par défaut et se coupent", () => {
  assert.strictEqual(Sounds.isEnabled(), true);
  Sounds.setEnabled(false);
  assert.strictEqual(Sounds.isEnabled(), false);
  Sounds.play("good"); // sans navigateur : ne fait rien, sans erreur
  Sounds.setEnabled(true);
  assert.strictEqual(Sounds.isEnabled(), true);
});
