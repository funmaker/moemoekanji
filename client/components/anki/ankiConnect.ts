import requestJSON from "../../helpers/requestJSON";
import { mapObject } from "../../helpers/utils";

const ANKI_CONNECT_URL = "http://127.0.0.1:8765";
const ANKI_CONNECT_VERSION = 6;
const NOTES_CHUNK = 1000;

const MAX_WORD_LENGTH = 12; // Longer texts are most likely sentences
const JAPANESE_ONLY = /^[\u3041-\u3096\u30a1-\u30faー\u3400-\u9fff々]+$/;
const HAS_KANJI = /[\u3400-\u9fff々]/;

interface AnkiConnectResponse<Res> {
  result: Res;
  error: string | null;
}

export interface AnkiNote {
  modelName: string;
  fields: Record<string, { value: string; order: number }>;
  cards: number[];
}

export interface AnkiDeckWords {
  name: string;
  words: string[];
}

async function ankiRequest<Res>(action: string, params: Record<string, unknown> = {}): Promise<Res> {
  const response = await requestJSON<AnkiConnectResponse<Res>, string>({
    url: ANKI_CONNECT_URL,
    method: "POST",
    data: JSON.stringify({ action, version: ANKI_CONNECT_VERSION, params }),
    noCSRF: true,
  });
  
  if(response.error) throw new AnkiError(`AnkiConnect Error: ${response.error}`);
  
  return response.result;
}

export async function fetchReviewedWords(): Promise<AnkiDeckWords[]> {
  const { permission, requireApikey } = await ankiRequest<{ permission: string; requireApikey?: boolean }>("requestPermission");
  if(permission !== "granted") throw new AnkiError("Access denied. Press Sync again and accept the request in the Anki window.");
  if(requireApikey) throw new AnkiError("AnkiConnect is configured to require an API key, which is not supported.");
  
  const cardIds = await ankiRequest<number[]>("findCards", { query: "-is:new" });
  if(cardIds.length === 0) return [];
  
  const decks = await ankiRequest<Record<string, number[]>>("getDecks", { cards: cardIds });
  const noteIds = await ankiRequest<number[]>("findNotes", { query: "-is:new" });
  
  const notes: AnkiNote[] = [];
  for(let start = 0; start < noteIds.length; start += NOTES_CHUNK) {
    const chunk = await ankiRequest<Array<AnkiNote | Empty>>("notesInfo", { notes: noteIds.slice(start, start + NOTES_CHUNK) });
    notes.push(...chunk.filter((note): note is AnkiNote => "fields" in note)); // Missing notes are returned as {}
  }
  
  const wordFields = findWordFields(notes);
  const cardWords = new Map<number, string>();
  
  for(const note of notes) {
    const word = parseWord(note.fields[wordFields[note.modelName]]?.value);
    if(word) note.cards.forEach(card => cardWords.set(card, word));
  }
  
  return Object.entries(decks)
               .map(([name, cards]) => ({
                 name,
                 words: [...new Set(cards.map(card => cardWords.get(card)).filter(word => word !== undefined))],
               }))
               .filter(deck => deck.words.length > 0)
               .sort((a, b) => a.name.localeCompare(b.name));
}

function findWordFields(notes: AnkiNote[]) {
  const modelFieldsWords: Record<string, Record<string, Set<string>>> = {};
  
  for(const { modelName, fields } of notes) {
    modelFieldsWords[modelName] ??= {};
    
    for(const [name, { value }] of Object.entries(fields)) {
      modelFieldsWords[modelName][name] ??= new Set();
      
      const word = parseWord(value);
      if(word) modelFieldsWords[modelName][name].add(word);
    }
  }
  
  const modelFieldsScores = mapObject(modelFieldsWords, fieldWords => mapObject(fieldWords, words => [...words].reduce((score, word) => score + (HAS_KANJI.test(word) ? 2 : 1), 0)));
  
  return mapObject(modelFieldsScores, fieldsScores =>
    Object.entries(fieldsScores)
          .reduce((best, field) => field[1] > field[1] ? field : best)[0],
  );
}

/** Extracts a word from field's HTML. Returns null if there is anything else than a single Japanese word. */
export function parseWord(html = "") {
  const word = html.replace(/<(rt|rp|style|script)\b[\s\S]*?<\/\1>/gi, "") // Furigana as <ruby>
                   .replace(/<(br|\/?div|\/?p|\/?li)\b[^>]*>/gi, "\n")
                   .replace(/<[^>]*>/g, "")
                   .replace(/&nbsp;/g, " ")
                   .replace(/\{\{c\d+::(.*?)(::.*?)?\}\}/g, "$1") // Cloze deletions
                   .replace(/\[[^\]]*\]/g, "") // [sound:...] and furigana as 漢字[かんじ]
                   .replace(/[(（][^)）]*[)）]/g, "")
                   .split("\n")
                   .map(line => line.replace(/[\s〜～~]/g, "").split(/[・/／]/)[0])
                   .find(line => line.length > 0);
  
  return word && word.length <= MAX_WORD_LENGTH && JAPANESE_ONLY.test(word) ? word : null;
}

export class AnkiError extends Error {}
