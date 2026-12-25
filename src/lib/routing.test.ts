import { describe, expect, it } from 'vitest';
import type { Node } from '../types';
import { clearRoutesTo, hasUsableRouting, mapRoutingTargets, NEXT_SCENE, routingTargets } from './routing';

const node = (routingType: Node['routingType'], routingConfig: Node['routingConfig'], id = '1'): Node =>
  ({ id, code: id, sceneId: 's', columnIndex: 0, slotIndex: 0, routingType, routingConfig } as Node);

const everyType: [Node, string[]][] = [
  [node('Assign Node', { assignedNodeId: '2' }), ['2']],
  [node('Photo', { photoNextNodeId: '2' }), ['2']],
  [node('Buttons', { buttons: [{ label: 'A', nextNodeId: '2' }, { label: 'B' }, { label: 'C', nextNodeId: '3' }] }), ['2', '3']],
  [node('Variable', { variableMappings: [{ value: 'x', nodeId: '2' }, { value: 'y', nodeId: '3' }] }), ['2', '3']],
  [node('Geofence', { geofenceId: 'g', geofenceInsideNodeId: '2', geofenceOutsideNodeId: '3' }), ['2', '3']],
  [node('iBeacon', { iBeaconId: 'b', iBeaconImmediateNodeId: '2', iBeaconNearNodeId: '3', iBeaconFarNodeId: '4', iBeaconUnknownNodeId: '5' }), ['2', '3', '4', '5']],
  [node('Barcode', { unknownBarcodeNodeId: '2', barcodeRoutes: [{ id: 'r', barcodeId: 'c', nextNodeId: '3' }] }), ['2', '3']],
];
const known = {
  nodeIds: new Set(['1', '2', '3', '4', '5']), geofenceIds: new Set(['g']), iBeaconIds: new Set(['b']), barcodeIds: new Set(['c']),
};

describe('routing targets', () => {
  it.each(everyType)('finds every target of $routingType', (source, targets) => {
    expect(routingTargets(source)).toEqual(targets);
  });

  it.each(everyType)('rewrites every target of $routingType', (source, targets) => {
    expect(routingTargets(mapRoutingTargets(source, (id) => `new-${id}`))).toEqual(targets.map((id) => `new-${id}`));
  });

  it('changes only the target of a button', () => {
    const button = { label: 'Buy', labels: { es: 'Comprar' }, bgHex: '#123456', sfx: 'a.ogg', variableName: 'v', nextNodeId: '2' };
    const [result] = clearRoutesTo([node('Buttons', { buttons: [button], waitForUserInput: true })], new Set(['2']));
    expect(result.routingType).toBe('Buttons');
    expect(result.routingConfig).toEqual({ buttons: [{ ...button, nextNodeId: '' }], waitForUserInput: true });
  });

  it('returns the same node when nothing changes', () => {
    expect(mapRoutingTargets(everyType[2][0], (id) => id)).toBe(everyType[2][0]);
  });
});

describe('usable routing', () => {
  it.each(everyType)('accepts a complete $routingType', (source) => {
    expect(hasUsableRouting(source, known)).toBe(true);
  });

  it.each(everyType)('rejects a $routingType whose target was deleted', (source) => {
    expect(hasUsableRouting(source, { ...known, nodeIds: new Set(['1']) })).toBe(false);
  });

  it('rejects a trigger that was deleted', () => {
    const none = new Set<string>();
    const triggers = everyType.map(([source]) => source).filter((source) => ['Geofence', 'iBeacon', 'Barcode'].includes(source.routingType));
    expect(triggers.map((source) => hasUsableRouting(source, { ...known, geofenceIds: none, iBeaconIds: none, barcodeIds: none })))
      .toEqual([false, false, false]);
  });

  it('needs a target, except on nodes that end or wait', () => {
    expect(hasUsableRouting(node('Assign Node', {}), known)).toBe(false);
    expect(hasUsableRouting(node('Buttons', { buttons: [{ label: 'A' }] }), known)).toBe(false);
    expect(hasUsableRouting(node('Assign Node', { assignedNodeId: NEXT_SCENE }), known)).toBe(true);
    expect(hasUsableRouting(node('End', {}), known)).toBe(true);
    expect(hasUsableRouting(node('Wait for Scheduled Run', {}), known)).toBe(true);
  });
});
