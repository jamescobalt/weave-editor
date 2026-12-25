import type { Node } from '../types';
import { clearRoutesTo, mapRoutingTargets, NEXT_SCENE, routingTargets } from './routing';

export type ProjectType = 'Group' | 'Individual';

/**
 * The first number above every id in use. New nodes count up from here. Ids that only a route mentions
 * count too, or a new node would inherit the routes to a node that is gone.
 */
export const nextNodeId = (nodes: Node[]): number =>
  Math.max(0, ...nodes.flatMap((node) => [node.id, ...routingTargets(node)]).map((id) => parseInt(id, 10) || 0)) + 1;

/**
 * Gives every node its own id. Older versions could hand out an id twice after
 * a restore; the first node keeps it, along with the routes that point there.
 */
export function withUniqueNodeIds(nodes: Node[]): Node[] {
  const seen = new Set<string>();
  let nextId = nextNodeId(nodes);
  return nodes.map((node) => {
    if (!seen.has(node.id)) {
      seen.add(node.id);
      return node;
    }
    const id = String(nextId++);
    seen.add(id);
    return { ...node, id, code: node.code === node.id ? id : node.code };
  });
}

/** Moves everything from the given slot down by one, if the slot is taken. */
export function openSlot(nodes: Node[], sceneId: string, columnIndex: number, slotIndex: number): Node[] {
  const inColumn = (node: Node) => node.sceneId === sceneId && node.columnIndex === columnIndex;
  if (!nodes.some((node) => inColumn(node) && node.slotIndex === slotIndex)) return nodes;
  return nodes.map((node) =>
    inColumn(node) && node.slotIndex >= slotIndex ? { ...node, slotIndex: node.slotIndex + 1 } : node);
}

/**
 * In a Group project a route leads to the following step. Clears just the
 * routes to or from the moved nodes that did so before the move and no longer
 * do. Individual projects may route anywhere, so nothing is cleared there.
 */
export function clearRoutesBrokenByMove(
  before: Node[], after: Node[], movedIds: ReadonlySet<string>, projectType: ProjectType,
): Node[] {
  if (projectType === 'Individual') return after;
  const index = (nodes: Node[]) => new Map(nodes.map((node) => [node.id, node]));
  const [byIdBefore, byIdAfter] = [index(before), index(after)];
  const leadsToNextStep = (source?: Node, target?: Node) =>
    !!source && !!target && source.sceneId === target.sceneId && target.columnIndex === source.columnIndex + 1;
  return after.map((node) => mapRoutingTargets(node, (targetId) => {
    if (targetId === NEXT_SCENE || (!movedIds.has(node.id) && !movedIds.has(targetId))) return targetId;
    const worked = leadsToNextStep(byIdBefore.get(node.id), byIdBefore.get(targetId));
    const works = leadsToNextStep(byIdAfter.get(node.id), byIdAfter.get(targetId));
    return worked && !works ? '' : targetId;
  }));
}

/**
 * Moves a node, and the rest of the selection with it, to the cell it was
 * dropped on. Returns null when the drop changes nothing or is not allowed:
 * off the canvas, or a second node in step 1.
 */
export function moveNodes(
  nodes: Node[],
  { draggedId, selectedIds, sceneId, columnIndex, slotIndex, projectType }: {
    draggedId: string; selectedIds: string[]; sceneId: string;
    columnIndex: number; slotIndex: number; projectType: ProjectType;
  },
): Node[] | null {
  const dragged = nodes.find((node) => node.id === draggedId && node.sceneId === sceneId);
  if (!dragged) return null;
  const columnDelta = columnIndex - dragged.columnIndex;
  const slotDelta = slotIndex - dragged.slotIndex;
  if (columnDelta === 0 && slotDelta === 0) return null;

  const wanted = selectedIds.includes(draggedId) ? selectedIds : [draggedId];
  const group = nodes.filter((node) => wanted.includes(node.id) && node.sceneId === sceneId);
  const groupIds = new Set(group.map((node) => node.id));
  const moved = group
    .map((node) => ({ ...node, columnIndex: node.columnIndex + columnDelta, slotIndex: node.slotIndex + slotDelta }))
    .sort((a, b) => a.slotIndex - b.slotIndex);
  if (moved.some((node) => node.columnIndex < 0 || node.slotIndex < 0)) return null;

  let result = nodes.filter((node) => !groupIds.has(node.id));
  const movedToFirstStep = moved.filter((node) => node.columnIndex === 0).length;
  const firstStepTaken = result.some((node) => node.sceneId === sceneId && node.columnIndex === 0);
  if (movedToFirstStep > 1 || (movedToFirstStep === 1 && firstStepTaken)) return null;

  for (const node of moved) {
    result = [...openSlot(result, sceneId, node.columnIndex, node.slotIndex), node];
  }
  return clearRoutesBrokenByMove(nodes, result, groupIds, projectType);
}

/** Removes nodes and the routes that lead to them. */
export const removeNodes = (nodes: Node[], ids: ReadonlySet<string>): Node[] =>
  clearRoutesTo(nodes.filter((node) => !ids.has(node.id)), ids);

/** The ids of the routes in the scene that a new step after `afterColumn` would cut. */
const crossesColumn = (nodes: Node[], sceneId: string, afterColumn: number) => {
  const later = new Set(nodes
    .filter((node) => node.sceneId === sceneId && node.columnIndex > afterColumn)
    .map((node) => node.id));
  return (source: Node, targetId: string) =>
    source.sceneId === sceneId && source.columnIndex <= afterColumn && later.has(targetId);
};

export function insertingStepBreaksRoutes(nodes: Node[], sceneId: string, afterColumn: number): boolean {
  const crosses = crossesColumn(nodes, sceneId, afterColumn);
  let broken = false;
  nodes.forEach((node) => mapRoutingTargets(node, (id) => {
    if (crosses(node, id)) broken = true;
    return id;
  }));
  return broken;
}

/** Makes room for a new step and clears the routes that would jump over it. */
export function insertStep(nodes: Node[], sceneId: string, afterColumn: number): Node[] {
  const crosses = crossesColumn(nodes, sceneId, afterColumn);
  return nodes.map((node) => {
    const rerouted = mapRoutingTargets(node, (id) => (crosses(node, id) ? '' : id));
    return node.sceneId === sceneId && node.columnIndex > afterColumn
      ? { ...rerouted, columnIndex: node.columnIndex + 1 }
      : rerouted;
  });
}

/** Points routes inside a set of copies at the copies, and drops routes to nodes that no longer exist. */
export function rerouteCopies(copies: Node[], newIds: Record<string, string>, existing: Node[]): Node[] {
  const known = new Set(existing.map((node) => node.id));
  return copies.map((copy) => mapRoutingTargets(copy, (id) =>
    newIds[id] ?? (id === NEXT_SCENE || known.has(id) ? id : '')));
}

/** Recomputes how long the node stays on screen from its audio and pauses. */
export const withDuration = (node: Node): Node => ({
  ...node,
  duration: (node.audioPauseBefore || 0) / 1000 + (node.audioFileLength || 0) + (node.audioHold || 0) / 1000,
});

/** Sets the length, in seconds, of every use of `file` in a node. */
export function withAudioLength(node: Node, file: string, seconds: number): Node {
  const differs = (length?: number) => Math.abs((length ?? 0) - seconds) > 0.05;
  const languages = Object.keys(node.audioFiles ?? {})
    .filter((language) => node.audioFiles![language] === file && differs(node.audioFileLengths?.[language]));
  const isDefault = node.audioFile === file && differs(node.audioFileLength);
  if (languages.length === 0 && !isDefault) return node;
  return withDuration({
    ...node,
    ...(isDefault && { audioFileLength: seconds }),
    ...(languages.length > 0 && {
      audioFileLengths: { ...node.audioFileLengths, ...Object.fromEntries(languages.map((language) => [language, seconds])) },
    }),
  });
}
