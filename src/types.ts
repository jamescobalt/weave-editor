export interface CurrentUser {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  apiKey: string;
  avatarUrl?: string;
  organization?: {
    id: string;
    name: string;
    domain: string;
    status: string;
  };
  license?: {
    licenseName: string;
    licenseId: string;
    startDate: string;
    endDate: string;
    maxStorageGb: number;
    currentStorageGb: number;
  };
}

export enum NodeStatus {
  IDLE = "IDLE",
  PENDING = "PENDING",
  EXECUTING = "EXECUTING",
  COMPLETED = "COMPLETED",
}

export interface ProjectTypography {
  default: { family: string; weight: string };
  headings: { family: string; weight: string };
  subtitles: { family: string; weight: string };
  buttons: { family: string; weight: string };
}

export interface InterfaceColors {
  background: string;
  highlights: string;
  headings: string;
  text: string;
}

export interface NodeButton {
  label: string;
  labels?: Record<string, string>;
  variableName?: string;
  variableValue?: string;
  sfx?: string;
  labelHex?: string;
  buttonHex?: string;
  borderRadius?: number;
  borderWidth?: number;
  borderStyle?: string;
  borderHex?: string;
  bgHex?: string;
  padding?: string;
  boxShadow?: string;
  textAlign?: string;
  fontSize?: string;
  textDecoration?: string;
  nextNodeId?: string;
}

export interface Scene {
  id: string;
  name: string;
  displayImage?: string;
  displayImages?: Record<string, string>;
  backgroundLoop?: string;
  backgroundLoops?: Record<string, string>;
  backgroundLoopLengths?: Record<string, number>;
  baseVolume?: number; // 0-100
  fadeIn?: number;
  fadeOut?: number;
  fadeInEnabled?: boolean;
  fadeOutEnabled?: boolean;
  nodes?: Node[];
}

export interface Act {
  id: string;
  name: string;
  displayImage?: string;
  displayImages?: Record<string, string>;
  scenes: Scene[];
}

export interface Node {
  id: string;
  sceneId: string;
  code: string;
  title: string;
  titles?: Record<string, string>;
  description: string;
  descriptions?: Record<string, string>;
  columnIndex: number;
  slotIndex: number;
  timecode: number; // Calculated start time in seconds
  duration: number; // Length in seconds (audioFileLength + audioHold/1000)
  status: NodeStatus;
  
  // Audio Section
  audioFile?: string;
  audioFileLength?: number; // seconds
  audioFiles?: Record<string, string>;
  audioFileLengths?: Record<string, number>;
  audioVttFile?: string;
  audioVttFiles?: Record<string, string>;
  audioPauseBefore?: number; // milliseconds
  audioHold?: number; // milliseconds (Pause After)
  backgroundVolume?: number; // 0-100

  // Display Section
  displayImage?: string;
  displayImages?: Record<string, string>;
  displayRecentNodePhotoId?: string;
  photoOverlay?: string;

  // Routing Section
    routingType: 'Assign Node' | 'Buttons' | 'Variable' | 'Geofence' | 'iBeacon' | 'End' | 'Wait for Scheduled Run' | 'Barcode' | 'Photo';
  routingConfig: {
    assignedNodeId?: string; // 'Assign Node'
    buttons?: NodeButton[]; // 'Buttons'
    variableName?: string; // 'Variable' or 'Assign Node' (to set)
    variableValue?: string; // 'Assign Node' (to set)
    variableMappings?: { value: string; nodeId: string }[]; // 'Variable'
    geofenceId?: string; // 'Geofence'
    geofenceInsideNodeId?: string;
    geofenceOutsideNodeId?: string;
    iBeaconId?: string; // 'iBeacon'
    iBeaconImmediateNodeId?: string;
    iBeaconNearNodeId?: string;
    iBeaconFarNodeId?: string;
    iBeaconUnknownNodeId?: string;
    barcodeRoutes?: BarcodeRoute[]; // 'Barcode'
    unknownBarcodeNodeId?: string; // 'Barcode'
    photoUiPreview?: 'Front Camera' | 'Back Camera' | 'Both Cameras';
    photoCapture?: 'Front Camera' | 'Back Camera';
    photoNextNodeId?: string;
    waitForUserInput?: boolean; // 'Buttons'
  };

  config?: {
    audioStream?: string;
    interactions?: { label: string; value: string }[];
    logic?: { condition: string; action: string }[];
  };
}

export interface Barcode {
  id: string;
  type: 'Code 128' | 'Data Matrix' | 'QR Code';
  name: string;
  value: string;
}

export interface BarcodeRoute {
  id: string; // unique internal id for the list item
  barcodeId: string; // reference to Barcode.id
  nextNodeId: string;
  variableName?: string;
  variableValue?: string;
}

export interface Edge {
  id: string;
  sourceId: string;
  targetId: string;
}

export interface FlowState {
  nodes: Node[];
  edges: Edge[];
}

export interface Character {
  id: string;
  name: string;
  directory: string;
}

export interface Geofence {
  id: string;
  name: string;
  json: string;
}

export interface IBeacon {
  id: string;
  major: number;
  minor: number;
  name: string;
}
