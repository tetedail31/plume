// Logique pure de Plume : aucun accès au DOM ni au stockage.

export const INTERVALS = [0, 1, 3, 7, 14, 30]; // jours avant la prochaine révision, par boîte (0..5)
export const MASTERED_BOX = 4;

export function hashStr(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function todayStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d + n);
  return todayStr(dt);
}

export function daysBetween(a, b) {
  const pa = a.split("-").map(Number), pb = b.split("-").map(Number);
  const ta = Date.UTC(pa[0], pa[1] - 1, pa[2]);
  const tb = Date.UTC(pb[0], pb[1] - 1, pb[2]);
  return Math.round((tb - ta) / 86400000);
}

// --- Texte et dictée -------------------------------------------------------

export function normalizeText(s) {
  return s
    .normalize("NFC")
    .replace(/[’‘`´]/g, "'")
    .replace(/œ/g, "oe").replace(/Œ/g, "OE")
    .replace(/[«»"“”]/g, " ")
    .replace(/[.,;:!?…()-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function tokenize(s) {
  const n = normalizeText(s);
  return n ? n.split(" ") : [];
}

// Alignement mot à mot (distance d'édition) : un mot mal orthographié = une différence.
export function diffWords(input, target) {
  const a = tokenize(input), b = tokenize(target);
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = 0; i <= n; i++) dp[i][0] = i;
  for (let j = 0; j <= m; j++) dp[0][j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
  const ops = [];
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && a[i - 1] === b[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
      ops.push({ t: "ok", got: a[i - 1], exp: b[j - 1] }); i--; j--;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      ops.push({ t: "sub", got: a[i - 1], exp: b[j - 1] }); i--; j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      ops.push({ t: "extra", got: a[i - 1], exp: null }); i--;
    } else {
      ops.push({ t: "missing", got: null, exp: b[j - 1] }); j--;
    }
  }
  ops.reverse();
  const errors = ops.filter(o => o.t !== "ok").length;
  return { ok: errors === 0, total: b.length, errors, ops };
}

// --- Choix mélangés de façon reproductible --------------------------------

export function presentQuestion(q, rng) {
  if (q.type !== "qcm") return { ...q, choices: q.choices ? q.choices.slice() : undefined, answer: q.answer };
  const order = shuffle(q.choices.map((_, i) => i), rng);
  return {
    ...q,
    choices: order.map(i => q.choices[i]),
    answer: order.indexOf(q.answer)
  };
}

// --- Planification espacée -------------------------------------------------

export function emptyRuleState() { return { box: 0, due: null, seen: 0, ok: 0, ko: 0 }; }

export function ruleState(state, ruleId) {
  return state.rules[ruleId] || emptyRuleState();
}

export function applyRuleResult(prev, correct, today) {
  const r = { ...emptyRuleState(), ...prev };
  r.seen += 1;
  if (correct) {
    r.ok += 1;
    r.box = Math.min(r.box + 1, 5);
    r.due = addDays(today, INTERVALS[r.box]);
  } else {
    r.ko += 1;
    r.box = 0;
    r.due = today;
  }
  return r;
}

export function applyAnswer(state, question, correct, today) {
  const next = {
    ...state,
    rules: { ...state.rules, [question.rule]: applyRuleResult(state.rules[question.rule], correct, today) },
    recent: [...(state.recent || []), question.id].slice(-24),
    xp: (state.xp || 0) + (correct ? 10 : 0),
    days: { ...state.days },
    streak: state.streak || 0,
    lastDay: state.lastDay || null
  };
  const day = next.days[today] || { n: 0, ok: 0 };
  next.days[today] = { n: day.n + 1, ok: day.ok + (correct ? 1 : 0) };
  if (next.lastDay !== today) {
    if (next.lastDay && daysBetween(next.lastDay, today) === 1) next.streak += 1;
    else next.streak = 1;
    next.lastDay = today;
  }
  return next;
}

export function levelOf(xp) {
  return Math.floor(Math.sqrt((xp || 0) / 50)) + 1;
}

export function xpForLevel(level) {
  return 50 * Math.pow(level - 1, 2);
}

// --- Construction d'une séance --------------------------------------------

export function dueRuleIds(state, rules, today) {
  return rules
    .filter(r => {
      const st = state.rules[r.id];
      return st && st.seen > 0 && st.due && st.due <= today;
    })
    .map(r => r.id);
}

export function newRuleIds(state, rules) {
  return rules.filter(r => !(state.rules[r.id] && state.rules[r.id].seen > 0)).map(r => r.id);
}

function pickQuestionForRule(ruleId, questions, used, recent, rng) {
  const pool = questions.filter(q => q.rule === ruleId && !used.has(q.id));
  if (!pool.length) return null;
  const fresh = pool.filter(q => !recent.includes(q.id));
  const list = fresh.length ? fresh : pool;
  return list[Math.floor(rng() * list.length)];
}

// Mélange les types dans une séance de 10 : révisions dues d'abord, puis règles nouvelles,
// puis complément avec les règles les moins vues.
export function buildSession(state, rules, questions, today, opts = {}) {
  const count = opts.count || 10;
  const rng = opts.rng || Math.random;
  const recent = state.recent || [];
  const used = new Set();
  const pickedRules = [];

  const due = dueRuleIds(state, rules, today).sort((a, b) => {
    const sa = state.rules[a] || emptyRuleState(), sb = state.rules[b] || emptyRuleState();
    return (sa.due || "").localeCompare(sb.due || "") || (sb.ko - sa.ko);
  });
  const fresh = newRuleIds(state, rules);

  // au plus 6 révisions dues ; il reste ensuite au moins 4 places pour des règles nouvelles
  for (const r of due.slice(0, Math.min(6, count))) pickedRules.push(r);
  const maxNew = pickedRules.length ? Math.min(4, count - pickedRules.length) : count;
  for (const r of fresh.slice(0, maxNew)) pickedRules.push(r);
  // complément : règles déjà vues, les moins maîtrisées d'abord
  if (pickedRules.length < count) {
    const rest = rules
      .map(r => r.id)
      .filter(id => !pickedRules.includes(id))
      .sort((a, b) => (ruleState(state, a).box - ruleState(state, b).box) || (ruleState(state, b).ko - ruleState(state, a).ko));
    for (const id of rest) {
      if (pickedRules.length >= count) break;
      pickedRules.push(id);
    }
  }
  // dernière boucle si le pool de règles est plus petit que count (impossible ici, mais sûr)
  let idx = 0;
  const out = [];
  while (out.length < count) {
    const ruleId = pickedRules[idx % pickedRules.length] || rules[idx % rules.length].id;
    idx++;
    let qq = pickQuestionForRule(ruleId, questions, used, recent, rng);
    if (!qq) {
      const others = questions.filter(q => !used.has(q.id));
      if (!others.length) break;
      qq = others[Math.floor(rng() * others.length)];
    }
    used.add(qq.id);
    out.push(qq.id);
    if (idx > count * 6) break;
  }
  // variété des types : au moins un clic et une dictée dès que la séance fait 6 questions ou plus
  if (count >= 6) {
    for (const type of ["clic", "dictee"]) {
      const has = out.some(id => questions.find(q => q.id === id).type === type);
      if (has) continue;
      const cand = questions.find(q => q.type === type && !used.has(q.id));
      if (!cand) continue;
      // remplace une question dont la règle est déjà représentée, sinon la dernière question
      const counts = {};
      for (const id of out) { const r = questions.find(q => q.id === id).rule; counts[r] = (counts[r] || 0) + 1; }
      let slot = out.findIndex(id => counts[questions.find(q => q.id === id).rule] > 1 && questions.find(q => q.id === id).type === "qcm");
      if (slot < 0) slot = out.length - 1;
      used.delete(out[slot]);
      out[slot] = cand.id;
      used.add(cand.id);
    }
  }
  return out;
}

// --- Défi partagé : tirage déterministe -----------------------------------

export function encodeSeed(n) {
  const BASE = 36 ** 6;
  return ((n >>> 0) % BASE).toString(36).toUpperCase().padStart(6, "0");
}

export function decodeSeed(s) {
  const clean = String(s || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (clean.length < 4 || clean.length > 8) return null;
  const n = parseInt(clean, 36);
  return Number.isFinite(n) ? (n >>> 0) : null;
}

export function newSeed() {
  return encodeSeed(Math.floor(Math.random() * 0xffffffff));
}

export function challengeQuestions(seedStr, questions, count = 8) {
  const n = decodeSeed(seedStr);
  if (n === null) return [];
  const rng = mulberry32(hashStr("defi:" + n));
  const typeOrder = ["qcm", "clic", "dictee"];
  const out = [];
  const used = new Set();
  // deux questions de chaque type au minimum, puis complément au hasard
  const plan = [];
  for (let round = 0; round < 3; round++) for (const t of typeOrder) plan.push(t);
  for (const t of plan) {
    if (out.length >= count) break;
    const pool = questions.filter(q => q.type === t && !used.has(q.id));
    if (!pool.length) continue;
    const qq = pool[Math.floor(rng() * pool.length)];
    used.add(qq.id); out.push(qq.id);
  }
  while (out.length < count) {
    const pool = questions.filter(q => !used.has(q.id));
    if (!pool.length) break;
    const qq = pool[Math.floor(rng() * pool.length)];
    used.add(qq.id); out.push(qq.id);
  }
  return out;
}

// --- Statistiques -----------------------------------------------------------

export function categoryStats(state, rules, cats) {
  const out = {};
  for (const c of cats) out[c] = { ok: 0, ko: 0, total: 0, mastered: 0, rules: 0 };
  for (const r of rules) {
    const st = ruleState(state, r.id);
    if (!out[r.cat]) out[r.cat] = { ok: 0, ko: 0, total: 0, mastered: 0, rules: 0 };
    const o = out[r.cat];
    o.rules += 1;
    if (st.seen > 0) {
      o.ok += st.ok; o.ko += st.ko; o.total += st.ok + st.ko;
      if (st.box >= MASTERED_BOX) o.mastered += 1;
    }
  }
  return out;
}

export function overallStats(state, rules) {
  let seenRules = 0, mastered = 0, due = 0, ok = 0, ko = 0;
  const today = todayStr();
  for (const r of rules) {
    const st = state.rules[r.id];
    if (!st || st.seen === 0) continue;
    seenRules += 1; ok += st.ok; ko += st.ko;
    if (st.box >= MASTERED_BOX) mastered += 1;
    if (st.due && st.due <= today) due += 1;
  }
  return { seenRules, mastered, due, ok, ko, total: rules.length, accuracy: ok + ko ? Math.round(100 * ok / (ok + ko)) : null };
}

export function weekDays(today) {
  // lundi → dimanche de la semaine ISO courante
  const [y, m, d] = today.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  const dow = (dt.getDay() + 6) % 7;
  const monday = addDays(today, -dow);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function bestStreak(days) {
  const keys = Object.keys(days).filter(k => days[k].n > 0).sort();
  let best = 0, run = 0, prev = null;
  for (const k of keys) {
    if (prev && daysBetween(prev, k) === 1) run += 1; else run = 1;
    if (run > best) best = run;
    prev = k;
  }
  return best;
}
