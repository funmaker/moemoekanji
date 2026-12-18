import { SetStateAction, useCallback, useEffect, useMemo, useState } from "react";
import useUserSave from "../../hooks/useUserSave";
import kanaList from "../../helpers/kana.json";
import { createRandom, mapObject, randomElement } from "../../helpers/utils";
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
  progress: number;
  results: KanaGameResults;
  resetProgress: () => void;
  learnAll: () => void;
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
  showExperimental: boolean;
  hideComplete: boolean;
  refreshChance: number;
  difficulty: number;
  historyLen: number;
}

export type KanaGameSetOptions = <K extends keyof KanaGameOptions>(key: K, value: SetStateAction<KanaGameOptions[K]>) => void;

export interface KanaGameState {
  round: number;
  options: KanaGameOptions;
  results: KanaGameResults;
}

const DEFAULT_GAME_STATE: KanaGameState = {
  round: 1,
  options: {
    hiragana: true,
    katakana: true,
    dakuten: true,
    youon: true,
    extended: false,
    obsolete: false,
    enterToEnter: false,
    showExperimental: false,
    hideComplete: false,
    refreshChance: 0.5,
    difficulty: 1,
    historyLen: 5,
  },
  results: {},
};

export default function useKanaGame() {
  const [{ round, options, results }, setGameSave] = useKanaGameSave();
  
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
  
  const [failedChar, setFailedChar] = useState<string | null>(null);
  const [lastSolve, setLastSolve] = useState<number | null>(null);
  const [answer, setAnswerRaw] = useState("");
  
  const validKana = useMemo(() => filterKana(options), [options]);
  const nextKana = useMemo(() => findNext(results, validKana, options, round), [options, results, round, validKana]);
  const firstTime = !!nextKana && !results[nextKana.char];
  const failed = !!nextKana && nextKana.char === failedChar;
  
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
    
    setFailedChar(null);
    setGameSave(save => ({ ...save, round: round + 1 }));
    setAnswerRaw("");
    setLastSolve(Date.now());
  }, [failed, lastSolve, nextKana, options.historyLen, round, setGameSave]);
  
  const setAnswer = useCallback((answer: string) => {
    answer = answer.toLowerCase();
    
    setAnswerRaw(answer);
    
    if(!options.enterToEnter && nextKana) {
      if(nextKana.romaji.includes(answer)) {
        solve();
      } else if(!firstTime && nextKana.romaji.every(romaji => !romaji.startsWith(answer))) {
        setFailedChar(nextKana.char);
      }
    }
  }, [firstTime, nextKana, options.enterToEnter, solve]);
  
  const submit = useCallback(() => {
    if(!nextKana) return;
    
    if(nextKana.romaji.includes(answer)) {
      solve();
    } else if(!firstTime) {
      setFailedChar(nextKana.char);
    }
  }, [firstTime, answer, nextKana, solve]);
  
  const resetProgress = useCallback(() => setGameSave(save => ({
    ...save,
    results: {},
    options: {
      ...save.options,
      hiragana: true,
      katakana: false,
      youon: false,
      dakuten: false,
      extended: false,
      obsolete: false,
      hideComplete: false,
    },
  })), [setGameSave]);
  
  const learnAll = useCallback(() => setGameSave(save => {
    const results = { ...save.results };
    for(const kana of validKana) {
      const result = results[kana.char];
      results[kana.char] = {
        ...result,
        char: kana.char,
        lastRound: round,
        score: 1,
        history: result?.history || [],
      };
    }
    return { ...save, results };
  }), [round, setGameSave, validKana]);
  
  const progress = useMemo(() => calculateProgress(results, validKana), [results, validKana]);
  
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setLastSolve(Date.now()), []);
  
  return useMemo<KanaGame>(
    () => ({ options, setOptions, answer, setAnswer, submit, nextKana, validKana, firstTime, failed, round, progress, results, resetProgress, learnAll }),
            [options, setOptions, answer, setAnswer, submit, nextKana, validKana, firstTime, failed, round, progress, results, resetProgress, learnAll], // eslint-disable-line @stylistic/indent
  );
}

export function useKanaGameSave() {
  const { state: { kanaGame: gameSave = DEFAULT_GAME_STATE }, setState } = useUserSave();
  
  const setGameSave = useCallback((action: SetStateAction<KanaGameState>) => setState(state => ({
    ...state,
    kanaGame: typeof action === "function" ? action(state.kanaGame ?? DEFAULT_GAME_STATE) : action,
  })), [setState]);
  
  return [gameSave, setGameSave] as const;
}

export function calculateProgress(results: KanaGameResults, validKana: Kana[]) {
  return validKana.reduce((acc, val) => acc + (results[val.char]?.score ?? 0), 0) / validKana.length;
}

export function filterKana(options: KanaGameOptions): Kana[] {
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
  const random = createRandom(round);
  const newKana = validKana.find(kana => !results[kana.char]) || null;
  const repeats = validKana.filter(kana => results[kana.char] && round - results[kana.char]!.lastRound >= REPEAT_AFTER_MIN)
                           .map(kana => ({ kana, score: results[kana.char]?.score || 0, cumProb: 0 }));
  
  if(validKana.length === 0) return null;
  else if(!newKana && repeats.length === 0) return randomElement(validKana, random);
  else if(newKana && repeats.length === 0) return newKana;
  
  if(random() < options.refreshChance) return randomElement(repeats, random).kana;
  
  repeats.sort((a, b) => b.score - a.score);
  let cumProb = 0;
  for(const rep of repeats) {
    cumProb += 1 - rep.score;
    rep.cumProb = cumProb;
  }
  
  if(cumProb === 0 && newKana) return newKana;
  else if(cumProb === 0) return randomElement(repeats, random).kana;
  
  const choiceTemp = newKana ? options.difficulty : Math.min(options.difficulty, cumProb);
  const choice = random() * choiceTemp;
  
  if(choice > cumProb) return newKana;
  else return repeats.reverse().find(rep => rep.cumProb >= choice)?.kana || randomElement(validKana, random);
}

function calculateScore(historyLen: number, result?: KanaGameResult, failed?: boolean) {
  let history = result?.history?.map(history => history.failed) || [];
  if(failed !== undefined) history = [failed, ...history];
  history = history.slice(0, historyLen);
  
  if(history.length === 0) return 0;
  else return history.reduce((acc, fail, n) => fail ? acc : acc + 1 / 2 ** Math.min(n + 1, historyLen - 1), 0); // Math.min is needed for it to converge to 1
}
