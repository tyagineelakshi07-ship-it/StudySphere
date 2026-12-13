// The rule-based quiz generator (no AI, no network).
// It lives in its own file so it can be unit-tested without React.

// Basic, rule-based quiz builder. NOT AI: it splits pasted notes into sentences
// and turns them into questions using word frequency and simple patterns.
// Every question carries the source sentence it came from so answers can be explained.

export const MIN_CHARS = 120;
export const MAX_CHARS = 20000;
export const DIFFICULTIES = ["Easy", "Medium", "Hard"];
export const QUESTION_TYPES = ["MCQ", "True/False"];

// Preferred sentence length (in words) per difficulty.
const RANGES = { Easy: [6, 18], Medium: [10, 28], Hard: [15, 40] };
// Share of MCQs that may be "which describes X?" definition questions.
const DEFINITION_SHARE = { Easy: 0.6, Medium: 0.4, Hard: 0.25 };

const STOPWORDS = new Set(
  ("a an the and or but if then else when while of at by for with about against between into through during before after above below to from up down in out on off over under again further once here there all any both each few more most other some such no nor not only own same so than too very can will just should now is are was were be been being have has had do does did this that these those it its they them their what which who whom whose how why where also may might must shall would could as per via using used use one two many much however therefore thus because while whether").split(" ")
);

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const clean = (s) => s.replace(/\s+/g, " ").trim();
const wordCount = (s) => clean(s).split(" ").filter(Boolean).length;
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const stem = (w) => w.toLowerCase().replace(/(ing|ed|es|s|ly)$/, "");
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const clip = (s, n = 110) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const WORD_RE = /[A-Za-z][A-Za-z'-]{3,}/g;

/** Split notes into clean candidate sentences / lines (unique, 6-40 words, mostly prose). */
function splitSentences(text) {
  const protectedText = text
    .replace(/\r/g, "")
    .replace(/\b(e\.g|i\.e|vs|etc)\./gi, (m) => m.replace(/\./g, "§"));
  const seen = new Set();
  return protectedText
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => clean(s.replace(/§/g, ".").replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "")))
    .filter((s) => {
      const n = wordCount(s);
      if (n < 6 || n > 40) return false;
      const letters = (s.match(/[A-Za-z]/g) || []).length;
      if (letters / s.length < 0.7) return false; // skips code / symbol-heavy lines
      const key = norm(s);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function buildFrequency(text) {
  const freq = new Map();
  const forms = new Map(); // lower-case word -> { original casing: count }
  (text.match(WORD_RE) || []).forEach((w) => {
    const k = w.toLowerCase();
    if (STOPWORDS.has(k)) return;
    freq.set(k, (freq.get(k) || 0) + 1);
    const f = forms.get(k) || {};
    f[w] = (f[w] || 0) + 1;
    forms.set(k, f);
  });
  // Prefer the casing the author used most (e.g. "JavaScript", "useEffect").
  const display = new Map([...forms].map(([k, f]) => [k, Object.entries(f).sort((a, b) => b[1] - a[1])[0][0]]));
  return { freq, display };
}

/** Rough "shape" of a word so swaps/distractors look like the real answer. */
function caseClass(w) {
  if (/[a-z][A-Z]/.test(w)) return "camel";
  return w[0] === w[0].toUpperCase() ? "cap" : "lower";
}
function suffixClass(w) {
  const l = w.toLowerCase();
  if (l.endsWith("ing")) return "ing";
  if (l.endsWith("ed")) return "ed";
  if (l.endsWith("ly")) return "ly";
  if (l.endsWith("s") && !l.endsWith("ss")) return "s";
  return "base";
}

/** Choose the word to hide / swap in a sentence, based on difficulty. */
function pickKeyword(sentence, freq, difficulty) {
  const words = [...new Set(sentence.match(WORD_RE) || [])].filter((w) => !STOPWORDS.has(w.toLowerCase()));
  const candidates = words
    .map((w) => ({ w, f: freq.get(w.toLowerCase()) || 1, first: sentence.startsWith(w) }))
    .filter((c) => !c.first && c.w.length >= 5);
  if (candidates.length === 0) return null;
  const score = (c) =>
    difficulty === "Easy" ? c.f * 3 + c.w.length * 0.3 // common, central terms
    : difficulty === "Hard" ? c.w.length * 1.2 - c.f * 0.5 // longer, more specific terms
    : c.f * 2 + c.w.length * 0.5;
  return candidates.sort((a, b) => score(b) - score(a))[0].w;
}

/** Wrong-but-plausible options: other terms from the notes that are not in this sentence. */
function pickDistractors(answer, sentence, ctx, n = 3, strict = false) {
  const { vocab, difficulty, display } = ctx;
  const inSentence = new Set((sentence.match(WORD_RE) || []).map(stem));
  const base = vocab
    .map((w) => display.get(w) || w)
    .filter((w) => !inSentence.has(stem(w)) && stem(w) !== stem(answer));
  const ac = caseClass(answer);
  const as = suffixClass(answer);
  let pool = base.filter((w) => caseClass(w) === ac && suffixClass(w) === as);
  if (pool.length < n && !strict) pool = base.filter((w) => caseClass(w) === ac);
  if (pool.length < n && !strict) pool = base;
  if (pool.length < n) return null;
  const closeness = (w) => Math.abs(w.length - answer.length);
  // Pool is already ordered by how often the author uses each term, so Easy/T-F swaps use central topic words.
  const ranked = difficulty === "Easy" || n === 1 ? pool : [...pool].sort((a, b) => closeness(a) - closeness(b));
  const window = ranked.slice(0, difficulty === "Hard" ? Math.max(n, 5) : Math.max(n, 8));
  return shuffle(window).slice(0, n);
}

const blankOut = (sentence, word) => sentence.replace(new RegExp(`\\b${escapeRe(word)}\\b`, "g"), "_____");
const explain = (sentence) => `From your notes: “${sentence}”`;

function buildCloze(sentence, ctx) {
  const key = pickKeyword(sentence, ctx.freq, ctx.difficulty);
  if (!key) return null;
  const distractors = pickDistractors(key, sentence, ctx);
  if (!distractors) return null;
  return {
    type: "MCQ",
    q: `Fill in the blank: ${blankOut(sentence, key)}`,
    options: shuffle([{ text: key, correct: true }, ...distractors.map((text) => ({ text, correct: false }))]),
    explanation: explain(sentence),
    source: sentence,
  };
}

/** "Term: a definition" lines read naturally as "Term is a definition"; other colon lines are skipped. */
function toStatement(sentence) {
  const m = sentence.match(TERM_LINE_RE);
  if (!m) return sentence;
  return /^(a|an|the)\s/i.test(m[2]) ? `${clean(m[1])} is ${clean(m[2]).replace(/\.+$/, "")}.` : null;
}

function buildTrueFalse(rawSentence, ctx, wantFalse) {
  const sentence = toStatement(rawSentence);
  if (!sentence) return null;
  const options = () => [
    { text: "True", correct: !wantFalse },
    { text: "False", correct: wantFalse },
  ];
  if (!wantFalse) {
    return { type: "True/False", q: `True or False: ${sentence}`, options: [{ text: "True", correct: true }, { text: "False", correct: false }], explanation: `True — this statement comes directly from your notes: “${sentence}”`, source: sentence };
  }
  const key = pickKeyword(sentence, ctx.freq, ctx.difficulty);
  const swap = key && pickDistractors(key, sentence, ctx, 1, true);
  if (!swap) return null;
  const changed = sentence.replace(new RegExp(`\\b${escapeRe(key)}\\b`, "g"), swap[0]);
  if (changed === sentence) return null;
  return { type: "True/False", q: `True or False: ${changed}`, options: options(), explanation: `False — “${swap[0]}” was substituted for “${key}”. Your notes say: “${sentence}”`, source: sentence };
}

const DEFINITION_RE = /^(.{2,60}?)\s+(?:(?:is|are)\s+(?:defined as\s+)?(?:the|a|an)\s+|refers to\s+(?:the\s+|a\s+|an\s+)?|means\s+(?:the\s+|a\s+|an\s+)?)(.{15,})$/i;
const TERM_LINE_RE = /^([A-Za-z][^:\-–—]{1,50}?)\s*[:\-–—]\s+(.{15,})$/;

function extractDefinitions(text, sentences) {
  const out = [];
  text.split(/\n+/).forEach((line) => {
    const t = clean(line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ""));
    const m = t.match(TERM_LINE_RE);
    if (m && wordCount(m[1]) <= 6) out.push({ term: clean(m[1]), definition: clean(m[2]).replace(/\.+$/, ""), source: t });
  });
  sentences.forEach((s) => {
    const m = s.match(DEFINITION_RE);
    if (m && wordCount(m[1]) <= 6 && !/^(it|this|that|there|which|they)$/i.test(m[1].trim())) {
      out.push({ term: clean(m[1]).replace(/^(a|an|the)\s+/i, ""), definition: clean(m[2]).replace(/\.+$/, ""), source: s });
    }
  });
  const seen = new Set();
  return out.filter((d) => {
    const k = d.term.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function buildDefinition(def, defs, difficulty) {
  const others = defs.filter((o) => o.term !== def.term && norm(clip(o.definition)) !== norm(clip(def.definition)));
  if (others.length < 3) return null;
  const ranked = [...others].sort((a, b) => Math.abs(a.definition.length - def.definition.length) - Math.abs(b.definition.length - def.definition.length));
  const picks = difficulty === "Easy" ? shuffle(others).slice(0, 3) : shuffle(ranked.slice(0, Math.max(3, 5))).slice(0, 3);
  return {
    type: "MCQ",
    q: `Which of the following best describes “${def.term}”?`,
    options: shuffle([{ text: clip(def.definition), correct: true }, ...picks.map((o) => ({ text: clip(o.definition), correct: false }))]),
    explanation: explain(def.source),
    source: def.source,
  };
}

/**
 * Build up to `count` questions from `text`.
 * Returns { questions, notes } where notes explains any shortfall to the user.
 */
export function generateQuizFromText(text, { count = 5, difficulty = "Medium", type = "MCQ" } = {}) {
  const trimmed = text.trim();
  const sentences = splitSentences(trimmed);
  const { freq, display } = buildFrequency(trimmed);
  const vocab = [...freq.entries()].filter(([w]) => w.length >= 5).sort((a, b) => b[1] - a[1]).map(([w]) => w);
  const ctx = { freq, vocab, difficulty, display };

  const [lo, hi] = RANGES[difficulty] ?? RANGES.Medium;
  const inRange = shuffle(sentences.filter((s) => wordCount(s) >= lo && wordCount(s) <= hi));
  const outRange = shuffle(sentences.filter((s) => wordCount(s) < lo || wordCount(s) > hi));

  const questions = [];
  const used = new Set();
  const seenQ = new Set();
  const add = (item, sourceKeys) => {
    if (!item || seenQ.has(norm(item.q))) return false;
    seenQ.add(norm(item.q));
    sourceKeys.forEach((k) => used.add(k));
    questions.push(item);
    return true;
  };
  let relaxed = 0;

  if (type === "MCQ") {
    const defs = extractDefinitions(trimmed, sentences);
    if (defs.length >= 4) {
      const limit = Math.max(1, Math.floor(count * DEFINITION_SHARE[difficulty]));
      for (const d of shuffle(defs)) {
        if (questions.length >= limit) break;
        if (used.has(norm(d.source))) continue;
        add(buildDefinition(d, defs, difficulty), [norm(d.source)]);
      }
    }
    for (const [pool, isRelaxed] of [[inRange, false], [outRange, true]]) {
      for (const s of pool) {
        if (questions.length >= count) break;
        if (used.has(norm(s))) continue;
        if (add(buildCloze(s, ctx), [norm(s)]) && isRelaxed) relaxed++;
      }
    }
  } else {
    // Roughly half true, half false, in random order.
    const flags = shuffle(Array.from({ length: count }, (_, i) => i % 2 === 1));
    for (const [pool, isRelaxed] of [[inRange, false], [outRange, true]]) {
      for (const s of pool) {
        if (questions.length >= count) break;
        if (used.has(norm(s))) continue;
        const wantFalse = flags[questions.length];
        const item = buildTrueFalse(s, ctx, wantFalse) || (wantFalse ? buildTrueFalse(s, ctx, false) : null);
        if (add(item, [norm(s)]) && isRelaxed) relaxed++;
      }
    }
  }

  const final = shuffle(questions).slice(0, count);
  const notes = [];
  if (final.length > 0 && final.length < count) {
    notes.push(`Your material only supports ${final.length} valid question${final.length === 1 ? "" : "s"} of the ${count} requested, so that is how many were generated. Add more full-sentence notes for more.`);
  }
  if (final.length > 0 && relaxed > 0) {
    notes.push(`${relaxed} question${relaxed === 1 ? "" : "s"} came from sentences that don’t fully match the “${difficulty}” length level because there weren’t enough that did.`);
  }
  return { questions: final, notes };
}
