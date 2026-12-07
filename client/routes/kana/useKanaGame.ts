import React, { useCallback, useEffect, useMemo, useState } from "react";
import useLocalStorage from "../../hooks/useLocalStorage";
import kanaList from "../../helpers/kana.json";
import { mapObject } from "../../helpers/utils";
import { Kana } from "./KanaPage";

export const TIME_LIMIT = 5000;
export const HISTORY_MAX_LEN = 100;
const REPEAT_AFTER_MIN = 3;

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
  resetProgress: () => void;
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
  refreshChance: number;
  difficulty: number;
  historyLen: number;
}

export type KanaGameSetOptions = <K extends keyof KanaGameOptions>(key: K, value: React.SetStateAction<KanaGameOptions[K]>) => void;

interface KanaGameSave {
  version: number;
  round: number;
  options: KanaGameOptions;
  results: KanaGameResults;
}

function loadGameSave(save: KanaGameSave) {
  if(save.version !== 1) throw new Error(`Unsupported save version, expected: 1, got: ${save.version}`);
  else return save;
}

export default function useKanaGame() {
  const [{
    round,
    options,
    results,
  }, setGameSave] = useLocalStorage<KanaGameSave>("kanaGame", {
    version: 1,
    round: 1,
    options: {
      hiragana: true,
      katakana: true,
      dakuten: true,
      youon: true,
      extended: false,
      obsolete: false,
      enterToEnter: false,
      refreshChance: 0.5,
      difficulty: 1,
      historyLen: 5,
    },
    results: {},
  }, loadGameSave);
  
  const setOptions = useCallback<KanaGameSetOptions>((key, value) => setGameSave(save => ({
    ...save,
    options: {
      ...save.options,
      [key]: typeof value === "function" ? value(save.options[key]) : value,
    },
    results: key === "historyLen"
      ? mapObject(save.results, result => result && ({ ...result, score: calculateScore(value as number, result) }))
      : save.results,
  })), [setGameSave]);
  
  const [failed, setFailed] = useState(false);
  const [lastSolve, setLastSolve] = useState<number | null>(null);
  const [answer, setAnswerRaw] = useState("");
  
  const validKana = useMemo(() => filterKana(options), [options]);
  const nextKana = useMemo(() => findNext(results, validKana, options, round), [options, results, round, validKana]);
  const firstTime = !!nextKana && !results[nextKana.char];
  
  const solve = useCallback(() => {
    if(!nextKana || !lastSolve) return;
    
    setGameSave(save => ({
      ...save,
      results: {
        ...save.results,
        [nextKana.char]: {
          ...save.results[nextKana.char],
          char: nextKana.char,
          lastRound: round,
          score: calculateScore(options.historyLen, save.results[nextKana.char], failed),
          history: [{
            failed,
            round,
            time: Math.min(TIME_LIMIT, Date.now() - lastSolve),
          }, ...(save.results[nextKana.char]?.history.slice(0, HISTORY_MAX_LEN - 1) || [])],
        },
      },
    }));
    
    setFailed(false);
    setGameSave(save => ({ ...save, round: round + 1 }));
    setAnswerRaw("");
    setLastSolve(Date.now());
  }, [failed, lastSolve, nextKana, options.historyLen, round, setGameSave]);
  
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
  
  const resetProgress = useCallback(() => setGameSave(save => ({
    ...save,
    results: {},
  })), [setGameSave]);
  
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setLastSolve(Date.now()), []);
  
  return useMemo<KanaGame>(
    () => ({ options, setOptions, answer, setAnswer, submit, nextKana, validKana, firstTime, failed, round, results, resetProgress }),
            [options, setOptions, answer, setAnswer, submit, nextKana, validKana, firstTime, failed, round, results, resetProgress], // eslint-disable-line @stylistic/indent
  );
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

function findNext(results: KanaGameResults, validKana: Kana[], options: KanaGameOptions, round: number): Kana | null {
  const newKana = validKana.find(kana => !results[kana.char]) || null;
  const repeats = validKana.filter(kana => results[kana.char] && round - results[kana.char]!.lastRound >= REPEAT_AFTER_MIN)
                           .map(kana => ({ kana, score: results[kana.char]?.score || 0, cumProb: 0 }));
  
  if(validKana.length === 0) return null;
  else if(!newKana && repeats.length === 0) return randomElement(validKana);
  else if(newKana && repeats.length === 0) return newKana;
  
  if(Math.random() < options.refreshChance) return randomElement(repeats).kana;
  
  repeats.sort((a, b) => b.score - a.score);
  let cumProb = 0;
  for(const rep of repeats) {
    cumProb += 1 - rep.score;
    rep.cumProb = cumProb;
  }
  
  if(cumProb === 0 && newKana) return newKana;
  else if(cumProb === 0) return randomElement(repeats).kana;
  
  const choiceTemp = newKana ? options.difficulty : Math.min(options.difficulty, cumProb);
  const choice = Math.random() * choiceTemp;
  
  if(choice > cumProb) return newKana;
  else return repeats.reverse().find(rep => rep.cumProb >= choice)?.kana || randomElement(validKana);
}

const randomElement = <T>(array: T[]) => array[Math.floor(Math.random() * array.length)];

function calculateScore(historyLen: number, result?: KanaGameResult, failed?: boolean) {
  let history = result?.history?.map(history => history.failed) || [];
  if(failed !== undefined) history = [failed, ...history];
  history = history.slice(0, historyLen);
  
  if(history.length === 0) return 0;
  else return history.reduce((acc, fail, n) => fail ? acc : acc + 1 / 2 ** Math.min(n + 1, historyLen - 1), 0); // Math.min is needed for it to converge to 1
}
