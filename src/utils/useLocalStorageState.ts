import { useState, useEffect, useCallback } from 'react';

type SetStateAction<S> = S | ((prevState: S) => S);

export function useLocalStorageState<T>(
  key: string,
  defaultValue: T
): [T, (value: SetStateAction<T>) => void] {
  const [state, setState] = useState<T>(() => {
    if (typeof window === 'undefined') return defaultValue;
    try {
      const stored = window.localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const setValue = useCallback((value: SetStateAction<T>) => {
    setState(prev => {
      const nextValue = typeof value === 'function' 
        ? (value as (prevState: T) => T)(prev)
        : value;
      
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, JSON.stringify(nextValue));
        }
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
      
      return nextValue;
    });
  }, [key]);

  return [state, setValue];
}
