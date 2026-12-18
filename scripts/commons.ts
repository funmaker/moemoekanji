import * as path from "node:path";

export const DATA_DIR = path.resolve(__dirname, "../data");
export const OUTPUT_DIR = path.resolve(__dirname, "../static/data");

export const JMDICT_FILE = path.join(DATA_DIR, "jmdict-eng.json");
export const WORDFREQ_FILE = path.join(DATA_DIR, "wordfreq-ja.msgpack.gz");
export const SOURCES_FILE = path.join(DATA_DIR, "sources.json");

/** Versions of the downloaded sources */
export interface Sources {
  jmdict: string;
  wordfreq: string;
}
