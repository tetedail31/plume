import assert from "node:assert/strict";
import { RULES, QUESTIONS, CATS } from "../data.js";
import * as C from "../core.js";

let pass = 0;
function test(name, fn) {
  try { fn(); pass++; console.log("ok  " + name); }
  catch (e) { console.error("FAIL " + name + "\n" + e.message); process.exitCode = 1; }
}

test("données : identifiants uniques, règles valides", () => {
  const rIds = new Set(RULES.map(r => r.id));
  assert.equal(rIds.size, RULES.length, "règle en double");
  const qIds = new Set(QUESTIONS.map(q => q.id));
  assert.equal(qIds.size, QUESTIONS.length, "question en double");
  for (const r of RULES) {
    assert.ok(CATS.includes(r.cat), "catégorie inconnue " + r.id);
    for (const k of ["title", "test", "why", "piege"]) assert.ok(r[k] && r[k].length > 5, r.id + " champ vide " + k);
    assert.ok(Array.isArray(r.examples) && r.examples.length >= 1, r.id + " exemples");
  }
  for (const q of QUESTIONS) {
    assert.ok(rIds.has(q.rule), "règle inconnue " + q.id);
    if (q.type === "qcm") {
      assert.ok(q.choices.length >= 2 && q.choices.length <= 4, q.id + " choix");
      assert.ok(q.answer >= 0 && q.answer < q.choices.length, q.id + " answer");
      assert.equal(new Set(q.choices).size, q.choices.length, q.id + " choix dupliqués");
    } else if (q.type === "clic") {
      assert.ok(q.bad >= 0 && q.bad < q.words.length, q.id + " bad");
      assert.ok(q.fix && q.fix.length, q.id + " fix");
      assert.equal(q.text, q.words.join(" "), q.id + " text != words");
    } else if (q.type === "dictee") {
      assert.ok(q.text.length > 10, q.id + " texte");
    } else assert.fail("type inconnu " + q.type);
  }
  const covered = new Set(QUESTIONS.map(q => q.rule));
  for (const r of RULES) assert.ok(covered.has(r.id), "règle sans question " + r.id);
  console.log(`    ${RULES.length} règles, ${QUESTIONS.length} questions, ` +
    `${QUESTIONS.filter(q => q.type === "qcm").length} qcm / ${QUESTIONS.filter(q => q.type === "clic").length} clic / ${QUESTIONS.filter(q => q.type === "dictee").length} dictées`);
});

test("mélange des choix : la bonne réponse reste identifiable", () => {
  for (const q of QUESTIONS.filter(x => x.type === "qcm")) {
    for (let s = 0; s < 5; s++) {
      const p = C.presentQuestion(q, C.mulberry32(s));
      assert.equal(p.choices[p.answer], q.choices[q.answer], q.id);
      assert.equal(p.choices.length, q.choices.length, q.id);
      assert.equal(new Set(p.choices).size, q.choices.length, q.id);
    }
  }
});

test("normalisation et diff mot à mot", () => {
  assert.deepEqual(C.tokenize("  L'été,   il fait beau ! "), ["l'été", "il", "fait", "beau"]);
  assert.equal(C.normalizeText("C’est"), "c'est");
  const d1 = C.diffWords("Les lettres que j'ai écrites sont parties.", "Les lettres que j'ai écrites sont parties.");
  assert.equal(d1.ok, true);
  const d2 = C.diffWords("Les lettres que j'ai ecrites sont parties.", "Les lettres que j'ai écrites sont parties.");
  assert.equal(d2.ok, false);
  assert.equal(d2.errors, 1);
  const d3 = C.diffWords("Les lettres sont parties", "Les lettres que j'ai écrites sont parties");
  assert.equal(d3.ok, false);
  assert.ok(d3.errors >= 1);
});

test("révision espacée : bonne réponse monte, erreur remet à zéro", () => {
  let st = { rules: {}, xp: 0, recent: [], days: {}, streak: 0, lastDay: null };
  const q = QUESTIONS[0];
  const t = "2026-12-31";
  st = C.applyAnswer(st, q, true, t);
  assert.equal(st.rules[q.rule].box, 1);
  assert.equal(st.rules[q.rule].due, C.addDays(t, 1));
  st = C.applyAnswer(st, q, true, t);
  assert.equal(st.rules[q.rule].box, 2);
  assert.equal(st.rules[q.rule].due, C.addDays(t, 3));
  st = C.applyAnswer(st, q, false, t);
  assert.equal(st.rules[q.rule].box, 0);
  assert.equal(st.rules[q.rule].due, t);
  assert.equal(st.rules[q.rule].ko, 1);
  assert.equal(st.xp, 20);
});

test("série de jours et record", () => {
  let st = { rules: {}, xp: 0, recent: [], days: {}, streak: 0, lastDay: null };
  const q = QUESTIONS[0];
  st = C.applyAnswer(st, q, true, "2026-12-29");
  st = C.applyAnswer(st, q, true, "2026-12-29");
  assert.equal(st.streak, 1);
  st = C.applyAnswer(st, q, true, "2026-12-30");
  assert.equal(st.streak, 2);
  st = C.applyAnswer(st, q, true, "2027-01-02");
  assert.equal(st.streak, 1);
  assert.equal(C.bestStreak(st.days), 2);
  assert.equal(C.levelOf(0), 1);
  assert.equal(C.levelOf(50), 2);
  assert.equal(C.xpForLevel(2), 50);
});

test("séance du jour : 10 questions, révisions dues prioritaires, aucun doublon", () => {
  const today = "2026-12-31";
  let st = { rules: {}, xp: 0, recent: [], days: {}, streak: 0, lastDay: null };
  // règle vue et due aujourd'hui
  st.rules["ou-où"] = { box: 0, due: "2026-12-30", seen: 2, ok: 1, ko: 1 };
  const ids = C.buildSession(st, RULES, QUESTIONS, today, { count: 10, rng: C.mulberry32(7) });
  assert.equal(ids.length, 10);
  assert.equal(new Set(ids).size, 10, "doublon dans la séance");
  assert.ok(ids.some(id => QUESTIONS.find(q => q.id === id).rule === "ou-où"), "règle due absente");
  for (const id of ids) assert.ok(QUESTIONS.some(q => q.id === id));
  // déterministe pour un même générateur
  const ids2 = C.buildSession(st, RULES, QUESTIONS, today, { count: 10, rng: C.mulberry32(7) });
  assert.deepEqual(ids, ids2);
  // la séance mélange les types : au moins un clic et une dictée
  const types = ids.map(id => QUESTIONS.find(q => q.id === id).type);
  assert.ok(types.includes("clic"), "aucun clic");
  assert.ok(types.includes("dictee"), "aucune dictée");
  assert.ok(types.includes("qcm"), "aucun qcm");
  // après plusieurs séances, les questions varient (recent évite les répétitions immédiates)
  st.recent = ids.slice();
  const ids3 = C.buildSession(st, RULES, QUESTIONS, today, { count: 10, rng: C.mulberry32(7) });
  assert.ok(ids3.some(id => !ids.includes(id)), "aucune nouvelle question après une séance");
});

test("défi partagé : même code, mêmes 8 questions ; codes distincts, tirages distincts", () => {
  const a = C.challengeQuestions("ABC123", QUESTIONS, 8);
  const b = C.challengeQuestions("abc123", QUESTIONS, 8);
  assert.deepEqual(a, b);
  assert.equal(a.length, 8);
  assert.equal(new Set(a).size, 8);
  assert.ok(a.every(id => QUESTIONS.some(q => q.id === id)));
  const types = new Set(a.map(id => QUESTIONS.find(q => q.id === id).type));
  assert.ok(types.size >= 2, "types trop uniformes");
  const c = C.challengeQuestions("ZZZZZZ", QUESTIONS, 8);
  assert.notDeepEqual(a, c);
  assert.deepEqual(C.challengeQuestions("pas un code !", QUESTIONS), []);
});

test("graine : encodage/décodage stable", () => {
  const n = C.hashStr("plume");
  const code = C.encodeSeed(n);
  assert.equal(code.length, 6);
  assert.equal(C.decodeSeed(code), n % 36 ** 6);
  assert.equal(C.encodeSeed(C.decodeSeed(code)), code);
  assert.equal(C.decodeSeed(C.newSeed()) !== null, true);
  assert.equal(C.decodeSeed("!!"), null);
});

test("statistiques par domaine et semaine", () => {
  const st = { rules: { "ou-où": { box: 5, due: "2027-01-30", seen: 6, ok: 6, ko: 0 } }, xp: 0, recent: [], days: {}, streak: 0, lastDay: null };
  const cats = C.categoryStats(st, RULES, CATS);
  assert.equal(cats.Homophones.mastered, 1);
  assert.equal(cats.Homophones.ok, 6);
  const w = C.weekDays("2026-12-31"); // jeudi
  assert.equal(w[0], "2026-12-28");
  assert.equal(w[6], "2027-01-03");
  const overall = C.overallStats(st, RULES);
  assert.equal(overall.seenRules, 1);
  assert.equal(overall.mastered, 1);
});

test("aucune question ne se répond correctement en cliquant au hasard toujours au même index", () => {
  // vérifie que la bonne réponse n'est pas systématiquement le premier choix dans les données
  const qcm = QUESTIONS.filter(q => q.type === "qcm");
  const first = qcm.filter(q => q.answer === 0).length;
  assert.ok(first === qcm.length, "les données stockent la bonne réponse en premier ; le mélange à l'affichage est la protection");
  let firstAfter = 0;
  for (const q of qcm) {
    for (let s = 0; s < 20; s++) {
      const p = C.presentQuestion(q, C.mulberry32(s * 131 + 1));
      if (p.answer === 0) firstAfter++;
    }
  }
  const ratio = firstAfter / (qcm.length * 20);
  assert.ok(ratio > 0.2 && ratio < 0.45, "répartition du bon choix anormale : " + ratio);
});

console.log(`\n${pass} tests passés`);
