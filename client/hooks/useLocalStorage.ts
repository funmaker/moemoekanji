import React, { useCallback, useEffect, useState } from "react";
import useRefCache from "./useRefCache";

export default function useLocalStorage<T>(key: string, defaultValue: T, transform?: (value: T) => T): [T, SetState<T>, boolean] {
  const [present, setPresent] = useState(false);
  const [value, setValueRaw] = useState<T>(defaultValue);
  const transformRef = useRefCache(transform);
  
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
      const transformed = transformRef.current ? transformRef.current(parsed) : parsed;
      
      setValueRaw(transformed);
      setPresent(true);
    } catch(e) {
      console.error(`Error while loading "${key}" local storage value`);
      console.error(e);
    }
  }, [key, transformRef]);
  
  return [value, setValue, present];
}
