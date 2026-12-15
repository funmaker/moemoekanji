import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { KanaGameState } from "../routes/kana/useKanaGame";

export const USER_SAVE_KEY = "MoeMoeKanjiSave";
export const USER_SAVE_VERSION = 1;

export interface UserSave {
  version: typeof USER_SAVE_VERSION;
  created: number;
  updated: number;
  kanaGame: KanaGameState;
}

export interface UserStateContextValue {
  state: UserSave;
  setState: SetState<UserSave>;
  error: Error | null;
  resetState: () => void;
}

export const UserSaveContext = createContext<UserStateContextValue | null>(null);

const DEFAULT_USER_SAVE: UserSave = {
  version: USER_SAVE_VERSION,
  created: 0,
  updated: 0,
  kanaGame: {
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
  },
};

function isRecord(value: unknown): value is Record<string, any> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function loadUserSave(raw?: string | null): UserSave | null {
  if(raw === undefined) raw = localStorage.getItem(USER_SAVE_KEY);
  
  if(raw === null) return null;
  const parsed = JSON.parse(raw);
  
  if(!isRecord(parsed)) throw new Error("Invalid user save: expected an object");
  if(parsed.version !== USER_SAVE_VERSION) {
    throw new Error(`Unsupported user save version: expected ${USER_SAVE_VERSION}, got ${String(parsed.version)}`);
  }
  
  return parsed as UserSave;
}

interface UserSaveProviderProps {
  children: React.ReactNode;
}

export function UserSaveProvider({ children }: UserSaveProviderProps) {
  const [state, setStateRaw] = useState<UserSave>(DEFAULT_USER_SAVE);
  const [migrationError, setMigrationError] = useState<Error | null>(null);
  
  const setState = useCallback<SetState<UserSave>>(action => setStateRaw(oldState => {
    const newState = {
      ...(typeof action === "function" ? action(oldState) : action),
      updated: Date.now(),
      created: oldState.created,
      version: oldState.version,
    };
    
    localStorage.setItem(USER_SAVE_KEY, JSON.stringify(newState));
    
    return newState;
  }), []);
  
  const resetState = useCallback(() => {
    setStateRaw(DEFAULT_USER_SAVE);
    setMigrationError(null);
    localStorage.removeItem(USER_SAVE_KEY);
  }, []);
  
  useEffect(() => {
    try {
      const state = loadUserSave();
      
      if(state) setStateRaw(state); // eslint-disable-line react-hooks/set-state-in-effect
    } catch(error) {
      setMigrationError(error as Error);
    }
    
    function listener(event: StorageEvent) {
      if(event.key !== USER_SAVE_KEY) return;
      
      try {
        const state = loadUserSave(event.newValue);
        setStateRaw(state ?? DEFAULT_USER_SAVE);
        setMigrationError(null);
      } catch(error) {
        setMigrationError(error as Error);
      }
    }
    
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);
  
  const value = useMemo<UserStateContextValue>(() => ({
    state,
    setState,
    error: migrationError,
    resetState,
  }), [state, setState, migrationError, resetState]);
  
  return (
    <UserSaveContext.Provider value={value}>
      {children}
    </UserSaveContext.Provider>
  );
}

export default function useUserSave() {
  const context = useContext(UserSaveContext);
  if(!context) throw new Error("useUserSave must be used within UserSaveProvider");
  
  return context;
}
