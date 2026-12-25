import type { Act, Barcode, Character, Geofence, IBeacon, InterfaceColors, Node, NodeButton, ProjectTypography, Scene } from '../types';
import { removeNodes, withUniqueNodeIds, type ProjectType } from './canvas';
import { DEFAULT_PHOTO_CONFIG, photoConfigFromFile, type PhotoConfig } from './photoConfig';
import { newProjectId, projectIdFromFile } from './projectIdentity';

export type ScheduleType = 'User initiated' | 'Specified times' | 'Recurring';

export interface SpecifiedTime {
  id: string;
  date: string;
  time: string;
}

export interface RecurringRule {
  id: string;
  days: string[];
  mode: 'Specific Times' | 'Interval';
  specificTimes: string[];
  interval?: {
    everyMinutes: number;
    startTime: string;
    endTime: string;
  };
}

/**
 * Everything that belongs to one project. The editor holds it as a single
 * value, so opening, restoring and undoing replace all of it together and
 * nothing of one project can end up in another.
 */
export interface ProjectState {
  projectId: string;
  projectName: string;
  projectDescription: string;
  projectAccessCode: string;
  projectAuthors: string;
  projectType: ProjectType;
  nodes: Node[];
  acts: Act[];
  selectedActId: string;
  selectedSceneId: string;
  projectScheduleType: ScheduleType;
  projectTimezone: string;
  projectSpecifiedTimes: SpecifiedTime[];
  projectRecurringConfig: RecurringRule[];
  projectLanguages: string[];
  projectCCEnabled: boolean;
  projectCharactersEnabled: boolean;
  projectCharacters: Character[];
  projectSurveyUrl: string;
  projectEnableVideoFeedback: boolean;
  projectButtonStyling: Partial<NodeButton>;
  projectIcon: string;
  interfaceColors: InterfaceColors;
  projectTypography: ProjectTypography;
  projectGeofences: Geofence[];
  projectBarcodes: Barcode[];
  projectIBeacons: IBeacon[];
  projectIBeaconUUID: string;
  projectPhotoConfig: PhotoConfig;
  localProjectDirectory: string;
}

export const PRELUDE_ID = 'prelude';

const preludeAct = (): Act => ({
  id: PRELUDE_ID,
  name: 'Prelude',
  scenes: [{ id: 'scene-prelude-1', name: 'Waiting Sequence' }],
});

export const DEFAULT_BUTTON_STYLING = {
  bgHex: '#333333',
  labelHex: '#FFFFFF',
  borderHex: '#333333',
  borderWidth: 1,
  borderStyle: 'solid',
  borderRadius: 12,
  padding: '16px 24px',
  textAlign: 'center',
  fontSize: '14px',
  textDecoration: 'none',
} as const satisfies Partial<NodeButton>;

/** A project with nothing in it, not even acts: what the welcome screen sits on. */
export const emptyProject = (): ProjectState => ({
  projectId: newProjectId(),
  projectName: 'Untitled Project',
  projectDescription: '',
  projectAccessCode: '',
  projectAuthors: '',
  projectType: 'Group',
  nodes: [],
  acts: [],
  selectedActId: '',
  selectedSceneId: '',
  projectScheduleType: 'User initiated',
  projectTimezone: 'America/New_York',
  projectSpecifiedTimes: [],
  projectRecurringConfig: [],
  projectLanguages: [],
  projectCCEnabled: false,
  projectCharactersEnabled: false,
  projectCharacters: [],
  projectSurveyUrl: '',
  projectEnableVideoFeedback: false,
  projectButtonStyling: {},
  projectIcon: '',
  interfaceColors: { background: '#09090b', highlights: '#8039FA', headings: '#FFFFFF', text: '#A1A1AA' },
  projectTypography: {
    default: { family: 'Inter', weight: '400' },
    headings: { family: 'Inter', weight: '700' },
    subtitles: { family: 'Inter', weight: '500' },
    buttons: { family: 'Inter', weight: '600' },
  },
  projectGeofences: [],
  projectBarcodes: [],
  projectIBeacons: [],
  projectIBeaconUUID: '',
  projectPhotoConfig: { ...DEFAULT_PHOTO_CONFIG },
  localProjectDirectory: '',
});

export const newProject = (projectType: ProjectType): ProjectState => ({
  ...emptyProject(),
  projectType,
  acts: [preludeAct(), { id: 'act-1', name: 'New Act', scenes: [{ id: 'scene-1-1', name: 'New Scene' }] }],
  selectedActId: 'act-1',
  selectedSceneId: 'scene-1-1',
  projectButtonStyling: { ...DEFAULT_BUTTON_STYLING },
});

/** The acts an author can work in. The prelude is only used by scheduled projects. */
export const enabledActs = (acts: Act[], scheduleType: ScheduleType): Act[] =>
  acts.filter((act) => scheduleType !== 'User initiated' || act.id !== PRELUDE_ID);

/** The act and scene to show: the wanted ones if they exist together, otherwise the closest that do. */
export function resolveSelection(
  acts: Act[], scheduleType: ScheduleType, wantedActId?: string, wantedSceneId?: string,
): { selectedActId: string; selectedSceneId: string } {
  const candidates = enabledActs(acts, scheduleType);
  const act = candidates.find((candidate) => candidate.id === wantedActId) ?? candidates[0] ?? acts[0];
  const scene = act?.scenes.find((candidate) => candidate.id === wantedSceneId) ?? act?.scenes[0];
  return { selectedActId: act?.id ?? '', selectedSceneId: scene?.id ?? '' };
}

const listOr = <T,>(value: unknown): T[] => (Array.isArray(value) ? value : []);

/**
 * A complete project from an exported file or a backup. Files nest the nodes
 * inside their scenes and use shorter names for a few fields; backups keep the
 * nodes in one list. Whatever is missing takes its default, never the value of
 * the project that was open before.
 */
export function projectFromData(data: any, { unnamed = 'Untitled Project' } = {}): ProjectState {
  const defaults = emptyProject();
  const storedActs = listOr<any>(data?.acts).filter(Boolean);
  const nested = storedActs.flatMap((act) => listOr<any>(act.scenes).flatMap((scene) =>
    listOr<any>(scene?.nodes).filter(Boolean).map((node) => ({ ...node, sceneId: node.sceneId ?? scene.id }))));
  const flat = listOr<any>(data?.nodes).filter(Boolean);
  const nodes = withUniqueNodeIds((flat.length > 0 ? flat : nested)
    .map((node) => ({ ...node, id: String(node.id), routingConfig: node.routingConfig ?? {} })));

  const acts: Act[] = storedActs.map((act) => ({
    ...act,
    scenes: listOr<any>(act.scenes).filter(Boolean).map(({ nodes: _nested, ...scene }): Scene => scene),
  }));
  if (acts.length > 0 && acts[0].id !== PRELUDE_ID) acts.unshift(preludeAct());

  const projectScheduleType: ScheduleType = data?.projectScheduleType || defaults.projectScheduleType;
  return {
    projectId: projectIdFromFile(data),
    projectName: data?.projectName || unnamed,
    projectDescription: data?.projectDescription || data?.description || '',
    projectAccessCode: data?.projectAccessCode || data?.accessCode || '',
    projectAuthors: data?.projectAuthors || data?.authors || '',
    projectType: data?.projectType || defaults.projectType,
    nodes,
    acts,
    ...resolveSelection(acts, projectScheduleType, data?.selectedActId, data?.selectedSceneId),
    projectScheduleType,
    projectTimezone: data?.projectTimezone || defaults.projectTimezone,
    projectSpecifiedTimes: listOr(data?.projectSpecifiedTimes),
    projectRecurringConfig: listOr(data?.projectRecurringConfig),
    projectLanguages: listOr(data?.projectLanguages),
    projectCCEnabled: !!data?.projectCCEnabled,
    projectCharactersEnabled: !!data?.projectCharactersEnabled,
    projectCharacters: listOr(data?.projectCharacters),
    projectSurveyUrl: data?.projectSurveyUrl || '',
    projectEnableVideoFeedback: !!data?.projectEnableVideoFeedback,
    projectButtonStyling: data?.projectButtonStyling || defaults.projectButtonStyling,
    projectIcon: data?.projectIcon || '',
    interfaceColors: { ...defaults.interfaceColors, ...data?.interfaceColors },
    projectTypography: { ...defaults.projectTypography, ...data?.projectTypography },
    projectGeofences: listOr(data?.projectGeofences),
    projectBarcodes: listOr(data?.projectBarcodes),
    projectIBeacons: listOr(data?.projectIBeacons),
    projectIBeaconUUID: data?.projectIBeaconUUID || '',
    projectPhotoConfig: photoConfigFromFile(data),
    localProjectDirectory: data?.localProjectDirectory || '',
  };
}

/** Removes scenes, or whole acts, with the nodes in them and the routes that lead there. */
function removeStructure(project: ProjectState, acts: Act[]): ProjectState {
  const kept = new Set(acts.flatMap((act) => act.scenes.map((scene) => scene.id)));
  const dropped = new Set(project.acts.flatMap((act) => act.scenes.map((scene) => scene.id)).filter((id) => !kept.has(id)));
  const nodeIds = new Set(project.nodes.filter((node) => dropped.has(node.sceneId)).map((node) => node.id));
  return {
    ...project,
    acts,
    nodes: removeNodes(project.nodes, nodeIds),
    ...resolveSelection(acts, project.projectScheduleType, project.selectedActId, project.selectedSceneId),
  };
}

/** Returns the project unchanged when this is its last act besides the prelude. */
export function removeAct(project: ProjectState, actId: string): ProjectState {
  const acts = project.acts.filter((act) => act.id !== actId);
  if (acts.length === project.acts.length || !acts.some((act) => act.id !== PRELUDE_ID)) return project;
  return removeStructure(project, acts);
}

/** Returns the project unchanged when this is the last scene of its act. */
export function removeScene(project: ProjectState, actId: string, sceneId: string): ProjectState {
  const act = project.acts.find((candidate) => candidate.id === actId);
  const scenes = act?.scenes.filter((scene) => scene.id !== sceneId) ?? [];
  if (!act || scenes.length === 0 || scenes.length === act.scenes.length) return project;
  return removeStructure(project, project.acts.map((candidate) => (candidate === act ? { ...act, scenes } : candidate)));
}
