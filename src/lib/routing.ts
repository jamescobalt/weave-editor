import type { Node } from '../types';

/** The route that means "carry on with the following scene" instead of naming a node. */
export const NEXT_SCENE = 'next-scene';

type RoutingConfig = Node['routingConfig'];

const SINGLE_TARGETS = {
  'Assign Node': ['assignedNodeId'],
  Photo: ['photoNextNodeId'],
  Geofence: ['geofenceInsideNodeId', 'geofenceOutsideNodeId'],
  iBeacon: ['iBeaconImmediateNodeId', 'iBeaconNearNodeId', 'iBeaconFarNodeId', 'iBeaconUnknownNodeId'],
  Barcode: ['unknownBarcodeNodeId'],
} as const satisfies Partial<Record<Node['routingType'], readonly (keyof RoutingConfig)[]>>;

const singleTargetsOf = (node: Node): readonly (keyof RoutingConfig)[] =>
  (SINGLE_TARGETS as Partial<Record<Node['routingType'], readonly (keyof RoutingConfig)[]>>)[node.routingType] ?? [];

/**
 * Rewrites every route of the node's active routing type through `rewrite`,
 * which returns the new target ('' for none). Labels, colours, sounds and all
 * other settings stay as they are. Returns the same object if nothing changed.
 */
export function mapRoutingTargets(node: Node, rewrite: (targetId: string) => string): Node {
  const config = node.routingConfig ?? {};
  const next: RoutingConfig = { ...config };
  let changed = false;
  const rewritten = (targetId: string | undefined) => {
    if (!targetId) return targetId;
    const result = rewrite(targetId);
    if (result !== targetId) changed = true;
    return result;
  };

  for (const key of singleTargetsOf(node)) {
    if (config[key]) (next as Record<string, unknown>)[key] = rewritten(config[key] as string);
  }
  if (node.routingType === 'Buttons' && config.buttons) {
    next.buttons = config.buttons.map((button) =>
      button?.nextNodeId ? { ...button, nextNodeId: rewritten(button.nextNodeId) } : button);
  }
  if (node.routingType === 'Variable' && config.variableMappings) {
    next.variableMappings = config.variableMappings.map((mapping) =>
      mapping?.nodeId ? { ...mapping, nodeId: rewritten(mapping.nodeId)! } : mapping);
  }
  if (node.routingType === 'Barcode' && config.barcodeRoutes) {
    next.barcodeRoutes = config.barcodeRoutes.map((route) =>
      route?.nextNodeId ? { ...route, nextNodeId: rewritten(route.nextNodeId)! } : route);
  }
  return changed ? { ...node, routingConfig: next } : node;
}

/** Every target the node's active routing type points at, in reading order. */
export function routingTargets(node: Node): string[] {
  const targets: string[] = [];
  mapRoutingTargets(node, (targetId) => {
    targets.push(targetId);
    return targetId;
  });
  return targets;
}

/** Removes every route that leads to one of the given nodes. */
export const clearRoutesTo = (nodes: Node[], removedIds: ReadonlySet<string>): Node[] =>
  nodes.map((node) => mapRoutingTargets(node, (id) => (removedIds.has(id) ? '' : id)));

/** The ids a route may refer to. */
export interface RoutingContext {
  nodeIds: ReadonlySet<string>;
  geofenceIds: ReadonlySet<string>;
  iBeaconIds: ReadonlySet<string>;
  barcodeIds: ReadonlySet<string>;
}

/** True when the node has a route to follow and nothing it refers to has been deleted. */
export function hasUsableRouting(node: Node, known: RoutingContext): boolean {
  const { routingType: type, routingConfig: config = {} } = node;
  if (type === 'End' || type === 'Wait for Scheduled Run') return true;
  if (type === 'Geofence' && !known.geofenceIds.has(config.geofenceId ?? '')) return false;
  if (type === 'iBeacon' && !known.iBeaconIds.has(config.iBeaconId ?? '')) return false;
  if (type === 'Barcode') {
    const complete = (config.barcodeRoutes ?? []).filter((route) => route.barcodeId && route.nextNodeId);
    if (complete.length === 0 && !config.unknownBarcodeNodeId) return false;
    if (complete.some((route) => !known.barcodeIds.has(route.barcodeId))) return false;
  }
  const targets = routingTargets(node);
  return targets.length > 0 && targets.every((id) => id === NEXT_SCENE || known.nodeIds.has(id));
}
