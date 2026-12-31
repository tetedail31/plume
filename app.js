import { RULES, QUESTIONS, CATS } from "./data.js?v=3";
import {
  presentQuestion, buildSession, applyAnswer, ruleState, dueRuleIds,
  categoryStats, overallStats, levelOf, xpForLevel, weekDays, todayStr,
  addDays, diffWords, challengeQuestions, encodeSeed, decodeSeed, newSeed,
  hashStr, mulberry32, MASTERED_BOX, bestStreak, INTERVALS
} from "./core.js?v=3";

const KEY = "plume.v1";
const ruleById = new Map(RULES.map(r => [r.id, r]));
const qById = new Map(QUESTIONS.map(q => [q.id, q]));
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- état ----------
const freshState = () => ({
  v: 1, xp: 0, streak: 0, lastDay: null, days: {}, rules: {}, recent: [],
  settings: { slow: false }
});

let state = load();
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    return { ...freshState(), ...parsed, settings: { ...freshState().settings, ...(parsed.settings || {}) } };
  } catch { return freshState(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }

let tab = "home";
let session = null; // { ids, i, correct, wrong, answers, mode, seed, count }
let lastRng = null;

// ---------- toast & modal ----------
let toastTimer = null;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}
function openModal(html) {
  $("#modalBody").innerHTML = html;
  $("#modalRoot").hidden = false;
  document.body.style.overflow = "hidden";
}
function closeModal() {
  $("#modalRoot").hidden = true;
  document.body.style.overflow = "";
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-close-modal]")) closeModal();
});
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

// ---------- top bar ----------
function renderTop() {
  const s = overallStats(state, RULES);
  $("#streakPill").textContent = state.streak > 0 ? `🔥 ${state.streak} j` : "🔥 0 j";
  $("#xpPill").textContent = `${state.xp || 0} XP · niv. ${levelOf(state.xp)}`;
  return s;
}

// ---------- accueil ----------
function renderHome() {
  const today = todayStr();
  const due = dueRuleIds(state, RULES, today);
  const freshCount = RULES.filter(r => ruleState(state, r.id).seen === 0).length;
  const doneToday = state.days[today] && state.days[today].n > 0;
  const week = weekDays(today);
  const dayNames = ["L", "M", "M", "J", "V", "S", "D"];
  const level = levelOf(state.xp);
  const curBase = xpForLevel(level), nextBase = xpForLevel(level + 1);
  const pct = Math.max(0, Math.min(100, Math.round(100 * ((state.xp - curBase) / Math.max(1, nextBase - curBase)))));
  const ruleOfDay = RULES[hashStr(today) % RULES.length];

  return `
  <div class="view">
    <section class="card hero">
      <div class="eyebrow">Séance du jour · ${doneToday ? "déjà faite" : "≈ 5 minutes"}</div>
      <h1>${doneToday ? "C'est fait pour aujourd'hui." : "Dix questions, cinq minutes."}</h1>
      <p>${due.length
        ? `${due.length} règle${due.length > 1 ? "s" : ""} à revoir aujourd'hui, et ${Math.min(10 - Math.min(due.length, 6), freshCount)} nouvelle${Math.min(10 - Math.min(due.length, 6), freshCount) > 1 ? "s" : ""} à découvrir.`
        : `${freshCount ? "Aucune révision en retard : dix questions pour avancer." : "Tout le parcours est vu : la séance ne fait plus que réviser."}`}</p>
      <button class="btn btn-primary btn-block" id="startDay">${doneToday ? "Refaire une séance" : "Commencer la séance"}</button>
    </section>

    <section class="card">
      <div class="level-row">
        <h2>Ta série</h2>
        <span class="muted">record : ${bestStreak(state.days)} j</span>
      </div>
      <div class="week">
        ${week.map((iso, i) => {
          const has = state.days[iso] && state.days[iso].n > 0;
          return `<div class="day ${has ? "done" : ""} ${iso === today ? "today" : ""}">
            <span>${dayNames[i]}</span><div class="dot">${has ? "✓" : ""}</div>
            <span class="num">${Number(iso.slice(8))}</span>
          </div>`;
        }).join("")}
      </div>
    </section>

    <section class="card">
      <div class="level-row">
        <h2>Niveau ${level}</h2>
        <span class="muted">${state.xp || 0} / ${nextBase} XP</span>
      </div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <p class="muted" style="margin-top:8px">10 XP par bonne réponse. Les règles reviennent au bout de ${INTERVALS.slice(1).join(", ")} jours selon ta réussite.</p>
    </section>

    <section class="card">
      <div class="eyebrow">Règle du jour</div>
      <h2 style="margin-top:4px">${esc(ruleOfDay.title)}</h2>
      <p class="muted" style="margin-top:4px">${esc(ruleOfDay.test)}</p>
      <div class="btn-row">
        <button class="btn btn-small btn-ghost" data-rule="${ruleOfDay.id}">Lire la fiche</button>
      </div>
    </section>

    <p class="muted" style="text-align:center">Tout est enregistré sur cet appareil, sans compte ni serveur.</p>
  </div>`;
}

// ---------- règles ----------
let rulesFilter = { cat: null, q: "" };
function renderRules() {
  const list = RULES.filter(r =>
    (!rulesFilter.cat || r.cat === rulesFilter.cat) &&
    (!rulesFilter.q || (r.title + " " + r.test + " " + r.cat).toLowerCase().includes(rulesFilter.q.toLowerCase()))
  );
  return `
  <div class="view">
    <h1 style="font-size:1.6rem">Les règles</h1>
    <input class="search" id="ruleSearch" type="search" placeholder="Chercher une règle (accord, où, subjonctif…)" value="${esc(rulesFilter.q)}" aria-label="Chercher une règle">
    <div class="chips">
      <button class="chip ${!rulesFilter.cat ? "active" : ""}" data-cat="">Toutes</button>
      ${CATS.map(c => `<button class="chip ${rulesFilter.cat === c ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}
    </div>
    <div style="display:flex;flex-direction:column;gap:8px">
      ${list.length ? list.map(r => {
        const st = ruleState(state, r.id);
        const due = st.seen > 0 && st.due && st.due <= todayStr();
        const badge = !st.seen ? `<span class="badge b-new">Nouvelle</span>`
          : due ? `<span class="badge b-due">À revoir</span>`
          : st.box >= MASTERED_BOX ? `<span class="badge b-mastered">Maîtrisée</span>`
          : `<span class="badge b-seen">En cours</span>`;
        return `<button class="rule-item" data-rule="${r.id}">
          <span><strong>${esc(r.title)}</strong><span class="cat">${esc(r.cat)}</span></span>${badge}
        </button>`;
      }).join("") : `<p class="isEmpty">Aucune règle ne correspond à cette recherche.</p>`}
    </div>
  </div>`;
}

function showRule(id) {
  const r = ruleById.get(id);
  if (!r) return;
  const st = ruleState(state, id);
  const status = !st.seen ? "Pas encore rencontrée" : `${st.ok} bonne${st.ok > 1 ? "s" : ""} réponse${st.ok > 1 ? "s" : ""} · ${st.ko} erreur${st.ko > 1 ? "s" : ""} · revoir le ${st.due || "—"}`;
  openModal(`
    <div class="eyebrow">${esc(r.cat)}</div>
    <h2 id="modalTitle">${esc(r.title)}</h2>
    <div class="rule-box" style="border-top:none;margin-top:8px;padding-top:0">
      <div class="test">Le test : ${esc(r.test)}</div>
      <div class="why">${esc(r.why)}</div>
      <ul>${r.examples.map(e => `<li>${esc(e)}</li>`).join("")}</ul>
      <div class="piege">Piège fréquent : ${esc(r.piege)}</div>
    </div>
    <p class="muted" style="margin-top:12px">${esc(status)}</p>
    <div class="btn-row">
      <button class="btn btn-primary btn-block" id="practiceRule">S'entraîner sur cette règle</button>
    </div>
  `);
  $("#practiceRule").onclick = () => { closeModal(); startCustomSession([id], 4); };
}

// ---------- séance ----------
function startSession(ids, meta = {}) {
  session = { ids, i: 0, correct: 0, wrong: 0, answers: [], mode: meta.mode || "jour", seed: meta.seed || null, label: meta.label || "" };
  current = null;
  presentCurrent();
}

function startDaySession() {
  const today = todayStr();
  const rng = Math.random;
  const ids = buildSession(state, RULES, QUESTIONS, today, { count: 10, rng });
  startSession(ids, { mode: "jour" });
}

function startCustomSession(ruleIds, count) {
  const pool = QUESTIONS.filter(q => ruleIds.includes(q.rule));
  const ids = [];
  const used = new Set();
  let guard = 0;
  while (ids.length < count && pool.length && guard++ < 100) {
    const q = pool[Math.floor(Math.random() * pool.length)];
    if (used.has(q.id) && pool.length > used.size) continue;
    used.add(q.id); ids.push(q.id);
  }
  startSession(ids, { mode: "custom" });
}

function startChallenge(code) {
  const ids = challengeQuestions(code, QUESTIONS, 8);
  if (!ids.length) { toast("Code de défi invalide."); return; }
  startSession(ids, { mode: "defi", seed: code, label: "Défi " + code.toUpperCase() });
}

let current = null; // question présentée + réponse donnée
let answered = false;

function presentCurrent() {
  const q = qById.get(session.ids[session.i]);
  current = presentQuestion(q, mulberry32(hashStr(q.id + ":" + session.i)));
  answered = false;
  render();
}

function recordAnswer(correct, rawInput = null) {
  if (answered) return;
  answered = true;
  const q = current;
  if (correct) session.correct++; else session.wrong++;
  session.answers[session.i] = { ...(session.answers[session.i] || {}), id: q.id, rule: q.rule, correct, raw: rawInput };
  state = applyAnswer(state, q, correct, todayStr());
  save();
  renderTop();
  render();
}

function nextQuestion() {
  session.i++;
  if (session.i >= session.ids.length) { render(); return; }
  presentCurrent();
}

function renderSession() {
  if (!current) return "";
  const q = current;
  const total = session.ids.length;
  const segs = session.ids.map((_, k) => {
    if (k < session.i) {
      const a = session.answers[k];
      return `<div class="seg ${a && a.correct ? "done" : "bad"}"></div>`;
    }
    if (k === session.i) return `<div class="seg now"></div>`;
    return `<div class="seg"></div>`;
  }).join("");

  let body = "";
  if (q.type === "qcm") {
    const parts = q.text.split("___");
    const textHtml = parts.length > 1
      ? `${esc(parts[0])}<span class="blank" aria-label="mot manquant"></span>${esc(parts.slice(1).join("___"))}`
      : `<span class="muted" style="font-family:var(--sans);font-size:1rem">${esc(q.text)}</span>`;
    body = `
      <p class="eyebrow">${esc(q.prompt)} · ${esc(ruleById.get(q.rule).cat)}</p>
      <div class="question-text">${textHtml}</div>
      ${parts.length > 1 ? "" : ""}
      <div class="choices" role="group" aria-label="Choix de réponse">
        ${q.choices.map((ch, i) => {
          const cls = answered ? (i === q.answer ? "good" : (session.answers[session.i] && session.answers[session.i].chosen === i ? "bad" : "")) : "";
          return `<button class="choice ${cls}" data-choice="${i}" ${answered ? "disabled" : ""}>${esc(ch)}</button>`;
        }).join("")}
      </div>`;
  } else if (q.type === "clic") {
    body = `
      <p class="eyebrow">${esc(ruleById.get(q.rule).cat)} · une seule faute</p>
      <div class="question-text" style="font-size:1.15rem;font-family:var(--sans)">${esc(q.prompt)}</div>
      <div class="words">
        ${q.words.map((w, i) => {
          let cls = "";
          let label = esc(w);
          if (answered) {
            if (i === q.bad) { cls = "bad"; label = esc(w) + ` → ${esc(q.fix)}`; }
            else if (session.answers[session.i] && session.answers[session.i].chosen === i) cls = "bad";
          }
          return `<button class="word ${cls}" data-word="${i}" ${answered ? "disabled" : ""}>${label}</button>`;
        }).join("")}
      </div>`;
  } else if (q.type === "dictee") {
    const last = session.answers[session.i];
    const diffHtml = answered && last && last.diff ? renderDiff(last.diff) : "";
    body = `
      <p class="eyebrow">Dictée · ${esc(ruleById.get(q.rule).cat)}</p>
      <div class="question-text" style="font-size:1.2rem;font-family:var(--sans)">${esc(q.prompt)}</div>
      <div class="btn-row" style="margin-top:12px">
        <button class="speaker" id="speakBtn">${ttsAvailable() ? "🔊 Écouter la phrase" : "👁 Afficher la phrase 8 s"}</button>
        <button class="btn btn-small btn-ghost" id="slowBtn" aria-pressed="${state.settings.slow ? "true" : "false"}">Voix lente : ${state.settings.slow ? "oui" : "non"}</button>
      </div>
      <p class="muted" style="margin-top:6px;font-size:.82rem">Rien ne sort ? Vérifie le mode silencieux de l'iPhone et le volume ; sinon la phrase s'affiche à l'écran.</p>
      <div id="fallbackLine"></div>
      <div class="dictee-box">
        <textarea id="dicteeInput" placeholder="Écris la phrase ici…" ${answered ? "disabled" : ""} aria-label="Ta dictée">${answered && last ? esc(last.raw || "") : ""}</textarea>
      </div>
      ${answered ? "" : `<button class="btn btn-primary btn-block" id="checkDictee" style="margin-top:10px">Vérifier</button>`}
      ${diffHtml}`;
  }

  let fb = "";
  if (answered) {
    const a = session.answers[session.i];
    const rule = ruleById.get(q.rule);
    let answerLine = "";
    if (q.type === "qcm") answerLine = `<div class="fb-answer">Réponse : <strong>${esc(q.choices[q.answer])}</strong> — ${esc(q.text.replace("___", q.choices[q.answer]))}</div>`;
    if (q.type === "clic") answerLine = `<div class="fb-answer">Le mot erroné : <strong>${esc(q.words[q.bad])}</strong> → <strong>${esc(q.fix)}</strong></div>`;
    if (q.type === "dictee") answerLine = `<div class="fb-answer">Phrase attendue : <strong>${esc(q.text)}</strong></div>`;
    fb = `
      <div class="feedback ${a.correct ? "good" : "bad"}">
        <div class="fb-title ${a.correct ? "good" : "bad"}">${a.correct ? (q.type === "dictee" ? "Sans faute." : "Bonne réponse.") : (q.type === "dictee" ? "Il reste des différences." : "Ce n'est pas la bonne réponse.")}</div>
        ${answerLine}
        ${q.explain ? `<p class="muted">${esc(q.explain)}</p>` : ""}
        <div class="rule-box">
          <h3>${esc(rule.title)}</h3>
          <div class="test">Le test : ${esc(rule.test)}</div>
          <div class="why">${esc(rule.why)}</div>
        </div>
        <button class="btn btn-primary btn-block" id="nextBtn" style="margin-top:14px">${session.i + 1 >= session.ids.length ? "Voir le résultat" : "Continuer"}</button>
      </div>`;
  }

  return `
  <div class="view">
    <div class="session-head">
      <button class="icon-btn" id="quitBtn" aria-label="Quitter la séance">×</button>
      <div class="seg-bar" aria-label="Question ${session.i + 1} sur ${total}">${segs}</div>
      <span class="muted" style="font-size:.8rem">${session.i + 1}/${total}</span>
    </div>
    <p class="eyebrow">${session.mode === "defi" ? esc(session.label) : session.mode === "custom" ? "Entraînement ciblé" : "Séance du jour"}</p>
    ${body}
    ${fb}
  </div>`;
}

function renderDiff(diff) {
  return `<div class="diff" aria-label="Comparaison mot à mot">${diff.ops.map(o =>
    o.t === "ok" ? `<span class="d-ok">${esc(o.got)}</span>`
      : o.t === "extra" ? `<span class="d-bad">${esc(o.got)}</span>`
      : o.t === "sub" ? `<span class="d-bad">${esc(o.got)}</span><span class="d-miss">${esc(o.exp)}</span>`
      : `<span class="d-miss">${esc(o.exp)}</span>`
  ).join("")}</div>
  <p class="muted" style="margin-top:6px">${diff.errors} différence${diff.errors > 1 ? "s" : ""} sur ${diff.total} mot${diff.total > 1 ? "s" : ""}. Un mot barré suivi d'un mot rouge gras signale un remplacement ; un mot rouge seul manque.</p>`;
}

function ttsAvailable() {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

let voicesCache = [];
let currentUtter = null; // référence conservée : sinon Chrome collecte l'énoncé et ne joue rien
let speechTimer = null;
let diagLines = [];
let diagTimer = null;

function refreshVoices() {
  if (!ttsAvailable()) return voicesCache;
  try { voicesCache = window.speechSynthesis.getVoices() || []; } catch { voicesCache = []; }
  return voicesCache;
}
if (ttsAvailable()) {
  refreshVoices();
  try { window.speechSynthesis.addEventListener("voiceschanged", refreshVoices); } catch {}
}
// iOS ne charge les voix qu'après un premier geste : on les rafraîchit au premier contact
document.addEventListener("pointerdown", () => { refreshVoices(); renderDiag(); }, { once: true, passive: true });

function diagLog(msg) {
  diagLines.push(`${new Date().toLocaleTimeString("fr-FR")} · ${msg}`);
  if (diagLines.length > 12) diagLines.shift();
  renderDiag();
}
function diagStatic() {
  const ua = navigator.userAgent || "";
  const device = /iPhone|iPad|iPod/.test(ua) ? "iOS" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "macOS" : "autre";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Chrome\//.test(ua) && !/Safari\//.test(ua) ? "Chrome" : /Chrome\//.test(ua) ? "Chrome (ou WebView)" : /Safari\//.test(ua) ? "Safari" : /Firefox\//.test(ua) ? "Firefox" : "navigateur";
  const all = refreshVoices();
  const fr = frenchVoices();
  const def = all.find(v => v.default);
  return [
    `appareil : ${device} · ${browser}`,
    `synthèse vocale : ${ttsAvailable() ? "disponible" : "ABSENTE dans cette vue"}`,
    `voix : ${all.length} au total · ${fr.length} en français${fr.length ? " (" + fr.slice(0, 4).map(v => v.name + (v.localService ? "" : " [en ligne]")).join(", ") + ")" : ""}`,
    `voix par défaut : ${def ? def.name + " [" + def.lang + "]" : "aucune"}`
  ].join("\n");
}
function renderDiag() {
  const el = $("#voiceDiag");
  if (!el) return;
  const lines = diagStatic() + "\n---\n" + (diagLines.length ? diagLines.join("\n") : "aucun essai encore");
  el.textContent = lines;
}
function frenchVoices() {
  return refreshVoices().filter(v => /^fr([-_]|$)/i.test(v.lang || ""));
}
function pickFrenchVoice() {
  const fr = frenchVoices();
  return fr.find(v => /fr[-_]FR/i.test(v.lang) && v.localService) || fr.find(v => /fr[-_]FR/i.test(v.lang)) || fr[0] || null;
}

function showFallback(text, reason) {
  const fb = $("#fallbackLine");
  if (!fb) return;
  const why = reason === "unsupported" ? "La synthèse vocale n'est pas disponible dans ce navigateur."
    : reason === "no-voice" ? "Aucune voix de synthèse n'est installée sur cet appareil."
    : "La lecture audio n'a pas démarré (voix indisponible, ou mode silencieux activé sur iPhone).";
  fb.innerHTML = `<div class="fallback-line" id="fbLine">${esc(text)}</div>
    <p class="muted" style="margin-top:6px">${esc(why)} La phrase reste affichée 8 secondes.</p>`;
  const l = $("#fbLine");
  clearTimeout(speechTimer);
  speechTimer = setTimeout(() => { if (l) l.style.visibility = "hidden"; }, 8000);
}

function speak(text, opts = {}) {
  if (!ttsAvailable()) { opts.onFail && opts.onFail("unsupported"); return false; }
  const synth = window.speechSynthesis;
  // Deux essais : la voix française choisie, puis la voix par défaut du système (langue fr-FR imposée).
  const frVoice = pickFrenchVoice();
  const candidates = frVoice ? [frVoice, null] : [null];
  let idx = 0;
  let finished = false;

  const attempt = () => {
    const voice = candidates[idx];
    let done = false;
    const fail = reason => {
      if (done) return;
      done = true;
      diagLog(`essai ${idx + 1} (${voice ? voice.name : "voix par défaut"}) : échec — ${reason}`);
      if (idx + 1 < candidates.length) {
        idx++;
        try { synth.cancel(); } catch {}
        setTimeout(attempt, 60);
      } else if (!finished) {
        finished = true;
        opts.onFail && opts.onFail(reason);
      }
    };
    try {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice && voice.lang ? voice.lang : "fr-FR";
      u.rate = state.settings.slow ? 0.72 : 0.92;
      u.volume = 1;
      if (voice) u.voice = voice;
      currentUtter = u;
      let started = false;
      diagLog(`essai ${idx + 1} : ${voice ? voice.name + " [" + voice.lang + "]" : "voix par défaut"} · débit ${u.rate}`);
      const guard = setTimeout(() => { if (!started) fail("aucun démarrage en 1,8 s"); }, 1800);
      u.onstart = () => {
        started = true; clearTimeout(guard);
        diagLog(`essai ${idx + 1} : démarrage OK`);
        opts.onStart && opts.onStart();
      };
      u.onend = () => {
        clearTimeout(guard);
        diagLog(`essai ${idx + 1} : fin de lecture`);
        if (!finished) { finished = true; opts.onEnd && opts.onEnd(); }
      };
      u.onerror = e => {
        clearTimeout(guard);
        if (!started) fail((e && e.error) || "erreur inconnue");
      };
      try { synth.resume(); } catch {}
      synth.speak(u);
    } catch (err) {
      diagLog("exception : " + (err && err.message ? err.message : err));
      fail("exception");
    }
  };

  if (synth.speaking || synth.pending) {
    try { synth.cancel(); } catch {}
    setTimeout(attempt, 80);
  } else {
    attempt();
  }
  return true;
}

function beep() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { diagLog("bip : WebAudio absent"); return; }
    const ac = new AC();
    if (ac.state === "suspended") ac.resume();
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.value = 660; g.gain.value = 0.15;
    o.connect(g); g.connect(ac.destination);
    o.start();
    setTimeout(() => { try { o.stop(); ac.close(); } catch {} }, 280);
    diagLog("bip joué : si tu ne l'entends pas, le son de l'appareil est coupé ou routé ailleurs");
  } catch (e) { diagLog("bip impossible : " + (e && e.message ? e.message : e)); }
}

function renderResults() {
  const total = session.ids.length;
  const pct = Math.round(100 * session.correct / total);
  const wrongRules = [...new Set(session.answers.filter(a => !a.correct).map(a => a.rule))];
  const today = todayStr();
  const doneToday = state.days[today] && state.days[today].n > 0;
  let title, msg;
  if (pct === 100) { title = "Sans faute !"; msg = "Tout est juste. Les règles reviennent plus tard, de plus en plus espacées."; }
  else if (pct >= 70) { title = "Solide."; msg = "Les règles ratées sont ajoutées à ta liste de révision et reviendront dès demain."; }
  else { title = "C'est en se trompant qu'on apprend."; msg = "Les règles ratées sont ajoutées à ta liste de révision et reviendront dès demain."; }

  let defiShare = "";
  if (session.mode === "defi") {
    defiShare = `<div class="card" style="margin-top:14px"><div class="eyebrow">Ton résultat</div>
      <p style="margin-top:6px;font-size:1.05rem"><strong>${session.correct}/${total}</strong> au défi ${esc(String(session.seed || "").toUpperCase())}.</p>
      <p class="muted" style="margin-top:4px">Envoie ce résultat à la personne qui t'a lancé le défi, ou crée le tien dans l'onglet Défi.</p></div>`;
  }
  return `
  <div class="view">
    <section class="card">
      <div class="eyebrow">Séance terminée</div>
      <h1 style="font-size:1.6rem;margin-top:4px">${title}</h1>
      <div class="score-row" style="margin-top:10px">
        <span class="score-big">${session.correct}/${total}</span>
        <span class="muted">${pct} % de réussite · +${session.correct * 10} XP</span>
      </div>
      <p class="muted" style="margin-top:8px">${msg}</p>
      ${defiShare}
      ${wrongRules.length ? `<div class="rule-box" style="margin-top:14px"><h3>À revoir (${wrongRules.length})</h3>
        <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
          ${wrongRules.map(id => `<button class="rule-item" data-rule="${id}"><span><strong>${esc(ruleById.get(id).title)}</strong><span class="cat">${esc(ruleById.get(id).cat)}</span></span><span class="badge b-due">À revoir</span></button>`).join("")}
        </div></div>` : `<p class="muted" style="margin-top:14px">Aucune règle à revoir : tout a été réussi.</p>`}
      <div class="btn-row">
        <button class="btn btn-primary btn-block" id="homeBtn">Retour à l'accueil</button>
      </div>
    </section>
  </div>`;
}

// ---------- défi ----------
function renderDefi() {
  const params = new URLSearchParams(location.search);
  const incoming = params.get("defi");
  const url = incoming ? `${location.origin}${location.pathname}?defi=${encodeURIComponent(incoming.toUpperCase())}` : "";
  return `
  <div class="view">
    <h1 style="font-size:1.6rem">Défi entre amis</h1>
    ${incoming ? `
    <section class="card" style="border-color:var(--accent)">
      <div class="eyebrow">Défi reçu</div>
      <h2 style="margin-top:4px">Code ${esc(incoming.toUpperCase())}</h2>
      <p class="muted" style="margin-top:4px">Huit questions, les mêmes pour tout le monde. Comparez vos scores.</p>
      <button class="btn btn-accent btn-block" id="joinIncoming" style="margin-top:12px">Jouer le défi</button>
    </section>` : ""}
    <section class="card">
      <h2>Lancer un défi</h2>
      <p class="muted" style="margin-top:4px">Un tirage de 8 questions (orthographe, erreur à cliquer, dictée), figé dans un code. Le lien contient tout : aucun compte, aucun serveur.</p>
      <button class="btn btn-accent btn-block" id="makeDefi" style="margin-top:12px">Créer mon défi</button>
      <div id="defiOut"></div>
    </section>
    <section class="card">
      <h2>Rejoindre un défi</h2>
      <p class="muted" style="margin-top:4px">Saisis le code à 6 caractères qu'on t'a envoyé.</p>
      <input class="code-input" id="defiCode" maxlength="8" placeholder="EX. 4K2M9A" style="margin-top:10px" aria-label="Code du défi">
      <button class="btn btn-primary btn-block" id="joinDefi" style="margin-top:10px">Rejoindre</button>
    </section>
    ${url ? `<div class="link-box">${esc(url)}</div>` : ""}
  </div>`;
}

// ---------- progrès ----------
function renderProgress() {
  const s = overallStats(state, RULES);
  const cats = categoryStats(state, RULES, CATS);
  const today = todayStr();
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const maxN = Math.max(1, ...last7.map(d => (state.days[d] || {}).n || 0));
  const due = dueRuleIds(state, RULES, today);
  return `
  <div class="view">
    <h1 style="font-size:1.6rem">Progrès</h1>
    <div class="stats-grid">
      <div class="stat"><b>${s.accuracy === null ? "—" : s.accuracy + " %"}</b><span class="muted">Précision globale</span></div>
      <div class="stat"><b>${s.mastered} / ${s.total}</b><span class="muted">Règles maîtrisées</span></div>
      <div class="stat"><b>${state.streak}</b><span class="muted">Jours de série</span></div>
      <div class="stat"><b>${state.xp || 0}</b><span class="muted">XP · niveau ${levelOf(state.xp)}</span></div>
    </div>

    <section class="card">
      <h2>Cette semaine</h2>
      <div class="hist" role="img" aria-label="Questions répondues par jour sur les 7 derniers jours">
        ${last7.map(d => {
          const n = (state.days[d] || {}).n || 0;
          const h = Math.round(100 * n / maxN);
          const label = ["D", "L", "M", "M", "J", "V", "S"][new Date(d + "T12:00:00").getDay()];
          return `<div class="col"><span class="muted" style="font-size:.7rem">${n || ""}</span><div class="hbar" style="height:${Math.max(3, h)}%"></div><span class="hlabel">${label}</span></div>`;
        }).join("")}
      </div>
    </section>

    <section class="card">
      <h2>Par domaine</h2>
      ${CATS.map(c => {
        const o = cats[c];
        const pct = o.ok + o.ko ? Math.round(100 * o.ok / (o.ok + o.ko)) : null;
        return `<div class="cat-row">
          <div class="level-row"><span>${esc(c)}</span><span class="muted">${pct === null ? "pas encore vu" : pct + " % · " + o.mastered + "/" + o.rules + " règles maîtrisées"}</span></div>
          <div class="bar"><i style="width:${pct || 0}%"></i></div>
        </div>`;
      }).join("")}
    </section>

    <section class="card">
      <h2>À revoir aujourd'hui (${due.length})</h2>
      ${due.length ? `<div style="display:flex;flex-direction:column;gap:6px;margin-top:10px">
        ${due.map(id => `<button class="rule-item" data-rule="${id}"><span><strong>${esc(ruleById.get(id).title)}</strong><span class="cat">${esc(ruleById.get(id).cat)}</span></span><span class="badge b-due">À revoir</span></button>`).join("")}
      </div>` : `<p class="muted" style="margin-top:6px">Rien en retard. La prochaine séance introduira de nouvelles règles.</p>`}
    </section>

    <section class="card">
      <h2>Voix de dictée</h2>
      <p class="muted" id="voiceInfo" style="margin-top:4px">Vérification en cours…</p>
      <div class="btn-row">
        <button class="btn btn-small" id="testVoice">Tester la voix</button>
        <button class="btn btn-small btn-ghost" id="testBeep">Tester le son (bip)</button>
      </div>
      <div class="link-box" id="voiceDiag" style="margin-top:10px;white-space:pre-wrap" aria-live="polite"></div>
    </section>

    <section class="card">
      <h2>Mes données</h2>
      <p class="muted" style="margin-top:4px">Tout tient dans le stockage de ce navigateur. Exporte un fichier pour changer d'appareil ou garder une copie.</p>
      <div class="btn-row">
        <button class="btn btn-small" id="exportBtn">Exporter</button>
        <label class="btn btn-small btn-ghost" style="cursor:pointer">Importer<input id="importFile" type="file" accept="application/json" hidden></label>
        <button class="btn btn-small btn-ghost" id="resetBtn">Tout effacer</button>
      </div>
    </section>
  </div>`;
}

// ---------- rendu global ----------
function render() {
  if (session) {
    $("#nav").style.display = "none";
    $("#main").innerHTML = session.i >= session.ids.length ? renderResults() : renderSession();
    bindSession();
    return;
  }
  $("#nav").style.display = "";
  renderTop();
  const main = $("#main");
  let html = "";
  if (tab === "home") html = renderHome();
  else if (tab === "rules") html = renderRules();
  else if (tab === "defi") html = renderDefi();
  else if (tab === "progress") html = renderProgress();
  main.innerHTML = html;
  bindView();
}

function setTab(name) {
  tab = name;
  session = null;
  $$("#nav .tab").forEach(b => {
    const on = b.dataset.tab === name;
    b.classList.toggle("active", on);
    if (on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  render();
  window.scrollTo(0, 0);
}

function bindView() {
  if (tab === "home") {
    const b = $("#startDay");
    if (b) b.onclick = () => startDaySession();
  }
  if (tab === "rules") {
    const inp = $("#ruleSearch");
    if (inp) inp.oninput = e => {
      rulesFilter.q = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const el = $("#ruleSearch");
      if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch {} }
    };
    $$(".chip").forEach(ch => ch.onclick = () => { rulesFilter.cat = ch.dataset.cat || null; render(); });
  }
  if (tab === "defi") {
    const mk = $("#makeDefi");
    if (mk) mk.onclick = () => {
      const code = newSeed();
      const link = `${location.origin}${location.pathname}?defi=${code}`;
      $("#defiOut").innerHTML = `
        <div class="link-box" id="defiLink">${esc(link)}</div>
        <div class="btn-row">
          <button class="btn btn-small" id="copyDefi">Copier le lien</button>
          <button class="btn btn-small btn-ghost" id="playDefi">Jouer maintenant</button>
        </div>`;
      $("#copyDefi").onclick = async () => {
        try { await navigator.clipboard.writeText(link); toast("Lien copié."); }
        catch { toast("Copie refusée : sélectionne le lien à la main."); }
      };
      $("#playDefi").onclick = () => startChallenge(code);
    };
    const join = $("#joinDefi");
    if (join) join.onclick = () => {
      const code = $("#defiCode").value.trim();
      if (!decodeSeed(code)) { toast("Code invalide (4 à 8 caractères)."); return; }
      history.replaceState(null, "", `?defi=${encodeURIComponent(code.toUpperCase())}`);
      startChallenge(code.toUpperCase());
    };
    const inc = $("#joinIncoming");
    if (inc) inc.onclick = () => startChallenge(new URLSearchParams(location.search).get("defi") || "");
  }
  if (tab === "progress") {
    const ex = $("#exportBtn");
    if (ex) ex.onclick = () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `plume-${todayStr()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    const imp = $("#importFile");
    if (imp) imp.onchange = async e => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const data = JSON.parse(await f.text());
        if (!data || typeof data !== "object" || !data.rules) throw new Error("format");
        state = { ...freshState(), ...data, settings: { ...freshState().settings, ...(data.settings || {}) } };
        save(); render(); toast("Progression importée.");
      } catch { toast("Fichier illisible : export Plume attendu."); }
    };
    const vi = $("#voiceInfo");
    const updVoice = () => {
      if (!vi) return;
      if (!ttsAvailable()) { vi.textContent = "La synthèse vocale n'est pas disponible dans cette vue. Ouvre la page dans Safari ou Chrome : en attendant, les dictées s'affichent 8 secondes."; return; }
      const fr = frenchVoices();
      const v = pickFrenchVoice();
      vi.textContent = fr.length
        ? `${fr.length} voix française${fr.length > 1 ? "s" : ""} détectée${fr.length > 1 ? "s" : ""}${v ? " — " + v.name + (v.localService ? " (locale)" : " (en ligne)") : ""}.`
        : "Aucune voix française détectée pour l'instant : elles peuvent se charger après un premier appui, ou il faut en installer une dans le système.";
    };
    updVoice();
    renderDiag();
    if (ttsAvailable()) { try { window.speechSynthesis.addEventListener("voiceschanged", () => { updVoice(); renderDiag(); }); } catch {} }
    const tv = $("#testVoice");
    if (tv) tv.onclick = () => {
      diagLines = [];
      renderDiag();
      const ok = speak("La dictée sera lue par cette voix. Si tu entends cette phrase, tout fonctionne.", {
        onStart: () => { toast("Lecture lancée."); updVoice(); },
        onEnd: () => { updVoice(); },
        onFail: () => { toast("Aucune voix disponible sur cet appareil : la phrase s'afficherait à l'écran."); updVoice(); renderDiag(); }
      });
      if (!ok) { toast("Synthèse vocale indisponible dans cette vue : ouvre la page dans Safari ou Chrome."); updVoice(); renderDiag(); }
    };
    const tb = $("#testBeep");
    if (tb) tb.onclick = () => { beep(); renderDiag(); };
    const rs = $("#resetBtn");
    if (rs) rs.onclick = () => {
      if (!confirm("Effacer toute la progression (série, XP, règles) ?")) return;
      state = freshState(); save(); render(); toast("Progression effacée.");
    };
  }
  $$("[data-rule]").forEach(b => b.onclick = () => showRule(b.dataset.rule));
}

function bindSession() {
  if ($("#quitBtn")) $("#quitBtn").onclick = () => {
    if (session.answers.length === 0 || confirm("Quitter la séance ? Les réponses déjà données sont enregistrées.")) {
      session = null; setTab("home");
    }
  };
  if ($("#nextBtn")) $("#nextBtn").onclick = () => nextQuestion();
  if ($("#homeBtn")) $("#homeBtn").onclick = () => { session = null; setTab("home"); };
  $$("[data-rule]").forEach(b => b.onclick = () => showRule(b.dataset.rule));
  const q = current;
  if (!q) return;

  if (q.type === "qcm" && !answered) {
    $$(".choice").forEach(b => b.onclick = () => {
      const i = Number(b.dataset.choice);
      session.answers[session.i] = { ...(session.answers[session.i] || {}), chosen: i };
      recordAnswer(i === q.answer);
    });
  }
  if (q.type === "clic" && !answered) {
    $$(".word").forEach(b => b.onclick = () => {
      const i = Number(b.dataset.word);
      session.answers[session.i] = { ...(session.answers[session.i] || {}), chosen: i };
      recordAnswer(i === q.bad);
    });
  }
  if (q.type === "dictee") {
    if ($("#speakBtn")) $("#speakBtn").onclick = () => {
      const btn = $("#speakBtn");
      btn.disabled = true;
      btn.textContent = "🔊 Lecture…";
      const reset = () => { if (btn) { btn.disabled = false; btn.textContent = "🔊 Réécouter la phrase"; } };
      const ok = speak(q.text, {
        onEnd: reset,
        onFail: reason => { reset(); showFallback(q.text, reason); toast("Pas de voix : la phrase s'affiche à l'écran."); }
      });
      if (!ok) { reset(); showFallback(q.text, "unsupported"); }
    };
    if ($("#slowBtn")) $("#slowBtn").onclick = () => { state.settings.slow = !state.settings.slow; save(); render(); };
    if ($("#checkDictee") && !answered) $("#checkDictee").onclick = () => {
      const input = $("#dicteeInput").value;
      const diff = diffWords(input, q.text);
      session.answers[session.i] = { ...(session.answers[session.i] || {}), raw: input, diff };
      recordAnswer(diff.ok, input);
    };
  }
}

// ---------- navigation ----------
$$("#nav .tab").forEach(b => b.onclick = () => setTab(b.dataset.tab));

// ---------- démarrage ----------
function boot() {
  const params = new URLSearchParams(location.search);
  const defi = params.get("defi");
  if (defi) { tab = "defi"; }
  render();
  if (defi) {
    // garde l'écran de défi reçu pour lancer au clic
    $$("#nav .tab").forEach(b => b.classList.toggle("active", b.dataset.tab === "defi"));
  }
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }
}
boot();
