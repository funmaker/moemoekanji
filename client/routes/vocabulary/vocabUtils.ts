import { VocabWord } from "../../../types/data";
import { createRandom, randomElement, shuffle } from "../../helpers/utils";

export interface Hypothesis {
  midpoint: number; // log of the rank
  slope: number;
  size: number;
}

export interface VocabQuestion {
  rank: number;
  word: string;
  options: string[];
  correctOption: number;
}

const MIDPOINT_STEPS = 150;
const MAX_MIDPOINT_RATIO = 20; // Allows hypotheses where nearly all the words are known
const SLOPES = [1, 1.5, 2.5, 4];
const SIZE_BLOCKS = 200;

const GUESS_CHANCE = 0.1; // Let's trust people won't guess most of the time
const SLIP_CHANCE = 0.02;

const MIN_RANK_SPREAD = 10;
const RANK_SPREAD = 0.1;
const DISTRACTOR_POOL = 100;

const knownChance = (rank: number, midpoint: number, slope: number) => 1 / (1 + Math.exp(slope * (Math.log(rank) - midpoint)));

export function createHypotheses(total: number) {
  const maxMidpoint = Math.log(total * MAX_MIDPOINT_RATIO);
  const hypotheses: Hypothesis[] = [];
  
  for(const slope of SLOPES) {
    for(let step = 0; step < MIDPOINT_STEPS; step++) {
      const midpoint = maxMidpoint * step / (MIDPOINT_STEPS - 1);
      let size = 0;
      let start = 0;
      
      // Approx word count for a hypothesis
      for(let block = 1; block <= SIZE_BLOCKS; block++) {
        const end = Math.round(total ** (block / SIZE_BLOCKS));
        if(end <= start) continue;
        
        size += (end - start) * knownChance((start + end + 1) / 2, midpoint, slope);
        start = end;
      }
      
      hypotheses.push({ midpoint, slope, size });
    }
  }
  
  return hypotheses;
}

export function updateProbabilities(hypotheses: Hypothesis[], probabilities: number[], rank: number, correct: boolean) {
  const updated = hypotheses.map(({ midpoint, slope }, id) => {
    const known = knownChance(rank, midpoint, slope);
    const correctChance = known * (1 - SLIP_CHANCE) + (1 - known) * GUESS_CHANCE;
    return probabilities[id] * (correct ? correctChance : 1 - correctChance);
  });
  const sum = updated.reduce((acc, probability) => acc + probability, 0);
  
  return updated.map(probability => probability / sum);
}

export function estimateVocab(hypotheses: Hypothesis[], probabilities: number[]) {
  const estimation = hypotheses.reduce((acc, { size }, id) => acc + size * probabilities[id], 0);
  const variance = hypotheses.reduce((acc, { size }, id) => acc + (size - estimation) ** 2 * probabilities[id], 0);
  
  return {
    estimation,
    error: 1.96 * Math.sqrt(variance), // 1.96σ ≈ half of the 95% credible interval
  };
}

export function createQuestion(words: VocabWord[], hypotheses: Hypothesis[], probabilities: number[], usedRanks: number[], seed: number, optionsCount: number): VocabQuestion {
  const random = createRandom(seed);
  
  let choice = random();
  const hypothesis = hypotheses.find((_, id) => (choice -= probabilities[id]) <= 0) || hypotheses[hypotheses.length - 1];
  const target = Math.min(Math.max(Math.round(Math.exp(hypothesis.midpoint)), 1), words.length);
  const used = new Set(usedRanks);
  
  let spread = Math.max(MIN_RANK_SPREAD, Math.round(target * RANK_SPREAD));
  let candidates: number[];
  while(true) {
    candidates = [];
    for(let rank = Math.max(1, target - spread); rank <= Math.min(words.length, target + spread); rank++) {
      if(!used.has(rank)) candidates.push(rank);
    }
    
    if(candidates.length > 0 || spread > words.length) break;
    spread *= 2;
  }
  
  const rank = randomElement(candidates, random);
  const answer = words[rank - 1];
  const samePos = words.filter(word => word.pos === answer.pos);
  const start = Math.max(0, Math.min(samePos.length - DISTRACTOR_POOL, samePos.indexOf(answer) - DISTRACTOR_POOL / 2));
  const pool = shuffle(samePos.slice(start, start + DISTRACTOR_POOL), random);
  const chosen = [answer];
  const usedGlosses = new Set(getGlosses(answer));
  
  for(const word of pool) {
    if(chosen.length >= optionsCount) break;
    
    const glosses = getGlosses(word);
    if(glosses.some(gloss => usedGlosses.has(gloss))) continue;
    
    chosen.push(word);
    glosses.forEach(gloss => usedGlosses.add(gloss));
  }
  
  const options = shuffle(chosen, random);
  
  return {
    rank,
    word: answer.word,
    options: options.map(word => word.meanings.join(" / ")),
    correctOption: options.indexOf(answer),
  };
}

function getGlosses(word: VocabWord) {
  return word.meanings
             .flatMap(meaning => meaning.replace(/\([^)]*\)/g, "").split(";"))
             .map(gloss => gloss.trim().toLowerCase().replace(/^(to|a|an|the) /, "").replace(/[!?.]+$/, ""))
             .filter(gloss => gloss.length > 0);
}
