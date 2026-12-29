import { useEffect, useRef, useState } from 'react';
import { useMemoizedFn } from 'ahooks';

export interface SetConfigOptions {
  /** Set false for discrete actions that should always create a new undo step. */
  coalesce?: boolean;
  /** Override the automatic coalesce key (defaults to the changed field paths). */
  key?: string | null;
  /** Optional human-readable action label for future UI feedback. */
  label?: string;
}

export interface ConfigHistoryOptions<T = unknown> {
  /** Maximum number of undo steps kept in memory. */
  limit?: number;
  /** Consecutive changes to the same field within this window merge into one step. */
  coalesceMs?: number;
  /**
   * Called after every edit / undo / redo / reset with every state still
   * reachable from history (the current state first, then undo snapshots and
   * redo snapshots). Tools that own external resources such as object URLs can
   * release whatever no longer appears in the list.
   */
  onLiveStatesChange?: (states: T[]) => void;
}

export interface ConfigHistoryResult<T> {
  state: T;
  setState: (updater: T | ((prev: T) => T), options?: SetConfigOptions) => void;
  undo: () => boolean;
  redo: () => boolean;
  canUndo: boolean;
  canRedo: boolean;
  reset: (next?: T) => void;
  /** Ends the current coalesce window so the next change always starts a new undo step. */
  seal: () => void;
}

interface HistorySnapshot<T> {
  state: T;
  label?: string;
}

const DEFAULT_LIMIT = 60;
const DEFAULT_COALESCE_MS = 600;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Find the top-level/leaf field paths that changed between two config objects.
 * Used as the coalesce key so rapid edits to the same field merge into one
 * undo step, while different fields form separate steps.
 */
function collectChangedPaths(
  prev: unknown,
  next: unknown,
  prefix = '',
  depth = 0,
): string[] {
  if (Object.is(prev, next)) return [];
  if (depth >= 4 || !isPlainObject(prev) || !isPlainObject(next)) {
    return [prefix || 'root'];
  }

  const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
  const changed: string[] = [];

  for (const key of keys) {
    const path = prefix ? `${prefix}.${key}` : key;
    const a = prev[key];
    const b = next[key];
    if (Object.is(a, b)) continue;

    if (Array.isArray(a) && Array.isArray(b)) {
      if (a.length !== b.length) {
        // Different lengths are discrete adds/removes; encode the length so
        // two consecutive additions never coalesce into one step.
        changed.push(`${path}#len${b.length}`);
        continue;
      }
      let compared = false;
      for (let index = 0; index < a.length; index += 1) {
        const before = a[index];
        const after = b[index];
        if (Object.is(before, after)) continue;
        if (isPlainObject(before) && isPlainObject(after)) {
          const id =
            typeof before.letter === 'string'
              ? before.letter
              : typeof after.letter === 'string'
                ? after.letter
                : typeof before.id === 'string'
                  ? before.id
                  : typeof after.id === 'string'
                    ? after.id
                    : String(index);
          changed.push(...collectChangedPaths(before, after, `${path}[${id}]`, depth + 2));
          compared = true;
        }
      }
      if (!compared) changed.push(path);
      continue;
    }

    if (isPlainObject(a) && isPlainObject(b)) {
      const keysA = Object.keys(a).length;
      const keysB = Object.keys(b).length;
      // Descend into small nested objects (status, point coordinates, etc.).
      if (keysA <= 8 && keysB <= 8) {
        changed.push(...collectChangedPaths(a, b, path, depth + 1));
        continue;
      }
    }

    changed.push(path);
  }

  return changed;
}

function hasOpenModal(): boolean {
  const wraps = document.querySelectorAll<HTMLElement>('.ant-modal-wrap');
  for (const wrap of wraps) {
    const style = window.getComputedStyle(wrap);
    if (style.display !== 'none' && style.visibility !== 'hidden') return true;
  }
  return false;
}

/**
 * Undo/redo history for a tool's form config.
 *
 * - Ctrl/Cmd+Z undoes, Ctrl/Cmd+Shift+Z (or Ctrl+Y) redoes.
 * - Rapid edits to the same field are coalesced into one undo step.
 * - Shortcuts are ignored while an IME composition is active, while editing a
 *   contentEditable preview field (meme inline editor), or while a modal is open.
 */
export function useConfigHistory<T>(
  initializer: T | (() => T),
  options: ConfigHistoryOptions<T> = {},
): ConfigHistoryResult<T> {
  const limit = options.limit ?? DEFAULT_LIMIT;
  const coalesceMs = options.coalesceMs ?? DEFAULT_COALESCE_MS;
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const [state, setState] = useState<T>(initializer);
  const stateRef = useRef(state);
  const pastRef = useRef<HistorySnapshot<T>[]>([]);
  const futureRef = useRef<HistorySnapshot<T>[]>([]);
  const lastCoalesceRef = useRef<{ key: string; at: number } | null>(null);

  const notifyLiveStates = useMemoizedFn(() => {
    const callback = optionsRef.current.onLiveStatesChange;
    if (!callback) return;
    callback([
      stateRef.current,
      ...pastRef.current.map((entry) => entry.state),
      ...futureRef.current.map((entry) => entry.state),
    ]);
  });

  const applyState = useMemoizedFn((next: T) => {
    stateRef.current = next;
    setState(next);
    notifyLiveStates();
  });

  const setConfig = useMemoizedFn(
    (updater: T | ((prev: T) => T), opts?: SetConfigOptions) => {
      const prev = stateRef.current;
      const next =
        typeof updater === 'function' ? (updater as (current: T) => T)(prev) : updater;
      if (Object.is(prev, next)) return;

      const changedPaths = collectChangedPaths(prev, next);
      if (changedPaths.length === 0) return;

      const key = opts?.key ?? changedPaths.join('|');
      const now = Date.now();
      const last = lastCoalesceRef.current;
      const canCoalesce =
        opts?.coalesce !== false &&
        Boolean(key) &&
        last !== null &&
        last.key === key &&
        now - last.at <= coalesceMs;

      if (canCoalesce) {
        lastCoalesceRef.current = { key: key as string, at: now };
      } else {
        pastRef.current.push({ state: prev, label: opts?.label });
        if (pastRef.current.length > limit) {
          pastRef.current.splice(0, pastRef.current.length - limit);
        }
        futureRef.current = [];
        lastCoalesceRef.current =
          opts?.coalesce === false || !key ? null : { key: key as string, at: now };
      }

      applyState(next);
    },
  );

  const undo = useMemoizedFn(() => {
    const entry = pastRef.current.pop();
    if (!entry) return false;
    futureRef.current.push({ state: stateRef.current, label: entry.label });
    lastCoalesceRef.current = null;
    applyState(entry.state);
    return true;
  });

  const redo = useMemoizedFn(() => {
    const entry = futureRef.current.pop();
    if (!entry) return false;
    pastRef.current.push({ state: stateRef.current, label: entry.label });
    if (pastRef.current.length > limit) {
      pastRef.current.splice(0, pastRef.current.length - limit);
    }
    lastCoalesceRef.current = null;
    applyState(entry.state);
    return true;
  });

  const reset = useMemoizedFn((next?: T) => {
    pastRef.current = [];
    futureRef.current = [];
    lastCoalesceRef.current = null;
    if (next !== undefined) applyState(next);
    else notifyLiveStates();
  });

  const seal = useMemoizedFn(() => {
    lastCoalesceRef.current = null;
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;

      const key = event.key.toLowerCase();
      const isUndo = key === 'z' && !event.shiftKey;
      const isRedo = (key === 'z' && event.shiftKey) || (key === 'y' && !event.shiftKey);
      if (!isUndo && !isRedo) return;

      const active = document.activeElement as HTMLElement | null;
      // Let the browser handle undo inside the meme inline contentEditable editor.
      if (active?.isContentEditable) return;
      // Do not undo the form behind an open export agreement modal.
      if (hasOpenModal()) return;

      event.preventDefault();
      if (isUndo) undo();
      else redo();
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [undo, redo]);

  return {
    state,
    setState: setConfig,
    undo,
    redo,
    canUndo: pastRef.current.length > 0,
    canRedo: futureRef.current.length > 0,
    reset,
    seal,
  };
}
