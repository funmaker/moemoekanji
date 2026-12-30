import { useCallback } from "react";
import useUserSave from "../../hooks/useUserSave";
import { AnkiDeckWords } from "./ankiConnect";

export interface AnkiDeck extends AnkiDeckWords {
  enabled: boolean;
}

export interface AnkiSave {
  synced: number;
  decks: AnkiDeck[];
}

export default function useAnkiSave() {
  const { state: { anki }, setState } = useUserSave();
  
  const setAnki = useCallback<SetState<AnkiSave | null>>(action => setState(save => ({
    ...save,
    anki: (typeof action === "function" ? action(save.anki ?? null) : action) ?? undefined,
  })), [setState]);
  
  return [anki ?? null, setAnki] as const;
}

export function getUniqueWords(anki: AnkiSave | null) {
  if(!anki) return [];
  else return [...new Set(anki.decks.filter(deck => deck.enabled).flatMap(deck => deck.words))];
}
