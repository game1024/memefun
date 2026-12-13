import { useDebounceEffect } from 'ahooks';

/** Persist a tool config locally with a short debounce to avoid writing on every keystroke. */
export function usePersistConfig<T>(key: string, value: T, wait = 400) {
  useDebounceEffect(
    () => {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Ignore quota or serialization errors; editing still works.
      }
    },
    [key, value],
    { wait },
  );
}
