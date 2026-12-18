import { useCallback, useEffect, useMemo, useReducer } from "react";
import { VocabData, VocabWord } from "../../../types/data";
import requestJSON from "../../helpers/requestJSON";
import useUserSave from "../../hooks/useUserSave";
import { createHypotheses, createQuestion, estimateVocab, Hypothesis, updateProbabilities, VocabQuestion } from "./vocabUtils";

export const TEST_LENGTH = 60;
export const TEST_OPTIONS = 4;

export interface VocabTestStats {
  correct: number;
  incorrect: number;
  skipped: number;
}

export interface VocabTestStateStart {
  step: "start";
}

export interface VocabTestStateLoading {
  step: "loading";
}

export interface VocabTestStateInProgress {
  step: "inProgress";
  words: VocabWord[];
  hypotheses: Hypothesis[];
  probabilities: number[];
  usedRanks: number[];
  stats: VocabTestStats;
  question: VocabQuestion;
}

export interface VocabTestStateEnd {
  step: "end";
  words: VocabWord[];
  hypotheses: Hypothesis[];
  probabilities: number[];
  stats: VocabTestStats;
}

export type VocabTestState = VocabTestStateStart | VocabTestStateLoading | VocabTestStateInProgress | VocabTestStateEnd;

export interface VocabTestResult {
  estimation: number;
  error: number;
  total: number;
  date: number;
}

export type VocabTestAction
  = { type: "load" }
  | { type: "loadFailed" }
  | { type: "start"; words: VocabWord[]; seed: number }
  | { type: "answer"; option: number | null; seed: number };

export function vocabTestReducer(state: VocabTestState, action: VocabTestAction): VocabTestState {
  switch(action.type) {
    case "load":
      return { step: "loading" };
    case "loadFailed":
      return { step: "start" };
    case "start": {
      const { words, seed } = action;
      const hypotheses = createHypotheses(words.length);
      const probabilities = hypotheses.map(() => 1 / hypotheses.length);
      
      return {
        step: "inProgress",
        words,
        hypotheses,
        probabilities,
        usedRanks: [],
        stats: { correct: 0, incorrect: 0, skipped: 0 },
        question: createQuestion(words, hypotheses, probabilities, [], seed, TEST_OPTIONS),
      };
    }
    case "answer": {
      if(state.step !== "inProgress") return state;
      
      const { words, hypotheses, question } = state;
      const { option, seed } = action;
      const correct = option === question.correctOption;
      const usedRanks = [...state.usedRanks, question.rank];
      const probabilities = updateProbabilities(hypotheses, state.probabilities, question.rank, correct);
      
      const stats = { ...state.stats };
      if(option === null) stats.skipped += 1;
      else if(correct) stats.correct += 1;
      else stats.incorrect += 1;
      
      if(usedRanks.length >= TEST_LENGTH) return { step: "end", words, hypotheses, probabilities, stats };
      
      return {
        ...state,
        probabilities,
        usedRanks,
        stats,
        question: createQuestion(words, hypotheses, probabilities, usedRanks, seed, TEST_OPTIONS),
      };
    }
  }
}

export function useVocabTestSave() {
  const { state: { vocabTest: result }, setState } = useUserSave();
  
  const setResult = useCallback((vocabTest?: VocabTestResult) => setState(save => ({ ...save, vocabTest })), [setState]);
  
  return [result, setResult] as const;
}

export default function useVocabTest() {
  const [result, setResult] = useVocabTestSave();
  const [state, dispatch] = useReducer(vocabTestReducer, { step: "start" });
  
  const onStart = useCallback(async () => {
    if(state.step === "loading") return;
    
    let words = "words" in state ? state.words : null;
    if(!words) {
      dispatch({ type: "load" });
      
      try {
        ({ words } = await requestJSON<VocabData>({ url: "/static/data/vocab.json" }));
      } catch(error) {
        dispatch({ type: "loadFailed" });
        throw error;
      }
    }
    
    dispatch({ type: "start", words, seed: Date.now() });
  }, [state]);
  
  const onAnswer = useCallback((option: number | null) => dispatch({ type: "answer", option, seed: Date.now() }), []);
  
  const test = useMemo(() => (
    (state.step === "end" || (state.step === "inProgress" && state.usedRanks.length > 0))
      ? {
        ...state,
        ...estimateVocab(state.hypotheses, state.probabilities),
      }
      : {
        ...state,
        estimation: null,
        error: null,
      }
  ), [state]);
  
  useEffect(() => {
    if(test.step !== "end" || test.estimation === null || test.error === null) return;
    
    setResult({
      estimation: test.estimation,
      error: test.error,
      total: test.words.length,
      date: Date.now(),
    });
  }, [test, setResult]);
  
  return { test, onStart, onAnswer, result: result ?? null, setResult };
}
