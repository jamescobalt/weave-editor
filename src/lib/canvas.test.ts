import { describe, expect, it } from 'vitest';
import type { Node } from '../types';
import { clearRoutesBrokenByMove, insertStep, insertingStepBreaksRoutes, moveNodes, nextNodeId, openSlot, removeNodes, rerouteCopies, withUniqueNodeIds } from './canvas';

const node = (id: string, columnIndex: number, slotIndex: number, rest: Partial<Node> = {}): Node =>
  ({ id, code: id, sceneId: 's', columnIndex, slotIndex, routingType: 'Assign Node', routingConfig: {}, ...rest } as Node);
const to = (assignedNodeId: string): Partial<Node> => ({ routingConfig: { assignedNodeId } });
const targetOf = (nodes: Node[] | null, id: string) => nodes!.find((n) => n.id === id)!.routingConfig.assignedNodeId;
const place = (nodes: Node[] | null, id: string) => {
  const found = nodes!.find((n) => n.id === id)!;
  return [found.columnIndex, found.slotIndex];
};
const story = [node('1', 0, 0, to('2')), node('2', 1, 0, to('4')), node('3', 1, 1, to('next-scene')), node('4', 2, 0)];
const drop = (nodes: Node[], draggedId: string, columnIndex: number, slotIndex: number, options = {}) =>
  moveNodes(nodes, { draggedId, columnIndex, slotIndex, selectedIds: [draggedId], sceneId: 's', projectType: 'Group', ...options });

describe('moving nodes', () => {
  it('keeps every route when a node stays in its step', () => {
    const moved = drop(story, '2', 1, 3);
    expect(place(moved, '2')).toEqual([1, 3]);
    expect([targetOf(moved, '1'), targetOf(moved, '2')]).toEqual(['2', '4']);
  });

  it('clears only the routes that no longer lead to the next step', () => {
    const moved = drop(story, '2', 3, 0);
    expect([targetOf(moved, '1'), targetOf(moved, '2'), targetOf(moved, '3')]).toEqual(['', '', 'next-scene']);
  });

  it('keeps a route to the next scene on the moved node', () => {
    expect(targetOf(drop(story, '3', 2, 1), '3')).toBe('next-scene');
  });

  it('keeps routes that already went elsewhere, such as a loop back', () => {
    const looping = [...story, node('5', 3, 0, to('2'))];
    expect(targetOf(drop(looping, '5', 4, 0), '5')).toBe('2');
  });

  it('keeps all routes in an Individual project', () => {
    const moved = drop(story, '2', 3, 0, { projectType: 'Individual' });
    expect([targetOf(moved, '1'), targetOf(moved, '2')]).toEqual(['2', '4']);
  });

  it('moves the whole selection and keeps the routes inside it', () => {
    const moved = drop(story, '2', 2, 1, { selectedIds: ['2', '4'] });
    expect([place(moved, '2'), place(moved, '4')]).toEqual([[2, 1], [3, 1]]);
    expect(targetOf(moved, '2')).toBe('4');
  });

  it('pushes down the nodes at the drop position', () => {
    const moved = drop(story, '3', 2, 0);
    expect([place(moved, '3'), place(moved, '4')]).toEqual([[2, 0], [2, 1]]);
  });

  it.each([['where it was', '2', 1, 0], ['onto an occupied step 1', '2', 0, 1], ['off the canvas', '2', -1, 0]])(
    'refuses a drop %s', (_reason, id, column, slot) => {
      expect(drop(story, id, column, slot)).toBeNull();
    });

  it('does not change the nodes it was given', () => {
    const copy = structuredClone(story);
    drop(story, '2', 3, 0);
    expect(story).toEqual(copy);
  });
});

describe('ids', () => {
  it('counts on from the highest id, including ids with a letter', () => {
    expect(nextNodeId([node('2', 0, 0), node('51A', 0, 0)])).toBe(52);
    expect(nextNodeId([])).toBe(1);
    expect(nextNodeId([{ ...node('2', 0, 0), routingType: 'Assign Node', routingConfig: { assignedNodeId: '55' } }])).toBe(56);
  });

  it('gives a repeated id a new one and leaves the rest alone', () => {
    const repaired = withUniqueNodeIds([node('1', 0, 0), node('2', 1, 0, to('1')), node('1', 2, 0), node('1', 3, 0, { code: 'X' })]);
    expect(repaired.map((n) => [n.id, n.code])).toEqual([['1', '1'], ['2', '2'], ['3', '3'], ['4', 'X']]);
    expect(targetOf(repaired, '2')).toBe('1');
  });
});

describe('removing, inserting and copying', () => {
  it('removes the routes to a removed node', () => {
    const left = removeNodes(story, new Set(['2']));
    expect(left.map((n) => n.id)).toEqual(['1', '3', '4']);
    expect(targetOf(left, '1')).toBe('');
  });

  it('opens a slot only when it is taken, and only in that scene', () => {
    const nodes = [node('1', 1, 0), node('2', 1, 1), node('3', 1, 0, { sceneId: 'other' })];
    expect(openSlot(nodes, 's', 1, 5)).toBe(nodes);
    expect(openSlot(nodes, 's', 1, 0).map((n) => n.slotIndex)).toEqual([1, 2, 0]);
  });

  it('inserts a step and clears the routes across it, for every routing type', () => {
    const geofence = node('2', 1, 0, { routingType: 'Geofence', routingConfig: { geofenceId: 'g', geofenceInsideNodeId: '4' } });
    const nodes = [story[0], geofence, story[3]];
    expect(insertingStepBreaksRoutes(nodes, 's', 1)).toBe(true);
    expect(insertingStepBreaksRoutes(nodes, 's', 2)).toBe(false);
    const result = insertStep(nodes, 's', 1);
    expect(result.map((n) => n.columnIndex)).toEqual([0, 1, 3]);
    expect(targetOf(result, '1')).toBe('2');
    expect(result[1].routingConfig).toEqual({ geofenceId: 'g', geofenceInsideNodeId: '' });
  });

  it('points copies at copies, keeps routes to other nodes and drops dead ones', () => {
    const copies = [node('7', 0, 0, to('2')), node('8', 0, 0, to('4')), node('9', 0, 0, to('gone')), node('10', 0, 0, to('next-scene'))];
    const rerouted = rerouteCopies(copies, { '2': '20' }, story);
    expect(rerouted.map((n) => n.routingConfig.assignedNodeId)).toEqual(['20', '4', '', 'next-scene']);
  });

  it('checks both ends when nodes come back somewhere else', () => {
    const elsewhere = story.map((n) => (n.id === '2' ? { ...n, sceneId: 'other' } : n));
    const result = clearRoutesBrokenByMove(story, elsewhere, new Set(['2']), 'Group');
    expect([targetOf(result, '1'), targetOf(result, '2')]).toEqual(['', '']);
  });
});
