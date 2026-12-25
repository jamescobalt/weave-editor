import { useCallback, useMemo, useRef, useState, type SetStateAction } from 'react';
import { emptyHistory, record, redo, undo, type HistoryLog } from './history';
import { resolveSelection, type ProjectState } from './project';

export type ProjectSetters = {
  [K in keyof ProjectState]: (value: SetStateAction<ProjectState[K]>) => void;
};

/** Looking at another scene is not a change to the project. */
const sameContent = (a: ProjectState, b: ProjectState) =>
  (Object.keys(a) as (keyof ProjectState)[]).every((key) =>
    key === 'selectedActId' || key === 'selectedSceneId' || Object.is(a[key], b[key]));

/**
 * The open project, its undo history and whether it has changes that were not
 * exported. Every edit is announced in one of three ways before it is made:
 * - `recordChange` for a single action,
 * - `beginChange` / `endChange` around a longer one, such as typing in a field,
 * - `noteChange` as a safety net in shared update functions; it only records
 *   when neither of the others did.
 */
export function useProject(initial: () => ProjectState, initiallyUnsaved: () => boolean) {
  const [project, setProject] = useState(initial);
  const [isUnsaved, setIsUnsaved] = useState(initiallyUnsaved);
  const [history, setHistory] = useState<HistoryLog<ProjectState>>(emptyHistory);
  const projectRef = useRef(project);
  projectRef.current = project;
  const historyRef = useRef(history);
  const pendingRef = useRef<{ state: ProjectState; label: string; details?: string } | null>(null);
  const recordedRef = useRef<ProjectState | null>(null);

  const updateHistory = useCallback((log: HistoryLog<ProjectState>) => {
    historyRef.current = log;
    setHistory(log);
  }, []);

  const setters = useMemo(() => {
    const setterFor = <K extends keyof ProjectState>(key: K) => (value: SetStateAction<ProjectState[K]>) =>
      setProject((previous) => {
        const next = typeof value === 'function'
          ? (value as (current: ProjectState[K]) => ProjectState[K])(previous[key])
          : value;
        return Object.is(next, previous[key]) ? previous : { ...previous, [key]: next };
      });
    return Object.fromEntries(
      (Object.keys(projectRef.current) as (keyof ProjectState)[]).map((key) => [key, setterFor(key)]),
    ) as unknown as ProjectSetters;
  }, []);

  const endChange = useCallback(() => {
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (pending && !sameContent(pending.state, projectRef.current)) {
      updateHistory(record(historyRef.current, pending.state, { label: pending.label, details: pending.details }));
      setIsUnsaved(true);
    }
  }, [updateHistory]);

  const beginChange = useCallback((label: string, details?: string) => {
    endChange();
    pendingRef.current = { state: projectRef.current, label, details };
  }, [endChange]);

  const recordChange = useCallback((label: string, details?: string, key?: string) => {
    endChange();
    recordedRef.current = projectRef.current;
    updateHistory(record(historyRef.current, projectRef.current, { label, details, key }));
    setIsUnsaved(true);
  }, [endChange, updateHistory]);

  const noteChange = useCallback((label: string, details: string, key: string) => {
    setIsUnsaved(true);
    if (pendingRef.current || recordedRef.current === projectRef.current) return;
    recordChange(label, details, key);
  }, [recordChange]);

  const travel = useCallback((step: typeof undo, steps: number) => {
    endChange();
    const result = step(historyRef.current, projectRef.current, steps);
    if (!result) return;
    updateHistory(result.log);
    setProject({
      ...result.state,
      ...resolveSelection(result.state.acts, result.state.projectScheduleType, result.state.selectedActId, result.state.selectedSceneId),
    });
    setIsUnsaved(true);
  }, [endChange, updateHistory]);

  /** Replaces the project and forgets the history of the previous one. */
  const openProject = useCallback((next: ProjectState, { unsaved }: { unsaved: boolean }) => {
    pendingRef.current = null;
    recordedRef.current = null;
    updateHistory(emptyHistory());
    setProject(next);
    setIsUnsaved(unsaved);
  }, [updateHistory]);

  return {
    project,
    setProject,
    setters,
    history,
    isUnsaved,
    setIsUnsaved,
    recordChange,
    beginChange,
    endChange,
    noteChange,
    undo: useCallback((steps = 1) => travel(undo, steps), [travel]),
    redo: useCallback((steps = 1) => travel(redo, steps), [travel]),
    openProject,
  };
}
