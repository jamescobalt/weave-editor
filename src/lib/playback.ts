import type { Act, Node } from '../types';
import { PRELUDE_ID } from './project';
import { NEXT_SCENE } from './routing';

export interface NodeTiming {
  before: number;
  audio: number;
  after: number;
  total: number;
}

/** How long a node lasts, in seconds, when played in `language`. The engine and the phone preview both use this. */
export function nodeTiming(node: Node, projectLanguages: string[], language: string): NodeTiming {
  const lengths = projectLanguages.length > 0 ? node.audioFileLengths : undefined;
  const before = (node.audioPauseBefore || 0) / 1000;
  const audio = lengths?.[language] || lengths?.[projectLanguages[0]] || node.audioFileLength || 0;
  const after = (node.audioHold || 0) / 1000;
  return { before, audio, after, total: before + audio + after };
}

export type Step =
  | { type: 'node'; nodeId: string }
  /** Go to a scene and start at `nodeId`, or at the scene's first step. */
  | { type: 'scene'; actId: string; sceneId: string; nodeId?: string }
  | { type: 'wait' }
  | { type: 'end' };

export interface PlaybackState {
  acts: Act[];
  nodes: Node[];
  /** What the visitor picked on this node, if anything. */
  choice?: string;
  variables: Record<string, string>;
  random?: () => number;
}

const END: Step = { type: 'end' };

export const startNodeOf = (nodes: Node[], sceneId: string): Node | undefined =>
  nodes.find((node) => node.sceneId === sceneId && node.columnIndex === 0);

/** The target a node leads to when its time is up: a node id, NEXT_SCENE, 'wait', or null when it leads nowhere. */
function chooseTarget(node: Node, { choice, variables, random = Math.random }: PlaybackState): string | null {
  const config = node.routingConfig;
  const anyOf = (targets: (string | undefined)[]) => {
    const linked = targets.filter((target): target is string => !!target);
    return linked[Math.floor(random() * linked.length)] ?? null;
  };
  switch (node.routingType) {
    case 'Assign Node':
      return config.assignedNodeId || null;
    case 'Buttons':
      if (choice) return choice;
      if (config.waitForUserInput) return 'wait';
      return config.buttons?.find((button) => button.nextNodeId)?.nextNodeId ?? null;
    case 'Variable': {
      const mappings = (config.variableMappings ?? []).filter(Boolean);
      const value = variables[config.variableName || ''] || '';
      return mappings.find((mapping) => mapping.value === value)?.nodeId || mappings[0]?.nodeId || null;
    }
    case 'Photo':
      return choice || config.photoNextNodeId || null;
    case 'Geofence':
      return choice || anyOf([config.geofenceInsideNodeId, config.geofenceOutsideNodeId]);
    case 'iBeacon':
      return choice || anyOf([
        config.iBeaconImmediateNodeId, config.iBeaconNearNodeId, config.iBeaconFarNodeId, config.iBeaconUnknownNodeId,
      ]);
    case 'Barcode':
      return choice || config.unknownBarcodeNodeId || null;
    default:
      return null;
  }
}

const firstScene = (act: Act | undefined): Step =>
  act?.scenes[0] ? { type: 'scene', actId: act.id, sceneId: act.scenes[0].id } : END;

function sceneAfter(acts: Act[], sceneId: string): Step {
  const actIndex = acts.findIndex((act) => act.scenes.some((scene) => scene.id === sceneId));
  if (actIndex === -1) return END;
  const { id: actId, scenes } = acts[actIndex];
  const next = scenes[scenes.findIndex((scene) => scene.id === sceneId) + 1];
  return next ? { type: 'scene', actId, sceneId: next.id } : firstScene(acts[actIndex + 1]);
}

/** Where the adventure goes when a node's time is up. */
export function nextStep(node: Node, state: PlaybackState): Step {
  // The preview acts as if the scheduled time has come.
  if (node.routingType === 'Wait for Scheduled Run') return firstScene(state.acts.find((act) => act.id !== PRELUDE_ID));

  const target = chooseTarget(node, state);
  if (target === 'wait') return { type: 'wait' };
  if (target === NEXT_SCENE) return sceneAfter(state.acts, node.sceneId);

  const next = state.nodes.find((candidate) => candidate.id === target);
  if (!next) return END;
  if (next.sceneId === node.sceneId) return { type: 'node', nodeId: next.id };
  const act = state.acts.find((candidate) => candidate.scenes.some((scene) => scene.id === next.sceneId));
  return act ? { type: 'scene', actId: act.id, sceneId: next.sceneId, nodeId: next.id } : END;
}
