export interface HistoryEntry<T> {
  /** The document as it was before the change the label describes (after it, for entries in `future`). */
  state: T;
  label: string;
  details?: string;
  timestamp: string;
  /** Consecutive changes with the same key, close together, count as one. */
  key?: string;
  at: number;
}

export interface HistoryLog<T> {
  /** Most recent first. */
  past: HistoryEntry<T>[];
  /** Next to redo first. */
  future: HistoryEntry<T>[];
}

const LIMIT = 50;
const MERGE_WITHIN_MS = 1000;

export const emptyHistory = <T>(): HistoryLog<T> => ({ past: [], future: [] });

export function record<T>(
  log: HistoryLog<T>, state: T,
  change: { label: string; details?: string; key?: string }, now: Date = new Date(),
): HistoryLog<T> {
  const [latest, ...older] = log.past;
  const at = now.getTime();
  if (change.key && latest?.key === change.key && at - latest.at < MERGE_WITHIN_MS && log.future.length === 0) {
    return { past: [{ ...latest, at }, ...older], future: [] };
  }
  const entry = { ...change, state, timestamp: now.toLocaleTimeString(), at };
  return { past: [entry, ...log.past].slice(0, LIMIT), future: [] };
}

/** Undoes `steps` changes. Returns the new log and the document to show, or null if there is not that much to undo. */
export function undo<T>(log: HistoryLog<T>, current: T, steps = 1): { log: HistoryLog<T>; state: T } | null {
  if (steps < 1 || log.past.length < steps) return null;
  let { past, future } = log;
  let state = current;
  for (let i = 0; i < steps; i++) {
    const [entry, ...rest] = past;
    future = [{ ...entry, state, key: undefined }, ...future];
    past = rest;
    state = entry.state;
  }
  return { log: { past, future }, state };
}

export function redo<T>(log: HistoryLog<T>, current: T, steps = 1): { log: HistoryLog<T>; state: T } | null {
  if (steps < 1 || log.future.length < steps) return null;
  let { past, future } = log;
  let state = current;
  for (let i = 0; i < steps; i++) {
    const [entry, ...rest] = future;
    past = [{ ...entry, state, key: undefined }, ...past];
    future = rest;
    state = entry.state;
  }
  return { log: { past: past.slice(0, LIMIT), future }, state };
}
