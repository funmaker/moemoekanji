import kanjivgLines from "./kanjivg.jsonl";

const raw: Array<RawKanji | RawHeader> = kanjivgLines.split("\n")
                                                     .filter(line => !!line)
                                                     .map(line => JSON.parse(line));

const kanjivg = Object.fromEntries(raw.filter((entry): entry is RawKanji => !("header" in entry))
                                      .map(({ code, strokes }) => {
                                        const char = parseCodePoint(code);
                                        
                                        return [char, { char, strokes }];
                                      }));

export default kanjivg;

function parseCodePoint(code: string) {
  return String.fromCodePoint(parseInt(code, 16));
}

interface RawHeader {
  header: true;
  license: string;
  format: string;
  count: number;
  index: string;
}

interface RawKanji {
  index: number;
  code: string;
  strokes: RawStrokeGroup;
}

type RawStroke = RawStrokeGroup | RawStrokeSingle;

interface RawStrokeGroup {
  id: string;
  element: string;
  original?: string;
  part?: number;
  variant?: boolean;
  partial?: boolean;
  position?: string;
  radical?: string;
  childs: RawStroke[];
}

interface RawStrokeSingle {
  id: string;
  stype: string;
  path: string;
  pos: [number, number];
}

export interface Kanji {
  char: string;
  strokes: Stroke;
}

export type Stroke = StrokeGroup | StrokeSingle;
export type StrokeGroup = RawStrokeGroup;
export type StrokeSingle = RawStrokeSingle;
