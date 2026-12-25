import { describe, expect, it } from 'vitest';
import type { Act, Node } from '../types';
import { nextStep, nodeTiming, startNodeOf } from './playback';
import { withAudioLength } from './canvas';

const acts: Act[] = [
  { id: 'prelude', name: 'P', scenes: [{ id: 'p1', name: '' }] },
  { id: 'act-one', name: 'A', scenes: [{ id: 'a1', name: '' }, { id: 'a2', name: '' }] },
  { id: 'act-two', name: 'B', scenes: [{ id: 'b1', name: '' }] },
];
const node = (rest: Partial<Node>): Node =>
  ({ id: '1', code: '1', sceneId: 'a1', columnIndex: 0, slotIndex: 0, routingType: 'Assign Node', routingConfig: {}, ...rest } as Node);
const nodes = [node({}), node({ id: '2', columnIndex: 1 }), node({ id: '3', columnIndex: 1 }), node({ id: '9', sceneId: 'b1' })];
const step = (source: Partial<Node>, state = {}) => nextStep(node(source), { acts, nodes, variables: {}, ...state });

describe('node timing', () => {
  const spoken = node({ audioPauseBefore: 2000, audioHold: 3000, audioFileLength: 10, audioFileLengths: { en: 10, es: 14 } });

  it('counts the pause before, the audio and the pause after', () => {
    expect(nodeTiming(spoken, [], '')).toEqual({ before: 2, audio: 10, after: 3, total: 15 });
  });
  it('uses the length in the preview language, else in the first language', () => {
    expect(nodeTiming(spoken, ['en', 'es'], 'es').total).toBe(19);
    expect(nodeTiming(spoken, ['en', 'es', 'de'], 'de').total).toBe(15);
  });
  it('is zero for an empty node', () => expect(nodeTiming(node({}), ['en'], 'en').total).toBe(0));
});

describe('what comes after a node', () => {
  it('follows the assigned node', () => {
    expect(step({ routingConfig: { assignedNodeId: '2' } })).toEqual({ type: 'node', nodeId: '2' });
  });
  it('ends without a target or when the target was deleted', () => {
    expect(step({})).toEqual({ type: 'end' });
    expect(step({ routingConfig: { assignedNodeId: 'gone' } })).toEqual({ type: 'end' });
  });
  it('moves to the scene of a node elsewhere and starts there at that node', () => {
    expect(step({ routingConfig: { assignedNodeId: '9' } })).toEqual({ type: 'scene', actId: 'act-two', sceneId: 'b1', nodeId: '9' });
  });
  it.each([
    ['the next scene of the act', 'a1', { type: 'scene', actId: 'act-one', sceneId: 'a2' }],
    ['the next act', 'a2', { type: 'scene', actId: 'act-two', sceneId: 'b1' }],
    ['the end after the last scene', 'b1', { type: 'end' }],
  ])('next scene leads to %s', (_where, sceneId, expected) => {
    expect(step({ sceneId, routingConfig: { assignedNodeId: 'next-scene' } })).toEqual(expected);
  });
  it('jumps from a scheduled wait to the first act, whatever its id', () => {
    expect(step({ sceneId: 'p1', routingType: 'Wait for Scheduled Run' })).toEqual({ type: 'scene', actId: 'act-one', sceneId: 'a1' });
  });

  const buttons = [{ label: 'A' }, { label: 'B', nextNodeId: '2' }, { label: 'C', nextNodeId: '3' }];
  it('buttons: takes the choice, else the first linked button', () => {
    expect(step({ routingType: 'Buttons', routingConfig: { buttons } }, { choice: '3' })).toEqual({ type: 'node', nodeId: '3' });
    expect(step({ routingType: 'Buttons', routingConfig: { buttons } })).toEqual({ type: 'node', nodeId: '2' });
  });
  it('buttons: waits when told to, and a choice of the next scene ends the wait', () => {
    const waiting = { routingType: 'Buttons' as const, routingConfig: { buttons, waitForUserInput: true } };
    expect(step(waiting)).toEqual({ type: 'wait' });
    expect(step(waiting, { choice: 'next-scene' })).toEqual({ type: 'scene', actId: 'act-one', sceneId: 'a2' });
  });
  it('variables: takes the matching mapping, else the first', () => {
    const source = { routingType: 'Variable' as const, routingConfig: { variableName: 'key', variableMappings: [{ value: 'no', nodeId: '2' }, { value: 'yes', nodeId: '3' }] } };
    expect(step(source, { variables: { key: 'yes' } })).toEqual({ type: 'node', nodeId: '3' });
    expect(step(source)).toEqual({ type: 'node', nodeId: '2' });
  });
  it('locations: picks among the linked targets only', () => {
    const source = { routingType: 'iBeacon' as const, routingConfig: { iBeaconNearNodeId: '2', iBeaconFarNodeId: '3' } };
    expect(step(source, { random: () => 0 })).toEqual({ type: 'node', nodeId: '2' });
    expect(step(source, { random: () => 0.99 })).toEqual({ type: 'node', nodeId: '3' });
    expect(step({ routingType: 'Geofence' })).toEqual({ type: 'end' });
  });
  it('photo and barcode have a default target', () => {
    expect(step({ routingType: 'Photo', routingConfig: { photoNextNodeId: '2' } })).toEqual({ type: 'node', nodeId: '2' });
    expect(step({ routingType: 'Barcode', routingConfig: { unknownBarcodeNodeId: '3' } })).toEqual({ type: 'node', nodeId: '3' });
  });
});

it('a scene starts at its first step', () => {
  expect(startNodeOf(nodes, 'b1')?.id).toBe('9');
  expect(startNodeOf(nodes, 'a2')).toBeUndefined();
});

describe('measured audio lengths', () => {
  const spoken = node({ audioFile: 'music/a.mp3', audioFileLength: 15, audioHold: 1000, audioFiles: { en: 'music/a.mp3', es: 'music/b.mp3' }, audioFileLengths: { en: 15, es: 15 } });
  it('sets every use of the file and the duration', () => {
    expect(withAudioLength(spoken, 'music/a.mp3', 20)).toMatchObject({ audioFileLength: 20, audioFileLengths: { en: 20, es: 15 }, duration: 21 });
    expect(withAudioLength(spoken, 'music/b.mp3', 20)).toMatchObject({ audioFileLength: 15, audioFileLengths: { en: 15, es: 20 } });
  });
  it('leaves other nodes and equal lengths alone', () => {
    expect(withAudioLength(spoken, 'music/c.mp3', 20)).toBe(spoken);
    expect(withAudioLength(spoken, 'music/a.mp3', 15.04)).toBe(spoken);
  });
});
