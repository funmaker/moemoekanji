import * as fs from "node:fs";
import * as path from "node:path";
import { gunzipSync } from "node:zlib";
import { decode } from "@msgpack/msgpack";
import { VocabData, VocabPos } from "../types/data";
import { JMDICT_FILE, OUTPUT_DIR, SOURCES_FILE, Sources, WORDFREQ_FILE } from "./commons";

const WORD_COUNT = 15000;
const MAX_GLOSSES = 3;
// Kana inflections this many times more frequent than the dictionary form belong to something else (たかっ: たかる, 〜たかった)
const MAX_KANA_INFLECTION_RATIO = 100;

const HIRAGANA_ONLY = /^[\u3041-\u3096ー]+$/;
const HAS_KANJI = /[\u3400-\u9fff々]/;
const JAPANESE_ONLY = /^[\u3041-\u3096\u30a1-\u30faー\u3400-\u9fff々]+$/;

// Irregular, outdated, rare and search-only spellings
const BAD_FORM_TAGS = ["iK", "ik", "io", "oK", "ok", "rK", "rk", "sK", "sk"];
const BAD_SENSE_TAGS = [
  "arch", "obs", "rare", "vulg", "X", "derog",
  "surname", "given", "fem", "masc", "person",
  "place", "company", "organization", "product", "work",
];
// Grammar and word fragments rather than vocabulary
const BAD_POS = ["prt", "aux", "aux-v", "aux-adj", "cop", "pref", "suf", "n-pref", "n-suf", "ctr", "unc"];
// Inflections and slang, their frequency has nothing to do with the dictionary words spelled the same way
const MISLEADING = ["あり", "あっ", "まし", "すげ", "わし", "おっさん"];
// Basic words which would be mistaken for grammar, because they share spelling with a particle, suffix, etc.
const NOT_GRAMMAR = ["ない", "こと", "そう", "どう", "こう", "よく", "どの", "たっぷり", "とうとう", "そのもの", "けれど"];

interface JMdictForm {
  common: boolean;
  text: string;
  tags: string[];
}

interface JMdictKana extends JMdictForm {
  appliesToKanji: string[];
}

interface JMdictSense {
  partOfSpeech: string[];
  appliesToKanji: string[];
  appliesToKana: string[];
  dialect: string[];
  misc: string[];
  gloss: Array<{ text: string }>;
}

interface JMdictEntry {
  id: string;
  kanji: JMdictForm[];
  kana: JMdictKana[];
  sense: JMdictSense[];
}

interface Candidate {
  word: string;
  readings: string[];
  meaning: string;
  partOfSpeech: string[];
}

type Frequencies = Map<string, number>;

/** File format: [header, words with frequency of 0 cB, words with frequency of -1 cB, ...] */
function readFrequencies() {
  const [header, ...buckets] = decode(gunzipSync(fs.readFileSync(WORDFREQ_FILE))) as [{ format: string; version: number }, ...string[][]];
  if(header.format !== "cB" || header.version !== 1) throw new Error(`Unsupported wordfreq format: ${JSON.stringify(header)}`);
  
  const frequencies: Frequencies = new Map();
  buckets.forEach((words, centibels) => {
    for(const word of words) frequencies.set(word, 10 ** (-centibels / 100));
  });
  
  return frequencies;
}

const isGoodForm = (form: JMdictForm) => !form.tags.some(tag => BAD_FORM_TAGS.includes(tag));
const appliesTo = (list: string[], text: string) => list.includes("*") || list.includes(text);

/**
 * Picks the usual spelling of the word. Returns null for words written in katakana, as they are mostly loanwords.
 * Only common spellings are used, the rest is mostly names, verb stems and words with misleading frequency.
 */
function pickForm(entry: JMdictEntry, frequencies: Frequencies) {
  const kanji = entry.kanji.filter(form => form.common && isGoodForm(form) && HAS_KANJI.test(form.text) && JAPANESE_ONLY.test(form.text));
  const usuallyKana = entry.sense[0].misc.includes("uk");
  
  if(kanji.length > 0 && !usuallyKana) {
    const frequency = (form: JMdictForm) => frequencies.get(form.text) || 0;
    return kanji.reduce((best, form) => frequency(form) > frequency(best) ? form : best);
  }
  if(entry.kanji.length > 0 && !usuallyKana) return null;
  
  return entry.kana.find(form => form.common && isGoodForm(form) && form.text.length > 1 && HIRAGANA_ONLY.test(form.text)) || null;
}

function toCandidate(entry: JMdictEntry, frequencies: Frequencies) {
  const form = pickForm(entry, frequencies);
  if(!form) return null;
  
  const isKanji = HAS_KANJI.test(form.text);
  const sense = entry.sense.find(({ appliesToKanji, appliesToKana, partOfSpeech, misc, dialect }) =>
    appliesTo(isKanji ? appliesToKanji : appliesToKana, form.text)
    && dialect.length === 0
    && !misc.some(tag => BAD_SENSE_TAGS.includes(tag))
    && !BAD_POS.includes(partOfSpeech[0]));
  if(!sense || sense.gloss.length === 0) return null;
  
  const readings = isKanji
    ? entry.kana.filter(kana => isGoodForm(kana) && appliesTo(kana.appliesToKanji, form.text)).map(kana => kana.text)
    : [form.text];
  if(readings.length === 0) return null;
  
  return {
    word: form.text,
    readings,
    meaning: sense.gloss.slice(0, MAX_GLOSSES).map(gloss => gloss.text).join("; "),
    partOfSpeech: sense.partOfSpeech,
  };
}

/** Kana words which are also particles, auxiliaries, etc. Most of their frequency comes from grammar. */
function findGrammar(entries: JMdictEntry[]) {
  const grammar = entries.filter(entry => entry.sense[0].partOfSpeech.some(pos => BAD_POS.includes(pos)));
  
  return new Set([
    ...MISLEADING,
    ...grammar.flatMap(entry => entry.kana.filter(form => form.common).map(form => form.text)),
  ]);
}

const GODAN_ENDINGS: Record<string, string> = {
  う: "わいえおっ",
  く: "かきけこい",
  ぐ: "がぎげごい",
  す: "さしせそ",
  つ: "たちてとっ",
  ぬ: "なにねのん",
  ぶ: "ばびべぼん",
  む: "まみめもん",
  る: "らりれろっ",
};

/** Inflected forms as split by MeCab, which wordfreq counts separately from the dictionary form */
function getInflections({ word, partOfSpeech }: Candidate) {
  const stem = word.slice(0, -1);
  const ending = word.slice(-1);
  let forms: string[] = [];
  
  if(partOfSpeech.some(pos => pos === "v5k-s")) forms = [..."かきけこっ"].map(kana => stem + kana);
  else if(partOfSpeech.some(pos => pos.startsWith("v5"))) forms = [...GODAN_ENDINGS[ending] || ""].map(kana => stem + kana);
  else if(partOfSpeech.some(pos => pos === "v1" || pos === "v1-s" || pos === "vk")) forms = [stem, stem + "れ", stem + "ろ"];
  else if(partOfSpeech.includes("adj-i")) forms = [stem + "く", stem + "かっ", stem + "けれ"];
  
  // Short kana forms are too ambiguous
  return forms.filter(form => HAS_KANJI.test(form) || form.length >= 3);
}

function getPos(partOfSpeech: string[]): VocabPos {
  for(const pos of partOfSpeech) {
    if(/^v(?!s$)/.test(pos)) return "verb";
    if(pos.startsWith("adj-") && pos !== "adj-no") return "adjective";
    if(pos.startsWith("adv")) return "adverb";
    if(pos === "n" || pos === "pn") return "noun";
  }
  
  return "other";
}

/** Sums up frequencies of all forms of every word */
function rankWords(words: Map<string, Candidate[]>, frequencies: Frequencies) {
  const totals: Frequencies = new Map();
  const claims = new Map<string, Set<string>>();
  
  for(const [word, candidates] of words) {
    const frequency = frequencies.get(word);
    if(!frequency) continue;
    
    totals.set(word, frequency);
    for(const form of candidates.flatMap(getInflections)) {
      if(words.has(form) || !frequencies.has(form)) continue;
      if(!HAS_KANJI.test(form) && frequencies.get(form)! > frequency * MAX_KANA_INFLECTION_RATIO) continue;
      if(!claims.has(form)) claims.set(form, new Set());
      claims.get(form)!.add(word);
    }
  }
  
  // Forms shared by multiple words (行っ: 行く, 行う) are split proportionally to the dictionary forms
  for(const [form, claimants] of claims) {
    const sum = [...claimants].reduce((acc, word) => acc + frequencies.get(word)!, 0);
    for(const word of claimants) {
      totals.set(word, totals.get(word)! + frequencies.get(form)! * frequencies.get(word)! / sum);
    }
  }
  
  return [...totals.entries()]
    .sort(([wordA, a], [wordB, b]) => b - a || (wordA < wordB ? -1 : 1))
    .map(([word]) => word);
}

function toVocabWord(word: string, candidates: Candidate[]) {
  return {
    word,
    readings: [...new Set(candidates.flatMap(candidate => candidate.readings))],
    meanings: [...new Set(candidates.map(candidate => candidate.meaning))],
    pos: getPos(candidates[0].partOfSpeech),
  };
}

function main() {
  for(const file of [JMDICT_FILE, WORDFREQ_FILE, SOURCES_FILE]) {
    if(!fs.existsSync(file)) throw new Error(`Missing ${file}, run "npm run data:update" first`);
  }
  
  const sources = JSON.parse(fs.readFileSync(SOURCES_FILE).toString()) as Sources;
  const entries = (JSON.parse(fs.readFileSync(JMDICT_FILE).toString()) as { words: JMdictEntry[] }).words;
  const frequencies = readFrequencies();
  
  const grammar = findGrammar(entries);
  const words = new Map<string, Candidate[]>();
  for(const entry of entries) {
    const candidate = toCandidate(entry, frequencies);
    if(!candidate || grammar.has(candidate.word) && !NOT_GRAMMAR.includes(candidate.word)) continue;
    if(!words.has(candidate.word)) words.set(candidate.word, []);
    words.get(candidate.word)!.push(candidate);
  }
  
  const ranked = rankWords(words, frequencies);
  console.log(`${entries.length} dictionary entries, ${words.size} usable words, ${ranked.length} with known frequency`);
  if(ranked.length < WORD_COUNT) throw new Error(`Expected at least ${WORD_COUNT} words, the source format might have changed`);
  
  const { words: vocabWords, ...header }: VocabData = {
    license: "CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/",
    attribution: "Derived from JMdict by the Electronic Dictionary Research and Development Group (https://www.edrdg.org/) "
                 + "via jmdict-simplified, ordered using wordfreq by Robyn Speer (https://github.com/rspeer/wordfreq)",
    sources,
    words: ranked.slice(0, WORD_COUNT).map(word => toVocabWord(word, words.get(word)!)),
  };
  
  // One word per line to keep git diffs readable
  const lines = vocabWords.map(word => JSON.stringify(word)).join(",\n");
  const output = path.join(OUTPUT_DIR, "vocab.json");
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.writeFileSync(output, `${JSON.stringify(header).slice(0, -1)},"words":[\n${lines}\n]}\n`);
  
  console.log(`Saved ${vocabWords.length} words to ${path.relative(process.cwd(), output)}`);
}

main();
