export type VocabPos = "noun" | "verb" | "adjective" | "adverb" | "other";

export interface VocabWord {
  word: string;
  readings: string[];
  meanings: string[];
  pos: VocabPos;
}

/** Contents of /static/data/vocab.json */
export interface VocabData {
  license: string;
  attribution: string;
  sources: {
    jmdict: string;
    wordfreq: string;
  };
  words: VocabWord[];
}
