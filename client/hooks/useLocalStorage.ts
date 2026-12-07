import React, { useCallback, useEffect, useState } from "react";

export default function useLocalStorage<T>(key: string, defaultValue: T, transform?: (value: T) => T, deps: readonly unknown[] = []): [T, SetState<T>, boolean] {
  const [present, setPresent] = useState(false);
  const [value, setValueRaw] = useState<T>(defaultValue);
  const transformClb = useCallback((value: T) => transform ? transform(value) : value, [...deps, transform]); // eslint-disable-line react-hooks/use-memo,react-hooks/exhaustive-deps
  
  const setValue = useCallback((action: React.SetStateAction<T>) => {
    setValueRaw(oldValue => {
      const newValue = typeof action === "function" ? (action as (value: T) => T)(oldValue) : action;
      localStorage.setItem(key, JSON.stringify(newValue));
      return newValue;
    });
    setPresent(true);
  }, [key]);
  
  useEffect(() => {
    try {
      const jsonValue = localStorage.getItem(key);
      if(jsonValue === null) return;
      
      const parsed = JSON.parse(jsonValue);
      const transformed = transformClb(parsed);
      
      setValueRaw(transformed); // eslint-disable-line react-hooks/set-state-in-effect
      setPresent(true);
    } catch(e) {
      console.error(`Error while loading "${key}" local storage value`);
      console.error(e);
    }
  }, [key, transformClb]);
  
  return [value, setValue, present];
}
