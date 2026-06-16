import { Node, NodeButton, InterfaceColors } from '../types';

export type SchemaVersion = '26.06.08.01.47' | '26.06.06.23.37' | '26.06.03.05.15' | '26.06.03.02.50' | '26.05.29.23.56' | '26.05.28.04.15' | '26.05.26.11.17' | '26.05.26.05.05' | '26.05.24.18.01' | '26.05.23.07.54' | '26.05.22.04.10' | '26.05.20.05.26' | '26.05.20.05.15' | '26.05.20.03.34' | '26.05.19.05.15' | '26.05.19.03.45' | '26.05.18.05.42' | '2026.05.21' | '2026.05.19' | '2026.05.18' | '1.2.0' | '1.1.0' | '1.0.0' | '0.8.0' | 'unknown';

export const CURRENT_SCHEMA_VERSION: SchemaVersion = '26.06.08.01.47';

export interface ProjectBackup {
  projectId?: string;
  projectName: string;
  projectDescription?: string;
  projectAccessCode?: string;
  projectAuthors?: string;
  nodes: Node[];
  acts: any[];
  selectedActId?: string;
  selectedSceneId?: string;
  projectScheduleType?: string;
  projectType?: 'Group' | 'Individual';
  projectTimezone?: string;
  projectSpecifiedTimes?: any[];
  projectRecurringConfig?: any;
  projectLanguages?: string[];
  projectCCEnabled?: boolean;
  projectCharactersEnabled?: boolean;
  projectCharacters?: any[];
  projectSurveyUrl?: string;
  projectEnableVideoFeedback?: boolean;
  projectButtonStyling?: any;
  projectIcon?: string;
  interfaceColors?: InterfaceColors;
  localProjectDirectory?: string;
  projectGeofences?: any[];
  projectIBeacons?: any[];
  projectIBeaconUUID?: string;
  projectTypography?: {
    default: { family: string; weight: string };
    headings: { family: string; weight: string };
    subtitles: { family: string; weight: string };
    buttons: { family: string; weight: string };
  };
  version: string;
  updatedAt?: string;
}

export function detectSchemaVersion(data: any): SchemaVersion {
  if (!data || typeof data !== 'object') return 'unknown';
  
  const version = data.schemaVersion || data.version;
  
  if (version === '26.06.08.01.47') return '26.06.08.01.47';
  if (version === '26.06.06.23.37') return '26.06.06.23.37';
  if (version === '26.06.03.05.15') return '26.06.03.05.15';
  if (version === '26.06.03.02.50') return '26.06.03.02.50';
  if (version === '26.05.29.23.56') return '26.05.29.23.56';
  if (version === '26.05.28.04.15') return '26.05.28.04.15';
  if (version === '26.05.26.11.17') return '26.05.26.11.17';
  if (version === '26.05.26.05.05') return '26.05.26.05.05';
  if (version === '26.05.24.18.01') return '26.05.24.18.01';
  if (version === '26.05.23.07.54') return '26.05.23.07.54';
  if (version === '26.05.22.04.10') return '26.05.22.04.10';
  if (version === '26.05.20.05.26') return '26.05.20.05.26';
  if (version === '26.05.20.05.15') return '26.05.20.05.15';
  if (version === '26.05.20.03.34') return '26.05.20.03.34';
  if (version === '26.05.19.05.15') return '26.05.19.05.15';
  if (version === '26.05.19.03.45') return '26.05.19.03.45';
  if (version === '26.05.18.05.42' || version === '2026.05.21') return '26.05.18.05.42';
  if (version === '2026.05.19' || version === '1.3.0') return '2026.05.19';
  if (version === '2026.05.18') return '2026.05.18';
  if (version === '1.2.0') return '1.2.0';
  if (version === '1.1.0') return '1.1.0';
  if (version === '1.0.0') return '1.0.0';
  if (version === '0.8.0') return '0.8.0';

  // Heuristics for older versions if version tag is missing
  if (data.nodes && Array.isArray(data.nodes)) {
    const firstNode = data.nodes[0];
    if (firstNode) {
      if (firstNode.routingType === 'Variable') return '0.8.0';
      if (firstNode.routingType === 'Buttons' || firstNode.routingType === 'Assign Node') return '0.5.0' as any;
    }
    return '0.1.0' as any;
  }

  return 'unknown';
}

export function upgradeProject(data: any, fromVersion: string): ProjectBackup {
  let upgraded = { ...data };

  // v0.x -> v0.8.0 (Ensure routingType exists)
  if (fromVersion.startsWith('0.')) {
     upgraded.nodes = upgraded.nodes.map((n: any) => ({
       ...n,
       routingType: n.routingType || 'Assign Node',
       routingConfig: n.routingConfig || {}
     }));
  }

  // v0.8.0 -> v1.0.0 (Add UI styling defaults)
  if (fromVersion === '0.8.0' || fromVersion.startsWith('0.')) {
    upgraded.projectButtonStyling = upgraded.projectButtonStyling || {
      bgHex: '#00E5FF',
      labelHex: '#000000',
      borderRadius: 12,
      padding: '16px 24px'
    };
    upgraded.version = '1.0.0';
  }

  // v1.0.0 -> v1.1.0 (Add interface colors and metadata persistence)
  if (upgraded.version === '1.0.0') {
    upgraded.interfaceColors = upgraded.interfaceColors || {
      background: "#09090b",
      highlights: "#00E5FF",
      headings: "#FFFFFF",
      text: "#A1A1AA"
    };
    upgraded.version = '1.1.0';
  }

  // v1.1.0 -> v1.2.0 (Localized Display Media and Button Labels)
  if (upgraded.version === '1.1.0') {
    upgraded.nodes = upgraded.nodes.map((n: any) => {
      const newNode = { ...n };
      // Initialize localized texts if they don't exist
      if (!newNode.titles) newNode.titles = { "en-US": n.title || "" };
      if (!newNode.descriptions) newNode.descriptions = { "en-US": n.description || "" };
      if (!newNode.audioFiles && n.audioFile) newNode.audioFiles = { "en-US": n.audioFile };
      if (!newNode.audioFileLengths && n.audioFileLength) newNode.audioFileLengths = { "en-US": n.audioFileLength };
      if (!newNode.displayImages && n.displayImage) newNode.displayImages = { "en-US": n.displayImage };
      
      // Handle buttons localization
      if (newNode.routingType === 'Buttons' && newNode.routingConfig?.buttons) {
        newNode.routingConfig.buttons = newNode.routingConfig.buttons.map((b: any) => ({
          ...b,
          labels: b.labels || { "en-US": b.label || "" }
        }));
      }
      return newNode;
    });
    upgraded.version = '1.2.0';
  }

  // v1.2.0 -> 2026.05.18 (Nested structure: Nodes inside Scenes inside Acts)
  if (upgraded.schemaVersion === '1.2.0' || upgraded.version === '1.2.0') {
    if (upgraded.nodes && upgraded.acts) {
      const flatNodes = [...upgraded.nodes];
      upgraded.acts = upgraded.acts.map((act: any) => ({
        ...act,
        scenes: act.scenes?.map((scene: any) => ({
          ...scene,
          nodes: flatNodes.filter(n => n.sceneId === scene.id)
        }))
      }));
    }
    upgraded.schemaVersion = '2026.05.18';
  }

  // 2026.05.18 -> 2026.05.19 (Inline schema updates)
  if (upgraded.schemaVersion === '2026.05.18' || upgraded.schemaVersion === '1.3.0' || upgraded.version === '1.3.0') {
    upgraded.schemaVersion = '2026.05.19';
  }

  // 2026.05.19 -> 2026.05.21 (Remove Link to External and End Sequence)
  if (upgraded.schemaVersion === '2026.05.19') {
    if (upgraded.acts) {
      upgraded.acts = upgraded.acts.map((act: any) => ({
        ...act,
        scenes: act.scenes?.map((scene: any) => ({
          ...scene,
          nodes: scene.nodes?.map((node: any) => {
            if (node.routingType === 'Link to External' || node.routingType === 'End Sequence') {
              return { ...node, routingType: 'Assign Node' };
            }
            return node;
          })
        }))
      }));
    }
    upgraded.schemaVersion = '26.05.18.05.42';
  }

  // Upgrade path for temporary 2026.05.21 to actual CalVer
  if (upgraded.schemaVersion === '2026.05.21') {
    upgraded.schemaVersion = '26.05.18.05.42';
  }

  // 26.05.18.05.42 -> 26.05.19.03.45 (Incremental)
  if (upgraded.schemaVersion === '26.05.18.05.42') {
    upgraded.schemaVersion = '26.05.19.03.45';
  }

  // 26.05.19.03.45 -> 26.05.19.05.15 (Added End routing mode)
  if (upgraded.schemaVersion === '26.05.19.03.45') {
    upgraded.schemaVersion = '26.05.19.05.15';
  }

  // 26.05.19.05.15 -> 26.05.20.03.34 (Added Local Directory and Typography)
  if (upgraded.schemaVersion === '26.05.19.05.15') {
    upgraded.localProjectDirectory = upgraded.localProjectDirectory || '';
    upgraded.projectTypography = upgraded.projectTypography || {
      default: { family: 'Inter', weight: '400' },
      subtitles: { family: 'Inter', weight: '500' },
      buttons: { family: 'Inter', weight: '600' }
    };
    upgraded.schemaVersion = '26.05.20.03.34';
  }

  // 26.05.20.03.34 -> 26.05.20.05.15 (Granular Typography)
  if (upgraded.schemaVersion === '26.05.20.03.34') {
    if (upgraded.projectTypography && !upgraded.projectTypography.headings) {
      upgraded.projectTypography.headings = { family: 'Inter', weight: '700' };
    }
    upgraded.schemaVersion = '26.05.20.05.15';
  }
  
  // 26.05.20.05.15 -> 26.05.20.05.26 (Closed Captioning)
  if (upgraded.schemaVersion === '26.05.20.05.15') {
    upgraded.projectCCEnabled = upgraded.projectCCEnabled || false;
    upgraded.schemaVersion = '26.05.20.05.26';
  }

  // 26.05.20.05.26 -> 26.05.22.04.10 (Target Routing: Geofences, iBeacons)
  if (upgraded.schemaVersion === '26.05.20.05.26') {
    upgraded.projectGeofences = upgraded.projectGeofences || [];
    upgraded.projectIBeacons = upgraded.projectIBeacons || [];
    upgraded.projectIBeaconUUID = upgraded.projectIBeaconUUID || '';
    
    // Default any undefined routing strings in specific configs to '' if users saved a broken node
    if (upgraded.acts) {
      upgraded.acts = upgraded.acts.map((act: any) => ({
        ...act,
        scenes: act.scenes?.map((scene: any) => ({
          ...scene,
          nodes: scene.nodes?.map((node: any) => {
            if (node.routingType === 'Geofence' || node.routingType === 'iBeacon') {
               // Make sure routing objects are populated
               if (!node.routingConfig) node.routingConfig = {};
            }
            return node;
          })
        }))
      }));
    }

    upgraded.schemaVersion = '26.05.22.04.10';
  }

  // 26.05.22.04.10 -> 26.05.23.07.54 (Prelude feature addition)
  if (upgraded.schemaVersion === '26.05.22.04.10') {
    if (upgraded.acts && upgraded.acts.length > 0 && upgraded.acts[0].id !== 'prelude') {
      upgraded.acts = [
        {
          id: 'prelude',
          name: 'Prelude',
          scenes: [{ id: 'scene-prelude-1', name: 'Waiting Sequence', nodes: [] }]
        },
        ...upgraded.acts
      ];
    }
    upgraded.schemaVersion = '26.05.23.07.54';
  }

  // 26.05.23.07.54 -> 26.05.24.18.01 (Barcode routing)
  if (upgraded.schemaVersion === '26.05.23.07.54') {
    upgraded.projectBarcodes = upgraded.projectBarcodes || [];
    if (upgraded.acts) {
      upgraded.acts = upgraded.acts.map((act: any) => ({
        ...act,
        scenes: act.scenes?.map((scene: any) => ({
          ...scene,
          nodes: scene.nodes?.map((node: any) => {
            if (node.routingType === 'Barcode') {
              if (!node.routingConfig) node.routingConfig = {};
              if (!node.routingConfig.barcodeRoutes) node.routingConfig.barcodeRoutes = [];
            }
            return node;
          })
        }))
      }));
    }
    upgraded.schemaVersion = '26.05.24.18.01';
  }

  // 26.05.24.18.01 -> 26.05.26.05.05 (Photo routing config)
  if (upgraded.schemaVersion === '26.05.24.18.01') {
    upgraded.projectPhotoConfig = upgraded.projectPhotoConfig || { capturePrioritization: 'Speed', jpegQuality: 0.95, resolutionWidth: 1080, resolutionHeight: 1080 };
    if (upgraded.acts) {
      upgraded.acts = upgraded.acts.map((act: any) => ({
        ...act,
        scenes: act.scenes?.map((scene: any) => ({
          ...scene,
          nodes: scene.nodes?.map((node: any) => {
            if (node.routingType === 'Photo') {
              if (!node.routingConfig) node.routingConfig = {};
              if (!node.routingConfig.photoUiPreview) node.routingConfig.photoUiPreview = 'Back Camera';
              if (!node.routingConfig.photoCapture) node.routingConfig.photoCapture = 'Back Camera';
            }
            return node;
          })
        }))
      }));
    }
    upgraded.schemaVersion = '26.05.26.05.05';
  }

  // 26.05.26.05.05 -> 26.05.26.11.17 (Button routing waitForUserInput)
  if (upgraded.schemaVersion === '26.05.26.05.05') {
    if (upgraded.acts) {
      upgraded.acts = upgraded.acts.map((act: any) => ({
        ...act,
        scenes: act.scenes?.map((scene: any) => ({
          ...scene,
          nodes: scene.nodes?.map((node: any) => {
            if (node.routingType === 'Buttons') {
              if (!node.routingConfig) node.routingConfig = {};
              if (node.routingConfig.waitForUserInput === undefined) {
                 node.routingConfig.waitForUserInput = false;
              }
            }
            return node;
          })
        }))
      }));
    }
    upgraded.schemaVersion = '26.05.26.11.17';
  }

  // 26.05.26.11.17 -> 26.05.28.04.15 (Added projectTimezone)
  if (upgraded.schemaVersion === '26.05.26.11.17') {
    if (upgraded.projectTimezone === undefined) {
      upgraded.projectTimezone = 'America/New_York';
    }
    if (upgraded.projectType === undefined) {
      upgraded.projectType = 'Group';
    }
    upgraded.schemaVersion = '26.05.28.04.15';
  }

  // 26.05.28.04.15 -> 26.05.29.23.56 (Added characters)
  if (upgraded.schemaVersion === '26.05.28.04.15') {
    if (upgraded.projectCharactersEnabled === undefined) {
      upgraded.projectCharactersEnabled = false;
    }
    if (upgraded.projectCharacters === undefined) {
      upgraded.projectCharacters = [];
    }
    upgraded.schemaVersion = '26.05.29.23.56';
  }

  // 26.05.29.23.56 -> 26.06.03.02.50 (Added Feedback Form)
  if (upgraded.schemaVersion === '26.05.29.23.56') {
    if (upgraded.projectSurveyUrl === undefined) {
      upgraded.projectSurveyUrl = '';
    }
    if (upgraded.projectEnableVideoFeedback === undefined) {
      upgraded.projectEnableVideoFeedback = false;
    }
    upgraded.schemaVersion = '26.06.03.02.50';
  }

  // 26.06.03.02.50 -> 26.06.03.05.15 (Added photoOverlay)
  if (upgraded.schemaVersion === '26.06.03.02.50') {
    upgraded.schemaVersion = '26.06.03.05.15';
  }

  // 26.06.03.05.15 -> 26.06.06.23.37 (Added projectId)
  if (upgraded.schemaVersion === '26.06.03.05.15') {
    if (!upgraded.projectId) {
      upgraded.projectId = `project-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    }
    upgraded.schemaVersion = '26.06.06.23.37';
  }

  // 26.06.06.23.37 -> 26.06.08.01.47 (Add path prefixes to assets)
  if (upgraded.schemaVersion === '26.06.06.23.37') {
    upgraded = normalizeProjectPaths(upgraded);
    upgraded.schemaVersion = '26.06.08.01.47';
  }

  if (upgraded.projectType === undefined) {
    upgraded.projectType = 'Group';
  }

  // Always run normalizeProjectPaths as a final pass to ensure everything has paths
  return normalizeProjectPaths(upgraded) as ProjectBackup;
}

export function normalizeProjectPaths(data: any): any {
  if (!data || typeof data !== 'object') return data;
  const upgraded = { ...data };

  const prependPath = (val?: string, category?: string) => {
    if (!val || val === 'None' || val.includes('/') || val.startsWith('data:')) return val;
    let subDir = category === 'node-cc' ? 'vocals' : category;
    if (category === 'node-audio') {
      const IS_VOCAL = val === 'dwc-narrator.wav' || val === 'dwc-narrator-es.wav';
      subDir = IS_VOCAL ? 'vocals' : 'music';
    }
    return `${subDir}/${val}`;
  };

  if (upgraded.projectIcon) {
    upgraded.projectIcon = prependPath(upgraded.projectIcon, 'icons');
  }

  if (upgraded.acts) {
    upgraded.acts = upgraded.acts.map((act: any) => {
      const newAct = { ...act };
      newAct.displayImage = prependPath(act.displayImage, 'backgrounds');
      if (newAct.displayImages) {
        for (const lang of Object.keys(newAct.displayImages)) {
          newAct.displayImages[lang] = prependPath(newAct.displayImages[lang], 'backgrounds');
        }
      }
      
      if (newAct.scenes) {
        newAct.scenes = newAct.scenes.map((scene: any) => {
          const newScene = { ...scene };
          newScene.displayImage = prependPath(scene.displayImage, 'backgrounds');
          if (newScene.displayImages) {
            for (const lang of Object.keys(newScene.displayImages)) {
              newScene.displayImages[lang] = prependPath(newScene.displayImages[lang], 'backgrounds');
            }
          }
          newScene.backgroundLoop = prependPath(scene.backgroundLoop, 'music');
          if (newScene.backgroundLoops) {
            for (const lang of Object.keys(newScene.backgroundLoops)) {
              newScene.backgroundLoops[lang] = prependPath(newScene.backgroundLoops[lang], 'music');
            }
          }
          
          if (newScene.nodes) {
            newScene.nodes = newScene.nodes.map((node: any) => {
              const newNode = { ...node };
              newNode.displayImage = prependPath(node.displayImage, 'backgrounds');
              if (newNode.displayImages) {
                for (const lang of Object.keys(newNode.displayImages)) {
                  newNode.displayImages[lang] = prependPath(newNode.displayImages[lang], 'backgrounds');
                }
              }
              newNode.audioFile = prependPath(node.audioFile, 'node-audio');
              if (newNode.audioFiles) {
                for (const lang of Object.keys(newNode.audioFiles)) {
                  newNode.audioFiles[lang] = prependPath(newNode.audioFiles[lang], 'node-audio');
                }
              }
              newNode.audioVttFile = prependPath(node.audioVttFile, 'node-cc');
              if (newNode.audioVttFiles) {
                for (const lang of Object.keys(newNode.audioVttFiles)) {
                  newNode.audioVttFiles[lang] = prependPath(newNode.audioVttFiles[lang], 'node-cc');
                }
              }
              newNode.photoOverlay = prependPath(node.photoOverlay, 'overlays');
              return newNode;
            });
          }
          return newScene;
        });
      }
      return newAct;
    });
  }

  if (upgraded.nodes) {
    upgraded.nodes = upgraded.nodes.map((node: any) => {
      const newNode = { ...node };
      newNode.displayImage = prependPath(node.displayImage, 'backgrounds');
      if (newNode.displayImages) {
        for (const lang of Object.keys(newNode.displayImages)) {
          newNode.displayImages[lang] = prependPath(newNode.displayImages[lang], 'backgrounds');
        }
      }
      newNode.audioFile = prependPath(node.audioFile, 'node-audio');
      if (newNode.audioFiles) {
        for (const lang of Object.keys(newNode.audioFiles)) {
          newNode.audioFiles[lang] = prependPath(newNode.audioFiles[lang], 'node-audio');
        }
      }
      newNode.audioVttFile = prependPath(node.audioVttFile, 'node-cc');
      if (newNode.audioVttFiles) {
        for (const lang of Object.keys(newNode.audioVttFiles)) {
          newNode.audioVttFiles[lang] = prependPath(newNode.audioVttFiles[lang], 'node-cc');
        }
      }
      newNode.photoOverlay = prependPath(node.photoOverlay, 'overlays');
      return newNode;
    });
  }

  return upgraded;
}
