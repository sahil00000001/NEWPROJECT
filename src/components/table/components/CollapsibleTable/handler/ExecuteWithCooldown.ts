import { useCallback, useRef } from "react";

export function useExecuteWithCooldown() {
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const canCallRef = useRef<boolean>(true);

  const debounce = (func: (param: any) => void, time: number, param: any) => {
    if (canCallRef.current) {
      func(param);
      canCallRef.current = false;

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = setTimeout(() => {
        canCallRef.current = true;
      }, time);
    }
  };

  return debounce;
}

export function useDebounced<T>(
  setter: (value: T) => void,
  delay: number = 300
): (value: T) => void {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const debouncedSetter = useCallback(
    (value: T) => {
      // Clear the previous timeout if it exists
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Set a new timeout
      timeoutRef.current = setTimeout(() => {
        setter(value);
      }, delay);
    },
    [setter, delay]
  );

  return debouncedSetter;
}
