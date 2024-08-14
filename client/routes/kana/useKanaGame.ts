import React, { useCallback, useMemo, useState } from "react";
import kanaList from "../../helpers/kana.json";
import { Kana } from "./KanaPage";

export const TIME_LIMIT = 5000;
export const HISTORY_LEN = 8;
const REPEAT_AFTER_MIN = 3;
const REPEAT_FREQ = 0.5;
const TEMPERATURE = 1;

export interface KanaGame {
  options: KanaGameOptions;
  setOptions: KanaGameSetOptions;
  answer: string;
  setAnswer: (answer: string) => void;
  submit: () => void;
  nextKana: Kana | null;
  validKana: Kana[];
  firstTime: boolean;
  failed: boolean;
  round: number;
  results: KanaGameResults;
}

export interface KanaGameResult {
  char: string;
  lastRound: number;
  score: number;
  history: Array<{
    failed: boolean;
    time: number;
    round: number;
  }>;
}

export type KanaGameResults = Partial<Record<string, KanaGameResult>>;

export interface KanaGameOptions {
  hiragana: boolean;
  katakana: boolean;
  dakuten: boolean;
  youon: boolean;
  extended: boolean;
  obsolete: boolean;
  enterToEnter: boolean;
}

export type KanaGameSetOptions = <K extends keyof KanaGameOptions>(key: K, value: React.SetStateAction<KanaGameOptions[K]>) => void;

export default function useKanaGame() {
  const [options, setOptionsRaw] = useState({
    hiragana: true,
    katakana: true,
    dakuten: true,
    youon: true,
    extended: false,
    obsolete: false,
    enterToEnter: false,
  });
  const setOptions = useCallback<KanaGameSetOptions>((key, value) => setOptionsRaw(options => ({
    ...options,
    [key]: typeof value === "function" ? value(options[key]) : value,
  })), []);
  
  const [results, setResults] = useState<KanaGameResults>({});
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(1);
  const [lastSolve, setLastSolve] = useState(Date.now());
  
  const validKana = useMemo(() => filterKana(options), [options]);
  const nextKana = useMemo(() => findNext(results, validKana, round), [results, validKana]);
  const firstTime = !!nextKana && !results[nextKana.char];
  
  const solve = useCallback(() => {
    if(!nextKana) return;
    
    setResults(results => ({
      ...results,
      [nextKana.char]: {
        ...results[nextKana.char],
        char: nextKana.char,
        lastRound: round,
        score: calculateScore(results[nextKana.char], failed),
        history: [{
          failed,
          round,
          time: Math.min(TIME_LIMIT, Date.now() - lastSolve),
        }, ...(results[nextKana.char]?.history.slice(0, HISTORY_LEN - 1) || [])],
      },
    }));
    
    setFailed(false);
    setRound(round => round + 1);
    setAnswerRaw("");
    setLastSolve(Date.now());
  }, [failed, lastSolve, nextKana, round]);
  
  const [answer, setAnswerRaw] = useState("");
  const setAnswer = useCallback((answer: string) => {
    setAnswerRaw(answer);
    
    if(!options.enterToEnter && nextKana) {
      if(nextKana.romaji.includes(answer)) {
        solve();
      } else if(!firstTime && nextKana.romaji.every(romaji => !romaji.startsWith(answer))) {
        setFailed(true);
      }
    }
  }, [firstTime, nextKana, options.enterToEnter, solve]);
  
  const submit = useCallback(() => {
    if(!nextKana) return;
    
    if(nextKana.romaji.includes(answer)) {
      solve();
    } else if(!firstTime) {
      setFailed(true);
    }
  }, [firstTime, answer, nextKana, solve]);
  
  return useMemo<KanaGame>(() => ({
    options,
    setOptions,
    answer,
    setAnswer,
    submit,
    nextKana,
    validKana,
    firstTime,
    failed,
    round,
    results,
  }), [answer, failed, nextKana, firstTime, options, results, round, setAnswer, setOptions, submit, validKana]);
}

function filterKana(options: KanaGameOptions): Kana[] {
  return kanaList.filter(kana => {
    if(!options.hiragana && !kana.katakana) return false;
    if(!options.katakana && kana.katakana) return false;
    if(!options.dakuten && (kana.dakuten || kana.handakuten)) return false;
    if(!options.youon && kana.youon) return false;
    if(!options.obsolete && kana.obsolete) return false;
    if(!options.extended && kana.extended) return false;
    return true;
  });
}

function findNext(results: KanaGameResults, validKana: Kana[], round: number): Kana | null {
  const newKana = validKana.find(kana => !results[kana.char]) || null;
  const repeats = validKana.filter(kana => results[kana.char] && round - results[kana.char]!.lastRound >= REPEAT_AFTER_MIN)
                           .map(kana => ({ kana, score: results[kana.char]?.score || 0, cumProb: 0 }));
  
  if(validKana.length === 0) return null;
  else if(!newKana && repeats.length === 0) return randomElement(validKana);
  else if(newKana && repeats.length === 0) return newKana;
  
  if(Math.random() < REPEAT_FREQ) return randomElement(repeats).kana;
  
  repeats.sort((a, b) => b.score - a.score);
  let cumProb = 0;
  for(const rep of repeats) {
    cumProb += 1 - rep.score;
    rep.cumProb = cumProb;
  }
  
  if(cumProb === 0 && newKana) return newKana;
  else if(cumProb === 0) return randomElement(repeats).kana;
  
  const choiceTemp = newKana ? TEMPERATURE : Math.min(TEMPERATURE, cumProb);
  const choice = Math.random() * choiceTemp;
  
  if(choice > cumProb) return newKana;
  else return repeats.reverse().find(rep => rep.cumProb >= choice)?.kana || randomElement(validKana);
}

const randomElement = <T>(array: T[]) => array[Math.floor(Math.random() * array.length)];

function calculateScore(result?: KanaGameResult, failed?: boolean) {
  let history = result?.history?.map(history => history.failed) || [];
  if(failed !== undefined) history = [failed, ...history];
  history = history.slice(0, HISTORY_LEN);
  
  if(history.length === 0) return 0;
  else return history.reduce((acc, fail, n) => fail ? acc : acc + 1 / 2 ** Math.min(n + 1, HISTORY_LEN - 1), 0);
}
