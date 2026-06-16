import React, { useState, useRef, useEffect, useMemo } from 'react';
import 'wave-audio-path-player';
import TIMEZONES from './timezones.json';

// Patch wave-audio-path-player to defensively intercept audio loading and prevent
// 'Unable to decode audio data' and 'Cannot read properties of undefined (reading \'getChannelData\')' errors.
const WaveAudioPlayerElement = customElements.get('wave-audio-path-player');
if (WaveAudioPlayerElement && WaveAudioPlayerElement.prototype) {
  WaveAudioPlayerElement.prototype.audioPath = async function () {
    try {
      const srcUrl = this.getAttribute('src');
      if (!srcUrl) return;

      // 1. Ensure the URL exists and is not an HTML page (like a 404/500 custom HTML document)
      const res = await fetch(srcUrl, {
        method: 'HEAD'
      }).catch(() => null);
      if (!res || !res.ok) {
        console.warn(`[WaveAudioPlayer Patch] Skipped loading missing/invalid audio asset: ${srcUrl}`);
        return;
      }
      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('text/html')) {
        console.warn(`[WaveAudioPlayer Patch] Audio URL returned an HTML page instead of media: ${srcUrl}`);
        return;
      }

      // 2. Fetch and retrieve the buffer payload
      const audioRes = await fetch(srcUrl).catch(() => null);
      if (!audioRes || !audioRes.ok) return;
      const buffer = await audioRes.arrayBuffer().catch(() => null);
      if (!buffer) return;

      // 3. Securely decode with standard audio context API
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtxClass) return;
      const actx = new AudioCtxClass();
      let decodedBuffer: AudioBuffer | null = null;
      try {
        decodedBuffer = await actx.decodeAudioData(buffer);
      } catch (decodeErr) {
        console.warn(`[WaveAudioPlayer Patch] Safe decoding fail, skipping rendering for: ${srcUrl}`);
      } finally {
        actx.close().catch(() => {});
      }

      // 4. Populate audio data and render the SVG path ONLY on valid active channel buffers
      if (decodedBuffer && decodedBuffer.numberOfChannels > 0 && decodedBuffer.length > 0) {
        this.audioData = decodedBuffer;
        if (typeof this.svgDraw === 'function') {
          this.svgDraw();
        }
      }
    } catch (err) {
      console.warn('[WaveAudioPlayer Patch] General wrapper error trapped safely:', err);
    }
  };
}
import { motion, Reorder, AnimatePresence } from 'motion/react';
import * as Tone from 'tone';
import { toneManager } from './lib/tone';
import { GitBranch, ChevronDown, CheckCircle2, ChevronRight, Settings, ListTree, GripVertical, Trash2, PlusCircle, AlertTriangle, Check, X, Music, Image as ImageIcon, Clock, Plus, Download, Play, Square, AudioWaveform, History, Undo2, Redo2, BookOpen, FileText, HelpCircle, Sun, Moon, Calendar, Copy, Layers, Folder, FolderOpen, RotateCcw, AlertCircle, FileJson, RefreshCw, ArrowRight, ChevronUp, Search, Variable, Paintbrush, Subtitles, MessageSquareText, Quote, Target, Scissors, Lock, Users, User, ArrowUpRight, Octagon, Wrench, Palette, SlidersHorizontal, Video, Camera, UploadCloud, Rocket, Beaker, ExternalLink, LogOut, Loader2 } from 'lucide-react';
import { useTranslation, t } from './i18n';
import { NodeStatus, Node, Edge, NodeButton, InterfaceColors, Scene, Act, Geofence, IBeacon, Barcode, BarcodeRoute, Character, CurrentUser } from './types';
import FontPicker from 'react-fontpicker-ts';
import 'react-fontpicker-ts/dist/index.css';
import Fireflies from './components/Fireflies';
import LoginScreen from './components/LoginScreen';
const GoogleFontLoader = ({
  typography
}: {
  typography: any;
}) => {
  useEffect(() => {
    if (!typography) return;
    const families = new Set<string>();
    Object.values(typography).forEach((group: any) => {
      if (group?.family) {
        families.add(group.family.replace(/ /g, '+'));
      }
    });
    if (families.size === 0) return;
    const linkId = 'google-fonts-loader';
    let link = document.getElementById(linkId) as HTMLLinkElement;
    if (!link) {
      link = document.createElement('link');
      link.id = linkId;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
    }
    const dynamicHref = `https://fonts.googleapis.com/css2?family=${Array.from(families).join('&family=')}&display=swap`;
    if (link.href !== dynamicHref) {
      link.href = dynamicHref;
    }
  }, [typography]);
  return null;
};
import { detectSchemaVersion, upgradeProject, normalizeProjectPaths, SchemaVersion, CURRENT_SCHEMA_VERSION } from './lib/schemaUtils';
const WaveAudioPlayer = React.memo(({
  src,
  waveWidth,
  waveHeight,
  color,
  progressColor,
  label,
  onLoadError,
  onLoadSuccess
}: {
  src: string;
  waveWidth: string;
  waveHeight: string;
  color: string;
  progressColor: string;
  label: string;
  onLoadError?: (filename: string) => void;
  onLoadSuccess?: (filename: string) => void;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  useEffect(() => {
    if (!src) {
      setIsValid(false);
      return;
    }
    fetch(src, {
      method: 'HEAD'
    }).then(res => {
      if (res.ok && !res.headers.get('content-type')?.includes('text/html')) {
        setIsValid(true);
        if (label && onLoadSuccess) {
          onLoadSuccess(label);
        }
      } else {
        setIsValid(false);
        if (label && onLoadError) {
          onLoadError(label);
        }
      }
    }).catch(() => {
      setIsValid(false);
      if (label && onLoadError) {
        onLoadError(label);
      }
    });
  }, [src, label, onLoadError, onLoadSuccess]);
  useEffect(() => {
    if (!isValid) return;
    const el = containerRef.current?.querySelector('wave-audio-path-player');
    if (!el || !el.shadowRoot) return;

    // We use a small timeout to allow the element to render its shadow DOM
    // if it hasn't already.
    const setupTooltip = () => {
      const shadowRoot = el.shadowRoot!;
      const input = shadowRoot.querySelector('#seek-slider') as HTMLInputElement;
      const currentTimeText = shadowRoot.querySelector('#current-time') as HTMLElement;
      const durationText = shadowRoot.querySelector('#duration') as HTMLElement;
      const sliderContainer = shadowRoot.querySelector('#slider') as HTMLElement;
      if (!input || !sliderContainer || !currentTimeText) return;
      if (durationText) durationText.style.display = 'none';
      currentTimeText.style.display = 'none';
      sliderContainer.style.position = 'relative';
      let tooltip = sliderContainer.querySelector('.playhead-tooltip') as HTMLElement;
      if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.className = 'playhead-tooltip';
        tooltip.style.position = 'absolute';
        tooltip.style.backgroundColor = 'var(--primary, #18A6D4)';
        tooltip.style.color = '#000';
        tooltip.style.padding = '2px 6px';
        tooltip.style.borderRadius = '4px';
        tooltip.style.fontSize = '12px';
        tooltip.style.fontWeight = 'bold';
        tooltip.style.pointerEvents = 'none';
        tooltip.style.top = '-25px';
        tooltip.style.transform = 'translateX(-50%)';
        tooltip.style.opacity = '0';
        tooltip.style.transition = 'opacity 0.2s';
        tooltip.style.zIndex = '100';
        sliderContainer.appendChild(tooltip);
      }
      const updateTooltip = () => {
        tooltip.textContent = currentTimeText.textContent || '0:00';
        const rect = input.getBoundingClientRect();
        const containerRect = sliderContainer.getBoundingClientRect();
        const val = Number(input.value) || 0;
        const max = Number(input.max) || 1;
        const percent = val / max;
        const thumbPosition = percent * rect.width;
        // padding-left is typically applied or slider has margins
        tooltip.style.left = `${thumbPosition + (rect.left - containerRect.left)}px`;
      };
      const showTooltip = () => {
        tooltip.style.opacity = '1';
        updateTooltip();
      };
      const hideTooltip = () => {
        tooltip.style.opacity = '0';
      };
      input.addEventListener('input', updateTooltip);
      input.addEventListener('mousedown', showTooltip);
      input.addEventListener('mouseup', hideTooltip);
      input.addEventListener('mouseenter', showTooltip);
      input.addEventListener('mouseleave', hideTooltip);

      // also check while playing
      const interval = setInterval(() => {
        if (tooltip.style.opacity === '1') updateTooltip();
      }, 50);
      return () => {
        clearInterval(interval);
        input.removeEventListener('input', updateTooltip);
        input.removeEventListener('mousedown', showTooltip);
        input.removeEventListener('mouseup', hideTooltip);
        input.removeEventListener('mouseenter', showTooltip);
        input.removeEventListener('mouseleave', hideTooltip);
      };
    };
    const t = setTimeout(setupTooltip, 100);
    return () => clearTimeout(t);
  }, [src, isValid]);
  if (isValid === false) {
    return <div className={`h-[40px] flex items-center justify-center rounded border border-dashed ${label ? 'bg-red-500/5 border-red-500/20' : 'bg-gray-500/5 border-gray-500/20'}`}>
        <p className={`text-[10px] font-mono ${label ? 'text-red-500/50' : 'text-gray-400'}`}>
          {label ? `Failed to load: ${label}` : 'No audio source'}
        </p>
      </div>;
  }
  if (isValid === null) {
    return <div className="h-[40px] animate-pulse bg-gray-500/5 rounded border border-gray-500/10" />;
  }
  return <div ref={containerRef} dangerouslySetInnerHTML={{
    __html: `
        <wave-audio-path-player 
          src="${src}"
          wave-width="${waveWidth}"
          wave-height="${waveHeight}"
          color="${color}"
          wave-progress-color="${progressColor}"
          label="${label}"
        ></wave-audio-path-player>
        <style>
          wave-audio-path-player {
            --wave-color: ${color === '#8039FA' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'};
            --progress-color: var(--primary);
            --height: ${waveHeight}px;
            display: block;
            width: 100%;
          }
          wave-audio-path-player::part(play) {
            padding: 0px;
          }
          wave-audio-path-player::part(button) {
            width: 24px;
            height: 24px;
          }
          wave-audio-path-player::part(currenttime) {
            display: none;
          }
          wave-audio-path-player::part(duration) {
            display: none;
          }
          wave-audio-path-player::part(svg) {
            margin: 0px 5px;
          }
        </style>
      `
  }} />;
}, (prevProps, nextProps) => {
  return prevProps.src === nextProps.src && prevProps.waveWidth === nextProps.waveWidth && prevProps.waveHeight === nextProps.waveHeight && prevProps.color === nextProps.color && prevProps.progressColor === nextProps.progressColor && prevProps.label === nextProps.label;
});
type ScheduleType = 'User initiated' | 'Specified times' | 'Recurring';
interface SpecifiedTime {
  id: string;
  date: string;
  time: string;
}
interface RecurringRule {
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
const VOCAL_SAMPLE_FILES = [{
  name: 'dwc-narrator.wav',
  length: 11
}];
const CC_SAMPLE_FILES = [{
  name: 'dwc-narrator.wav.vtt'
}];
const MUSIC_SAMPLE_FILES = [{
  name: 'funky-loop.wav',
  length: 8
}, {
  name: 'stratosphere-music.wav',
  length: 120
}, {
  name: 'livemylife.mp3',
  length: 180
}];
const ICON_SAMPLE_FILES = ['bomb.png', 'prize.png', 'skyrocket.png', 'star.png'];
const SFX_SAMPLE_FILES = ['confirmation_001.ogg', 'confirmation_004.ogg', 'error_003.ogg', 'error_008.ogg', 'glass_004.ogg', 'laser1.ogg', 'maximize_005.ogg', 'minimize_005.ogg', 'open_003.ogg', 'phaseJump1.ogg', 'powerUp1.ogg', 'powerUp9.ogg', 'question_003.ogg', 'switch_001.ogg', 'switch_002.ogg'];
const BACKGROUND_SAMPLE_FILES = ['ace-card.jpg', 'book-reading.jpg', 'card-suite-pattern.jpg', 'looping-lightning.mp4', 'looping-moon.mp4', 'mystery-man.jpg', 'new-chapter.jpg', 'puzzle.jpg', 'suspect.jpg', 'think-outside-the-box.jpg'];
const OVERLAY_SAMPLE_FILES = ['yellow-poloroid-frame.png'];
const getMediaOptions = (category: 'backgrounds' | 'music' | 'sfx' | 'vocals' | 'node-audio' | 'icons' | 'node-cc' | 'overlays') => {
  if (category === 'backgrounds') return BACKGROUND_SAMPLE_FILES.map(name => ({
    name
  }));
  if (category === 'icons') return ICON_SAMPLE_FILES.map(name => ({
    name
  }));
  if (category === 'overlays') return OVERLAY_SAMPLE_FILES.map(name => ({
    name
  }));
  if (category === 'music') return MUSIC_SAMPLE_FILES;
  if (category === 'sfx') return SFX_SAMPLE_FILES.map(name => ({
    name
  }));
  if (category === 'vocals') return VOCAL_SAMPLE_FILES;
  if (category === 'node-audio') return [...VOCAL_SAMPLE_FILES, ...MUSIC_SAMPLE_FILES];
  if (category === 'node-cc') return CC_SAMPLE_FILES;
  return [];
};
const getMediaUrl = (filename?: string, category: 'backgrounds' | 'music' | 'sfx' | 'vocals' | 'icons' | 'node-cc' | 'overlays' = 'backgrounds') => {
  if (!filename || filename === 'None') return '';
  if (category === 'backgrounds' && filename.length > 20 && !filename.includes('.')) {
    return `https://images.unsplash.com/photo-${filename}?auto=format&fit=crop&q=80&w=800`;
  }
  const isAlreadyRelative = filename.includes('/');
  const subPath = isAlreadyRelative ? filename : (category === 'node-cc' ? `vocals/${filename}` : `${category}/${filename}`);
  if (typeof window !== 'undefined') {
    try {
      const path = window.location.pathname;
      const lastSlashIdx = path.lastIndexOf('/');
      const basePath = lastSlashIdx >= 0 ? path.substring(0, lastSlashIdx + 1) : '/';
      const absoluteBaseUrl = new URL(basePath, window.location.href).href;
      return new URL(subPath, absoluteBaseUrl).href;
    } catch (e) {
      // fallback
    }
  }
  return `/${subPath}`;
};
const SmartFilePicker = ({
  value,
  onSelect,
  category,
  isDarkMode,
  label,
  fileInputRef,
  accept,
  onClear,
  hasError,
  errorMessage
}: {
  value?: string;
  onSelect: (val: string) => void;
  category: 'backgrounds' | 'music' | 'sfx' | 'vocals' | 'node-audio' | 'icons' | 'node-cc' | 'overlays';
  isDarkMode: boolean;
  label: string;
  fileInputRef?: React.RefObject<HTMLInputElement>;
  accept?: string;
  onClear: () => void;
  hasError?: boolean;
  errorMessage?: string;
}) => {
  const {
    t
  } = useTranslation();
  const samples = getMediaOptions(category) as {
    name: string;
    length?: number;
  }[];
  const displayValue = value ? value.split('/').pop() : value;
  const isSample = displayValue && samples.some(s => s.name === displayValue);
  const isNone = !value || value === 'None';
  const [isCustomMode, setIsCustomMode] = useState(!isNone && !isSample);
  useEffect(() => {
    if (isSample) setIsCustomMode(false);
    if (isNone) setIsCustomMode(false);
  }, [value, isSample, isNone]);
  const selectValue = isCustomMode ? 'custom' : isNone ? 'none' : displayValue;
  
  const handleSelectPrepend = (val: string) => {
    if (val === 'None') return onSelect(val);
    if (val.includes('/')) return onSelect(val);
    let subDir = category === 'node-cc' ? 'vocals' : category;
    if (category === 'node-audio') {
       const IS_VOCAL = val === 'dwc-narrator.wav' || val === 'dwc-narrator-es.wav' || val.endsWith('.vtt');
       subDir = IS_VOCAL ? 'vocals' : 'music';
    }
    onSelect(`${subDir}/${val}`);
  };

  return <div className="space-y-2">
      {label && <div className="flex justify-between items-center px-1">
          <label className={`text-[9px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{label}</label>
          {!isNone && <button onClick={onClear} className={`text-[8px] font-bold uppercase tracking-widest transition-colors cursor-pointer ${isDarkMode ? 'text-[#666] hover:text-[#FF5252]' : 'text-gray-400 hover:text-[#FF5252]'}`}> {t("ui.clear")} </button>}
        </div>}
      <div className="space-y-2 relative">
        <div className="relative group">
          <select value={selectValue} onChange={e => {
          const val = e.target.value;
          if (val === 'none') {
            onClear();
            setIsCustomMode(false);
          } else if (val === 'custom') {
            setIsCustomMode(true);
          } else {
            handleSelectPrepend(val);
            setIsCustomMode(false);
          }
        }} className={`w-full border p-2 pe-14 text-[12px] font-mono outline-none rounded-sm cursor-pointer transition-colors ${hasError ? 'border-[#FF5252] ring-1 ring-[#FF5252]' : isDarkMode ? 'bg-[#111] border-[#222] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-primary'}`}>
            <option value="custom">{t("ui.custom_file_local")}</option>
            <option value="none">{t("ui.none")}</option>
            <optgroup label={t("ui.sample_library")}>
              {samples.map(file => {
              const nameStr = file.name;
              const lengthStr = file.length ? `${file.length}s` : '';
              const totalWidth = 35; // typical width limit to align
              const paddingNeeded = Math.max(2, totalWidth - nameStr.length - lengthStr.length);
              const spaces = '\u00A0'.repeat(paddingNeeded);
              return <option key={file.name} value={file.name}>
                    {nameStr}{lengthStr ? `${spaces}${lengthStr}` : ''}
                  </option>;
            })}
            </optgroup>
          </select>
          {hasError && <div className="absolute end-8 top-1/2 -translate-y-1/2 pointer-events-none group-hover:pointer-events-auto" title={errorMessage}>
              <AlertTriangle className="size-3.5 text-[#FF5252]" />
            </div>}
        </div>

        {isCustomMode && <div className="relative animate-in fade-in slide-in-from-top-1">
            <input type="file" ref={fileInputRef} className="hidden" accept={accept} onChange={e => {
          const file = e.target.files?.[0];
          if (file) {
            handleSelectPrepend(file.name);
          }
          e.target.value = '';
        }} />
            <button onClick={() => fileInputRef.current?.click()} className={`w-full border p-2 text-[12px] font-mono outline-none rounded-sm cursor-pointer text-start flex items-center justify-between group transition-colors shadow-sm ${isDarkMode ? 'bg-[#151E30] border-[#2A2A2F] text-primary hover:border-primary/50' : 'bg-white border-gray-200 text-primary hover:border-primary/50'}`}>
              <span className="truncate">{!isSample && !isNone && displayValue ? displayValue : t("ui.select_local_file")}</span>
              <Plus className={`size-3 transition-colors ${isDarkMode ? 'text-[#666]' : 'text-gray-300'} group-hover:text-primary`} />
            </button>
          </div>}
      </div>
    </div>;
};
const INITIAL_WORLD_STRUCTURE: Act[] = [{
  id: 'prelude',
  name: 'Prelude',
  displayImage: '',
  scenes: [{
    id: 'scene-prelude-1',
    name: 'Waiting Sequence'
  }]
}, {
  id: 'act-1',
  name: 'The Departure',
  displayImage: 'backgrounds/new-chapter.jpg',
  displayImages: {
    "en-US": "backgrounds/new-chapter.jpg",
    "es-419": "backgrounds/new-chapter.jpg"
  },
  scenes: [{
    id: 'scene-1-1',
    name: 'The Ordinary World',
    displayImage: 'backgrounds/book-reading.jpg',
    displayImages: {
      "en-US": "backgrounds/book-reading.jpg",
      "es-419": "backgrounds/book-reading.jpg"
    },
    backgroundLoop: 'music/stratosphere-music.wav',
    backgroundLoops: {
      "en-US": "music/stratosphere-music.wav",
      "es-419": "music/stratosphere-music.wav"
    },
    fadeInEnabled: true,
    fadeIn: 2000,
    fadeOutEnabled: true,
    fadeOut: 1500
  }, {
    id: 'scene-1-2',
    name: 'Call to Adventure',
    displayImage: 'backgrounds/mystery-man.jpg',
    displayImages: {
      "en-US": "backgrounds/mystery-man.jpg",
      "es-419": "backgrounds/mystery-man.jpg"
    },
    backgroundLoop: 'music/funky-loop.wav',
    backgroundLoops: {
      "en-US": "music/funky-loop.wav",
      "es-419": "music/funky-loop.wav"
    },
    fadeInEnabled: true,
    fadeIn: 3000
  }, {
    id: 'scene-1-3',
    name: 'Crossing the Threshold',
    displayImage: 'backgrounds/looping-moon.mp4',
    displayImages: {
      "en-US": "backgrounds/looping-moon.mp4",
      "es-419": "backgrounds/looping-moon.mp4"
    },
    backgroundLoop: 'music/stratosphere-music.wav',
    backgroundLoops: {
      "en-US": "music/stratosphere-music.wav",
      "es-419": "music/stratosphere-music.wav"
    }
  }]
}, {
  id: 'act-2',
  name: 'The Initiation',
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  scenes: [{
    id: 'scene-2-1',
    name: 'Tests, Allies, Enemies',
    displayImage: 'backgrounds/ace-card.jpg',
    displayImages: {
      "en-US": "backgrounds/ace-card.jpg",
      "es-419": "backgrounds/ace-card.jpg"
    }
  }, {
    id: 'scene-2-2',
    name: 'The Approach',
    displayImage: 'backgrounds/think-outside-the-box.jpg',
    displayImages: {
      "en-US": "backgrounds/think-outside-the-box.jpg",
      "es-419": "backgrounds/think-outside-the-box.jpg"
    }
  }, {
    id: 'scene-2-3',
    name: 'The Ordeal',
    displayImage: 'backgrounds/looping-lightning.mp4',
    displayImages: {
      "en-US": "backgrounds/looping-lightning.mp4",
      "es-419": "backgrounds/looping-lightning.mp4"
    },
    backgroundLoop: 'music/funky-loop.wav',
    backgroundLoops: {
      "en-US": "music/funky-loop.wav",
      "es-419": "music/funky-loop.wav"
    }
  }, {
    id: 'scene-2-4',
    name: 'The Reward',
    displayImage: 'backgrounds/suspect.jpg',
    displayImages: {
      "en-US": "backgrounds/suspect.jpg",
      "es-419": "backgrounds/suspect.jpg"
    }
  }]
}, {
  id: 'act-3',
  name: 'The Return',
  displayImage: 'backgrounds/new-chapter.jpg',
  displayImages: {
    "en-US": "backgrounds/new-chapter.jpg",
    "es-419": "backgrounds/new-chapter.jpg"
  },
  scenes: [{
    id: 'scene-3-1',
    name: 'The Road Back',
    displayImage: 'backgrounds/mystery-man.jpg',
    displayImages: {
      "en-US": "backgrounds/mystery-man.jpg",
      "es-419": "backgrounds/mystery-man.jpg"
    }
  }, {
    id: 'scene-3-2',
    name: 'Resurrection',
    displayImage: 'backgrounds/looping-lightning.mp4',
    displayImages: {
      "en-US": "backgrounds/looping-lightning.mp4",
      "es-419": "backgrounds/looping-lightning.mp4"
    }
  }, {
    id: 'scene-3-3',
    name: 'Return with Elixir',
    displayImage: 'backgrounds/book-reading.jpg',
    displayImages: {
      "en-US": "backgrounds/book-reading.jpg",
      "es-419": "backgrounds/book-reading.jpg"
    }
  }]
}];
const INITIAL_NODES: Node[] = [
// --- ACT 1: THE DEPARTURE ---
// SCENE 1.1: The Ordinary World
{
  id: '1',
  sceneId: 'scene-1-1',
  code: '101',
  title: 'Awakening',
  titles: {
    "en-US": "Awakening",
    "es-419": "El Despertar"
  },
  description: 'The protagonist wakes up in their humble village home.',
  descriptions: {
    "en-US": "The protagonist wakes up in their humble village home.",
    "es-419": "El protagonista despierta en su humilde hogar del pueblo."
  },
  columnIndex: 0,
  slotIndex: 0,
  timecode: 0,
  duration: 11,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator-es.wav"
  },
  audioFileLength: 11,
  audioHold: 0,
  backgroundVolume: 100,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '2'
  }
}, {
  id: '2',
  sceneId: 'scene-1-1',
  code: '102',
  title: 'Village Market',
  titles: {
    "en-US": "Village Market",
    "es-419": "Mercado del Pueblo"
  },
  description: 'A bustling market scene where the player makes their first choice.',
  descriptions: {
    "en-US": "A bustling market scene where the player makes their first choice.",
    "es-419": "Una escena de mercado bulliciosa donde el jugador toma su primera decisión."
  },
  displayImage: 'backgrounds/book-reading.jpg',
  displayImages: {
    "en-US": "backgrounds/book-reading.jpg",
    "es-419": "backgrounds/book-reading.jpg"
  },
  columnIndex: 1,
  slotIndex: 0,
  timecode: 0,
  duration: 11,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 8,
  audioHold: 3000,
  backgroundVolume: 80,
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Buy Map',
      labels: {
        "en-US": "Buy Map",
        "es-419": "Comprar Mapa"
      },
      nextNodeId: '3',
      bgHex: '#8039FA',
      labelHex: '#000000',
      sfx: 'confirmation_001.ogg',
      variableName: 'has_map',
      variableValue: 'true'
    }, {
      label: 'Buy Rations',
      labels: {
        "en-US": "Buy Rations",
        "es-419": "Comprar Raciones"
      },
      nextNodeId: '4',
      bgHex: '#FF5252',
      labelHex: '#FFFFFF',
      sfx: 'confirmation_004.ogg',
      variableName: 'has_rations',
      variableValue: 'true'
    }]
  }
}, {
  id: '3',
  sceneId: 'scene-1-1',
  code: '103A',
  title: 'The Cartographer',
  titles: {
    "en-US": "The Cartographer",
    "es-419": "El Cartógrafo"
  },
  description: 'Gaining a map of the forbidden lands.',
  descriptions: {
    "en-US": "Gaining a map of the forbidden lands.",
    "es-419": "Obteniendo un mapa de las tierras prohibidas."
  },
  displayImage: 'backgrounds/book-reading.jpg',
  displayImages: {
    "en-US": "backgrounds/book-reading.jpg",
    "es-419": "backgrounds/book-reading.jpg"
  },
  columnIndex: 2,
  slotIndex: 0,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioHold: 2000,
  backgroundVolume: 100,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '5'
  }
}, {
  id: '4',
  sceneId: 'scene-1-1',
  code: '103B',
  title: 'The Baker',
  titles: {
    "en-US": "The Baker",
    "es-419": "El Panadero"
  },
  description: 'Fresh bread for the long road ahead.',
  descriptions: {
    "en-US": "Fresh bread for the long road ahead.",
    "es-419": "Pan fresco para el largo camino que viene."
  },
  displayImage: 'backgrounds/ace-card.jpg',
  displayImages: {
    "en-US": "backgrounds/ace-card.jpg",
    "es-419": "backgrounds/ace-card.jpg"
  },
  columnIndex: 2,
  slotIndex: 1,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 8,
  audioHold: 4000,
  backgroundVolume: 100,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '5'
  }
}, {
  id: '5',
  sceneId: 'scene-1-1',
  code: '104',
  title: 'The Strange Artifact',
  titles: {
    "en-US": "The Strange Artifact",
    "es-419": "El Artefacto Extraño"
  },
  description: 'Finding something that doesn\'t belong in this world.',
  descriptions: {
    "en-US": "Finding something that doesn't belong in this world.",
    "es-419": "Encontrando algo que no pertenece a este mundo."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 3,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioHold: 5000,
  backgroundVolume: 100,
  routingType: 'Photo',
  routingConfig: {
    photoUiPreview: "Both Cameras",
    photoCapture: "Back Camera",
    photoNextNodeId: "6"
  }
}, {
  id: '6',
  sceneId: 'scene-1-1',
  code: '105',
  title: 'Artifact Analysis',
  titles: {
    "en-US": "Artifact Analysis",
    "es-419": "Análisis de Artefacto"
  },
  description: 'Analyzing the strange artifact you just documented...',
  descriptions: {
    "en-US": "Analyzing the strange artifact you just documented...",
    "es-419": "Analizando el extraño artefacto que acabas de documentar..."
  },
  displayRecentNodePhotoId: '5',
  photoOverlay: 'yellow-poloroid-frame.png',
  columnIndex: 4,
  slotIndex: 0,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioHold: 0,
  backgroundVolume: 100,
  routingType: 'Geofence',
  routingConfig: {
    geofenceId: 'gf-village',
    geofenceInsideNodeId: '7A',
    geofenceOutsideNodeId: '7B'
  }
}, {
  id: '7A',
  sceneId: 'scene-1-1',
  code: '106A',
  title: 'Within the Village Gates',
  titles: {
    "en-US": "Within the Village Gates",
    "es-419": "Dentro de las Puertas del Pueblo"
  },
  description: 'You remain safely within the established boundary lines.',
  descriptions: {
    "en-US": "You remain safely within the established boundary lines.",
    "es-419": "Permaneces a salvo dentro de las líneas de frontera establecidas."
  },
  displayImage: 'backgrounds/book-reading.jpg',
  displayImages: {
    "en-US": "backgrounds/book-reading.jpg",
    "es-419": "backgrounds/book-reading.jpg"
  },
  columnIndex: 5,
  slotIndex: 0,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator.wav"
  },
  audioFileLength: 11,
  audioHold: 1000,
  backgroundVolume: 100,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '8'
  }
}, {
  id: '7B',
  sceneId: 'scene-1-1',
  code: '106B',
  title: 'Outside Village Wall',
  titles: {
    "en-US": "Outside Village Wall",
    "es-419": "Fuera del Muro del Pueblo"
  },
  description: 'A structural alarm triggers as you exit the safe zone.',
  descriptions: {
    "en-US": "A structural alarm triggers as you exit the safe zone.",
    "es-419": "Se activa una alarma estructural al salir de la zona segura."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 5,
  slotIndex: 1,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 8,
  audioHold: 4000,
  backgroundVolume: 100,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '8'
  }
}, {
  id: '8',
  sceneId: 'scene-1-1',
  code: '107',
  title: 'The Market Square Beacon',
  titles: {
    "en-US": "The Market Square Beacon",
    "es-419": "Faro de la Plaza del Mercado"
  },
  description: 'The telemetry scanner evaluates the local trading beacon signal.',
  descriptions: {
    "en-US": "The telemetry scanner evaluates the local trading beacon signal.",
    "es-419": "El escáner de telemetría evalúa la señal de faro comercial local."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 6,
  slotIndex: 0,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioHold: 0,
  backgroundVolume: 100,
  routingType: 'iBeacon',
  routingConfig: {
    iBeaconId: 'beacon-market',
    iBeaconImmediateNodeId: '9A',
    iBeaconNearNodeId: '9B',
    iBeaconFarNodeId: '9C',
    iBeaconUnknownNodeId: '9D'
  }
}, {
  id: '9A',
  sceneId: 'scene-1-1',
  code: '108-IM',
  title: 'At the Market Pedestal',
  titles: {
    "en-US": "At the Market Pedestal",
    "es-419": "En el Pedestal de Mercado"
  },
  description: 'You are directly next to the local trade beacon, receiving immediate telemetry and data.',
  descriptions: {
    "en-US": "You are directly next to the local trade beacon, receiving immediate telemetry and data.",
    "es-419": "Estás justo al lado del faro comercial local, recibiendo telemetría y datos inmediatos."
  },
  displayImage: 'backgrounds/book-reading.jpg',
  displayImages: {
    "en-US": "backgrounds/book-reading.jpg",
    "es-419": "backgrounds/book-reading.jpg"
  },
  columnIndex: 7,
  slotIndex: 0,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator.wav"
  },
  audioFileLength: 11,
  audioHold: 1000,
  backgroundVolume: 100,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
}, {
  id: '9B',
  sceneId: 'scene-1-1',
  code: '108-NR',
  title: 'Walking Near the Beacon',
  titles: {
    "en-US": "Walking Near the Beacon",
    "es-419": "Caminando Cerca del Faro"
  },
  description: 'You catch a strong signal of the Market Beacon close by within the active zone.',
  descriptions: {
    "en-US": "You catch a strong signal of the Market Beacon close by within the active zone.",
    "es-419": "Atrapas una señal fuerte del faro de mercado cerca dentro de la zona de actividad."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 7,
  slotIndex: 1,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioHold: 2000,
  backgroundVolume: 100,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
}, {
  id: '9C',
  sceneId: 'scene-1-1',
  code: '108-FR',
  title: 'Distant Beacon Pulse',
  titles: {
    "en-US": "Distant Beacon Pulse",
    "es-419": "Pulso del Faro Distante"
  },
  description: 'The trading beacon signal registers faintly, near the absolute outer limits of town.',
  descriptions: {
    "en-US": "The trading beacon signal registers faintly, near the absolute outer limits of town.",
    "es-419": "La señal del faro comercial se registra tenuemente cerca de los límites exteriores absolutos."
  },
  displayImage: 'backgrounds/ace-card.jpg',
  displayImages: {
    "en-US": "backgrounds/ace-card.jpg",
    "es-419": "backgrounds/ace-card.jpg"
  },
  columnIndex: 7,
  slotIndex: 2,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 8,
  audioHold: 4000,
  backgroundVolume: 100,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
}, {
  id: '9D',
  sceneId: 'scene-1-1',
  code: '108-UK',
  title: 'No Beacon Signal',
  titles: {
    "en-US": "No Beacon Signal",
    "es-419": "Sin Señal del Faro"
  },
  description: 'The active beacon is completely undetected in your immediate vicinity.',
  descriptions: {
    "en-US": "The active beacon is completely undetected in your immediate vicinity.",
    "es-419": "El faro activo está completamente fuera de rango de detección en tu vecindad."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 7,
  slotIndex: 3,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 8,
  audioHold: 4000,
  backgroundVolume: 100,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
},
// SCENE 1.2: Call to Adventure
{
  id: '10',
  sceneId: 'scene-1-2',
  code: '201',
  title: 'Elder\'s Summons',
  titles: {
    "en-US": "Elder's Summons",
    "es-419": "El Llamado del Anciano"
  },
  description: 'The village elder reveals the purpose of your journey.',
  descriptions: {
    "en-US": "The village elder reveals the purpose of your journey.",
    "es-419": "El anciano del pueblo revela el propósito de tu viaje."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 0,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator-es.wav"
  },
  audioFileLength: 11,
  audioHold: 4000,
  backgroundVolume: 60,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '11'
  }
}, {
  id: '11',
  sceneId: 'scene-1-2',
  code: '202',
  title: 'The Intersection',
  titles: {
    "en-US": "The Intersection",
    "es-419": "La Intersección"
  },
  description: 'Does the guide help you, or are you lost?',
  descriptions: {
    "en-US": "Does the guide help you, or are you lost?",
    "es-419": "¿Te ayuda el guía, o estás perdido?"
  },
  displayImage: 'backgrounds/think-outside-the-box.jpg',
  displayImages: {
    "en-US": "backgrounds/think-outside-the-box.jpg",
    "es-419": "backgrounds/think-outside-the-box.jpg"
  },
  columnIndex: 1,
  slotIndex: 0,
  timecode: 0,
  duration: 5,
  status: NodeStatus.IDLE,
  audioFile: 'None',
  audioFileLength: 0,
  audioHold: 5000,
  routingType: 'Variable',
  routingConfig: {
    variableName: 'has_map',
    variableMappings: [{
      value: 'true',
      nodeId: '12'
    }, {
      value: 'false',
      nodeId: '13'
    }]
  }
}, {
  id: '12',
  sceneId: 'scene-1-2',
  code: '203A',
  title: 'Guided Path',
  titles: {
    "en-US": "Guided Path",
    "es-419": "Camino Guiado"
  },
  description: 'With the map, the journey across the boundary is clear.',
  descriptions: {
    "en-US": "With the map, the journey across the boundary is clear.",
    "es-419": "Con el mapa, el viaje a través del límite es claro."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 2,
  slotIndex: 0,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioHold: 2000,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '14'
  }
}, {
  id: '13',
  sceneId: 'scene-1-2',
  code: '203B',
  title: 'Into the Fog',
  titles: {
    "en-US": "Into the Fog",
    "es-419": "Hacia la Niebla"
  },
  description: 'Without a map, you wander blindly into the unknown.',
  descriptions: {
    "en-US": "Without a map, you wander blindly into the unknown.",
    "es-419": "Sin un mapa, deambulas ciegamente hacia lo desconocido."
  },
  displayImage: 'backgrounds/looping-moon.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-moon.mp4",
    "es-419": "backgrounds/looping-moon.mp4"
  },
  columnIndex: 2,
  slotIndex: 1,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 8,
  audioHold: 4000,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '14'
  }
}, {
  id: '14',
  sceneId: 'scene-1-2',
  code: '204',
  title: 'The Forest Edge',
  titles: {
    "en-US": "The Forest Edge",
    "es-419": "El Borde del Bosque"
  },
  description: 'Where the safe lands end and the mystery begins.',
  descriptions: {
    "en-US": "Where the safe lands end and the mystery begins.",
    "es-419": "Donde terminan las tierras seguras y comienza el misterio."
  },
  displayImage: 'backgrounds/looping-moon.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-moon.mp4",
    "es-419": "backgrounds/looping-moon.mp4"
  },
  columnIndex: 3,
  slotIndex: 0,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Barcode',
  routingConfig: {
    barcodeRoutes: [{
      id: 'br-forest-1',
      barcodeId: 'bc-dragon',
      nextNodeId: 'next-scene',
      variableName: 'found_dragon',
      variableValue: 'true'
    }],
    unknownBarcodeNodeId: 'next-scene'
  }
},
// SCENE 1.3: Crossing the Threshold
{
  id: '15',
  sceneId: 'scene-1-3',
  code: '301',
  title: 'The Gatekeeper',
  titles: {
    "en-US": "The Gatekeeper",
    "es-419": "El Guardián"
  },
  description: 'The final guardian of the boundary.',
  descriptions: {
    "en-US": "The final guardian of the boundary.",
    "es-419": "El guardián final del límite."
  },
  displayImage: 'backgrounds/ace-card.jpg',
  displayImages: {
    "en-US": "backgrounds/ace-card.jpg",
    "es-419": "backgrounds/ace-card.jpg"
  },
  columnIndex: 0,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator-es.wav"
  },
  audioFileLength: 11,
  audioHold: 4000,
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Reason',
      labels: {
        "en-US": "Reason",
        "es-419": "Razonar"
      },
      nextNodeId: '16A',
      variableName: 'alignment',
      variableValue: 'diplomatic'
    }, {
      label: 'Force',
      labels: {
        "en-US": "Force",
        "es-419": "Fuerza"
      },
      nextNodeId: '16B',
      variableName: 'alignment',
      variableValue: 'aggressive'
    }]
  }
}, {
  id: '16A',
  sceneId: 'scene-1-3',
  code: '302A',
  title: 'The Great Wall (Diplomatic)',
  titles: {
    "en-US": "The Great Wall (Diplomatic)",
    "es-419": "La Gran Muralla (Diplomática)"
  },
  description: 'The gate opens peacefully as you explain your quest.',
  descriptions: {
    "en-US": "The gate opens peacefully as you explain your quest.",
    "es-419": "La puerta se abre pacíficamente mientras explicas tu búsqueda."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 1,
  slotIndex: 0,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 12,
  audioFileLengths: {
    "en-US": 12,
    "es-419": 12
  },
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Climb',
      labels: {
        "en-US": "Climb",
        "es-419": "Escalar"
      },
      nextNodeId: '17A'
    }, {
      label: 'Search',
      labels: {
        "en-US": "Search",
        "es-419": "Buscar"
      },
      nextNodeId: '17B'
    }]
  }
}, {
  id: '16B',
  sceneId: 'scene-1-3',
  code: '302B',
  title: 'The Great Wall (Forced)',
  titles: {
    "en-US": "The Great Wall (Forced)",
    "es-419": "La Gran Muralla (Forzada)"
  },
  description: 'The gate groans under the pressure of your strength.',
  descriptions: {
    "en-US": "The gate groans under the pressure of your strength.",
    "es-419": "La puerta gime bajo la presión de tu fuerza."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 1,
  slotIndex: 1,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 12,
  audioFileLengths: {
    "en-US": 12,
    "es-419": 12
  },
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Tunnel',
      labels: {
        "en-US": "Tunnel",
        "es-419": "Túnel"
      },
      nextNodeId: '17A'
    }, {
      label: 'Battering Ram',
      labels: {
        "en-US": "Battering Ram",
        "es-419": "Ariete"
      },
      nextNodeId: '17B'
    }]
  }
}, {
  id: '17A',
  sceneId: 'scene-1-3',
  code: '303A',
  title: 'Entering the Unknown (Path A)',
  titles: {
    "en-US": "Entering the Unknown (Path A)",
    "es-419": "Entrando a lo Desconocido (Camino A)"
  },
  description: 'The first steps into the new world via high ground.',
  descriptions: {
    "en-US": "The first steps into the new world via high ground.",
    "es-419": "Los primeros pasos en el nuevo mundo por terreno elevado."
  },
  displayImage: 'backgrounds/looping-moon.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-moon.mp4",
    "es-419": "backgrounds/looping-moon.mp4"
  },
  columnIndex: 2,
  slotIndex: 0,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
}, {
  id: '17B',
  sceneId: 'scene-1-3',
  code: '303B',
  title: 'Entering the Unknown (Path B)',
  titles: {
    "en-US": "Entering the Unknown (Path B)",
    "es-419": "Entrando a lo Desconocido (Camino B)"
  },
  description: 'The first steps into the new world via the lowlands.',
  descriptions: {
    "en-US": "The first steps into the new world via the lowlands.",
    "es-419": "Los primeros pasos en el nuevo mundo por las tierras bajas."
  },
  displayImage: 'backgrounds/looping-moon.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-moon.mp4",
    "es-419": "backgrounds/looping-moon.mp4"
  },
  columnIndex: 2,
  slotIndex: 1,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
},
// --- ACT 2: THE INITIATION ---
// SCENE 2.1: Tests, Allies, Enemies
{
  id: '20',
  sceneId: 'scene-2-1',
  code: '401',
  title: 'The Great Plains',
  titles: {
    "en-US": "The Great Plains",
    "es-419": "Las Grandes Llanuras"
  },
  description: 'Endless stretching fields of the unknown.',
  descriptions: {
    "en-US": "Endless stretching fields of the unknown.",
    "es-419": "Campos interminables que se extienden hacia lo desconocido."
  },
  displayImage: 'backgrounds/book-reading.jpg',
  displayImages: {
    "en-US": "backgrounds/book-reading.jpg",
    "es-419": "backgrounds/book-reading.jpg"
  },
  columnIndex: 0,
  slotIndex: 0,
  timecode: 0,
  duration: 20,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioHold: 10000,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '21'
  }
}, {
  id: '21',
  sceneId: 'scene-2-1',
  code: '402',
  title: 'Combat Training',
  titles: {
    "en-US": "Combat Training",
    "es-419": "Entrenamiento de Combate"
  },
  description: 'A chance encounter leads to a duel.',
  descriptions: {
    "en-US": "A chance encounter leads to a duel.",
    "es-419": "Un encuentro fortuito conduce a un duelo."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 1,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 8,
  audioHold: 7000,
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Win Duel',
      labels: {
        "en-US": "Win Duel",
        "es-419": "Ganar Duelo"
      },
      nextNodeId: '22A',
      variableName: 'combat_xp',
      variableValue: 'high'
    }, {
      label: 'Lose Duel',
      labels: {
        "en-US": "Lose Duel",
        "es-419": "Perder Duelo"
      },
      nextNodeId: '22B',
      variableName: 'combat_xp',
      variableValue: 'low'
    }]
  }
}, {
  id: '22A',
  sceneId: 'scene-2-1',
  code: '403A',
  title: 'Victory Reflection',
  titles: {
    "en-US": "Victory Reflection",
    "es-419": "Reflexión de Victoria"
  },
  description: 'You feel stronger after your victory.',
  descriptions: {
    "en-US": "You feel stronger after your victory.",
    "es-419": "Te sientes más fuerte después de tu victoria."
  },
  columnIndex: 2,
  slotIndex: 0,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
}, {
  id: '22B',
  sceneId: 'scene-2-1',
  code: '403B',
  title: 'Lesson Learned',
  titles: {
    "en-US": "Lesson Learned",
    "es-419": "Lección Aprendida"
  },
  description: 'Your defeat taught you humility and caution.',
  descriptions: {
    "en-US": "Your defeat taught you humility and caution.",
    "es-419": "Tu derrota te enseñó humildad y precaución."
  },
  columnIndex: 2,
  slotIndex: 1,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
},
// SCENE 2.2: The Approach
{
  id: '25',
  sceneId: 'scene-2-2',
  code: '410',
  title: 'Shadow of the Tower',
  titles: {
    "en-US": "Shadow of the Tower",
    "es-419": "Sombra de la Torre"
  },
  description: 'The dark monolith looms ahead.',
  descriptions: {
    "en-US": "The dark monolith looms ahead.",
    "es-419": "El oscuro monolito se alza adelante."
  },
  displayImage: 'backgrounds/think-outside-the-box.jpg',
  displayImages: {
    "en-US": "backgrounds/think-outside-the-box.jpg",
    "es-419": "backgrounds/think-outside-the-box.jpg"
  },
  columnIndex: 0,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioHold: 5000,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '45'
  }
}, {
  id: '45',
  sceneId: 'scene-2-2',
  code: '411',
  title: 'The Hungry Scout',
  titles: {
    "en-US": "The Hungry Scout",
    "es-419": "El Explorador Hambriento"
  },
  description: 'A scout blocks your path. They look famished.',
  descriptions: {
    "en-US": "A scout blocks your path. They look famished.",
    "es-419": "Un explorador bloquea tu camino. Parece hambriento."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 1,
  slotIndex: 0,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator-es.wav"
  },
  audioFileLength: 12,
  audioFileLengths: {
    "en-US": 12,
    "es-419": 12
  },
  routingType: 'Variable',
  routingConfig: {
    variableName: 'has_rations',
    variableMappings: [{
      value: 'true',
      nodeId: '46'
    }, {
      value: 'false',
      nodeId: '47'
    }]
  }
}, {
  id: '46',
  sceneId: 'scene-2-2',
  code: '412A',
  title: 'The Gift of Food',
  titles: {
    "en-US": "The Gift of Food",
    "es-419": "El Regalo de Comida"
  },
  description: 'You share your rations. The scout becomes an ally.',
  descriptions: {
    "en-US": "You share your rations. The scout becomes an ally.",
    "es-419": "Compartes tus raciones. El explorador se convierte en un aliado."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 2,
  slotIndex: 0,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene',
    variableName: 'scout_friend',
    variableValue: 'true'
  }
}, {
  id: '47',
  sceneId: 'scene-2-2',
  code: '412B',
  title: 'Stolen Moment',
  titles: {
    "en-US": "Stolen Moment",
    "es-419": "Momento Robado"
  },
  description: 'Without food, you must sneak past the scout.',
  descriptions: {
    "en-US": "Without food, you must sneak past the scout.",
    "es-419": "Sin comida, debes pasar sigilosamente junto al explorador."
  },
  displayImage: 'backgrounds/looping-moon.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-moon.mp4",
    "es-419": "backgrounds/looping-moon.mp4"
  },
  columnIndex: 2,
  slotIndex: 1,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene',
    variableName: 'scout_friend',
    variableValue: 'false'
  }
},
// SCENE 2.3: The Ordeal
{
  id: '26',
  sceneId: 'scene-2-3',
  code: '420',
  title: 'Inner Demons',
  titles: {
    "en-US": "Inner Demons",
    "es-419": "Demonios Internos"
  },
  description: 'Facing the fear within.',
  descriptions: {
    "en-US": "Facing the fear within.",
    "es-419": "Enfrentando el miedo interior."
  },
  displayImage: 'backgrounds/looping-lightning.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-lightning.mp4",
    "es-419": "backgrounds/looping-lightning.mp4"
  },
  columnIndex: 0,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 8,
  audioHold: 7000,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '48'
  }
}, {
  id: '48',
  sceneId: 'scene-2-3',
  code: '421',
  title: 'The Labyrinth',
  titles: {
    "en-US": "The Labyrinth",
    "es-419": "El Laberinto"
  },
  description: 'The halls shift as you walk.',
  descriptions: {
    "en-US": "The halls shift as you walk.",
    "es-419": "Los pasillos cambian mientras caminas."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 1,
  slotIndex: 0,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 12,
  audioFileLengths: {
    "en-US": 12,
    "es-419": 12
  },
  routingType: 'Variable',
  routingConfig: {
    variableName: 'scout_friend',
    variableMappings: [{
      value: 'true',
      nodeId: '49'
    }, {
      value: 'false',
      nodeId: '52'
    }]
  }
}, {
  id: '49',
  sceneId: 'scene-2-3',
  code: '422A',
  title: 'Scout\'s Hidden Path',
  titles: {
    "en-US": "Scout's Hidden Path",
    "es-419": "Camino Oculto del Explorador"
  },
  description: 'The scout\'s map leads you safely through.',
  descriptions: {
    "en-US": "The scout's map leads you safely through.",
    "es-419": "El mapa del explorador te guía con seguridad."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 2,
  slotIndex: 0,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator-es.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Follow Light',
      labels: {
        "en-US": "Follow Light",
        "es-419": "Seguir la Luz"
      },
      nextNodeId: '51A',
      variableName: 'ordeal_outcome',
      variableValue: 'purity'
    }, {
      label: 'Follow Shadow',
      labels: {
        "en-US": "Follow Shadow",
        "es-419": "Seguir la Sombra"
      },
      nextNodeId: '51B',
      variableName: 'ordeal_outcome',
      variableValue: 'dominance'
    }]
  }
}, {
  id: '52',
  sceneId: 'scene-2-3',
  code: '422B',
  title: 'Twisting Halls',
  titles: {
    "en-US": "Twisting Halls",
    "es-419": "Pasillos Retorcidos"
  },
  description: 'Lost and alone, you struggle to find the center.',
  descriptions: {
    "en-US": "Lost and alone, you struggle to find the center.",
    "es-419": "Perdido y solo, luchas por encontrar el centro."
  },
  displayImage: 'backgrounds/looping-moon.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-moon.mp4",
    "es-419": "backgrounds/looping-moon.mp4"
  },
  columnIndex: 2,
  slotIndex: 1,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Force Entry',
      labels: {
        "en-US": "Force Entry",
        "es-419": "Forzar Entrada"
      },
      nextNodeId: '51A',
      variableName: 'ordeal_outcome',
      variableValue: 'aggressive'
    }, {
      label: 'Meditate',
      labels: {
        "en-US": "Meditate",
        "es-419": "Meditar"
      },
      nextNodeId: '51B',
      variableName: 'ordeal_outcome',
      variableValue: 'calm'
    }]
  }
},
// SCENE 2.4: The Reward
{
  id: '30',
  sceneId: 'scene-2-4',
  code: '501',
  title: 'The Hidden Vault',
  titles: {
    "en-US": "The Hidden Vault",
    "es-419": "La Bóveda Oculta"
  },
  description: 'Recovering the legendary elixir.',
  descriptions: {
    "en-US": "Recovering the legendary elixir.",
    "es-419": "Recuperando el legendario elixir."
  },
  displayImage: 'backgrounds/suspect.jpg',
  displayImages: {
    "en-US": "backgrounds/suspect.jpg",
    "es-419": "backgrounds/suspect.jpg"
  },
  columnIndex: 0,
  slotIndex: 0,
  timecode: 0,
  duration: 20,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioHold: 10000,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '50'
  }
}, {
  id: '50',
  sceneId: 'scene-2-4',
  code: '502',
  title: 'The Elixir of Life',
  titles: {
    "en-US": "The Elixir of Life",
    "es-419": "El Elixir de la Vida"
  },
  description: 'The legendary drink glows with ancient power.',
  descriptions: {
    "en-US": "The legendary drink glows with ancient power.",
    "es-419": "La legendaria bebida brilla con un poder antiguo."
  },
  displayImage: 'backgrounds/ace-card.jpg',
  displayImages: {
    "en-US": "backgrounds/ace-card.jpg",
    "es-419": "backgrounds/ace-card.jpg"
  },
  columnIndex: 1,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 15,
  audioFileLengths: {
    "en-US": 15,
    "es-419": 15
  },
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Drink Now',
      labels: {
        "en-US": "Drink Now",
        "es-419": "Beber Ahora"
      },
      nextNodeId: '51A',
      variableName: 'elixir_usage',
      variableValue: 'personal'
    }, {
      label: 'Save for Later',
      labels: {
        "en-US": "Save for Later",
        "es-419": "Guardar para Después"
      },
      nextNodeId: '51B',
      variableName: 'elixir_usage',
      variableValue: 'shared'
    }]
  }
}, {
  id: '51A',
  sceneId: 'scene-2-4',
  code: '503A',
  title: 'Ascension (Personal)',
  titles: {
    "en-US": "Ascension (Personal)",
    "es-419": "Ascensión (Personal)"
  },
  description: 'A temporary feeling of divinity as the power fills YOU.',
  descriptions: {
    "en-US": "A temporary feeling of divinity as the power fills YOU.",
    "es-419": "Una sensación temporal de divinidad mientras el poder TE llena."
  },
  displayImage: 'backgrounds/think-outside-the-box.jpg',
  displayImages: {
    "en-US": "backgrounds/think-outside-the-box.jpg",
    "es-419": "backgrounds/think-outside-the-box.jpg"
  },
  columnIndex: 2,
  slotIndex: 0,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
}, {
  id: '51B',
  sceneId: 'scene-2-4',
  code: '503B',
  title: 'Ascension (Shared)',
  titles: {
    "en-US": "Ascension (Shared)",
    "es-419": "Ascensión (Compartida)"
  },
  description: 'A temporary feeling of divinity as you holding the power for later.',
  descriptions: {
    "en-US": "A temporary feeling of divinity as you holding the power for later.",
    "es-419": "Una sensación temporal de divinidad mientras guardas el poder para después."
  },
  displayImage: 'backgrounds/think-outside-the-box.jpg',
  displayImages: {
    "en-US": "backgrounds/think-outside-the-box.jpg",
    "es-419": "backgrounds/think-outside-the-box.jpg"
  },
  columnIndex: 2,
  slotIndex: 1,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
},
// SCENE 3.1: The Road Back
{
  id: '35',
  sceneId: 'scene-3-1',
  code: '601A',
  title: 'Homeward Bound',
  titles: {
    "en-US": "Homeward Bound",
    "es-419": "Camino a Casa"
  },
  description: 'The long trek back to the village.',
  descriptions: {
    "en-US": "The long trek back to the village.",
    "es-419": "El largo camino de regreso al pueblo."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 0,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator-es.wav"
  },
  audioFileLength: 11,
  audioHold: 4000,
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '60'
  }
}, {
  id: '60',
  sceneId: 'scene-3-1',
  code: '602',
  title: 'The Great Pursuit',
  titles: {
    "en-US": "The Great Pursuit",
    "es-419": "La Gran Persecución"
  },
  description: 'Creatures of the dark tower are chasing you!',
  descriptions: {
    "en-US": "Creatures of the dark tower are chasing you!",
    "es-419": "¡Criaturas de la torre oscura te están persiguiendo!"
  },
  displayImage: 'backgrounds/looping-lightning.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-lightning.mp4",
    "es-419": "backgrounds/looping-lightning.mp4"
  },
  columnIndex: 1,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 15,
  audioFileLengths: {
    "en-US": 15,
    "es-419": 15
  },
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Hide in Caves',
      labels: {
        "en-US": "Hide in Caves",
        "es-419": "Esconderse en Cuevas"
      },
      nextNodeId: '61A',
      variableName: 'escape_mode',
      variableValue: 'stealth'
    }, {
      label: 'Run Fast',
      labels: {
        "en-US": "Run Fast",
        "es-419": "Correr Rápido"
      },
      nextNodeId: '61B',
      variableName: 'escape_mode',
      variableValue: 'agility'
    }]
  }
}, {
  id: '61A',
  sceneId: 'scene-3-1',
  code: '603A',
  title: 'Shadow Escape',
  titles: {
    "en-US": "Shadow Escape",
    "es-419": "Escape en las Sombras"
  },
  description: 'The caves provide safety from the pursuers.',
  descriptions: {
    "en-US": "The caves provide safety from the pursuers.",
    "es-419": "Las cuevas proporcionan seguridad frente a los perseguidores."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 2,
  slotIndex: 0,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
}, {
  id: '61B',
  sceneId: 'scene-3-1',
  code: '603B',
  title: 'Speed Escape',
  titles: {
    "en-US": "Speed Escape",
    "es-419": "Escape Veloz"
  },
  description: 'Your agility outpaces the dark creatures.',
  descriptions: {
    "en-US": "Your agility outpaces the dark creatures.",
    "es-419": "Tu agilidad supera a las criaturas oscuras."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 2,
  slotIndex: 1,
  timecode: 0,
  duration: 10,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 10,
  audioFileLengths: {
    "en-US": 10,
    "es-419": 10
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
},
// SCENE 3.2: Resurrection
{
  id: '38',
  sceneId: 'scene-3-2',
  code: '610',
  title: 'Final Reckoning',
  titles: {
    "en-US": "Final Reckoning",
    "es-419": "Ajuste de Cuentas"
  },
  description: 'One last burst of strength.',
  descriptions: {
    "en-US": "One last burst of strength.",
    "es-419": "Un último estallido de fuerza."
  },
  displayImage: 'backgrounds/looping-lightning.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-lightning.mp4",
    "es-419": "backgrounds/looping-lightning.mp4"
  },
  columnIndex: 0,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator-es.wav"
  },
  audioFileLength: 15,
  audioFileLengths: {
    "en-US": 15,
    "es-419": 15
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: '70'
  }
}, {
  id: '70',
  sceneId: 'scene-3-2',
  code: '611',
  title: 'The Spirit World',
  titles: {
    "en-US": "The Spirit World",
    "es-419": "El Mundo de los Espíritus"
  },
  description: 'A vision of those who came before.',
  descriptions: {
    "en-US": "A vision of those who came before.",
    "es-419": "Una visión de aquellos que vinieron antes."
  },
  displayImage: 'backgrounds/book-reading.jpg',
  displayImages: {
    "en-US": "backgrounds/book-reading.jpg",
    "es-419": "backgrounds/book-reading.jpg"
  },
  columnIndex: 1,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 15,
  audioFileLengths: {
    "en-US": 15,
    "es-419": 15
  },
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Accept Fate',
      labels: {
        "en-US": "Accept Fate",
        "es-419": "Aceptar el Destino"
      },
      nextNodeId: '71A',
      variableName: 'final_legacy',
      variableValue: 'martyr'
    }, {
      label: 'Demand Life',
      labels: {
        "en-US": "Demand Life",
        "es-419": "Exigir Vida"
      },
      nextNodeId: '71B',
      variableName: 'final_legacy',
      variableValue: 'king'
    }]
  }
}, {
  id: '71A',
  sceneId: 'scene-3-2',
  code: '612A',
  title: 'Martyr Rebirth',
  titles: {
    "en-US": "Martyr Rebirth",
    "es-419": "Renacimiento del Mártir"
  },
  description: 'Emerging from the visions with a noble heart.',
  descriptions: {
    "en-US": "Emerging from the visions with a noble heart.",
    "es-419": "Emergiendo de las visiones con un corazón noble."
  },
  displayImage: 'backgrounds/looping-moon.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-moon.mp4",
    "es-419": "backgrounds/looping-moon.mp4"
  },
  columnIndex: 2,
  slotIndex: 0,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 12,
  audioFileLengths: {
    "en-US": 12,
    "es-419": 12
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
}, {
  id: '71B',
  sceneId: 'scene-3-2',
  code: '612B',
  title: 'King Rebirth',
  titles: {
    "en-US": "King Rebirth",
    "es-419": "Renacimiento del Rey"
  },
  description: 'Emerging from the visions with a commanding presence.',
  descriptions: {
    "en-US": "Emerging from the visions with a commanding presence.",
    "es-419": "Emergiendo de las visiones con una presencia imponente."
  },
  displayImage: 'backgrounds/looping-moon.mp4',
  displayImages: {
    "en-US": "backgrounds/looping-moon.mp4",
    "es-419": "backgrounds/looping-moon.mp4"
  },
  columnIndex: 2,
  slotIndex: 1,
  timecode: 0,
  duration: 12,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 12,
  audioFileLengths: {
    "en-US": 12,
    "es-419": 12
  },
  routingType: 'Assign Node',
  routingConfig: {
    assignedNodeId: 'next-scene'
  }
},
// SCENE 3.3: Return with Elixir
{
  id: '40',
  sceneId: 'scene-3-3',
  code: '601B',
  title: 'The Return Home',
  titles: {
    "en-US": "The Return Home",
    "es-419": "El Regreso a Casa"
  },
  description: 'Returning to the village as a changed soul.',
  descriptions: {
    "en-US": "Returning to the village as a changed soul.",
    "es-419": "Regresando al pueblo como un alma cambiada."
  },
  displayImage: 'backgrounds/book-reading.jpg',
  displayImages: {
    "en-US": "backgrounds/book-reading.jpg",
    "es-419": "backgrounds/book-reading.jpg"
  },
  columnIndex: 0,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator-es.wav"
  },
  audioFileLength: 11,
  audioHold: 4000,
  routingType: 'Variable',
  routingConfig: {
    variableName: 'final_legacy',
    variableMappings: [{
      value: 'martyr',
      nodeId: '80'
    }, {
      value: 'king',
      nodeId: '80'
    }]
  }
}, {
  id: '80',
  sceneId: 'scene-3-3',
  code: '620',
  title: 'The Village Celebration',
  titles: {
    "en-US": "The Village Celebration",
    "es-419": "La Celebración del Pueblo"
  },
  description: 'Friends and family gather around the returning hero.',
  descriptions: {
    "en-US": "Friends and family gather around the returning hero.",
    "es-419": "Amigos y familiares se reúnen en torno al héroe que regresa."
  },
  displayImage: 'backgrounds/mystery-man.jpg',
  displayImages: {
    "en-US": "backgrounds/mystery-man.jpg",
    "es-419": "backgrounds/mystery-man.jpg"
  },
  columnIndex: 1,
  slotIndex: 0,
  timecode: 0,
  duration: 15,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 15,
  audioFileLengths: {
    "en-US": 15,
    "es-419": 15
  },
  routingType: 'Variable',
  routingConfig: {
    variableName: 'alignment',
    variableMappings: [{
      value: 'diplomatic',
      nodeId: '81'
    }, {
      value: 'aggressive',
      nodeId: '81'
    }]
  }
}, {
  id: '81',
  sceneId: 'scene-3-3',
  code: '621',
  title: 'The Eternal Flame',
  titles: {
    "en-US": "The Eternal Flame",
    "es-419": "La Llama Eterna"
  },
  description: 'How will you be remembered in the histories?',
  descriptions: {
    "en-US": "How will you be remembered in the histories?",
    "es-419": "¿Cómo serás recordado en las historias?"
  },
  displayImage: 'backgrounds/book-reading.jpg',
  displayImages: {
    "en-US": "backgrounds/book-reading.jpg",
    "es-419": "backgrounds/book-reading.jpg"
  },
  columnIndex: 2,
  slotIndex: 0,
  timecode: 0,
  duration: 20,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 20,
  audioFileLengths: {
    "en-US": 20,
    "es-419": 20
  },
  routingType: 'Buttons',
  routingConfig: {
    buttons: [{
      label: 'Legacy of Wisdom',
      labels: {
        "en-US": "Legacy of Wisdom",
        "es-419": "Legado de Sabiduría"
      },
      nextNodeId: '82'
    }, {
      label: 'Legacy of Power',
      labels: {
        "en-US": "Legacy of Power",
        "es-419": "Legado de Poder"
      },
      nextNodeId: '83'
    }, {
      label: 'Legacy of Peace',
      labels: {
        "en-US": "Legacy of Peace",
        "es-419": "Legado de Paz"
      },
      nextNodeId: '84'
    }, {
      label: 'Legacy of Love',
      labels: {
        "en-US": "Legacy of Love",
        "es-419": "Legado de Amor"
      },
      nextNodeId: '85'
    }]
  }
}, {
  id: '82',
  sceneId: 'scene-3-3',
  code: 'END_A',
  title: 'End: Wisdom',
  titles: {
    "en-US": "End: Wisdom",
    "es-419": "Fin: Sabiduría"
  },
  description: 'Your legend becomes a source of endless learning.',
  descriptions: {
    "en-US": "Your legend becomes a source of endless learning.",
    "es-419": "Tu leyenda se convierte en una fuente de aprendizaje infinito."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 3,
  slotIndex: 0,
  timecode: 0,
  duration: 30,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 30,
  audioFileLengths: {
    "en-US": 30,
    "es-419": 30
  },
  routingType: 'End',
  routingConfig: {}
}, {
  id: '83',
  sceneId: 'scene-3-3',
  code: 'END_B',
  title: 'End: Power',
  titles: {
    "en-US": "End: Power",
    "es-419": "Fin: Poder"
  },
  description: 'Your legend inspires strength in the face of darkness.',
  descriptions: {
    "en-US": "Your legend inspires strength in the face of darkness.",
    "es-419": "Tu leyenda inspira fuerza ante la oscuridad."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 3,
  slotIndex: 1,
  timecode: 0,
  duration: 30,
  status: NodeStatus.IDLE,
  audioFile: 'music/funky-loop.wav',
  audioFiles: {
    "en-US": "music/funky-loop.wav",
    "es-419": "music/funky-loop.wav"
  },
  audioFileLength: 30,
  audioFileLengths: {
    "en-US": 30,
    "es-419": 30
  },
  routingType: 'End',
  routingConfig: {}
}, {
  id: '84',
  sceneId: 'scene-3-3',
  code: 'END_C',
  title: 'End: Peace',
  titles: {
    "en-US": "End: Peace",
    "es-419": "Fin: Paz"
  },
  description: 'Your legend brings a thousand years of prosperity.',
  descriptions: {
    "en-US": "Your legend brings a thousand years of prosperity.",
    "es-419": "Tu leyenda trae mil años de prosperidad."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 3,
  slotIndex: 2,
  timecode: 0,
  duration: 30,
  status: NodeStatus.IDLE,
  audioFile: 'music/stratosphere-music.wav',
  audioFiles: {
    "en-US": "music/stratosphere-music.wav",
    "es-419": "music/stratosphere-music.wav"
  },
  audioFileLength: 30,
  audioFileLengths: {
    "en-US": 30,
    "es-419": 30
  },
  routingType: 'End',
  routingConfig: {}
}, {
  id: '85',
  sceneId: 'scene-3-3',
  code: 'END_D',
  title: 'End: Love',
  titles: {
    "en-US": "End: Love",
    "es-419": "Fin: Amor"
  },
  description: 'Your legend reminds the world of what truly matters.',
  descriptions: {
    "en-US": "Your legend reminds the world of what truly matters.",
    "es-419": "Tu leyenda le recuerda al mundo lo que realmente importa."
  },
  displayImage: 'backgrounds/puzzle.jpg',
  displayImages: {
    "en-US": "backgrounds/puzzle.jpg",
    "es-419": "backgrounds/puzzle.jpg"
  },
  columnIndex: 3,
  slotIndex: 3,
  timecode: 0,
  duration: 30,
  status: NodeStatus.IDLE,
  audioFile: 'vocals/dwc-narrator.wav',
  audioFiles: {
    "en-US": "vocals/dwc-narrator.wav",
    "es-419": "vocals/dwc-narrator-es.wav"
  },
  audioFileLength: 30,
  audioFileLengths: {
    "en-US": 30,
    "es-419": 30
  },
  routingType: 'End',
  routingConfig: {}
}];
export interface CharacterCueMeta {
  type: string;
  id: string;
  position: 'left' | 'center' | 'right';
  mirror?: string;
  image: string;
}
const parseVTT = (vttStr: string) => {
  const lines = vttStr.split(/\r?\n/);
  const cues: {
    startTime: number;
    endTime: number;
    text: string;
    meta?: CharacterCueMeta;
  }[] = [];
  let currentCue: {
    startTime: number;
    endTime: number;
    text: string;
    meta?: CharacterCueMeta;
  } | null = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (line === 'WEBVTT' || line === '' || line.startsWith('NOTE')) continue;
    const timeMatch = line.match(/(?:(\d{2,}):)?(\d{2}):(\d{2})\.(\d{3})\s+-->\s+(?:(\d{2,}):)?(\d{2}):(\d{2})\.(\d{3})/);
    if (timeMatch) {
      const startH = parseInt(timeMatch[1] || '0', 10);
      const startM = parseInt(timeMatch[2], 10);
      const startS = parseInt(timeMatch[3], 10);
      const startMs = parseInt(timeMatch[4], 10);
      const startTime = startH * 3600 + startM * 60 + startS + startMs / 1000;
      const endH = parseInt(timeMatch[5] || '0', 10);
      const endM = parseInt(timeMatch[6], 10);
      const endS = parseInt(timeMatch[7], 10);
      const endMs = parseInt(timeMatch[8], 10);
      const endTime = endH * 3600 + endM * 60 + endS + endMs / 1000;
      currentCue = {
        startTime,
        endTime,
        text: ''
      };
      cues.push(currentCue);
    } else if (currentCue) {
      if (timeMatch === null && !line.includes('-->') && !/^\d+$/.test(line)) {
        if (currentCue.text) currentCue.text += '\n';
        currentCue.text += line;
      }
    }
  }
  cues.forEach(cue => {
    const match = cue.text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const json = JSON.parse(match[0]);
        if (json.type === 'CharacterCue') {
          cue.meta = json;
          cue.text = cue.text.replace(match[0], '').trim();
        }
      } catch (e) {
        // ignore JSON parse errors
      }
    }
  });
  return cues;
};
function MobilePreview({
  isPlaying,
  activeNodeId,
  nodeProgress,
  nodes,
  columns,
  worldStructure,
  currentActId,
  currentSceneId,
  resolvedPaths,
  runtimeVariables,
  previewLanguage,
  projectButtonStyling,
  projectIcon,
  interfaceColors,
  projectTypography,
  projectBarcodes,
  ccEnabled,
  charactersEnabled,
  characters,
  surveyUrl,
  enableVideoFeedback,
  isDarkMode,
  onNodeComplete,
  onButtonHover,
  onVariableUpdate
}: {
  isPlaying: boolean;
  activeNodeId: string | null;
  nodeProgress: number;
  nodes: Node[];
  columns: any[];
  worldStructure: Act[];
  currentActId: string;
  currentSceneId: string;
  resolvedPaths: Record<string, string>;
  runtimeVariables: Record<string, string>;
  previewLanguage: string;
  projectButtonStyling: Partial<NodeButton>;
  projectIcon?: string;
  interfaceColors?: InterfaceColors;
  projectTypography: any;
  projectBarcodes: Barcode[];
  ccEnabled?: boolean;
  charactersEnabled?: boolean;
  characters?: Character[];
  surveyUrl?: string;
  enableVideoFeedback?: boolean;
  isDarkMode: boolean;
  onNodeComplete: (sourceNodeId: string, nextNodeId: string) => void;
  onButtonHover: (nextNodeId: string | null) => void;
  onVariableUpdate: (name: string, value: string) => void;
}) {
  const {
    t
  } = useTranslation();
  const [timeLeft, setTimeLeft] = useState(0);
  const [flashActive, setFlashActive] = useState(false);
  const [selectedFeedbackSubView, setSelectedFeedbackSubView] = useState<'menu' | 'survey' | 'video'>('menu');

  useEffect(() => {
    if (activeNodeId) {
      setSelectedFeedbackSubView('menu');
    }
  }, [activeNodeId, isPlaying]);

  const hasBothFeedback = !!(surveyUrl && enableVideoFeedback);
  const currentFeedbackView = hasBothFeedback ? selectedFeedbackSubView : (surveyUrl ? 'survey' : 'video');
  const lastActiveNodeIdRef = useRef<string | null>(null);
  const completionTriggeredRef = useRef<Record<string, boolean>>({});
  useEffect(() => {
    if (!isPlaying) {
      completionTriggeredRef.current = {};
    } else if (activeNodeId) {
      completionTriggeredRef.current[activeNodeId] = false;
    }
  }, [isPlaying, activeNodeId]);
  useEffect(() => {
    if (activeNodeId !== lastActiveNodeIdRef.current) {
      const prevNodeId = lastActiveNodeIdRef.current;
      if (prevNodeId) {
        const prevNode = nodes.find(n => n.id === prevNodeId);
        if (prevNode?.routingType === 'Photo') {
          setFlashActive(true);
          const t = setTimeout(() => {
            setFlashActive(false);
          }, 450);
          return () => clearTimeout(t);
        }
      }
      lastActiveNodeIdRef.current = activeNodeId;
    }
  }, [activeNodeId, nodes]);
  const currentNode = React.useMemo(() => {
    return nodes.find(n => n.id === activeNodeId) || null;
  }, [activeNodeId, nodes]);
  const currentAct = worldStructure.find(a => a.id === currentActId);
  const currentScene = currentAct?.scenes.find(s => s.id === currentSceneId);
  const displayImage = previewLanguage && currentNode?.displayImages?.[previewLanguage] || currentNode?.displayImage || previewLanguage && currentScene?.displayImages?.[previewLanguage] || currentScene?.displayImage || previewLanguage && currentAct?.displayImages?.[previewLanguage] || currentAct?.displayImage;
  const [cues, setCues] = useState<{
    startTime: number;
    endTime: number;
    text: string;
    meta?: CharacterCueMeta;
  }[]>([]);
  const [currentCaption, setCurrentCaption] = useState<string>('');
  const [currentCaptionMeta, setCurrentCaptionMeta] = useState<CharacterCueMeta | null>(null);
  useEffect(() => {
    if (!currentNode) {
      setCues([]);
      return;
    }
    const ccFile = previewLanguage && currentNode.audioVttFiles?.[previewLanguage] || currentNode.audioVttFile;
    if (ccEnabled && ccFile && ccFile !== 'None') {
      const url = getMediaUrl(ccFile, 'vocals');
      fetch(url).then(res => res.text()).then(text => {
        if (text) {
          setCues(parseVTT(text));
        } else {
          setCues([]);
        }
      }).catch(err => {
        console.error("Error loading VTT:", err);
        setCues([]);
      });
    } else {
      setCues([]);
    }
  }, [currentNode, previewLanguage, ccEnabled]);

  // Countdown logic for the UI
  useEffect(() => {
    if (!currentNode || !isPlaying) {
      setTimeLeft(0);
      setCurrentCaption('');
      setCurrentCaptionMeta(null);
      return;
    }
    const total = (currentNode.audioFileLength || 0) + (currentNode.audioHold || 0) / 1000;
    const remaining = Math.max(0, Math.ceil(total * (1 - nodeProgress)));
    setTimeLeft(remaining);
    const currentTime = total * nodeProgress;
    let foundCaption = '';
    let foundMeta = null;
    for (let i = 0; i < cues.length; i++) {
      if (currentTime >= cues[i].startTime && currentTime < cues[i].endTime) {
        foundCaption = cues[i].text;
        foundMeta = cues[i].meta || null;
        break;
      }
    }
    setCurrentCaption(foundCaption);
    setCurrentCaptionMeta(foundMeta);

    // Auto-choice logic if time runs out
    if (remaining === 0) {
      if (!completionTriggeredRef.current[currentNode.id]) {
        completionTriggeredRef.current[currentNode.id] = true;
        if (currentNode.routingType === 'Buttons' && currentNode.routingConfig.buttons?.length) {
          if (!resolvedPaths[currentNode.id] && !currentNode.routingConfig.waitForUserInput) {
            const btns = currentNode.routingConfig.buttons.filter(b => b.nextNodeId);
            if (btns.length > 0) {
              const randomBtn = btns[Math.floor(Math.random() * btns.length)];
              onNodeComplete(currentNode.id, randomBtn.nextNodeId!);
            }
          }
        } else if (currentNode.routingType === 'Geofence') {
          if (!resolvedPaths[currentNode.id]) {
            const opts = [currentNode.routingConfig.geofenceInsideNodeId, currentNode.routingConfig.geofenceOutsideNodeId].filter(id => id);
            if (opts.length > 0) {
              const randomFallback = opts[Math.floor(Math.random() * opts.length)];
              onNodeComplete(currentNode.id, randomFallback as string);
            }
          }
        } else if (currentNode.routingType === 'iBeacon') {
          if (!resolvedPaths[currentNode.id]) {
            const opts = [currentNode.routingConfig.iBeaconImmediateNodeId, currentNode.routingConfig.iBeaconNearNodeId, currentNode.routingConfig.iBeaconFarNodeId, currentNode.routingConfig.iBeaconUnknownNodeId].filter(id => id);
            if (opts.length > 0) {
              const randomFallback = opts[Math.floor(Math.random() * opts.length)];
              onNodeComplete(currentNode.id, randomFallback as string);
            }
          }
        } else if (currentNode.routingType === 'Barcode') {
          if (!resolvedPaths[currentNode.id]) {
            const fallback = currentNode.routingConfig.unknownBarcodeNodeId;
            if (fallback) {
              onNodeComplete(currentNode.id, fallback);
            }
          }
        } else if (currentNode.routingType === 'Photo') {
          if (!resolvedPaths[currentNode.id]) {
            const fallback = currentNode.routingConfig.photoNextNodeId;
            if (fallback) {
              setFlashActive(true);
              setTimeout(() => {
                onNodeComplete(currentNode.id, fallback);
              }, 80);
            }
          }
        }
      }
    }
  }, [nodeProgress, currentNode, isPlaying, onNodeComplete, resolvedPaths]);
  const isAudioPlaying = currentNode && currentNode.audioFile !== 'None';
  const handleButtonClick = (btn: any) => {
    if (!btn.nextNodeId) return;

    // Play SFX if configured
    if (btn.sfx && btn.sfx !== 'None') {
      toneManager.playSFX(getMediaUrl(btn.sfx, 'sfx'));
    }

    // Assign variables if configured
    if (btn.variableName && btn.variableValue) {
      onVariableUpdate(btn.variableName, btn.variableValue);
    }
    onNodeComplete(currentNode!.id, btn.nextNodeId);
  };
  return <div className={`flex flex-col h-full transition-colors ${isDarkMode ? 'bg-surface' : 'bg-[#E5E5E7]'}`} style={{
    fontFamily: projectTypography?.default?.family ? `"${projectTypography.default.family}"` : 'Inter',
    fontWeight: projectTypography?.default?.weight || '400'
  }}>
      {/* Mobile Frame Container */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full aspect-[9/19] max-h-full bg-black rounded-[2.5rem] border-[6px] border-[#1A1A1A] relative overflow-hidden shadow-2xl flex flex-col">
          {/* Inner Screen */}
          <div className="flex-1 relative flex flex-col" style={{
          backgroundColor: interfaceColors?.background || '#000000'
        }}>
            {/* Status Bar Fake */}
            <div className="h-6 w-full flex justify-between px-6 pt-2 z-20">
              <div className="text-[10px] opacity-70 font-bold" style={{
              color: interfaceColors?.text || '#A1A1AA'
            }}>9:41</div>
              <div className="flex gap-1 items-center">
                <div className="size-1.5 rounded-full" style={{
                backgroundColor: interfaceColors?.text || '#A1A1AA',
                opacity: 0.5
              }} />
                <div className="size-1.5 rounded-full" style={{
                backgroundColor: interfaceColors?.text || '#A1A1AA',
                opacity: 0.5
              }} />
                <div className="w-3 h-1.5 rounded-sm" style={{
                backgroundColor: interfaceColors?.text || '#A1A1AA',
                opacity: 0.8
              }} />
              </div>
            </div>

            {/* Countdown Bar */}
            {(currentNode?.routingType === 'Buttons' || currentNode?.routingType === 'Geofence' || currentNode?.routingType === 'iBeacon' || currentNode?.routingType === 'Barcode') && <div className="absolute top-8 start-0 end-0 z-20 px-6">
                <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                  <motion.div initial={{
                width: "100%"
              }} animate={{
                width: `${(1 - nodeProgress) * 100}%`
              }} className="h-full" style={{
                backgroundColor: interfaceColors?.highlights || '#8039FA'
              }} />
                </div>
                {timeLeft > 0 && <div className="mt-1 text-center font-mono text-[10px] uppercase tracking-widest" style={{
              color: interfaceColors?.highlights || '#8039FA',
              opacity: 0.8
            }}>
                    {timeLeft}{t("ui.s_remaining")} </div>}
              </div>}

            {/* Main Visual Area */}
            {(!currentNode && (surveyUrl || enableVideoFeedback)) ? (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black overflow-hidden animate-in fade-in duration-500">
                {currentFeedbackView === 'survey' ? (
                  <div className="w-full h-full flex flex-col relative bg-white">
                    <iframe 
                      src={surveyUrl} 
                      className="flex-1 w-full border-none bg-white" 
                      title="Post Experience Survey" 
                    />
                  </div>
                ) : currentFeedbackView === 'video' ? (
                  <div className="w-full h-full flex flex-col items-center justify-center relative bg-black">
                    <div className="p-6 text-center text-white space-y-4">
                      <Video className="w-12 h-12 text-zinc-400 mx-auto" />
                      <p className="text-sm font-medium">{t("ui.please_share_thoughts_video")}</p>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full flex flex-col relative">
                    {/* Fake Webview / Content Overlay */}
                    <div className="flex-1 flex flex-col p-8 items-center justify-center text-center space-y-8 bg-zinc-900 border-x-4 border-b-4 border-zinc-800 rounded-b-3xl -mx-1 shadow-2xl">
                      <h4 className="text-white text-xl font-medium">{t("ui.please_share_thoughts")}</h4>
                      <div className="w-full space-y-4">
                        <button onClick={() => setSelectedFeedbackSubView('survey')} className="w-full bg-[#E5E5E5] text-black hover:bg-white border-none py-3.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 text-sm shadow-md">
                          <FileText className="w-4 h-4" />
                          {t("ui.survey_btn")}
                        </button>
                        <div className="flex items-center gap-4 py-2">
                          <div className="flex-1 h-px bg-zinc-700" />
                          <span className="text-zinc-500 text-xs font-bold uppercase tracking-widest">{t("ui.or")}</span>
                          <div className="flex-1 h-px bg-zinc-700" />
                        </div>
                        <button onClick={() => setSelectedFeedbackSubView('video')} className="w-full bg-zinc-800 text-white hover:bg-zinc-700 border-none py-3.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all active:scale-95 text-sm shadow-md">
                          <Camera className="w-4 h-4" />
                          {t("ui.video_testimonial_btn")}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
            <div className="flex-1 flex items-center justify-center relative">
              {displayImage ? <>
                  {displayImage.toLowerCase().endsWith('.mp4') || displayImage.toLowerCase().endsWith('.webm') ? <video src={getMediaUrl(displayImage, 'backgrounds')} autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-60" /> : <img src={getMediaUrl(displayImage, 'backgrounds')} className="absolute inset-0 w-full h-full object-cover opacity-60" alt="Scene Background" referrerPolicy="no-referrer" />}
                </> : currentNode?.displayRecentNodePhotoId ? <div className="absolute inset-0 z-0 flex items-center justify-center p-8 bg-black">
                  <div className="w-full aspect-[3/4] border-8 border-white bg-gray-800 rotate-2 shadow-2xl flex flex-col items-center justify-center">
                    <span className="text-white/50 font-bold uppercase tracking-widest text-[10px]">{t("ui.previously_captured_")}</span>
                  </div>
                </div> : <div className="absolute inset-0 z-0" style={{
              background: `linear-gradient(to bottom, transparent, ${interfaceColors?.background || '#000000'})`
            }} />}
              
              {/* Photo Overlay */}
              {currentNode?.photoOverlay && (
                <div className="absolute inset-0 z-[5] pointer-events-none flex items-center justify-center overflow-hidden">
                  <img 
                    src={getMediaUrl(currentNode.photoOverlay, 'overlays')} 
                    className="w-full h-auto" 
                    alt="Photo Overlay" 
                  />
                </div>
              )}
              
              {/* Character Images */}
              {currentCaptionMeta && charactersEnabled && (() => {
              const cm = currentCaptionMeta;
              const charConf = characters?.find(c => c.id === cm.id);
              if (charConf) {
                let imgUrl = (charConf.directory.endsWith('/') ? charConf.directory : charConf.directory + '/') + cm.image;
                if (imgUrl.startsWith('/public/')) {
                  imgUrl = imgUrl.replace('/public/', '/');
                }
                let positionClasses = '';
                switch (cm.position) {
                  case 'left':
                    positionClasses = 'bottom-0 start-0 w-[40%] h-[40%] object-start-bottom';
                    break;
                  case 'right':
                    positionClasses = 'bottom-0 end-0 w-[40%] h-[40%] object-end-bottom';
                    break;
                  case 'center':
                    positionClasses = 'bottom-0 start-0 w-full h-[40%] object-bottom';
                    break;
                  default:
                    positionClasses = 'bottom-0 start-0 w-[40%] h-[40%] object-start-bottom';
                    break;
                }
                return <div className={`absolute z-10 pointer-events-none ${cm.position === 'center' ? 'w-full' : 'w-[40%]'} bottom-0 h-[40%] ${cm.position === 'left' ? 'start-0' : cm.position === 'right' ? 'end-0' : 'start-0'}`}>
                        <img src={imgUrl} className={`w-full h-full object-contain ${cm.position === 'left' ? 'object-start-bottom' : cm.position === 'right' ? 'object-end-bottom' : 'object-bottom'} ${cm.mirror === 'true' ? 'scale-x-[-1]' : ''}`} alt={charConf.name} />
                      </div>;
              }
              return null;
            })()}

              {/* CC Text */}
              {currentCaption && <div className={`absolute z-20 w-full px-4 text-center ${currentCaptionMeta && charactersEnabled ? 'top-[45%]' : 'bottom-24'}`}>
                  <p className="inline-block px-3 py-1.5 rounded bg-black/60 backdrop-blur-sm text-white font-bold leading-snug drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] max-w-full text-balance" style={{
                fontSize: '15px'
              }}>
                    {currentCaption.split('\n').map((line, i) => <span key={i}>
                        {line}
                        {i < currentCaption.split('\n').length - 1 && <br />}
                      </span>)}
                  </p>
                </div>}

              {/* Photo Routing Viewfinder & Countdown Overlay */}
              {currentNode?.routingType === 'Photo' && <div className="absolute inset-0 z-20 flex flex-col justify-between p-6 overflow-hidden bg-black/40 backdrop-blur-[1px]">
                  {/* Viewfinder Corner Frames */}
                  <div className="absolute top-4 start-4 w-6 h-6 border-t-2 border-s-2 border-white/60 rounded-ss-sm pointer-events-none" />
                  <div className="absolute top-4 end-4 w-6 h-6 border-t-2 border-e-2 border-white/60 rounded-se-sm pointer-events-none" />
                  <div className="absolute bottom-4 start-4 w-6 h-6 border-b-2 border-s-2 border-white/60 rounded-es-sm pointer-events-none" />
                  <div className="absolute bottom-4 end-4 w-6 h-6 border-b-2 border-e-2 border-white/60 rounded-ee-sm pointer-events-none" />

                  {/* Grid Lines */}
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none z-10">
                    <div className="border-e border-b border-white/10" />
                    <div className="border-e border-b border-white/10" />
                    <div className="border-b border-white/10" />
                    <div className="border-e border-b border-white/10" />
                    <div className="border-e border-b border-white/10" />
                    <div className="border-b border-white/10" />
                    <div className="border-e border-white/10" />
                    <div className="border-e border-white/10" />
                    <div />
                  </div>

                  {/* Top Status HUD */}
                  <div className="z-30 flex justify-between items-center w-full">
                    <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest text-[#FF4949] font-bold">
                      <span className="size-2 rounded-full bg-[#FF4949] animate-pulse" /> {t("ui.rec")} </span>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-white/70 bg-black/30 px-2 py-0.5 rounded-full font-medium">
                      {(currentNode.routingConfig.photoUiPreview || 'Both Cameras').replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                  </div>

                  {/* Middle Circular Countdown */}
                  <div className="z-30 flex flex-col items-center justify-center">
                    <div className="w-20 h-20 border-4 border-white/40 rounded-full flex items-center justify-center backdrop-blur-md shadow-lg bg-black/20">
                      <span className="text-white font-mono text-3xl font-semibold tracking-tighter">{Math.max(1, timeLeft)}</span>
                    </div>
                  </div>

                  {/* Bottom Camera Indicators */}
                  <div className="z-30 flex justify-between items-center w-full">
                    <span className="font-mono text-[9px] uppercase tracking-widest text-white/50 bg-black/20 px-1.5 py-0.5 rounded"> {t("ui.capture")} {currentNode.routingConfig.photoCapture || 'Back Camera'}
                    </span>
                    <div className="flex gap-2 font-mono text-[9px] text-white/50">
                      <span>{t("ui.iso_100")}</span>
                      <span>{t("ui.f28")}</span>
                    </div>
                  </div>
                </div>}

              {/* Waveform Animation */}
              {isAudioPlaying && <div className="absolute bottom-12 flex items-end gap-1 h-12 z-10">
                  {[...Array(12)].map((_, i) => <motion.div key={i} animate={{
                height: [10, Math.random() * 40 + 10, 10],
                opacity: [0.3, 1, 0.3]
              }} transition={{
                duration: 0.5 + Math.random() * 0.5,
                repeat: Infinity,
                ease: "easeInOut"
              }} className="w-1 rounded-t-full" style={{
                backgroundColor: interfaceColors?.highlights || '#8039FA'
              }} />)}
                </div>}
            </div>
            )}

            {/* Buttons UI */}
            {currentNode?.routingType === 'Buttons' && <div className="p-4 backdrop-blur-md pt-8 space-y-2 z-10" style={{
            backgroundColor: `${interfaceColors?.background || '#000000'}CC`
          }}>
                {currentNode.routingConfig.buttons?.map((btn, i) => {
              const isSelected = !!resolvedPaths[currentNode.id] && resolvedPaths[currentNode.id] === btn.nextNodeId;
              return <button key={i} onClick={() => handleButtonClick(btn)} onMouseEnter={() => onButtonHover(btn.nextNodeId || null)} onMouseLeave={() => onButtonHover(null)} className={`w-full transition-all border ${isSelected ? 'scale-[1.02]' : 'hover:scale-[1.01]'}`} style={{
                backgroundColor: btn.bgHex || projectButtonStyling?.bgHex || 'rgba(255,255,255,0.1)',
                color: btn.labelHex || projectButtonStyling?.labelHex || '#FFFFFF',
                borderColor: isSelected ? interfaceColors?.highlights || '#8039FA' : btn.borderHex || projectButtonStyling?.borderHex || 'transparent',
                borderWidth: btn.borderWidth !== undefined ? `${btn.borderWidth}px` : projectButtonStyling?.borderWidth !== undefined ? `${projectButtonStyling.borderWidth}px` : '1px',
                borderStyle: btn.borderStyle || projectButtonStyling?.borderStyle || 'solid',
                borderRadius: btn.borderRadius !== undefined ? `${btn.borderRadius}px` : projectButtonStyling?.borderRadius !== undefined ? `${projectButtonStyling.borderRadius}px` : '12px',
                padding: btn.padding || projectButtonStyling?.padding || '16px 24px',
                boxShadow: btn.boxShadow || projectButtonStyling?.boxShadow || (isSelected ? `0 0 0 2px ${interfaceColors?.highlights || '#8039FA'}` : '0 10px 15px -3px rgba(0,0,0,0.1)'),
                textAlign: btn.textAlign as 'center' | 'left' | 'right' || projectButtonStyling?.textAlign as 'center' | 'left' | 'right' || 'center',
                fontSize: btn.fontSize || projectButtonStyling?.fontSize || '14px',
                fontFamily: projectTypography?.buttons?.family ? `"${projectTypography.buttons.family}"` : 'Inter',
                fontWeight: projectTypography?.buttons?.weight || '600',
                textDecoration: btn.textDecoration || projectButtonStyling?.textDecoration || 'none'
              }}>
                      {previewLanguage && btn.labels?.[previewLanguage] || btn.label || 'Unnamed Action'}
                    </button>;
            })}
              </div>}



            {/* Home Indicator */}
            <div className="h-10 w-full flex justify-center items-end pb-2">
              <div className="w-24 h-1 rounded-full bg-white/20" />
            </div>

            {/* Simulated Shutter Camera Flash Overlay */}
            <AnimatePresence>
              {flashActive && <motion.div initial={{
              opacity: 1
            }} animate={{
              opacity: 0
            }} exit={{
              opacity: 0
            }} transition={{
              duration: 0.45,
              ease: "easeOut"
            }} className="absolute inset-0 bg-white z-[9999] pointer-events-none" />}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* State Metadata Info Below */}
      <div className={`p-4 border-t space-y-3 transition-colors ${isDarkMode ? 'bg-[#161619] border-[#2A2A2F]' : 'bg-white border-gray-100'}`}>
        <div className="flex items-center justify-between">
          <div>
            <div className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#555]' : 'text-gray-300'}`}>{t("ui.active_node")}</div>
            <div className={`text-[12px] font-bold mt-0.5 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              {currentNode ? `${currentNode.code}: ${currentNode.title}` : 'None'}
            </div>
          </div>
          <div className="text-end">
            <div className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#555]' : 'text-gray-300'}`}>{t("ui.next_exec")}</div>
            <div className="text-[12px] font-mono font-bold text-primary mt-0.5">
              {timeLeft}s
            </div>
          </div>
        </div>
        
        <div>
          <div className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#555]' : 'text-gray-300'}`}>{t("ui.audio_playing")}</div>
          <div className={`flex items-center gap-2 mt-1 px-3 py-2 rounded border ${isDarkMode ? 'bg-black border-[#1A1A1A]' : 'bg-gray-50 border-gray-100'}`}>
            <Music className={`size-3 ${isAudioPlaying ? 'text-primary animate-pulse' : isDarkMode ? 'text-[#222]' : 'text-gray-200'}`} />
            <div className={`text-[10px] font-mono ${isAudioPlaying ? isDarkMode ? 'text-[#AAA]' : 'text-gray-600' : isDarkMode ? 'text-[#333]' : 'text-gray-300'}`}>
              {currentNode?.audioFile !== 'None' ? currentNode?.audioFile : 'Silence'}
            </div>
          </div>
        </div>

        {/* Simulation Controls */}
        {(currentNode?.routingType === 'Geofence' || currentNode?.routingType === 'iBeacon' || currentNode?.routingType === 'Barcode') && <div>
            <div className={`text-[9px] font-black uppercase tracking-widest mb-2 ${isDarkMode ? 'text-primary' : 'text-primary'}`}>
              {currentNode.routingType === 'Geofence' ? 'Simulate Geofence Location' : currentNode.routingType === 'Barcode' ? 'Simulate Barcode Scan' : 'Simulate iBeacon Proximity'}
            </div>
            <div className={`grid ${currentNode.routingType === 'Geofence' ? 'grid-cols-2' : 'grid-cols-2 gap-y-2'} gap-2`}>
              {(currentNode.routingType === 'Geofence' ? [{
            label: "Enter (Inside)",
            nextNodeId: currentNode.routingConfig.geofenceInsideNodeId
          }, {
            label: "Exit (Outside)",
            nextNodeId: currentNode.routingConfig.geofenceOutsideNodeId
          }] : currentNode.routingType === 'Barcode' ? [...(currentNode.routingConfig.barcodeRoutes || []).map(r => ({
            label: r.barcodeId ? projectBarcodes.find(b => b.id === r.barcodeId)?.name || 'Barcode' : 'Barcode',
            nextNodeId: r.nextNodeId,
            variableName: r.variableName,
            variableValue: r.variableValue
          })), {
            label: "Unknown (Fallback)",
            nextNodeId: currentNode.routingConfig.unknownBarcodeNodeId
          }] : [{
            label: "Immediate",
            nextNodeId: currentNode.routingConfig.iBeaconImmediateNodeId
          }, {
            label: "Near",
            nextNodeId: currentNode.routingConfig.iBeaconNearNodeId
          }, {
            label: "Far",
            nextNodeId: currentNode.routingConfig.iBeaconFarNodeId
          }, {
            label: "Out of Range",
            nextNodeId: currentNode.routingConfig.iBeaconUnknownNodeId
          }]).map((option, i) => {
            if (!option.nextNodeId) return null;
            const isSelected = !!resolvedPaths[currentNode.id] && resolvedPaths[currentNode.id] === option.nextNodeId;
            return <button key={i} onClick={() => handleButtonClick(option)} onMouseEnter={() => onButtonHover(option.nextNodeId || null)} onMouseLeave={() => onButtonHover(null)} className={`transition-all border px-2 py-2 rounded text-[10px] uppercase font-bold tracking-wider hover:scale-[1.01] ${isSelected ? isDarkMode ? 'bg-primary text-black border-primary' : 'bg-primary text-white border-primary' : isDarkMode ? 'bg-transparent text-[#AAA] border-[#333] hover:text-white hover:border-[#666]' : 'bg-transparent text-gray-600 border-gray-200 hover:border-gray-400 hover:text-gray-900'}`}>
                    {option.label}
                  </button>;
          })}
            </div>
          </div>}
      </div>
    </div>;
}
const SUPPORTED_LANGUAGES = [{
  name: "English (USA)",
  code: "en-US",
  flag: "🇺🇸"
}, {
  name: "English (International)",
  code: "en-GB",
  flag: "🇬🇧"
}, {
  name: "English (Australia)",
  code: "en-AU",
  flag: "🇦🇺"
}, {
  name: "Spanish (Spain)",
  code: "es-ES",
  flag: "🇪🇸"
}, {
  name: "Spanish (Latin America)",
  code: "es-419",
  flag: "🌎"
}, {
  name: "French (France)",
  code: "fr-FR",
  flag: "🇫🇷"
}, {
  name: "French (Canada)",
  code: "fr-CA",
  flag: "🇨🇦"
}, {
  name: "German (Germany)",
  code: "de-DE",
  flag: "🇩🇪"
}, {
  name: "German (Austria)",
  code: "de-AT",
  flag: "🇦🇹"
}, {
  name: "German (Switzerland)",
  code: "de-CH",
  flag: "🇨🇭"
}, {
  name: "Italian (Italy)",
  code: "it-IT",
  flag: "🇮🇹"
}, {
  name: "Portuguese (Brazil)",
  code: "pt-BR",
  flag: "🇧🇷"
}, {
  name: "Portuguese (Portugal)",
  code: "pt-PT",
  flag: "🇵🇹"
}, {
  name: "Japanese",
  code: "ja-JP",
  flag: "🇯🇵"
}, {
  name: "Chinese (Simplified)",
  code: "zh-CN",
  flag: "🇨🇳"
}, {
  name: "Chinese (Traditional)",
  code: "zh-TW",
  flag: "🇹🇼"
}, {
  name: "Korean",
  code: "ko-KR",
  flag: "🇰🇷"
}, {
  name: "Russian",
  code: "ru-RU",
  flag: "🇷🇺"
}, {
  name: "Dutch (Netherlands)",
  code: "nl-NL",
  flag: "🇳🇱"
}, {
  name: "Dutch (Belgium)",
  code: "nl-BE",
  flag: "🇧🇪"
}, {
  name: "Polish (Poland)",
  code: "ps-PL",
  flag: "🇵🇱"
}, {
  name: "Turkish (Turkey)",
  code: "tr-TR",
  flag: "🇹🇷"
}, {
  name: "Arabic (Egypt)",
  code: "ar-EG",
  flag: "🇪🇬"
}, {
  name: "Arabic (Saudi Arabia)",
  code: "ar-SA",
  flag: "🇸🇦"
}, {
  name: "Hindi (India)",
  code: "hi-IN",
  flag: "🇮🇳"
}, {
  name: "Bengali (India)",
  code: "bn-IN",
  flag: "🇮🇳"
}, {
  name: "Vietnamese (Vietnam)",
  code: "vi-VN",
  flag: "🇻🇳"
}, {
  name: "Thai (Thailand)",
  code: "th-TH",
  flag: "🇹🇭"
}, {
  name: "Swedish (Sweden)",
  code: "sv-SE",
  flag: "🇸🇪"
}, {
  name: "Danish (Denmark)",
  code: "da-DK",
  flag: "🇩🇰"
}, {
  name: "Finnish (Finland)",
  code: "fi-FI",
  flag: "🇫🇮"
}, {
  name: "Norwegian (Norway)",
  code: "no-NO",
  flag: "🇳🇴"
}, {
  name: "Greek (Greece)",
  code: "el-GR",
  flag: "🇬🇷"
}, {
  name: "Czech (Czechia)",
  code: "cs-CZ",
  flag: "🇨🇿"
}, {
  name: "Hebrew (Israel)",
  code: "he-IL",
  flag: "🇮🇱"
}, {
  name: "Indonesian (Indonesia)",
  code: "id-ID",
  flag: "🇮🇩"
}, {
  name: "Malay (Malaysia)",
  code: "ms-MY",
  flag: "🇲🇾"
}].sort((a, b) => a.name.localeCompare(b.name));
let introAudioPlayedGlobal = false;
export default function App() {
  const generateVersion = () => {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    return `${yy}.${mm}.${dd}.${hh}.${min}`;
  };
  const [failedAudioFiles, setFailedAudioFiles] = useState<string[]>([]);
  const handleAudioLoadError = React.useCallback((filename: string) => {
    setFailedAudioFiles(prev => {
      if (prev.includes(filename)) return prev;
      return [...prev, filename];
    });
  }, []);
  const handleAudioLoadSuccess = React.useCallback((filename: string) => {
    setFailedAudioFiles(prev => {
      if (!prev.includes(filename)) return prev;
      return prev.filter(f => f !== filename);
    });
  }, []);
  const [nodes, setNodes] = useState<Node[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).nodes || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [worldStructure, setWorldStructure] = useState<Act[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          const acts = JSON.parse(saved).acts || [];
          if (acts.length > 0 && acts[0].id !== 'prelude') {
            return [{
              id: 'prelude',
              name: 'Prelude',
              scenes: [{
                id: 'scene-prelude-1',
                name: 'Waiting Sequence'
              }]
            }, ...acts];
          }
          return acts;
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [showStartModal, setShowStartModal] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedProject = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      return isActive !== 'true' || !savedProject;
    }
    return true;
  });
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('weave_user_session');
        return stored ? JSON.parse(stored) : null;
      } catch (e) {
        return null;
      }
    }
    return null;
  });
  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('weave_user_session');
    } catch (e) {}
  };
  const [isAdminLoading, setIsAdminLoading] = useState(false);

  const handleAdminLogin = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isAdminLoading || !currentUser?.apiKey) {
      if (!currentUser?.apiKey) {
         window.open("https://admin.cleveradventure.com", '_blank');
      }
      return;
    }
    setIsAdminLoading(true);
    
    try {
      const isLocalDev = typeof window !== 'undefined' && 
        (window.location.hostname === 'localhost' || 
         window.location.hostname.endsWith('.run.app') || 
         window.location.hostname.includes('127.0.0.1'));
      const apiBase = isLocalDev ? "" : "https://admin.cleveradventure.com";

      const response = await fetch(`${apiBase}/api/desktop/generate-login-link`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${currentUser?.apiKey || ''}`
        }
      });

      if (!response.ok) {
        throw new Error(`Failed to generate login link: ${response.status}`);
      }
      
      const data = await response.json();
      if (data.url) {
        window.open(data.url, '_blank');
      } else {
        throw new Error("Missing url in response");
      }
    } catch (err) {
      console.error("Error launching admin:", err);
      window.open("https://admin.cleveradventure.com", '_blank');
    } finally {
      setIsAdminLoading(false);
    }
  };
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const leaveTimeout = useRef<NodeJS.Timeout | null>(null);
  const [avatarLoadError, setAvatarLoadError] = useState(false);

  useEffect(() => {
    setAvatarLoadError(false);
  }, [currentUser?.email]);

  const {
    t,
    lang,
    setLanguage
  } = useTranslation();
  
  useEffect(() => {
    const rtlLangs = ['ar']; // Add others like 'he', 'fa', 'ur' if needed in the future
    if (rtlLangs.includes(lang)) {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
  }, [lang]);
  const [showUnsavedConfirm, setShowUnsavedConfirm] = useState(false);
  const [unsavedConfirmAction, setUnsavedConfirmAction] = useState<'WELCOME' | 'OPEN' | null>(null);
  const [hoveredOptionMsg, setHoveredOptionMsg] = useState<string | null>(null);
  const [showExperiencePrompt, setShowExperiencePrompt] = useState(false);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>('1');
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>(['1']);
  const [selectionHistory, setSelectionHistory] = useState<{
    nodeId: string;
    sceneId: string;
    actId: string;
  }[]>([{
    nodeId: '1',
    sceneId: 'scene-1-1',
    actId: 'act-1'
  }]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const selectionHistoryRef = useRef(selectionHistory);
  const historyIndexRef = useRef(historyIndex);
  useEffect(() => {
    selectionHistoryRef.current = selectionHistory;
  }, [selectionHistory]);
  useEffect(() => {
    historyIndexRef.current = historyIndex;
  }, [historyIndex]);
  const [activeNodeTab, setActiveNodeTab] = useState<'Audio' | 'Display' | 'Routing'>('Audio');
  const [isNodeDescriptionOpen, setIsNodeDescriptionOpen] = useState(false);
  const [selectionBox, setSelectionBox] = useState<{
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
    initialSelectedIds: string[];
  } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeNodeId, setActiveNodeId] = useState<string | null>(null);
  const activeNodeIdRef = useRef<string | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const isWaitingOnInputRef = useRef(false);
  const runNodeRef = useRef<((id: string) => void) | null>(null);
  const [nodeProgress, setNodeProgress] = useState(0);
  const executionTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    isPlayingRef.current = isPlaying;
    if (isPlaying) {
      setRuntimeVariables({});
    }
  }, [isPlaying]);
  const updateActiveNodeId = (id: string | null) => {
    setActiveNodeId(id);
    activeNodeIdRef.current = id;
  };
  const [playheadTime, setPlayheadTime] = useState(0);
  const [currentActId, setCurrentActId] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          const parsed = JSON.parse(saved);
          const scheduleType = parsed.projectScheduleType || 'User initiated';
          let loadedActId = parsed.selectedActId || 'act-1';
          if (scheduleType === 'User initiated' && loadedActId === 'prelude') {
            const activeActs = (parsed.acts || []).filter((act: any) => act.id !== 'prelude');
            if (activeActs.length > 0) {
              return activeActs[0].id;
            }
            return 'act-1';
          }
          return loadedActId;
        } catch (e) {
          return 'act-1';
        }
      }
    }
    return 'act-1';
  });
  const [currentSceneId, setCurrentSceneId] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          const parsed = JSON.parse(saved);
          const scheduleType = parsed.projectScheduleType || 'User initiated';
          let loadedActId = parsed.selectedActId || 'act-1';
          let loadedSceneId = parsed.selectedSceneId || 'scene-1-1';
          if (scheduleType === 'User initiated' && loadedActId === 'prelude') {
            const activeActs = (parsed.acts || []).filter((act: any) => act.id !== 'prelude');
            if (activeActs.length > 0) {
              const firstAct = activeActs[0];
              if (firstAct.scenes && firstAct.scenes.length > 0) {
                return firstAct.scenes[0].id;
              }
            }
          }
          return loadedSceneId;
        } catch (e) {
          return 'scene-1-1';
        }
      }
    }
    return 'scene-1-1';
  });
  const currentActIdRef = useRef(currentActId);
  const currentSceneIdRef = useRef(currentSceneId);
  useEffect(() => {
    currentActIdRef.current = currentActId;
  }, [currentActId]);
  useEffect(() => {
    currentSceneIdRef.current = currentSceneId;
  }, [currentSceneId]);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    colIndex: number;
    relativeY: number;
    nodeId?: string;
  } | null>(null);
  const [hoveredNextNodeId, setHoveredNextNodeId] = useState<string | null>(null);
  const [resolvedPaths, setResolvedPaths] = useState<Record<string, string>>({});
  const [runtimeVariables, setRuntimeVariables] = useState<Record<string, string>>({});
  const [prevFlatIndex, setPrevFlatIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState<'up' | 'down'>('down');
  const [loadedColumnMaxIndex, setLoadedColumnMaxIndex] = useState(999);
  const getSceneFlatIndex = (actId: string, sId: string) => {
    let idx = 0;
    for (const act of worldStructure) {
      for (const scene of act.scenes) {
        if (act.id === actId && scene.id === sId) {
          return idx;
        }
        idx++;
      }
    }
    return idx;
  };
  useEffect(() => {
    if (!currentActId || !currentSceneId) return;
    const currentFlatIndex = getSceneFlatIndex(currentActId, currentSceneId);
    if (currentFlatIndex !== prevFlatIndex) {
      if (currentFlatIndex > prevFlatIndex) {
        setFlipDirection('down');
      } else {
        setFlipDirection('up');
      }
      setPrevFlatIndex(currentFlatIndex);
    }
  }, [currentActId, currentSceneId, worldStructure]);
  const nodesRef = useRef(nodes);
  const resolvedPathsRef = useRef(resolvedPaths);
  const runtimeVariablesRef = useRef(runtimeVariables);
  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);
  useEffect(() => {
    resolvedPathsRef.current = resolvedPaths;
    if (isPlaying && activeNodeId && isWaitingOnInputRef.current) {
      const nextId = resolvedPaths[activeNodeId];
      if (nextId && runNodeRef.current) {
        runNodeRef.current(nextId);
      }
    }
  }, [resolvedPaths, isPlaying, activeNodeId]);
  useEffect(() => {
    runtimeVariablesRef.current = runtimeVariables;
  }, [runtimeVariables]);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const currentOSTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      const savedOSTheme = localStorage.getItem('weave_os_theme');
      const savedUserTheme = localStorage.getItem('weave_theme');
      if (savedOSTheme && currentOSTheme !== savedOSTheme) {
        // OS transitioned since last session or action, discard manual override
        localStorage.setItem('weave_os_theme', currentOSTheme);
        localStorage.setItem('weave_theme', currentOSTheme);
        return currentOSTheme === 'dark';
      } else {
        // Respect last manually chosen theme if OS hasn't transitioned
        localStorage.setItem('weave_os_theme', currentOSTheme);
        if (savedUserTheme) {
          return savedUserTheme === 'dark';
        }
        return currentOSTheme === 'dark';
      }
    }
    return false;
  });
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const newOSTheme = e.matches ? 'dark' : 'light';
      localStorage.setItem('weave_os_theme', newOSTheme);
      // Discard manual override and transition when the OS transitions
      setIsDarkMode(e.matches);
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);
  useEffect(() => {
    localStorage.setItem('weave_theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);
  const [projectName, setProjectName] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectName || "Sample Project";
        } catch (e) {
          return "Sample Project";
        }
      }
    }
    return "Sample Project";
  });
  const [projectId, setProjectId] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectId || `project-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        } catch (e) {
          return `project-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        }
      }
    }
    return `project-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  });
  const [projectDescription, setProjectDescription] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectDescription || "";
        } catch (e) {
          return "";
        }
      }
    }
    return "";
  });
  const [projectAccessCode, setProjectAccessCode] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectAccessCode || "";
        } catch (e) {
          return "";
        }
      }
    }
    return "";
  });
  const [projectAuthors, setProjectAuthors] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectAuthors || "";
        } catch (e) {
          return "";
        }
      }
    }
    return "";
  });
  const [projectType, setProjectType] = useState<'Group' | 'Individual'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectType || 'Group';
        } catch (e) {
          return 'Group';
        }
      }
    }
    return 'Group';
  });
  const [projectScheduleType, setProjectScheduleType] = useState<ScheduleType>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectScheduleType || 'User initiated';
        } catch (e) {
          return 'User initiated';
        }
      }
    }
    return 'User initiated';
  });
  const [projectTimezone, setProjectTimezone] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectTimezone || 'America/New_York';
        } catch (e) {
          return 'America/New_York';
        }
      }
    }
    return 'America/New_York';
  });
  const [projectSpecifiedTimes, setProjectSpecifiedTimes] = useState<SpecifiedTime[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectSpecifiedTimes || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [projectRecurringConfig, setProjectRecurringConfig] = useState<RecurringRule[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectRecurringConfig || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [projectCCEnabled, setProjectCCEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectCCEnabled || false;
        } catch (e) {
          return false;
        }
      }
    }
    return false;
  });
  const [projectCharactersEnabled, setProjectCharactersEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectCharactersEnabled || false;
        } catch (e) {
          return false;
        }
      }
    }
    return false;
  });
  const [projectCharacters, setProjectCharacters] = useState<Character[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectCharacters || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [projectSurveyUrl, setProjectSurveyUrl] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectSurveyUrl || "";
        } catch (e) {
          return "";
        }
      }
    }
    return "";
  });
  const [projectEnableVideoFeedback, setProjectEnableVideoFeedback] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectEnableVideoFeedback || false;
        } catch (e) {
          return false;
        }
      }
    }
    return false;
  });
  const [projectLanguages, setProjectLanguages] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectLanguages || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [projectButtonStyling, setProjectButtonStyling] = useState<Partial<NodeButton>>(() => {
    const defaultStyling = {
      bgHex: '#333333',
      labelHex: '#FFFFFF',
      borderHex: '#333333',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 12,
      padding: '16px 24px',
      textAlign: 'center',
      fontSize: '14px',
      textDecoration: 'none'
    };
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectButtonStyling || defaultStyling;
        } catch (e) {
          return defaultStyling;
        }
      }
    }
    return defaultStyling;
  });
  const [projectIcon, setProjectIcon] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectIcon || '';
        } catch (e) {
          return '';
        }
      }
    }
    return '';
  });
  const [interfaceColors, setInterfaceColors] = useState<InterfaceColors>(() => {
    const defaultColors = {
      background: '#09090b',
      highlights: '#8039FA',
      headings: '#FFFFFF',
      text: '#A1A1AA'
    };
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).interfaceColors || defaultColors;
        } catch (e) {
          return defaultColors;
        }
      }
    }
    return defaultColors;
  });
  const [previewLanguage, setPreviewLanguage] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          const data = JSON.parse(saved);
          if (data.projectLanguages && data.projectLanguages.length > 0) {
            return data.projectLanguages[0];
          }
        } catch (e) {
          return "";
        }
      }
    }
    return "";
  });
  useEffect(() => {
    if ((!previewLanguage || !projectLanguages.includes(previewLanguage)) && projectLanguages.length > 0) {
      setPreviewLanguage(projectLanguages[0]);
    }
  }, [projectLanguages, previewLanguage]);
  const [projectTypography, setProjectTypography] = useState<any>(() => {
    const defaultTypography = {
      default: {
        family: 'Inter',
        weight: '400'
      },
      headings: {
        family: 'Inter',
        weight: '700'
      },
      subtitles: {
        family: 'Inter',
        weight: '500'
      },
      buttons: {
        family: 'Inter',
        weight: '600'
      }
    };
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectTypography || defaultTypography;
        } catch (e) {
          return defaultTypography;
        }
      }
    }
    return defaultTypography;
  });
  const [projectGeofences, setProjectGeofences] = useState<Geofence[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectGeofences || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [projectBarcodes, setProjectBarcodes] = useState<Barcode[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectBarcodes || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [projectIBeacons, setProjectIBeacons] = useState<IBeacon[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectIBeacons || [];
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  });
  const [projectPhotoConfig, setProjectPhotoConfig] = useState<{
    capturePrioritization: 'Speed' | 'Balanced' | 'Quality';
    jpegQuality: number;
    resolutionWidth: number;
    resolutionHeight: number;
  }>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectPhotoConfig || {
            capturePrioritization: 'Speed',
            jpegQuality: 0.95,
            resolutionWidth: 1080,
            resolutionHeight: 1080
          };
        } catch (e) {
          return {
            capturePrioritization: 'Speed',
            jpegQuality: 0.95,
            resolutionWidth: 1080,
            resolutionHeight: 1080
          };
        }
      }
    }
    return {
      capturePrioritization: 'Speed',
      jpegQuality: 0.95,
      resolutionWidth: 1080,
      resolutionHeight: 1080
    };
  });
  const [projectIBeaconUUID, setProjectIBeaconUUID] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).projectIBeaconUUID || '';
        } catch (e) {
          return '';
        }
      }
    }
    return '';
  });
  const [localProjectDirectory, setLocalProjectDirectory] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('backup_weave_project');
      const isActive = localStorage.getItem('weave_editor_session_active');
      if (isActive === 'true' && saved) {
        try {
          return JSON.parse(saved).localProjectDirectory || '';
        } catch (e) {
          return '';
        }
      }
    }
    return '';
  });
  const [isLanguagePickerOpen, setIsLanguagePickerOpen] = useState(false);
  const [isProjectSettingsOpen, setIsProjectSettingsOpen] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isVariablesModalOpen, setIsVariablesModalOpen] = useState(false);
  const [isTargetRoutingOpen, setIsTargetRoutingOpen] = useState(false);
  const [isAppearanceOpen, setIsAppearanceOpen] = useState(false);
  const [highlightedField, setHighlightedField] = useState<'audio' | 'display' | 'routing' | 'description' | null>(null);
  const projectLanguagesRef = useRef(projectLanguages);
  const previewLanguageRef = useRef(previewLanguage);
  useEffect(() => {
    projectLanguagesRef.current = projectLanguages;
  }, [projectLanguages]);
  useEffect(() => {
    previewLanguageRef.current = previewLanguage;
  }, [previewLanguage]);

  // Redirect to first enabled act if the active act is not enabled (e.g., Prelude when project doesn't have it enabled)
  useEffect(() => {
    if (!worldStructure || worldStructure.length === 0) return;
    const activeActs = worldStructure.filter(act => projectScheduleType !== 'User initiated' || act.id !== 'prelude');
    const isCurrentActEnabled = activeActs.some(act => act.id === currentActId);
    if (!isCurrentActEnabled && activeActs.length > 0) {
      const firstEnabledAct = activeActs[0];
      setCurrentActId(firstEnabledAct.id);
      if (firstEnabledAct.scenes && firstEnabledAct.scenes.length > 0) {
        setCurrentSceneId(firstEnabledAct.scenes[0].id);
      }
    }
  }, [worldStructure, projectScheduleType, currentActId]);
  const hasScheduledRuns = projectScheduleType === 'Specified times' && projectSpecifiedTimes.length > 0;
  const [version, setVersion] = useState(generateVersion());
  const [isUnsaved, setIsUnsaved] = useState(false);
  const [selectedRun, setSelectedRun] = useState<{
    date: string;
    time: string;
  } | null>(null);
  const [isRunPickerOpen, setIsRunPickerOpen] = useState(false);
  const [isClockHovered, setIsClockHovered] = useState(false);
  const playWelcomeAudio = (isShort: boolean) => {
    const filename = isShort ? 'weaving-steps-ident-short.mp3' : 'weaving-steps-ident.mp3';
    let audioUrl = '/' + filename;
    if (typeof window !== 'undefined') {
      try {
        audioUrl = new URL(filename, window.location.href).href;
      } catch (err) {
        console.warn("[Weave Audio] Failed to resolve welcome audio URL relative to document location:", err);
      }
    }

    const attemptPlay = () => {
      if (typeof window !== 'undefined') {
        const globalAny = window as any;
        const now = Date.now();
        if (globalAny.__lastWelcomeAudioPlayTime && (now - globalAny.__lastWelcomeAudioPlayTime) < 1500) {
          return Promise.resolve();
        }
        globalAny.__lastWelcomeAudioPlayTime = now;
      }
      const audio = new Audio(audioUrl);
      return audio.play().catch(err => {
        if (typeof window !== 'undefined') {
          (window as any).__lastWelcomeAudioPlayTime = 0;
        }
        throw err;
      });
    };

    attemptPlay().catch(err => {
      console.warn("[Weave Audio] Autoplay blocked, registering fallback physical interaction triggers.", err);
      if (!isShort) {
        const playOnInteraction = () => {
          attemptPlay().catch(e => console.warn("[Weave Audio] Failed fallback play:", e));
          document.removeEventListener('click', playOnInteraction);
          document.removeEventListener('keydown', playOnInteraction);
        };
        document.addEventListener('click', playOnInteraction);
        document.addEventListener('keydown', playOnInteraction);
      }
    });
  };
  useEffect(() => {
    if (showStartModal && !introAudioPlayedGlobal) {
      introAudioPlayedGlobal = true;
      playWelcomeAudio(false);
    }
  }, [showStartModal]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const handleImportClick = () => {
    if (isUnsaved) {
      if (window.confirm("You have unsaved changes. Export changes before loading another file?")) {
        handleExport();
      } else if (!window.confirm("Discard changes and open file anyway?")) {
        return;
      }
    }
    fileInputRef.current?.click();
  };
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = event => {
      try {
        const fileContent = event.target?.result as string;
        const data = JSON.parse(fileContent);
        const detectedVersion = detectSchemaVersion(data);
        if (detectedVersion === 'unknown') {
          const lines = fileContent.split('\n').slice(0, 20).join('\n');
          setInvalidFileContent(lines);
          setShowInvalidModal(true);
          return;
        }
        if (detectedVersion !== CURRENT_SCHEMA_VERSION) {
          setUpgradeData({
            original: data,
            version: detectedVersion
          });
          setShowUpgradeModal(true);
          return;
        }
        loadProjectData(data);
      } catch (err) {
        console.error("Error parsing JSON:", err);
        const lines = (event.target?.result as string || '').split('\n').slice(0, 20).join('\n');
        setInvalidFileContent(lines);
        setShowInvalidModal(true);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };
  const loadProjectData = (rawUnnormalizedData: any) => {
    const data = normalizeProjectPaths(rawUnnormalizedData);
    const importedProjectName = data.projectName || 'Imported Project';
    const importedVersion = data.schemaVersion || data.version || CURRENT_SCHEMA_VERSION;
    let nodesToLoad = data.nodes || [];

    // Support nested nodes (v2026.05.18+)
    if (nodesToLoad.length === 0 && data.acts) {
      nodesToLoad = data.acts.flatMap((act: any) => act.scenes?.flatMap((scene: any) => scene.nodes || []) || []).filter(Boolean);
    }
    if (nodesToLoad) setNodes(nodesToLoad);
    if (data.acts) {
      let actsToLoad = data.acts;
      if (actsToLoad.length > 0 && actsToLoad[0].id !== 'prelude') {
        actsToLoad = [{
          id: 'prelude',
          name: 'Prelude',
          scenes: [{
            id: 'scene-prelude-1',
            name: 'Waiting Sequence'
          }]
        }, ...actsToLoad];
      }
      setWorldStructure(actsToLoad);
    }
    let targetActId = data.selectedActId || 'act-1';
    let targetSceneId = data.selectedSceneId || 'scene-1-1';
    const scheduleType = data.projectScheduleType || 'User initiated';
    if (scheduleType === 'User initiated' && targetActId === 'prelude') {
      const loadedActs = data.acts || [];
      const enabledActs = loadedActs.filter((act: any) => act.id !== 'prelude');
      if (enabledActs.length > 0) {
        targetActId = enabledActs[0].id;
        if (enabledActs[0].scenes && enabledActs[0].scenes.length > 0) {
          targetSceneId = enabledActs[0].scenes[0].id;
        }
      } else {
        targetActId = 'act-1';
        targetSceneId = 'scene-1-1';
      }
    }
    setCurrentActId(targetActId);
    setCurrentSceneId(targetSceneId);
    if (data.projectType) {
      setProjectType(data.projectType);
    } else {
      setProjectType('Group');
    }
    if (data.description) setProjectDescription(data.description);
    if (data.accessCode) setProjectAccessCode(data.accessCode);
    if (data.authors) setProjectAuthors(data.authors);
    if (data.projectScheduleType) setProjectScheduleType(data.projectScheduleType);
    setProjectTimezone(data.projectTimezone || 'America/New_York');
    if (data.projectSpecifiedTimes) setProjectSpecifiedTimes(data.projectSpecifiedTimes);
    if (data.projectRecurringConfig) setProjectRecurringConfig(data.projectRecurringConfig);
    if (data.projectCCEnabled !== undefined) setProjectCCEnabled(data.projectCCEnabled);
    if (data.projectCharactersEnabled !== undefined) setProjectCharactersEnabled(data.projectCharactersEnabled);
    if (data.projectCharacters !== undefined) setProjectCharacters(data.projectCharacters);
    if (data.projectSurveyUrl !== undefined) setProjectSurveyUrl(data.projectSurveyUrl);
    if (data.projectEnableVideoFeedback !== undefined) setProjectEnableVideoFeedback(data.projectEnableVideoFeedback);
    if (data.projectLanguages) {
      setProjectLanguages(data.projectLanguages);
      if (data.projectLanguages.length > 0) {
        setPreviewLanguage(data.projectLanguages[0]);
      }
    }
    if (data.projectButtonStyling) setProjectButtonStyling(data.projectButtonStyling);
    if (data.projectIcon) setProjectIcon(data.projectIcon);
    if (data.interfaceColors) setInterfaceColors(data.interfaceColors);
    if (data.projectTypography) setProjectTypography(data.projectTypography);
    setProjectGeofences(data.projectGeofences || []);
    setProjectBarcodes(data.projectBarcodes || []);
    setProjectIBeacons(data.projectIBeacons || []);
    setProjectIBeaconUUID(data.projectIBeaconUUID || '');
    setLocalProjectDirectory(data.localProjectDirectory || '');
    setProjectName(importedProjectName);
    setVersion(importedVersion);
    const allImportedNodes = data.acts ? data.acts.flatMap((a: any) => a.scenes.flatMap((s: any) => s.nodes || [])) : data.nodes || [];
    const maxId = allImportedNodes.reduce((max: number, node: Node) => {
      const idVal = parseInt(node.id) || 0;
      return Math.max(max, idVal);
    }, 0) || 0;
    nodeIdCounterRef.current = Math.max(maxId + 1, 1);
    setShowStartModal(false);
    setIsUnsaved(false);
    localStorage.setItem('weave_editor_session_active', 'true');
  };
  const handleUpgradeProject = () => {
    if (!upgradeData) return;
    const upgraded = upgradeProject(upgradeData.original, upgradeData.version);
    loadProjectData(upgraded);
    setShowUpgradeModal(false);
    setUpgradeData(null);
  };
  const projectSurveyUrlRef = useRef<string>(projectSurveyUrl);
  const projectEnableVideoFeedbackRef = useRef<boolean>(projectEnableVideoFeedback);
  
  useEffect(() => {
    projectSurveyUrlRef.current = projectSurveyUrl;
    projectEnableVideoFeedbackRef.current = projectEnableVideoFeedback;
  }, [projectSurveyUrl, projectEnableVideoFeedback]);

  const handleMobileNodeComplete = React.useCallback((sourceId: string, nextNodeId: string) => {
    if (nextNodeId === 'next-scene') {
      const currentActIdVal = currentActIdRef.current;
      const currentSceneIdVal = currentSceneIdRef.current;
      const acts = worldStructureRef.current;
      const actIndex = acts.findIndex(a => a.id === currentActIdVal);
      if (actIndex === -1) return;
      const act = acts[actIndex];
      const sceneIndex = act.scenes.findIndex(s => s.id === currentSceneIdVal);
      if (sceneIndex < act.scenes.length - 1) {
        setCurrentSceneId(act.scenes[sceneIndex + 1].id);
        setResolvedPaths({}); // Reset paths on scene jump
      } else if (actIndex < acts.length - 1) {
        const nextAct = acts[actIndex + 1];
        setCurrentActId(nextAct.id);
        setCurrentSceneId(nextAct.scenes[0].id);
        setResolvedPaths({});
      } else {
        if (projectSurveyUrlRef.current || projectEnableVideoFeedbackRef.current) {
          setResolvedPaths(prev => ({
            ...prev,
            [sourceId]: 'end-feedback'
          }));
        } else {
          setIsPlaying(false);
        }
      }
      return;
    }
    setResolvedPaths(prev => ({
      ...prev,
      [sourceId]: nextNodeId
    }));
  }, []);
  const handleMobileVariableUpdate = React.useCallback((name: string, value: string) => {
    setRuntimeVariables(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [backupProject, setBackupProject] = useState<any>(null);
  const [upgradeData, setUpgradeData] = useState<{
    original: any;
    version: SchemaVersion;
  } | null>(null);
  const [showSchemaPreview, setShowSchemaPreview] = useState(false);
  const [invalidFileContent, setInvalidFileContent] = useState<string | null>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showInvalidModal, setShowInvalidModal] = useState(false);
  const [draggingNodeState, setDraggingNodeState] = useState<{
    id: string;
    x: number;
    y: number;
  } | null>(null);
  const [hoveredPos, setHoveredPos] = useState<{
    col: number;
    slot: number;
  } | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({
    x: 0,
    y: 0,
    scrollLeft: 0,
    scrollTop: 0
  });
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const workspaceRef = useRef<HTMLDivElement>(null);
  const initialNodeId = useMemo(() => {
    const maxId = nodes.reduce((max, n) => Math.max(max, parseInt(n.id) || 0), 0);
    return Math.max(maxId + 1, 1);
  }, []);
  const nodeIdCounterRef = useRef(initialNodeId);
  const dragTimerRef = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    setHoveredNodeId(null);
  }, [currentSceneId, currentActId]);
  const handleMouseDown = (nodeId: string, e: React.MouseEvent) => {
    if (e.button !== 0) return;
    if (e.shiftKey) {
      setSelectedNodeIds(prev => {
        if (prev.includes(nodeId)) {
          const newObj = prev.filter(id => id !== nodeId);
          if (newObj.length > 0) setSelectedNodeId(newObj[newObj.length - 1]);else setSelectedNodeId(null);
          return newObj;
        } else {
          setSelectedNodeId(nodeId);
          return [...prev, nodeId];
        }
      });
    } else {
      if (!selectedNodeIds.includes(nodeId)) {
        setSelectedNodeId(nodeId);
        setSelectedNodeIds([nodeId]);
      } else {
        setSelectedNodeId(nodeId);
      }
    }

    // Hold for 1 second before starting drag
    dragTimerRef.current = setTimeout(() => {
      const node = nodes.find(n => n.id === nodeId);
      if (node) {
        beginChange(selectedNodeIds.length > 1 && selectedNodeIds.includes(nodeId) ? "Move Nodes" : "Move Node", selectedNodeIds.length > 1 && selectedNodeIds.includes(nodeId) ? `Repositioning ${selectedNodeIds.length} nodes` : `Repositioning node ${node.code}: ${node.title}`);
      }
      setDraggingNodeId(nodeId);
      if (workspaceRef.current) {
        const rect = workspaceRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setDraggingNodeState({
          id: nodeId,
          x: x - 110,
          y: y - 45
        });
      }
    }, 500);
  };
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!draggingNodeId || !workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const dragX = x - 110;
      const dragY = y - 45;
      setDraggingNodeState({
        id: draggingNodeId,
        x: dragX,
        y: dragY
      });

      // Consistent slot detection
      const colIndex = Math.max(0, Math.floor((x - 32) / 320));
      // Use center of node for slot calculation for better feeling between nodes
      const slotIndex = Math.max(0, Math.floor((y - 32) / 140));
      setHoveredPos({
        col: colIndex,
        slot: slotIndex
      });
    };
    const handleMouseUp = (e: MouseEvent) => {
      if (dragTimerRef.current) {
        clearTimeout(dragTimerRef.current);
        dragTimerRef.current = null;
      }
      if (!draggingNodeId || !workspaceRef.current) {
        setDraggingNodeId(null);
        setDraggingNodeState(null);
        setHoveredPos(null);
        return;
      }
      const rect = workspaceRef.current.getBoundingClientRect();
      const xOffset = e.clientX - rect.left;
      const yOffset = e.clientY - rect.top;
      const finalCol = Math.max(0, Math.floor((xOffset - 32) / 320));
      const finalSlot = Math.max(0, Math.floor((yOffset - 32) / 140));
      let hasChanged = false;
      setNodes(prev => {
        // Find dragged node
        const draggingNode = prev.find(n => n.id === draggingNodeId && n.sceneId === currentSceneId) || prev.find(n => n.id === draggingNodeId);
        if (!draggingNode) return prev;
        const deltaCol = finalCol - draggingNode.columnIndex;
        const deltaSlot = finalSlot - draggingNode.slotIndex;
        if (deltaCol === 0 && deltaSlot === 0) return prev;
        const groupIds = selectedNodeIds.includes(draggingNode.id) ? selectedNodeIds : [draggingNode.id];
        const groupNodes = prev.filter(n => groupIds.includes(n.id) && n.sceneId === currentSceneId);
        let col0Count = 0;
        let valid = true;
        for (const n of groupNodes) {
          const newCol = n.columnIndex + deltaCol;
          const newSlot = n.slotIndex + deltaSlot;
          if (newCol < 0 || newSlot < 0) valid = false;
          if (newCol === 0) col0Count++;
        }
        if (!valid) return prev;
        const existingInCol0 = prev.find(n => n.columnIndex === 0 && n.sceneId === currentSceneId && !groupIds.includes(n.id));
        if (existingInCol0 && col0Count > 0) return prev;
        if (col0Count > 1) return prev;
        hasChanged = true;
        setIsUnsaved(true);

        // 1. Separate pool and group
        let pool = prev.filter(n => !(groupIds.includes(n.id) && n.sceneId === currentSceneId));

        // 2. Drop nodes from top to bottom
        const sortedGroup = [...groupNodes].sort((a, b) => a.slotIndex - b.slotIndex);
        const nextNodes = [...pool];
        for (const nodeToMove of sortedGroup) {
          const newCol = nodeToMove.columnIndex + deltaCol;
          const newSlot = nodeToMove.slotIndex + deltaSlot;
          const occupied = nextNodes.some(n => n.sceneId === currentSceneId && n.columnIndex === newCol && n.slotIndex === newSlot);
          if (occupied) {
            for (let i = 0; i < nextNodes.length; i++) {
              if (nextNodes[i].sceneId === currentSceneId && nextNodes[i].columnIndex === newCol && nextNodes[i].slotIndex >= newSlot) {
                nextNodes[i] = {
                  ...nextNodes[i],
                  slotIndex: nextNodes[i].slotIndex + 1
                };
              }
            }
          }
          const isColChanged = newCol !== nodeToMove.columnIndex;
          let newRoutingType = nodeToMove.routingType;
          let newRoutingConfig = nodeToMove.routingConfig;
          if (isColChanged) {
            if (newRoutingType === 'Assign Node') {
              if (newRoutingConfig.assignedNodeId && !groupIds.includes(newRoutingConfig.assignedNodeId)) {
                newRoutingConfig = {
                  ...newRoutingConfig,
                  assignedNodeId: ''
                };
              }
            } else if (newRoutingType === 'Buttons') {
              if (newRoutingConfig.buttons) {
                newRoutingConfig = {
                  ...newRoutingConfig,
                  buttons: newRoutingConfig.buttons.map((b: any) => !b.nextNodeId || groupIds.includes(b.nextNodeId) ? b : {
                    ...b,
                    nextNodeId: ''
                  })
                };
              }
            } else if (newRoutingType === 'Variable') {
              if (newRoutingConfig.variableMappings) {
                newRoutingConfig = {
                  ...newRoutingConfig,
                  variableMappings: newRoutingConfig.variableMappings.map((m: any) => !m.nodeId || groupIds.includes(m.nodeId) ? m : {
                    ...m,
                    nodeId: ''
                  })
                };
              }
            }
          }
          nextNodes.push({
            ...nodeToMove,
            columnIndex: newCol,
            slotIndex: newSlot,
            routingType: newRoutingType,
            routingConfig: newRoutingConfig
          });
        }
        const getGroupMovedTarget = (targetId: string | undefined) => {
          if (!targetId) return false;
          if (groupIds.includes(targetId)) {
            if (deltaCol !== 0) return true;
          }
          return false;
        };
        return nextNodes.map(n => {
          if (groupIds.includes(n.id) && n.sceneId === currentSceneId) {
            return n;
          }
          let needsReset = false;
          if (n.routingType === 'Assign Node' && getGroupMovedTarget(n.routingConfig?.assignedNodeId)) {
            needsReset = true;
          }
          if (n.routingType === 'Photo' && getGroupMovedTarget(n.routingConfig?.photoNextNodeId)) {
            needsReset = true;
          }
          if (n.routingType === 'Buttons' && n.routingConfig?.buttons?.some((b: any) => getGroupMovedTarget(b.nextNodeId))) {
            needsReset = true;
          }
          if (n.routingType === 'Variable' && n.routingConfig?.variableMappings?.some((m: any) => getGroupMovedTarget(m.nodeId))) {
            needsReset = true;
          }
          if (needsReset) {
            return {
              ...n,
              routingType: 'Assign Node',
              routingConfig: {
                assignedNodeId: ''
              }
            };
          }
          return n;
        });
      });
      if (hasChanged) {
        endChange();
      } else {
        setPreEditState(null);
      }
      setDraggingNodeId(null);
      setDraggingNodeState(null);
      setHoveredPos(null);
    };
    if (draggingNodeId) {
      window.addEventListener('mousemove', handleMouseMove, {
        passive: true
      });
      window.addEventListener('mouseup', handleMouseUp);
    } else {
      // Still need to clear timer on mouse up even if not dragging
      window.addEventListener('mouseup', handleMouseUp);
    }
    const handleGlobalMouseUp = () => {
      // Do nothing, handled in onMouseDown
    };
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingNodeId, nodes, currentSceneId]);
  const handleWorkspaceMouseDown = (e: React.MouseEvent) => {
    // Check if clicking on an interactive element
    const target = e.target as HTMLElement;
    if (target.closest('.node-card') || target.closest('button') || target.closest('input') || target.closest('select') || target.closest('textarea') || target.closest('[role="menu"]')) {
      return;
    }
    if (e.button === 1 || e.button === 0 && !e.shiftKey) {
      e.preventDefault();
      setIsPanning(true);
      const startX = e.clientX;
      const startY = e.clientY;
      const startScrollLeft = scrollContainerRef.current?.scrollLeft || 0;
      const startScrollTop = scrollContainerRef.current?.scrollTop || 0;
      if (scrollContainerRef.current) {
        setPanStart({
          x: startX,
          y: startY,
          scrollLeft: startScrollLeft,
          scrollTop: startScrollTop
        });
      }
      let hasDragged = false;
      const handlePanMove = (eMove: MouseEvent) => {
        if (Math.abs(eMove.clientX - startX) > 3 || Math.abs(eMove.clientY - startY) > 3) {
          hasDragged = true;
        }
        if (scrollContainerRef.current) {
          const dx = eMove.clientX - startX;
          const dy = eMove.clientY - startY;
          scrollContainerRef.current.scrollLeft = startScrollLeft - dx;
          scrollContainerRef.current.scrollTop = startScrollTop - dy;
        }
      };
      const handlePanUp = () => {
        setIsPanning(false);
        window.removeEventListener('mousemove', handlePanMove);
        window.removeEventListener('mouseup', handlePanUp);
        if (!hasDragged && e.button === 0 && !e.shiftKey) {
          setSelectedNodeIds([]);
          setSelectedNodeId(null);
        }
      };
      window.addEventListener('mousemove', handlePanMove);
      window.addEventListener('mouseup', handlePanUp);
      return;
    }
    if (e.button === 0 && e.shiftKey) {
      e.preventDefault();
      // Start selection box with Shift key held
      if (!workspaceRef.current) return;
      const rect = workspaceRef.current.getBoundingClientRect();
      const startX = e.clientX - rect.left;
      const startY = e.clientY - rect.top;
      let initialSelected = [...selectedNodeIds];
      setSelectionBox({
        startX,
        startY,
        currentX: startX,
        currentY: startY,
        initialSelectedIds: initialSelected
      });
      const handleSelectMove = (eMove: MouseEvent) => {
        if (!workspaceRef.current) return;
        const currentRect = workspaceRef.current.getBoundingClientRect();
        const currentX = eMove.clientX - currentRect.left;
        const currentY = eMove.clientY - currentRect.top;
        const minX = Math.min(startX, currentX);
        const maxX = Math.max(startX, currentX);
        const minY = Math.min(startY, currentY);
        const maxY = Math.max(startY, currentY);
        let newSelectedIds: string[] = [];
        nodesRef.current.forEach(n => {
          if (n.sceneId !== currentSceneIdRef.current) return;
          const nodeLeft = 50 + n.columnIndex * 320;
          const nodeRight = nodeLeft + 220;
          const nodeTop = 32 + n.slotIndex * 140;
          const nodeBottom = nodeTop + 100;
          const intersects = Math.max(minX, nodeLeft) < Math.min(maxX, nodeRight) && Math.max(minY, nodeTop) < Math.min(maxY, nodeBottom);
          if (intersects) {
            newSelectedIds.push(n.id);
          }
        });
        const finalSelection = [...new Set([...initialSelected, ...newSelectedIds])];
        setSelectedNodeIds(finalSelection);
        if (finalSelection.length > 0) {
          setSelectedNodeId(finalSelection[finalSelection.length - 1]);
        } else {
          setSelectedNodeId(null);
        }
        setSelectionBox({
          startX,
          startY,
          currentX,
          currentY,
          initialSelectedIds: initialSelected
        });
      };
      const handleSelectUp = () => {
        setSelectionBox(null);
        window.removeEventListener('mousemove', handleSelectMove);
        window.removeEventListener('mouseup', handleSelectUp);
      };
      window.addEventListener('mousemove', handleSelectMove);
      window.addEventListener('mouseup', handleSelectUp);
    }
  };
  const handleExport = async (targetOrEvent?: 'Production' | 'Test' | 'Local' | any, wipeAndReplace: boolean = false, onProgress?: (msg: string, current: number, total: number) => void): Promise<{ success: boolean; error?: string, warnings?: string[] }> => {
    const target = (typeof targetOrEvent === 'string' && ['Production', 'Test', 'Local'].includes(targetOrEvent)) 
      ? targetOrEvent as 'Production' | 'Test' | 'Local' 
      : 'Local';
    const buildVersion = generateVersion();
    const schemaVersion = CURRENT_SCHEMA_VERSION;

    // Prepare nested structure for export
    const nestedActs = worldStructure.map(act => ({
      ...act,
      scenes: act.scenes.map(scene => ({
        ...scene,
        nodes: nodes.filter(n => n.sceneId === scene.id)
      }))
    }));
    
    const exportProjectId = target === 'Test' && projectId ? `${projectId}-test` : projectId;
    const data = normalizeProjectPaths({
      projectId: exportProjectId,
      projectName: projectName,
      description: projectDescription,
      accessCode: projectAccessCode,
      authors: projectAuthors,
      projectType,
      acts: nestedActs,
      selectedActId: currentActId,
      projectScheduleType,
      projectTimezone,
      projectSpecifiedTimes,
      projectRecurringConfig,
      projectLanguages,
      projectCCEnabled,
      projectCharactersEnabled,
      projectCharacters,
      projectSurveyUrl,
      projectEnableVideoFeedback,
      projectButtonStyling,
      projectIcon,
      interfaceColors,
      projectTypography,
      projectGeofences,
      projectBarcodes,
      projectIBeacons,
      projectIBeaconUUID,
      schemaVersion: schemaVersion,
      version: buildVersion,
      exportedAt: new Date().toISOString()
    });
    
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const slugName = projectName.toLowerCase().replace(/\s+/g, '-');
    const filenameSuffix = target === 'Test' ? '-test' : '';
    const finalFilename = `${slugName}.${buildVersion}${filenameSuffix}.json`;
    a.download = finalFilename;
    a.click();
    URL.revokeObjectURL(url);
    setVersion(buildVersion);
    setIsUnsaved(false);

    if (target === 'Production' || target === 'Test') {
      try {
        const isLocalDev = typeof window !== 'undefined' && 
          (window.location.hostname === 'localhost' || 
           window.location.hostname.endsWith('.run.app') || 
           window.location.hostname.includes('127.0.0.1'));
        const apiBase = isLocalDev ? "" : "https://admin.cleveradventure.com";

        if (onProgress) onProgress("Syncing project manifest...", 0, 0);
        console.log("[DEBUG] Sync-manifest payload:", data);
        const response = await fetch(`${apiBase}/api/desktop/sync-manifest`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${currentUser?.apiKey || ''}`,
            "X-Wipe-And-Replace": wipeAndReplace ? "true" : "false"
          },
          body: jsonString
        });
        
        if (!response.ok) {
          let errorMsg = `Sync failed with status code ${response.status}.`;
          try {
            const errData = await response.json();
            if (errData.message) {
              errorMsg = errData.message;
            } else if (errData.error) {
              errorMsg = errData.error;
            }
          } catch (e) {}
          
          if (response.status === 401) {
            errorMsg = "Unauthorized (401): API Key required or invalid.";
          }
          return { success: false, error: errorMsg };
        }
        
        const resData = await response.json();
        console.log("Publish result:", resData);

        // Upload files
        if (onProgress) onProgress("Preparing assets...", 0, 0);
        const mediaFilesToUpload = new Map<string, string>();
        const addFile = (filename: string | undefined | null, category: string) => {
          if (filename && filename !== 'None' && filename.trim() !== '' && !filename.startsWith('data:')) {
            mediaFilesToUpload.set(filename, category);
          }
        };

        addFile(data.projectIcon, 'icons');
        
        data.acts.forEach((act: any) => {
          addFile(act.displayImage, 'backgrounds');
          if (act.displayImages) Object.values(act.displayImages).forEach((f: any) => addFile(f, 'backgrounds'));
          
          act.scenes?.forEach((scene: any) => {
            addFile(scene.displayImage, 'backgrounds');
            if (scene.displayImages) Object.values(scene.displayImages).forEach((f: any) => addFile(f, 'backgrounds'));
            addFile(scene.backgroundLoop, 'music');
            if (scene.backgroundLoops) Object.values(scene.backgroundLoops).forEach((f: any) => addFile(f, 'music'));
            
            scene.nodes?.forEach((node: any) => {
              addFile(node.displayImage, 'backgrounds');
              if (node.displayImages) Object.values(node.displayImages).forEach((f: any) => addFile(f, 'backgrounds'));
              addFile(node.audioFile, 'node-audio');
              if (node.audioFiles) Object.values(node.audioFiles).forEach((f: any) => addFile(f, 'node-audio'));
              addFile(node.audioVttFile, 'node-cc');
              if (node.audioVttFiles) Object.values(node.audioVttFiles).forEach((f: any) => addFile(f, 'node-cc'));
              addFile(node.photoOverlay, 'overlays');
            });
          });
        });

        const uploadArray = Array.from(mediaFilesToUpload.entries());
        const totalFiles = uploadArray.length;
        const warnings: string[] = [];

        for (let i = 0; i < totalFiles; i++) {
          const [filename, category] = uploadArray[i];
          if (onProgress) onProgress(`Uploading ${filename}...`, i + 1, totalFiles);
          
          try {
            const fileUrl = getMediaUrl(filename, category as any);
            const fileRes = await fetch(fileUrl);
            if (!fileRes.ok) {
              warnings.push(`Could not read file: ${filename} (HTTP ${fileRes.status})`);
              continue;
            }
            
            const contentType = fileRes.headers.get("content-type") || "";
            if (contentType.toLowerCase().includes("text/html")) {
              warnings.push(`Could not read file: ${filename} (Inaccessible or missing - returned HTML fallback)`);
              continue;
            }

            const fileBlob = await fileRes.blob();
            if (fileBlob.size > 0 && fileBlob.size < 10000) {
              try {
                const textSample = await fileBlob.slice(0, 300).text();
                const lowerSample = textSample.trim().toLowerCase();
                if (lowerSample.startsWith("<!doctype html") || lowerSample.includes("<html") || lowerSample.includes("<head")) {
                  warnings.push(`Could not read file: ${filename} (Inaccessible or missing - returned HTML fallback)`);
                  continue;
                }
              } catch (sliceErr) {
                console.warn(`Could not verify head content of ${filename}:`, sliceErr);
              }
            }
            
            const formData = new FormData();
            formData.append('projectId', exportProjectId || 'unknown');
            formData.append('projectName', projectName);
            formData.append('file', fileBlob, filename);
            formData.append('clientVersion', '3.1.0');
            
            const uploadRes = await fetch(`${apiBase}/api/desktop/upload-file`, {
              method: "POST",
              headers: {
                "Authorization": `Bearer ${currentUser?.apiKey || ''}`
              },
              body: formData
            });
            
            if (!uploadRes.ok) {
              warnings.push(`Failed to upload ${filename} (HTTP ${uploadRes.status})`);
            }
          } catch (e: any) {
            warnings.push(`Error uploading ${filename}: ${e.message}`);
          }
        }

        return { success: true, warnings };
      } catch (err: any) {
        console.error("Publish error:", err);
        return { success: false, error: err?.message || "A network error occurred while connecting to the publishing server." };
      }
    }
    return { success: true };
  };
  const [isSceneTreeOpen, setIsSceneTreeOpen] = useState(false);
  const [isHierarchyModalOpen, setIsHierarchyModalOpen] = useState(false);
  const [insertStepConfirmCol, setInsertStepConfirmCol] = useState<number | null>(null);
  const [clipboardNodes, setClipboardNodes] = useState<Node[]>([]);
  const worldStructureRef = useRef(worldStructure);
  useEffect(() => {
    worldStructureRef.current = worldStructure;
  }, [worldStructure]);
  const [editingEntity, setEditingEntity] = useState<{
    type: 'act' | 'scene';
    id: string;
  } | null>(null);
  const currentAct = worldStructure.find(a => a.id === currentActId);
  const currentScene = currentAct?.scenes.find(s => s.id === currentSceneId);
  useEffect(() => {
    const saved = localStorage.getItem('backup_weave_project');
    if (saved) {
      try {
        setBackupProject(JSON.parse(saved));
      } catch (err) {
        console.error("Error parsing backup project:", err);
      }
    }
  }, []);
  useEffect(() => {
    if (nodes.length > 0 || worldStructure.length > 0) {
      const data = {
        projectId,
        projectName,
        projectDescription,
        projectAccessCode,
        projectAuthors,
        projectType,
        nodes,
        acts: worldStructure,
        selectedActId: currentActId,
        selectedSceneId: currentSceneId,
        projectScheduleType,
        projectTimezone,
        projectSpecifiedTimes,
        projectRecurringConfig,
        projectLanguages,
        projectCCEnabled,
        projectCharactersEnabled,
        projectCharacters,
        projectSurveyUrl,
        projectEnableVideoFeedback,
        projectButtonStyling,
        projectIcon,
        interfaceColors,
        projectTypography,
        projectGeofences,
        projectBarcodes,
        projectIBeacons,
        projectIBeaconUUID,
        projectPhotoConfig,
        localProjectDirectory,
        version,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem('backup_weave_project', JSON.stringify(data));
      setBackupProject(data);
    }
  }, [projectId, projectName, projectDescription, projectAccessCode, projectAuthors, projectType, nodes, worldStructure, currentActId, currentSceneId, projectScheduleType, projectTimezone, projectSpecifiedTimes, projectRecurringConfig, projectLanguages, projectCCEnabled, projectCharactersEnabled, projectCharacters, projectSurveyUrl, projectEnableVideoFeedback, projectButtonStyling, projectIcon, interfaceColors, projectTypography, projectGeofences, projectBarcodes, projectIBeacons, projectIBeaconUUID, projectPhotoConfig, localProjectDirectory, version]);
  const handleRestore = () => {
    // Try to get freshest data from disk first to bypass any stale state issues
    let data = backupProject;
    try {
      const saved = localStorage.getItem('backup_weave_project');
      if (saved) {
        data = JSON.parse(saved);
      }
    } catch (e) {
      console.error("Error reading from localStorage during restore:", e);
    }
    if (!data) return;
    if (data.nodes) setNodes(data.nodes);
    if (data.acts) setWorldStructure(data.acts);
    let targetActId = data.selectedActId || 'act-1';
    let targetSceneId = data.selectedSceneId || 'scene-1-1';
    const scheduleType = data.projectScheduleType || 'User initiated';
    if (scheduleType === 'User initiated' && targetActId === 'prelude') {
      const loadedActs = data.acts || [];
      const enabledActs = loadedActs.filter((act: any) => act.id !== 'prelude');
      if (enabledActs.length > 0) {
        targetActId = enabledActs[0].id;
        if (enabledActs[0].scenes && enabledActs[0].scenes.length > 0) {
          targetSceneId = enabledActs[0].scenes[0].id;
        }
      } else {
        targetActId = 'act-1';
        targetSceneId = 'scene-1-1';
      }
    }
    setCurrentActId(targetActId);
    setCurrentSceneId(targetSceneId);
    if (data.projectName) setProjectName(data.projectName);
    if (data.projectType) setProjectType(data.projectType);
    if (data.projectDescription) setProjectDescription(data.projectDescription);
    if (data.projectAccessCode) setProjectAccessCode(data.projectAccessCode);
    if (data.projectAuthors) setProjectAuthors(data.projectAuthors);
    if (data.projectScheduleType) setProjectScheduleType(data.projectScheduleType);
    setProjectTimezone(data.projectTimezone || 'America/New_York');
    if (data.projectSpecifiedTimes) setProjectSpecifiedTimes(data.projectSpecifiedTimes);
    if (data.projectRecurringConfig) setProjectRecurringConfig(data.projectRecurringConfig);
    if (data.projectCCEnabled !== undefined) setProjectCCEnabled(data.projectCCEnabled);
    if (data.projectCharactersEnabled !== undefined) setProjectCharactersEnabled(data.projectCharactersEnabled);
    if (data.projectCharacters !== undefined) setProjectCharacters(data.projectCharacters);
    if (data.projectSurveyUrl !== undefined) setProjectSurveyUrl(data.projectSurveyUrl);
    if (data.projectEnableVideoFeedback !== undefined) setProjectEnableVideoFeedback(data.projectEnableVideoFeedback);
    if (data.projectLanguages) {
      setProjectLanguages(data.projectLanguages);
      if (data.projectLanguages.length > 0) {
        setPreviewLanguage(data.projectLanguages[0]);
      }
    }
    if (data.projectButtonStyling) setProjectButtonStyling(data.projectButtonStyling);
    if (data.projectIcon) setProjectIcon(data.projectIcon);
    if (data.interfaceColors) setInterfaceColors(data.interfaceColors);
    if (data.projectTypography) setProjectTypography(data.projectTypography);
    if (data.projectGeofences) setProjectGeofences(data.projectGeofences);
    if (data.projectBarcodes) setProjectBarcodes(data.projectBarcodes);
    if (data.projectIBeacons) setProjectIBeacons(data.projectIBeacons);
    if (data.projectIBeaconUUID) setProjectIBeaconUUID(data.projectIBeaconUUID);
    if (data.localProjectDirectory) setLocalProjectDirectory(data.localProjectDirectory);
    if (data.version) setVersion(data.version);

    // Reset nodeIdCounter
    const allImportedNodes = data.acts ? data.acts.flatMap((a: any) => a.scenes.flatMap((s: any) => s.nodes || [])) : data.nodes || [];
    const maxId = allImportedNodes.reduce((max: number, node: Node) => {
      const idVal = parseInt(node.id) || 0;
      return Math.max(max, idVal);
    }, 0) || 0;
    nodeIdCounterRef.current = Math.max(maxId + 1, 1);
    setShowStartModal(false);
    setIsUnsaved(true);
    localStorage.setItem('weave_editor_session_active', 'true');
  };
  const sceneDurations = React.useMemo(() => {
    const durations: Record<string, number> = {};
    worldStructure.forEach(act => {
      act.scenes.forEach(scene => {
        const sceneNodes = nodes.filter(n => n.sceneId === scene.id);
        const maxCol = sceneNodes.length > 0 ? Math.max(...sceneNodes.map(n => n.columnIndex), 3) : 3;
        let total = 0;
        for (let i = 0; i <= maxCol; i++) {
          const nodesInCol = sceneNodes.filter(n => n.columnIndex === i);
          const longestDuration = nodesInCol.length > 0 ? Math.max(...nodesInCol.map(n => n.duration)) : 0;
          total += longestDuration;
        }
        durations[scene.id] = total;
      });
    });
    return durations;
  }, [nodes, worldStructure]);
  const currentSceneOffset = React.useMemo(() => {
    let offset = 0;
    for (const act of worldStructure) {
      for (const scene of act.scenes) {
        if (scene.id === currentSceneId) return offset;
        offset += sceneDurations[scene.id] || 0;
      }
    }
    return offset;
  }, [worldStructure, currentSceneId, sceneDurations]);
  const columns = React.useMemo(() => {
    const activeNodes = nodes.filter(n => n.sceneId === currentSceneId);
    const maxCol = activeNodes.length > 0 ? Math.max(...activeNodes.map(n => n.columnIndex), 3) : 3;
    const colData = [];
    let currentStartTime = currentSceneOffset;
    for (let i = 0; i <= maxCol; i++) {
      const nodesInCol = activeNodes.filter(n => n.columnIndex === i);
      const longestNode = nodesInCol.length > 0 ? nodesInCol.reduce((a, b) => a.duration > b.duration ? a : b) : null;
      const duration = longestNode ? longestNode.duration : 0;
      colData.push({
        index: i,
        startTime: currentStartTime,
        duration: duration,
        breakdown: longestNode ? {
          pauseBefore: (longestNode.audioPauseBefore || 0) / 1000,
          audioLength: longestNode.audioFileLength || 0,
          pauseAfter: (longestNode.audioHold || 0) / 1000
        } : null
      });
      currentStartTime += duration;
    }
    return colData;
  }, [nodes, currentSceneId, currentSceneOffset]);
  const formatDurationInUnits = (totalSeconds: number) => {
    const rounded = Math.floor(totalSeconds);
    const hrs = Math.floor(rounded / 3600);
    const mins = Math.floor(rounded % 3600 / 60);
    const secs = rounded % 60;
    const hStr = `${hrs} hour${hrs !== 1 ? 's' : ''}`;
    const mStr = `${mins} minute${mins !== 1 ? 's' : ''}`;
    const sStr = `${secs} second${secs !== 1 ? 's' : ''}`;
    return `${hStr}, ${mStr}, and ${sStr}`;
  };
  const formatWallClockTime = (offsetSeconds: number) => {
    if (!selectedRun) return '';
    const baselineDate = new Date(`${selectedRun.date}T${selectedRun.time}`);
    const targetDate = new Date(baselineDate.getTime() + offsetSeconds * 1000);
    return targetDate.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };
  const clockIconTimelineData = React.useMemo(() => {
    const sceneLength = sceneDurations[currentSceneId] || 0;
    const currentAct = worldStructure.find(act => act.scenes.some(scene => scene.id === currentSceneId));
    const actLength = currentAct ? currentAct.scenes.reduce((sum, s) => sum + (sceneDurations[s.id] || 0), 0) : 0;
    const projectLength = worldStructure.reduce((sum, act) => sum + act.scenes.reduce((sumScene, scene) => sumScene + (sceneDurations[scene.id] || 0), 0), 0);
    let actStartOffset = 0;
    if (currentAct) {
      for (const act of worldStructure) {
        if (act.id === currentAct.id) break;
        actStartOffset += act.scenes.reduce((sumScene, scene) => sumScene + (sceneDurations[scene.id] || 0), 0);
      }
    }
    return {
      sceneLength,
      actLength,
      projectLength,
      sceneStartOffset: currentSceneOffset,
      actStartOffset,
      currentAct
    };
  }, [worldStructure, currentSceneId, sceneDurations, currentSceneOffset]);
  React.useEffect(() => {
    setLoadedColumnMaxIndex(-1);
    let currentMax = -1;
    const interval = setInterval(() => {
      currentMax++;
      setLoadedColumnMaxIndex(currentMax);
      if (currentMax >= columns.length) {
        clearInterval(interval);
      }
    }, 75);
    return () => clearInterval(interval);
  }, [currentSceneId, columns.length]);
  const processedNodes = React.useMemo(() => {
    const activeNodes = nodes.filter(n => n.sceneId === currentSceneId);

    // Find the current active index and column
    const activeExecNode = activeNodes.find(n => n.id === activeNodeId);
    const activeColIndex = activeExecNode ? activeExecNode.columnIndex : -1;
    return activeNodes.map(node => {
      let status = NodeStatus.IDLE;
      if (node.id === activeNodeId) {
        status = NodeStatus.EXECUTING;
      } else if (node.columnIndex < activeColIndex) {
        status = NodeStatus.COMPLETED;
      } else if (node.columnIndex === activeColIndex) {
        // If in same column but not active, it's either completed (if we passed it) or pending
        // But since we only execute one per column now, the others in this column remain idle/pending
        status = NodeStatus.IDLE;
      } else {
        status = NodeStatus.PENDING;
      }

      // Calculate displaySlot for shifting preview
      let displaySlot = node.slotIndex;

      // Nodes only shift when actively dragging on top of an existing node (never on empty dropzones or right clicks).
      const activeDrop = draggingNodeId ? hoveredPos : null;
      if (activeDrop && activeDrop.col === node.columnIndex && node.id !== draggingNodeId) {
        const draggedIds = draggingNodeId ? selectedNodeIds.includes(draggingNodeId) ? selectedNodeIds : [draggingNodeId] : [];

        // Only shift if dragging on top of an existing node (excluding any nodes currently being dragged)
        const isTargetOccupied = activeNodes.some(n => n.columnIndex === activeDrop.col && n.slotIndex === activeDrop.slot && !draggedIds.includes(n.id));
        if (isTargetOccupied && node.slotIndex >= activeDrop.slot) {
          displaySlot += 1;
        }
      }
      const col = columns.find(c => c.index === node.columnIndex);
      const timecode = col ? col.startTime : 0;
      return {
        ...node,
        status,
        displaySlot,
        timecode
      };
    });
  }, [nodes, currentSceneId, activeNodeId, hoveredPos, contextMenu, draggingNodeId, columns, selectedNodeIds]);
  const activeProcessedNodes = React.useMemo(() => {
    return processedNodes.filter(n => n.columnIndex <= loadedColumnMaxIndex);
  }, [processedNodes, loadedColumnMaxIndex]);
  const workspaceHeight = React.useMemo(() => {
    const slots = activeProcessedNodes.map(n => Math.max(n.slotIndex, n.displaySlot));
    if (hoveredPos) slots.push(hoveredPos.slot);
    if (contextMenu && !contextMenu.nodeId && contextMenu.relativeY !== undefined) {
      slots.push(Math.max(0, Math.floor((contextMenu.relativeY - 32) / 140)));
    }
    const maxSlot = slots.length > 0 ? Math.max(...slots) : 5;
    return Math.max(1200, (maxSlot + 5) * 140 + 100);
  }, [activeProcessedNodes, hoveredPos, contextMenu]);
  const totalDuration = columns.reduce((acc, col) => acc + col.duration, 0);

  // Discrete Execution Engine (Deterministic Timing)
  useEffect(() => {
    let animationFrame: number;
    let nodeStartTime: number | null = null;
    const runNode = (nodeId: string) => {
      runNodeRef.current = runNode;
      if (!isPlayingRef.current) return;
      isWaitingOnInputRef.current = false;
      updateActiveNodeId(nodeId);
      setNodeProgress(0);

      // Clear any pre-existing decision for this specific node in a loopback
      setResolvedPaths(prev => {
        if (nodeId in prev) {
          const next = {
            ...prev
          };
          delete next[nodeId];
          return next;
        }
        return prev;
      });
      if (resolvedPathsRef.current[nodeId]) {
        const next = {
          ...resolvedPathsRef.current
        };
        delete next[nodeId];
        resolvedPathsRef.current = next;
      }
      const node = nodesRef.current.find(n => n.id === nodeId);
      if (!node) return;
      nodeStartTime = Tone.now();

      // Update background loop volume relative to base volume
      const currentScene = worldStructureRef.current.flatMap(a => a.scenes).find(s => s.id === currentSceneIdRef.current);
      const loopToPlay = currentScene && (projectLanguagesRef.current.length > 0 ? currentScene.backgroundLoops?.[previewLanguageRef.current] || currentScene.backgroundLoops?.[projectLanguagesRef.current[0]] || currentScene.backgroundLoop : currentScene.backgroundLoop);
      if (currentScene && loopToPlay && loopToPlay !== 'None') {
        const baseVol = currentScene.baseVolume ?? 100;
        const nodeAdj = node.backgroundVolume ?? 100;
        const targetVol = baseVol * nodeAdj / 100;
        toneManager.rampPlayerVolume(currentScene.id, targetVol, 1);
      }

      // Fire the audio with a delay if Pause Before is set
      const pauseBeforeSeconds = (node.audioPauseBefore || 0) / 1000;
      const audioLength = projectLanguagesRef.current.length > 0 ? node.audioFileLengths?.[previewLanguageRef.current] || node.audioFileLengths?.[projectLanguagesRef.current[0]] || node.audioFileLength || 0 : node.audioFileLength || 0;
      toneManager.play(node.id, 0, audioLength, false, 0, undefined, pauseBeforeSeconds);
      const totalDuration = pauseBeforeSeconds + audioLength + (node.audioHold || 0) / 1000;
      if (executionTimeoutRef.current) clearTimeout(executionTimeoutRef.current);
      executionTimeoutRef.current = setTimeout(() => {
        if (!isPlayingRef.current) return;

        // Resolve path
        let nextId: string | null = null;
        if (node.routingType === 'Assign Node') {
          nextId = node.routingConfig.assignedNodeId || null;
        } else if (node.routingType === 'Buttons') {
          // Check if user already picked a path
          nextId = resolvedPathsRef.current[node.id] || null;
          if (!nextId && node.routingConfig.waitForUserInput) {
            isWaitingOnInputRef.current = true;
            return;
          }

          // If no choice made, try to auto-advance if it's the last node or just pick first button
          if (!nextId && node.routingConfig.buttons?.length) {
            const firstBtnNodeId = node.routingConfig.buttons.find(b => b.nextNodeId)?.nextNodeId;
            if (firstBtnNodeId) nextId = firstBtnNodeId;
          }
        } else if (node.routingType === 'Variable') {
          const varName = node.routingConfig.variableName;
          const varValue = runtimeVariablesRef.current[varName || ''] || '';
          const mapping = node.routingConfig.variableMappings?.find(m => m && m.value === varValue);
          nextId = mapping?.nodeId || null;

          // Fallback to first mapping if no value match (optional, but better than nothing)
          if (!nextId && node.routingConfig.variableMappings?.length) {
            nextId = node.routingConfig.variableMappings[0].nodeId;
          }
        } else if (node.routingType === 'Photo') {
          nextId = resolvedPathsRef.current[node.id] || null;
          if (!nextId && node.routingConfig.photoNextNodeId) {
            nextId = node.routingConfig.photoNextNodeId;
          }
        } else if (node.routingType === 'Geofence') {
          // Use user-selected simulated option or default to a random valid option
          nextId = resolvedPathsRef.current[node.id] || null;
          if (!nextId) {
            const opts = [node.routingConfig.geofenceInsideNodeId, node.routingConfig.geofenceOutsideNodeId].filter(id => id);
            if (opts.length > 0) nextId = opts[Math.floor(Math.random() * opts.length)] as string;
          }
        } else if (node.routingType === 'iBeacon') {
          // Use user-selected simulated option or default to a random valid option
          nextId = resolvedPathsRef.current[node.id] || null;
          if (!nextId) {
            const opts = [node.routingConfig.iBeaconImmediateNodeId, node.routingConfig.iBeaconNearNodeId, node.routingConfig.iBeaconFarNodeId, node.routingConfig.iBeaconUnknownNodeId].filter(id => id);
            if (opts.length > 0) nextId = opts[Math.floor(Math.random() * opts.length)] as string;
          }
        } else if (node.routingType === 'Barcode') {
          nextId = resolvedPathsRef.current[node.id] || null;
          if (!nextId) {
            nextId = node.routingConfig.unknownBarcodeNodeId || null;
          }
        } else if (node.routingType === 'Wait for Scheduled Run') {
          // In the editor's live preview, we simulate that the scheduled time has arrived and jump directly to Act 1
          const act1 = worldStructureRef.current.find(a => a.id === 'act-1');
          if (act1 && act1.scenes.length > 0) {
            nextId = 'jump-to-act-1';
          }
        }
        if (nextId) {
          if (nextId === 'jump-to-act-1') {
            const currentScene = worldStructureRef.current.flatMap(a => a.scenes).find(s => s.id === currentSceneIdRef.current);
            if (currentScene && currentScene.backgroundLoop && currentScene.backgroundLoop !== 'None') {
              toneManager.rampPlayerVolume(currentScene.id, currentScene.baseVolume ?? 100, 1);
            }
            setCurrentActId('act-1');
            const act1 = worldStructureRef.current.find(a => a.id === 'act-1');
            setCurrentSceneId(act1!.scenes[0].id);
            setResolvedPaths({});
          } else if (nextId === 'next-scene') {
            // Restore background volume before scene change
            const currentScene = worldStructureRef.current.flatMap(a => a.scenes).find(s => s.id === currentSceneIdRef.current);
            if (currentScene && currentScene.backgroundLoop && currentScene.backgroundLoop !== 'None') {
              toneManager.rampPlayerVolume(currentScene.id, currentScene.baseVolume ?? 100, 1);
            }
            const actIndex = worldStructure.findIndex(a => a.id === currentActId);
            if (actIndex !== -1) {
              const act = worldStructure[actIndex];
              const sceneIndex = act.scenes.findIndex(s => s.id === currentSceneId);
              if (sceneIndex < act.scenes.length - 1) {
                setCurrentSceneId(act.scenes[sceneIndex + 1].id);
                setResolvedPaths({}); // Cleanup for new scene
              } else if (actIndex < worldStructure.length - 1) {
                const nextAct = worldStructure[actIndex + 1];
                setCurrentActId(nextAct.id);
                setCurrentSceneId(nextAct.scenes[0].id);
                setResolvedPaths({});
              } else {
                updateActiveNodeId(null);
                if (!projectSurveyUrlRef.current && !projectEnableVideoFeedbackRef.current) {
                  setIsPlaying(false);
                }
              }
            } else {
              updateActiveNodeId(null);
              if (!projectSurveyUrlRef.current && !projectEnableVideoFeedbackRef.current) {
                setIsPlaying(false);
              }
            }
          } else {
            runNode(nextId);
          }
        } else {
          // Restore background volume when ending sequence
          const currentScene = worldStructureRef.current.flatMap(a => a.scenes).find(s => s.id === currentSceneIdRef.current);
          if (currentScene && currentScene.backgroundLoop && currentScene.backgroundLoop !== 'None') {
            toneManager.rampPlayerVolume(currentScene.id, currentScene.baseVolume ?? 100, 1);
          }
          updateActiveNodeId(null);
          if (!projectSurveyUrlRef.current && !projectEnableVideoFeedbackRef.current) {
            setIsPlaying(false);
          }
        }
      }, totalDuration * 1000);
    };
    const updateProgress = () => {
      const currentActiveId = activeNodeIdRef.current;
      if (currentActiveId) {
        const node = nodesRef.current.find(n => n.id === currentActiveId);
        if (node && nodeStartTime) {
          const total = (node.audioFileLength || 0) + (node.audioHold || 0) / 1000;
          const elapsed = Math.max(0, Tone.now() - nodeStartTime);
          setNodeProgress(Math.min(1, elapsed / total));
        }
      } else {
        setNodeProgress(0);
      }
      animationFrame = requestAnimationFrame(updateProgress);
    };
    const startEngine = async () => {
      if (isPlaying) {
        await toneManager.start();
        await new Promise(resolve => setTimeout(resolve, 50));

        // Find the node at column 0 to start
        const startNode = nodesRef.current.find(n => n.sceneId === currentSceneId && n.columnIndex === 0);
        if (startNode) {
          runNode(startNode.id);
          updateProgress();
        }
      } else {
        toneManager.stopAll();
        if (executionTimeoutRef.current) clearTimeout(executionTimeoutRef.current);
        updateActiveNodeId(null);
        setNodeProgress(0);
        if (animationFrame) cancelAnimationFrame(animationFrame);
      }
    };
    startEngine();
    return () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      if (executionTimeoutRef.current) clearTimeout(executionTimeoutRef.current);
    };
  }, [isPlaying, currentSceneId]);

  // Audio loading logic for nodes
  useEffect(() => {
    const activeIds = new Set<string>();
    const defaultLang = projectLanguages[0];
    nodes.forEach(node => {
      const audioToLoad = projectLanguages.length > 0 ? node.audioFiles?.[previewLanguage] || node.audioFiles?.[defaultLang] || node.audioFile : node.audioFile;
      if (audioToLoad && audioToLoad !== 'None') {
        activeIds.add(node.id);
        const audioName = audioToLoad ? audioToLoad.split('/').pop() : audioToLoad;
        const isVocal = VOCAL_SAMPLE_FILES.some(f => f.name === audioName);
        const category = isVocal ? 'vocals' : 'music';
        toneManager.loadAudio(node.id, getMediaUrl(audioToLoad, category));
      } else {
        toneManager.removeAudio(node.id);
      }
    });

    // Also load background loops for acts and scenes
    worldStructure.forEach(act => {
      act.scenes.forEach(scene => {
        const loopToLoad = projectLanguages.length > 0 ? scene.backgroundLoops?.[previewLanguage] || scene.backgroundLoops?.[defaultLang] || scene.backgroundLoop : scene.backgroundLoop;
        if (loopToLoad && loopToLoad !== 'None') {
          activeIds.add(scene.id);
          toneManager.loadAudio(scene.id, getMediaUrl(loopToLoad, 'music'));
        } else {
          toneManager.removeAudio(scene.id);
        }
      });
    });

    // Cleanup orphaned players (e.g. from deleted nodes)
    toneManager.clearOrphanedPlayers(activeIds);
  }, [nodes, worldStructure, previewLanguage, projectLanguages]);

  // Handle scene background music
  useEffect(() => {
    if (!isPlaying || !currentScene) {
      return;
    }
    const loopFile = currentScene.backgroundLoop;
    if (loopFile && loopFile !== 'None') {
      const fadeInValue = currentScene.fadeInEnabled ? (currentScene.fadeIn || 0) / 1000 : 0;
      toneManager.play(currentScene.id, 0, undefined, true, fadeInValue, undefined);
      // Ensure it starts at the base volume
      toneManager.rampPlayerVolume(currentScene.id, currentScene.baseVolume ?? 100, 0);
    }
    return () => {
      if (currentScene) {
        const fadeOutValue = currentScene.fadeOutEnabled ? (currentScene.fadeOut || 0) / 1000 : 0;
        toneManager.stopAudio(currentScene.id, fadeOutValue);
      }
    };
  }, [isPlaying, currentSceneId, currentScene?.backgroundLoop, currentScene?.fadeIn, currentScene?.fadeInEnabled, currentScene?.fadeOut, currentScene?.fadeOutEnabled]);
  const selectedNode = processedNodes.find(n => n.id === selectedNodeId);
  useEffect(() => {
    if (selectedNode?.routingType === 'Barcode' && activeNodeTab === 'Display') {
      setActiveNodeTab('Audio');
    }
  }, [selectedNodeId, selectedNode?.routingType, activeNodeTab]);
  const getCoords = (nodeId: string) => {
    // If node is currently being dragged, use its relative drag coordinates
    if (draggingNodeState?.id === nodeId) {
      // draggingNodeState.x/y are relative to workspaceRef.
      // We need it relative to the inner container (which is offset by 32px padding)
      return {
        x: draggingNodeState.x - 32,
        y: draggingNodeState.y - 32
      };
    }
    const node = processedNodes.find(n => n.id === nodeId);
    if (!node) return {
      x: 0,
      y: 0
    };

    // Position relative to the inner workspace container
    // Columns after the first one (columnIndex > 0) have a 1px left border, so adjust offset accordingly
    const borderOffset = node.columnIndex > 0 ? 1 : 0;
    const x = node.columnIndex * 320 + borderOffset + 50;
    const y = node.displaySlot * 140 + 32;
    return {
      x,
      y
    };
  };
  const getNodeValidation = (node: Node): 'valid' | 'warning' | 'error' => {
    let audioStatus: 'valid' | 'warning' | 'error' = 'valid';
    if (projectLanguages.length > 0) {
      const defaultLang = projectLanguages[0];
      const defaultAudio = node.audioFiles?.[defaultLang] || node.audioFile;
      const hasDefault = !!(defaultAudio && defaultAudio !== 'None');
      const allPresent = projectLanguages.every((lang, idx) => {
        if (idx === 0) return hasDefault;
        const currentAudio = node.audioFiles?.[lang];
        return !!(currentAudio && currentAudio !== 'None');
      });
      if (!hasDefault) audioStatus = 'error';else if (!allPresent) audioStatus = 'warning';else audioStatus = 'valid';
    } else {
      audioStatus = node.audioFile && node.audioFile !== 'None' ? 'valid' : 'error';
    }
    let displayStatus: 'valid' | 'warning' | 'error' = 'valid';
    if (projectLanguages.length > 0) {
      const defaultLang = projectLanguages[0];
      const defaultDisplay = node.displayImages?.[defaultLang] || node.displayImage;
      const hasDefaultDisplay = !!(defaultDisplay && defaultDisplay !== 'None');
      const allDisplayPresent = projectLanguages.every((lang, idx) => {
        if (idx === 0) return hasDefaultDisplay;
        const currentDisplay = node.displayImages?.[lang];
        return !!(currentDisplay && currentDisplay !== 'None');
      });
      if (hasDefaultDisplay && !allDisplayPresent) displayStatus = 'warning';
    }
    let ccStatus: 'valid' | 'warning' = 'valid';
    if (projectCCEnabled) {
      if (projectLanguages.length > 0) {
        const anyMissingCC = projectLanguages.some((lang, idx) => {
          const currentAudio = idx === 0 ? node.audioFiles?.[lang] || node.audioFile : node.audioFiles?.[lang];
          const hasAudio = !!(currentAudio && currentAudio !== 'None');
          if (!hasAudio) return false;
          const currentCC = idx === 0 ? node.audioVttFiles?.[lang] || node.audioVttFile : node.audioVttFiles?.[lang];
          return !currentCC || currentCC === 'None';
        });
        if (anyMissingCC) ccStatus = 'warning';
      } else {
        const hasAudio = !!(node.audioFile && node.audioFile !== 'None');
        const hasCC = !!(node.audioVttFile && node.audioVttFile !== 'None');
        if (hasAudio && !hasCC) ccStatus = 'warning';
      }
    }
    let routingStatus: 'valid' | 'error' = 'error';
    if (node.routingType === 'Assign Node') {
      routingStatus = node.routingConfig.assignedNodeId ? 'valid' : 'error';
    } else if (node.routingType === 'Buttons') {
      routingStatus = node.routingConfig.buttons && node.routingConfig.buttons.length > 0 && node.routingConfig.buttons.some(b => b.nextNodeId) ? 'valid' : 'error';
    } else if (node.routingType === 'Variable') {
      routingStatus = node.routingConfig.variableMappings && node.routingConfig.variableMappings.some(m => m && m.nodeId) ? 'valid' : 'error';
    } else if (node.routingType === 'Geofence') {
      routingStatus = node.routingConfig.geofenceId && (node.routingConfig.geofenceInsideNodeId || node.routingConfig.geofenceOutsideNodeId) ? 'valid' : 'error';
    } else if (node.routingType === 'iBeacon') {
      routingStatus = node.routingConfig.iBeaconId && (node.routingConfig.iBeaconImmediateNodeId || node.routingConfig.iBeaconNearNodeId || node.routingConfig.iBeaconFarNodeId || node.routingConfig.iBeaconUnknownNodeId) ? 'valid' : 'error';
    } else if (node.routingType === 'Barcode') {
      routingStatus = node.routingConfig.barcodeRoutes && node.routingConfig.barcodeRoutes.some(r => r.barcodeId && r.nextNodeId) || node.routingConfig.unknownBarcodeNodeId ? 'valid' : 'error';
    } else if (node.routingType === 'Photo') {
      routingStatus = node.routingConfig.photoNextNodeId ? 'valid' : 'error';
    } else if (node.routingType === 'End' || node.routingType === 'Wait for Scheduled Run') {
      routingStatus = 'valid';
    }
    if (audioStatus === 'error' || routingStatus === 'error') return 'error';
    if (audioStatus === 'warning' || displayStatus === 'warning' || ccStatus === 'warning') return 'warning';
    return 'valid';
  };
  const getNodeOutOfSceneTarget = (node: Node) => {
    if (node.routingType === 'End') return null;
    const testTargetId = (id: string | undefined, labelPrefix: string) => {
      if (!id) return null;
      if (id === 'next-scene') {
        const nextDest = getNextSceneDestination(node);
        if (nextDest) {
          return {
            id: 'next-scene',
            label: labelPrefix ? `${labelPrefix}: Next Scene` : 'Next Scene',
            destination: nextDest
          };
        }
        return null;
      }
      const targetNode = nodes.find(n => n.id === id);
      if (targetNode && targetNode.sceneId !== node.sceneId) {
        const targetAct = worldStructure.find(a => a.scenes.some(s => s.id === targetNode.sceneId));
        const targetScene = targetAct?.scenes.find(s => s.id === targetNode.sceneId);
        return {
          id: targetNode.id,
          label: labelPrefix ? `${labelPrefix}: ${targetNode.code || targetNode.title}` : targetNode.code || targetNode.title,
          destination: {
            actId: targetAct?.id || '',
            actName: targetAct?.name || '',
            sceneId: targetNode.sceneId,
            sceneName: targetScene?.name || '',
            nodeId: targetNode.id,
            nodeCode: targetNode.code,
            nodeTitle: targetNode.title
          }
        };
      }
      return null;
    };
    const getNextSceneDestination = (sourceNode: Node) => {
      const actIndex = worldStructure.findIndex(a => a.id === currentActId);
      if (actIndex !== -1) {
        const act = worldStructure[actIndex];
        const sceneIndex = act.scenes.findIndex(s => s.id === currentSceneId);
        if (sceneIndex !== -1 && sceneIndex < act.scenes.length - 1) {
          const nextScene = act.scenes[sceneIndex + 1];
          return {
            actId: act.id,
            actName: act.name,
            sceneId: nextScene.id,
            sceneName: nextScene.name,
            nodeId: null,
            nodeCode: null,
            nodeTitle: 'First Node'
          };
        } else if (actIndex < worldStructure.length - 1) {
          const nextAct = worldStructure[actIndex + 1];
          const nextScene = nextAct.scenes[0];
          return {
            actId: nextAct.id,
            actName: nextAct.name,
            sceneId: nextScene.id,
            sceneName: nextScene.name,
            nodeId: null,
            nodeCode: null,
            nodeTitle: 'First Node'
          };
        }
      }
      return null;
    };
    if (node.routingType === 'Assign Node') {
      return testTargetId(node.routingConfig.assignedNodeId, '');
    } else if (node.routingType === 'Photo') {
      return testTargetId(node.routingConfig.photoNextNodeId, '');
    } else if (node.routingType === 'Buttons') {
      for (const b of node.routingConfig.buttons || []) {
        const res = testTargetId(b.nextNodeId, `Button "${b.label}"`);
        if (res) return res;
      }
    } else if (node.routingType === 'Variable') {
      for (const m of node.routingConfig.variableMappings || []) {
        if (m) {
          const res = testTargetId(m.nodeId, `Value "${m.value}"`);
          if (res) return res;
        }
      }
    } else if (node.routingType === 'Geofence') {
      const inside = testTargetId(node.routingConfig.geofenceInsideNodeId, 'Inside Geofence');
      if (inside) return inside;
      const outside = testTargetId(node.routingConfig.geofenceOutsideNodeId, 'Outside Geofence');
      if (outside) return outside;
    } else if (node.routingType === 'iBeacon') {
      const immediate = testTargetId(node.routingConfig.iBeaconImmediateNodeId, 'Immediate');
      if (immediate) return immediate;
      const near = testTargetId(node.routingConfig.iBeaconNearNodeId, 'Near');
      if (near) return near;
      const far = testTargetId(node.routingConfig.iBeaconFarNodeId, 'Far');
      if (far) return far;
      const unknown = testTargetId(node.routingConfig.iBeaconUnknownNodeId, 'Unknown');
      if (unknown) return unknown;
    } else if (node.routingType === 'Barcode') {
      for (const r of node.routingConfig.barcodeRoutes || []) {
        const bc = projectBarcodes?.find(b => b.id === r.barcodeId);
        const nameLabel = bc ? bc.name : 'Barcode';
        const res = testTargetId(r.nextNodeId, `Scan "${nameLabel}"`);
        if (res) return res;
      }
      const unknown = testTargetId(node.routingConfig.unknownBarcodeNodeId, 'Unknown Scan');
      if (unknown) return unknown;
    }
    return null;
  };
  const handleJumpToNode = (actId: string, sceneId: string, nodeId: string | null) => {
    if (actId) {
      setCurrentActId(actId);
    }
    setCurrentSceneId(sceneId);
    if (nodeId) {
      setSelectedNodeId(nodeId);
      setSelectedNodeIds([nodeId]);
    } else {
      const firstSceneNode = nodes.find(n => n.sceneId === sceneId);
      if (firstSceneNode) {
        setSelectedNodeId(firstSceneNode.id);
        setSelectedNodeIds([firstSceneNode.id]);
      } else {
        setSelectedNodeId(null);
        setSelectedNodeIds([]);
      }
    }
  };
  const [history, setHistory] = useState<any[]>([]);
  const [future, setFuture] = useState<any[]>([]);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isIssuesPanelOpen, setIsIssuesPanelOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const [preEditState, setPreEditState] = useState<any>(null);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const projectIssues = useMemo(() => {
    const tIssue = (key: string, params?: Record<string, string | number>) => {
      let translated = t(key);
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          translated = translated.replace(`{${k}}`, String(v));
        });
      }
      return translated;
    };

    const issues: {
      type: 'error' | 'warning';
      category: 'project' | 'act' | 'scene' | 'node' | 'style';
      actId: string;
      sceneId: string;
      nodeId: string;
      nodeCode: string;
      nodeTitle: string;
      text: string;
    }[] = [];

    // 1. Project-wide checks
    if (!projectAccessCode || projectAccessCode.trim() === '') {
      issues.push({
        type: 'error',
        category: 'project',
        actId: '',
        sceneId: '',
        nodeId: '',
        nodeCode: 'PROJ',
        nodeTitle: 'Project Settings',
        text: tIssue('issue.access_code_missing')
      });
    }
    if (!projectAuthors || projectAuthors.trim() === '') {
      issues.push({
        type: 'warning',
        category: 'project',
        actId: '',
        sceneId: '',
        nodeId: '',
        nodeCode: 'PROJ',
        nodeTitle: 'Project Settings',
        text: tIssue('issue.no_authors')
      });
    }
    projectGeofences.forEach(gf => {
      if (gf.name && (!gf.json || gf.json.trim() === '')) {
        issues.push({
          type: 'error',
          category: 'project',
          actId: '',
          sceneId: '',
          nodeId: '',
          nodeCode: 'PROJ',
          nodeTitle: 'Target Routing: Geofence',
          text: tIssue('issue.geofence_no_json', { name: gf.name || '' })
        });
      }
    });

    // Validate Geofences for any empty fields
    projectGeofences.forEach((gf, idx) => {
      const isNameEmpty = !gf.name || gf.name.trim() === '';
      const isJsonEmpty = !gf.json || gf.json.trim() === '';
      if (isNameEmpty || isJsonEmpty) {
        issues.push({
          type: 'error',
          category: 'project',
          actId: '',
          sceneId: '',
          nodeId: '',
          nodeCode: 'PROJ',
          nodeTitle: 'Geofence Integration',
          text: tIssue('issue.geofence_empty_fields', {
            num: idx + 1,
            name: gf.name || t('ui.unnamed'),
            fields: [isNameEmpty ? t('ui.name') : '', isJsonEmpty ? t('ui.geojson_payload') : ''].filter(Boolean).join(', ')
          })
        });
      }
    });

    // Validate iBeacons
    projectIBeacons.forEach((beacon, idx) => {
      const isNameEmpty = !beacon.name || beacon.name.trim() === '';
      const isMajorEmpty = beacon.major === undefined || beacon.major === null || typeof beacon.major !== 'number' || isNaN(beacon.major);
      const isMinorEmpty = beacon.minor === undefined || beacon.minor === null || typeof beacon.minor !== 'number' || isNaN(beacon.minor);
      if (isNameEmpty || isMajorEmpty || isMinorEmpty) {
        issues.push({
          type: 'error',
          category: 'project',
          actId: '',
          sceneId: '',
          nodeId: '',
          nodeCode: 'PROJ',
          nodeTitle: 'iBeacon Integration',
          text: tIssue('issue.ibeacon_empty_fields', {
            num: idx + 1,
            name: beacon.name || t('ui.unnamed'),
            fields: [isNameEmpty ? t('ui.name') : '', isMajorEmpty ? t('ui.major') : '', isMinorEmpty ? t('ui.minor') : ''].filter(Boolean).join(', ')
          })
        });
      }
    });

    // Validate iBeacon UUID Format (canonical 128-bit)
    if (projectIBeacons.length > 0 || projectIBeaconUUID && projectIBeaconUUID.trim() !== '') {
      const isUuidEmpty = !projectIBeaconUUID || projectIBeaconUUID.trim() === '';
      const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
      if (isUuidEmpty) {
        issues.push({
          type: 'error',
          category: 'project',
          actId: '',
          sceneId: '',
          nodeId: '',
          nodeCode: 'PROJ',
          nodeTitle: 'iBeacon UUID Configuration',
          text: tIssue('issue.ibeacon_uuid_empty')
        });
      } else if (!uuidRegex.test(projectIBeaconUUID)) {
        issues.push({
          type: 'error',
          category: 'project',
          actId: '',
          sceneId: '',
          nodeId: '',
          nodeCode: 'PROJ',
          nodeTitle: 'iBeacon UUID Configuration',
          text: tIssue('issue.ibeacon_uuid_invalid')
        });
      }
    }

    // Validate Barcodes
    projectBarcodes.forEach((barcode, idx) => {
      const isNameEmpty = !barcode.name || barcode.name.trim() === '';
      const isValueEmpty = !barcode.value || barcode.value.trim() === '';
      if (isNameEmpty || isValueEmpty) {
        issues.push({
          type: 'error',
          category: 'project',
          actId: '',
          sceneId: '',
          nodeId: '',
          nodeCode: 'PROJ',
          nodeTitle: 'Barcode Integration',
          text: tIssue('issue.barcode_empty_fields', {
            num: idx + 1,
            name: barcode.name || t('ui.unnamed'),
            fields: [isNameEmpty ? t('ui.friendly_name') : '', isValueEmpty ? t('ui.payload_string') : ''].filter(Boolean).join(', ')
          })
        });
      }
    });

    // 2. Act and Scene checks
    worldStructure.filter(act => projectScheduleType !== 'User initiated' || act.id !== 'prelude').forEach(act => {
      // Act Settings Display Media
      if (projectLanguages.length > 0) {
        const defaultLang = projectLanguages[0];
        const defaultActDisplay = act.displayImages?.[defaultLang] || act.displayImage;
        if (defaultActDisplay && defaultActDisplay !== 'None') {
          projectLanguages.slice(1).forEach(lang => {
            const currentActDisplay = act.displayImages?.[lang];
            if (!currentActDisplay || currentActDisplay === 'None') {
              issues.push({
                type: 'warning',
                category: 'act',
                actId: act.id,
                sceneId: '',
                nodeId: '',
                nodeCode: `ACT-${act.id.split('-')[1] || act.id}`,
                nodeTitle: act.name,
                text: tIssue('issue.missing_act_media', { lang })
              });
            }
          });
        }
      }
      act.scenes.forEach(scene => {
        // Scene Settings Display Media
        if (projectLanguages.length > 0) {
          const defaultLang = projectLanguages[0];
          const defaultSceneDisplay = scene.displayImages?.[defaultLang] || scene.displayImage;
          if (defaultSceneDisplay && defaultSceneDisplay !== 'None') {
            projectLanguages.slice(1).forEach(lang => {
              const currentSceneDisplay = scene.displayImages?.[lang];
              if (!currentSceneDisplay || currentSceneDisplay === 'None') {
                issues.push({
                  type: 'warning',
                  category: 'scene',
                  actId: act.id,
                  sceneId: scene.id,
                  nodeId: '',
                  nodeCode: `SCN-${scene.id.split('-').slice(-1)[0] || scene.id}`,
                  nodeTitle: scene.name,
                  text: tIssue('issue.missing_scene_media', { lang })
                });
              }
            });
          }

          // Scene Background Loop
          const defaultLoop = scene.backgroundLoops?.[defaultLang] || scene.backgroundLoop;
          if (!defaultLoop || defaultLoop === 'None') {
            issues.push({
              type: 'error',
              category: 'scene',
              actId: act.id,
              sceneId: scene.id,
              nodeId: '',
              nodeCode: `SCN-${scene.id.split('-').slice(-1)[0] || scene.id}`,
              nodeTitle: scene.name,
              text: tIssue('issue.no_bg_loop', { lang: defaultLang })
            });
          } else {
            projectLanguages.slice(1).forEach(lang => {
              const currentLoop = scene.backgroundLoops?.[lang];
              if (!currentLoop || currentLoop === 'None') {
                issues.push({
                  type: 'warning',
                  category: 'scene',
                  actId: act.id,
                  sceneId: scene.id,
                  nodeId: '',
                  nodeCode: `SCN-${scene.id.split('-').slice(-1)[0] || scene.id}`,
                  nodeTitle: scene.name,
                  text: tIssue('issue.missing_bg_loop', { lang })
                });
              }
            });
          }
        } else {
          if (!scene.backgroundLoop || scene.backgroundLoop === 'None') {
            issues.push({
              type: 'error',
              category: 'scene',
              actId: act.id,
              sceneId: scene.id,
              nodeId: '',
              nodeCode: `SCN-${scene.id.split('-').slice(-1)[0] || scene.id}`,
              nodeTitle: scene.name,
              text: tIssue('issue.no_bg_loop_generic')
            });
          }
        }

        // Step 1 of a Scene check (Step 1 corresponds to columnIndex === 0)
        const sceneNodes = nodes.filter(n => n.sceneId === scene.id);
        const hasStep1Node = sceneNodes.some(n => n.columnIndex === 0);
        if (!hasStep1Node) {
          issues.push({
            type: 'error',
            category: 'scene',
            actId: act.id,
            sceneId: scene.id,
            nodeId: '',
            nodeCode: `SCN-${scene.id.split('-').slice(-1)[0] || scene.id}`,
            nodeTitle: scene.name,
            text: tIssue('issue.step1_no_node')
          });
        }
      });
    });

    // 3. Node checks
    nodes.forEach(node => {
      // Find the scene and act for this node
      const sceneId = node.sceneId;
      const act = worldStructure.find(a => a.scenes.some(s => s.id === sceneId));
      const actId = act ? act.id : '';
      if (actId === 'prelude' && projectScheduleType === 'User initiated') {
        return;
      }

      // Check for failed audio previews
      const failedFilesForThisNode: string[] = [];
      if (node.audioFile && node.audioFile !== 'None' && failedAudioFiles.includes(node.audioFile)) {
        failedFilesForThisNode.push(node.audioFile);
      }
      if (node.audioFiles) {
        (Object.values(node.audioFiles) as string[]).forEach(val => {
          if (val && val !== 'None' && failedAudioFiles.includes(val) && !failedFilesForThisNode.includes(val)) {
            failedFilesForThisNode.push(val);
          }
        });
      }
      failedFilesForThisNode.forEach(failedFilename => {
        issues.push({
          type: 'error',
          category: 'node',
          actId: actId,
          sceneId: sceneId,
          nodeId: node.id,
          nodeCode: node.code,
          nodeTitle: node.title,
          text: tIssue('issue.failed_to_load', { filename: failedFilename })
        });
      });
      if (projectLanguages.length > 0) {
        const defaultLang = projectLanguages[0];
        const defaultAudio = node.audioFiles?.[defaultLang] || node.audioFile;
        const hasDefault = !!(defaultAudio && defaultAudio !== 'None');
        if (!hasDefault) {
          issues.push({
            type: 'error',
            category: 'node',
            actId: actId,
            sceneId: sceneId,
            nodeId: node.id,
            nodeCode: node.code,
            nodeTitle: node.title,
            text: tIssue('issue.missing_audio_lang', { lang: defaultLang })
          });
        } else {
          projectLanguages.forEach((lang, idx) => {
            if (idx === 0) return;
            const currentAudio = node.audioFiles?.[lang];
            if (!(currentAudio && currentAudio !== 'None')) {
              issues.push({
                type: 'warning',
                category: 'node',
                actId,
                sceneId,
                nodeId: node.id,
                nodeCode: node.code,
                nodeTitle: node.title,
                text: tIssue('issue.missing_audio_lang', { lang })
              });
            }
          });
        }
      } else {
        if (!(node.audioFile && node.audioFile !== 'None')) {
          issues.push({
            type: 'error',
            category: 'node',
            actId: actId,
            sceneId: sceneId,
            nodeId: node.id,
            nodeCode: node.code,
            nodeTitle: node.title,
            text: tIssue('issue.missing_audio')
          });
        }
      }
      if (projectLanguages.length > 0) {
        const defaultLang = projectLanguages[0];
        const defaultDisplay = node.displayImages?.[defaultLang] || node.displayImage;
        const hasDefaultDisplay = !!(defaultDisplay && defaultDisplay !== 'None');
        if (hasDefaultDisplay) {
          projectLanguages.forEach((lang, idx) => {
            if (idx === 0) return;
            const currentDisplay = node.displayImages?.[lang];
            if (!(currentDisplay && currentDisplay !== 'None')) {
              issues.push({
                type: 'warning',
                category: 'node',
                actId: actId,
                sceneId: sceneId,
                nodeId: node.id,
                nodeCode: node.code,
                nodeTitle: node.title,
                text: tIssue('issue.missing_display_lang', { lang })
              });
            }
          });
        }
      }

      // Check for audio length mismatch across different languages
      if (projectLanguages.length > 0) {
        const defaultLang = projectLanguages[0];
        const defaultLength = node.audioFileLengths?.[defaultLang] || node.audioFileLength || 0;
        projectLanguages.forEach((lang, idx) => {
          if (idx === 0) return;
          const currentAudio = node.audioFiles?.[lang];
          if (currentAudio && currentAudio !== 'None') {
            const currentLength = node.audioFileLengths?.[lang] || 0;
            if (currentLength > 0 && defaultLength > 0 && Math.abs(currentLength - defaultLength) > 0.1) {
              issues.push({
                type: 'error',
                category: 'node',
                actId: actId,
                sceneId: sceneId,
                nodeId: node.id,
                nodeCode: node.code,
                nodeTitle: node.title,
                text: tIssue('issue.audio_length_mismatch', { lang, current: currentLength, default: defaultLength })
              });
            }
          }
        });
      }
      if (projectCCEnabled) {
        if (projectLanguages.length > 0) {
          projectLanguages.forEach((lang, idx) => {
            const currentAudio = idx === 0 ? node.audioFiles?.[lang] || node.audioFile : node.audioFiles?.[lang];
            const hasAudio = !!(currentAudio && currentAudio !== 'None');
            if (hasAudio) {
              const currentCC = idx === 0 ? node.audioVttFiles?.[lang] || node.audioVttFile : node.audioVttFiles?.[lang];
              if (!currentCC || currentCC === 'None') {
                issues.push({
                  type: 'warning',
                  category: 'node',
                  actId: actId,
                  sceneId: sceneId,
                  nodeId: node.id,
                  nodeCode: node.code,
                  nodeTitle: node.title,
                  text: tIssue('issue.missing_cc_lang', { lang })
                });
              }
            }
          });
        } else {
          const hasAudio = !!(node.audioFile && node.audioFile !== 'None');
          if (hasAudio) {
            const hasCC = !!(node.audioVttFile && node.audioVttFile !== 'None');
            if (!hasCC) {
              issues.push({
                type: 'warning',
                category: 'node',
                actId: actId,
                sceneId: sceneId,
                nodeId: node.id,
                nodeCode: node.code,
                nodeTitle: node.title,
                text: tIssue('issue.missing_cc')
              });
            }
          }
        }
      }
      if (node.routingType === 'Assign Node') {
        if (!node.routingConfig.assignedNodeId) {
          issues.push({
            type: 'error',
            category: 'node',
            actId: actId,
            sceneId: sceneId,
            nodeId: node.id,
            nodeCode: node.code,
            nodeTitle: node.title,
            text: tIssue('issue.missing_routing')
          });
        }
      } else if (node.routingType === 'Buttons') {
        if (!(node.routingConfig.buttons && node.routingConfig.buttons.length > 0 && node.routingConfig.buttons.some(b => b.nextNodeId))) {
          issues.push({
            type: 'error',
            category: 'node',
            actId: actId,
            sceneId: sceneId,
            nodeId: node.id,
            nodeCode: node.code,
            nodeTitle: node.title,
            text: tIssue('issue.missing_routing')
          });
        }
      } else if (node.routingType === 'Variable') {
        if (!(node.routingConfig.variableMappings && node.routingConfig.variableMappings.some(m => m && m.nodeId))) {
          issues.push({
            type: 'error',
            category: 'node',
            actId: actId,
            sceneId: sceneId,
            nodeId: node.id,
            nodeCode: node.code,
            nodeTitle: node.title,
            text: tIssue('issue.missing_routing')
          });
        }
      } else if (node.routingType === 'Geofence') {
        if (!node.routingConfig.geofenceId || !node.routingConfig.geofenceInsideNodeId && !node.routingConfig.geofenceOutsideNodeId) {
          issues.push({
            type: 'error',
            category: 'node',
            actId: actId,
            sceneId: sceneId,
            nodeId: node.id,
            nodeCode: node.code,
            nodeTitle: node.title,
            text: tIssue('issue.missing_target_routing')
          });
        }
      } else if (node.routingType === 'iBeacon') {
        if (!node.routingConfig.iBeaconId || !node.routingConfig.iBeaconImmediateNodeId && !node.routingConfig.iBeaconNearNodeId && !node.routingConfig.iBeaconFarNodeId && !node.routingConfig.iBeaconUnknownNodeId) {
          issues.push({
            type: 'error',
            category: 'node',
            actId: actId,
            sceneId: sceneId,
            nodeId: node.id,
            nodeCode: node.code,
            nodeTitle: node.title,
            text: tIssue('issue.missing_target_routing')
          });
        }
      } else if (node.routingType === 'Barcode') {
        const hasValidRoutes = node.routingConfig.barcodeRoutes && node.routingConfig.barcodeRoutes.some(r => r.barcodeId && r.nextNodeId);
        if (!hasValidRoutes && !node.routingConfig.unknownBarcodeNodeId) {
          issues.push({
            type: 'error',
            category: 'node',
            actId: actId,
            sceneId: sceneId,
            nodeId: node.id,
            nodeCode: node.code,
            nodeTitle: node.title,
            text: tIssue('issue.missing_target_routing')
          });
        }
      } else if (node.routingType === 'Wait for Scheduled Run') {
        const preludeAct = worldStructure.find(a => a.id === 'prelude');
        const lastPreludeScene = preludeAct?.scenes && preludeAct.scenes.length > 0 ? preludeAct.scenes[preludeAct.scenes.length - 1] : null;
        let isValid = false;
        if (lastPreludeScene && sceneId === lastPreludeScene.id) {
          const sceneNodes = nodes.filter(n => n.sceneId === sceneId);
          const maxColInScene = sceneNodes.length > 0 ? Math.max(...sceneNodes.map(n => n.columnIndex)) : -1;
          if (node.columnIndex === maxColInScene) {
            isValid = true;
          }
        }
        if (!isValid) {
          issues.push({
            type: 'warning',
            category: 'node',
            actId: actId,
            sceneId: sceneId,
            nodeId: node.id,
            nodeCode: node.code,
            nodeTitle: node.title,
            text: tIssue('issue.wait_scheduled_invalid')
          });
        }
      }
      if (!node.description || node.description.trim() === '') {
        issues.push({
          type: 'warning',
          category: 'node',
          actId: actId,
          sceneId: sceneId,
          nodeId: node.id,
          nodeCode: node.code,
          nodeTitle: node.title,
          text: tIssue('issue.empty_description')
        });
      }
    });
    return issues.sort((a, b) => {
      if (a.type === b.type) return 0;
      return a.type === 'error' ? -1 : 1;
    });
  }, [worldStructure, projectLanguages, nodes, projectAccessCode, projectAuthors, projectGeofences, projectBarcodes, projectIBeacons, failedAudioFiles, projectScheduleType]);
  const captureState = (label: string, details?: string) => {
    const state = {
      nodes: JSON.parse(JSON.stringify(nodes)),
      worldStructure: JSON.parse(JSON.stringify(worldStructure)),
      projectName,
      projectDescription,
      currentActId,
      currentSceneId,
      label,
      details,
      timestamp: new Date().toLocaleTimeString()
    };
    return state;
  };
  const recordChange = (label: string, details?: string) => {
    const state = captureState(label, details);
    setHistory(prev => [state, ...prev].slice(0, 50));
    setFuture([]);
  };
  const beginChange = (label: string, details?: string) => {
    if (!preEditState) {
      setPreEditState(captureState(label, details));
    }
  };
  const endChange = () => {
    if (preEditState) {
      setHistory(prev => [preEditState, ...prev].slice(0, 50));
      setFuture([]);
      setPreEditState(null);
    }
  };
  const undo = () => {
    if (history.length === 0) return;
    const currentState = captureState("Redo State");
    const [previousState, ...remainingHistory] = history;
    setFuture(prev => [currentState, ...prev]);
    setHistory(remainingHistory);

    // Restore state
    setNodes(previousState.nodes);
    setWorldStructure(previousState.worldStructure);
    setProjectName(previousState.projectName);
    setProjectDescription(previousState.projectDescription);
    setCurrentActId(previousState.currentActId);
    setCurrentSceneId(previousState.currentSceneId);
  };
  const redo = () => {
    if (future.length === 0) return;
    const currentState = captureState("Undo State");
    const [nextState, ...remainingFuture] = future;
    setHistory(prev => [currentState, ...prev]);
    setFuture(remainingFuture);

    // Restore state
    setNodes(nextState.nodes);
    setWorldStructure(nextState.worldStructure);
    setProjectName(nextState.projectName);
    setProjectDescription(nextState.projectDescription);
    setCurrentActId(nextState.currentActId);
    setCurrentSceneId(nextState.currentSceneId);
  };
  useEffect(() => {
    if (selectedNodeId && selectedNodeIds.length === 1 && selectedNodeIds[0] === selectedNodeId) {
      // Ensure the node actually belongs to the current scene/act before recording
      const nodeExistsInScene = nodes.some(n => n.id === selectedNodeId && n.sceneId === currentSceneId);
      if (!nodeExistsInScene) return;
      const currentHistory = selectionHistoryRef.current;
      const currentIdx = historyIndexRef.current;
      const currentEntry = currentHistory[currentIdx];
      const isSameAsCurrentIndex = currentEntry?.nodeId === selectedNodeId && currentEntry?.sceneId === currentSceneId;
      const newHistory = currentHistory.slice(currentIdx);
      const isSameAsMostRecent = newHistory[0]?.nodeId === selectedNodeId && newHistory[0]?.sceneId === currentSceneId;
      if (!isSameAsCurrentIndex && !isSameAsMostRecent) {
        setSelectionHistory([{
          nodeId: selectedNodeId,
          sceneId: currentSceneId,
          actId: currentActId
        }, ...newHistory].slice(0, 10));
        setHistoryIndex(0);
      }
    }
  }, [selectedNodeId, selectedNodeIds, currentSceneId, currentActId, nodes]);
  const navigateHistory = (direction: 'back' | 'forward') => {
    if (direction === 'back') {
      if (historyIndex < selectionHistory.length - 1) {
        const nextIndex = historyIndex + 1;
        const entry = selectionHistory[nextIndex];
        setHistoryIndex(nextIndex);
        if (entry.actId !== currentActId) setCurrentActId(entry.actId);
        if (entry.sceneId !== currentSceneId) setCurrentSceneId(entry.sceneId);
        setSelectedNodeId(entry.nodeId);
        setSelectedNodeIds([entry.nodeId]);
      }
    } else {
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        const entry = selectionHistory[nextIndex];
        setHistoryIndex(nextIndex);
        if (entry.actId !== currentActId) setCurrentActId(entry.actId);
        if (entry.sceneId !== currentSceneId) setCurrentSceneId(entry.sceneId);
        setSelectedNodeId(entry.nodeId);
        setSelectedNodeIds([entry.nodeId]);
      }
    }
  };
  const handleDeleteNode = (nodeId: string) => {
    let idsToDelete = [nodeId];
    if (selectedNodeIds.includes(nodeId)) {
      idsToDelete = selectedNodeIds;
    }
    const nodesToDelete = nodes.filter(n => idsToDelete.includes(n.id) && n.sceneId === currentSceneId);
    if (nodesToDelete.length === 0) return;
    if (nodesToDelete.length > 1) {
      recordChange("Delete Nodes", `Removed ${nodesToDelete.length} nodes`);
    } else {
      recordChange("Delete Node", `Removed node ${nodesToDelete[0].code}: ${nodesToDelete[0].title}`);
    }
    setIsUnsaved(true);
    setNodes(prev => prev.filter(n => !nodesToDelete.some(del => del.id === n.id)));
    if (selectedNodeId && idsToDelete.includes(selectedNodeId)) {
      setSelectedNodeId(null);
    }
    setSelectedNodeIds([]);
    setContextMenu(null);
  };
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsHistoryModalOpen(false);
        setIsIssuesPanelOpen(false);
        setIsTargetRoutingOpen(false);
        setIsAppearanceOpen(false);
        setIsProjectSettingsOpen(false);
        setIsVariablesModalOpen(false);
        setIsHierarchyModalOpen(false);
        setEditingEntity(null);
        setIsSearchOpen(false);
        return;
      }
      const isCmdOrCtrl = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();

      // Check if user is typing in any input or textarea
      const target = e.target as HTMLElement;
      const isInputActive = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (isCmdOrCtrl && !isInputActive) {
        if (key === 'c') {
          e.preventDefault();
          const targetNodeId = (selectedNodeIds.length > 0 ? selectedNodeIds[0] : selectedNodeId) || hoveredNodeId;
          if (targetNodeId) copyNode(targetNodeId);
          return;
        } else if (key === 'x') {
          e.preventDefault();
          const targetNodeId = (selectedNodeIds.length > 0 ? selectedNodeIds[0] : selectedNodeId) || hoveredNodeId;
          if (targetNodeId) cutNode(targetNodeId);
          return;
        } else if (key === 'v') {
          e.preventDefault();
          if (hoveredPos) {
            const prevHoveredPos = hoveredPos;
            pasteNode(prevHoveredPos.col, prevHoveredPos.slot);
          } else if (contextMenu) {
            const slotIndex = contextMenu.relativeY !== undefined ? Math.max(0, Math.floor((contextMenu.relativeY - 32) / 140)) : 0;
            pasteNode(contextMenu.colIndex, slotIndex);
          }
          return;
        } else if (key === 'h') {
          e.preventDefault();
          setIsHistoryModalOpen(prev => !prev);
          return;
        } else if (key === 'i') {
          e.preventDefault();
          setIsIssuesPanelOpen(prev => !prev);
          return;
        } else if (key === 't') {
          e.preventDefault();
          setIsTargetRoutingOpen(prev => !prev);
          return;
        } else if (key === 'a') {
          e.preventDefault();
          setIsAppearanceOpen(prev => !prev);
          return;
        } else if (key === 'p') {
          e.preventDefault();
          setIsProjectSettingsOpen(prev => !prev);
          return;
        } else if (key === 'e') {
          e.preventDefault();
          handleExport();
          return;
        } else if (key === 'r') {
          e.preventDefault();
          setIsPlaying(prev => !prev);
          return;
        }
      }
      if (!isInputActive && e.key === 'Delete') {
        const targetNodeId = selectedNodeIds[0] || selectedNodeId;
        if (targetNodeId) {
          e.preventDefault();
          handleDeleteNode(targetNodeId);
        }
      }
      const isZ = key === 'z';
      const isY = key === 'y';
      const isS = key === 's';
      const isComma = e.key === ',';
      const isPeriod = e.key === '.';
      const isShift = e.shiftKey;
      if (isCmdOrCtrl) {
        if (isZ) {
          e.preventDefault();
          if (isShift) {
            redo();
          } else {
            undo();
          }
        } else if (isY) {
          e.preventDefault();
          redo();
        } else if (isS && !isInputActive) {
          e.preventDefault();
          setIsSearchOpen(true);
        } else if (isComma) {
          e.preventDefault();
          navigateHistory('back');
        } else if (isPeriod) {
          e.preventDefault();
          navigateHistory('forward');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [history, future, nodes, worldStructure, projectName, projectDescription, selectionHistory, historyIndex, currentActId, currentSceneId, setIsHistoryModalOpen, setIsIssuesPanelOpen, setIsVariablesModalOpen, setIsTargetRoutingOpen, setIsAppearanceOpen, setIsProjectSettingsOpen, setIsHierarchyModalOpen, setEditingEntity, setIsSearchOpen, selectedNodeId, selectedNodeIds, handleDeleteNode, handleExport, setIsPlaying, hoveredPos, contextMenu, clipboardNodes, hoveredNodeId]);
  const updateEntity = (type: 'act' | 'scene', id: string, updates: Partial<Act | Scene>) => {
    setIsUnsaved(true);
    setWorldStructure(prev => prev.map(act => {
      if (type === 'act' && act.id === id) return {
        ...act,
        ...(updates as Partial<Act>)
      };
      if (type === 'scene' && act.scenes.some(s => s.id === id)) {
        return {
          ...act,
          scenes: act.scenes.map(s => s.id === id ? {
            ...s,
            ...(updates as Partial<Scene>)
          } : s)
        };
      }
      return act;
    }));
  };
  const updateNode = (id: string, updates: Partial<Node>) => {
    setIsUnsaved(true);
    setNodes(prev => prev.map(n => {
      if (n.id === id) {
        const newNode = {
          ...n,
          ...updates
        };
        if (updates.audioFileLength !== undefined || updates.audioHold !== undefined || updates.audioPauseBefore !== undefined) {
          newNode.duration = (newNode.audioPauseBefore || 0) / 1000 + (newNode.audioFileLength || 0) + (newNode.audioHold || 0) / 1000;
        }
        return newNode;
      }
      return n;
    }));
  };
  const copyNode = (nodeId: string) => {
    let idsToCopy = [nodeId];
    if (selectedNodeIds.includes(nodeId)) {
      idsToCopy = selectedNodeIds;
    }
    const nodesToCopy = nodes.filter(n => idsToCopy.includes(n.id) && n.sceneId === currentSceneId);
    if (nodesToCopy.length > 0) {
      setClipboardNodes(nodesToCopy);
      setContextMenu(null);
    }
  };
  const cutNode = (nodeId: string) => {
    let idsToCut = [nodeId];
    if (selectedNodeIds.includes(nodeId)) {
      idsToCut = selectedNodeIds;
    }
    const nodesToCut = nodes.filter(n => idsToCut.includes(n.id) && n.sceneId === currentSceneId);
    if (nodesToCut.length > 0) {
      setClipboardNodes(nodesToCut);
    }
    handleDeleteNode(nodeId);
    setContextMenu(null);
  };
  const duplicateNode = (nodeId: string) => {
    let idsToDuplicate = [nodeId];
    if (selectedNodeIds.includes(nodeId)) {
      idsToDuplicate = selectedNodeIds;
    }
    const sourceNodes = nodes.filter(n => idsToDuplicate.includes(n.id) && n.sceneId === currentSceneId).sort((a, b) => a.columnIndex - b.columnIndex || a.slotIndex - b.slotIndex);
    if (sourceNodes.length === 0) return;
    if (sourceNodes.some(n => n.columnIndex === 0)) {
      alert("Step 1 cannot have more than one node.");
      setContextMenu(null);
      return;
    }
    recordChange(`Duplicate Node`, `Duplicated ${sourceNodes.length > 1 ? sourceNodes.length + " nodes" : "node " + sourceNodes[0].code}`);
    setIsUnsaved(true);
    setContextMenu(null);
    const idMap: Record<string, string> = {};
    const newIdList: string[] = [];
    sourceNodes.forEach(sourceNode => {
      const id = String(nodeIdCounterRef.current);
      nodeIdCounterRef.current += 1;
      idMap[sourceNode.id] = id;
      newIdList.push(id);
    });
    setNodes(prev => {
      let newNodes = [...prev];
      sourceNodes.forEach((sourceNode, idx) => {
        const id = newIdList[idx];
        const nextSlotIndex = sourceNode.slotIndex + 1;

        // Shift nodes down
        newNodes = newNodes.map(n => {
          if (n.sceneId === currentSceneId && n.columnIndex === sourceNode.columnIndex && n.slotIndex >= nextSlotIndex) {
            return {
              ...n,
              slotIndex: n.slotIndex + 1
            };
          }
          return n;
        });
        const newNode: Node = {
          ...sourceNode,
          id,
          sceneId: currentSceneId,
          slotIndex: nextSlotIndex,
          status: NodeStatus.IDLE,
          code: id
        };
        newNodes.push(newNode);
      });

      // Remap internal edges
      newNodes = newNodes.map(n => {
        if (Object.values(idMap).includes(n.id)) {
          let routingConfig = {
            ...n.routingConfig
          };
          let needsUpdate = false;
          if (n.routingType === 'Assign Node' && routingConfig.assignedNodeId && idMap[routingConfig.assignedNodeId]) {
            routingConfig.assignedNodeId = idMap[routingConfig.assignedNodeId];
            needsUpdate = true;
          }
          if (n.routingType === 'Photo' && routingConfig.photoNextNodeId && idMap[routingConfig.photoNextNodeId]) {
            routingConfig.photoNextNodeId = idMap[routingConfig.photoNextNodeId];
            needsUpdate = true;
          }
          if (n.routingType === 'Buttons' && routingConfig.buttons) {
            routingConfig.buttons = routingConfig.buttons.map((b: any) => b.nextNodeId && idMap[b.nextNodeId] ? {
              ...b,
              nextNodeId: idMap[b.nextNodeId]
            } : b);
            needsUpdate = true;
          }
          if (n.routingType === 'Variable' && routingConfig.variableMappings) {
            routingConfig.variableMappings = routingConfig.variableMappings.map((m: any) => m.nodeId && idMap[m.nodeId] ? {
              ...m,
              nodeId: idMap[m.nodeId]
            } : m);
            needsUpdate = true;
          }
          if (needsUpdate) {
            return {
              ...n,
              routingConfig
            };
          }
        }
        return n;
      });
      return newNodes;
    });
  };
  const pasteNode = (colIndex: number, slotIndex: number) => {
    if (clipboardNodes.length === 0) return;
    const minCol = Math.min(...clipboardNodes.map(n => n.columnIndex));
    const minSlot = Math.min(...clipboardNodes.map(n => n.slotIndex));
    let valid = true;
    let col0Count = 0;
    clipboardNodes.forEach(n => {
      const newCol = colIndex + (n.columnIndex - minCol);
      if (newCol === 0) col0Count++;
      if (newCol < 0) valid = false;
    });

    // Enforcement: First column only allows one node
    if (col0Count > 0) {
      const existingInCol0 = nodes.find(n => n.columnIndex === 0 && n.sceneId === currentSceneId);
      if (existingInCol0 || col0Count > 1) {
        alert("Step 1 cannot have more than one node.");
        setContextMenu(null);
        return;
      }
    }
    recordChange(`Paste Node`, `Pasted ${clipboardNodes.length > 1 ? clipboardNodes.length + " nodes" : "node"}`);
    setIsUnsaved(true);
    const sortedCopy = [...clipboardNodes].sort((a, b) => a.columnIndex - b.columnIndex || a.slotIndex - b.slotIndex);
    const idMap: Record<string, string> = {};
    const newIdList: string[] = [];
    sortedCopy.forEach(sourceNode => {
      const id = String(nodeIdCounterRef.current);
      nodeIdCounterRef.current += 1;
      idMap[sourceNode.id] = id;
      newIdList.push(id);
    });
    setNodes(prev => {
      let newNodes = [...prev];
      sortedCopy.forEach((sourceNode, idx) => {
        const id = newIdList[idx];
        const newCol = colIndex + (sourceNode.columnIndex - minCol);
        const newSlot = slotIndex + (sourceNode.slotIndex - minSlot);
        const occupied = newNodes.some(n => n.sceneId === currentSceneId && n.columnIndex === newCol && n.slotIndex === newSlot);
        if (occupied) {
          newNodes = newNodes.map(n => {
            if (n.sceneId === currentSceneId && n.columnIndex === newCol && n.slotIndex >= newSlot) {
              return {
                ...n,
                slotIndex: n.slotIndex + 1
              };
            }
            return n;
          });
        }
        const newNode: Node = {
          ...sourceNode,
          id,
          sceneId: currentSceneId,
          columnIndex: newCol,
          slotIndex: newSlot,
          status: NodeStatus.IDLE,
          code: id
        };
        newNodes.push(newNode);
      });

      // Remap internal edges
      newNodes = newNodes.map(n => {
        if (Object.values(idMap).includes(n.id)) {
          let routingConfig = {
            ...n.routingConfig
          };
          let needsUpdate = false;
          if (n.routingType === 'Assign Node' && routingConfig.assignedNodeId && idMap[routingConfig.assignedNodeId]) {
            routingConfig.assignedNodeId = idMap[routingConfig.assignedNodeId];
            needsUpdate = true;
          }
          if (n.routingType === 'Photo' && routingConfig.photoNextNodeId && idMap[routingConfig.photoNextNodeId]) {
            routingConfig.photoNextNodeId = idMap[routingConfig.photoNextNodeId];
            needsUpdate = true;
          }
          if (n.routingType === 'Buttons' && routingConfig.buttons) {
            routingConfig.buttons = routingConfig.buttons.map((b: any) => b.nextNodeId && idMap[b.nextNodeId] ? {
              ...b,
              nextNodeId: idMap[b.nextNodeId]
            } : b);
            needsUpdate = true;
          }
          if (n.routingType === 'Variable' && routingConfig.variableMappings) {
            routingConfig.variableMappings = routingConfig.variableMappings.map((m: any) => m.nodeId && idMap[m.nodeId] ? {
              ...m,
              nodeId: idMap[m.nodeId]
            } : m);
            needsUpdate = true;
          }
          if (needsUpdate) {
            return {
              ...n,
              routingConfig
            };
          }
        }
        return n;
      });
      return newNodes;
    });
    setContextMenu(null);
  };
  const handleAddNode = (colIndex: number, relativeY?: number) => {
    // Enforcement: First column only allows one node
    if (colIndex === 0) {
      const existingInCol0 = nodes.find(n => n.columnIndex === 0 && n.sceneId === currentSceneId);
      if (existingInCol0) {
        setContextMenu(null);
        return;
      }
    }
    const id = String(nodeIdCounterRef.current);
    nodeIdCounterRef.current += 1;
    let slotIndex = nodes.filter(n => n.sceneId === currentSceneId && n.columnIndex === colIndex).length;
    if (relativeY !== undefined) {
      slotIndex = Math.max(0, Math.floor((relativeY - 32) / 140));
    }
    recordChange(`Add Node`, `Added node to Column ${colIndex} at Slot ${slotIndex}`);
    setIsUnsaved(true);
    const newNode: Node = {
      id,
      sceneId: currentSceneId,
      code: id,
      title: 'New Event Node',
      description: '',
      columnIndex: colIndex,
      slotIndex,
      timecode: 0,
      duration: 0,
      status: NodeStatus.IDLE,
      audioFile: 'None',
      audioFileLength: 0,
      audioHold: 0,
      backgroundVolume: 100,
      routingType: 'Assign Node',
      routingConfig: {}
    };
    setNodes(prev => {
      let pool = prev;
      // Shift existing nodes if inserting into an occupied slot
      const targetOccupied = pool.some(n => n.sceneId === currentSceneId && n.columnIndex === colIndex && n.slotIndex === slotIndex);
      if (targetOccupied) {
        pool = pool.map(n => {
          if (n.sceneId === currentSceneId && n.columnIndex === colIndex && n.slotIndex >= slotIndex) {
            return {
              ...n,
              slotIndex: n.slotIndex + 1
            };
          }
          return n;
        });
      }
      return [...pool, newNode];
    });
    setContextMenu(null);
    setSelectedNodeId(id); // Select the newly created node
  };
  const handleInsertStepColumn = (afterColIndex: number) => {
    const currentNodes = [...nodes];
    const activeNodes = currentNodes.filter(n => n.sceneId === currentSceneId);

    // Check if any connections cross the boundary after afterColIndex
    let hasInterrupted = false;
    for (const node of activeNodes) {
      if (node.columnIndex > afterColIndex) continue;
      const config = node.routingConfig;
      if (node.routingType === 'Assign Node' && config.assignedNodeId) {
        const target = activeNodes.find(n => n.id === config.assignedNodeId);
        if (target && target.columnIndex > afterColIndex) {
          hasInterrupted = true;
          break;
        }
      } else if (node.routingType === 'Photo' && config.photoNextNodeId) {
        const target = activeNodes.find(n => n.id === config.photoNextNodeId);
        if (target && target.columnIndex > afterColIndex) {
          hasInterrupted = true;
          break;
        }
      } else if (node.routingType === 'Buttons' && config.buttons?.length) {
        if (config.buttons.some(b => {
          if (!b.nextNodeId) return false;
          const target = activeNodes.find(n => n.id === b.nextNodeId);
          return target && target.columnIndex > afterColIndex;
        })) {
          hasInterrupted = true;
          break;
        }
      } else if (node.routingType === 'Variable' && config.variableMappings?.length) {
        if (config.variableMappings.some(m => {
          if (!m || !m.nodeId) return false;
          const target = activeNodes.find(n => n.id === m.nodeId);
          return target && target.columnIndex > afterColIndex;
        })) {
          hasInterrupted = true;
          break;
        }
      }
    }
    if (hasInterrupted) {
      setInsertStepConfirmCol(afterColIndex);
      return;
    }
    executeInsertStepColumn(afterColIndex);
  };
  const executeInsertStepColumn = (afterColIndex: number) => {
    const currentNodes = [...nodes];
    beginChange("Insert Step", `Inserted new step after Step ${afterColIndex + 1}`);
    const id = String(nodeIdCounterRef.current);
    nodeIdCounterRef.current += 1;

    // 1. Shift existing nodes
    const shifted = currentNodes.map(node => {
      if (node.sceneId === currentSceneId && node.columnIndex > afterColIndex) {
        return {
          ...node,
          columnIndex: node.columnIndex + 1
        };
      }
      return node;
    });

    // 2. Break connections that cross the new gap
    const finalized = shifted.map(node => {
      if (node.sceneId !== currentSceneId || node.columnIndex > afterColIndex) return node;
      const newNode = {
        ...node
      };
      let modified = false;
      const config = {
        ...newNode.routingConfig
      };
      if (newNode.routingType === 'Assign Node' && config.assignedNodeId) {
        const target = shifted.find(n => n.id === config.assignedNodeId);
        if (target && target.columnIndex > afterColIndex + 1) {
          config.assignedNodeId = '';
          modified = true;
        }
      } else if (newNode.routingType === 'Photo' && config.photoNextNodeId) {
        const target = shifted.find(n => n.id === config.photoNextNodeId);
        if (target && target.columnIndex > afterColIndex + 1) {
          config.photoNextNodeId = '';
          modified = true;
        }
      } else if (newNode.routingType === 'Buttons' && config.buttons?.length) {
        const btns = config.buttons.map(btn => {
          if (!btn.nextNodeId) return btn;
          const target = shifted.find(n => n.id === btn.nextNodeId);
          if (target && target.columnIndex > afterColIndex + 1) {
            modified = true;
            return {
              ...btn,
              nextNodeId: ''
            };
          }
          return btn;
        });
        if (modified) config.buttons = btns;
      } else if (newNode.routingType === 'Variable' && config.variableMappings?.length) {
        const maps = config.variableMappings.map(m => {
          if (!m || !m.nodeId) return m;
          const target = shifted.find(n => n.id === m.nodeId);
          if (target && target.columnIndex > afterColIndex + 1) {
            modified = true;
            return {
              ...m,
              nodeId: ''
            };
          }
          return m;
        });
        if (modified) config.variableMappings = maps;
      }
      if (modified) newNode.routingConfig = config;
      return newNode;
    });

    // 3. Create the new intermediate node
    const newNodeToAdd: Node = {
      id,
      sceneId: currentSceneId,
      code: id,
      title: 'New Event Node',
      description: '',
      columnIndex: afterColIndex + 1,
      slotIndex: 0,
      timecode: 0,
      duration: 0,
      status: NodeStatus.IDLE,
      audioFile: 'None',
      audioFileLength: 0,
      audioHold: 0,
      backgroundVolume: 100,
      routingType: 'Assign Node',
      routingConfig: {}
    };
    setNodes([...finalized, newNodeToAdd]);
    setIsUnsaved(true);
    setSelectedNodeId(id);
    endChange();
  };
  useEffect(() => {
    const handleClick = () => setContextMenu(null);
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, []);
  const startNewProject = (type: 'Group' | 'Individual' = 'Group') => {
    setProjectType(type);
    setNodes([]);
    setWorldStructure([{
      id: 'prelude',
      name: 'Prelude',
      scenes: [{
        id: 'scene-prelude-1',
        name: 'Waiting Sequence'
      }]
    }, {
      id: 'act-1',
      name: 'New Act',
      scenes: [{
        id: 'scene-1-1',
        name: 'New Scene'
      }]
    }]);
    setProjectName("Untitled Project");
    setProjectDescription("");
    setProjectAccessCode("");
    setProjectAuthors("");
    setProjectScheduleType('User initiated');
    setProjectSpecifiedTimes([]);
    setProjectRecurringConfig([]);
    setProjectCCEnabled(false);
    setProjectCharactersEnabled(false);
    setProjectCharacters([]);
    setProjectLanguages([]);
    setProjectButtonStyling({
      bgHex: '#333333',
      labelHex: '#FFFFFF',
      borderHex: '#333333',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 12,
      padding: '16px 24px',
      textAlign: 'center',
      fontSize: '14px',
      textDecoration: 'none'
    });
    setProjectIcon('');
    setInterfaceColors({
      background: '#09090b',
      highlights: '#8039FA',
      headings: '#FFFFFF',
      text: '#A1A1AA'
    });
    setProjectGeofences([]);
    setProjectBarcodes([]);
    setProjectIBeacons([]);
    setProjectIBeaconUUID('');
    setLocalProjectDirectory('');
    setCurrentActId('act-1');
    setCurrentSceneId('scene-1-1');
    setIsUnsaved(false);
    setShowStartModal(false);
    localStorage.setItem('weave_editor_session_active', 'true');
    nodeIdCounterRef.current = 1;
  };
  const loadSampleProject = () => {
    setProjectType('Group');
    setNodes(INITIAL_NODES);
    setWorldStructure(INITIAL_WORLD_STRUCTURE);
    setProjectName("Sample Project");
    setProjectDescription("This sample project charts a narrative journey structure based on the classic template of the hero's journey. It guides travelers from their modest beginnings, through tests, allies, and enemies, to their final transformation. It showcases the core narrative branchings and target routing mechanisms of the engine.");
    setProjectAccessCode("ADVENTURE123");
    setProjectAuthors("Jane Doe, John Smith, Alice Johnson. Audio Licenses: CC-BY-SA 4.0 (Ambient Soundscapes), VFX Licenses: Royalty-Free Standard Commercial License.");
    setProjectScheduleType('User initiated');
    setProjectSpecifiedTimes([]);
    setProjectRecurringConfig([]);
    setProjectCCEnabled(false);
    setProjectCharactersEnabled(false);
    setProjectCharacters([]);
    setProjectLanguages(['en-US', 'es-419']);
    setProjectButtonStyling({
      bgHex: '#333333',
      labelHex: '#FFFFFF',
      borderHex: '#333333',
      borderWidth: 1,
      borderStyle: 'solid',
      borderRadius: 12,
      padding: '16px 24px',
      textAlign: 'center',
      fontSize: '14px',
      textDecoration: 'none'
    });
    setProjectIcon('star.png');
    setInterfaceColors({
      background: '#09090b',
      highlights: '#8039FA',
      headings: '#FFFFFF',
      text: '#A1A1AA'
    });
    setProjectGeofences([{
      id: 'gf-village',
      name: 'Village Boundary',
      json: JSON.stringify({
        type: "FeatureCollection",
        features: [{
          type: "Feature",
          properties: {},
          geometry: {
            type: "Polygon",
            coordinates: [[[-70.05909355786285, 42.432317933675165], [-71.0578210333, 42.432317933675165], [-71.0578210333, 42.43161351590595], [-70.05909355786285, 42.43161351590595], [-70.05909355786285, 42.432317933675165]]]
          }
        }]
      }, null, 2)
    }]);
    setProjectBarcodes([{
      id: 'bc-dragon',
      type: 'QR Code',
      name: 'Dragon Statue Plaque',
      value: 'https://CleverAdventure.com/dragon-statue'
    }]);
    setProjectIBeacons([{
      id: 'beacon-market',
      major: 1,
      minor: 1,
      name: 'Market Beacon'
    }]);
    setProjectIBeaconUUID('E2C56DB5-DFFB-48D2-B060-D0F5A71096E0');
    setLocalProjectDirectory('');
    setCurrentActId('act-1');
    setCurrentSceneId('scene-1-1');
    setIsUnsaved(false);
    setShowStartModal(false);
    localStorage.setItem('weave_editor_session_active', 'true');
    const maxId = INITIAL_NODES.reduce((max, node) => Math.max(max, parseInt(node.id) || 0), 0);
    nodeIdCounterRef.current = Math.max(maxId + 1, 1);
  };
  const clearWorkspace = () => {
    // Stop any playback
    setIsPlaying(false);

    // Clear project data
    setNodes([]);
    setWorldStructure([]); // Important: clearing both prevents overwriting the valid backup
    setProjectName("Untitled Project");
    setProjectDescription("");
    setProjectAccessCode("");
    setProjectAuthors("");
    setProjectScheduleType('User initiated');
    setProjectSpecifiedTimes([]);
    setProjectRecurringConfig([]);
    setProjectCCEnabled(false);
    setProjectCharactersEnabled(false);
    setProjectCharacters([]);
    setProjectLanguages([]);
    setProjectIcon('');
    setProjectButtonStyling({});
    setProjectTypography({
      default: {
        family: 'Inter',
        weight: '400'
      },
      headings: {
        family: 'Inter',
        weight: '700'
      },
      subtitles: {
        family: 'Inter',
        weight: '500'
      },
      buttons: {
        family: 'Inter',
        weight: '600'
      }
    });
    setInterfaceColors({
      background: '#09090b',
      highlights: '#8039FA',
      headings: '#FFFFFF',
      text: '#A1A1AA'
    });
    setProjectGeofences([]);
    setProjectBarcodes([]);
    setProjectIBeacons([]);
    setProjectIBeaconUUID('');
    setLocalProjectDirectory('');
    setCurrentActId('');
    setCurrentSceneId('');
    setSelectedNodeId(null);
    setIsUnsaved(false);

    // Reset counter
    nodeIdCounterRef.current = 1;
  };
  const getSearchResults = () => {
    const q = globalSearchQuery.toLowerCase();
    const results: any[] = [];
    if (!globalSearchQuery.trim()) return results;
    worldStructure.forEach(act => {
      // Act matches
      if (act.name?.toLowerCase().includes(q) || act.displayImage?.toLowerCase().includes(q) || Object.values(act.displayImages || {}).some((v: any) => v?.toLowerCase().includes(q))) {
        results.push({
          type: 'act',
          actId: act.id,
          title: `Act: ${act.name}`,
          matchText: act.name?.toLowerCase().includes(q) ? act.name : 'Matched Act File',
          icon: <Folder className="size-4" />
        });
      }
      act.scenes.forEach(scene => {
        // Scene matches
        if (scene.name?.toLowerCase().includes(q) || scene.displayImage?.toLowerCase().includes(q) || Object.values(scene.displayImages || {}).some((v: any) => v?.toLowerCase().includes(q)) || scene.backgroundLoop?.toLowerCase().includes(q) || Object.values(scene.backgroundLoops || {}).some((v: any) => v?.toLowerCase().includes(q))) {
          results.push({
            type: 'scene',
            actId: act.id,
            sceneId: scene.id,
            title: `Scene: ${scene.name}`,
            matchText: scene.name?.toLowerCase().includes(q) ? scene.name : 'Matched Scene File',
            icon: <Layers className="size-4" />
          });
        }

        // Node matches
        const sceneNodes = nodes.filter(n => n.sceneId === scene.id);
        sceneNodes.forEach(node => {
          let matched = false;
          let matchText = '';
          let matchType = '';
          const checkMatch = (val: string | undefined, type: string) => {
            if (!matched && val?.toLowerCase().includes(q)) {
              matched = true;
              matchText = val;
              matchType = type;
            }
          };
          checkMatch(node.code, 'Node Number');
          checkMatch(node.title, 'Node Name');
          checkMatch(node.audioFile, 'Filename');
          checkMatch(node.audioVttFile, 'Filename');
          checkMatch(node.displayImage, 'Filename');
          Object.values(node.audioFiles || {}).forEach((v: any) => checkMatch(v, 'Filename'));
          Object.values(node.audioVttFiles || {}).forEach((v: any) => checkMatch(v, 'Filename'));
          Object.values(node.displayImages || {}).forEach((v: any) => checkMatch(v, 'Filename'));
          node.routingConfig?.buttons?.forEach(b => {
            checkMatch(b.label, 'Button Label');
            checkMatch(b.variableName, 'Variable Name');
            checkMatch(b.variableValue, 'Variable Value');
          });
          checkMatch(node.routingConfig?.variableName, 'Variable Name');
          checkMatch(node.routingConfig?.variableValue, 'Variable Value');
          node.routingConfig?.variableMappings?.forEach(m => {
            checkMatch(m.value, 'Variable Value');
          });
          if (matched) {
            results.push({
              type: 'node',
              actId: act.id,
              sceneId: scene.id,
              nodeId: node.id,
              title: `Node ${node.code}: ${node.title}`,
              matchType,
              matchText,
              icon: <FileText className="size-4" />
            });
          }
        });
      });
    });
    return results;
  };
  if (!currentUser) {
    return (
      <LoginScreen 
        isDarkMode={isDarkMode} 
        onLoginSuccess={(user) => setCurrentUser(user)} 
      />
    );
  }

  return <div className={`flex flex-col h-screen overflow-hidden font-sans transition-colors ${isDarkMode ? 'text-on-surface bg-surface' : 'bg-[#F5F5F7] text-gray-900'}`} onContextMenu={e => e.preventDefault()}>
      <AnimatePresence>
        {showStartModal && <motion.div initial={{
        opacity: 0
      }} animate={{
        opacity: 1
      }} exit={{
        opacity: 0
      }} transition={{
        duration: 0.6
      }} className="fixed inset-0 z-[200] flex items-center justify-center p-6 overflow-hidden" style={{
        background: isDarkMode ? 'linear-gradient(137deg, rgb(12 48 66 / 89%) 0%, rgb(14 53 44 / 61%) 50%, rgb(62 11 118 / 64%) 100%)' : 'linear-gradient(137deg, rgb(40 95 121) 0%, rgb(87 199 173 / 76%) 50%, rgb(91 18 170) 100%)'
      }} onClick={() => {
        if (showExperiencePrompt) {
          setShowExperiencePrompt(false);
        } else {
          setShowExperiencePrompt(true);
        }
      }}>
            <Fireflies count={40} />
            <motion.div initial={{
          opacity: 0,
          scale: 1.2
        }} animate={{
          opacity: 1,
          scale: 1
        }} exit={{
          opacity: 0,
          scale: 1.5
        }} transition={{
          duration: 0.8,
          ease: [0.4, 0, 0.2, 1]
        }} className={`relative z-[2] w-full max-w-[720px] p-10 rounded-2xl shadow-2xl border flex flex-col items-center text-center ${isDarkMode ? 'bg-[#1C1C1E] border-[#2C2C2E]' : 'bg-white border-gray-100'}`} onClick={e => e.stopPropagation()}>
            <img src={isDarkMode ? "/weave-full-logo-dark-theme.png" : "/weave-full-logo-light-theme.png"} alt="Weave Logo" className="w-full h-auto max-w-[320px] object-contain mb-8" referrerPolicy="no-referrer" />
            {showExperiencePrompt ? <div className="w-full flex flex-col items-center">
                <h1 className={`text-2xl font-black tracking-tight mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{t("welcome.chooseProject")}</h1>
                <p className={`text-sm mb-6 leading-relaxed max-w-[360px] ${isDarkMode ? 'text-[#AAA]' : 'text-gray-500'}`}>
                  {t("welcome.chooseProjectDesc")}
                </p>

                <div className="w-full space-y-4 mb-6">
                  {/* Group Experience Option */}
                  <div onClick={() => {
                startNewProject();
                setShowExperiencePrompt(false);
              }} className={`w-full p-4 rounded-xl border text-start cursor-pointer transition-all flex items-start gap-4 ${isDarkMode ? 'bg-[#2C2C2E] border-[#3C3C3E] text-white hover:border-[#8039FA] hover:bg-[#2C2C2E]/80' : 'bg-gray-50 border-gray-200 text-gray-800 hover:border-[#8039FA] hover:bg-white'} hover:scale-[1.02] shadow-sm`}>
                    <div className={`p-3 rounded-lg flex-shrink-0 ${isDarkMode ? 'bg-[#1C1C1E] text-[#8039FA]' : 'bg-[#E6E7EB] text-[#18A6D4]'}`}>
                      <Users className="size-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className={`text-sm font-bold mb-1 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{t("welcome.group")}</h3>
                      <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-[#AAA]' : 'text-gray-500'}`}>
                        {t("welcome.groupDesc")}
                      </p>
                    </div>
                  </div>

                  {/* Individual Experience Option */}
                  <div onClick={() => {
                startNewProject('Individual');
                setShowExperiencePrompt(false);
              }} className={`w-full p-4 rounded-xl border text-start cursor-pointer transition-all flex items-start gap-4 ${isDarkMode ? 'bg-[#2C2C2E] border-[#3C3C3E] text-white hover:border-[#8039FA] hover:bg-[#2C2C2E]/80' : 'bg-gray-50 border-gray-200 text-gray-800 hover:border-[#8039FA] hover:bg-white'} hover:scale-[1.02] shadow-sm`}>
                    <div className={`p-3 rounded-lg flex-shrink-0 ${isDarkMode ? 'bg-[#1C1C1E] text-[#8039FA]' : 'bg-[#E6E7EB] text-[#18A6D4]'}`}>
                      <User className="size-6" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{t("welcome.individual")}</h3>
                      </div>
                      <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-[#AAA]' : 'text-gray-500'}`}>
                        {t("welcome.individualDesc")}
                      </p>
                    </div>
                  </div>
                </div>

                <button onClick={() => setShowExperiencePrompt(false)} className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${isDarkMode ? 'border-[#2C2C2E] hover:bg-white/5 text-white/75 hover:text-white' : 'border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900'}`}>
                  {t("welcome.cancel")}
                </button>
              </div> : <>
                <h1 className={`text-2xl font-black tracking-tight mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{t("welcome.title")}</h1>
                <p className={`text-sm mb-10 leading-relaxed max-w-[360px] ${isDarkMode ? 'text-[#AAA]' : 'text-gray-500'}`}>
                  {t("welcome.desc")}
                </p>

                <div className="w-full flex justify-center gap-4 sm:gap-8 md:gap-10 items-center px-4 mb-2">
                  <div className="flex flex-col items-center gap-3 cursor-pointer group" onMouseEnter={() => setHoveredOptionMsg(t("welcome.sample.desc"))} onMouseLeave={() => setHoveredOptionMsg(null)} onClick={loadSampleProject}>
                    <div className={`p-6 rounded-2xl transition-all ${isDarkMode ? 'bg-[#2C2C2E] border-[#3C3C3E] text-white hover:bg-primary hover:text-black hover:scale-110 shadow-lg' : 'bg-gray-50 border border-gray-100 text-gray-700 hover:bg-primary hover:text-black hover:scale-110 shadow-md'}`}>
                      <BookOpen className="size-8" />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#888]' : 'text-gray-400'}`}>{t("welcome.sample")}</span>
                  </div>

                  <div className="flex flex-col items-center gap-3 cursor-pointer group" onMouseEnter={() => setHoveredOptionMsg(t("welcome.open.desc"))} onMouseLeave={() => setHoveredOptionMsg(null)} onClick={() => {
                if (isUnsaved) {
                  setUnsavedConfirmAction('OPEN');
                  setShowUnsavedConfirm(true);
                } else {
                  fileInputRef.current?.click();
                }
              }}>
                    <div className={`p-6 rounded-2xl transition-all ${isDarkMode ? 'bg-[#2C2C2E] border-[#3C3C3E] text-white hover:bg-primary hover:text-black hover:scale-110 shadow-lg' : 'bg-gray-50 border border-gray-100 text-gray-700 hover:bg-primary hover:text-black hover:scale-110 shadow-md'}`}>
                      <FolderOpen className="size-8" />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#888]' : 'text-gray-400'}`}>{t("welcome.open")}</span>
                  </div>

                  <div className="flex flex-col items-center gap-3 cursor-pointer group" onMouseEnter={() => setHoveredOptionMsg(t("welcome.new.desc"))} onMouseLeave={() => setHoveredOptionMsg(null)} onClick={() => setShowExperiencePrompt(true)}>
                    <div className={`p-6 rounded-2xl transition-all ${isDarkMode ? 'bg-[#2C2C2E] border-[#3C3C3E] text-white hover:bg-primary hover:text-black hover:scale-110 shadow-lg' : 'bg-gray-50 border border-gray-100 text-gray-700 hover:bg-primary hover:text-black hover:scale-110 shadow-md'}`}>
                      <PlusCircle className="size-8" />
                    </div>
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#888]' : 'text-gray-400'}`}>{t("welcome.new")}</span>
                  </div>

                  {backupProject && <div className="flex flex-col items-center gap-3 cursor-pointer group" onMouseEnter={() => setHoveredOptionMsg(`${t("welcome.restore.desc")}: ${backupProject.projectName || 'Untitled'}`)} onMouseLeave={() => setHoveredOptionMsg(null)} onClick={handleRestore}>
                      <div className={`p-6 rounded-2xl transition-all ${isDarkMode ? 'bg-[#2C2C2E] border-[#3C3C3E] text-[#8039FA] hover:bg-[#8039FA] hover:text-black hover:scale-110 shadow-lg animate-pulse' : 'bg-[#E6E7EB] border border-[#C2A6FF] text-[#18A6D4] hover:bg-[#8039FA] hover:text-black hover:scale-110 shadow-md animate-pulse'}`}>
                        <RotateCcw className="size-8" />
                      </div>
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#8039FA]' : 'text-[#18A6D4]'}`}>{t("welcome.restore")}</span>
                    </div>}
                </div>

                <div className="h-12 flex items-center justify-center">
                  <motion.p key={hoveredOptionMsg} initial={{
                opacity: 0,
                y: 5
              }} animate={{
                opacity: hoveredOptionMsg ? 1 : 0,
                y: hoveredOptionMsg ? 0 : 5
              }} className={`text-[9px] uppercase font-bold tracking-[0.2em] text-primary px-4`}>
                    {hoveredOptionMsg}
                  </motion.p>
                </div>
              </>}
          </motion.div>
        </motion.div>}
      </AnimatePresence>

      {/* Floating Global Search Overlay */}
      <AnimatePresence>
      {isSearchOpen && <motion.div initial={{
        opacity: 0
      }} animate={{
        opacity: 1
      }} exit={{
        opacity: 0
      }} transition={{
        duration: 0.25,
        ease: "easeInOut"
      }} className="fixed inset-0 z-[200] flex justify-center items-start pt-[15vh]">
          {/* Backdrop that closes the dialog on click */}
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-0" onClick={() => setIsSearchOpen(false)} />
          
          <motion.div initial={{
          opacity: 0,
          scale: 0.95,
          y: 20
        }} animate={{
          opacity: 1,
          scale: 1,
          y: 0
        }} exit={{
          opacity: 0,
          scale: 0.95,
          y: 20
        }} transition={{
          duration: 0.25,
          ease: "easeInOut"
        }} className={`relative z-10 w-full max-w-lg rounded-lg shadow-2xl border flex flex-col overflow-hidden max-h-[70vh] ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border text-gray-900 border-gray-200'}`}>
            <div className={`flex items-center p-4 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
              <Search className={`size-5 me-3 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              <input autoFocus type="text" placeholder={t("ui.search_nodes_variabl")} value={globalSearchQuery} onChange={e => setGlobalSearchQuery(e.target.value)} className={`flex-1 bg-transparent border-none outline-none text-base placeholder:opacity-50 ${isDarkMode ? 'text-white' : 'text-gray-900'}`} />
              <button onClick={() => setIsSearchOpen(false)} title={t("ui.close_esc")} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className={`overflow-y-auto flex-1 ${isDarkMode ? 'bg-[#121215]' : 'bg-gray-50'}`}>
              {globalSearchQuery.trim().length > 0 ? (() => {
              const results = getSearchResults();
              return results.length > 0 ? <div className="flex flex-col">
                       {results.map((result, i) => <div key={`${result.type}-${result.nodeId || result.sceneId || result.actId}-${i}`} onClick={() => {
                  if (result.type === 'node') {
                    setCurrentActId(result.actId);
                    setCurrentSceneId(result.sceneId);
                    setSelectedNodeId(result.nodeId);
                  } else if (result.type === 'scene') {
                    setCurrentActId(result.actId);
                    setCurrentSceneId(result.sceneId);
                    setEditingEntity({
                      type: 'scene',
                      id: result.sceneId
                    });
                  } else if (result.type === 'act') {
                    setCurrentActId(result.actId);
                    setEditingEntity({
                      type: 'act',
                      id: result.actId
                    });
                  }
                  setIsSearchOpen(false);
                }} className={`flex flex-col px-4 py-3 cursor-pointer border-b last:border-b-0 transition-colors ${isDarkMode ? 'border-[#2C2C2E] hover:bg-white/5' : 'border-gray-200 hover:bg-black/5'}`}>
                           <div className="flex items-center gap-2 mb-1">
                             <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                               {result.icon}
                             </span>
                             <span className={`text-[13px] font-bold ${isDarkMode ? 'text-[#E0E0E0]' : 'text-gray-800'}`}>
                               {result.title}
                             </span>
                           </div>
                           <div className="flex items-center gap-2 ps-6">
                              <span className={`text-[10px] font-semibold uppercase tracking-widest ${isDarkMode ? 'text-primary' : 'text-primary'}`}>
                                {result.matchType}
                              </span>
                              <span className={`text-[12px] truncate ${isDarkMode ? 'text-[#AAA]' : 'text-gray-500'}`}>
                                {result.matchText}
                              </span>
                           </div>
                         </div>)}
                    </div> : <div className={`p-8 text-center text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}> {t("ui.no_results_found_for")}{globalSearchQuery}"
                    </div>;
            })() : <div className={`p-8 text-center text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}> {t("ui.type_to_search_your_")} </div>}
            </div>
          </motion.div>
        </motion.div>}
      </AnimatePresence>

      {showUpgradeModal && upgradeData && <div className="fixed inset-0 z-[210] flex items-center justify-center p-8 bg-black/50 backdrop-blur-sm">
          <motion.div initial={{
        opacity: 0,
        scale: 0.95,
        y: 20
      }} animate={{
        opacity: 1,
        scale: 1,
        y: 0
      }} className={`w-full max-w-2xl rounded-lg shadow-2xl border flex flex-col overflow-hidden ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border text-gray-900 border-gray-200'}`}>
            <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
              <div className="flex items-center gap-3">
                <RefreshCw className="size-5 text-primary" />
                <h2 className="text-xs font-black uppercase tracking-[0.3em] text-primary">{t("ui.upgrade_project_sche")}</h2>
              </div>
              <button onClick={() => {
            setShowUpgradeModal(false);
            setShowStartModal(true);
          }} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6">
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}> {t("ui.this_file_uses_an_ol")} </p>

              <div className="flex items-center justify-between gap-4">
                <div className={`p-4 flex-1 rounded-lg border ${isDarkMode ? 'bg-black/20 border-white/5' : 'bg-gray-50 border-gray-100'}`}>
                  <span className={`text-[9px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-gray-500' : 'text-gray-400'} mb-2 block`}>{t("ui.your_file_version")}</span>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className={`text-2xl font-black ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{upgradeData.version}</span>
                  </div>
                  <ul className="space-y-1">
                    <li className="text-[10px] text-gray-500 flex items-center gap-2">
                      <div className="size-1.5 rounded-full bg-gray-500" /> {t("ui.older_data_structure")} </li>
                  </ul>
                </div>

                <div className="flex items-center justify-center">
                  <ArrowRight className="size-5 text-primary opacity-30" />
                </div>

                <div className={`p-4 flex-1 rounded-lg border ${isDarkMode ? 'bg-[#8039FA]/5 border-[#8039FA]/20' : 'bg-gray-50 border-gray-200'}`}>
                  <span className="text-[9px] font-bold uppercase tracking-widest text-[#8039FA] mb-2 block">{t("ui.latest_version")}</span>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-2xl font-black text-[#8039FA]">{CURRENT_SCHEMA_VERSION}</span>
                    <span className="text-[9px] text-[#8039FA] font-bold uppercase">{t("ui.target")}</span>
                  </div>
                  <ul className="space-y-1">
                    <li className="text-[10px] text-[#8039FA] flex items-center gap-2">
                      <div className="size-1.5 rounded-full bg-[#8039FA]" /> {t("ui.full_compatibility")} </li>
                  </ul>
                </div>
              </div>

              <div>
                <button onClick={() => setShowSchemaPreview(!showSchemaPreview)} className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-gray-500 hover:text-primary' : 'text-gray-400 hover:text-primary'} transition-colors`}>
                  {showSchemaPreview ? 'Hide Schema Comparison' : 'View Schema Comparison'}
                  {showSchemaPreview ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
                </button>
                
                {showSchemaPreview && <div className="grid grid-cols-2 gap-4 mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className={`p-4 rounded-lg font-mono text-[9px] h-48 overflow-auto ${isDarkMode ? 'bg-black/40 border border-white/5 text-gray-500' : 'bg-gray-50 border border-gray-100 text-gray-600'}`}>
                      <div className="mb-2 pb-2 border-b border-white/5 opacity-50 uppercase tracking-tighter">{t("ui.current_file_partial")}</div>
                      <pre>{JSON.stringify(upgradeData.original, (key, value) => {
                    if (Array.isArray(value) && value.length > 2) return [value[0], `... (${value.length - 1} more items)`];
                    return value;
                  }, 2)}</pre>
                    </div>
                    <div className={`p-4 rounded-lg font-mono text-[9px] h-48 overflow-auto border ${isDarkMode ? 'bg-[#8039FA]/5 border-[#8039FA]/10 text-[#8039FA]/70' : 'bg-gray-100 border-gray-200 text-[#18A6D4]'}`}>
                      <div className="mb-2 pb-2 border-b border-white/5 opacity-50 uppercase tracking-tighter">{t("ui.upgrade_preview_v")}{CURRENT_SCHEMA_VERSION})</div>
                      <pre>{JSON.stringify(upgradeProject(upgradeData.original, upgradeData.version), (key, value) => {
                    if (Array.isArray(value) && value.length > 2) return [value[0], `... (${value.length - 1} more items)`];
                    return value;
                  }, 2)}</pre>
                    </div>
                  </div>}
              </div>
            </div>

            <div className={`p-4 border-t flex justify-end gap-3 ${isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-100 bg-gray-50'}`}>
              <button onClick={() => {
            setShowUpgradeModal(false);
            setShowStartModal(true);
          }} className={`px-6 py-2 font-bold text-[10px] uppercase tracking-widest transition-colors ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}> {t("ui.cancel")} </button>
              <button onClick={handleUpgradeProject} className="px-8 py-2 bg-primary text-black font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all rounded shadow-md"> {t("ui.upgrade__open")} </button>
            </div>
          </motion.div>
        </div>}

      {showInvalidModal && <div className="fixed inset-0 z-[220] flex items-center justify-center p-8 bg-black/50 backdrop-blur-sm">
          <motion.div initial={{
        opacity: 0,
        scale: 0.95,
        y: 20
      }} animate={{
        opacity: 1,
        scale: 1,
        y: 0
      }} className={`w-full max-w-xl rounded-lg shadow-2xl border flex flex-col overflow-hidden ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border text-gray-900 border-gray-200'}`}>
            <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
              <div className="flex items-center gap-3">
                <AlertCircle className="size-5 text-red-500" />
                <h2 className="text-xs font-black uppercase tracking-[0.3em] text-red-500">{t("ui.invalid_file_format")}</h2>
              </div>
              <button onClick={() => {
            setShowInvalidModal(false);
            setShowStartModal(true);
          }} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh] space-y-4">
              <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}> {t("ui.this_file_doesnt_app")} </p>

              <div className={`p-4 rounded-lg font-mono text-[11px] leading-relaxed overflow-x-auto h-[250px] max-h-[250px] border ${isDarkMode ? 'bg-[#121215] border-white/10 text-green-400' : 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/5 opacity-60">
                  <FileJson className="size-3" />
                  <span className="uppercase tracking-widest text-[9px] font-bold">{t("ui.raw_source_preview_f")}</span>
                </div>
                <pre className="whitespace-pre-wrap">{invalidFileContent}</pre>
              </div>
            </div>

            <div className={`p-4 border-t flex justify-end gap-3 ${isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-100 bg-gray-50'}`}>
              <button onClick={() => {
            setShowInvalidModal(false);
            setShowStartModal(true);
          }} className="px-8 py-2 bg-primary text-black font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all rounded shadow-md"> {t("ui.go_to_start_screen")} </button>
            </div>
          </motion.div>
        </div>}

      <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".json" className="hidden" />
      <header className={`h-[64px] border-b flex items-center px-5 relative z-[100] transition-colors ${isDarkMode ? 'bg-[#141417] border-[#2A2A2F]' : 'bg-white border-gray-200'}`}>
        {/* Left Section: App Info, History, Issues, Search */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-4">
            <div onClick={() => {
            if (isUnsaved) {
              setUnsavedConfirmAction('WELCOME');
              setShowUnsavedConfirm(true);
            } else {
              clearWorkspace();
              setShowStartModal(true);
              playWelcomeAudio(true);
            }
          }} className={`flex items-center gap-3 cursor-pointer p-2 rounded transition-colors group border border-transparent ${isDarkMode ? 'hover:bg-white/5 hover:border-white/10' : 'hover:bg-gray-50 hover:border-gray-200'}`}>
              <img src={isDarkMode ? "/weave-logo-dark-mode.png" : "/weave-logo-light-mode.png"} alt="Weave Logo" className="w-10 h-10 object-contain" referrerPolicy="no-referrer" />
              <div className="flex flex-col">
                <span className={`text-[12px] font-black tracking-[1px] uppercase leading-tight ${isDarkMode ? 'text-white' : 'text-gray-900'}`}> {t("ui.weave_editor")} </span>
                <span className={`text-[10px] font-medium flex items-center gap-1.5 leading-tight ${isDarkMode ? 'text-[#888]' : 'text-gray-400'}`}>
                  {projectName}
                  <span className={`font-bold transition-colors duration-300 ${isUnsaved ? 'text-[#FF5252]' : isDarkMode ? 'text-[#666]' : 'text-gray-300'}`}>
                    v{version}
                  </span>
                </span>
              </div>
            </div>
  
            <button onClick={() => setIsHistoryModalOpen(true)} className={`p-2 rounded-full transition-colors flex items-center justify-center ${isDarkMode ? 'text-[#666] hover:text-white' : 'text-gray-400 hover:text-black'}`} title={t("ui.change_history_ctrlh")}>
              <History className="size-4" />
            </button>
  
            <div className="relative flex items-center">
              <button onClick={e => {
              e.stopPropagation();
              setIsIssuesPanelOpen(!isIssuesPanelOpen);
            }} className={`relative p-2 rounded-full transition-colors flex items-center justify-center ${isDarkMode ? 'text-[#666] hover:text-white' : 'text-gray-400 hover:text-black'} ${isIssuesPanelOpen ? isDarkMode ? 'bg-white/5 text-white' : 'bg-gray-100 text-black' : ''}`} title={t("ui.project_issues_ctrli")}>
                <AlertTriangle className="size-4" />
                {projectIssues.length > 0 && <span className={`absolute top-0 end-0 min-w-[14px] h-[14px] flex items-center justify-center rounded-full text-[9px] font-bold text-white px-0.5 ${projectIssues.some(i => i.type === 'error') ? 'bg-[#FF5252]' : 'bg-[#FFB020]'}`}>
                    {projectIssues.length > 99 ? '99+' : projectIssues.length}
                  </span>}
              </button>
  
              {isIssuesPanelOpen && <div key="issues-popover">
                  <div className="fixed inset-0 z-[60]" onClick={() => setIsIssuesPanelOpen(false)} />
                  <motion.div initial={{
                opacity: 0,
                scale: 0.95,
                y: 5
              }} animate={{
                opacity: 1,
                scale: 1,
                y: 0
              }} className={`absolute top-full start-0 mt-2 w-80 max-h-[80vh] overflow-y-auto border shadow-2xl rounded-sm p-4 z-[70] transition-colors scrollbar-thin ${isDarkMode ? 'bg-[#101827] border-[#2A2A2F] scrollbar-thumb-gray-800 scrollbar-track-transparent' : 'bg-white border-gray-200 scrollbar-thumb-gray-200 scrollbar-track-transparent'}`}>
                    <div className={`text-[10px] font-bold uppercase tracking-widest mb-4 ${isDarkMode ? 'text-[#777]' : 'text-gray-400'}`}>{t("ui.project_issues")}</div>
                    {projectIssues.length === 0 ? <div className={`text-xs text-center py-4 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{t("ui.no_warnings_or_error")}</div> : <div className="space-y-2">
                        {projectIssues.map((issue, idx) => <div key={`${issue.nodeId}-${issue.category}-${idx}`} onClick={() => {
                    if (issue.category === 'project') {
                      const textLower = (issue.text || '').toLowerCase();
                      if (textLower.includes('geofence') || textLower.includes('beacon') || textLower.includes('routing')) {
                        setIsTargetRoutingOpen(true);
                        setHighlightedField('targetRouting');
                      } else {
                        setIsProjectSettingsOpen(true);
                        if (textLower.includes('access code')) {
                          setHighlightedField('accessCode');
                        } else if (textLower.includes('author')) {
                          setHighlightedField('authors');
                        } else if (textLower.includes('schedule') || textLower.includes('time')) {
                          setHighlightedField('schedule');
                        }
                      }
                      setTimeout(() => setHighlightedField(null), 2500);
                    } else if (issue.category === 'style' || issue.category === 'appearance') {
                      setIsAppearanceOpen(true);
                    } else if (issue.category === 'act') {
                      setCurrentActId(issue.actId);
                      setEditingEntity({
                        type: 'act',
                        id: issue.actId
                      });
                      setHighlightedField('display');
                      setTimeout(() => setHighlightedField(null), 2500);
                    } else if (issue.category === 'scene') {
                      setCurrentActId(issue.actId);
                      setCurrentSceneId(issue.sceneId);
                      const textLower = (issue.text || '').toLowerCase();
                      if (textLower.includes('step 1') || textLower.includes('no node')) {
                        setEditingEntity(null);
                        setHighlightedField('step-1');
                      } else {
                        setEditingEntity({
                          type: 'scene',
                          id: issue.sceneId
                        });
                        if (textLower.includes('display') || textLower.includes('media') || textLower.includes('image')) {
                          setHighlightedField('display');
                        } else {
                          setHighlightedField('audio');
                        }
                      }
                      setTimeout(() => setHighlightedField(null), 2500);
                    } else {
                      setCurrentActId(issue.actId);
                      setCurrentSceneId(issue.sceneId);
                      setSelectedNodeId(issue.nodeId);
                      setSelectedNodeIds([issue.nodeId]);

                      // Direct to correct node tab & highlight
                      const textLower = (issue.text || '').toLowerCase();
                      if (textLower.includes('description')) {
                        setIsNodeDescriptionOpen(true);
                        setHighlightedField('description');
                        setTimeout(() => setHighlightedField(null), 2500);
                      } else if (textLower.includes('display') || textLower.includes('image') || textLower.includes('media')) {
                        setActiveNodeTab('Display');
                        setHighlightedField('display');
                        setTimeout(() => setHighlightedField(null), 2500);
                      } else if (textLower.includes('routing') || textLower.includes('assign') || textLower.includes('button') || textLower.includes('variable') || textLower.includes('geofence') || textLower.includes('beacon')) {
                        setActiveNodeTab('Routing');
                        setHighlightedField('routing');
                        setTimeout(() => setHighlightedField(null), 2500);
                      } else if (textLower.includes('audio') || textLower.includes('cc') || textLower.includes('vtt') || textLower.includes('failed to load')) {
                        setActiveNodeTab('Audio');
                        setHighlightedField('audio');
                        setTimeout(() => setHighlightedField(null), 2500);
                      }
                    }
                    setIsIssuesPanelOpen(false);
                  }} className={`p-3 border rounded border-s-4 cursor-pointer transition-colors ${issue.type === 'error' ? 'border-[#FF5252] ' + (isDarkMode ? 'bg-[#220000]/30 hover:bg-[#330000]/40' : 'bg-red-50 hover:bg-red-100') : 'border-[#FFB020] ' + (isDarkMode ? 'bg-[#261f00]/30 hover:bg-[#3d3300]/40' : 'bg-yellow-50 hover:bg-yellow-100')}`}>
                            <div className={`font-bold text-[11px] mb-1 flex items-center gap-1.5 ${issue.type === 'error' ? 'text-[#FF5252]' : 'text-[#FFB020]'}`}>
                              <AlertTriangle className="size-3" />
                              {issue.category === 'node' ? t('ui.node_label_prefix') + ' ' : ''}{issue.nodeCode}: {issue.nodeTitle}
                            </div>
                            <div className={`text-[11px] ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{issue.text}</div>
                          </div>)}
                      </div>}
                  </motion.div>
                </div>}
            </div>
  
            <button onClick={() => setIsSearchOpen(true)} className={`p-2 rounded-full transition-colors flex items-center justify-center ${isDarkMode ? 'text-[#666] hover:text-white' : 'text-gray-400 hover:text-black'}`} title={t("ui.search_ctrls")}>
              <Search className="size-4" />
            </button>
          </div>
        </div>
  
        {/* Divider 1 (after search icon) */}
        <div className={`h-6 w-[1px] mx-4 ${isDarkMode ? 'bg-[#1F1F1F]' : 'bg-gray-200'}`} />
  
        {/* Center Section: Act/Scene Selector (centered flexibly) */}
        <div className="flex-1 flex justify-center items-center px-0">
          <div className="relative flex items-center">
            <button onClick={e => {
            e.stopPropagation();
            setIsSceneTreeOpen(!isSceneTreeOpen);
          }} className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider transition-all group cursor-pointer relative h-8 overflow-hidden ps-1 pe-1 ${isDarkMode ? 'text-[#888] hover:text-primary' : 'text-gray-500 hover:text-primary'}`}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={`${currentActId}-${currentSceneId}`} initial={{
                opacity: 0,
                y: flipDirection === 'down' ? -15 : 15
              }} animate={{
                opacity: 1,
                y: 0
              }} exit={{
                opacity: 0,
                y: flipDirection === 'down' ? 15 : -15
              }} transition={{
                duration: 0.18,
                ease: "easeInOut"
              }} className="flex items-center gap-2">
                  <span className="group-hover:text-primary/60 transition-colors uppercase tracking-[0.2em]">
                    {currentAct ? currentAct.id === 'prelude' ? `${t("ui.prelude")}: ${currentAct.name}` : `${t("ui.act")} ${worldStructure.filter(a => a.id !== 'prelude').indexOf(currentAct) + 1}: ${currentAct.name}` : ''}
                  </span>
                  <ChevronRight className="size-3 opacity-30 group-hover:opacity-60 transition-transform" style={{ transform: lang === 'ar' ? 'scaleX(-1)' : 'none' }} />
                  <span className="text-primary/80 group-hover:text-primary uppercase tracking-[0.2em]">
                    {currentScene?.name || 'Untitled Scene'}
                  </span>
                </motion.div>
              </AnimatePresence>
              <ChevronDown className={`size-3 transition-transform ${isSceneTreeOpen ? 'rotate-180' : ''}`} />
            </button>
  
            {isSceneTreeOpen && <div key="scene-tree-popover">
                <div className="fixed inset-0 z-[60]" onClick={() => setIsSceneTreeOpen(false)} />
                <motion.div initial={{
              opacity: 0,
              scale: 0.95,
              y: 5
            }} animate={{
              opacity: 1,
              scale: 1,
              y: 0
            }} className={`absolute top-full start-0 mt-2 w-72 border shadow-2xl rounded-sm p-4 z-[70] transition-colors ${isDarkMode ? 'bg-[#101827] border-[#2A2A2F]' : 'bg-white border-gray-200'}`}>
                <div className="flex items-center justify-between mb-4">
                  <div className={`text-[10px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#777]' : 'text-gray-400'}`}>{t("ui.world_hierarchy")}</div>
                  <button onClick={() => {
                  setIsHierarchyModalOpen(true);
                  setIsSceneTreeOpen(false);
                }} className={`p-1.5 rounded transition-colors group ${isDarkMode ? 'hover:bg-white/5 text-[#666] hover:text-primary' : 'hover:bg-gray-100 text-gray-400 hover:text-primary'}`} title={t("ui.manage_hierarchy")}>
                    <BookOpen className="size-3" />
                  </button>
                </div>
                <div className="space-y-5">
                  {worldStructure.filter(act => projectScheduleType !== 'User initiated' || act.id !== 'prelude').map(act => <div key={`tree-${act.id}`} className="group/act relative space-y-2">
                      <div className={`flex items-center justify-between text-[11px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-[#AAA]' : 'text-gray-400'}`}>
                        <div className="flex items-center gap-2">
                          <FileText className={`size-3 ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`} />
                          <span>{act.id === 'prelude' ? t("ui.prelude") : `${t("ui.act")} ${worldStructure.filter(a => a.id !== 'prelude').indexOf(act) + 1}`}</span>
                        </div>
                        <button onClick={() => setEditingEntity({
                      type: 'act',
                      id: act.id
                    })} className="opacity-0 group-hover/act:opacity-100 p-1 hover:text-primary transition-all">
                          <Settings className="size-3" />
                        </button>
                      </div>
                      <div className={`ms-4 space-y-1 border-s ps-3 ${isDarkMode ? 'border-[#1F1F1F]' : 'border-gray-100'}`}>
                        {act.scenes.map(scene => <div key={`tree-${scene.id}`} className="flex items-center justify-between group/scene">
                            <button onClick={() => {
                        setCurrentActId(act.id);
                        setCurrentSceneId(scene.id);
                        setIsSceneTreeOpen(false);
                      }} className={`flex-1 text-start text-[11px] py-1 transition-colors ${currentSceneId === scene.id ? 'text-primary font-bold' : isDarkMode ? 'text-[#888] hover:text-white' : 'text-gray-500 hover:text-gray-900'}`}>
                              {scene.name}
                            </button>
                            <button onClick={() => setEditingEntity({
                        type: 'scene',
                        id: scene.id
                      })} className="opacity-0 group-hover/scene:opacity-100 p-1 hover:text-primary transition-all text-[#666]">
                              <Settings className="size-3" />
                            </button>
                          </div>)}
                      </div>
                    </div>)}
                </div>
              </motion.div>
            </div>}
          </div>
        </div>

        {/* Divider 2 (before Variables/Scheduled Runs section) */}
        <div className={`h-6 w-[1px] mx-4 ${isDarkMode ? 'bg-[#1F1F1F]' : 'bg-gray-200'}`} />
  
        {/* Right Section: Scheduled Runs, Variables, Routing, etc. */}
        <div className="flex items-center gap-4">
          {/* Scheduled Runs */}
          {(projectScheduleType === 'Specified times' || projectScheduleType === 'Recurring') && <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {selectedRun && <span className={`text-[10px] font-mono font-bold tracking-tight ${isDarkMode ? 'text-primary/70' : 'text-primary'}`}>
                    {new Date(`${selectedRun.date}T${selectedRun.time}`).toLocaleDateString()} {selectedRun.time}
                  </span>}
                <div className="relative">
                  <button onClick={() => setIsRunPickerOpen(!isRunPickerOpen)} className={`p-2 rounded-full transition-colors flex items-center justify-center ${isDarkMode ? 'text-[#666] hover:text-white' : 'text-gray-400 hover:text-black'} ${selectedRun ? 'text-primary' : ''}`} title={t("ui.scheduled_runs")}>
                    <Calendar className="size-4" />
                  </button>
  
                  {isRunPickerOpen && <>
                      <div className="fixed inset-0 z-[60]" onClick={() => setIsRunPickerOpen(false)} />
                      <motion.div initial={{
                  opacity: 0,
                  y: 10,
                  scale: 0.95
                }} animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1
                }} className={`absolute end-0 mt-2 w-64 border shadow-2xl rounded-sm p-2 z-[70] transition-colors ${isDarkMode ? 'bg-[#101827] border-[#2A2A2F]' : 'bg-white border-gray-200'}`}>
                        <div className={`px-3 py-2 border-b mb-1 flex items-center justify-between ${isDarkMode ? 'border-white/5' : 'border-gray-100'}`}>
                          <span className={`text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#555]' : 'text-gray-400'}`}>{t("ui.select_run")}</span>
                          {selectedRun && <button onClick={() => {
                      setSelectedRun(null);
                      setIsRunPickerOpen(false);
                    }} className="text-[9px] font-bold text-primary hover:underline"> {t("ui.clear")} </button>}
                        </div>
                        <div className="max-h-60 overflow-y-auto custom-scrollbar">
                          {projectScheduleType === 'Specified times' ? projectSpecifiedTimes.length > 0 ? projectSpecifiedTimes.map(time => <button key={time.id} onClick={() => {
                      setSelectedRun({
                        date: time.date,
                        time: time.time
                      });
                      setIsRunPickerOpen(false);
                    }} className={`w-full text-start px-3 py-2 text-[11px] rounded-xs transition-colors mb-1 last:mb-0 ${selectedRun?.date === time.date && selectedRun?.time === time.time ? 'bg-primary/20 text-primary font-bold' : isDarkMode ? 'text-[#888] hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
                                  <div className="flex items-center justify-between">
                                    <span>{new Date(time.date).toLocaleDateString()}</span>
                                    <span className="font-mono">{time.time}</span>
                                  </div>
                                </button>) : <div className={`px-3 py-4 text-center text-[10px] italic ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}> {t("ui.no_specific_times_se")} </div> : <div className={`px-3 py-4 text-center text-[10px] italic ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}> {t("ui.recurring_schedule_a")} </div>}
                        </div>
                      </motion.div>
                    </>}
                </div>
              </div>
              {/* Visual Divider after Scheduled Runs */}
              <div className={`h-6 w-[1px] ${isDarkMode ? 'bg-[#1F1F1F]' : 'bg-gray-200'}`} />
            </div>}
  
          <button onClick={() => setIsVariablesModalOpen(true)} title={t("ui.variables_ctrlv")} className={`p-2 rounded-full transition-colors flex items-center justify-center ${isDarkMode ? 'text-[#666] hover:text-white' : 'text-gray-400 hover:text-black'}`}>
            <Variable className="size-4" />
          </button>
  
          <button onClick={() => setIsTargetRoutingOpen(true)} title={t("ui.target_routing_ctrlt")} className={`p-2 rounded-full transition-colors flex items-center justify-center ${isDarkMode ? 'text-[#666] hover:text-white' : 'text-gray-400 hover:text-black'}`}>
            <Target className="size-4" />
          </button>
  
          <button onClick={() => setIsAppearanceOpen(true)} title={t("ui.appearance_ctrla")} className={`p-2 rounded-full transition-colors flex items-center justify-center ${isDarkMode ? 'text-[#666] hover:text-white' : 'text-gray-400 hover:text-black'}`}>
            <Paintbrush className="size-4" />
          </button>
  
          <button onClick={() => setIsProjectSettingsOpen(true)} title={t("ui.project_settings_ctr")} className={`p-2 rounded-full transition-colors flex items-center justify-center ${isDarkMode ? 'text-[#666] hover:text-white' : 'text-gray-400 hover:text-black'}`}>
            <Settings className="size-4" />
          </button>
          
          <button onClick={() => setIsPublishModalOpen(true)} title="Publish" className="flex items-center gap-2 px-3 py-1.5 border text-[11px] font-bold tracking-tight uppercase rounded-sm transition-all shadow-sm active:scale-95 bg-primary text-white border-primary hover:brightness-110">
            <UploadCloud className="size-3.5" /> Publish 
          </button>
            <div className="flex items-center gap-3">
              <div className={`flex items-center rounded-sm transition-all shadow-sm ${isDarkMode ? 'bg-[#1F1F1F]' : 'bg-gray-100'}`}>
                <button onClick={() => setIsPlaying(!isPlaying)} title={`${isPlaying ? t("ui.stop") : t("ui.run")} (Ctrl+R)`} className={`h-[30px] px-4 min-w-[76px] justify-center transition-all text-[11px] font-black uppercase tracking-widest flex items-center gap-2 rounded-s ${isPlaying ? 'bg-[#FF5252] text-white hover:brightness-110' : 'bg-[linear-gradient(90deg,#69C9C3_0%,#18A6D4_50%,#4973e6_100%)] text-white hover:brightness-110'}`}>
                  {isPlaying ? <Square className="size-3 text-white fill-white" /> : <Play className="size-3 text-white fill-white" />}
                  {isPlaying ? t("ui.stop") : t("ui.run")}
                </button>
                {projectLanguages.length > 0 && <div className="relative h-full flex items-center">
                    <button onClick={() => {
                if (!isPlaying && projectLanguages.length > 1) {
                  setIsLanguagePickerOpen(!isLanguagePickerOpen);
                }
              }} className={`w-[36px] justify-center h-[30px] transition-all flex items-center gap-1.5 rounded-e text-white hover:brightness-110 border-s-2 ${isPlaying ? 'bg-[#FF5252] border-[#b71c1c] cursor-default' : `bg-[linear-gradient(90deg,#4973e6_0%,#8039FA_100%)] border-[#2a15df] ${projectLanguages.length > 1 ? 'cursor-pointer' : 'cursor-default'}`}`}>
                      <span className={`text-[8px] font-black opacity-80 uppercase text-center ${!isPlaying && projectLanguages.length > 1 ? 'ml-[5px]' : ''}`}>{previewLanguage || '??'}</span>
                      {projectLanguages.length > 1 && !isPlaying && <ChevronDown className={`size-3 transition-transform -translate-x-[4px] ${isLanguagePickerOpen ? 'rotate-180' : ''}`} />}
                    </button>
                    {isLanguagePickerOpen && projectLanguages.length > 1 && !isPlaying && <>
                        <div className="fixed inset-0 z-[100]" onClick={() => setIsLanguagePickerOpen(false)} />
                        <motion.div initial={{
                  opacity: 0,
                  y: 5
                }} animate={{
                  opacity: 1,
                  y: 0
                }} className={`absolute end-0 top-full mt-1 min-w-[160px] rounded shadow-2xl z-[110] p-1 border ${isDarkMode ? 'bg-[#101827] border-[#2A2A2F]' : 'bg-white border-gray-200'}`}>
                          {projectLanguages.map(lang => {
                    const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === lang);
                    return <button key={lang} onClick={() => {
                      setPreviewLanguage(lang);
                      setIsLanguagePickerOpen(false);
                    }} className={`w-full text-start px-3 py-2.5 text-[10px] font-bold uppercase tracking-widest rounded transition-colors flex items-center justify-between ${previewLanguage === lang ? 'bg-primary/20 text-primary' : isDarkMode ? 'text-[#888] hover:bg-white/5 hover:text-white' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
                                <div className="flex flex-col">
                                  <span>{langInfo ? langInfo.name.split(' (')[0] : lang}</span>
                                  <span className="text-[7px] opacity-40 font-mono italic">{lang}</span>
                                </div>
                                {lang === projectLanguages[0] && <span className="text-[7px] font-black bg-primary/10 text-primary px-1 rounded">{t("ui.def")}</span>}
                              </button>;
                  })}
                        </motion.div>
                      </>}
                  </div>}
              </div>
            </div>

            {/* User Avatar with hover dropdown */}
            {currentUser && (
              <div 
                className="relative flex items-center h-full py-2"
                onMouseEnter={() => {
                  if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
                  setIsUserMenuOpen(true);
                }}
                onMouseLeave={() => {
                  leaveTimeout.current = setTimeout(() => setIsUserMenuOpen(false), 200);
                }}
              >
                <div 
                  className={`size-8 rounded-full border flex items-center justify-center text-xs font-bold font-mono overflow-hidden transition-all shadow-sm select-none cursor-pointer bg-gradient-to-br from-[#8039FA] to-[#4973e6] text-white border-transparent hover:scale-105 active:scale-95`}
                >
                  {currentUser.avatarUrl && !avatarLoadError ? (
                    <img 
                      src={currentUser.avatarUrl} 
                      alt="User Avatar" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarLoadError(true)}
                    />
                  ) : (
                    <span>
                      {(() => {
                        const first = currentUser.firstName ? currentUser.firstName[0] : '';
                        const last = currentUser.lastName ? currentUser.lastName[0] : '';
                        const initials = (first + last).toUpperCase();
                        return initials || currentUser.email[0].toUpperCase() || 'U';
                      })()}
                    </span>
                  )}
                </div>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      onMouseEnter={() => {
                        if (leaveTimeout.current) clearTimeout(leaveTimeout.current);
                      }}
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className={`absolute end-0 top-full mt-2 w-64 border shadow-2xl rounded-sm p-4 z-[110] transition-colors text-start ${
                        isDarkMode ? 'bg-[#101827] border-[#2A2A2F] text-white' : 'bg-white border-gray-200 text-slate-800'
                      }`}
                    >
                      {/* User details */}
                      <div className="flex items-center gap-3 pb-3 mb-3 border-b border-gray-500/20">
                        <div className="size-10 rounded-full border flex items-center justify-center text-sm font-bold font-mono overflow-hidden bg-gradient-to-br from-[#8039FA] to-[#4973e6] text-white border-transparent shrink-0">
                          {currentUser.avatarUrl && !avatarLoadError ? (
                            <img 
                              src={currentUser.avatarUrl} 
                              alt="Profile" 
                              className="w-full h-full object-cover" 
                              referrerPolicy="no-referrer"
                              onError={() => setAvatarLoadError(true)}
                            />
                          ) : (
                            <span>
                              {(() => {
                                const first = currentUser.firstName ? currentUser.firstName[0] : '';
                                const last = currentUser.lastName ? currentUser.lastName[0] : '';
                                const initials = (first + last).toUpperCase();
                                return initials || currentUser.email[0].toUpperCase() || 'U';
                              })()}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className={`text-[12px] font-black tracking-wide uppercase truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            {currentUser.firstName} {currentUser.lastName}
                          </div>
                          <div className="text-[10px] font-mono opacity-70 truncate">
                            {currentUser.email}
                          </div>
                          <div className="flex items-center gap-1.5 mt-1">
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider ${
                              isDarkMode ? 'bg-primary/20 text-primary' : 'bg-[#e0f2fe] text-[#0369a1]'
                            }`}>
                              {currentUser.role}
                            </span>
                            {currentUser.organization && (
                              <span className={`text-[9px] font-bold opacity-60 tracking-wider truncate uppercase max-w-[100px]`} title={currentUser.organization.name}>
                                {currentUser.organization.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Admin link & logout */}
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={handleAdminLogin}
                          disabled={isAdminLoading}
                          className={`w-full flex items-center justify-between px-2.5 py-2 text-[9px] font-black uppercase tracking-widest rounded transition-all text-start ${
                            isDarkMode 
                              ? 'text-gray-300 hover:bg-white/5 hover:text-white' 
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          } ${isAdminLoading ? 'opacity-70 cursor-wait' : ''}`}
                        >
                          <div className="flex items-center gap-2">
                            {isAdminLoading ? <Loader2 className="size-3 animate-spin" /> : <ExternalLink className="size-3" />}
                            {t("ui.admin")}
                          </div>
                        </button>
                        
                        <button
                          onClick={handleLogout}
                          className={`w-full flex items-center gap-2 px-2.5 py-2 text-[9px] font-black uppercase tracking-widest rounded transition-all text-red-500 text-start ${
                            isDarkMode ? 'hover:bg-red-500/10 hover:text-red-400' : 'hover:bg-red-50 hover:text-red-600'
                          }`}
                        >
                          <LogOut className="size-3" />
                          {t("ui.logout")}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </header>

      <div className={`flex flex-1 overflow-hidden relative ${isDarkMode ? '' : 'bg-[#F0F0F3]'}`}>
        <main className={`flex-1 flex flex-col overflow-hidden relative transition-colors ${isDarkMode ? 'bg-surface' : 'bg-[#F9F9FB]'}`}>
          <motion.div key={currentSceneId} initial={{
          opacity: 0.65
        }} animate={{
          opacity: 1
        }} transition={{
          duration: 0.25,
          ease: "easeOut"
        }} ref={scrollContainerRef} onMouseDown={handleWorkspaceMouseDown} className={`flex-1 overflow-x-auto overflow-y-auto relative flex flex-col ${isPanning ? 'cursor-grabbing select-none' : 'cursor-grab scroll-smooth'} ${selectionBox ? 'select-none' : ''} ${isDarkMode ? 'flow-canvas' : 'flow-canvas-light'}`}>
            {/* Step Headers - Now part of the horizontal scroll container */}
            <div className={`h-10 border-b sticky top-0 z-50 flex items-center min-w-max px-0 shadow-md transition-colors ${isDarkMode ? 'bg-[#141417] border-[#1F1F1F]' : 'bg-white border-gray-200'}`}>
              <div className="flex flex-1 items-center ps-0 relative">
                {/* Clock Icon Container */}
                <div className="w-8 h-10 flex items-center justify-center relative cursor-help shrink-0" onMouseEnter={() => setIsClockHovered(true)} onMouseLeave={() => setIsClockHovered(false)}>
                  <Clock className={`size-4 transition-colors ${isDarkMode ? 'text-[#666] hover:text-white' : 'text-gray-400 hover:text-black'}`} />
                  
                  <AnimatePresence>
                    {isClockHovered && <motion.div initial={{
                    opacity: 0,
                    y: 10,
                    scale: 0.95
                  }} animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1
                  }} exit={{
                    opacity: 0,
                    y: 10,
                    scale: 0.95
                  }} transition={{
                    duration: 0.15
                  }} className={`absolute start-2 top-10 w-96 p-4 border rounded shadow-2xl z-[1000] pointer-events-none transition-colors ${isDarkMode ? 'bg-[#121214] border-[#2A2A2F] text-[#E4E4E7]' : 'bg-white border-gray-200 text-gray-800'}`}>
                        <div className="flex flex-col gap-3.5 text-start text-xs">
                          {/* Scene */}
                          <div>
                            <div className="flex flex-col">
                              <span className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-[#e5c158] opacity-90' : 'text-amber-600'}`}>{t("ui.scene")} {projectType === 'Individual' ? 'Estimated Length' : 'Length'}</span>
                              <span className="font-mono text-[11px] font-bold mt-0.5">{formatDurationInUnits(clockIconTimelineData.sceneLength)}</span>
                            </div>
                            {projectScheduleType === 'Specified times' && selectedRun && <div className={`mt-1 font-mono text-[10px] flex items-center justify-between ${isDarkMode ? 'text-[#888]' : 'text-gray-500'}`}>
                                <span>{t("ui.starts")} {formatWallClockTime(clockIconTimelineData.sceneStartOffset)}</span>
                                <span>{t("ui.ends")} {formatWallClockTime(clockIconTimelineData.sceneStartOffset + clockIconTimelineData.sceneLength)}</span>
                              </div>}
                          </div>
                      
                          <div className={`border-t ${isDarkMode ? 'border-white/5' : 'border-gray-100'}`} />
                      
                          {/* Act */}
                          <div>
                            <div className="flex flex-col">
                              <span className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-[#7bc5cd] opacity-90' : 'text-cyan-600'}`}>{t("ui.act")} {projectType === 'Individual' ? 'Estimated Length' : 'Length'}</span>
                              <span className="font-mono text-[11px] font-bold mt-0.5">{formatDurationInUnits(clockIconTimelineData.actLength)}</span>
                            </div>
                            {projectScheduleType === 'Specified times' && selectedRun && <div className={`mt-1 font-mono text-[10px] flex items-center justify-between ${isDarkMode ? 'text-[#888]' : 'text-gray-500'}`}>
                                <span>{t("ui.starts")} {formatWallClockTime(clockIconTimelineData.actStartOffset)}</span>
                                <span>{t("ui.ends")} {formatWallClockTime(clockIconTimelineData.actStartOffset + clockIconTimelineData.actLength)}</span>
                              </div>}
                          </div>
                      
                          <div className={`border-t ${isDarkMode ? 'border-white/5' : 'border-gray-100'}`} />
                      
                          {/* Project */}
                          <div>
                            <div className="flex flex-col">
                              <span className={`text-[10px] font-black uppercase tracking-wider ${isDarkMode ? 'text-primary' : 'text-indigo-600'}`}>{t("ui.project")} {projectType === 'Individual' ? 'Estimated Length' : 'Length'}</span>
                              <span className="font-mono text-[11px] font-bold mt-0.5">{formatDurationInUnits(clockIconTimelineData.projectLength)}</span>
                            </div>
                            {projectScheduleType === 'Specified times' && selectedRun && <div className={`mt-1 font-mono text-[10px] flex items-center justify-between ${isDarkMode ? 'text-[#888]' : 'text-gray-500'}`}>
                                <span>{t("ui.starts")} {formatWallClockTime(0)}</span>
                                <span>{t("ui.ends")} {formatWallClockTime(clockIconTimelineData.projectLength)}</span>
                              </div>}
                          </div>
                        </div>
                      </motion.div>}
                  </AnimatePresence>
                </div>
                {columns.map(col => {
                const activeNode = activeNodeId ? nodes.find(n => n.id === activeNodeId) : null;
                const isActive = activeNode && activeNode.sceneId === currentSceneId && activeNode.columnIndex === col.index;
                return <div key={col.index} className={`w-[320px] flex items-center justify-between pe-8 group border-s h-10 px-4 cursor-default select-none transition-all duration-300 relative ${col.index === 0 && highlightedField === 'step-1' ? 'bg-red-500/10 ring-2 ring-inset ring-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse z-50' : isDarkMode ? 'border-[#1F1F1F]' : 'border-gray-200'}`} onContextMenu={e => {
                  e.preventDefault();
                  setContextMenu({
                    x: e.clientX,
                    y: e.clientY,
                    colIndex: col.index,
                    relativeY: 0
                  });
                }}>
                      {/* Execution Bar */}
                      {isActive && <div className="absolute top-0 start-0 end-0 h-[3px] bg-primary/20">
                          <motion.div initial={{
                      width: 0
                    }} animate={{
                      width: `${nodeProgress * 100}%`
                    }} transition={{
                      type: 'tween',
                      ease: 'linear'
                    }} className="h-full bg-primary shadow-[0_0_12px_rgba(128,57,250,0.8)]" />
                        </div>}

                      <div className="flex flex-col flex-1">
                        <div className="flex items-center justify-between">
                          <span className={`font-mono text-[9px] tracking-widest ${isActive ? 'text-primary' : col.index === 0 && highlightedField === 'step-1' ? 'text-red-500 font-bold' : isDarkMode ? 'text-[#555]' : 'text-gray-300'}`}> {t("ui.step")} {col.index + 1}
                          </span>
                          {selectedRun && <span className={`font-mono text-[9px] font-bold ${isDarkMode ? 'text-primary/70' : 'text-primary'}`}>
                              {(() => {
                          const start = new Date(`${selectedRun.date}T${selectedRun.time}`);
                          const current = new Date(start.getTime() + col.startTime * 1000);
                          return current.toLocaleTimeString('en-GB', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                          });
                        })()}
                            </span>}
                        </div>
                        <span className={`font-mono text-[10px] ${isActive ? 'text-secondary' : isDarkMode ? 'text-[#777]' : 'text-gray-400'}`}>
                           {col.duration.toFixed(1)}s
                           {col.breakdown && <span className="opacity-60 ms-1">
                               ({col.breakdown.pauseBefore === 0 ? '0' : `${col.breakdown.pauseBefore.toFixed(1)}s`} + {col.breakdown.audioLength.toFixed(1)}{t("ui.s_")} {col.breakdown.pauseAfter === 0 ? '0' : `${col.breakdown.pauseAfter.toFixed(1)}s`})
                             </span>}
                        </span>
                      </div>
                      <button onClick={e => {
                    e.stopPropagation();
                    handleInsertStepColumn(col.index);
                  }} className={`absolute end-4 p-1.5 rounded-sm cursor-pointer transition-all ${isDarkMode ? 'hover:bg-white/10 text-primary hover:text-white' : 'hover:bg-black/5 text-primary hover:text-primary-dark'} opacity-0 group-hover:opacity-100 z-50`} title={t("ui.insert_step_column")}>
                        <Plus className="size-3.5" />
                      </button>
                    </div>;
              })}
              </div>
            </div>
              {contextMenu && <div className="fixed bg-[#151E30] border border-[#333339] shadow-2xl py-1 z-[1000] rounded-sm min-w-[160px]" style={{
            top: contextMenu.y,
            insetInlineStart: contextMenu.x
          }}>
                {contextMenu.nodeId ? <>
                    {(() => {
                const node = nodes.find(n => n.id === contextMenu.nodeId);
                const isStep1 = node?.columnIndex === 0;
                return <button disabled={isStep1} onClick={() => !isStep1 && duplicateNode(contextMenu.nodeId!)} className={`w-full text-start px-4 py-2 text-[12px] flex items-center gap-2 transition-colors ${isStep1 ? 'text-[#E0E0E0]/30 cursor-not-allowed' : 'text-[#E0E0E0] hover:bg-white/5'}`}>
                          <Layers className={`size-3 ${isStep1 ? 'opacity-30' : ''}`} /> {t("ui.duplicate")} </button>;
              })()}
                    <button onClick={() => copyNode(contextMenu.nodeId!)} className="w-full text-start px-4 py-2 text-[12px] text-[#E0E0E0] hover:bg-white/5 transition-colors flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2"><Copy className="size-3" /> {t("ui.copy")}</span>
                      <span className="opacity-40 text-[10px]">({navigator.platform.toUpperCase().indexOf('MAC') >= 0 ? 'Cmd+C' : 'Ctrl+C'})</span>
                    </button>
                    <button onClick={() => cutNode(contextMenu.nodeId!)} className="w-full text-start px-4 py-2 text-[12px] text-[#E0E0E0] hover:bg-white/5 transition-colors flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2"><Scissors className="size-3" /> {t("ui.cut")}</span>
                      <span className="opacity-40 text-[10px]">({navigator.platform.toUpperCase().indexOf('MAC') >= 0 ? 'Cmd+X' : 'Ctrl+X'})</span>
                    </button>
                    <div className="h-[1px] bg-white/5 my-1" />
                    <button onClick={() => handleDeleteNode(contextMenu.nodeId!)} className="w-full text-start px-4 py-2 text-[12px] text-[#FF5252] hover:bg-[#FF5252]/10 transition-colors flex items-center gap-2">
                      <Trash2 className="size-3" /> {t("ui.delete_node")} </button>
                  </> : <>
                    <button onClick={() => handleAddNode(contextMenu.colIndex, contextMenu.relativeY)} className="w-full text-start px-4 py-2 text-[12px] text-[#E0E0E0] hover:bg-primary/20 hover:text-primary transition-colors flex items-center gap-2">
                      <Plus className="size-3" /> {t("ui.add_node_to_step")} {contextMenu.colIndex + 1}
                    </button>
                    {clipboardNodes.length > 0 && <button onClick={() => {
                const slotIndex = contextMenu.relativeY !== undefined ? Math.max(0, Math.floor((contextMenu.relativeY - 32) / 140)) : 0;
                pasteNode(contextMenu.colIndex, slotIndex);
              }} className="w-full text-start px-4 py-2 text-[12px] text-secondary hover:bg-secondary/10 transition-colors flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2"><Copy className="size-3 text-secondary" /> {t("ui.paste_node")}</span>
                        <span className="opacity-40 text-[10px] text-secondary">({navigator.platform.toUpperCase().indexOf('MAC') >= 0 ? 'Cmd+V' : 'Ctrl+V'})</span>
                      </button>}
                  </>}
              </div>}



            <div className="relative p-8" ref={workspaceRef} onMouseMove={e => {
            if (draggingNodeId || isPanning || selectionBox || !workspaceRef.current) return;
            const rect = workspaceRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const colIndex = Math.max(0, Math.floor((x - 32) / 320));
            const slotIndex = Math.max(0, Math.floor((y - 32) / 140));
            setHoveredPos({
              col: colIndex,
              slot: slotIndex
            });
          }} onMouseLeave={() => {
            if (!draggingNodeId && !contextMenu) setHoveredPos(null);
          }}>
              <div className="relative min-w-max" style={{
              minHeight: `${workspaceHeight}px`
            }}>
                <svg className="absolute inset-0 pointer-events-none w-full h-full z-0 overflow-visible" style={{ transform: lang === 'ar' || document.documentElement.dir === 'rtl' ? 'scaleX(-1)' : 'none' }}>
                  {activeProcessedNodes.map(source => {
                  const targets: {
                    id: string;
                    isDashed: boolean;
                  }[] = [];
                  if (source.routingType === 'Assign Node') {
                    if (source.routingConfig.assignedNodeId && source.routingConfig.assignedNodeId !== 'next-scene') {
                      targets.push({
                        id: source.routingConfig.assignedNodeId,
                        isDashed: false
                      });
                    }
                  } else if (source.routingType === 'Buttons') {
                    source.routingConfig.buttons?.forEach(b => {
                      if (b.nextNodeId && b.nextNodeId !== 'next-scene') {
                        targets.push({
                          id: b.nextNodeId,
                          isDashed: true
                        });
                      }
                    });
                  } else if (source.routingType === 'Variable') {
                    source.routingConfig.variableMappings?.forEach(m => {
                      if (m && m.nodeId && m.nodeId !== 'next-scene') {
                        targets.push({
                          id: m.nodeId,
                          isDashed: true
                        });
                      }
                    });
                  } else if (source.routingType === 'Geofence') {
                    if (source.routingConfig.geofenceInsideNodeId && source.routingConfig.geofenceInsideNodeId !== 'next-scene') {
                      targets.push({
                        id: source.routingConfig.geofenceInsideNodeId,
                        isDashed: true
                      });
                    }
                    if (source.routingConfig.geofenceOutsideNodeId && source.routingConfig.geofenceOutsideNodeId !== 'next-scene') {
                      targets.push({
                        id: source.routingConfig.geofenceOutsideNodeId,
                        isDashed: true
                      });
                    }
                  } else if (source.routingType === 'iBeacon') {
                    if (source.routingConfig.iBeaconImmediateNodeId && source.routingConfig.iBeaconImmediateNodeId !== 'next-scene') {
                      targets.push({
                        id: source.routingConfig.iBeaconImmediateNodeId,
                        isDashed: true
                      });
                    }
                    if (source.routingConfig.iBeaconNearNodeId && source.routingConfig.iBeaconNearNodeId !== 'next-scene') {
                      targets.push({
                        id: source.routingConfig.iBeaconNearNodeId,
                        isDashed: true
                      });
                    }
                    if (source.routingConfig.iBeaconFarNodeId && source.routingConfig.iBeaconFarNodeId !== 'next-scene') {
                      targets.push({
                        id: source.routingConfig.iBeaconFarNodeId,
                        isDashed: true
                      });
                    }
                    if (source.routingConfig.iBeaconUnknownNodeId && source.routingConfig.iBeaconUnknownNodeId !== 'next-scene') {
                      targets.push({
                        id: source.routingConfig.iBeaconUnknownNodeId,
                        isDashed: true
                      });
                    }
                  } else if (source.routingType === 'Barcode') {
                    if (source.routingConfig.barcodeRoutes) {
                      source.routingConfig.barcodeRoutes.forEach(r => {
                        if (r.nextNodeId && r.nextNodeId !== 'next-scene') {
                          targets.push({
                            id: r.nextNodeId,
                            isDashed: true
                          });
                        }
                      });
                    }
                    if (source.routingConfig.unknownBarcodeNodeId && source.routingConfig.unknownBarcodeNodeId !== 'next-scene') {
                      targets.push({
                        id: source.routingConfig.unknownBarcodeNodeId,
                        isDashed: true
                      });
                    }
                  } else if (source.routingType === 'Photo') {
                    if (source.routingConfig.photoNextNodeId && source.routingConfig.photoNextNodeId !== 'next-scene') {
                      targets.push({
                        id: source.routingConfig.photoNextNodeId,
                        isDashed: false
                      });
                    }
                  }
                  const validation = getNodeValidation(source);
                  const strokeColor = validation === 'error' ? "#FF5252" : validation === 'warning' ? "#FFB300" : "#4CAF50";
                  return targets.map((targetInfo, idx) => {
                    const target = activeProcessedNodes.find(n => n.id === targetInfo.id);
                    if (!target || target.id === source.id) return null;

                    // For Group projects, strictly only allow forward lines
                    if (projectType === 'Group' && target.columnIndex <= source.columnIndex) return null;

                    // Use getCoords for consistent positioning
                    const sCoords = getCoords(source.id);
                    const tCoords = getCoords(target.id);
                    const isExecuting = source.status === NodeStatus.EXECUTING;
                    const isCompleted = source.status === NodeStatus.COMPLETED;
                    const isHoveredPath = isExecuting && targetInfo.id === hoveredNextNodeId;
                    const isSingleRelevantPath = (isExecuting || isCompleted) && (source.routingType === 'Assign Node' || source.routingType === 'Photo');

                    // Routing Logic: check if this edge is the resolved one
                    const isResolvedPath = (isExecuting || isCompleted) && resolvedPaths[source.id] === targetInfo.id;

                    // Highlight if it's the decided path, or if it's assigned, or if it's hovered
                    const isHighlight = isHoveredPath || isResolvedPath || isSingleRelevantPath;
                    const isTraversedPlayPath = isPlaying && isCompleted && isHighlight;
                    const isAnimatedPlayPath = isPlaying && isExecuting && isHighlight;
                    const pathColor = isHighlight ? isTraversedPlayPath ? isDarkMode ? "#00838F" : "#00B8D4" : "#8039FA" : isExecuting ? isDarkMode ? "#004B57" : "#00838F" : strokeColor;
                    const pathWidth = isPlaying || isExecuting ? "1.5" : isHighlight ? "3" : "1.5";
                    const pathOpacity = isTraversedPlayPath ? "0.5" : isHighlight ? "1" : isExecuting ? "0.7" : "0.5";
                    const dashArray = targetInfo.isDashed ? "4 4" : "none";
                    const pathClassName = draggingNodeState ? "" : "transition-all duration-300";
                    const widthVal = parseFloat(pathWidth);
                    const start = {
                      x: sCoords.x + 220 + widthVal / 2,
                      y: sCoords.y + 45
                    };
                    const end = {
                      x: tCoords.x - widthVal / 2,
                      y: tCoords.y + 45
                    };
                    let cp1x: number;
                    let cp2x: number;
                    let cp1y = start.y;
                    let cp2y = end.y;
                    const colSpan = Math.abs(target.columnIndex - source.columnIndex);
                    let path: string;
                    const isForward = end.x > start.x;
                    const isSameRow = Math.abs(start.y - end.y) < 5;
                    if (isForward && colSpan === 1 && isSameRow) {
                      // Forward, adjacent columns, and on the same row: draw standard straight horizontal edge
                      path = `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
                    } else {
                      // Loopbacks (same-column or backwards), leaps over different levels (colSpan > 1), or adjacent columns on different rows
                      let cp1x: number;
                      let cp2x: number;
                      let cp1y = start.y;
                      let cp2y = end.y;
                      if (isForward) {
                        const offset = (end.x - start.x) * 2 / 3;
                        cp1x = start.x + offset;
                        cp2x = end.x - offset;
                        if (colSpan > 1) {
                          // Arch upward to prevent overlapping with intermediate straight edges and nodes
                          const archHeight = Math.min(180, 40 * colSpan);
                          cp1y = start.y - archHeight;
                          cp2y = end.y - archHeight;
                        } else {
                          // Adjacent columns on different rows: elegant S-curve with flat start/end tangents
                          cp1y = start.y;
                          cp2y = end.y;
                        }
                      } else {
                        const dx = Math.abs(start.x - end.x);
                        const offset = Math.max(120, Math.min(300, dx * 2 / 3));
                        cp1x = start.x + offset;
                        cp2x = end.x - offset;

                        // Backward/same-column connections: loop vertically (upwards) to avoid overlapping standard links
                        const effectiveSpan = Math.max(1, colSpan);
                        const archHeight = Math.min(240, 80 + effectiveSpan * 50);
                        cp1y = start.y - archHeight;
                        cp2y = end.y - archHeight;
                      }
                      path = `M ${start.x} ${start.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${end.x} ${end.y}`;
                    }
                    return <g key={`${source.id}-${target.id}-${idx}`}>
                          {/* Base Connection Path */}
                          <path d={path} fill="none" stroke={pathColor} strokeWidth={pathWidth} strokeDasharray={dashArray} strokeLinecap="butt" className={pathClassName} style={{
                        color: pathColor,
                        opacity: pathOpacity
                      }} />
                          {/* Animated Overlay Flow Path */}
                          <path d={path} fill="none" stroke={pathColor} strokeWidth={pathWidth} strokeDasharray="6 6" strokeLinecap="round" className="animate-slow-dash pointer-events-none" style={{
                        color: pathColor,
                        opacity: Math.min(1.0, (parseFloat(pathOpacity) || 0.6) * 1.35),
                        filter: isDarkMode ? 'brightness(1.95) saturate(1.55)' : 'brightness(1.55) saturate(1.35)'
                      }} />
                        </g>;
                  });
                })}
                </svg>

                {selectionBox && <div className="absolute border border-primary/50 bg-primary/10 pointer-events-none z-50" style={{
                insetInlineStart: Math.min(selectionBox.startX, selectionBox.currentX) - 32,
                top: Math.min(selectionBox.startY, selectionBox.currentY) - 32,
                width: Math.abs(selectionBox.currentX - selectionBox.startX),
                height: Math.abs(selectionBox.currentY - selectionBox.startY)
              }} />}

                <div className="flex relative z-10">
                  {columns.map(col => {
                  const isHighlightedStep1 = col.index === 0 && highlightedField === 'step-1';
                  return <div key={col.index} className={`w-[320px] flex flex-col gap-12 pt-8 relative px-[50px] border-s first:border-s-0 transition-all duration-300 ${isHighlightedStep1 ? 'bg-red-500/5 ring-2 ring-inset ring-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.1)]' : 'border-white/5'}`} style={{
                    minHeight: `${workspaceHeight}px`
                  }} onContextMenu={e => {
                    if (e.target === e.currentTarget) {
                      e.preventDefault();
                      if (!workspaceRef.current) return;
                      const rect = workspaceRef.current.getBoundingClientRect();
                      setContextMenu({
                        x: e.clientX,
                        y: e.clientY,
                        colIndex: col.index,
                        relativeY: e.clientY - rect.top
                      });
                    }
                  }}>
                    {/* Visual Drop Zone Highlight */}
                    {(() => {
                      const isActive = hoveredPos?.col === col.index || contextMenu && !contextMenu.nodeId && contextMenu.colIndex === col.index;
                      if (!isActive) return null;

                      // Enforcement: First column only allows one node
                      if (col.index === 0) {
                        const existingInCol0 = nodes.find(n => n.columnIndex === 0 && n.id !== draggingNodeId);
                        if (existingInCol0) return null;
                      }
                      const slot = hoveredPos ? hoveredPos.slot : Math.max(0, Math.floor(((contextMenu?.relativeY ?? 0) - 32) / 140));
                      const isStrongHighlight = !!draggingNodeId || !!contextMenu;
                      return <motion.div initial={{
                        opacity: 0,
                        scale: 0.95
                      }} animate={{
                        opacity: isStrongHighlight ? 1 : 0.5,
                        scale: 1
                      }} className="absolute w-[220px] rounded-sm bg-primary/5 pointer-events-none z-0" style={{
                        top: `${slot * 140 + 32}px`,
                        insetInlineStart: '50px',
                        height: '90px',
                        border: '2px dashed rgba(0, 229, 255, 0.4)',
                        boxShadow: '0 0 20px rgba(128,57,250,0.15)',
                        transformOrigin: 'top'
                      }} />;
                    })()}

                    {activeProcessedNodes.filter(n => n.columnIndex === col.index && n.id !== draggingNodeId).map(node => {
                      const isBeingDragged = draggingNodeId ? selectedNodeIds.includes(draggingNodeId) ? selectedNodeIds.includes(node.id) : draggingNodeId === node.id : false;
                      const isCompleted = node.status === NodeStatus.COMPLETED;
                      const nodeOpacity = isBeingDragged ? 0 : isPlaying && isCompleted ? 0.5 : 1;
                      const isSelected = selectedNodeIds.includes(node.id) || selectedNodeId === node.id;
                      return <motion.div key={node.id} layout initial={{
                        opacity: 0,
                        scale: 0.8
                      }} animate={{
                        opacity: nodeOpacity,
                        scale: 1
                      }} transition={{
                        layout: {
                          type: 'spring',
                          stiffness: 350,
                          damping: 30
                        },
                        opacity: {
                          duration: 0.35,
                          ease: "easeOut"
                        },
                        scale: {
                          duration: 0.35,
                          ease: "easeOut"
                        }
                      }} className="absolute start-[50px] w-[220px]" style={{
                        top: `${node.displaySlot * 140 + 32}px`,
                        pointerEvents: isBeingDragged ? 'none' : 'auto'
                      }}>
                          <NodeCard node={node} isSelected={isSelected} validation={getNodeValidation(node)} isDarkMode={isDarkMode} onMouseEnter={() => setHoveredNodeId(node.id)} onMouseLeave={() => setHoveredNodeId(null)} onClick={e => {
                          if (!e.shiftKey && !draggingNodeState) {
                            setSelectedNodeId(node.id);
                            setSelectedNodeIds([node.id]);
                          }
                        }} onMouseDown={e => handleMouseDown(node.id, e)} onContextMenu={e => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (!workspaceRef.current) return;
                          const rect = workspaceRef.current.getBoundingClientRect();
                          setContextMenu({
                            x: e.clientX,
                            y: e.clientY,
                            colIndex: col.index,
                            relativeY: e.clientY - rect.top,
                            nodeId: node.id
                          });
                        }} />

                          {/* Node workflow stop or routing indicators */}
                          {(() => {
                          const activeActs = (worldStructure || []).filter(act => projectScheduleType !== 'User initiated' || act.id !== 'prelude');
                          const firstAct = activeActs?.[0];
                          const firstScene = firstAct?.scenes?.[0];
                          const isFirstNodeOfProject = firstScene && node.sceneId === firstScene.id && node.columnIndex === 0;
                          return <>
                                {isFirstNodeOfProject && <div className={`absolute start-[-24px] top-[45px] w-8 h-8 rounded-full border shadow-md flex items-center justify-center z-30 select-none cursor-pointer transition-all duration-300 ${isDarkMode ? 'bg-[#162D1C] border-green-900/60 text-green-400' : 'bg-green-50 border-green-100 text-green-600'}`} style={{
                              transform: isSelected ? 'translateX(-6px) translateY(calc(-50% - 6px)) scale(1.05)' : 'translateY(-50%)'
                            }} onClick={e => {
                              e.stopPropagation();
                              setIsPlaying(!isPlaying);
                            }} title={t("ui.run_workflow")}>
                                    <Play className="w-3.5 h-3.5 fill-current text-current animate-pulse ms-0.5" />
                                  </div>}

                                {(() => {
                              if (node.routingType === 'End') {
                                return <div className={`absolute end-[-16px] top-[45px] w-8 h-8 rounded-full border shadow-md flex items-center justify-center z-30 select-none transition-all duration-300 ${isDarkMode ? 'bg-[#2D1616] border-red-900/60 text-red-300' : 'bg-red-50 border-red-100 text-red-600'}`} style={{
                                  transform: isSelected ? 'translateX(6px) translateY(calc(-50% - 6px)) scale(1.05)' : 'translateY(-50%)'
                                }} title={t("ui.end_of_workflow")}>
                                        <Octagon className="w-4 h-4 fill-current text-current animate-pulse" />
                                      </div>;
                              }
                              const outOfScene = getNodeOutOfSceneTarget(node);
                              if (outOfScene) {
                                const dest = outOfScene.destination;
                                return <button type="button" onMouseDown={e => {
                                  e.stopPropagation();
                                }} onClick={e => {
                                  e.stopPropagation();
                                  e.preventDefault();
                                  handleJumpToNode(dest.actId || '', dest.sceneId, dest.nodeId);
                                }} className={`group/route absolute end-[-16px] top-[45px] w-8 h-8 rounded-full border shadow-md flex items-center justify-center z-30 select-none transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer ${isDarkMode ? 'bg-[#101827] border-[#8039FA]/40 text-[#8039FA] hover:bg-[#151E30] hover:border-[#8039FA] hover:text-[#8039FA]' : 'bg-cyan-50 border-cyan-100 text-cyan-600 hover:bg-cyan-100 hover:text-cyan-700 hover:border-cyan-300'}`} style={{
                                  transform: isSelected ? 'translateX(6px) translateY(calc(-50% - 6px)) scale(1.05)' : 'translateY(-50%)'
                                }}>
                                        <ArrowUpRight className="w-4 h-4" />
                                        
                                        {/* Destination Tooltip */}
                                        <div className={`absolute bottom-full mb-2 end-0 hidden group-hover/route:flex flex-col gap-1 rounded-md px-3 py-2 text-[10px] leading-relaxed shadow-xl border whitespace-nowrap z-50 pointer-events-none transition-all duration-200 ${isDarkMode ? 'bg-[#18181B] border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-800'}`} style={{
                                    maxWidth: '200px'
                                  }}>
                                          <div className="font-semibold text-[8px] uppercase tracking-wider text-cyan-500 flex items-center gap-1">
                                            <span className="w-1 h-3 bg-cyan-500 rounded-sm inline-block"></span> {t("ui.jump_outside_scene")} </div>
                                          <div className="flex flex-col gap-0.5 border-t pt-1 border-opacity-10 font-mono text-start">
                                            <div><strong className="opacity-60 text-[8px]">{t("ui.act")}</strong> {dest.actName}</div>
                                            <div><strong className="opacity-60 text-[8px]">{t("ui.scene")}</strong> {dest.sceneName}</div>
                                            {dest.nodeCode ? <div className="truncate max-w-[150px]"><strong className="opacity-60 text-[8px]">{t("ui.node")}</strong> {dest.nodeCode} - {dest.nodeTitle}</div> : <div className="italic opacity-50 text-[8px]">{t("ui.starts_from_first_no")}</div>}
                                          </div>
                                          <div className="text-[7px] text-cyan-500 font-bold mt-0.5 border-t pt-1 border-dotted border-opacity-20 text-center animate-pulse"> {t("ui.click_to_teleport")} </div>
                                        </div>
                                      </button>;
                              }
                              return null;
                            })()}
                              </>;
                        })()}
                        </motion.div>;
                    })}
                    </div>;
                })}
                </div>
              </div>
              {draggingNodeId && draggingNodeState && <div className="absolute pointer-events-none z-[1000]" style={{
              insetInlineStart: `${draggingNodeState.x}px`,
              top: `${draggingNodeState.y}px`
            }}>
                  {(() => {
                const draggingNode = processedNodes.find(n => n.id === draggingNodeId);
                if (!draggingNode) return null;
                const renderingNodes = selectedNodeIds.includes(draggingNodeId) ? processedNodes.filter(n => selectedNodeIds.includes(n.id)) : [draggingNode];
                return renderingNodes.map((node, i) => <div key={`drag-${node.id}`} className={i > 0 ? "absolute start-0 top-0 opacity-80" : "relative z-10"} style={{
                  transform: `translate(${i * 15}px, ${i * 15}px)`
                }}>
                        <NodeCard node={node} isSelected={true} validation={getNodeValidation(node)} isDarkMode={isDarkMode} onClick={e => {}} onMouseDown={e => {}} onContextMenu={e => {}} isDraggingVisual />
                      </div>);
              })()}
                </div>}
            </div>
          </motion.div>

          {/* Floating ⌘ Keyboard Shortcuts & Help Panel */}
          <div className="absolute bottom-4 start-4 z-[100] flex items-center gap-2">
            {/* Help & Documentation Button */}
            <button type="button" onClick={() => window.open(`/help/index.html?theme=${isDarkMode ? 'dark' : 'light'}&lang=${lang}`, '_blank')} className={`p-2 flex items-center justify-center transition-all duration-200 active:scale-95 hover:scale-105 ${isDarkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'}`} title={t("ui.help__documentation")}>
              <HelpCircle className="size-5" />
            </button>

            {/* Keyboard Shortcuts Trigger Group */}
            <div className="relative">
              <AnimatePresence>
                {isShortcutsOpen && <motion.div initial={{
                opacity: 0,
                y: 10,
                scale: 0.95
              }} animate={{
                opacity: 1,
                y: 0,
                scale: 1
              }} exit={{
                opacity: 0,
                y: 10,
                scale: 0.95
              }} transition={{
                duration: 0.15
              }} className={`absolute start-0 bottom-12 mb-2 w-80 p-5 rounded-lg border shadow-2xl z-[110] transition-colors ${isDarkMode ? 'bg-[#151E30] border-[#2A2A2F] text-[#E4E4E7]' : 'bg-white border-gray-200 text-gray-800'}`}>
                    <div className={`flex items-center gap-2 mb-4 border-b pb-2 ${isDarkMode ? 'border-[#2A2A2F]' : 'border-gray-100'}`}>
                      <span className="text-xs font-black uppercase tracking-wider text-[#4CAF50]">{t("ui.keyboard_shortcuts")}</span>
                    </div>

                    <div className="space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar pe-1 text-start">
                      <div>
                        <h3 className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t("ui.settings_screens")}</h3>
                        <div className="space-y-1.5 font-mono text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.change_history")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrlh")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.project_issues")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrli")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.variables")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrlv")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.target_routing_setup")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrlt")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.appearance")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrla")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.project_settings")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrlp")}</span>
                          </div>
                        </div>
                      </div>

                      <div className={`border-t ${isDarkMode ? 'border-white/5' : 'border-gray-100'} my-3`} />

                      <div>
                        <h3 className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t("ui.commands")}</h3>
                        <div className="space-y-1.5 font-mono text-[11px]">
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.delete_node")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.delete")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.previous_node_in_his")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrl")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.next_node_in_history")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrl")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.copy")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrlc__cmdc")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.cut")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrlx__cmdx")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.multi_select")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] text-end ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.shiftclick__shiftdra")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.export")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrle")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.run")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.ctrlr")}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className={`${isDarkMode ? 'text-[#AAA]' : 'text-gray-600'}`}>{t("ui.close_modals__desele")}</span>
                            <span className={`px-1.5 py-0.5 rounded border text-[10px] ${isDarkMode ? 'bg-[#2A2A2F] border-transparent text-[#CCC]' : 'bg-gray-100 border-gray-200 text-gray-700'}`}>{t("ui.esc")}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>}
              </AnimatePresence>

              {/* The Hoverable Trigger Badge */}
              <button type="button" onMouseEnter={() => setIsShortcutsOpen(true)} onMouseLeave={() => setIsShortcutsOpen(false)} className={`p-2 flex items-center justify-center transition-all duration-200 active:scale-95 hover:scale-105 cursor-help ${isDarkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'}`} style={{
              outline: 'none'
            }}>
                <span className="font-semibold select-none text-base leading-none">⌘</span>
              </button>
            </div>
          </div>

          {/* Floating Lower Right Light/Dark Mode Switcher */}
          <div className="absolute bottom-4 end-4 z-[100] flex items-end">
            <button type="button" onClick={() => setIsDarkMode(!isDarkMode)} className={`p-2 flex items-center justify-center transition-all duration-200 active:scale-95 hover:scale-105 ${isDarkMode ? 'text-zinc-400 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'}`} title={isDarkMode ? t("ui.switch_light_mode") : t("ui.switch_dark_mode")}>
              {isDarkMode ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </button>
          </div>
        </main>

        <aside className={`w-[320px] border-s flex flex-col z-40 overflow-hidden transition-colors ${isDarkMode ? 'bg-[#101010] border-[#1F1F1F]' : 'bg-white border-gray-200'}`}>
          {isPlaying ? <MobilePreview isPlaying={isPlaying} activeNodeId={activeNodeId} nodeProgress={nodeProgress} nodes={nodes} columns={columns} worldStructure={worldStructure} currentActId={currentActId} currentSceneId={currentSceneId} resolvedPaths={resolvedPaths} runtimeVariables={runtimeVariables} previewLanguage={previewLanguage} projectButtonStyling={projectButtonStyling} projectIcon={projectIcon} interfaceColors={interfaceColors} projectTypography={projectTypography} projectBarcodes={projectBarcodes} ccEnabled={projectCCEnabled} charactersEnabled={projectCharactersEnabled} characters={projectCharacters} surveyUrl={projectSurveyUrl} enableVideoFeedback={projectEnableVideoFeedback} isDarkMode={isDarkMode} onButtonHover={setHoveredNextNodeId} onNodeComplete={handleMobileNodeComplete} onVariableUpdate={handleMobileVariableUpdate} /> : selectedNode ? <div className={`flex flex-col flex-1 overflow-y-auto custom-scrollbar transition-colors ${isDarkMode ? '' : 'bg-white'}`}>
              <div className="p-5 space-y-8">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className={`font-mono text-[9px] uppercase tracking-widest font-bold ${isDarkMode ? 'text-[#666]' : 'text-gray-300'}`}>{t("ui.node_id")} {selectedNode.code}</div>
                    <div className={`text-[9px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-secondary' : 'text-primary'}`}>{t("ui.entity")}</div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-1 relative">
                      <div className="flex items-center justify-between">
                        <label className={`block text-[9px] font-bold uppercase ms-0.5 ${isDarkMode ? 'text-[#555]' : 'text-gray-400'}`}>{t("ui.node_name")}</label>
                        <button onClick={() => setIsNodeDescriptionOpen(!isNodeDescriptionOpen)} className={`p-1.5 rounded transition-all cursor-pointer ${isNodeDescriptionOpen ? 'text-primary bg-primary/10 shadow-inner' : !selectedNode.description || selectedNode.description.trim() === '' ? `text-yellow-500 hover:text-yellow-400 hover:bg-yellow-500/10 ${highlightedField === 'description' ? 'ring-4 ring-yellow-500/50 animate-bounce' : ''}` : isDarkMode ? 'text-[#666] hover:bg-white/5 hover:text-[#AAA]' : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'} ${highlightedField === 'description' ? 'scale-125 ring-2 ring-yellow-500 bg-yellow-500/20' : ''}`} title={t("ui.edit_description")}>
                          <Quote className={`size-3.5 ${!selectedNode.description || selectedNode.description.trim() === '' ? 'text-yellow-500' : ''}`} />
                        </button>
                      </div>
                      <input type="text" value={selectedNode.title} onFocus={() => beginChange("Update Node", `Node ${selectedNode.code}: Name changed`)} onBlur={() => endChange()} onChange={e => updateNode(selectedNode.id, {
                    title: e.target.value
                  })} className={`w-full text-primary text-[14px] font-bold p-2 rounded-sm outline-none transition-colors border ${isDarkMode ? 'bg-[#111] border-[#222] focus:border-primary/50' : 'bg-gray-50 border-gray-100 focus:border-primary/50'}`} placeholder={t("ui.eg_opening_dialogue")} />

                      <AnimatePresence>
                        {isNodeDescriptionOpen && <motion.div initial={{
                      opacity: 0,
                      y: -10,
                      scale: 0.95
                    }} animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1
                    }} exit={{
                      opacity: 0,
                      y: -10,
                      scale: 0.95
                    }} className={`absolute top-full start-0 end-0 mt-2 z-[100] border shadow-2xl rounded p-3 transition-all duration-500 ${highlightedField === 'description' ? 'border-yellow-500 ring-4 ring-yellow-500/30' : isDarkMode ? 'bg-[#18181B] border-[#2A2A2F]' : 'bg-white border-gray-200'}`}>
                            <div className="flex items-center justify-between mb-2">
                               <span className={`text-[9px] font-bold uppercase ${isDarkMode ? 'text-[#555]' : 'text-gray-400'}`}>{t("ui.description")}</span>
                               <button onClick={() => setIsNodeDescriptionOpen(false)} className={`p-1 rounded-full cursor-pointer transition-colors ${isDarkMode ? 'text-[#555] hover:bg-white/10 hover:text-white' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-900'}`}>
                                 <X className="size-3" />
                               </button>
                            </div>
                            <textarea value={selectedNode.description} autoFocus onFocus={() => beginChange("Update Node", `Node ${selectedNode.code}: Description changed`)} onBlur={() => endChange()} onChange={e => updateNode(selectedNode.id, {
                        description: e.target.value
                      })} rows={4} className={`w-full text-[11px] p-2 rounded-sm outline-none transition-all duration-500 border resize-none leading-relaxed custom-scrollbar ${highlightedField === 'description' ? 'border-yellow-500 bg-yellow-500/5 ring-2 ring-yellow-500/20' : isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-[#AAA] focus:border-primary/30' : 'bg-[#F9F9FB] border-gray-100 text-gray-600 focus:border-primary/30'}`} placeholder={t("ui.describe_the_nodes_f")} />
                          </motion.div>}
                      </AnimatePresence>
                    </div>

                    {/* Node Tabs */}
                    <div className={`flex border-b ${isDarkMode ? 'border-white/5' : 'border-gray-100'}`}>
                      {(['Audio', 'Display', 'Routing'] as const).map(tab => {
                    const isDisplayDisabled = tab === 'Display' && (selectedNode.routingType === 'Barcode' || selectedNode.routingType === 'Photo');
                    return <button key={tab} disabled={isDisplayDisabled} onClick={() => setActiveNodeTab(tab)} className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider border-b-2 transition-all ${isDisplayDisabled ? 'opacity-40 cursor-not-allowed border-transparent text-gray-500 bg-transparent' : activeNodeTab === tab ? 'border-primary text-primary bg-primary/5 cursor-pointer' : `border-transparent cursor-pointer ${isDarkMode ? 'text-[#555] hover:text-[#888] hover:bg-white/5' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'}`}`} title={isDisplayDisabled ? t("ui.display_disabled_tooltip") : ''}>
                            {t(`ui.${tab.toLowerCase()}_tab`)}
                          </button>;
                  })}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-8">
                {/* Audio Section */}
                {activeNodeTab === 'Audio' && <section className={`space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300 w-full transition-all duration-500 ${highlightedField === 'audio' ? 'border-yellow-500 bg-yellow-500/5 ring-4 ring-yellow-500/20 p-3 rounded border scale-[1.01]' : ''}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Music className="size-3 text-primary" />
                    <h3 className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#888]' : 'text-gray-400'}`}>{t("ui.audio")}</h3>
                  </div>

                  <div className="space-y-3">
                    {projectLanguages.length > 0 ? projectLanguages.map((lang, idx) => {
                    const defaultLang = projectLanguages[0];
                    const defaultLength = selectedNode.audioFileLengths?.[defaultLang] || selectedNode.audioFileLength || 0;
                    const currentLength = selectedNode.audioFileLengths?.[lang] || 0;
                    const hasLengthMismatch = idx !== 0 && currentLength > 0 && defaultLength > 0 && Math.abs(currentLength - defaultLength) > 0.1;
                    const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === lang);
                    const flag = langInfo?.flag || '🌐';
                    const fullName = langInfo?.name || lang;
                    const langAudioFile = selectedNode.audioFiles?.[lang] || (idx === 0 ? selectedNode.audioFile : 'None');
                    return <div key={lang} className="flex flex-col gap-1 group/lang mb-4">
                            <div className="flex items-end gap-2">
                              <div className="shrink-0 w-8 h-[34px] flex items-center justify-center cursor-help" title={`${fullName} (${lang})`}>
                                 <span className="text-2xl grayscale-[0.2] hover:grayscale-0 transition-all leading-none">{flag}</span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <SmartFilePicker label={t("ui.audio_file")} value={langAudioFile} category="node-audio" isDarkMode={isDarkMode} fileInputRef={audioFileInputRef} accept=".wav,.mp3,.mid" hasError={hasLengthMismatch} errorMessage={t("issue.audio_length_mismatch", { lang: fullName, current: currentLength, default: defaultLength })} onSelect={val => {
                            const valName = val ? val.split('/').pop() : val;
                            const sample = [...VOCAL_SAMPLE_FILES, ...MUSIC_SAMPLE_FILES].find(f => f.name === valName);
                            const newFiles = {
                              ...(selectedNode.audioFiles || {}),
                              [lang]: val
                            };
                            const newLengths = {
                              ...(selectedNode.audioFileLengths || {}),
                              [lang]: sample ? sample.length : 15
                            };
                            const updates: Partial<Node> = {
                              audioFiles: newFiles,
                              audioFileLengths: newLengths
                            };

                            // If it's the default language, also update primary fields for compatibility/timeline
                            if (idx === 0) {
                              updates.audioFile = val;
                              updates.audioFileLength = sample ? sample.length : 15;
                            }
                            if (projectCCEnabled && val !== 'None') {
                              updates.audioVttFiles = {
                                ...(selectedNode.audioVttFiles || {}),
                                [lang]: val + '.vtt'
                              };
                              if (idx === 0) updates.audioVttFile = val + '.vtt';
                            }
                            updateNode(selectedNode.id, updates);
                          }} onClear={() => {
                            const newFiles = {
                              ...(selectedNode.audioFiles || {})
                            };
                            delete newFiles[lang];
                            const newLengths = {
                              ...(selectedNode.audioFileLengths || {})
                            };
                            delete newLengths[lang];
                            const updates: Partial<Node> = {
                              audioFiles: newFiles,
                              audioFileLengths: newLengths
                            };
                            if (idx === 0) {
                              updates.audioFile = 'None';
                              updates.audioFileLength = 0;
                            }
                            if (projectCCEnabled) {
                              const newVttFiles = {
                                ...(selectedNode.audioVttFiles || {})
                              };
                              delete newVttFiles[lang];
                              updates.audioVttFiles = newVttFiles;
                              if (idx === 0) updates.audioVttFile = 'None';
                            }
                            updateNode(selectedNode.id, updates);
                          }} />
                              </div>
                            </div>

                            {/* Audio Preview for this language */}
                            {langAudioFile && langAudioFile !== 'None' && <div dir="ltr" className="audio-player-container mt-1.5 mb-1.5 w-full">
                                {(() => {
                          const langAudioName = langAudioFile ? langAudioFile.split('/').pop() : langAudioFile;
                          const url = VOCAL_SAMPLE_FILES.some(f => f.name === langAudioName) ? getMediaUrl(langAudioFile, 'vocals') : getMediaUrl(langAudioFile, 'music');
                          return <WaveAudioPlayer src={url} waveWidth="240" waveHeight="40" color={isDarkMode ? "#8039FA" : "#18A6D4"} progressColor={isDarkMode ? "#8039FA" : "#18A6D4"} label={langAudioFile} onLoadError={handleAudioLoadError} onLoadSuccess={handleAudioLoadSuccess} />;
                        })()}
                              </div>}
                            
                            {projectCCEnabled && <div className="flex items-center gap-2 ps-2 mt-1 mb-2">
                                <Subtitles className={`size-3 shrink-0 ${isDarkMode ? 'text-[#888]' : 'text-gray-400'}`} />
                                <div className="flex-1">
                                  <SmartFilePicker label={`${t("ui.cc_file")} (${lang})`} value={selectedNode.audioVttFiles?.[lang] || (idx === 0 ? selectedNode.audioVttFile : 'None')} category="node-cc" isDarkMode={isDarkMode} accept=".vtt,.srt" onSelect={val => {
                            const newFiles = {
                              ...(selectedNode.audioVttFiles || {}),
                              [lang]: val
                            };
                            const updates: Partial<Node> = {
                              audioVttFiles: newFiles
                            };
                            if (idx === 0) updates.audioVttFile = val;
                            updateNode(selectedNode.id, updates);
                          }} onClear={() => {
                            const newFiles = {
                              ...(selectedNode.audioVttFiles || {})
                            };
                            delete newFiles[lang];
                            const updates: Partial<Node> = {
                              audioVttFiles: newFiles
                            };
                            if (idx === 0) updates.audioVttFile = 'None';
                            updateNode(selectedNode.id, updates);
                          }} />
                                </div>
                              </div>}
                          </div>;
                  }) : <div className="flex flex-col gap-1">
                        <SmartFilePicker label={t("ui.audio_file")} value={selectedNode.audioFile} category="node-audio" isDarkMode={isDarkMode} fileInputRef={audioFileInputRef} accept=".wav,.mp3,.mid" onSelect={val => {
                      const valName = val ? val.split('/').pop() : val;
                      const sample = [...VOCAL_SAMPLE_FILES, ...MUSIC_SAMPLE_FILES].find(f => f.name === valName);
                      const updates: Partial<Node> = {
                        audioFile: val,
                        audioFileLength: sample ? sample.length : selectedNode.audioFile === 'None' ? 15 : selectedNode.audioFileLength
                      };
                      if (projectCCEnabled && val !== 'None') {
                        updates.audioVttFile = val + '.vtt';
                      }
                      updateNode(selectedNode.id, updates);
                    }} onClear={() => {
                      const updates: Partial<Node> = {
                        audioFile: 'None',
                        audioFileLength: 0
                      };
                      if (projectCCEnabled) {
                        updates.audioVttFile = 'None';
                      }
                      updateNode(selectedNode.id, updates);
                    }} />

                        {/* Audio Preview for single/default language */}
                        {selectedNode.audioFile && selectedNode.audioFile !== 'None' && <div dir="ltr" className="audio-player-container mt-1.5 mb-1.5 w-full">
                            {(() => {
                        const selectedAudioName = selectedNode.audioFile ? selectedNode.audioFile.split('/').pop() : selectedNode.audioFile;
                        const url = VOCAL_SAMPLE_FILES.some(f => f.name === selectedAudioName) ? getMediaUrl(selectedNode.audioFile, 'vocals') : getMediaUrl(selectedNode.audioFile, 'music');
                        return <WaveAudioPlayer src={url} waveWidth="240" waveHeight="40" color={isDarkMode ? "#8039FA" : "#18A6D4"} progressColor={isDarkMode ? "#8039FA" : "#18A6D4"} label={selectedNode.audioFile} onLoadError={handleAudioLoadError} onLoadSuccess={handleAudioLoadSuccess} />;
                      })()}
                          </div>}

                        {projectCCEnabled && <div className="flex items-center gap-2 ps-2 mt-1 mb-2">
                            <Subtitles className={`size-3 shrink-0 ${isDarkMode ? 'text-[#888]' : 'text-gray-400'}`} />
                            <div className="flex-1">
                              <SmartFilePicker label={t("ui.cc_file")} value={selectedNode.audioVttFile} category="node-cc" isDarkMode={isDarkMode} accept=".vtt,.srt" onSelect={val => updateNode(selectedNode.id, {
                          audioVttFile: val
                        })} onClear={() => updateNode(selectedNode.id, {
                          audioVttFile: 'None'
                        })} />
                            </div>
                          </div>}
                      </div>}

                    {selectedNode.audioFile !== 'None' && <div className="space-y-4">
                        {((selectedNode.audioPauseBefore || 0) > 0 || (selectedNode.audioHold || 0) > 0) && <div className={`text-[10px] font-mono text-end p-1.5 rounded-sm border transition-colors ${isDarkMode ? 'text-[#666] bg-white/[0.02] border-white/5' : 'text-gray-400 bg-black/[0.02] border-gray-100'}`}>
                             {selectedNode.audioPauseBefore ? `Pause Before: ${(selectedNode.audioPauseBefore / 1000).toFixed(1)}s` : ''}
                             {selectedNode.audioPauseBefore && selectedNode.audioHold ? ` | ` : ''}
                             {selectedNode.audioHold ? `Pause After: ${(selectedNode.audioHold / 1000).toFixed(1)}s` : ''}
                          </div>}
                        <div className={`text-[10px] font-mono text-end ${isDarkMode ? 'text-[#888]' : 'text-gray-500'}`}> {t("ui.total_playtime")} {((selectedNode.audioPauseBefore || 0) / 1000 + (selectedNode.audioFileLength || 0) + (selectedNode.audioHold || 0) / 1000).toFixed(1)}s
                        </div>
                      </div>}

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.pause_before_ms")}</label>
                        <div className="relative">
                          <input type="number" value={selectedNode.audioPauseBefore || 0} onFocus={() => beginChange("Update Node", `Node ${selectedNode.code}: Pause Before modified`)} onBlur={() => endChange()} onChange={e => updateNode(selectedNode.id, {
                          audioPauseBefore: Number(e.target.value)
                        })} className={`w-full border p-2 text-[12px] font-mono outline-none rounded-sm ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-primary focus:border-primary' : 'bg-gray-50 border-gray-100 text-primary focus:border-primary'}`} placeholder={t("ui.0_ms")} />
                          <span className={`absolute end-2 top-1/2 -translate-y-1/2 text-[10px] font-bold ${isDarkMode ? 'text-[#555]' : 'text-gray-300'}`}>{t("ui.ms")}</span>
                        </div>
                      </div>
                      <div>
                        <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.pause_after_ms")}</label>
                        <div className="relative">
                          <input type="number" value={selectedNode.audioHold || 0} onFocus={() => beginChange("Update Node", `Node ${selectedNode.code}: Pause After modified`)} onBlur={() => endChange()} onChange={e => updateNode(selectedNode.id, {
                          audioHold: Number(e.target.value)
                        })} className={`w-full border p-2 text-[12px] font-mono outline-none rounded-sm ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-primary focus:border-primary' : 'bg-gray-50 border-gray-100 text-primary focus:border-primary'}`} placeholder={t("ui.0_ms")} />
                          <span className={`absolute end-2 top-1/2 -translate-y-1/2 text-[10px] font-bold ${isDarkMode ? 'text-[#555]' : 'text-gray-300'}`}>{t("ui.ms")}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1.5 ms-1">
                        <label className={`text-[9px] font-bold uppercase ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.background_volume")}</label>
                        <span className="text-[10px] font-mono text-secondary">{selectedNode.backgroundVolume}%</span>
                      </div>
                      <input type="range" min="0" max="100" value={selectedNode.backgroundVolume ?? 100} onMouseDown={() => beginChange("Update Node", `Node ${selectedNode.code}: Volume adjusted`)} onMouseUp={() => endChange()} onBlur={() => endChange()} onChange={e => updateNode(selectedNode.id, {
                      backgroundVolume: Number(e.target.value)
                    })} className={`w-full accent-primary h-1 rounded-lg appearance-none cursor-pointer ${isDarkMode ? 'bg-white/10' : 'bg-gray-200'}`} />
                    </div>
                  </div>
                </section>}

                {activeNodeTab === 'Display' && selectedNode.routingType !== 'Barcode' && <section className={`space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300 w-full transition-all duration-500 ${highlightedField === 'display' ? 'border-yellow-500 bg-yellow-500/5 ring-4 ring-yellow-500/20 p-3 rounded border scale-[1.01]' : ''}`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="size-3 text-secondary" />
                      <h3 className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#888]' : 'text-gray-400'}`}>{t("ui.display_media")}</h3>
                    </div>
                  </div>

                  {processedNodes.some(n => n.routingType === 'Photo' && n.columnIndex < selectedNode.columnIndex) && <div className="flex gap-2 p-1 bg-black/10 rounded-md mb-4 border border-white/5">
                      <button className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded ${!selectedNode.displayRecentNodePhotoId ? 'bg-primary text-black' : isDarkMode ? 'text-[#888] hover:text-[#AAA]' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => updateNode(selectedNode.id, {
                    displayRecentNodePhotoId: undefined
                  })}> {t("ui.fixed_assets")} </button>
                      <button className={`flex-1 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded ${selectedNode.displayRecentNodePhotoId ? 'bg-primary text-black' : isDarkMode ? 'text-[#888] hover:text-[#AAA]' : 'text-gray-500 hover:text-gray-700'}`} onClick={() => {
                    const prevPhotoNodes = processedNodes.filter(n => n.routingType === 'Photo' && n.columnIndex < selectedNode.columnIndex);
                    if (prevPhotoNodes.length > 0) {
                      updateNode(selectedNode.id, {
                        displayRecentNodePhotoId: prevPhotoNodes[prevPhotoNodes.length - 1].id,
                        displayImage: undefined,
                        displayImages: undefined
                      });
                    }
                  }}> {t("ui.recently_captured")} </button>
                    </div>}

                  {selectedNode.displayRecentNodePhotoId ? <div className="space-y-3">
                      <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.select_prior_photo_n")}</label>
                      <select value={selectedNode.displayRecentNodePhotoId} onChange={e => updateNode(selectedNode.id, {
                    displayRecentNodePhotoId: e.target.value
                  })} className={`w-full border p-2 text-[12px] outline-none rounded-sm mb-4 ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white focus:border-secondary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-secondary'}`}>
                        {processedNodes.filter(n => n.routingType === 'Photo' && n.columnIndex < selectedNode.columnIndex).map(n => <option key={n.id} value={n.id}>{n.title || 'Unnamed'}</option>)}
                      </select>
                      <SmartFilePicker label={t("ui.photo_overlay")} value={selectedNode.photoOverlay || ''} category="overlays" isDarkMode={isDarkMode} fileInputRef={fileInputRef} accept=".png,.jpg,.jpeg" onClear={() => updateNode(selectedNode.id, { photoOverlay: undefined })} onSelect={val => updateNode(selectedNode.id, {
                        photoOverlay: val
                      })} />
                    </div> : <div className="space-y-3">
                    {projectLanguages.length > 0 ? projectLanguages.map((lang, idx) => {
                    const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === lang);
                    const flag = langInfo?.flag || '🌐';
                    const fullName = langInfo?.name || lang;
                    return <div key={lang} className="flex items-end gap-2 group/lang">
                            <div className="shrink-0 w-10 h-[34px] flex items-center justify-center cursor-help" title={`${fullName} (${lang})`}>
                               <span className="text-[20px] grayscale-[0.2] hover:grayscale-0 transition-all leading-none">{flag}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <SmartFilePicker label={t("ui.background_media")} value={selectedNode.displayImages?.[lang] || (idx === 0 ? selectedNode.displayImage : 'None')} category="backgrounds" isDarkMode={isDarkMode} fileInputRef={fileInputRef} accept=".png,.jpg,.jpeg,.mp4,.webm" onSelect={val => {
                          const newImages = {
                            ...(selectedNode.displayImages || {}),
                            [lang]: val
                          };
                          const updates: Partial<Node> = {
                            displayImages: newImages
                          };
                          if (idx === 0) updates.displayImage = val;
                          updateNode(selectedNode.id, updates);
                        }} onClear={() => {
                          const newImages = {
                            ...(selectedNode.displayImages || {})
                          };
                          delete newImages[lang];
                          const updates: Partial<Node> = {
                            displayImages: newImages
                          };
                          if (idx === 0) updates.displayImage = undefined;
                          updateNode(selectedNode.id, updates);
                        }} />
                            </div>
                          </div>;
                  }) : <SmartFilePicker label={t("ui.background_media")} value={selectedNode.displayImage || ''} category="backgrounds" isDarkMode={isDarkMode} fileInputRef={fileInputRef} accept=".png,.jpg,.jpeg,.mp4,.webm" onSelect={val => updateNode(selectedNode.id, {
                    displayImage: val
                  })} onClear={() => updateNode(selectedNode.id, {
                    displayImage: undefined
                  })} />}
                  </div>}
                </section>}

                {activeNodeTab === 'Routing' && <section className={`space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300 w-full transition-all duration-500 ${highlightedField === 'routing' ? 'border-yellow-500 bg-yellow-500/5 ring-4 ring-yellow-500/20 p-3 rounded border scale-[1.01]' : ''}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <GitBranch className="size-3 text-secondary" />
                    <h3 className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.node_routing")}</h3>
                  </div>

                  {(() => {
                  const isNextSceneAvailable = (node: Node) => {
                    const activeActs = worldStructure.filter(act => projectScheduleType !== 'User initiated' || act.id !== 'prelude');
                    const currentActIdx = activeActs.findIndex(act => act.scenes.some(s => s.id === node.sceneId));
                    if (currentActIdx === -1) return false;
                    const currentAct = activeActs[currentActIdx];
                    const currentSceneIdx = currentAct.scenes.findIndex(s => s.id === node.sceneId);
                    if (currentSceneIdx === -1) return false;

                    // If there is another scene in the same act
                    if (currentSceneIdx < currentAct.scenes.length - 1) return true;

                    // If there is another act with scenes
                    for (let i = currentActIdx + 1; i < activeActs.length; i++) {
                      if (activeActs[i].scenes && activeActs[i].scenes.length > 0) return true;
                    }
                    return false;
                  };
                  const getRouteOptions = () => {
                    const formatNodeOptionText = (code: string, title?: string) => {
                      if (!title) return code;
                      const truncatedTitle = title.length > 30 ? title.substring(0, 30) + '...' : title;
                      return `${code} - ${truncatedTitle}`;
                    };
                    if (projectType === 'Individual') {
                      // For Individual projects: 
                      // "any node in the scene or to the start of any other scene"
                      // Start of any other scene means nodes in columnIndex = 0 of that scene.
                      const options: React.ReactNode[] = [];
                      const sceneActs = worldStructure.filter(a => a.id !== 'prelude');
                      const preludeAct = worldStructure.find(a => a.id === 'prelude');
                      const allActs = preludeAct ? [preludeAct, ...sceneActs] : sceneActs;
                      allActs.forEach(act => {
                        act.scenes.forEach(scene => {
                          const sceneNodes = nodes.filter(n => n.sceneId === scene.id);
                          if (scene.id === selectedNode.sceneId) {
                            // any node in the same scene
                            sceneNodes.forEach(n => {
                              options.push(<option key={n.id} value={n.id}>{scene.name} - {formatNodeOptionText(n.code, n.title)}</option>);
                            });
                          } else {
                            // "start" nodes of other scenes (let's say columnIndex min for that scene)
                            if (sceneNodes.length > 0) {
                              const minColIndex = Math.min(...sceneNodes.map(n => n.columnIndex));
                              const startNodes = sceneNodes.filter(n => n.columnIndex === minColIndex);
                              startNodes.forEach(n => {
                                options.push(<option key={n.id} value={n.id}>{scene.name} {t("ui.start_")} {formatNodeOptionText(n.code, n.title)}</option>);
                              });
                            }
                          }
                        });
                      });
                      return options;
                    } else {
                      // Group projects: mapped to nodes in the next column
                      return processedNodes.filter(n => n.columnIndex === selectedNode.columnIndex + 1).map(n => <option key={n.id} value={n.id}>{formatNodeOptionText(n.code, n.title)}</option>);
                    }
                  };
                  const routeOptions = getRouteOptions();
                  const disableEmptyRoute = projectType === 'Group' && processedNodes.filter(n => n.columnIndex === selectedNode.columnIndex + 1).length === 0 && !processedNodes.some(n => n.columnIndex > selectedNode.columnIndex);
                  return <div className="space-y-4">
                        <div>
                          <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.type")}</label>
                          {(() => {
                        const preludeAct = worldStructure.find(a => a.id === 'prelude');
                        const isLastPreludeScene = preludeAct?.scenes && preludeAct.scenes.length > 0 && selectedNode.sceneId === preludeAct.scenes[preludeAct.scenes.length - 1].id;
                        const isLastColOfLastPreludeScene = isLastPreludeScene && !processedNodes.some(n => n.columnIndex > selectedNode.columnIndex);
                        return <select value={selectedNode.routingType} onChange={e => {
                          const val = e.target.value;
                          recordChange("Update Node", `Node ${selectedNode.code}: Routing set to ${val}`);
                          updateNode(selectedNode.id, {
                            routingType: val as any
                          });
                        }} className={`w-full border p-2 text-[12px] outline-none rounded-sm cursor-pointer ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white focus:border-secondary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-secondary'}`}>
                            <option value="Assign Node">{t("ui.assign_node")}</option>
                            <option value="Buttons">{t("ui.buttons")}</option>
                            <option value="Variable">{t("ui.variable")}</option>
                            {projectGeofences.length > 0 && <option value="Geofence">{t("ui.geofence")}</option>}
                            {projectIBeacons.length > 0 && <option value="iBeacon">{t("ui.ibeacon")}</option>}
                            {projectBarcodes.length > 0 && <option value="Barcode">{t("ui.barcode")}</option>}
                            <option value="Photo">{t("ui.photo")}</option>
                            {(projectType === 'Individual' || !processedNodes.some(n => n.columnIndex > selectedNode.columnIndex) && currentActId !== 'prelude') && <option value="End">{t("ui.end")}</option>}
                            {isLastColOfLastPreludeScene && projectScheduleType !== 'User initiated' && <option value="Wait for Scheduled Run">{t("ui.wait_for_scheduled_r")}</option>}
                          </select>;
                      })()}
                    </div>

                    {projectType === 'Individual' && selectedNode.routingType === 'Buttons' && <div className="flex items-center justify-between p-3 rounded border mb-4 mt-2 bg-primary/5 border-primary/20">
                        <label htmlFor="btn-wait-input" className={`cursor-pointer text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-gray-700'}`}> {t("ui.wait_for_user_input")} </label>
                        <input type="checkbox" checked={!!selectedNode.routingConfig.waitForUserInput} onChange={e => {
                        updateNode(selectedNode.id, {
                          routingConfig: {
                            ...selectedNode.routingConfig,
                            waitForUserInput: e.target.checked
                          }
                        });
                      }} className="accent-primary w-4 h-4 cursor-pointer" id="btn-wait-input" />
                      </div>}

                    {/* End Configuration Placeholder */}
                    {selectedNode.routingType === 'End' && <div className={`p-4 mt-2 text-center text-[10px] rounded border ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-[#888]' : 'bg-gray-50 border-gray-100 text-gray-500'}`}> {t("ui.this_node_will_end_t")} </div>}
                    
                    {selectedNode.routingType === 'Wait for Scheduled Run' && <div className={`p-4 mt-2 text-center text-[10px] rounded border ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-[#888]' : 'bg-gray-50 border-gray-100 text-gray-500'}`}> {t("ui.this_node_will_hold_")} </div>}

                    {/* Geofence Configuration */}
                    {selectedNode.routingType === 'Geofence' && <div className="space-y-4">
                        <div>
                          <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.evaluate_geofence")}</label>
                          <select value={selectedNode.routingConfig.geofenceId || ''} onChange={e => {
                          const val = e.target.value;
                          recordChange("Update Node", `Node ${selectedNode.code}: Geofence evaluation set to ${val}`);
                          updateNode(selectedNode.id, {
                            routingConfig: {
                              ...selectedNode.routingConfig,
                              geofenceId: val
                            }
                          });
                        }} className={`w-full border p-2 text-[12px] outline-none rounded-sm cursor-pointer ${isDarkMode ? 'bg-[#111] border-[#222] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-primary'}`}>
                            <option value="" disabled>{t("ui.select_geofence")}</option>
                            {projectGeofences.map(gf => <option key={gf.id} value={gf.id}>{gf.name || 'Unnamed Geofence'}</option>)}
                          </select>
                        </div>
                        
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.inside_fence")}</label>
                            <select value={selectedNode.routingConfig.geofenceInsideNodeId || ''} onChange={e => updateNode(selectedNode.id, {
                            routingConfig: {
                              ...selectedNode.routingConfig,
                              geofenceInsideNodeId: e.target.value
                            }
                          })} className={`w-full border p-2 text-[11px] outline-none rounded-sm ${isDarkMode ? 'bg-[#111] border-[#222] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-primary'}`}>
                              <option value="" disabled>{t("ui.route_to")}</option>
                              {routeOptions}
                            </select>
                          </div>
                          <div className="flex-1">
                            <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.outside_fence")}</label>
                            <select value={selectedNode.routingConfig.geofenceOutsideNodeId || ''} onChange={e => updateNode(selectedNode.id, {
                            routingConfig: {
                              ...selectedNode.routingConfig,
                              geofenceOutsideNodeId: e.target.value
                            }
                          })} className={`w-full border p-2 text-[11px] outline-none rounded-sm ${isDarkMode ? 'bg-[#111] border-[#222] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-primary'}`}>
                              <option value="" disabled>{t("ui.route_to")}</option>
                              {routeOptions}
                            </select>
                          </div>
                        </div>
                      </div>}

                    {/* iBeacon Configuration */}
                    {selectedNode.routingType === 'iBeacon' && <div className="space-y-4">
                        <div>
                          <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.evaluate_ibeacon")}</label>
                          <select value={selectedNode.routingConfig.iBeaconId || ''} onChange={e => {
                          const val = e.target.value;
                          recordChange("Update Node", `Node ${selectedNode.code}: iBeacon evaluation set to ${val}`);
                          updateNode(selectedNode.id, {
                            routingConfig: {
                              ...selectedNode.routingConfig,
                              iBeaconId: val
                            }
                          });
                        }} className={`w-full border p-2 text-[12px] outline-none rounded-sm cursor-pointer ${isDarkMode ? 'bg-[#111] border-[#222] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-primary'}`}>
                            <option value="" disabled>{t("ui.select_beacon")}</option>
                            {projectIBeacons.map(bcn => <option key={bcn.id} value={bcn.id}>{bcn.name || `Major ${bcn.major} Minor ${bcn.minor}`}</option>)}
                          </select>
                        </div>
                        
                        <div className="space-y-2">
                          {(['Immediate', 'Near', 'Far', 'Unknown'] as const).map(prox => {
                          const mappingKey = `iBeacon${prox}NodeId` as keyof typeof selectedNode.routingConfig;
                          const i18nKey = `ui.proximity_${prox.toLowerCase()}`;
                          return <div key={prox} className="flex gap-2 items-center">
                                <label className={`w-20 text-[10px] font-bold uppercase tracking-wider text-end ${isDarkMode ? 'text-[#888]' : 'text-gray-500'}`}>{t(i18nKey)}</label>
                                <select value={selectedNode.routingConfig[mappingKey] as string || ''} onChange={e => updateNode(selectedNode.id, {
                              routingConfig: {
                                ...selectedNode.routingConfig,
                                [mappingKey]: e.target.value
                              }
                            })} className={`flex-1 border p-1.5 text-[11px] outline-none rounded-sm ${isDarkMode ? 'bg-[#111] border-[#222] text-white focus:border-primary/50' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-primary/50'}`}>
                                  <option value="" disabled>{t("ui.route_to")}</option>
                                  {routeOptions}
                                </select>
                              </div>;
                        })}
                        </div>
                      </div>}

                    {/* Barcode Configurations */}
                    {selectedNode.routingType === 'Barcode' && <div className="space-y-4">
                        <div className="space-y-3">
                          {(selectedNode.routingConfig.barcodeRoutes || []).map((route, i) => <div key={route.id} className={`p-2 rounded border space-y-2 relative ${isDarkMode ? 'bg-[#0A0A0C] border-white/5' : 'bg-gray-50 border-gray-100'}`}>
                              <button onClick={() => {
                            recordChange("Update Node", `Node ${selectedNode.code}: Removed barcode route`);
                            const rts = [...(selectedNode.routingConfig.barcodeRoutes || [])];
                            rts.splice(i, 1);
                            updateNode(selectedNode.id, {
                              routingConfig: {
                                ...selectedNode.routingConfig,
                                barcodeRoutes: rts
                              }
                            });
                          }} className={`absolute top-2 end-2 p-1 rounded-sm ${isDarkMode ? 'hover:bg-white/5 text-[#555] active:text-[#fff]' : 'hover:bg-gray-200 text-gray-400 active:text-gray-600'}`} title={t("ui.remove_route")}>
                                <X className="size-3" />
                              </button>
                              
                              <select value={route.barcodeId} onChange={e => {
                            const rts = [...(selectedNode.routingConfig.barcodeRoutes || [])];
                            rts[i] = {
                              ...rts[i],
                              barcodeId: e.target.value
                            };
                            updateNode(selectedNode.id, {
                              routingConfig: {
                                ...selectedNode.routingConfig,
                                barcodeRoutes: rts
                              }
                            });
                          }} className={`w-[90%] text-[10px] uppercase font-bold p-1 rounded border outline-none ${isDarkMode ? 'bg-[#111] text-[#AAA] border-[#222]' : 'bg-white text-gray-600 border-gray-100'}`}>
                                <option value="" disabled>{t("ui.select_barcode")}</option>
                                {projectBarcodes.map(b => <option key={b.id} value={b.id}>{b.name || b.value || 'Unnamed'}</option>)}
                              </select>

                              <div className="flex items-center gap-2">
                                <Plus className={`size-3 ${isDarkMode ? 'text-[#333]' : 'text-gray-300'}`} />
                                <select value={route.nextNodeId || ''} onChange={e => {
                              const val = e.target.value;
                              const rts = [...(selectedNode.routingConfig.barcodeRoutes || [])];
                              rts[i] = {
                                ...rts[i],
                                nextNodeId: val
                              };
                              updateNode(selectedNode.id, {
                                routingConfig: {
                                  ...selectedNode.routingConfig,
                                  barcodeRoutes: rts
                                }
                              });
                            }} className={`flex-1 text-[10px] p-1 rounded border outline-none ${isDarkMode ? 'bg-[#111] text-white border-[#222]' : 'bg-white text-gray-700 border-gray-100'}`}>
                                  {disableEmptyRoute ? <option value="next-scene">{t("ui.next_scene")}</option> : <>
                                      <option value="" disabled>{t("ui.route_to")}</option>
                                      {routeOptions}
                                      {!processedNodes.some(n => n.columnIndex > selectedNode.columnIndex) && <option value="next-scene">{t("ui.next_scene")}</option>}
                                    </>}
                                </select>
                              </div>

                              <div className="grid grid-cols-2 gap-2 mt-1">
                                <input placeholder={t("ui.variable")} value={route.variableName || ''} onChange={e => {
                              const rts = [...(selectedNode.routingConfig.barcodeRoutes || [])];
                              rts[i] = {
                                ...rts[i],
                                variableName: e.target.value
                              };
                              updateNode(selectedNode.id, {
                                routingConfig: {
                                  ...selectedNode.routingConfig,
                                  barcodeRoutes: rts
                                }
                              });
                            }} className={`border text-[10px] p-1 rounded outline-none ${isDarkMode ? 'bg-[#111] border-[#222] text-white' : 'bg-white border-gray-100 text-gray-700'}`} />
                                <input placeholder={t("ui.value")} value={route.variableValue || ''} onChange={e => {
                              const rts = [...(selectedNode.routingConfig.barcodeRoutes || [])];
                              rts[i] = {
                                ...rts[i],
                                variableValue: e.target.value
                              };
                              updateNode(selectedNode.id, {
                                routingConfig: {
                                  ...selectedNode.routingConfig,
                                  barcodeRoutes: rts
                                }
                              });
                            }} className={`border text-[10px] p-1 rounded outline-none ${isDarkMode ? 'bg-[#111] border-[#222] text-white' : 'bg-white border-gray-100 text-gray-700'}`} />
                              </div>
                            </div>)}
                          
                          <button onClick={() => {
                          recordChange("Update Node", `Node ${selectedNode.code}: Added Barcode route`);
                          const rts = [...(selectedNode.routingConfig.barcodeRoutes || []), {
                            id: 'br-' + Date.now().toString(36),
                            barcodeId: '',
                            nextNodeId: ''
                          }];
                          updateNode(selectedNode.id, {
                            routingConfig: {
                              ...selectedNode.routingConfig,
                              barcodeRoutes: rts
                            }
                          });
                        }} className={`flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wider py-1 hover:text-white transition-colors ${isDarkMode ? 'text-primary/70' : 'text-primary'}`}>
                            <PlusCircle className="size-3" /> {t("ui.add_barcode_route")} </button>
                        </div>
                        
                        <div className={`mt-4 pt-4 border-t ${isDarkMode ? 'border-white/5' : 'border-gray-100'}`}>
                          <div className="flex gap-2 items-center">
                            <label className={`text-[10px] font-bold uppercase tracking-wider flex-1 ${isDarkMode ? 'text-[#888]' : 'text-gray-500'}`}>{t("ui.unknown_fallback")}</label>
                            <select value={selectedNode.routingConfig.unknownBarcodeNodeId || ''} onChange={e => {
                            recordChange("Update Node", `Node ${selectedNode.code}: Unknown barcode fallback set to ${e.target.value}`);
                            updateNode(selectedNode.id, {
                              routingConfig: {
                                ...selectedNode.routingConfig,
                                unknownBarcodeNodeId: e.target.value
                              }
                            });
                          }} className={`flex-1 border p-1.5 text-[11px] outline-none rounded-sm ${isDarkMode ? 'bg-[#111] border-[#222] text-white focus:border-red-500/50' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-red-500/50'}`}>
                              {disableEmptyRoute ? <option value="next-scene">{t("ui.next_scene")}</option> : <>
                                  <option value="" disabled>{t("ui.route_to")}</option>
                                  {routeOptions}
                                  {!processedNodes.some(n => n.columnIndex > selectedNode.columnIndex) && <option value="next-scene">{t("ui.next_scene")}</option>}
                                </>}
                            </select>
                          </div>
                        </div>
                      </div>}

                    {/* Photo Configuration */}
                    {selectedNode.routingType === 'Photo' && <div className="space-y-4">
                        <div className="space-y-3">
                          <div>
                            <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.ui_preview")}</label>
                            <select value={selectedNode.routingConfig.photoUiPreview || 'Back Camera'} onChange={e => updateNode(selectedNode.id, {
                            routingConfig: {
                              ...selectedNode.routingConfig,
                              photoUiPreview: e.target.value as any
                            }
                          })} className={`w-full border p-2 text-[12px] outline-none rounded-sm ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white focus:border-secondary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-secondary'}`}>
                              <option value="Front Camera">{t("ui.front_camera")}</option>
                              <option value="Back Camera">{t("ui.back_camera")}</option>
                              <option value="Both Cameras">{t("ui.both_cameras")}</option>
                            </select>
                          </div>
                          <div>
                            <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.capture")}</label>
                            <select value={selectedNode.routingConfig.photoCapture || 'Back Camera'} onChange={e => updateNode(selectedNode.id, {
                            routingConfig: {
                              ...selectedNode.routingConfig,
                              photoCapture: e.target.value as any
                            }
                          })} className={`w-full border p-2 text-[12px] outline-none rounded-sm ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white focus:border-secondary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-secondary'}`}>
                              <option value="Front Camera">{t("ui.front_camera")}</option>
                              <option value="Back Camera">{t("ui.back_camera")}</option>
                            </select>
                          </div>
                          <div className={`mt-4 pt-4 border-t ${isDarkMode ? 'border-white/5' : 'border-gray-100'}`}>
                            <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.next_node")}</label>
                            <select value={selectedNode.routingConfig.photoNextNodeId || ''} onChange={e => updateNode(selectedNode.id, {
                            routingConfig: {
                              ...selectedNode.routingConfig,
                              photoNextNodeId: e.target.value
                            }
                          })} className={`w-full border p-2 text-[12px] outline-none rounded-sm ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white focus:border-secondary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-secondary'}`}>
                              {disableEmptyRoute ? <option value="next-scene">{t("ui.next_scene")}</option> : <>
                                  <option value="" disabled>{t("ui.route_to")}</option>
                                  {routeOptions}
                                  {!processedNodes.some(n => n.columnIndex > selectedNode.columnIndex) && <option value="next-scene">{t("ui.next_scene")}</option>}
                                </>}
                            </select>
                          </div>
                        </div>
                      </div>}

                    {/* Assign Node Configuration */}
                    {selectedNode.routingType === 'Assign Node' && <div className="space-y-3">
                        <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{t("ui.next_node")}</label>
                        <select value={selectedNode.routingConfig.assignedNodeId || ''} onChange={e => {
                        const val = e.target.value;
                        recordChange("Update Node", `Node ${selectedNode.code}: Assignment set to ${val}`);
                        updateNode(selectedNode.id, {
                          routingConfig: {
                            ...selectedNode.routingConfig,
                            assignedNodeId: val
                          }
                        });
                      }} className={`w-full border p-2 text-[12px] outline-none rounded-sm ${isDarkMode ? 'bg-[#111] border-[#222] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-primary'}`}>
                          {disableEmptyRoute ? isNextSceneAvailable(selectedNode) ? <option value="next-scene">{t("ui.next_scene")}</option> : <option value="" disabled>{t("ui.no_next_scene_availa")}</option> : <>
                              <option value="" disabled>{t("ui.select_node")}</option>
                              {routeOptions}
                              {!processedNodes.some(n => n.columnIndex > selectedNode.columnIndex) && isNextSceneAvailable(selectedNode) && <option value="next-scene">{t("ui.next_scene")}</option>}
                            </>}
                        </select>
                        {selectedNode.routingConfig.assignedNodeId === 'next-scene' && processedNodes.some(n => n.columnIndex > selectedNode.columnIndex) && <p className="text-[10px] text-[#FF5252] font-bold bg-[#FF5252]/10 p-2 rounded">{t("ui.warning_subsequent_n")}</p>}
                      </div>}

                    {/* Buttons Configuration */}
                    {selectedNode.routingType === 'Buttons' && <div className="space-y-6">
                        {(selectedNode.routingConfig.buttons || []).map((btn, i) => {
                        return <div key={i} className={`p-3 border rounded space-y-3 relative group/btn ${isDarkMode ? 'bg-[#101827] border-[#222]' : 'bg-gray-50 border-gray-100'}`}>
                              <div className={`text-[9px] font-bold absolute -top-2 start-2 px-1 uppercase ${isDarkMode ? 'text-[#666] bg-[#080808]' : 'text-gray-400 bg-white'}`}>{t("ui.button")} {i + 1}</div>
                              
                              <button onClick={() => {
                            const btns = [...(selectedNode.routingConfig.buttons || [])];
                            btns.splice(i, 1);
                            updateNode(selectedNode.id, {
                              routingConfig: {
                                ...selectedNode.routingConfig,
                                buttons: btns
                              }
                            });
                          }} className={`absolute -top-2 end-2 p-0.5 hover:text-[#FF5252] transition-colors opacity-0 group-hover/btn:opacity-100 cursor-pointer z-10 ${isDarkMode ? 'bg-[#080808] text-[#666]' : 'bg-white text-gray-300'}`} title={t("ui.delete_button")}>
                                <X className="size-3" />
                              </button>

                              {projectLanguages.length > 0 ? <div className="space-y-2">
                                  {projectLanguages.map((lang, idx) => {
                              const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === lang);
                              const flag = langInfo?.flag || '🌐';
                              return <div key={lang} className="flex items-center gap-2">
                                        <span className="shrink-0 text-lg leading-none grayscale-[0.3]" title={langInfo?.name}>{flag}</span>
                                        <input placeholder={`Label (${lang})`} value={btn.labels?.[lang] || (idx === 0 ? btn.label : '')} onFocus={() => beginChange("Update Node", `Node ${selectedNode.code}: Button label modified`)} onBlur={() => endChange()} onChange={e => {
                                  const btns = [...(selectedNode.routingConfig.buttons || [])];
                                  const newLabels = {
                                    ...(btns[i].labels || {}),
                                    [lang]: e.target.value
                                  };
                                  btns[i] = {
                                    ...btns[i],
                                    labels: newLabels
                                  };
                                  if (idx === 0) btns[i].label = e.target.value;
                                  updateNode(selectedNode.id, {
                                    routingConfig: {
                                      ...selectedNode.routingConfig,
                                      buttons: btns
                                    }
                                  });
                                }} className={`flex-1 border p-1.5 text-[11px] rounded outline-none focus:border-secondary ${isDarkMode ? 'bg-[#111] border-[#222] text-white' : 'bg-white border-gray-100 text-gray-700'}`} />
                                      </div>;
                            })}
                                </div> : <input placeholder={t("ui.label")} value={btn?.label || ''} onFocus={() => beginChange("Update Node", `Node ${selectedNode.code}: Button label changed`)} onBlur={() => endChange()} onChange={e => {
                            const btns = [...(selectedNode.routingConfig.buttons || [])];
                            btns[i] = {
                              ...btns[i],
                              label: e.target.value
                            };
                            updateNode(selectedNode.id, {
                              routingConfig: {
                                ...selectedNode.routingConfig,
                                buttons: btns
                              }
                            });
                          }} className={`w-full border p-1.5 text-[11px] rounded outline-none focus:border-secondary ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-[#CCC]' : 'bg-white border-gray-100 text-gray-700'}`} />}
                              <div className="grid grid-cols-2 gap-2">
                                <input placeholder={t("ui.variable")} value={btn?.variableName || ''} className={`border text-[10px] p-1 rounded outline-none ${isDarkMode ? 'bg-[#111] border-[#222] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onFocus={() => beginChange("Update Node", `Node ${selectedNode.code}: Button variable changed`)} onBlur={() => endChange()} onChange={e => {
                              const btns = [...(selectedNode.routingConfig.buttons || [])];
                              btns[i] = {
                                ...btns[i],
                                variableName: e.target.value
                              };
                              updateNode(selectedNode.id, {
                                routingConfig: {
                                  ...selectedNode.routingConfig,
                                  buttons: btns
                                }
                              });
                            }} />
                                <input placeholder={t("ui.value")} value={btn?.variableValue || ''} className={`border text-[10px] p-1 rounded outline-none ${isDarkMode ? 'bg-[#111] border-[#222] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onFocus={() => beginChange("Update Node", `Node ${selectedNode.code}: Button value changed`)} onBlur={() => endChange()} onChange={e => {
                              const btns = [...(selectedNode.routingConfig.buttons || [])];
                              btns[i] = {
                                ...btns[i],
                                variableValue: e.target.value
                              };
                              updateNode(selectedNode.id, {
                                routingConfig: {
                                  ...selectedNode.routingConfig,
                                  buttons: btns
                                }
                              });
                            }} />
                              </div>
                              <div className="flex items-center gap-2">
                                <Plus className={`size-3 ${isDarkMode ? 'text-[#333]' : 'text-gray-300'}`} />
                                <select value={btn?.nextNodeId || ''} onChange={e => {
                              const val = e.target.value;
                              const btns = [...(selectedNode.routingConfig.buttons || [])];
                              btns[i] = {
                                ...btns[i],
                                nextNodeId: val
                              };
                              recordChange("Update Node", `Node ${selectedNode.code}: Button ${i + 1} link set to ${val}`);
                              updateNode(selectedNode.id, {
                                routingConfig: {
                                  ...selectedNode.routingConfig,
                                  buttons: btns
                                }
                              });
                            }} className={`flex-1 text-[10px] p-1 rounded border outline-none ${isDarkMode ? 'bg-[#111] text-white border-[#222]' : 'bg-white text-gray-700 border-gray-100'}`}>
                                  {disableEmptyRoute ? <option value="next-scene">{t("ui.next_scene")}</option> : <>
                                      <option value="" disabled>{t("ui.select_node")}</option>
                                      {routeOptions}
                                      {!processedNodes.some(n => n.columnIndex > selectedNode.columnIndex) && <option value="next-scene">{t("ui.next_scene")}</option>}
                                    </>}
                                </select>
                              </div>
                              <div className="space-y-1">
                                <label className={`block text-[8px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#333]' : 'text-gray-400'}`}>{t("ui.button_sfx")}</label>
                                <select value={btn?.sfx || 'None'} onChange={e => {
                              const val = e.target.value;
                              if (val !== 'None') {
                                toneManager.playSFX(getMediaUrl(val, 'sfx'));
                              }
                              const btns = [...(selectedNode.routingConfig.buttons || [])];
                              btns[i] = {
                                ...btns[i],
                                sfx: val
                              };
                              recordChange("Update Node", `Node ${selectedNode.code}: Button ${i + 1} sound set to ${val}`);
                              updateNode(selectedNode.id, {
                                routingConfig: {
                                  ...selectedNode.routingConfig,
                                  buttons: btns
                                }
                              });
                            }} className={`w-full text-[10px] p-1 rounded border outline-none ${isDarkMode ? 'bg-[#111] text-white border-[#222]' : 'bg-white text-gray-700 border-gray-100'}`}>
                                  <option value="None">{t("ui.no_sound")}</option>
                                  {SFX_SAMPLE_FILES.map(f => <option key={f} value={f}>{f}</option>)}
                                </select>
                              </div>
                              <details className="mt-2 group/details">
                                <summary className={`text-[8px] font-bold uppercase tracking-widest cursor-pointer outline-none select-none ${isDarkMode ? 'text-[#888] hover:text-white' : 'text-gray-500 hover:text-black'}`}> {t("ui.styling")} </summary>
                                <div className="grid grid-cols-3 gap-1 mt-2">
                                  <input type="color" value={btn?.bgHex || '#333333'} className="w-full h-4 rounded cursor-pointer bg-transparent" title={t("ui.bg_color")} onChange={e => {
                                const val = e.target.value;
                                const btns = [...(selectedNode.routingConfig.buttons || [])];
                                btns[i] = {
                                  ...btns[i],
                                  bgHex: val
                                };
                                recordChange("Update Node", `Node ${selectedNode.code}: Button ${i + 1} color changed`);
                                updateNode(selectedNode.id, {
                                  routingConfig: {
                                    ...selectedNode.routingConfig,
                                    buttons: btns
                                  }
                                });
                              }} />
                                  <input type="color" value={btn?.labelHex || '#FFFFFF'} className="w-full h-4 rounded cursor-pointer bg-transparent" title={t("ui.text_color")} onChange={e => {
                                const val = e.target.value;
                                const btns = [...(selectedNode.routingConfig.buttons || [])];
                                btns[i] = {
                                  ...btns[i],
                                  labelHex: val
                                };
                                recordChange("Update Node", `Node ${selectedNode.code}: Button ${i + 1} text color changed`);
                                updateNode(selectedNode.id, {
                                  routingConfig: {
                                    ...selectedNode.routingConfig,
                                    buttons: btns
                                  }
                                });
                              }} />
                                  <input type="color" value={btn?.borderHex || '#8039FA'} className="w-full h-4 rounded cursor-pointer bg-transparent" title={t("ui.border_color")} onChange={e => {
                                const val = e.target.value;
                                const btns = [...(selectedNode.routingConfig.buttons || [])];
                                btns[i] = {
                                  ...btns[i],
                                  borderHex: val
                                };
                                recordChange("Update Node", `Node ${selectedNode.code}: Button ${i + 1} border color changed`);
                                updateNode(selectedNode.id, {
                                  routingConfig: {
                                    ...selectedNode.routingConfig,
                                    buttons: btns
                                  }
                                });
                              }} />
                                </div>
                                <div className="grid grid-cols-2 gap-2 mt-2">
                                  <div className="space-y-1">
                                    <label className={`block text-[8px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.border_width_px")}</label>
                                    <input type="number" min="0" value={btn?.borderWidth ?? 1} className={`w-full border p-1 rounded text-[10px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => {
                                  const btns = [...(selectedNode.routingConfig.buttons || [])];
                                  btns[i] = {
                                    ...btns[i],
                                    borderWidth: Number(e.target.value)
                                  };
                                  updateNode(selectedNode.id, {
                                    routingConfig: {
                                      ...selectedNode.routingConfig,
                                      buttons: btns
                                    }
                                  });
                                }} />
                                  </div>
                                  <div className="space-y-1">
                                    <label className={`block text-[8px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.border_style")}</label>
                                    <select value={btn?.borderStyle || 'solid'} className={`w-full border p-1 rounded text-[10px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => {
                                  const btns = [...(selectedNode.routingConfig.buttons || [])];
                                  btns[i] = {
                                    ...btns[i],
                                    borderStyle: e.target.value
                                  };
                                  updateNode(selectedNode.id, {
                                    routingConfig: {
                                      ...selectedNode.routingConfig,
                                      buttons: btns
                                    }
                                  });
                                }}>
                                      <option value="solid">{t("ui.solid")}</option>
                                      <option value="dashed">{t("ui.dashed")}</option>
                                      <option value="dotted">{t("ui.dotted")}</option>
                                      <option value="none">{t("ui.none")}</option>
                                    </select>
                                  </div>
                                  <div className="space-y-1">
                                    <label className={`block text-[8px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.border_radius_px")}</label>
                                    <input type="number" min="0" value={btn?.borderRadius ?? 12} className={`w-full border p-1 rounded text-[10px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => {
                                  const btns = [...(selectedNode.routingConfig.buttons || [])];
                                  btns[i] = {
                                    ...btns[i],
                                    borderRadius: Number(e.target.value)
                                  };
                                  updateNode(selectedNode.id, {
                                    routingConfig: {
                                      ...selectedNode.routingConfig,
                                      buttons: btns
                                    }
                                  });
                                }} />
                                  </div>
                                  <div className="space-y-1">
                                    <label className={`block text-[8px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.padding")}</label>
                                    <input type="text" placeholder={t("ui.eg_16px_24px")} value={btn?.padding || ''} className={`w-full border p-1 rounded text-[10px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => {
                                  const btns = [...(selectedNode.routingConfig.buttons || [])];
                                  btns[i] = {
                                    ...btns[i],
                                    padding: e.target.value
                                  };
                                  updateNode(selectedNode.id, {
                                    routingConfig: {
                                      ...selectedNode.routingConfig,
                                      buttons: btns
                                    }
                                  });
                                }} />
                                  </div>
                                  <div className="space-y-1">
                                    <label className={`block text-[8px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.font_size")}</label>
                                    <input type="text" placeholder={t("ui.eg_14px")} value={btn?.fontSize || ''} className={`w-full border p-1 rounded text-[10px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => {
                                  const btns = [...(selectedNode.routingConfig.buttons || [])];
                                  btns[i] = {
                                    ...btns[i],
                                    fontSize: e.target.value
                                  };
                                  updateNode(selectedNode.id, {
                                    routingConfig: {
                                      ...selectedNode.routingConfig,
                                      buttons: btns
                                    }
                                  });
                                }} />
                                  </div>
                                  <div className="space-y-1">
                                    <label className={`block text-[8px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.text_align")}</label>
                                    <select value={btn?.textAlign || 'center'} className={`w-full border p-1 rounded text-[10px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => {
                                  const btns = [...(selectedNode.routingConfig.buttons || [])];
                                  btns[i] = {
                                    ...btns[i],
                                    textAlign: e.target.value
                                  };
                                  updateNode(selectedNode.id, {
                                    routingConfig: {
                                      ...selectedNode.routingConfig,
                                      buttons: btns
                                    }
                                  });
                                }}>
                                      <option value="center">{t("ui.center")}</option>
                                      <option value="left">{t("ui.left")}</option>
                                      <option value="right">{t("ui.right")}</option>
                                    </select>
                                  </div>
                                  <div className="space-y-1">
                                    <label className={`block text-[8px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.box_shadow")}</label>
                                    <input type="text" placeholder={t("ui.eg_0_4px_6px_rgba000")} value={btn?.boxShadow || ''} className={`w-full border p-1 rounded text-[10px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => {
                                  const btns = [...(selectedNode.routingConfig.buttons || [])];
                                  btns[i] = {
                                    ...btns[i],
                                    boxShadow: e.target.value
                                  };
                                  updateNode(selectedNode.id, {
                                    routingConfig: {
                                      ...selectedNode.routingConfig,
                                      buttons: btns
                                    }
                                  });
                                }} />
                                  </div>
                                  <div className="space-y-1">
                                    <label className={`block text-[8px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.text_dec")}</label>
                                    <select value={btn?.textDecoration || 'none'} className={`w-full border p-1 rounded text-[10px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => {
                                  const btns = [...(selectedNode.routingConfig.buttons || [])];
                                  btns[i] = {
                                    ...btns[i],
                                    textDecoration: e.target.value
                                  };
                                  updateNode(selectedNode.id, {
                                    routingConfig: {
                                      ...selectedNode.routingConfig,
                                      buttons: btns
                                    }
                                  });
                                }}>
                                      <option value="none">{t("ui.none")}</option>
                                      <option value="underline">{t("ui.underline")}</option>
                                      <option value="line-through">{t("ui.linethrough")}</option>
                                    </select>
                                  </div>
                                </div>
                              </details>
                            </div>;
                      })}
                        {(selectedNode.routingConfig.buttons?.length || 0) < 4 && <button onClick={() => {
                        const btns = [...(selectedNode.routingConfig.buttons || []), {
                          label: 'New Action'
                        }];
                        updateNode(selectedNode.id, {
                          routingConfig: {
                            ...selectedNode.routingConfig,
                            buttons: btns
                          }
                        });
                      }} className={`w-full border border-dashed text-[10px] py-2 hover:text-primary hover:border-primary/50 transition-colors uppercase font-bold ${isDarkMode ? 'border-[#222] text-[#444]' : 'border-gray-200 text-gray-400'}`}> {t("ui._add_button")} </button>}
                        
                        {/* Button Preview */}
                        {selectedNode.routingConfig.buttons && selectedNode.routingConfig.buttons.length > 0 && <div className="mt-6 space-y-2">
                            {selectedNode.routingConfig.buttons.map((btn, i) => <button key={i} onClick={() => {
                          if (btn.sfx && btn.sfx !== 'None') {
                            toneManager.playSFX(getMediaUrl(btn.sfx, 'sfx'));
                          }
                        }} className="w-full py-4 px-6 rounded-xl text-center text-sm font-bold transition-all border shadow-lg hover:scale-[1.01]" style={{
                          backgroundColor: btn.bgHex || projectButtonStyling.bgHex || 'rgba(255,255,255,0.1)',
                          color: btn.labelHex || projectButtonStyling.labelHex || '#FFFFFF',
                          borderColor: btn.borderHex || projectButtonStyling.borderHex || 'transparent',
                          borderWidth: btn.borderWidth !== undefined ? `${btn.borderWidth}px` : projectButtonStyling.borderWidth !== undefined ? `${projectButtonStyling.borderWidth}px` : '1px',
                          borderStyle: btn.borderStyle || projectButtonStyling.borderStyle || 'solid',
                          borderRadius: btn.borderRadius !== undefined ? `${btn.borderRadius}px` : projectButtonStyling.borderRadius !== undefined ? `${projectButtonStyling.borderRadius}px` : '12px',
                          padding: btn.padding || projectButtonStyling.padding || '16px 24px',
                          boxShadow: btn.boxShadow || projectButtonStyling.boxShadow || '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
                          textAlign: btn.textAlign as 'center' | 'left' | 'right' || projectButtonStyling.textAlign as 'center' | 'left' | 'right' || 'center',
                          fontSize: btn.fontSize || projectButtonStyling.fontSize || '14px',
                          fontFamily: projectTypography?.buttons?.family ? `"${projectTypography.buttons.family}"` : 'Inter',
                          fontWeight: projectTypography?.buttons?.weight || '600',
                          textDecoration: btn.textDecoration || projectButtonStyling.textDecoration || 'none'
                        }}>
                                {btn.label || 'Unnamed Action'}
                              </button>)}
                          </div>}
                      </div>}

                    {/* Variable Configuration */}
                    {selectedNode.routingType === 'Variable' && <div className="space-y-4">
                        <div>
                          <label className={`block text-[9px] font-bold uppercase mb-1.5 ms-1 ${isDarkMode ? 'text-[#444]' : 'text-gray-500'}`}>{t("ui.global_variable")}</label>
                          <input value={selectedNode.routingConfig.variableName || ''} onFocus={() => beginChange("Update Node", `Node ${selectedNode.code}: Variable name changed`)} onBlur={() => endChange()} onChange={e => updateNode(selectedNode.id, {
                          routingConfig: {
                            ...selectedNode.routingConfig,
                            variableName: e.target.value
                          }
                        })} className={`w-full border p-2 text-secondary text-[12px] rounded outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F]' : 'bg-white border-gray-100'}`} placeholder={t("ui.eg_player_status")} />
                        </div>
                        <div className="space-y-2">
                           <label className={`block text-[9px] font-bold uppercase ms-1 ${isDarkMode ? 'text-[#444]' : 'text-gray-500'}`}>{t("ui.mappings")}</label>
                           {(selectedNode.routingConfig.variableMappings?.length ? selectedNode.routingConfig.variableMappings : [{
                          value: '',
                          nodeId: ''
                        }, {
                          value: '',
                          nodeId: ''
                        }]).map((mapping, i) => {
                          return <div key={i} className="flex gap-2 items-center group/map">
                                 <input placeholder={t("ui.value")} value={mapping?.value || ''} onFocus={() => beginChange("Update Node", `Node ${selectedNode.code}: Variable mapping ${i + 1} changed`)} onBlur={() => endChange()} onChange={e => {
                              const maps = selectedNode.routingConfig.variableMappings?.length ? [...selectedNode.routingConfig.variableMappings] : [{
                                value: '',
                                nodeId: ''
                              }, {
                                value: '',
                                nodeId: ''
                              }];
                              maps[i] = {
                                value: e.target.value,
                                nodeId: maps[i]?.nodeId || ''
                              };
                              updateNode(selectedNode.id, {
                                routingConfig: {
                                  ...selectedNode.routingConfig,
                                  variableMappings: maps
                                }
                              });
                            }} className={`flex-1 min-w-0 border text-[10px] p-1.5 rounded outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-[#888]' : 'bg-white border-gray-100 text-gray-600'}`} />
                                 <ChevronRight className={`size-3 shrink-0 ${isDarkMode ? 'text-[#333]' : 'text-gray-300'}`} />
                                 <select value={mapping?.nodeId || ''} onChange={e => {
                              const val = e.target.value;
                              const maps = selectedNode.routingConfig.variableMappings?.length ? [...selectedNode.routingConfig.variableMappings] : [{
                                value: '',
                                nodeId: ''
                              }, {
                                value: '',
                                nodeId: ''
                              }];
                              maps[i] = {
                                value: maps[i]?.value || '',
                                nodeId: val
                              };
                              recordChange("Update Node", `Node ${selectedNode.code}: Mapping ${i + 1} link set to ${val}`);
                              updateNode(selectedNode.id, {
                                routingConfig: {
                                  ...selectedNode.routingConfig,
                                  variableMappings: maps
                                }
                              });
                            }} className={`flex-1 min-w-0 border text-[10px] p-1.5 rounded outline-none ${isDarkMode ? 'bg-[#111] border-[#222] text-white' : 'bg-white border-gray-100 text-gray-700'}`}>
                                   {disableEmptyRoute ? <option value="next-scene">{t("ui.next_scene")}</option> : <>
                                        <option value="" disabled>{t("ui.select_node")}</option>
                                        {routeOptions}
                                        {!processedNodes.some(n => n.columnIndex > selectedNode.columnIndex) && <option value="next-scene">{t("ui.next_scene")}</option>}
                                      </>}
                                 </select>
                                 <button onClick={() => {
                              const maps = selectedNode.routingConfig.variableMappings?.length ? [...selectedNode.routingConfig.variableMappings] : [{
                                value: '',
                                nodeId: ''
                              }, {
                                value: '',
                                nodeId: ''
                              }];
                              maps.splice(i, 1);
                              updateNode(selectedNode.id, {
                                routingConfig: {
                                  ...selectedNode.routingConfig,
                                  variableMappings: maps
                                }
                              });
                            }} className={`opacity-0 group-hover/map:opacity-100 p-1 transition-all hover:text-[#FF5252] ${isDarkMode ? 'text-[#333]' : 'text-gray-300'}`}>
                                   <Trash2 className="size-3" />
                                 </button>
                                </div>;
                        })}
                            <button onClick={() => {
                          const maps = selectedNode.routingConfig.variableMappings?.length ? [...selectedNode.routingConfig.variableMappings] : [{
                            value: '',
                            nodeId: ''
                          }, {
                            value: '',
                            nodeId: ''
                          }];
                          maps.push({
                            value: '',
                            nodeId: ''
                          });
                          updateNode(selectedNode.id, {
                            routingConfig: {
                              ...selectedNode.routingConfig,
                              variableMappings: maps
                            }
                          });
                        }} className={`w-full border border-dashed text-[9px] py-1.5 hover:text-primary hover:border-primary/50 transition-colors uppercase font-bold mt-1 ${isDarkMode ? 'border-[#222] text-[#333]' : 'border-gray-100 text-gray-300'}`}> {t("ui._add_mapping")} </button>
                        </div>
                      </div>}
                  </div>;
                })()}
                </section>}

                <div className="h-20" /> {/* Spacer for scroll */}
              </div>
            </div>
          </div> : <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#222] font-extrabold uppercase tracking-[0.2em]">
              <div className="w-16 h-1 w-primary mb-4 opacity-10" />
              <p className="text-[10px]">{t("ui.awaiting_selection")}</p>
            </div>}
        </aside>
      </div>

      <AnimatePresence>
      {insertStepConfirmCol !== null && <motion.div initial={{
        opacity: 0
      }} animate={{
        opacity: 1
      }} exit={{
        opacity: 0
      }} transition={{
        duration: 0.25,
        ease: "easeInOut"
      }} className="fixed inset-0 z-[1000] flex items-center justify-center p-8 bg-black/50 backdrop-blur-sm">
          <motion.div initial={{
          opacity: 0,
          scale: 0.95,
          y: 20
        }} animate={{
          opacity: 1,
          scale: 1,
          y: 0
        }} exit={{
          opacity: 0,
          scale: 0.95,
          y: 20
        }} transition={{
          duration: 0.25,
          ease: "easeInOut"
        }} className={`w-full max-w-sm rounded-lg shadow-2xl border flex flex-col overflow-hidden ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border text-gray-900 border-gray-200'}`}>
            <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
              <div className="flex items-center gap-3">
                <AlertTriangle className="size-5 text-primary" />
                <h2 className="text-xs font-black uppercase tracking-[0.3em] text-primary">{t("ui.insert_step")}</h2>
              </div>
              <button onClick={() => setInsertStepConfirmCol(null)} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <p className={`text-sm mb-6 leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}> {t("ui.inserting_a_new_step")} </p>
            </div>

            <div className={`p-4 border-t flex justify-end gap-3 ${isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-100 bg-gray-50'}`}>
              <button onClick={() => setInsertStepConfirmCol(null)} className={`px-6 py-2 font-bold text-[10px] uppercase tracking-widest transition-colors ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}> {t("ui.cancel")} </button>
              <button onClick={() => {
              if (insertStepConfirmCol !== null) {
                executeInsertStepColumn(insertStepConfirmCol);
                setInsertStepConfirmCol(null);
              }
            }} className="px-8 py-2 bg-primary text-black font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all rounded shadow-md"> {t("ui.insert_step")} </button>
            </div>
          </motion.div>
        </motion.div>}
      </AnimatePresence>

      <GoogleFontLoader typography={projectTypography} />
      
      <AnimatePresence>
      {isHierarchyModalOpen && <HierarchyModal worldStructure={worldStructure} setWorldStructure={setWorldStructure} currentActId={currentActId} setCurrentActId={setCurrentActId} currentSceneId={currentSceneId} setCurrentSceneId={setCurrentSceneId} recordChange={recordChange} isDarkMode={isDarkMode} projectScheduleType={projectScheduleType} setEditingEntity={setEditingEntity} onClose={() => setIsHierarchyModalOpen(false)} />}
      </AnimatePresence>

      <AnimatePresence>
      {editingEntity && <PropertiesModal entity={editingEntity} worldStructure={worldStructure} projectLanguages={projectLanguages} isDarkMode={isDarkMode} isPlaying={isPlaying} currentSceneId={currentSceneId} onClose={() => setEditingEntity(null)} onUpdate={updateEntity} beginChange={beginChange} endChange={endChange} recordChange={recordChange} highlightedField={highlightedField} />}
      </AnimatePresence>

      <AnimatePresence>
      {isVariablesModalOpen && <VariablesModal nodes={nodes} worldStructure={worldStructure} isDarkMode={isDarkMode} onClose={() => setIsVariablesModalOpen(false)} onNodeClick={nodeId => {
        // to jump to a node, we should find its scene and act and set it.
        const n = nodes.find(x => x.id === nodeId);
        if (n) {
          setCurrentSceneId(n.sceneId);
          for (const act of worldStructure) {
            if (act.scenes.some(s => s.id === n.sceneId)) {
              setCurrentActId(act.id);
              break;
            }
          }
          setSelectedNodeId(n.id);
        }
      }} />}
      </AnimatePresence>
      
      <AnimatePresence>
      {isTargetRoutingOpen && <TargetRoutingModal projectGeofences={projectGeofences} setProjectGeofences={setProjectGeofences} projectBarcodes={projectBarcodes} setProjectBarcodes={setProjectBarcodes} projectIBeacons={projectIBeacons} setProjectIBeacons={setProjectIBeacons} projectIBeaconUUID={projectIBeaconUUID} setProjectIBeaconUUID={setProjectIBeaconUUID} projectPhotoConfig={projectPhotoConfig} setProjectPhotoConfig={setProjectPhotoConfig} isDarkMode={isDarkMode} onClose={() => setIsTargetRoutingOpen(false)} highlightedField={highlightedField} />}
      </AnimatePresence>

      <AnimatePresence>
      {isAppearanceOpen && <AppearanceModal projectButtonStyling={projectButtonStyling} projectIcon={projectIcon} interfaceColors={interfaceColors} projectTypography={projectTypography} projectLanguages={projectLanguages} isDarkMode={isDarkMode} onClose={() => setIsAppearanceOpen(false)} onSave={data => {
        recordChange("Update Appearance Settings", `Project ${projectName} appearance settings updated`);
        setProjectButtonStyling(data.buttonStyling);
        setProjectIcon(data.projectIcon);
        setInterfaceColors(data.interfaceColors);
        setProjectTypography(data.projectTypography);
        setIsUnsaved(true);
        setIsAppearanceOpen(false);
      }} />}
      </AnimatePresence>

      <AnimatePresence>
      {isProjectSettingsOpen && <ProjectSettingsModal projectId={projectId} projectType={projectType} projectName={projectName} description={projectDescription} accessCode={projectAccessCode} authors={projectAuthors} scheduleType={projectScheduleType} timezone={projectTimezone} specifiedTimes={projectSpecifiedTimes} recurringRules={projectRecurringConfig} projectLanguages={projectLanguages} ccEnabled={projectCCEnabled} charactersEnabled={projectCharactersEnabled} characters={projectCharacters} localProjectDirectory={localProjectDirectory} surveyUrl={projectSurveyUrl} enableVideoFeedback={projectEnableVideoFeedback} isDarkMode={isDarkMode} onClose={() => setIsProjectSettingsOpen(false)} highlightedField={highlightedField} onSave={data => {
        recordChange("Update Project Settings", `Project ${data.name} settings updated`);
        setProjectName(data.name);
        setProjectDescription(data.description);
        setProjectAccessCode(data.accessCode);
        setProjectAuthors(data.authors);
        setProjectScheduleType(data.scheduleType);
        setProjectTimezone(data.timezone);
        setProjectSpecifiedTimes(data.specifiedTimes);
        setProjectRecurringConfig(data.recurringRules);
        setProjectCCEnabled(data.ccEnabled);
        setProjectCharactersEnabled(data.charactersEnabled ?? false);
        setProjectCharacters(data.characters ?? []);
        setProjectLanguages(data.languages);
        setLocalProjectDirectory(data.localProjectDirectory);
        setProjectSurveyUrl(data.surveyUrl ?? "");
        setProjectEnableVideoFeedback(data.enableVideoFeedback ?? false);
        if (data.languages.length > 0 && !data.languages.includes(previewLanguage)) {
          setPreviewLanguage(data.languages[0]);
        } else if (data.languages.length === 0) {
          setPreviewLanguage("");
        }
        setIsUnsaved(true);
        setIsProjectSettingsOpen(false);
      }} />}
      </AnimatePresence>

      <AnimatePresence>
      {isPublishModalOpen && <PublishModal isDarkMode={isDarkMode} onClose={() => setIsPublishModalOpen(false)} currentUser={currentUser} onPublish={handleExport} />}
      </AnimatePresence>

      {/* History Modal */}
      <AnimatePresence>
      {isHistoryModalOpen && <motion.div initial={{
        opacity: 0
      }} animate={{
        opacity: 1
      }} exit={{
        opacity: 0
      }} transition={{
        duration: 0.25,
        ease: "easeInOut"
      }} onClick={() => setIsHistoryModalOpen(false)} className={`fixed inset-0 backdrop-blur-sm z-[200] flex items-center justify-center p-8 ${isDarkMode ? 'bg-black/80' : 'bg-black/30'}`}>
          <motion.div initial={{
          opacity: 0,
          scale: 0.95,
          y: 20
        }} animate={{
          opacity: 1,
          scale: 1,
          y: 0
        }} exit={{
          opacity: 0,
          scale: 0.95,
          y: 20
        }} transition={{
          duration: 0.25,
          ease: "easeInOut"
        }} onClick={e => e.stopPropagation()} className={`w-full max-w-2xl rounded-lg shadow-2xl flex flex-col max-h-[80vh] transition-colors border ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F]' : 'bg-white border-gray-200'}`}>
            <div className={`p-6 border-b flex items-center justify-between transition-colors ${isDarkMode ? 'border-[#1F1F1F]' : 'border-gray-100'}`}>
              <div className="flex items-center gap-3">
                <History className="size-5 text-primary" />
                <h2 className={`text-xl font-black uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{t("ui.change_history")}</h2>
              </div>
              <button onClick={() => setIsHistoryModalOpen(false)} title={t("ui.close_esc")} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'text-[#444] hover:text-white hover:bg-white/5' : 'text-gray-300 hover:text-gray-900 hover:bg-gray-100'}`}>
                <X className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
              <div className="space-y-2">
                {/* Future States */}
                {future.slice().reverse().map((entry, idx) => {
                const actualIdx = future.length - 1 - idx;
                return <button key={`future-${actualIdx}`} onClick={() => {
                  const currentState = captureState("Jump Point");
                  const newHistory = [...future.slice(0, actualIdx).reverse(), currentState, ...history];
                  const newFuture = future.slice(actualIdx + 1);
                  const stateToRestore = future[actualIdx];
                  setFuture(newFuture);
                  setHistory(newHistory);
                  setNodes(stateToRestore.nodes);
                  setWorldStructure(stateToRestore.worldStructure);
                  setProjectName(stateToRestore.projectName);
                  setProjectDescription(stateToRestore.projectDescription);
                  setCurrentActId(stateToRestore.currentActId);
                  setCurrentSceneId(stateToRestore.currentSceneId);
                  setIsHistoryModalOpen(false);
                }} className={`w-full p-4 grayscale opacity-40 hover:grayscale-0 hover:opacity-100 border border-dashed rounded transition-all text-start group ${isDarkMode ? 'bg-white/5 border-[#1F1F1F] hover:border-primary/50' : 'bg-gray-50 border-gray-200 hover:border-primary/50'}`}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1 pe-4">
                          <div className="flex items-center gap-2 mb-1">
                            <div className={`text-[10px] font-bold group-hover:text-primary transition-colors uppercase tracking-widest ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}>
                              {entry.timestamp}
                            </div>
                            <div className={`h-[1px] flex-1 ${isDarkMode ? 'bg-[#1F1F1F]' : 'bg-gray-200'}`} />
                            <div className="text-[8px] font-black text-primary/40 uppercase tracking-tighter">{t("ui.future")}</div>
                          </div>
                          <div className={`transition-colors font-bold text-sm ${isDarkMode ? 'text-[#AAA] group-hover:text-white' : 'text-gray-500 group-hover:text-gray-900'}`}>
                            {entry.label}
                          </div>
                          {entry.details && <div className={`text-[10px] font-mono mt-1 break-words line-clamp-1 italic ${isDarkMode ? 'text-[#333] group-hover:text-[#666]' : 'text-gray-400 group-hover:text-gray-500'}`}>
                              {entry.details}
                            </div>}
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <div className="p-2 bg-primary/10 rounded-full">
                            <Redo2 className="size-4 text-primary" />
                          </div>
                        </div>
                      </div>
                    </button>;
              })}

                <div className="p-4 bg-primary/10 border border-primary/20 rounded flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold text-primary uppercase tracking-widest">{t("ui.current_state")}</div>
                    <div className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{t("ui.live_version")}</div>
                  </div>
                  <div className="px-3 py-1 bg-primary text-black text-[10px] font-bold rounded-full uppercase tracking-tighter">{t("ui.active")}</div>
                </div>

                {history.map((entry, idx) => <button key={idx} onClick={() => {
                const stateIndex = idx;
                const currentState = captureState("Jump Point");
                const stateJumpedOver = history.slice(0, stateIndex);
                const newFuture = [...stateJumpedOver, currentState, ...future];
                const newHistory = history.slice(stateIndex + 1);
                const stateToRestore = history[stateIndex];
                setFuture(newFuture);
                setHistory(newHistory);
                setNodes(stateToRestore.nodes);
                setWorldStructure(stateToRestore.worldStructure);
                setProjectName(stateToRestore.projectName);
                setProjectDescription(stateToRestore.projectDescription);
                setCurrentActId(stateToRestore.currentActId);
                setCurrentSceneId(stateToRestore.currentSceneId);
                setIsHistoryModalOpen(false);
              }} className={`w-full p-4 border border-transparent rounded transition-all text-start group ${isDarkMode ? 'hover:bg-white/5 hover:border-[#1F1F1F]' : 'hover:bg-gray-50 hover:border-gray-200'}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1 pe-4">
                        <div className="flex items-center gap-2 mb-1">
                          <div className={`text-[10px] font-bold group-hover:text-primary transition-colors uppercase tracking-widest ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}>
                            {entry.timestamp}
                          </div>
                          <div className={`h-[1px] flex-1 ${isDarkMode ? 'bg-[#1F1F1F]' : 'bg-gray-200'}`} />
                        </div>
                        <div className={`transition-colors font-bold text-sm ${isDarkMode ? 'text-[#AAA] group-hover:text-white' : 'text-gray-600 group-hover:text-gray-900'}`}>
                          {entry.label}
                        </div>
                        {entry.details && <div className={`text-[10px] font-mono mt-1 break-words line-clamp-2 ${isDarkMode ? 'text-[#555] group-hover:text-[#888]' : 'text-gray-400 group-hover:text-gray-500'}`}>
                            {entry.details}
                          </div>}
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <div className="p-2 bg-primary/10 rounded-full">
                          <Undo2 className="size-4 text-primary" />
                        </div>
                      </div>
                    </div>
                  </button>)}

                {history.length === 0 && future.length === 0 && <div className={`py-20 text-center font-bold uppercase tracking-[0.2em] ${isDarkMode ? 'text-[#333]' : 'text-gray-300'}`}> {t("ui.no_changes_recorded_")} </div>}
              </div>
            </div>

            <div className={`p-6 border-t font-bold uppercase tracking-widest flex items-center justify-between text-[10px] transition-colors ${isDarkMode ? 'border-[#2A2A2F] bg-[#0A0A0A] text-[#666]' : 'border-gray-100 bg-white text-gray-400'}`}>
              <div>{t("ui.last_50_changes_reta")}</div>
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1"><span className={isDarkMode ? 'text-[#666]' : 'text-gray-300'}>{t("ui.z")}</span> {t("ui.undo")}</span>
                <span className="flex items-center gap-1"><span className={isDarkMode ? 'text-[#666]' : 'text-gray-300'}>{t("ui.z")}</span> {t("ui.redo")}</span>
              </div>
            </div>
          </motion.div>
        </motion.div>}
      </AnimatePresence>

      <AnimatePresence>
      {showUnsavedConfirm && <motion.div initial={{
        opacity: 0
      }} animate={{
        opacity: 1
      }} exit={{
        opacity: 0
      }} transition={{
        duration: 0.25,
        ease: "easeInOut"
      }} className="fixed inset-0 z-[1000] flex items-center justify-center p-8 bg-black/50 backdrop-blur-sm">
          <motion.div initial={{
          opacity: 0,
          scale: 0.95,
          y: 20
        }} animate={{
          opacity: 1,
          scale: 1,
          y: 0
        }} exit={{
          opacity: 0,
          scale: 0.95,
          y: 20
        }} transition={{
          duration: 0.25,
          ease: "easeInOut"
        }} className={`w-full max-w-[420px] rounded-lg shadow-2xl border flex flex-col overflow-hidden ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border text-gray-900 border-gray-200'}`}>
            <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
              <div className="flex items-center gap-3">
                <AlertTriangle className="size-5 text-amber-500" />
                <h2 className="text-xs font-black uppercase tracking-[0.3em] text-amber-500">{t("ui.unsaved_changes")}</h2>
              </div>
              <button onClick={() => {
              setShowUnsavedConfirm(false);
              setUnsavedConfirmAction(null);
            }} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {unsavedConfirmAction === 'OPEN' ? "You're about to load a new project. You have unsaved changes in your current session. Would you like to proceed? You can always export your work first." : "You're returning to the welcome screen. You have changes that haven't been saved to disk. Are you sure you want to proceed? Your current session work might be lost if not exported."}
              </p>
            </div>

            <div className={`p-4 border-t flex justify-end gap-3 ${isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-100 bg-gray-50'}`}>
              <button onClick={() => {
              setShowUnsavedConfirm(false);
              setUnsavedConfirmAction(null);
            }} className={`px-6 py-2 font-bold text-[10px] uppercase tracking-widest transition-colors ${isDarkMode ? 'text-[#888] hover:text-white' : 'text-gray-550 hover:text-black'}`}> {t("ui.cancel")} </button>
              <button onClick={() => {
              const action = unsavedConfirmAction;
              setShowUnsavedConfirm(false);
              setUnsavedConfirmAction(null);
              if (action === 'OPEN') {
                fileInputRef.current?.click();
              } else {
                // Reset project state and clear unsaved flag when returning to welcome screen
                clearWorkspace();
                setShowStartModal(true);
                playWelcomeAudio(true);
              }
            }} className="px-8 py-2 bg-primary text-black font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all rounded shadow-md"> {t("ui.proceed_anyway")} </button>
            </div>
          </motion.div>
        </motion.div>}
      </AnimatePresence>
    </div>;
}
function ProjectSettingsModal({
  projectId,
  projectType,
  projectName,
  description,
  accessCode,
  authors,
  scheduleType,
  timezone,
  specifiedTimes,
  recurringRules,
  projectLanguages,
  ccEnabled,
  charactersEnabled,
  characters,
  localProjectDirectory,
  surveyUrl,
  enableVideoFeedback,
  isDarkMode,
  onClose,
  onSave,
  highlightedField
}: {
  projectId?: string;
  projectType: 'Group' | 'Individual';
  projectName: string;
  description: string;
  accessCode: string;
  authors: string;
  scheduleType: ScheduleType;
  timezone?: string;
  specifiedTimes: SpecifiedTime[];
  recurringRules: RecurringRule[];
  projectLanguages: string[];
  ccEnabled: boolean;
  charactersEnabled: boolean;
  characters: Character[];
  localProjectDirectory: string;
  surveyUrl?: string;
  enableVideoFeedback?: boolean;
  isDarkMode: boolean;
  onClose: () => void;
  onSave: (data: {
    name: string;
    description: string;
    accessCode: string;
    authors: string;
    scheduleType: ScheduleType;
    timezone: string;
    specifiedTimes: SpecifiedTime[];
    recurringRules: RecurringRule[];
    languages: string[];
    ccEnabled: boolean;
    charactersEnabled: boolean;
    characters: Character[];
    localProjectDirectory: string;
    surveyUrl: string;
    enableVideoFeedback: boolean;
  }) => void;
  highlightedField?: string | null;
}) {
  const {
    t
  } = useTranslation();
  const [name, setName] = useState(projectName);
  const [desc, setDesc] = useState(description);
  const [code, setCode] = useState(accessCode);
  const [auths, setAuths] = useState(authors);
  const [schedType, setSchedType] = useState<ScheduleType>(scheduleType);
  const [tz, setTz] = useState<string>(timezone || "America/New_York");
  const [specTimes, setSpecTimes] = useState<SpecifiedTime[]>(specifiedTimes);
  const [recurRules, setRecurRules] = useState<RecurringRule[]>(recurringRules.length > 0 ? recurringRules : []);
  const [langs, setLangs] = useState<string[]>(projectLanguages);
  const [isCCEnabled, setIsCCEnabled] = useState<boolean>(ccEnabled);
  const [isCharactersEnabled, setIsCharactersEnabled] = useState<boolean>(charactersEnabled);
  const [characterList, setCharacterList] = useState<Character[]>(characters);
  const [localDir, setLocalDir] = useState<string>(localProjectDirectory || "");
  const [surveyHostUrl, setSurveyHostUrl] = useState<string>(surveyUrl || "");
  const [isVideoFeedbackEnabled, setIsVideoFeedbackEnabled] = useState<boolean>(enableVideoFeedback || false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const handlePickDirectory = async () => {
    try {
      if ('showDirectoryPicker' in window) {
        // @ts-ignore
        const handle = await window.showDirectoryPicker();
        setLocalDir(handle.name);
      } else {
        throw new Error('NOT_SUPPORTED');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.warn("Directory selection failed:", err);

      // If blocked or not supported, we show a helpful alert instead of a confusing "upload" fallback
      alert("Directory Picking Restricted\n\n" + "Due to browser security policies in isolated environments, the native directory picker may be restricted.\n\n" + "Please type or paste your local project path directly into the input field.");
    }
  };
  const filteredLanguages = SUPPORTED_LANGUAGES.filter(l => l.name.toLowerCase().includes(searchTerm.toLowerCase()) || l.code.toLowerCase().includes(searchTerm.toLowerCase()));
  const handleToggleLanguage = (langCode: string) => {
    if (langs.includes(langCode)) {
      setLangs(langs.filter(l => l !== langCode));
    } else {
      setLangs([...langs, langCode]);
    }
  };
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const handleAddSpecifiedTime = () => {
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = "09:00";
    setSpecTimes([...specTimes, {
      id: `time-${Date.now()}`,
      date,
      time
    }]);
  };
  const handleRemoveSpecifiedTime = (id: string) => {
    setSpecTimes(specTimes.filter(t => t.id !== id));
  };
  const handleAddRecurringRule = () => {
    setRecurRules([...recurRules, {
      id: `recur-${Date.now()}`,
      days: [],
      mode: 'Specific Times',
      specificTimes: ['09:00']
    }]);
  };
  const removeRecurringRule = (id: string) => {
    setRecurRules(recurRules.filter(r => r.id !== id));
  };
  const toggleDay = (ruleId: string, day: string) => {
    setRecurRules(recurRules.map(rule => {
      if (rule.id !== ruleId) return rule;
      return {
        ...rule,
        days: rule.days.includes(day) ? rule.days.filter(d => d !== day) : [...rule.days, day]
      };
    }));
  };
  const hasChanges = name !== projectName || desc !== description || code !== accessCode || auths !== authors || schedType !== scheduleType || tz !== timezone || JSON.stringify(specTimes) !== JSON.stringify(specifiedTimes) || JSON.stringify(recurRules) !== JSON.stringify(recurringRules) || JSON.stringify(langs) !== JSON.stringify(projectLanguages) || localDir !== localProjectDirectory;
  const handleClose = () => {
    if (hasChanges) {
      setShowConfirmClose(true);
    } else {
      onClose();
    }
  };
  return <motion.div initial={{
    opacity: 0
  }} animate={{
    opacity: 1
  }} exit={{
    opacity: 0
  }} transition={{
    duration: 0.25,
    ease: "easeInOut"
  }} className={`fixed inset-0 backdrop-blur-xl z-[300] flex items-center justify-center p-4 ${isDarkMode ? 'bg-black/95' : 'bg-black/40'}`} onClick={handleClose}>
      <motion.div initial={{
      opacity: 0,
      scale: 0.95,
      y: 20
    }} animate={{
      opacity: 1,
      scale: 1,
      y: 0
    }} exit={{
      opacity: 0,
      scale: 0.95,
      y: 20
    }} transition={{
      duration: 0.25,
      ease: "easeInOut"
    }} className={`w-full max-w-4xl rounded-lg overflow-hidden flex flex-col shadow-2xl transition-colors border ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border text-gray-900 border-gray-200'}`} onClick={e => e.stopPropagation()}>
        <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
          <div className="flex items-center gap-3">
            {projectType === 'Individual' ? <User className="size-5 text-primary" /> : <Users className="size-5 text-primary" />}
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-primary flex items-center gap-1.5">
              <span>{t("ui.project_settings")}</span>
              <span className="uppercase text-muted-foreground font-semibold">({projectType})</span>
            </h2>
          </div>
          <button onClick={handleClose} title={t("ui.close_esc")} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-8 overflow-y-auto max-h-[85vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            {/* Left Column (Core Settings) */}
            <div className="space-y-9">
              <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.project_name")}</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder={t("ui.enter_project_name")} className={`w-full p-3 text-[13px] outline-none transition-all font-medium border rounded-xs ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`} />
            </div>
            <div className={`space-y-2 ${highlightedField === 'accessCode' ? 'bg-yellow-500/5 ring-4 ring-yellow-500/20 border-yellow-500 scale-[1.02]' : ''}`}>
              <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.access_code")}</label>
              <input type="text" value={code} onChange={e => setCode(e.target.value)} placeholder={t("ui.required_code")} className={`w-full p-3 text-[13px] outline-none transition-all font-medium border rounded-xs ${highlightedField === 'accessCode' ? 'border-yellow-500 bg-yellow-500/10' : isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`} />
            </div>
          </div>
          <div className="space-y-2 opacity-50 cursor-not-allowed">
            <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>Project ID (Immutable)</label>
            <input type="text" value={projectId || 'Loading...'} disabled className={`w-full p-3 text-[13px] outline-none font-medium text-center border rounded-xs cursor-not-allowed select-all ${isDarkMode ? 'bg-black/20 border-[#333]' : 'bg-gray-100 border-gray-200'}`} />
          </div>
          <div className="space-y-2">
            <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.description")}</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder={t("ui.describe_this_workfl")} rows={4} className={`w-full p-3 text-[13px] outline-none transition-all resize-none font-normal h-32 border rounded-xs ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`} />
          </div>

          {/* Event Schedule Section */}
          {projectType === 'Group' && <div className="space-y-4">
              <div className="space-y-2">
                <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.event_schedule")}</label>
                <div className="relative">
                  <select value={schedType} onChange={e => setSchedType(e.target.value as ScheduleType)} className={`w-full p-3 pe-10 text-[13px] outline-none appearance-none transition-all font-medium border rounded-xs ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`}>
                    <option value="User initiated">{t("ui.user_initiated")}</option>
                    <option value="Specified times">{t("ui.specified_times")}</option>
                    <option value="Recurring">{t("ui.recurring")}</option>
                  </select>
                  <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 size-4 pointer-events-none opacity-50" />
                </div>
              </div>

              {(schedType === 'Specified times' || schedType === 'Recurring') && <div className="space-y-2 animate-in fade-in slide-in-from-top-1 duration-200">
                  <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.timezone")}</label>
                  <div className="relative">
                    <select value={tz} onChange={e => setTz(e.target.value)} className={`w-full p-3 pe-10 text-[13px] outline-none appearance-none transition-all font-medium border rounded-xs ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`}>
                      {TIMEZONES.map((t, idx) => <option key={`${t.value}-${idx}`} value={t.value}>{t.label}</option>)}
                    </select>
                    <ChevronDown className="absolute end-3 top-1/2 -translate-y-1/2 size-4 pointer-events-none opacity-50" />
                  </div>
                </div>}

              {schedType === 'Specified times' && <div className={`space-y-3 p-4 rounded-xs border ${isDarkMode ? 'bg-[#141414] border-white/10' : 'bg-gray-50 border-gray-100'}`}>
                  <div className="flex justify-between items-center">
                    <span className={`text-[9px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#888]' : 'text-gray-400'}`}>{t("ui.scheduled_runs")}</span>
                    <button onClick={handleAddSpecifiedTime} className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-primary hover:opacity-80 transition-opacity">
                      <Plus className="size-3" /> {t("ui.add_time")} </button>
                  </div>
                  
                  <div className="space-y-2 max-h-48 overflow-y-auto pe-2 custom-scrollbar">
                    {specTimes.length === 0 ? <div className={`text-[10px] text-center p-4 border border-dashed rounded-xs ${isDarkMode ? 'border-white/10 text-[#555]' : 'border-gray-200 text-gray-400'}`}> {t("ui.no_times_specified")} </div> : specTimes.map(item => <div key={item.id} className={`flex items-center gap-2 p-2 rounded-xs border ${isDarkMode ? 'bg-[#101827] border-white/15' : 'bg-white border-gray-100'}`}>
                          <div className="flex-1 grid grid-cols-2 gap-2">
                            <div className="relative">
                              <Calendar className={`absolute start-2 top-1/2 -translate-y-1/2 size-3 pb-[1px] ${isDarkMode ? 'text-secondary' : 'text-primary'}`} />
                              <input type="date" value={item.date} onChange={e => setSpecTimes(specTimes.map(t => t.id === item.id ? {
                          ...t,
                          date: e.target.value
                        } : t))} style={{ colorScheme: isDarkMode ? 'dark' : 'light' }} className={`w-full ps-7 pe-2 py-1.5 text-[11px] outline-none rounded-xs border transition-colors ${isDarkMode ? 'bg-[#1A1A1A] border-white/15 text-white focus:border-primary/50' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`} />
                            </div>
                            <div className="relative">
                              <Clock className={`absolute start-2 top-1/2 -translate-y-1/2 size-3 pb-[1px] ${isDarkMode ? 'text-secondary' : 'text-primary'}`} />
                              <input type="time" value={item.time} onChange={e => setSpecTimes(specTimes.map(t => t.id === item.id ? {
                          ...t,
                          time: e.target.value
                        } : t))} style={{ colorScheme: isDarkMode ? 'dark' : 'light' }} className={`w-full ps-7 pe-2 py-1.5 text-[11px] outline-none rounded-xs border transition-colors ${isDarkMode ? 'bg-[#1A1A1A] border-white/15 text-white focus:border-primary/50' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`} />
                            </div>
                          </div>
                          <button onClick={() => handleRemoveSpecifiedTime(item.id)} className={`p-1.5 hover:text-[#FF5252] transition-colors ${isDarkMode ? 'text-[#666] hover:text-[#FF5252]' : 'text-gray-300'}`}>
                            <Trash2 className="size-4" />
                          </button>
                        </div>)}
                  </div>
                </div>}

              {schedType === 'Recurring' && <div className="space-y-4">
                  <div className="flex justify-between items-center mb-2">
                     <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.recurring_rules")}</label>
                     <button onClick={handleAddRecurringRule} className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-primary hover:opacity-80 transition-opacity">
                      <Plus className="size-3" /> {t("ui.add_rule_set")} </button>
                  </div>
                  
                  <div className="space-y-4 max-h-[400px] overflow-y-auto pe-2 custom-scrollbar">
                    {recurRules.length === 0 ? <div className={`text-[10px] text-center p-8 border border-dashed rounded-xs ${isDarkMode ? 'border-white/10 text-[#555]' : 'border-gray-200 text-gray-400'}`}> {t("ui.no_recurring_rules_d")} </div> : recurRules.map((rule, ruleIdx) => <div key={rule.id} className={`space-y-4 p-4 rounded-xs border relative ${isDarkMode ? 'bg-black/40 border-white/15' : 'bg-gray-50 border-gray-200'}`}>
                          <button onClick={() => removeRecurringRule(rule.id)} className={`absolute top-2 end-2 p-1 hover:text-[#FF5252] transition-colors ${isDarkMode ? 'text-[#666]' : 'text-gray-300'}`}>
                            <Trash2 className="size-3" />
                          </button>

                          <div className="space-y-2">
                            <label className={`block text-[9px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.days_of_week")}</label>
                            <div className="flex flex-wrap gap-1.5">
                              {DAYS.map(day => {
                          const isSelected = rule.days.includes(day);
                          return <button key={day} onClick={() => toggleDay(rule.id, day)} className={`px-2 py-1.5 text-[9px] font-bold uppercase tracking-tighter rounded-xs border transition-all ${isSelected ? 'bg-primary border-primary text-black shadow-[0_0_10px_rgba(128,57,250,0.3)]' : isDarkMode ? 'bg-[#181818] border-white/5 text-[#888] hover:border-white/20' : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'}`}>
                                    {t(`day.short.${day.toLowerCase()}`)}
                                  </button>;
                        })}
                            </div>
                          </div>

                          <div className="space-y-2">
                            <label className={`block text-[9px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.frequency_mode")}</label>
                            <div className="grid grid-cols-2 gap-2">
                              <button onClick={() => {
                          const newRules = [...recurRules];
                          newRules[ruleIdx] = {
                            ...rule,
                            mode: 'Specific Times'
                          };
                          setRecurRules(newRules);
                        }} className={`p-2 text-[10px] font-black uppercase tracking-widest border rounded-xs transition-all ${rule.mode === 'Specific Times' ? 'bg-primary/10 border-primary text-primary' : isDarkMode ? 'border-white/10 text-[#666]' : 'border-gray-100 text-gray-300'}`}> {t("ui.specific_times")} </button>
                              <button onClick={() => {
                          const newRules = [...recurRules];
                          newRules[ruleIdx] = {
                            ...rule,
                            mode: 'Interval',
                            interval: rule.interval || {
                              everyMinutes: 30,
                              startTime: '09:00',
                              endTime: '17:00'
                            }
                          };
                          setRecurRules(newRules);
                        }} className={`p-2 text-[10px] font-black uppercase tracking-widest border rounded-xs transition-all ${rule.mode === 'Interval' ? 'bg-primary/10 border-primary text-primary' : isDarkMode ? 'border-white/10 text-[#666]' : 'border-gray-100 text-gray-300'}`}> {t("ui.interval")} </button>
                            </div>
                          </div>

                          {rule.mode === 'Specific Times' ? <div className="space-y-2">
                              <div className="flex justify-between items-center mb-1">
                                <span className={`text-[8px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.times_of_day")}</span>
                                <button onClick={() => {
                          const newRules = [...recurRules];
                          newRules[ruleIdx] = {
                            ...rule,
                            specificTimes: [...rule.specificTimes, '09:00']
                          };
                          setRecurRules(newRules);
                        }} className="text-[8px] font-black uppercase tracking-widest text-primary hover:opacity-80 transition-opacity"> {t("ui._add_time")} </button>
                              </div>
                              <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto pe-2 custom-scrollbar">
                                {rule.specificTimes.map((time, idx) => <div key={idx} className="flex items-center gap-1 group">
                                    <div className="relative">
                                      <Clock className={`absolute start-2 top-1/2 -translate-y-1/2 size-3 pb-[1px] ${isDarkMode ? 'text-secondary' : 'text-primary'}`} />
                                      <input type="time" value={time} onChange={e => {
                              const newTimes = [...rule.specificTimes];
                              newTimes[idx] = e.target.value;
                              const newRules = [...recurRules];
                              newRules[ruleIdx] = {
                                ...rule,
                                specificTimes: newTimes
                              };
                              setRecurRules(newRules);
                            }} style={{ colorScheme: isDarkMode ? 'dark' : 'light' }} className={`ps-7 pe-2 py-1.5 text-[11px] outline-none rounded-xs border transition-colors ${isDarkMode ? 'bg-[#181818] border-white/10 text-white focus:border-primary/50' : 'bg-white border-gray-100 text-gray-900 focus:border-primary'}`} />
                                    </div>
                                    <button onClick={() => {
                            const newTimes = rule.specificTimes.filter((_, i) => i !== idx);
                            const newRules = [...recurRules];
                            newRules[ruleIdx] = {
                              ...rule,
                              specificTimes: newTimes
                            };
                            setRecurRules(newRules);
                          }} className={`p-1 hover:text-[#FF5252] transition-colors ${isDarkMode ? 'text-[#666]' : 'text-gray-300'}`}>
                                      <Trash2 className="size-3" />
                                    </button>
                                  </div>)}
                              </div>
                            </div> : <div className="grid grid-cols-3 gap-2">
                              <div className="space-y-1">
                                <label className={`block text-[8px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.every_min")}</label>
                                <input type="number" value={rule.interval?.everyMinutes} onChange={e => {
                          const newRules = [...recurRules];
                          newRules[ruleIdx] = {
                            ...rule,
                            interval: {
                              ...rule.interval!,
                              everyMinutes: parseInt(e.target.value) || 0
                            }
                          };
                          setRecurRules(newRules);
                        }} className={`w-full p-2 text-[11px] outline-none rounded-xs border transition-colors ${isDarkMode ? 'bg-[#181818] border-white/10 text-white focus:border-primary/50' : 'bg-white border-gray-100 text-gray-900 focus:border-primary'}`} />
                              </div>
                              <div className="space-y-1">
                                <label className={`block text-[8px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.start")}</label>
                                <div className="relative">
                                  <Clock className={`absolute start-2 top-1/2 -translate-y-1/2 size-3 pb-[1px] ${isDarkMode ? 'text-secondary' : 'text-primary'}`} />
                                  <input type="time" value={rule.interval?.startTime} onChange={e => {
                            const newRules = [...recurRules];
                            newRules[ruleIdx] = {
                              ...rule,
                              interval: {
                                ...rule.interval!,
                                startTime: e.target.value
                              }
                            };
                            setRecurRules(newRules);
                          }} style={{ colorScheme: isDarkMode ? 'dark' : 'light' }} className={`w-full ps-7 pe-2 py-1.5 text-[11px] outline-none rounded-xs border transition-colors ${isDarkMode ? 'bg-[#181818] border-white/10 text-white focus:border-primary/50' : 'bg-white border-gray-100 text-gray-900 focus:border-primary'}`} />
                                </div>
                              </div>
                              <div className="space-y-1">
                                <label className={`block text-[8px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.end")}</label>
                                <div className="relative">
                                  <Clock className={`absolute start-2 top-1/2 -translate-y-1/2 size-3 pb-[1px] ${isDarkMode ? 'text-secondary' : 'text-primary'}`} />
                                  <input type="time" value={rule.interval?.endTime} onChange={e => {
                            const newRules = [...recurRules];
                            newRules[ruleIdx] = {
                              ...rule,
                              interval: {
                                ...rule.interval!,
                                endTime: e.target.value
                              }
                            };
                            setRecurRules(newRules);
                          }} style={{ colorScheme: isDarkMode ? 'dark' : 'light' }} className={`w-full ps-7 pe-2 py-1.5 text-[11px] outline-none rounded-xs border transition-colors ${isDarkMode ? 'bg-[#181818] border-white/10 text-white focus:border-primary/50' : 'bg-white border-gray-100 text-gray-900 focus:border-primary'}`} />
                                </div>
                              </div>
                            </div>}
                        </div>)}
                  </div>
                </div>}
            </div>}

          <div className={`space-y-2 ${highlightedField === 'authors' ? 'bg-yellow-500/5 ring-4 ring-yellow-500/20 border-yellow-500 scale-[1.02]' : ''}`}>
            <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.authors")}</label>
            <textarea value={auths} onChange={e => setAuths(e.target.value)} placeholder={t("ui.list_project_authors")} rows={3} className={`w-full p-3 text-[13px] outline-none transition-all resize-none font-normal h-24 border rounded-xs ${highlightedField === 'authors' ? 'border-yellow-500 bg-yellow-500/10' : isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`} />
          </div>
            </div> {/* End Left Column */}

            {/* Right Column (Advanced Settings) */}
            <div className="space-y-8">
              {/* Local Project Directory */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-primary' : 'text-primary'}`}>{t("ui.local_project_direct")}</h3>
                  {localDir && <span className={`text-[9px] font-mono opacity-50 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{localDir.length} {t("ui.chars")}</span>}
                </div>
                <div className={`p-4 border rounded ${isDarkMode ? 'bg-[#101827] border-[#222]' : 'bg-gray-50 border-gray-100'}`}>
                  <p className={`text-[11px] mb-4 leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}> {t("ui.define_the_directory")} </p>
                  <div className="flex gap-2 group">
                    <div className="relative flex-1">
                      <div className="absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none">
                        <Folder className={`size-3.5 ${isDarkMode ? 'text-primary/40' : 'text-primary/30'}`} />
                      </div>
                      <input id="local-project-dir-input" type="text" value={localDir} onChange={e => setLocalDir(e.target.value)} placeholder={t("ui.eg_usersnameprojects")} className={`w-full ps-9 pe-3 py-3 text-[13px] outline-none transition-all font-mono border rounded-xs ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-primary focus:border-primary focus:bg-[#1f1f1f] shadow-inner' : 'bg-white border-gray-200 text-primary focus:border-primary focus:shadow-md'}`} />
                    </div>
                    <button onClick={handlePickDirectory} className={`px-4 flex items-center gap-2 border rounded-xs font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white hover:bg-primary hover:text-black hover:border-primary' : 'bg-white border-gray-200 text-gray-700 hover:bg-primary hover:text-black hover:border-primary shadow-sm'}`} title={t("ui.select_directory")}> {t("ui.browse")} </button>
                  </div>
                </div>
              </div>

              {/* Supported Languages */}
              <div className="space-y-4">
                <h3 className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-primary' : 'text-primary'}`}>{t("ui.supported_languages")}</h3>
                
                <div className="relative">
                  <button onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)} className={`w-full flex items-center justify-between p-3 border rounded-sm transition-all focus:ring-1 focus:ring-primary/50 ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white hover:bg-[#222]' : 'bg-white border-gray-200 text-gray-900 hover:bg-gray-50'}`}>
                    <span className="text-[12px] font-medium">
                      {langs.length === 0 ? "Select languages..." : `${langs.length} language${langs.length === 1 ? '' : 's'} selected`}
                    </span>
                    <ChevronDown className={`size-4 transition-transform ${isLangDropdownOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {isLangDropdownOpen && <>
                      <div className="fixed inset-0 z-[110]" onClick={() => setIsLangDropdownOpen(false)} />
                      <div className={`absolute start-0 end-0 mt-1 rounded-sm border shadow-2xl z-[120] overflow-hidden animate-in fade-in zoom-in-95 duration-150 ${isDarkMode ? 'bg-[#1A1A1A] border-[#333]' : 'bg-white border-gray-200'}`}>
                      <div className={`p-2 border-b ${isDarkMode ? 'border-[#333]' : 'border-gray-50'}`}>
                        <input autoFocus type="text" placeholder={t("ui.search_languages")} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className={`w-full p-2 text-[12px] outline-none rounded-xs ${isDarkMode ? 'bg-[#101827] text-white' : 'bg-gray-50 text-gray-900'}`} />
                      </div>
                      <div className="max-h-[250px] overflow-y-auto custom-scrollbar">
                        {filteredLanguages.map(lang => {
                        const isSelected = langs.includes(lang.code);
                        return <button key={lang.code} onClick={() => handleToggleLanguage(lang.code)} className={`w-full flex items-center gap-3 px-4 py-2.5 text-[11px] font-bold uppercase transition-colors text-start ${isSelected ? 'bg-primary/10 text-primary' : isDarkMode ? 'text-[#888] hover:bg-white/5 hover:text-white' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
                              <div className={`size-3.5 rounded-xs border flex items-center justify-center transition-colors ${isSelected ? 'bg-primary border-primary' : isDarkMode ? 'border-[#444]' : 'border-gray-200'}`}>
                                {isSelected && <Check className="size-3 text-black" />}
                              </div>
                              <span className="text-sm">{(lang as any).flag}</span>
                              <span className="flex-1">{lang.name}</span>
                              <span className="opacity-40 font-mono text-[9px]">{lang.code}</span>
                            </button>;
                      })}
                        {filteredLanguages.length === 0 && <div className={`p-4 text-center text-[10px] italic ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}> {t("ui.no_languages_found_m")}{searchTerm}"
                          </div>}
                      </div>
                    </div>
                    </>}
                </div>
                
                <div className="flex flex-wrap gap-3 mt-2">
                  {langs.map((langCode, idx) => {
                  const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === langCode);
                  const label = langInfo ? langInfo.name : langCode;
                  const flag = (langInfo as any)?.flag || '🌐';
                  return <div key={langCode} className="flex items-center gap-2 group transition-all hover:translate-y-[-1px]">
                        <span className="text-2xl" title={label}>{flag}</span>
                        <div className="flex flex-col">
                          <span className={`text-[9px] font-black uppercase tracking-tight ${isDarkMode ? 'text-primary' : 'text-primary'}`}>{label.split(' (')[0]}</span>
                          {idx === 0 && <span className="text-[7px] font-black text-primary opacity-60 uppercase">{t("ui.default")}</span>}
                        </div>
                        <button onClick={() => handleToggleLanguage(langCode)} className={`ms-1 p-1 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-[#444] hover:text-[#FF5252]' : 'hover:bg-black/5 text-gray-300 hover:text-[#FF5252]'}`}>
                          <X className="size-2.5" />
                        </button>
                      </div>;
                })}
                  {langs.length === 0 && <div className={`text-[10px] italic ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}>{t("ui.no_languages_selecte")}</div>}
                </div>
                
                <div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={isCCEnabled} onChange={e => setIsCCEnabled(e.target.checked)} className="rounded-sm border-gray-400 bg-transparent text-primary focus:ring-primary h-3 w-3" />
                    <span className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#888]' : 'text-gray-500'}`}>{t("ui.enable_closed_captio")}</span>
                  </label>
                </div>

                {isCCEnabled && <div className={`mt-4 pt-4 border-t ${isDarkMode ? 'border-[#333]' : 'border-gray-200'} border-dashed`}>
                    <label className="flex items-center gap-2 cursor-pointer mb-4">
                      <input type="checkbox" checked={isCharactersEnabled} onChange={e => setIsCharactersEnabled(e.target.checked)} className="rounded-sm border-gray-400 bg-transparent text-primary focus:ring-primary h-3 w-3" />
                      <span className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#888]' : 'text-gray-500'}`}>{t("ui.enable_vtt_character")}</span>
                    </label>

                    {isCharactersEnabled && <div className="space-y-4 ps-5">
                        <div className="space-y-3">
                          <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-primary' : 'text-primary'}`}>{t("ui.configured_character")}</label>
                          {characterList.map((char, index) => <div key={index} className={`flex items-start gap-4 p-4 rounded-sm border ${isDarkMode ? 'bg-[#18181A] border-[#2A2A2F]' : 'bg-gray-50 border-gray-100'}`}>
                              <div className="flex-1 space-y-3">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <label className={`block text-[9px] font-bold uppercase tracking-widest mb-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.display_name")}</label>
                                    <input className={`w-full p-2 text-[11px] outline-none transition-all border rounded-xs ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white focus:border-primary' : 'bg-white border-gray-200 text-gray-900 focus:border-primary'}`} value={char.name} onChange={e => {
                              const newList = [...characterList];
                              newList[index].name = e.target.value;
                              setCharacterList(newList);
                            }} />
                                  </div>
                                  <div>
                                    <label className={`block text-[9px] font-bold uppercase tracking-widest mb-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.character_id_used_in")}</label>
                                    <input className={`w-full p-2 text-[11px] outline-none font-mono transition-all border rounded-xs ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white focus:border-primary' : 'bg-white border-gray-200 text-gray-900 focus:border-primary'}`} value={char.id} onChange={e => {
                              const newList = [...characterList];
                              newList[index].id = e.target.value;
                              setCharacterList(newList);
                            }} />
                                  </div>
                                </div>
                                <div>
                                  <label className={`block text-[9px] font-bold uppercase tracking-widest mb-1 ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.image_directory")}</label>
                                  <div className="flex gap-2">
                                    <div className="relative flex-1">
                                      <input className={`w-full p-2 pe-10 text-[11px] outline-none transition-all border rounded-xs ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white focus:border-primary' : 'bg-white border-gray-200 text-gray-900 focus:border-primary'}`} value={char.directory} placeholder={t("ui.publiccharactersbot")} onChange={e => {
                                const newList = [...characterList];
                                newList[index].directory = e.target.value;
                                setCharacterList(newList);
                              }} />
                                      <Folder className={`absolute end-3 top-1/2 -translate-y-1/2 size-3 ${isDarkMode ? 'text-[#555]' : 'text-gray-400'}`} />
                                    </div>
                                    <input type="file"
                            // @ts-ignore
                            webkitdirectory="" directory="" className="hidden" id={`dir-picker-${index}`} onChange={e => {
                              const files = e.target.files;
                              if (files && files.length > 0) {
                                const firstFile = files[0];
                                const path = firstFile.webkitRelativePath || '';
                                if (path) {
                                  const folderName = path.split('/')[0];
                                  const newList = [...characterList];
                                  newList[index].directory = `/public/characters/${folderName}/`;
                                  setCharacterList(newList);
                                } else {
                                  const newList = [...characterList];
                                  newList[index].directory = `/public/characters/`;
                                  setCharacterList(newList);
                                }
                              }
                            }} />
                                    <label htmlFor={`dir-picker-${index}`} className={`px-3 flex items-center justify-center border rounded-xs transition-colors cursor-pointer ${isDarkMode ? 'border-[#333] hover:bg-[#2A2A2F] text-[#888] hover:text-white bg-[#1A1A1A]' : 'border-gray-200 hover:bg-gray-100 text-gray-500 hover:text-gray-900 bg-white'}`} title={t("ui.select_local_directo")}>
                                      <Folder className="size-3" />
                                    </label>
                                  </div>
                                </div>
                              </div>
                              <button onClick={() => {
                        const newList = characterList.filter((_, i) => i !== index);
                        setCharacterList(newList);
                      }} className={`p-2 rounded-sm transition-colors ${isDarkMode ? 'hover:bg-red-900/30 text-[#666] hover:text-red-400' : 'hover:bg-red-50 text-gray-400 hover:text-red-500'}`}>
                                <Trash2 className="size-4" />
                              </button>
                            </div>)}
                          
                          <button onClick={() => {
                      setCharacterList([...characterList, {
                        id: `char_${Date.now()}`,
                        name: 'New Character',
                        directory: '/public/characters/bot/'
                      }]);
                    }} className={`flex items-center gap-2 px-3 py-2 mt-2 text-[10px] uppercase tracking-widest font-bold border rounded-sm transition-colors ${isDarkMode ? 'border-[#333] hover:border-primary text-gray-300 hover:text-primary hover:bg-[#1A1A1A]' : 'border-gray-200 hover:border-primary text-gray-600 hover:text-primary hover:bg-gray-50'}`}>
                            <Plus className="size-3" /> {t("ui.add_character")} </button>
                        </div>
                      </div>}
                  </div>}
              </div>

              {/* Post Experience Feedback */}
              <div className={`p-4 rounded-lg border ${isDarkMode ? 'bg-[#18181A] border-white/5' : 'bg-white border-gray-100 shadow-sm'}`}>
                <h3 className={`text-xs font-black uppercase tracking-[0.2em] mb-4 ${isDarkMode ? 'text-primary' : 'text-primary'}`}>
                  {t("ui.post_experience_feedback")}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-[10px] font-black uppercase tracking-widest mb-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {t("ui.survey_location")}
                    </label>
                    <input 
                      type="url" 
                      className={`w-full p-2.5 text-xs outline-none transition-all border rounded-sm ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-white focus:border-primary placeholder:text-[#555]' : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-primary placeholder:text-gray-400'}`} 
                      value={surveyHostUrl} 
                      onChange={e => setSurveyHostUrl(e.target.value)} 
                      placeholder="https://survey.example.com" 
                    />
                  </div>
                  
                  <div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={isVideoFeedbackEnabled} 
                        onChange={e => setIsVideoFeedbackEnabled(e.target.checked)} 
                        className="rounded-sm border-gray-400 bg-transparent text-primary focus:ring-primary h-3 w-3" 
                      />
                      <span className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#888]' : 'text-gray-500'}`}>
                        {t("ui.enable_video_feedback")}
                      </span>
                    </label>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
        <div className={`p-4 border-t flex justify-end gap-3 ${isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-100 bg-gray-50'}`}>
          <button onClick={onClose} className={`px-6 py-2 font-bold text-[10px] uppercase tracking-widest transition-colors ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}> {t("ui.cancel")} </button>
          <button onClick={() => onSave({
          name,
          description: desc,
          accessCode: code,
          authors: auths,
          scheduleType: schedType,
          timezone: tz,
          specifiedTimes: specTimes,
          recurringRules: recurRules,
          languages: langs,
          ccEnabled: isCCEnabled,
          charactersEnabled: isCharactersEnabled,
          characters: characterList,
          localProjectDirectory: localDir,
          surveyUrl: surveyHostUrl,
          enableVideoFeedback: isVideoFeedbackEnabled
        })} className="px-8 py-2 bg-primary text-black font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all rounded shadow-md"> {t("ui.save_settings")} </button>
        </div>

        {/* Custom Confirmation Overlay */}
        {showConfirmClose && <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className={`w-full max-w-sm rounded-lg p-6 shadow-2xl border ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F]' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-3 mb-4 text-[#FF5252]">
                <AlertTriangle className="size-5" />
                <h3 className="text-xs font-black uppercase tracking-widest">{t("ui.unsaved_changes")}</h3>
              </div>
              <p className={`text-[12px] leading-relaxed mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}> {t("ui.you_have_pending_cha")} </p>
              <div className="flex flex-col gap-2">
                <button onClick={() => onSave({
              name,
              description: desc,
              accessCode: code,
              authors: auths,
              scheduleType: schedType,
              timezone: tz,
              specifiedTimes: specTimes,
              recurringRules: recurRules,
              languages: langs,
              ccEnabled: isCCEnabled,
              charactersEnabled: isCharactersEnabled,
              characters: characterList,
              localProjectDirectory: localDir,
              surveyUrl: surveyHostUrl,
              enableVideoFeedback: isVideoFeedbackEnabled
            })} className="w-full py-2.5 bg-primary text-black font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all rounded shadow-md"> {t("ui.save_and_close")} </button>
                <div className="flex gap-2">
                  <button onClick={onClose} className={`flex-1 py-2 font-bold text-[10px] uppercase tracking-widest border transition-all rounded ${isDarkMode ? 'border-[#2A2A2F] text-[#E0E0E0] hover:bg-white/5' : 'border-gray-200 text-gray-700 hover:bg-gray-50'}`}> {t("ui.discard_changes")} </button>
                  <button onClick={() => setShowConfirmClose(false)} className={`flex-1 py-2 font-bold text-[10px] uppercase tracking-widest transition-all ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}> {t("ui.go_back")} </button>
                </div>
              </div>
            </div>
          </div>}
      </motion.div>
    </motion.div>;
}
function AppearanceModal({
  projectButtonStyling,
  projectIcon,
  interfaceColors,
  projectTypography,
  projectLanguages,
  isDarkMode,
  onClose,
  onSave
}: {
  projectButtonStyling: Partial<NodeButton>;
  projectIcon: string;
  interfaceColors: InterfaceColors;
  projectTypography: any;
  projectLanguages: string[];
  isDarkMode: boolean;
  onClose: () => void;
  onSave: (data: {
    buttonStyling: Partial<NodeButton>;
    projectIcon: string;
    interfaceColors: InterfaceColors;
    projectTypography: any;
  }) => void;
}) {
  const {
    t
  } = useTranslation();
  const [btnStyling, setBtnStyling] = useState<Partial<NodeButton>>(projectButtonStyling || {});
  const [icon, setIcon] = useState<string>(projectIcon);
  const [colors, setColors] = useState<InterfaceColors>(interfaceColors);
  const [typography, setTypography] = useState<any>(projectTypography);
  const [defaultCategory, setDefaultCategory] = useState<any>('all');
  const [headingsCategory, setHeadingsCategory] = useState<any>('all');
  const [subtitlesCategory, setSubtitlesCategory] = useState<any>('all');
  const [buttonsCategory, setButtonsCategory] = useState<any>('all');
  const [showConfirmClose, setShowConfirmClose] = useState(false);
  const iconInputRef = useRef<HTMLInputElement>(null);
  const LANGUAGE_TO_GOOGLE_SUBSET: Record<string, string> = {
    'ja-JP': 'japanese',
    'zh-CN': 'chinese-simplified',
    'zh-TW': 'chinese-traditional',
    'ko-KR': 'korean',
    'ru-RU': 'cyrillic',
    'ar-EG': 'arabic',
    'ar-SA': 'arabic',
    'hi-IN': 'devanagari',
    'bn-IN': 'bengali',
    'vi-VN': 'vietnamese',
    'th-TH': 'thai',
    'el-GR': 'greek',
    'he-IL': 'hebrew'
  };
  const getRequiredSubsets = () => {
    if (!projectLanguages || projectLanguages.length === 0) return [];
    const subsets = new Set<string>();
    projectLanguages.forEach(lang => {
      if (LANGUAGE_TO_GOOGLE_SUBSET[lang]) {
        subsets.add(LANGUAGE_TO_GOOGLE_SUBSET[lang]);
      }
    });
    return Array.from(subsets);
  };
  const fontFilter = (font: any) => {
    const required = getRequiredSubsets();
    if (required.length === 0) return true;
    return required.every(subset => font.subsets?.includes(subset));
  };
  const hasChanges = JSON.stringify(btnStyling) !== JSON.stringify(projectButtonStyling) || icon !== projectIcon || JSON.stringify(colors) !== JSON.stringify(interfaceColors) || JSON.stringify(typography) !== JSON.stringify(projectTypography);
  const handleClose = () => {
    if (hasChanges) {
      setShowConfirmClose(true);
    } else {
      onClose();
    }
  };
  const FONT_WEIGHTS = ['300', '400', '500', '600', '700', '800', '900'];
  return <>
      <GoogleFontLoader typography={typography} />
      <motion.div initial={{
      opacity: 0
    }} animate={{
      opacity: 1
    }} exit={{
      opacity: 0
    }} transition={{
      duration: 0.25,
      ease: "easeInOut"
    }} className={`fixed inset-0 backdrop-blur-xl z-[300] flex items-center justify-center p-4 ${isDarkMode ? 'bg-black/95' : 'bg-black/40'}`} onClick={handleClose}>
      <motion.div initial={{
        opacity: 0,
        scale: 0.95,
        y: 20
      }} animate={{
        opacity: 1,
        scale: 1,
        y: 0
      }} exit={{
        opacity: 0,
        scale: 0.95,
        y: 20
      }} transition={{
        duration: 0.25,
        ease: "easeInOut"
      }} className={`w-full max-w-4xl rounded-lg overflow-hidden flex flex-col shadow-2xl transition-colors border ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border text-gray-900 border-gray-200'}`} onClick={e => e.stopPropagation()}>
        <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
          <div className="flex items-center gap-3">
            <Palette className="size-5 text-primary" />
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-primary">{t("ui.appearance_settings")}</h2>
          </div>
          <button onClick={handleClose} title={t("ui.close_esc")} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-8 overflow-y-auto max-h-[85vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
            {/* Left Column */}
            <div className="space-y-8">
              {/* Project Icon */}
              <div className="space-y-4">
                <h3 className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-primary' : 'text-primary'}`}>{t("ui.project_icon")}</h3>
                <div className={`p-4 border rounded ${isDarkMode ? 'bg-[#101827] border-[#222]' : 'bg-gray-50 border-gray-100'}`}>
                  <div className="flex items-start gap-4">
                    <div className={`w-16 h-16 rounded overflow-hidden border flex-shrink-0 flex items-center justify-center ${isDarkMode ? 'border-[#333] bg-white/5' : 'border-gray-200 bg-black/5'}`}>
                      {icon && icon !== 'None' ? <img src={icon.startsWith('data:') ? icon : getMediaUrl(icon, 'icons')} alt="Project Icon" className="w-full h-full object-cover" /> : <div className={`text-[8px] text-center font-black uppercase tracking-tight leading-none px-2 ${isDarkMode ? 'text-[#333]' : 'text-gray-300'}`}> {t("ui.no_icon")} </div>}
                    </div>
                    <div className="flex-1">
                      <SmartFilePicker label={t("ui.source")} value={icon} category="icons" onSelect={val => setIcon(val)} onClear={() => setIcon('')} isDarkMode={isDarkMode} fileInputRef={iconInputRef} accept="image/*" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Interface Colors */}
              <div className="space-y-4">
                <h3 className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-primary' : 'text-primary'}`}>{t("ui.interface_colors")}</h3>
                <div className={`p-4 border rounded space-y-3 ${isDarkMode ? 'bg-[#101827] border-[#222]' : 'bg-gray-50 border-gray-100'}`}>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <label className={`text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.background")}</label>
                      <input type="color" value={colors?.background || '#09090b'} className="w-full h-8 rounded cursor-pointer bg-transparent" title={t("ui.background_color")} onChange={e => setColors({
                        ...colors,
                        background: e.target.value
                      })} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className={`text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.highlights")}</label>
                      <input type="color" value={colors?.highlights || '#8039FA'} className="w-full h-8 rounded cursor-pointer bg-transparent" title={t("ui.highlights_color")} onChange={e => setColors({
                        ...colors,
                        highlights: e.target.value
                      })} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className={`text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.headings")}</label>
                      <input type="color" value={colors?.headings || '#FFFFFF'} className="w-full h-8 rounded cursor-pointer bg-transparent" title={t("ui.headings_color")} onChange={e => setColors({
                        ...colors,
                        headings: e.target.value
                      })} />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label className={`text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.text")}</label>
                      <input type="color" value={colors?.text || '#A1A1AA'} className="w-full h-8 rounded cursor-pointer bg-transparent" title={t("ui.text_color")} onChange={e => setColors({
                        ...colors,
                        text: e.target.value
                      })} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Default Button Styling */}
              <div className="space-y-4">
                <h3 className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-primary' : 'text-primary'}`}>{t("ui.default_button_styli")}</h3>
                <div className={`p-4 border rounded space-y-3 ${isDarkMode ? 'bg-[#101827] border-[#222]' : 'bg-gray-50 border-gray-100'}`}>
                  <div className="grid grid-cols-3 gap-3">
                    <input type="color" value={btnStyling?.bgHex || '#333333'} className="w-full h-8 rounded cursor-pointer bg-transparent" title={t("ui.bg_color")} onChange={e => setBtnStyling({
                      ...btnStyling,
                      bgHex: e.target.value
                    })} />
                    <input type="color" value={btnStyling?.labelHex || '#FFFFFF'} className="w-full h-8 rounded cursor-pointer bg-transparent" title={t("ui.text_color")} onChange={e => setBtnStyling({
                      ...btnStyling,
                      labelHex: e.target.value
                    })} />
                    <input type="color" value={btnStyling?.borderHex || '#333333'} className="w-full h-8 rounded cursor-pointer bg-transparent" title={t("ui.border_color")} onChange={e => setBtnStyling({
                      ...btnStyling,
                      borderHex: e.target.value
                    })} />
                  </div>
                  <div className="grid grid-cols-2 gap-3 mt-4">
                    <div className="space-y-1">
                      <label className={`block text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.border_width_px")}</label>
                      <input type="number" min="0" value={btnStyling?.borderWidth ?? 1} className={`w-full border p-2 rounded text-[11px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => setBtnStyling({
                        ...btnStyling,
                        borderWidth: Number(e.target.value)
                      })} />
                    </div>
                    <div className="space-y-1">
                      <label className={`block text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.border_style")}</label>
                      <select value={btnStyling?.borderStyle || 'solid'} className={`w-full border p-2 rounded text-[11px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => setBtnStyling({
                        ...btnStyling,
                        borderStyle: e.target.value
                      })}>
                        <option value="solid">{t("ui.solid")}</option>
                        <option value="dashed">{t("ui.dashed")}</option>
                        <option value="dotted">{t("ui.dotted")}</option>
                        <option value="none">{t("ui.none")}</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className={`block text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.border_radius_px")}</label>
                      <input type="number" min="0" value={btnStyling?.borderRadius ?? 12} className={`w-full border p-2 rounded text-[11px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => setBtnStyling({
                        ...btnStyling,
                        borderRadius: Number(e.target.value)
                      })} />
                    </div>
                    <div className="space-y-1">
                      <label className={`block text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.padding")}</label>
                      <input type="text" placeholder={t("ui.eg_16px_24px")} value={btnStyling?.padding || ''} className={`w-full border p-2 rounded text-[11px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => setBtnStyling({
                        ...btnStyling,
                        padding: e.target.value
                      })} />
                    </div>
                    <div className="space-y-1">
                      <label className={`block text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.font_size")}</label>
                      <input type="text" placeholder={t("ui.eg_14px")} value={btnStyling?.fontSize || ''} className={`w-full border p-2 rounded text-[11px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => setBtnStyling({
                        ...btnStyling,
                        fontSize: e.target.value
                      })} />
                    </div>
                    <div className="space-y-1">
                      <label className={`block text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.text_align")}</label>
                      <select value={btnStyling?.textAlign || 'center'} className={`w-full border p-2 rounded text-[11px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => setBtnStyling({
                        ...btnStyling,
                        textAlign: e.target.value
                      })}>
                        <option value="center">{t("ui.center")}</option>
                        <option value="left">{t("ui.left")}</option>
                        <option value="right">{t("ui.right")}</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className={`block text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.box_shadow")}</label>
                      <input type="text" placeholder={t("ui.eg_0_4px_6px_rgba000")} value={btnStyling?.boxShadow || ''} className={`w-full border p-2 rounded text-[11px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => setBtnStyling({
                        ...btnStyling,
                        boxShadow: e.target.value
                      })} />
                    </div>
                    <div className="space-y-1">
                      <label className={`block text-[9px] uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.text_dec")}</label>
                      <select value={btnStyling?.textDecoration || 'none'} className={`w-full border p-2 rounded text-[11px] outline-none ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F] text-white' : 'bg-white border-gray-100 text-gray-700'}`} onChange={e => setBtnStyling({
                        ...btnStyling,
                        textDecoration: e.target.value
                      })}>
                        <option value="none">{t("ui.none")}</option>
                        <option value="underline">{t("ui.underline")}</option>
                        <option value="line-through">{t("ui.linethrough")}</option>
                      </select>
                    </div>
                  </div>
                  
                  {/* Button Preview UI */}
                  <div className="mt-6">
                    <button className="w-full transition-all border hover:scale-[1.01]" style={{
                      backgroundColor: btnStyling?.bgHex || '#333333',
                      color: btnStyling?.labelHex || '#FFFFFF',
                      borderColor: btnStyling?.borderHex || '#333333',
                      borderWidth: btnStyling?.borderWidth !== undefined ? `${btnStyling.borderWidth}px` : '1px',
                      borderStyle: btnStyling?.borderStyle || 'solid',
                      borderRadius: btnStyling?.borderRadius !== undefined ? `${btnStyling.borderRadius}px` : '12px',
                      padding: btnStyling?.padding || '16px 24px',
                      boxShadow: btnStyling?.boxShadow || '0 10px 15px -3px rgba(0,0,0,0.1)',
                      textAlign: btnStyling?.textAlign as 'center' | 'left' | 'right' || 'center',
                      fontSize: btnStyling?.fontSize || '14px',
                      fontFamily: typography?.buttons?.family ? `"${typography.buttons.family}"` : 'Inter',
                      fontWeight: typography?.buttons?.weight || '600',
                      textDecoration: btnStyling?.textDecoration || 'none'
                    }}> {t("ui.sample_action")} </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Typography */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h3 className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-primary' : 'text-primary'}`}>{t("ui.typography")}</h3>
                <div className={`p-4 border rounded space-y-6 ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F]' : 'bg-gray-50 border-gray-100'}`}>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.default_text_font")}</label>
                      <select value={defaultCategory} onChange={e => setDefaultCategory(e.target.value)} className={`w-28 p-1 text-[9px] outline-none rounded-sm border transition-colors ${isDarkMode ? 'bg-[#18181A] border-[#2A2A2F] text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
                        <option value="all">{t("ui.all")}</option>
                        <option value="serif">{t("ui.serif")}</option>
                        <option value="sans-serif">{t("ui.sansserif")}</option>
                        <option value="display">{t("ui.display")}</option>
                        <option value="handwriting">{t("ui.handwriting")}</option>
                        <option value="monospace">{t("ui.monospace")}</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <div className={isDarkMode ? 'dark-picker' : 'light-picker'}>
                        <FontPicker defaultValue={typography?.default?.family || 'Inter'} googleFonts={fontFilter} fontCategories={defaultCategory === 'all' ? undefined : defaultCategory} value={fontFamily => setTypography({
                          ...typography,
                          default: {
                            ...typography?.default,
                            family: fontFamily
                          }
                        })} />
                      </div>
                      <select value={typography?.default?.weight || '400'} onChange={e => setTypography({
                        ...typography,
                        default: {
                          ...typography?.default,
                          weight: e.target.value
                        }
                      })} className={`w-full p-2 text-[11px] outline-none rounded-sm border transition-colors ${isDarkMode ? 'bg-[#18181A] border-[#2A2A2F] text-white focus:border-primary' : 'bg-white border-gray-200 text-gray-900 focus:border-primary'}`}>
                        {FONT_WEIGHTS.map(w => <option key={w} value={w}>{w}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.headings__titles_fon")}</label>
                      <select value={headingsCategory} onChange={e => setHeadingsCategory(e.target.value)} className={`w-28 p-1 text-[9px] outline-none rounded-sm border transition-colors ${isDarkMode ? 'bg-[#18181A] border-[#2A2A2F] text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
                        <option value="all">{t("ui.all")}</option>
                        <option value="serif">{t("ui.serif")}</option>
                        <option value="sans-serif">{t("ui.sansserif")}</option>
                        <option value="display">{t("ui.display")}</option>
                        <option value="handwriting">{t("ui.handwriting")}</option>
                        <option value="monospace">{t("ui.monospace")}</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <div className={isDarkMode ? 'dark-picker' : 'light-picker'}>
                        <FontPicker defaultValue={typography?.headings?.family || 'Inter'} googleFonts={fontFilter} fontCategories={headingsCategory === 'all' ? undefined : headingsCategory} value={fontFamily => setTypography({
                          ...typography,
                          headings: {
                            ...typography?.headings,
                            family: fontFamily
                          }
                        })} />
                      </div>
                      <select value={typography?.headings?.weight || '700'} onChange={e => setTypography({
                        ...typography,
                        headings: {
                          ...typography?.headings,
                          weight: e.target.value
                        }
                      })} className={`w-full p-2 text-[11px] outline-none rounded-sm border transition-colors ${isDarkMode ? 'bg-[#18181A] border-[#2A2A2F] text-white focus:border-primary' : 'bg-white border-gray-200 text-gray-900 focus:border-primary'}`}>
                        {FONT_WEIGHTS.map(w => <option key={w} value={w}>{w}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.subtitles_font")}</label>
                      <select value={subtitlesCategory} onChange={e => setSubtitlesCategory(e.target.value)} className={`w-28 p-1 text-[9px] outline-none rounded-sm border transition-colors ${isDarkMode ? 'bg-[#18181A] border-[#2A2A2F] text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
                        <option value="all">{t("ui.all")}</option>
                        <option value="serif">{t("ui.serif")}</option>
                        <option value="sans-serif">{t("ui.sansserif")}</option>
                        <option value="display">{t("ui.display")}</option>
                        <option value="handwriting">{t("ui.handwriting")}</option>
                        <option value="monospace">{t("ui.monospace")}</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <div className={isDarkMode ? 'dark-picker' : 'light-picker'}>
                        <FontPicker defaultValue={typography?.subtitles?.family || 'Inter'} googleFonts={fontFilter} fontCategories={subtitlesCategory === 'all' ? undefined : subtitlesCategory} value={fontFamily => setTypography({
                          ...typography,
                          subtitles: {
                            ...typography?.subtitles,
                            family: fontFamily
                          }
                        })} />
                      </div>
                      <select value={typography?.subtitles?.weight || '500'} onChange={e => setTypography({
                        ...typography,
                        subtitles: {
                          ...typography?.subtitles,
                          weight: e.target.value
                        }
                      })} className={`w-full p-2 text-[11px] outline-none rounded-sm border transition-colors ${isDarkMode ? 'bg-[#18181A] border-[#2A2A2F] text-white focus:border-primary' : 'bg-white border-gray-200 text-gray-900 focus:border-primary'}`}>
                        {FONT_WEIGHTS.map(w => <option key={w} value={w}>{w}</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className={`block text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-400'}`}>{t("ui.buttons_font")}</label>
                      <select value={buttonsCategory} onChange={e => setButtonsCategory(e.target.value)} className={`w-28 p-1 text-[9px] outline-none rounded-sm border transition-colors ${isDarkMode ? 'bg-[#18181A] border-[#2A2A2F] text-white' : 'bg-white border-gray-200 text-gray-900'}`}>
                        <option value="all">{t("ui.all")}</option>
                        <option value="serif">{t("ui.serif")}</option>
                        <option value="sans-serif">{t("ui.sansserif")}</option>
                        <option value="display">{t("ui.display")}</option>
                        <option value="handwriting">{t("ui.handwriting")}</option>
                        <option value="monospace">{t("ui.monospace")}</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <div className={isDarkMode ? 'dark-picker' : 'light-picker'}>
                        <FontPicker defaultValue={typography?.buttons?.family || 'Inter'} googleFonts={fontFilter} fontCategories={buttonsCategory === 'all' ? undefined : buttonsCategory} value={fontFamily => setTypography({
                          ...typography,
                          buttons: {
                            ...typography?.buttons,
                            family: fontFamily
                          }
                        })} />
                      </div>
                      <select value={typography?.buttons?.weight || '600'} onChange={e => setTypography({
                        ...typography,
                        buttons: {
                          ...typography?.buttons,
                          weight: e.target.value
                        }
                      })} className={`w-full p-2 text-[11px] outline-none rounded-sm border transition-colors ${isDarkMode ? 'bg-[#18181A] border-[#2A2A2F] text-white focus:border-primary' : 'bg-white border-gray-200 text-gray-900 focus:border-primary'}`}>
                        {FONT_WEIGHTS.map(w => <option key={w} value={w}>{w}</option>)}
                      </select>
                    </div>
                  </div>

                </div>
              </div>
            </div>
          </div>
        </div>
        <div className={`p-4 border-t flex justify-end gap-3 ${isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-100 bg-gray-50'}`}>
          <button onClick={onClose} className={`px-6 py-2 font-bold text-[10px] uppercase tracking-widest transition-colors ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}> {t("ui.cancel")} </button>
          <button onClick={() => onSave({
            buttonStyling: btnStyling,
            projectIcon: icon,
            interfaceColors: colors,
            projectTypography: typography
          })} className="px-8 py-2 bg-primary text-black font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all rounded shadow-md"> {t("ui.save_settings")} </button>
        </div>

        {/* Custom Confirmation Overlay */}
        {showConfirmClose && <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className={`w-full max-w-sm rounded-lg p-6 shadow-2xl border ${isDarkMode ? 'bg-[#18181B] border-[#2A2A2F]' : 'bg-white border-gray-200'}`}>
              <div className="flex items-center gap-3 mb-4 text-[#FF5252]">
                <AlertTriangle className="size-5" />
                <h3 className="text-xs font-black uppercase tracking-widest">{t("ui.unsaved_changes")}</h3>
              </div>
              <p className={`text-[12px] leading-relaxed mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}> {t("ui.you_have_pending_cha")} </p>
              <div className="flex flex-col gap-2">
                <button onClick={() => onSave({
                buttonStyling: btnStyling,
                projectIcon: icon,
                interfaceColors: colors,
                projectTypography: typography
              })} className="w-full py-2.5 bg-primary text-black font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all rounded shadow-md"> {t("ui.save_and_close")} </button>
                <div className="flex gap-2">
                  <button onClick={onClose} className={`flex-1 py-2 font-bold text-[10px] uppercase tracking-widest border transition-all rounded ${isDarkMode ? 'border-[#2A2A2F] text-[#E0E0E0] hover:bg-white/5' : 'border-gray-200 text-gray-700 hover:bg-gray-50'}`}> {t("ui.discard_changes")} </button>
                  <button onClick={() => setShowConfirmClose(false)} className={`flex-1 py-2 font-bold text-[10px] uppercase tracking-widest transition-all ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-550 hover:text-black'}`}> {t("ui.go_back")} </button>
                </div>
              </div>
            </div>
          </div>}
      </motion.div>
    </motion.div>
    </>;
}
function HierarchyModal({
  worldStructure,
  setWorldStructure,
  currentActId,
  setCurrentActId,
  currentSceneId,
  setCurrentSceneId,
  recordChange,
  isDarkMode,
  projectScheduleType,
  setEditingEntity,
  onClose
}: {
  worldStructure: Act[];
  setWorldStructure: React.Dispatch<React.SetStateAction<Act[]>>;
  currentActId: string;
  setCurrentActId: (id: string) => void;
  currentSceneId: string;
  setCurrentSceneId: (id: string) => void;
  recordChange: (label: string, details?: string) => void;
  isDarkMode: boolean;
  projectScheduleType: string;
  setEditingEntity: React.Dispatch<React.SetStateAction<{
    type: 'act' | 'scene';
    id: string;
  } | null>>;
  onClose: () => void;
}) {
  const {
    t
  } = useTranslation();
  const handleAddAct = () => {
    const id = `act-${Date.now()}`;
    const newAct: Act = {
      id,
      name: 'New Act',
      scenes: [{
        id: `scene-${Date.now()}`,
        name: 'New Scene'
      }]
    };
    recordChange("Add Act", "Created new act with default scene");
    setWorldStructure(prev => [...prev, newAct]);
  };
  const handleDeleteAct = (id: string) => {
    if (worldStructure.length <= 1) return;
    recordChange("Delete Act", `Removed act ${id}`);
    setWorldStructure(prev => {
      const filtered = prev.filter(a => a.id !== id);
      if (currentActId === id) {
        setCurrentActId(filtered[0].id);
        setCurrentSceneId(filtered[0].scenes[0].id);
      }
      return filtered;
    });
  };
  const handleAddScene = (actId: string) => {
    const id = `scene-${Date.now()}`;
    recordChange("Add Scene", `Added new scene to ${actId}`);
    setWorldStructure(prev => prev.map(a => a.id === actId ? {
      ...a,
      scenes: [...a.scenes, {
        id,
        name: 'New Scene'
      }]
    } : a));
  };
  const handleDeleteScene = (actId: string, sceneId: string) => {
    const act = worldStructure.find(a => a.id === actId);
    if (!act || act.scenes.length <= 1) return;
    recordChange("Delete Scene", `Removed scene ${sceneId} from ${actId}`);
    setWorldStructure(prev => prev.map(a => {
      if (a.id === actId) {
        const filtered = a.scenes.filter(s => s.id !== sceneId);
        if (currentSceneId === sceneId && currentActId === actId) {
          setCurrentSceneId(filtered[0].id);
        }
        return {
          ...a,
          scenes: filtered
        };
      }
      return a;
    }));
  };
  const handleRename = (type: 'act' | 'scene', id: string, name: string, actId?: string) => {
    setWorldStructure(prev => prev.map(a => {
      if (type === 'act' && a.id === id) return {
        ...a,
        name
      };
      if (type === 'scene' && a.id === actId) {
        return {
          ...a,
          scenes: a.scenes.map(s => s.id === id ? {
            ...s,
            name
          } : s)
        };
      }
      return a;
    }));
  };
  return <motion.div initial={{
    opacity: 0
  }} animate={{
    opacity: 1
  }} exit={{
    opacity: 0
  }} transition={{
    duration: 0.25,
    ease: "easeInOut"
  }} className={`fixed inset-0 z-[1000] flex items-center justify-center p-6 backdrop-blur-sm ${isDarkMode ? 'bg-black/80' : 'bg-black/30'}`} onClick={onClose}>
      <motion.div initial={{
      opacity: 0,
      scale: 0.95,
      y: 20
    }} animate={{
      opacity: 1,
      scale: 1,
      y: 0
    }} exit={{
      opacity: 0,
      scale: 0.95,
      y: 20
    }} transition={{
      duration: 0.25,
      ease: "easeInOut"
    }} className={`w-full max-w-2xl h-[80vh] rounded-lg flex flex-col shadow-2xl overflow-hidden transition-colors border ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border text-gray-900 border-gray-200'}`} onClick={e => e.stopPropagation()}>
        <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
          <div className="flex items-center gap-3">
            <ListTree className="size-5 text-primary" />
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-primary">{t("ui.world_hierarchy")}</h2>
          </div>
          <button onClick={onClose} title={t("ui.close_esc")} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className={`flex-1 overflow-y-auto p-6 custom-scrollbar transition-colors ${isDarkMode ? 'bg-[#121215]' : 'bg-gray-50'}`}>
          {projectScheduleType !== 'User initiated' && worldStructure.find(a => a.id === 'prelude') && (() => {
          const preludeAct = worldStructure.find(a => a.id === 'prelude')!;
          return <div className={`mb-4 rounded p-4 group border transition-colors ${isDarkMode ? 'bg-[#0D0D0F] border-[#1F1F1F]' : 'bg-white border-gray-100'}`}>
                <div className="flex items-center gap-3 mb-4 last:mb-0">
                  <div className="text-gray-500/30 font-bold" title={t("ui.pinned_prelude")}>
                    <Lock className="size-4" />
                  </div>
                  <div className={`text-[9px] font-bold uppercase py-0.5 px-1.5 rounded tracking-widest ${isDarkMode ? 'bg-[#1F1F1F] text-gray-400' : 'bg-gray-100 text-gray-400'}`}> {t("ui.prelude")} </div>
                  <input value={preludeAct.name} onChange={e => handleRename('act', 'prelude', e.target.value)} className={`bg-transparent border-none font-black text-sm outline-none focus:text-primary transition-colors flex-1 uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-gray-900'}`} />
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleAddScene('prelude')} className="p-1.5 hover:bg-primary/10 text-[#444] hover:text-primary rounded transition-colors" title={t("ui.add_scene")}>
                      <PlusCircle className="size-3.5" />
                    </button>
                    <button onClick={() => setEditingEntity({
                  type: 'act',
                  id: 'prelude'
                })} className="p-1.5 hover:bg-primary/10 text-[#444] hover:text-primary rounded transition-colors" title={t("ui.prelude_settings")}>
                      <Settings className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className={`ms-7 ps-4 space-y-2 border-s ${isDarkMode ? 'border-[#1F1F1F]' : 'border-gray-100'}`}>
                  <Reorder.Group axis="y" values={preludeAct.scenes} onReorder={newScenes => {
                recordChange("Reorder Scenes", `Rearranged scenes in ${preludeAct.name}`);
                setWorldStructure(prev => prev.map(a => a.id === 'prelude' ? {
                  ...a,
                  scenes: newScenes
                } : a));
              }}>
                    {preludeAct.scenes.map(scene => <Reorder.Item key={`prelude-reorder-scene-${scene.id}`} value={scene} className="flex items-center gap-3 py-1 group/scene">
                        <div className={`cursor-grab active:cursor-grabbing hover:text-primary/40 transition-colors ${isDarkMode ? 'text-[#222]' : 'text-gray-200'}`}>
                          <GripVertical className="size-3" />
                        </div>
                        <input value={scene.name} onChange={e => handleRename('scene', scene.id, e.target.value, 'prelude')} className={`bg-transparent border-none text-[12px] outline-none transition-colors flex-1 ${currentSceneId === scene.id && currentActId === 'prelude' ? 'text-primary font-bold' : isDarkMode ? 'text-[#555] focus:text-white' : 'text-gray-400 focus:text-gray-900'}`} />
                        <button onClick={() => handleDeleteScene('prelude', scene.id)} className={`opacity-0 group-hover/scene:opacity-100 p-1 hover:text-red-500 transition-all ${isDarkMode ? 'text-[#333]' : 'text-gray-300'}`} title={t("ui.delete_scene")} disabled={preludeAct.scenes.length <= 1}>
                          <Trash2 className="size-3" />
                        </button>
                      </Reorder.Item>)}
                  </Reorder.Group>
                </div>
              </div>;
        })()}
          <Reorder.Group axis="y" values={worldStructure.filter(a => a.id !== 'prelude')} onReorder={newActs => {
          recordChange("Reorder Acts", "Rearranged world structure");
          const preludeGroup = worldStructure.find(a => a.id === 'prelude');
          setWorldStructure(preludeGroup ? [preludeGroup, ...newActs] : newActs);
        }} className="space-y-4">
            {worldStructure.filter(a => a.id !== 'prelude').map(act => <Reorder.Item key={`reorder-${act.id}`} value={act} className={`rounded p-4 group border transition-colors ${isDarkMode ? 'bg-[#0D0D0F] border-[#1F1F1F]' : 'bg-white border-gray-100'}`}>
                <div className="flex items-center gap-3 mb-4 last:mb-0">
                  <div className="cursor-grab active:cursor-grabbing text-primary/20 hover:text-primary transition-colors">
                    <GripVertical className="size-4" />
                  </div>
                  <div className={`text-[9px] font-bold uppercase py-0.5 px-1.5 rounded tracking-widest ${isDarkMode ? 'bg-[#1F1F1F] text-gray-400' : 'bg-gray-100 text-gray-500'}`}> {t("ui.act")} {worldStructure.filter(a => a.id !== 'prelude').indexOf(act) + 1}
                  </div>
                  <input value={act.name} onChange={e => handleRename('act', act.id, e.target.value)} className={`bg-transparent border-none font-black text-sm outline-none focus:text-primary transition-colors flex-1 uppercase tracking-widest ${isDarkMode ? 'text-white' : 'text-gray-900'}`} />
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleAddScene(act.id)} className="p-1.5 hover:bg-primary/10 text-[#444] hover:text-primary rounded transition-colors" title={t("ui.add_scene")}>
                      <PlusCircle className="size-3.5" />
                    </button>
                    <button onClick={() => handleDeleteAct(act.id)} className="p-1.5 hover:bg-red-500/10 text-[#444] hover:text-red-500 rounded transition-colors" title={t("ui.delete_act")} disabled={worldStructure.length <= 1}>
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className={`ms-7 ps-4 space-y-2 border-s ${isDarkMode ? 'border-[#1F1F1F]' : 'border-gray-100'}`}>
                  <Reorder.Group axis="y" values={act.scenes} onReorder={newScenes => {
                recordChange("Reorder Scenes", `Rearranged scenes in ${act.name}`);
                setWorldStructure(prev => prev.map(a => a.id === act.id ? {
                  ...a,
                  scenes: newScenes
                } : a));
              }}>
                    {act.scenes.map(scene => <Reorder.Item key={`reorder-scene-${scene.id}`} value={scene} className="flex items-center gap-3 py-1 group/scene">
                         <div className={`cursor-grab active:cursor-grabbing hover:text-primary/40 transition-colors ${isDarkMode ? 'text-[#222]' : 'text-gray-200'}`}>
                          <GripVertical className="size-3" />
                        </div>
                        <input value={scene.name} onChange={e => handleRename('scene', scene.id, e.target.value, act.id)} className={`bg-transparent border-none text-[12px] outline-none transition-colors flex-1 ${currentSceneId === scene.id && currentActId === act.id ? 'text-primary font-bold' : isDarkMode ? 'text-[#555] focus:text-white' : 'text-gray-400 focus:text-gray-900'}`} />
                        <button onClick={() => handleDeleteScene(act.id, scene.id)} className={`opacity-0 group-hover/scene:opacity-100 p-1 hover:text-red-500 transition-all ${isDarkMode ? 'text-[#333]' : 'text-gray-300'}`} title={t("ui.delete_scene")} disabled={act.scenes.length <= 1}>
                          <Trash2 className="size-3" />
                        </button>
                      </Reorder.Item>)}
                  </Reorder.Group>
                </div>
              </Reorder.Item>)}
          </Reorder.Group>
        </div>

        <div className={`p-4 border-t flex justify-between items-center ${isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-100 bg-gray-50'}`}>
          <button onClick={onClose} className={`px-6 py-2 font-bold text-[10px] uppercase tracking-widest transition-colors ${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-black'}`}> {t("ui.close")} </button>
          <button onClick={handleAddAct} className="px-8 py-2 bg-primary text-black font-black text-[10px] uppercase tracking-widest hover:brightness-110 transition-all rounded shadow-md flex items-center gap-2">
            <PlusCircle className="size-4" /> {t("ui.add_new_act")} </button>
        </div>
      </motion.div>
    </motion.div>;
}
function PropertiesModal({
  entity,
  worldStructure,
  projectLanguages,
  isDarkMode,
  isPlaying,
  currentSceneId,
  onClose,
  onUpdate,
  beginChange,
  endChange,
  recordChange,
  highlightedField
}: {
  entity: {
    type: 'act' | 'scene';
    id: string;
  };
  worldStructure: Act[];
  projectLanguages: string[];
  isDarkMode: boolean;
  isPlaying: boolean;
  currentSceneId: string;
  onClose: () => void;
  onUpdate: (type: 'act' | 'scene', id: string, updates: any) => void;
  beginChange: (label: string, details?: string) => void;
  endChange: () => void;
  recordChange: (label: string, details?: string) => void;
  highlightedField?: string | null;
}) {
  const {
    t
  } = useTranslation();
  const data = entity.type === 'act' ? worldStructure.find(a => a.id === entity.id) : worldStructure.flatMap(a => a.scenes).find(s => s.id === entity.id);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  if (!data) return null;
  const isScene = entity.type === 'scene';
  const sceneData = data as Scene;
  return <motion.div initial={{
    opacity: 0
  }} animate={{
    opacity: 1
  }} exit={{
    opacity: 0
  }} transition={{
    duration: 0.25,
    ease: "easeInOut"
  }} className="fixed inset-0 z-[200] flex items-center justify-center p-8 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{
      opacity: 0,
      scale: 0.95,
      y: 20
    }} animate={{
      opacity: 1,
      scale: 1,
      y: 0
    }} exit={{
      opacity: 0,
      scale: 0.95,
      y: 20
    }} transition={{
      duration: 0.25,
      ease: "easeInOut"
    }} className={`w-full max-w-md rounded-lg overflow-hidden flex flex-col shadow-2xl transition-colors border ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border text-gray-900 border-gray-200'}`} onClick={e => e.stopPropagation()}>
        <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
          <div className="flex items-center gap-3">
            <SlidersHorizontal className="size-5 text-primary" />
            <h2 className="text-xs font-black uppercase tracking-[0.25em] text-primary">
              {entity.id === 'prelude' ? t("ui.prelude_settings") : entity.type === 'act' ? t("ui.act_settings") : t("ui.scene_settings")} </h2>
          </div>
          <button onClick={onClose} title={t("ui.close_esc")} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-6 overflow-y-auto max-h-[70vh] custom-scrollbar">
          <div>
            <label className={`block text-[9px] font-bold uppercase tracking-widest mb-2 ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}>{t("ui.label")}</label>
            <input type="text" defaultValue={data.name} onFocus={() => beginChange(`Update ${entity.type}`, `[${data.name}] Name changed`)} onBlur={() => endChange()} onChange={e => onUpdate(entity.type, entity.id, {
            name: e.target.value
          })} className={`w-full p-2 text-sm outline-none transition-colors border ${isDarkMode ? 'bg-[#262629] border-[#3A3A3F] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`} />
          </div>

          <div className={`p-2.5 rounded border transition-all duration-500 ${highlightedField === 'display' ? 'border-yellow-500 bg-yellow-500/5 ring-4 ring-yellow-500/20 scale-[1.01]' : 'border-transparent'}`}>
            {projectLanguages.length > 0 ? <div className="space-y-4">
                <label className={`block text-[9px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}>{t("ui.display_media")}</label>
                {projectLanguages.map((lang, idx) => {
              const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === lang);
              const flag = langInfo?.flag || '🌐';
              const fullName = langInfo?.name || lang;
              return <div key={lang} className="flex items-end gap-2 group/lang">
                      <div className="shrink-0 w-10 h-[34px] flex items-center justify-center cursor-help" title={`${fullName} (${lang})`}>
                         <span className="text-3xl grayscale-[0.2] hover:grayscale-0 transition-all leading-none">{flag}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <SmartFilePicker label="" value={data.displayImages?.[lang] || (idx === 0 ? data.displayImage : undefined)} category="backgrounds" isDarkMode={isDarkMode} fileInputRef={imageInputRef} accept="image/*,video/*" onSelect={val => {
                    recordChange(`Update ${entity.type}`, `[${data.name}] Media (${lang}) set to ${val}`);
                    const newImages = {
                      ...(data.displayImages || {}),
                      [lang]: val
                    };
                    const updates: any = {
                      displayImages: newImages
                    };
                    if (idx === 0) updates.displayImage = val;
                    onUpdate(entity.type, entity.id, updates);
                  }} onClear={() => {
                    recordChange(`Update ${entity.type}`, `[${data.name}] Media (${lang}) cleared`);
                    const newImages = {
                      ...(data.displayImages || {})
                    };
                    delete newImages[lang];
                    const updates: any = {
                      displayImages: newImages
                    };
                    if (idx === 0) updates.displayImage = undefined;
                    onUpdate(entity.type, entity.id, updates);
                  }} />
                      </div>
                    </div>;
            })}
              </div> : <div>
                <SmartFilePicker label={t("ui.display_media")} value={data.displayImage} category="backgrounds" isDarkMode={isDarkMode} fileInputRef={imageInputRef} accept="image/*,video/*" onSelect={val => {
              recordChange(`Update ${entity.type}`, `[${data.name}] Media set to ${val}`);
              onUpdate(entity.type, entity.id, {
                displayImage: val
              });
            }} onClear={() => {
              recordChange(`Update ${entity.type}`, `[${data.name}] Media cleared`);
              onUpdate(entity.type, entity.id, {
                displayImage: undefined
              });
            }} />
              </div>}
          </div>

          {isScene && <>
              <div className={`h-[1px] ${isDarkMode ? 'bg-[#1F1F1F]' : 'bg-gray-100'}`} />
              
              <div className={`p-2.5 rounded border transition-all duration-500 ${highlightedField === 'audio' ? 'border-yellow-500 bg-yellow-500/5 ring-4 ring-yellow-500/20 scale-[1.01]' : 'border-transparent'}`}>
                {projectLanguages.length > 0 ? projectLanguages.map((lang, idx) => {
              const defaultLang = projectLanguages[0];
              const defaultLoop = sceneData.backgroundLoops?.[defaultLang] || sceneData.backgroundLoop;
              const defaultLoopName = defaultLoop ? defaultLoop.split('/').pop() : defaultLoop;
              const defaultSample = MUSIC_SAMPLE_FILES.find(f => f.name === defaultLoopName);
              const defaultLength = defaultSample ? defaultSample.length : sceneData.backgroundLoopLengths?.[defaultLang] || 0;
              const currentLoop = sceneData.backgroundLoops?.[lang];
              const currentLoopName = currentLoop ? currentLoop.split('/').pop() : currentLoop;
              const currentSample = MUSIC_SAMPLE_FILES.find(f => f.name === currentLoopName);
              const currentLength = currentSample ? currentSample.length : sceneData.backgroundLoopLengths?.[lang] || 0;
              const hasLengthMismatch = idx !== 0 && currentLength > 0 && defaultLength > 0 && Math.abs(currentLength - defaultLength) > 0.1;
              const langInfo = SUPPORTED_LANGUAGES.find(l => l.code === lang);
              const flag = langInfo?.flag || '🌐';
              const fullName = langInfo?.name || lang;
              return <div key={lang} className="flex items-end gap-2 mt-4 first:mt-0 group/lang">
                        <div className="shrink-0 w-10 h-[34px] flex items-center justify-center cursor-help" title={`${fullName} (${lang})`}>
                           <span className="text-3xl grayscale-[0.2] hover:grayscale-0 transition-all leading-none">{flag}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <SmartFilePicker label={t("ui.background_loop")} value={sceneData.backgroundLoops?.[lang] || (idx === 0 ? sceneData.backgroundLoop || 'None' : 'None')} category="music" isDarkMode={isDarkMode} fileInputRef={audioInputRef} accept=".wav,.mp3,.mid" hasError={hasLengthMismatch} errorMessage={t("issue.loop_length_mismatch", { lang: fullName, current: currentLength, default: defaultLength })} onSelect={val => {
                    recordChange(`Update scene`, `[${sceneData.name}] Loop (${lang}) set to ${val}`);
                    const valName = val ? val.split('/').pop() : val;
                    const sample = MUSIC_SAMPLE_FILES.find(f => f.name === valName);
                    const newLoops = {
                      ...(sceneData.backgroundLoops || {}),
                      [lang]: val
                    };
                    const newLengths = {
                      ...(sceneData.backgroundLoopLengths || {}),
                      [lang]: sample ? sample.length : 15
                    };
                    const updates: any = {
                      backgroundLoops: newLoops,
                      backgroundLoopLengths: newLengths
                    };
                    if (idx === 0) updates.backgroundLoop = val;
                    onUpdate(entity.type, entity.id, updates);
                  }} onClear={() => {
                    recordChange(`Update scene`, `[${sceneData.name}] Loop (${lang}) cleared`);
                    const newLoops = {
                      ...(sceneData.backgroundLoops || {})
                    };
                    delete newLoops[lang];
                    const newLengths = {
                      ...(sceneData.backgroundLoopLengths || {})
                    };
                    delete newLengths[lang];
                    const updates: any = {
                      backgroundLoops: newLoops,
                      backgroundLoopLengths: newLengths
                    };
                    if (idx === 0) updates.backgroundLoop = 'None';
                    onUpdate(entity.type, entity.id, updates);
                  }} />
                        </div>
                      </div>;
            }) : <div className="mt-0">
                    <SmartFilePicker label={t("ui.background_loop")} value={sceneData.backgroundLoop} category="music" isDarkMode={isDarkMode} fileInputRef={audioInputRef} accept=".wav,.mp3,.mid" onSelect={val => {
                recordChange(`Update scene`, `[${data.name}] Loop set to ${val}`);
                onUpdate(entity.type, entity.id, {
                  backgroundLoop: val
                });
              }} onClear={() => {
                recordChange(`Update scene`, `[${data.name}] Loop cleared`);
                onUpdate(entity.type, entity.id, {
                  backgroundLoop: undefined
                });
              }} />
                  </div>}
              </div>

              {sceneData.backgroundLoop && <div className="space-y-4 animate-in fade-in slide-in-from-top-2">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <label className={`text-[9px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}>{t("ui.base_volume")}</label>
                      <span className={`text-[10px] font-mono font-bold ${isDarkMode ? 'text-primary' : 'text-primary'}`}>{sceneData.baseVolume ?? 100}%</span>
                    </div>
                    <input type="range" min="0" max="100" step="1" value={sceneData.baseVolume ?? 100} onFocus={() => beginChange(`Update scene`, `[${data.name}] Base volume changed`)} onBlur={() => endChange()} onChange={e => {
                const val = parseInt(e.target.value);
                onUpdate(entity.type, entity.id, {
                  baseVolume: val
                });
                // Real-time preview if loop is playing
                if (isPlaying && currentSceneId === entity.id) {
                  toneManager.rampPlayerVolume(entity.id, val, 0.1);
                }
              }} className={`w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-primary ${isDarkMode ? 'bg-white/10' : 'bg-primary/20'}`} />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <div>
                        <label className={`block text-[9px] font-bold uppercase tracking-widest mb-2 ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}>{t("ui.start")}</label>
                        <select value={sceneData.fadeInEnabled ? 'fade' : 'none'} onChange={e => {
                    recordChange(`Update scene`, `[${data.name}] Fade in enabled: ${e.target.value === 'fade'}`);
                    onUpdate(entity.type, entity.id, {
                      fadeInEnabled: e.target.value === 'fade'
                    });
                  }} className={`w-full p-1.5 text-[11px] outline-none rounded-sm cursor-pointer border ${isDarkMode ? 'bg-[#262629] border-[#3A3A3F] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-primary'}`}>
                          <option value="none">{t("ui.no_fade")}</option>
                          <option value="fade">{t("ui.fade_in")}</option>
                        </select>
                      </div>
                      {sceneData.fadeInEnabled && <div className="animate-in fade-in slide-in-from-start-2">
                          <label className={`block text-[9px] font-bold uppercase tracking-widest mb-1.5 ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}>{t("ui.length_ms")}</label>
                          <div className="flex items-center gap-2">
                            <Clock className={`size-3 ${isDarkMode ? 'text-[#444]' : 'text-gray-300'}`} />
                            <input type="number" min="0" step="1" defaultValue={sceneData.fadeIn || 0} onFocus={() => beginChange(`Update scene`, `[${data.name}] Fade in length changed`)} onBlur={() => endChange()} onChange={e => onUpdate(entity.type, entity.id, {
                      fadeIn: parseInt(e.target.value) || 0
                    })} className={`p-1.5 text-[11px] w-full outline-none rounded border ${isDarkMode ? 'bg-[#262629] border-[#3A3A3F] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`} />
                          </div>
                        </div>}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className={`block text-[9px] font-bold uppercase tracking-widest mb-2 ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}>{t("ui.end")}</label>
                        <select value={sceneData.fadeOutEnabled ? 'fade' : 'none'} onChange={e => {
                    recordChange(`Update scene`, `[${data.name}] Fade out enabled: ${e.target.value === 'fade'}`);
                    onUpdate(entity.type, entity.id, {
                      fadeOutEnabled: e.target.value === 'fade'
                    });
                  }} className={`w-full p-1.5 text-[11px] outline-none rounded-sm cursor-pointer border ${isDarkMode ? 'bg-[#262629] border-[#3A3A3F] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-primary'}`}>
                          <option value="none">{t("ui.no_fade")}</option>
                          <option value="fade">{t("ui.fade_out")}</option>
                        </select>
                      </div>
                      {sceneData.fadeOutEnabled && <div className="animate-in fade-in slide-in-from-end-2">
                          <label className={`block text-[9px] font-bold uppercase tracking-widest mb-1.5 ${isDarkMode ? 'text-[#444]' : 'text-gray-400'}`}>{t("ui.length_ms")}</label>
                          <div className="flex items-center gap-2">
                            <Clock className={`size-3 ${isDarkMode ? 'text-[#444]' : 'text-gray-300'}`} />
                            <input type="number" min="0" step="1" defaultValue={sceneData.fadeOut || 0} onFocus={() => beginChange(`Update scene`, `[${data.name}] Fade out length changed`)} onBlur={() => endChange()} onChange={e => onUpdate(entity.type, entity.id, {
                      fadeOut: parseInt(e.target.value) || 0
                    })} className={`p-1.5 text-[11px] w-full outline-none rounded border ${isDarkMode ? 'bg-[#262629] border-[#3A3A3F] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-900 focus:border-primary'}`} />
                          </div>
                        </div>}
                    </div>
                  </div>
                </div>}
            </>}
        </div>
      </motion.div>
    </motion.div>;
}
interface NodeCardProps {
  node: Node;
  isSelected: boolean;
  validation: 'valid' | 'warning' | 'error';
  onClick: (e: React.MouseEvent) => void;
  onMouseDown: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
  isDarkMode: boolean;
  isDraggingVisual?: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}
function NodeCard({
  node,
  isSelected,
  validation,
  onClick,
  onMouseDown,
  onContextMenu,
  isDarkMode,
  isDraggingVisual,
  onMouseEnter,
  onMouseLeave
}: NodeCardProps) {
  const {
    t
  } = useTranslation();
  const isExecuting = node.status === NodeStatus.EXECUTING;
  let borderColor = isDarkMode ? "border-[#4CAF50]/40" : "border-[#4CAF50]/60";
  let selectedBorder = "border-[#4CAF50]";
  if (validation === 'error') {
    borderColor = isDarkMode ? "border-[#FF5252]/40" : "border-[#FF5252]/60";
    selectedBorder = "border-[#FF5252]";
  } else if (validation === 'warning') {
    borderColor = isDarkMode ? "border-[#FFB300]/40" : "border-[#FFB300]/60";
    selectedBorder = "border-[#FFB300]";
  }
  return <div onMouseDown={onMouseDown} onClick={onClick} onContextMenu={onContextMenu} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} className={`
        node-card w-[220px] h-[90px] p-3 rounded-sm border cursor-grab active:cursor-grabbing relative select-none
        ${isDarkMode ? 'bg-[#151517]' : 'bg-white'} group flex flex-col gap-2 z-10 overflow-hidden
        ${isSelected ? `${selectedBorder} ring-2 ring-primary/30 scale-[1.05]` : `${borderColor} ${isDarkMode ? 'hover:border-[#333]' : 'hover:border-gray-400'}`}
        ${isExecuting ? 'border-primary animate-active-node' : ''}
        ${isDraggingVisual ? 'opacity-80 rotate-2 cursor-grabbing shadow-2xl scale-110' : 'transition-all duration-300'}
      `} style={{
    boxShadow: isDraggingVisual ? '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1), 0 0 25px rgba(0, 229, 255, 0.4)' : isSelected ? isDarkMode ? '0 0 15px rgba(0, 229, 255, 0.4), 0 0 5px rgba(0, 229, 255, 0.2)' : '0 15px 15px -5px rgba(0, 0, 0, 0.2), 0 5px 5px -5px rgba(0, 0, 0, 0.2)' : !isDarkMode ? '0 3px 2px 0 rgba(0, 0, 0, 0.05)' : undefined,
    transform: isSelected && !isDraggingVisual ? 'translateY(-6px) scale(1.05)' : undefined
  }}>
      <div className="flex justify-between items-start">
        <span className={`font-mono text-[8px] font-bold transition-colors ${isDarkMode ? 'text-[#888] group-hover:text-primary' : 'text-gray-300 group-hover:text-primary'}`}>
          {node.code}
        </span>
        <span className={`font-mono text-[8px] font-bold transition-colors ${isDarkMode ? 'text-[#888]' : 'text-gray-300'}`}>
          {node.duration.toFixed(1)}s
        </span>
      </div>
      <div>
        <h3 className={`font-bold text-[11px] transition-colors truncate ${isDarkMode ? 'text-[#CCC] group-hover:text-white' : 'text-gray-700 group-hover:text-gray-900'}`}>
          {node.title}
        </h3>
        <p className={`text-[9px] line-clamp-2 leading-relaxed mt-1 h-[26px] ${isDarkMode ? 'text-[#AAA]' : 'text-gray-400'}`}>
          {node.description}
        </p>
      </div>
      <div className={`flex items-center justify-between pt-2 border-t mt-auto ${isDarkMode ? 'border-[#1F1F1F]/50' : 'border-gray-100'}`}>
        <div className="text-[8px] text-primary/60 font-mono tracking-tighter uppercase whitespace-nowrap">{t("ui.dur")} {node.duration.toFixed(1)}s</div>
        <div className={`text-[8px] font-mono tracking-tighter uppercase whitespace-nowrap ${isDarkMode ? 'text-[#555]' : 'text-gray-300'}`}>{t("ui.t")} {node.timecode}s</div>
      </div>
    </div>;
}
function VariablesModal({
  nodes,
  worldStructure,
  onClose,
  onNodeClick,
  isDarkMode
}: {
  nodes: Node[];
  worldStructure: Act[];
  onClose: () => void;
  onNodeClick: (nodeId: string) => void;
  isDarkMode: boolean;
}) {
  const {
    t
  } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');

  // Pre-calculate variables
  const variablesMap = new Map<string, {
    name: string;
    assignments: {
      value: string;
      nodeId: string;
    }[];
    references: {
      value: string;
      nodeId: string;
    }[];
  }>();
  const getVar = (name: string) => {
    if (!variablesMap.has(name)) {
      variablesMap.set(name, {
        name,
        assignments: [],
        references: []
      });
    }
    return variablesMap.get(name)!;
  };
  nodes.forEach(node => {
    if (node.routingType === 'Buttons' && node.routingConfig.buttons) {
      node.routingConfig.buttons.forEach(btn => {
        if (btn.variableName && btn.variableValue) {
          getVar(btn.variableName).assignments.push({
            value: btn.variableValue,
            nodeId: node.id
          });
        }
      });
    }
    if (node.routingType === 'Variable' && node.routingConfig.variableName) {
      const varName = node.routingConfig.variableName;
      if (node.routingConfig.variableMappings) {
        node.routingConfig.variableMappings.forEach(mapping => {
          if (mapping.value) {
            getVar(varName).references.push({
              value: mapping.value,
              nodeId: node.id
            });
          }
        });
      }
    }
  });
  const getNodeContext = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return null;
    let actName = '';
    let sceneName = '';
    for (const act of worldStructure) {
      const scene = act.scenes.find(s => s.id === node.sceneId);
      if (scene) {
        actName = act.name;
        sceneName = scene.name;
        break;
      }
    }
    return {
      actName,
      sceneName,
      nodeName: node.title,
      code: node.code
    };
  };
  const NodeLink = ({
    nodeId
  }: {
    nodeId: string;
  }) => {
    const ctx = getNodeContext(nodeId);
    if (!ctx) return <span className="text-red-500">?</span>;
    return <button onClick={() => {
      onNodeClick(nodeId);
      onClose();
    }} className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors group/node relative ${isDarkMode ? 'bg-primary/10 text-primary hover:bg-primary hover:text-black' : 'bg-[#18A6D4]/10 text-[#18A6D4] hover:bg-[#18A6D4] hover:text-white'}`}>
        {ctx.code}
        <div className={`absolute bottom-full start-1/2 -translate-x-1/2 mb-1 px-2 py-1 rounded text-[10px] whitespace-nowrap opacity-0 group-hover/node:opacity-100 pointer-events-none transition-opacity z-50 ${isDarkMode ? 'bg-[#333] text-white' : 'bg-gray-800 text-white'}`}>
          {ctx.actName} &gt; {ctx.sceneName} &gt; {ctx.nodeName}
        </div>
      </button>;
  };
  const tableData = Array.from(variablesMap.values()).map(v => {
    const allValues = new Set<string>();
    v.assignments.forEach(a => allValues.add(a.value));
    v.references.forEach(r => allValues.add(r.value));
    const rows = Array.from(allValues).map(value => {
      const assignedNodes = Array.from(new Set(v.assignments.filter(a => a.value === value).map(a => a.nodeId)));
      const referencedNodes = Array.from(new Set(v.references.filter(r => r.value === value).map(r => r.nodeId)));
      return {
        value,
        assignedNodes,
        referencedNodes
      };
    });
    return {
      name: v.name,
      rows: rows.sort((a, b) => a.value.localeCompare(b.value))
    };
  });
  const filteredData = tableData.filter(v => {
    const search = searchTerm.toLowerCase();
    if (!search) return true;
    if (v.name.toLowerCase().includes(search)) return true;

    // Check values and node codes
    const matchesValue = v.rows.some(row => row.value.toLowerCase().includes(search) || row.assignedNodes.some(id => {
      const ctx = getNodeContext(id);
      return ctx && (ctx.code.toLowerCase().includes(search) || ctx.nodeName.toLowerCase().includes(search));
    }) || row.referencedNodes.some(id => {
      const ctx = getNodeContext(id);
      return ctx && (ctx.code.toLowerCase().includes(search) || ctx.nodeName.toLowerCase().includes(search));
    }));
    return matchesValue;
  });
  return <motion.div initial={{
    opacity: 0
  }} animate={{
    opacity: 1
  }} exit={{
    opacity: 0
  }} transition={{
    duration: 0.25,
    ease: "easeInOut"
  }} className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{
      opacity: 0,
      scale: 0.95,
      y: 20
    }} animate={{
      opacity: 1,
      scale: 1,
      y: 0
    }} exit={{
      opacity: 0,
      scale: 0.95,
      y: 20
    }} transition={{
      duration: 0.25,
      ease: "easeInOut"
    }} className={`w-full max-w-4xl flex flex-col rounded-lg shadow-xl max-h-[85vh] overflow-hidden border ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border border-gray-200'}`} onClick={e => e.stopPropagation()}>
        <div className={`p-4 border-b flex items-center justify-between ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <Variable className="size-5 text-primary" />
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-primary">{t("ui.variables")}</h2>
            </div>
            <div className={`flex items-center ps-4 border-s ${isDarkMode ? 'border-white/10' : 'border-gray-200'}`}>
              <Search className={`size-3.5 me-2 hidden sm:block ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
              <input type="text" placeholder={t("ui.search_variables_or_")} className={`bg-transparent outline-none text-xs w-64 ${isDarkMode ? 'text-white placeholder:text-gray-500' : 'text-black placeholder:text-gray-400'}`} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>
          </div>
          <button onClick={onClose} title={t("ui.close_esc")} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-auto p-0 relative custom-scrollbar">
          <table className="w-full text-start border-collapse min-w-[600px]">
            <thead className={`sticky top-0 text-[10px] uppercase tracking-wider font-bold ${isDarkMode ? 'bg-[#18181A] text-gray-500 border-[#2A2A2F]' : 'bg-gray-50 text-gray-400 border-gray-200'} border-b z-10`}>
              <tr>
                <th className="py-3 px-4 w-1/4 bg-inherit">{t("ui.variable_name")}</th>
                <th className={`py-3 px-4 w-1/4 border-s bg-inherit ${isDarkMode ? 'border-[#2A2A2F]' : 'border-gray-200'}`}>{t("ui.values")}</th>
                <th className={`py-3 px-4 w-1/4 border-s bg-inherit ${isDarkMode ? 'border-[#2A2A2F]' : 'border-gray-200'}`}>{t("ui.assigned")}</th>
                <th className={`py-3 px-4 w-1/4 border-s bg-inherit ${isDarkMode ? 'border-[#2A2A2F]' : 'border-gray-200'}`}>{t("ui.referenced")}</th>
              </tr>
            </thead>
            <tbody className={`text-[12px] divide-y ${isDarkMode ? 'divide-[#2A2A2F]/50' : 'divide-gray-100'}`}>
              {filteredData.length === 0 ? <tr>
                  <td colSpan={4} className={`py-8 text-center text-xs ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`}> {t("ui.no_variables_match_y")} </td>
                </tr> : filteredData.map((v, i) => <tr key={v.name} className={`${isDarkMode ? 'hover:bg-[#111]' : 'hover:bg-gray-50'}`}>
                    <td className={`py-4 px-4 font-mono font-bold align-top break-all ${isDarkMode ? 'text-[#DDD]' : 'text-gray-800'}`}>
                      {v.name}
                    </td>
                    <td colSpan={3} className="p-0">
                      <table className="w-full text-start border-collapse h-full">
                        <tbody className={`divide-y ${isDarkMode ? 'divide-[#2A2A2F]/50' : 'divide-gray-100'}`}>
                          {v.rows.length === 0 ? <tr>
                              <td colSpan={3} className={`py-4 px-4 text-[10px] italic ${isDarkMode ? 'text-gray-600' : 'text-gray-400'} border-s ${isDarkMode ? 'border-[#2A2A2F]/50' : 'border-gray-100'}`}> {t("ui.no_values")} </td>
                            </tr> : v.rows.map(row => <tr key={row.value} className="bg-transparent hover:bg-black/5">
                                <td className={`w-1/3 py-4 px-4 align-top font-mono text-[11px] font-bold border-s break-all ${isDarkMode ? 'text-cyan-400 border-[#2A2A2F]/50' : 'text-[#18A6D4] border-gray-100'}`}>
                                  "{row.value}"
                                </td>
                                <td className={`w-1/3 py-4 px-4 align-top border-s ${isDarkMode ? 'border-[#2A2A2F]/50' : 'border-gray-100'}`}>
                                  <div className="flex flex-wrap gap-1">
                                    {row.assignedNodes.length === 0 ? <span className={`text-[10px] italic ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`}>-</span> : row.assignedNodes.map(nodeId => <span key={nodeId}><NodeLink nodeId={nodeId} /></span>)}
                                  </div>
                                </td>
                                <td className={`w-1/3 py-4 px-4 align-top border-s ${isDarkMode ? 'border-[#2A2A2F]/50' : 'border-gray-100'}`}>
                                  <div className="flex flex-wrap gap-1">
                                    {row.referencedNodes.length === 0 ? <span className={`text-[10px] italic ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`}>-</span> : row.referencedNodes.map(nodeId => <span key={nodeId}><NodeLink nodeId={nodeId} /></span>)}
                                  </div>
                                </td>
                              </tr>)}
                        </tbody>
                      </table>
                    </td>
                  </tr>)}
            </tbody>
          </table>
        </div>
      </motion.div>
    </motion.div>;
}
function TargetRoutingModal({
  projectGeofences,
  setProjectGeofences,
  projectBarcodes,
  setProjectBarcodes,
  projectIBeacons,
  setProjectIBeacons,
  projectIBeaconUUID,
  setProjectIBeaconUUID,
  projectPhotoConfig,
  setProjectPhotoConfig,
  isDarkMode,
  onClose,
  highlightedField
}: {
  projectGeofences: Geofence[];
  setProjectGeofences: React.Dispatch<React.SetStateAction<Geofence[]>>;
  projectBarcodes: Barcode[];
  setProjectBarcodes: React.Dispatch<React.SetStateAction<Barcode[]>>;
  projectIBeacons: IBeacon[];
  setProjectIBeacons: React.Dispatch<React.SetStateAction<IBeacon[]>>;
  projectIBeaconUUID: string;
  setProjectIBeaconUUID: React.Dispatch<React.SetStateAction<string>>;
  projectPhotoConfig: {
    capturePrioritization: 'Speed' | 'Balanced' | 'Quality';
    jpegQuality: number;
    resolutionWidth: number;
    resolutionHeight: number;
  };
  setProjectPhotoConfig: React.Dispatch<React.SetStateAction<{
    capturePrioritization: 'Speed' | 'Balanced' | 'Quality';
    jpegQuality: number;
    resolutionWidth: number;
    resolutionHeight: number;
  }>>;
  isDarkMode: boolean;
  onClose: () => void;
  highlightedField?: string | null;
}) {
  const {
    t
  } = useTranslation();
  return <motion.div initial={{
    opacity: 0
  }} animate={{
    opacity: 1
  }} exit={{
    opacity: 0
  }} transition={{
    duration: 0.25,
    ease: "easeInOut"
  }} className={`fixed inset-0 z-[300] flex items-center justify-center p-8 bg-black/50 backdrop-blur-sm`} onClick={onClose}>
      <motion.div initial={{
      opacity: 0,
      scale: 0.95,
      y: 20
    }} animate={{
      opacity: 1,
      scale: 1,
      y: 0
    }} exit={{
      opacity: 0,
      scale: 0.95,
      y: 20
    }} transition={{
      duration: 0.25,
      ease: "easeInOut"
    }} className={`w-full max-w-7xl max-h-full flex flex-col rounded-lg shadow-2xl overflow-hidden ${isDarkMode ? 'bg-[#18181B] border border-[#2A2A2F]' : 'bg-white border text-gray-900 border-gray-200'}`} onClick={e => e.stopPropagation()}>
        <div className={`flex items-center justify-between p-4 border-b ${isDarkMode ? 'border-white/10' : 'border-gray-100'}`}>
          <div className="flex items-center gap-3">
            <Target className="size-5 text-primary" />
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-primary">{t("ui.target_routing_setup")}</h2>
          </div>
          <button onClick={onClose} title={t("ui.close_esc")} className={`p-2 rounded-full transition-colors ${isDarkMode ? 'hover:bg-white/10 text-gray-400' : 'hover:bg-gray-100 text-gray-600'}`}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-1 overflow-y-auto custom-scrollbar min-h-[600px] h-[75vh]">
          {/* Left Column: Geofences and iBeacons */}
          <div className={`w-1/2 p-8 ${isDarkMode ? 'border-e border-white/10' : 'border-e border-gray-100'}`}>
            <h3 className={`text-[12px] font-bold uppercase tracking-widest mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{t("ui.location_targets")}</h3>
            
            {/* Geofencing */}
            <div className={`mb-10 p-6 rounded-lg border transition-all duration-500 ${highlightedField === 'targetRouting' ? 'border-yellow-500 bg-yellow-500/5 ring-4 ring-yellow-500/20 scale-[1.01]' : isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-200 bg-gray-50'}`}>
              <div className="flex items-center justify-between mx-1 mb-5">
                <h4 className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{t("ui.geofences")}</h4>
                <a href="https://geojson.io/" target="_blank" rel="noopener noreferrer" className="text-[10px] font-bold uppercase tracking-widest text-[#18A6D4] hover:text-[#00C6D6] transition-colors flex items-center gap-1"> {t("ui.draw_geofence")} <ArrowRight className="size-3" />
                </a>
              </div>
              
              <div className="space-y-4">
                {projectGeofences.map((gf, i) => <div key={gf.id} className={`p-4 rounded border transition-colors ${isDarkMode ? 'border-white/10 bg-[#1A1A1E]' : 'border-gray-200 bg-white'}`}>
                    <div className="flex items-center gap-2 mb-3">
                      <input type="text" value={gf.name} onChange={e => {
                    const newGfs = [...projectGeofences];
                    newGfs[i].name = e.target.value;
                    setProjectGeofences(newGfs);
                  }} placeholder={t("ui.geofence_name")} className={`flex-1 text-[12px] font-bold p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-white focus:border-[#444]' : 'bg-gray-50 border-gray-200 focus:border-gray-300'}`} />
                      <button onClick={() => {
                    const newGfs = projectGeofences.filter((_, idx) => idx !== i);
                    setProjectGeofences(newGfs);
                  }} className={`p-2.5 rounded text-red-500 hover:bg-red-500/10 transition-colors bg-transparent border-none`} title={t("ui.delete_geofence")}>
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                    <div>
                      <label className={`text-[9px] uppercase tracking-widest font-bold mb-2 ms-1 block ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{t("ui.geojson_payload")}</label>
                      <textarea value={gf.json} onChange={e => {
                    const newGfs = [...projectGeofences];
                    newGfs[i].json = e.target.value;
                    setProjectGeofences(newGfs);
                  }} placeholder={t("ui.paste_full_geojson_s")} rows={6} className={`w-full text-[11px] font-mono p-3 rounded outline-none resize-y border custom-scrollbar leading-relaxed ${isDarkMode ? 'bg-[#0A0A0C] border-[#2A2A2F] text-gray-300 focus:border-[#444]' : 'bg-gray-100 border-gray-200 text-gray-700'}`} />
                    </div>
                  </div>)}
                <div className="pt-2">
                  <button onClick={() => setProjectGeofences([...projectGeofences, {
                  id: 'gf-' + Date.now().toString(36),
                  name: '',
                  json: ''
                }])} className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-primary hover:text-white transition-colors">
                    <PlusCircle className="size-4" /> {t("ui.add_geofence")} </button>
                </div>
              </div>
            </div>

            {/* iBeacons */}
            <div className={`p-6 rounded-lg border ${isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-200 bg-gray-50'}`}>
              <h4 className={`text-[11px] font-bold uppercase mx-1 mb-5 tracking-widest ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{t("ui.ibeacons")}</h4>
              
              <div className="mb-6 bg-black/20 p-4 rounded border border-white/5">
                <label className={`text-[10px] uppercase font-bold tracking-widest mb-2 block ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t("ui.global_proximity_uui")}</label>
                <input type="text" value={projectIBeaconUUID} onChange={e => setProjectIBeaconUUID(e.target.value)} placeholder={t("ui.eg_e2c56db5defc48d2b")} className={`w-full text-[12px] font-mono font-bold p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-secondary focus:border-secondary/50' : 'bg-white border-gray-200 focus:border-secondary/50'}`} />
              </div>

              <div className="space-y-2 mb-4">
                {projectIBeacons.map((beacon, i) => <div key={beacon.id} className="flex gap-2 items-center">
                    <input type="text" value={beacon.name} onChange={e => {
                  const newBcns = [...projectIBeacons];
                  newBcns[i].name = e.target.value;
                  setProjectIBeacons(newBcns);
                }} placeholder={t("ui.locationbeacon_name")} className={`flex-1 text-[11px] font-bold p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-white focus:border-[#555]' : 'bg-white border-gray-200 focus:border-gray-400'}`} />
                    <input type="number" value={beacon.major || ''} onChange={e => {
                  const newBcns = [...projectIBeacons];
                  newBcns[i].major = parseInt(e.target.value) || 0;
                  setProjectIBeacons(newBcns);
                }} placeholder={t("ui.major")} className={`w-20 text-[11px] font-mono p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-[#AAA] focus:border-[#555]' : 'bg-white border-gray-200 focus:border-gray-400'}`} title={t("ui.major_integer")} />
                    <input type="number" value={beacon.minor || ''} onChange={e => {
                  const newBcns = [...projectIBeacons];
                  newBcns[i].minor = parseInt(e.target.value) || 0;
                  setProjectIBeacons(newBcns);
                }} placeholder={t("ui.minor")} className={`w-20 text-[11px] font-mono p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-[#AAA] focus:border-[#555]' : 'bg-white border-gray-200 focus:border-gray-400'}`} title={t("ui.minor_integer")} />
                    <button onClick={() => {
                  const newBcns = projectIBeacons.filter((_, idx) => idx !== i);
                  setProjectIBeacons(newBcns);
                }} className={`p-2 rounded text-red-500 hover:bg-red-500/10 transition-colors bg-transparent border-none`}>
                      <Trash2 className="size-4" />
                    </button>
                  </div>)}
              </div>
              <button onClick={() => setProjectIBeacons([...projectIBeacons, {
              id: 'ibcn-' + Date.now().toString(36),
              name: '',
              major: 0,
              minor: 0
            }])} className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-primary hover:text-white transition-colors">
                <PlusCircle className="size-4" /> {t("ui.add_ibeacon")} </button>
            </div>
          </div>
 
          {/* Right Column: Barcodes */}
          <div className="w-1/2 p-8">
            <h3 className={`text-[12px] font-bold uppercase tracking-widest mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{t("ui.camera_targets")}</h3>
            <div className={`p-6 rounded-lg border ${isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-200 bg-gray-50'}`}>
              <h4 className={`text-[11px] font-bold uppercase mx-1 mb-5 tracking-widest ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{t("ui.barcodes")}</h4>
              
              <div className="space-y-4 mb-4">
                {projectBarcodes.map((barcode, i) => <div key={barcode.id} className={`p-4 rounded border ${isDarkMode ? 'border-[#333] bg-black/20' : 'border-gray-200 bg-white'} relative group`}>
                     <div className="flex justify-between items-center mb-3">
                       <input type="text" value={barcode.name} onChange={e => {
                    const newBc = [...projectBarcodes];
                    newBc[i].name = e.target.value;
                    setProjectBarcodes(newBc);
                  }} placeholder={t("ui.friendly_name_eg_sec")} className={`flex-1 text-[11px] font-bold p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-white focus:border-[#555]' : 'bg-gray-50 border-gray-200 focus:border-gray-400'}`} />
                       <button onClick={() => {
                    const newBc = projectBarcodes.filter((_, idx) => idx !== i);
                    setProjectBarcodes(newBc);
                  }} className={`ms-2 p-2.5 rounded text-red-500 hover:bg-red-500/10 transition-colors bg-transparent border-none`} title={t("ui.delete_barcode")}>
                         <Trash2 className="size-4" />
                       </button>
                     </div>
                     <div className="flex gap-2">
                       <select value={barcode.type} onChange={e => {
                    const newBc = [...projectBarcodes];
                    newBc[i].type = e.target.value as any;
                    setProjectBarcodes(newBc);
                  }} className={`w-32 text-[11px] font-bold p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-gray-300 focus:border-[#555]' : 'bg-gray-50 border-gray-200 focus:border-gray-400'}`}>
                         <option value="Code 128">{t("ui.code_128")}</option>
                         <option value="Data Matrix">{t("ui.data_matrix")}</option>
                         <option value="QR Code">{t("ui.qr_code")}</option>
                       </select>
                       <input type="text" value={barcode.value} onChange={e => {
                    const newBc = [...projectBarcodes];
                    newBc[i].value = e.target.value;
                    setProjectBarcodes(newBc);
                  }} placeholder={t("ui.barcode_payload__str")} className={`flex-1 text-[11px] font-mono p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-[#AAA] focus:border-[#555]' : 'bg-gray-50 border-gray-200 focus:border-gray-400'}`} />
                     </div>
                  </div>)}
                <div className="pt-2">
                  <button onClick={() => setProjectBarcodes([...projectBarcodes, {
                  id: 'bc-' + Date.now().toString(36),
                  name: '',
                  type: 'QR Code',
                  value: ''
                }])} className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-primary hover:text-white transition-colors">
                    <PlusCircle className="size-4" /> {t("ui.add_barcode")} </button>
                </div>
              </div>
            </div>

            {/* Photos Configuration */}
            <div className={`mt-6 p-6 rounded-lg border ${isDarkMode ? 'border-white/10 bg-[#121215]/50' : 'border-gray-200 bg-gray-50'}`}>
              <h4 className={`text-[11px] font-bold uppercase mx-1 mb-5 tracking-widest ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>{t("ui.photos")}</h4>
              <div className="space-y-4">
                <div>
                  <label className={`text-[10px] uppercase font-bold tracking-widest mb-2 block ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t("ui.capture_prioritizati")}</label>
                  <select value={projectPhotoConfig.capturePrioritization} onChange={e => setProjectPhotoConfig({
                  ...projectPhotoConfig,
                  capturePrioritization: e.target.value as any
                })} className={`w-full text-[11px] font-bold p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-gray-300 focus:border-[#555]' : 'bg-gray-50 border-gray-200 focus:border-gray-400'}`}>
                    <option value="Speed">{t("ui.speed")}</option>
                    <option value="Balanced">{t("ui.balanced")}</option>
                    <option value="Quality">{t("ui.quality")}</option>
                  </select>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className={`text-[10px] uppercase font-bold tracking-widest block ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t("ui.jpeg_quality")}</label>
                    <span className={`text-[10px] font-mono ${isDarkMode ? 'text-primary' : 'text-primary'}`}>{projectPhotoConfig.jpegQuality.toFixed(2)}</span>
                  </div>
                  <input type="range" min="0" max="1" step="0.05" value={projectPhotoConfig.jpegQuality} onChange={e => setProjectPhotoConfig({
                  ...projectPhotoConfig,
                  jpegQuality: parseFloat(e.target.value)
                })} className="w-full accent-primary" />
                </div>
                <div>
                  <label className={`text-[10px] uppercase font-bold tracking-widest mb-2 block ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t("ui.resolution_pixels")}</label>
                  <div className="flex gap-2 items-center">
                    <input type="number" value={projectPhotoConfig.resolutionWidth} onChange={e => setProjectPhotoConfig({
                    ...projectPhotoConfig,
                    resolutionWidth: parseInt(e.target.value) || 0
                  })} placeholder={t("ui.width")} className={`flex-1 text-[11px] font-mono p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-[#AAA] focus:border-[#555]' : 'bg-gray-50 border-gray-200 focus:border-gray-400'}`} />
                    <span className={`text-[#888] text-[10px] font-bold`}>x</span>
                    <input type="number" value={projectPhotoConfig.resolutionHeight} onChange={e => setProjectPhotoConfig({
                    ...projectPhotoConfig,
                    resolutionHeight: parseInt(e.target.value) || 0
                  })} placeholder={t("ui.height")} className={`flex-1 text-[11px] font-mono p-2.5 rounded outline-none border transition-colors ${isDarkMode ? 'bg-[#121215] border-[#2A2A2F] text-[#AAA] focus:border-[#555]' : 'bg-gray-50 border-gray-200 focus:border-gray-400'}`} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>;
}

const publishTranslations: Record<string, Record<string, string>> = {
  en: {
    connecting: "Synchronizing with Weave Cloud...",
    success: "Success! Project successfully published.",
    unauthorized: "Unauthorized (401): API Key is required or invalid.",
    network_error: "A network error occurred while connecting to the publishing server.",
    generic_error: "Sync failed. Please verify your connection and try again.",
    proceed: "Proceed",
    publishing: "Publishing..."
  },
  es: {
    connecting: "Sincronizando con Weave Cloud...",
    success: "¡Éxito! Proyecto publicado correctamente.",
    unauthorized: "No autorizado (401): Se requiere o no es válida la clave API.",
    network_error: "Ocurrió un error de red al conectarse al servidor de publicación.",
    generic_error: "Sincronización fallida. Por favor, verifique su conexão e intente nuevamente.",
    proceed: "Proceder",
    publishing: "Publicando..."
  },
  tr: {
    connecting: "Weave Cloud ile senkronize ediliyor...",
    success: "Başarılı! Proje başarıyla yayınlandı.",
    unauthorized: "Yetkisiz (401): API Anahtarı gerekli veya geçersiz.",
    network_error: "Yayınlama sunucusuna bağlanırken bir ağ hatası oluştu.",
    generic_error: "Senkronizasyon başarısız. Lütfen bağlantınızı kontrol edip tekrar deneyin.",
    proceed: "Devam Et",
    publishing: "Yayınlanıyor..."
  },
  hi: {
    connecting: "विव क्लाउड के साथ सिंक्रनाइज़ किया जा रहा है...",
    success: "सफलता! प्रोजेक्ट सफलतापूर्वक प्रकाशित किया गया।",
    unauthorized: "अनधिकृत (401): एपीआई कुंजी आवश्यक या अमान्य है।",
    network_error: "प्रकाशन सर्वर से कनेक्ट करते समय एक नेटवर्क त्रुटि आई।",
    generic_error: "सिंक विफल रहा। कृपया अपने कनेक्शन की जांच करें और पुन: प्रयास करें।",
    proceed: "आगे बढ़ें",
    publishing: "प्रकाशित किया जा रहा है..."
  },
  fr: {
    connecting: "Synchronisation avec Weave Cloud...",
    success: "Succès ! Projet publié avec succès.",
    unauthorized: "Non autorisé (401) : Clé API requise ou invalide.",
    network_error: "Une erreur réseau est survenue lors de la connexion au serveur de publication.",
    generic_error: "Échec de la synchronisation. Veuillez vérifier votre connexion et réessayer.",
    proceed: "Procéder",
    publishing: "Publication..."
  },
  bn: {
    connecting: "উইভ ক্লাউডের সাথে সমন্বয় করা হচ্ছে...",
    success: "সাফল্য! প্রকল্পটি সফলভাবে প্রকাশিত হয়েছে।",
    unauthorized: "অননุมোদিত (401): এপিআই কী প্রয়োজন বা অবৈধ।",
    network_error: "প্রকাশনা সার্ভারে সংযোগ করার সময় একটি নেটওয়ার্ক ত্রুটি ঘটেছে।",
    generic_error: "সিঙ্ক ব্যর্থ হয়েছে। অনুগ্রহ করে আপনার সংযোগটি যাচাই করে পুনরায় চেষ্টা করুন।",
    proceed: "এগিয়ে যান",
    publishing: "প্রকাশ করা হচ্ছে..."
  },
  pt: {
    connecting: "Sincronizando com Weave Cloud...",
    success: "Sucesso! Projeto publicado com sucesso.",
    unauthorized: "Não autorizado (401): A chave API é obrigatória ou inválida.",
    network_error: "Ocorreu um erro de rede ao conectar ao servidor de publicação.",
    generic_error: "Falha na sincronização. Por favor, verifique sua conexão e tente novamente.",
    proceed: "Prosseguir",
    publishing: "Publicando..."
  },
  de: {
    connecting: "Synchronisierung mit Weave Cloud...",
    success: "Erfolg! Projekt erfolgreich veröffentlicht.",
    unauthorized: "Nicht autorisiert (401): API-Schlüssel ist erforderlich oder ungültig.",
    network_error: "Beim Verbinden mit dem Veröffentlichungsserver ist ein Netzwerkfehler aufgetreten.",
    generic_error: "Synchronisierung fehlgeschlagen. Bitte überprüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    proceed: "Fortfahren",
    publishing: "In Veröffentlichung..."
  },
  ja: {
    connecting: "Weave Cloudと同期中...",
    success: "成功！プロジェクトが正常に公開されました。",
    unauthorized: "未認証 (401): APIキーが必要であるか無効です。",
    network_error: "公開サーバーへの接続中にネットワークエラーが発生しました。",
    generic_error: "同期に失敗しました。接続を確認して再試行してください。",
    proceed: "続行する",
    publishing: "公開中..."
  },
  ar: {
    connecting: "جاري المزامنة مع Weave Cloud...",
    success: "نجاح! تم نشر المشروع بنجاح.",
    unauthorized: "غير مصرح (401): مفتاح API مطلوب أو غير صالح.",
    network_error: "حدث خطأ في الشبكة أثناء الاتصال بخادم النشر.",
    generic_error: "فشلت المزامنة. يرجى التحقق من الاتصال والمحاولة مرة أخرى.",
    proceed: "متابعة",
    publishing: "جاري النشر..."
  }
};

function PublishModal({ isDarkMode, onClose, currentUser, onPublish }: { isDarkMode: boolean; onClose: () => void; currentUser: any; onPublish: (target: 'Production' | 'Test' | 'Local', wipeAndReplace: boolean, onProgress?: (msg: string, current: number, total: number) => void) => Promise<{ success: boolean; error?: string, warnings?: string[] }> }) {
  const [publishTarget, setPublishTarget] = useState<'Production' | 'Test' | 'Local'>('Test');
  const [wipeAndReplace, setWipeAndReplace] = useState(false);
  const [hoveredOptionMsg, setHoveredOptionMsg] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishSuccess, setPublishSuccess] = useState(false);

  const [publishWarnings, setPublishWarnings] = useState<string[] | null>(null);
  const [publishProgress, setPublishProgress] = useState<{ msg: string, current: number, total: number } | null>(null);

  const { lang } = useTranslation();
  const currentLang = (lang && publishTranslations[lang]) ? lang : 'en';
  const local_t = (key: keyof (typeof publishTranslations)['en']) => publishTranslations[currentLang][key];

  return (
    <div className={`fixed inset-0 backdrop-blur-xl z-[300] flex items-center justify-center p-4 ${isDarkMode ? 'bg-black/80' : 'bg-[#E6E7EB]/80'}`} onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.25, ease: "easeInOut" }} className={`relative z-[2] w-full max-w-[640px] p-8 md:p-10 rounded-2xl shadow-2xl border flex flex-col items-center text-center overflow-hidden ${isDarkMode ? 'bg-[#1C1C1E] border-[#2C2C2E]' : 'bg-white border-gray-100'}`} onClick={e => e.stopPropagation()}>
        
        {/* Connection Loader */}
        {isPublishing && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 rounded-2xl bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <RefreshCw className="size-10 text-primary animate-spin mb-4" />
            <p className="text-sm font-bold text-white tracking-wide">{publishProgress ? publishProgress.msg : local_t('connecting')}</p>
            {publishProgress && publishProgress.total > 0 && (
              <div className="w-64 mt-4 bg-gray-700 rounded-full h-1.5 overflow-hidden">
                <div className="bg-primary h-full transition-all duration-300" style={{ width: `${(publishProgress.current / publishProgress.total) * 100}%` }} />
              </div>
            )}
            {publishProgress && publishProgress.total > 0 && (
              <p className="text-xs text-gray-300 mt-2 font-mono">{publishProgress.current} / {publishProgress.total}</p>
            )}
          </div>
        )}

        {/* Success Announcement */}
        {publishSuccess && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 rounded-2xl bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <CheckCircle2 className="size-12 text-emerald-400 mb-4 animate-bounce" />
            <p className="text-base font-black text-white tracking-wider uppercase mb-2">Publish Success</p>
            <p className="text-xs text-gray-400 max-w-[280px]">{local_t('success')}</p>
          </div>
        )}

        {/* Warnings Announcement */}
        {publishWarnings && publishWarnings.length > 0 && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-8 rounded-2xl bg-[#1C1C1E] border border-yellow-500/30 backdrop-blur-md animate-in fade-in duration-200">
            <div className="p-4 rounded-full bg-yellow-500/10 text-yellow-500 mb-4">
              <AlertTriangle className="size-10" />
            </div>
            <h3 className="text-lg font-black text-white tracking-widest uppercase mb-2">Published with Warnings</h3>
            <div className="text-xs text-yellow-400/80 mb-6 max-h-[180px] overflow-y-auto w-full max-w-[480px] text-left custom-scrollbar p-2 rounded-lg bg-black/30 border border-yellow-500/10 whitespace-pre-wrap font-mono">
              {publishWarnings.map((warning, i) => (
                <div key={i} className="mb-1 py-1 border-b border-yellow-500/5 last:border-0 last:mb-0">
                  <span className="opacity-50 mr-2">[{i+1}]</span> {warning}
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                setPublishWarnings(null);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-yellow-600 hover:bg-yellow-500 text-white transition-all shadow-md active:scale-95"
            >
              Acknowledge & Close
            </button>
          </div>
        )}

        {/* Failure Announcement / Alert Overlay */}
        {publishError && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-8 rounded-2xl bg-[#1C1C1E] border border-red-500/30 backdrop-blur-md animate-in fade-in duration-200">
            <div className="p-4 rounded-full bg-red-500/10 text-red-500 mb-4">
              <AlertCircle className="size-10" />
            </div>
            <h3 className="text-lg font-black text-white tracking-widest uppercase mb-2">Publish Failed</h3>
            <p className="text-xs text-red-400 mb-6 max-w-[420px] leading-relaxed mx-auto select-text font-mono text-center">
              {publishError}
            </p>
            <button
              onClick={() => setPublishError(null)}
              className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest bg-red-600 hover:bg-red-500 text-white transition-all shadow-md active:scale-95"
            >
              Dismiss & Retry
            </button>
          </div>
        )}

        <h1 className={`text-2xl font-black tracking-tight mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Publish Project</h1>
        <p className={`text-sm mb-8 leading-relaxed max-w-[360px] ${isDarkMode ? 'text-[#AAA]' : 'text-gray-500'}`}>
          Select where you want to publish your latest changes.
        </p>

        <div className="w-full flex flex-col sm:flex-row justify-center gap-6 items-stretch px-4 mb-2">
          {/* Cloud Environments container */}
          <div className={`p-6 rounded-2xl border flex flex-col items-center justify-between flex-1 ${
            isDarkMode ? 'bg-[#121215]/50 border-[#2C2C2E]' : 'bg-gray-50 border-gray-200'
          }`}>
            <h3 className={`text-[10px] font-black uppercase tracking-[0.15em] mb-6 flex items-center gap-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              <UploadCloud className="size-3.5" /> Cloud Platform
            </h3>
            
            <div className="flex items-center gap-6 md:gap-8 justify-center flex-1">
              {/* Production Button */}
              {(() => {
                const isDesigner = currentUser?.role === 'Designer';
                const isPrepStatus = currentUser?.organization?.status === 'Preparation';
                const isRestricted = isDesigner || isPrepStatus;
                let hoverMessage = "Deploy to live users. This will also update your local files.";
                if (isDesigner) hoverMessage = "Designers do not have permission to publish to Production.";
                if (isPrepStatus) hoverMessage = "Your organization is in Preparation status and cannot publish to Production.";

                return (
                 <div className={`flex flex-col items-center gap-3 group ${isRestricted ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                    onMouseEnter={() => setHoveredOptionMsg(hoverMessage)}
                    onMouseLeave={() => setHoveredOptionMsg(null)}
                    onClick={() => {
                      if (!isRestricted) setPublishTarget('Production');
                    }}>
                  <div className={`p-6 rounded-2xl transition-all ${
                    publishTarget === 'Production' && !isRestricted
                      ? 'bg-[#8039FA] text-white scale-110 shadow-xl'
                      : isDarkMode
                        ? `bg-[#2C2C2E] border border-[#3C3C3E] text-[#8039FA] ${!isRestricted ? 'hover:bg-[#8039FA] hover:text-white hover:scale-110 shadow-lg' : ''}`
                        : `bg-[#E6E7EB] border border-[#C2A6FF] text-[#18A6D4] ${!isRestricted ? 'hover:bg-[#8039FA] hover:text-white hover:scale-110 shadow-md' : ''}`
                  }`}>
                    {isRestricted ? <Lock className="size-8 text-gray-500" /> : <Rocket className="size-8" />}
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${
                    publishTarget === 'Production' && !isRestricted
                      ? (isDarkMode ? 'text-white' : 'text-gray-900')
                      : (isDarkMode ? 'text-[#888]' : 'text-gray-400')
                  }`}>Production</span>
                </div>
                );
              })()}

              {/* Test Button */}
              <div className="flex flex-col items-center gap-3 cursor-pointer group"
                   onMouseEnter={() => setHoveredOptionMsg("Deploy for internal testing. This will also update your local files.")}
                   onMouseLeave={() => setHoveredOptionMsg(null)}
                   onClick={() => setPublishTarget('Test')}>
                <div className={`p-6 rounded-2xl transition-all ${
                  publishTarget === 'Test'
                    ? 'bg-[#8039FA] text-white scale-110 shadow-xl'
                    : isDarkMode
                      ? 'bg-[#2C2C2E] border border-[#3C3C3E] text-[#8039FA] hover:bg-[#8039FA] hover:text-white hover:scale-110 shadow-lg'
                      : 'bg-[#E6E7EB] border border-[#C2A6FF] text-[#18A6D4] hover:bg-[#8039FA] hover:text-white hover:scale-110 shadow-md'
                }`}>
                  <Beaker className="size-8" />
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  publishTarget === 'Test'
                    ? (isDarkMode ? 'text-white' : 'text-gray-900')
                    : (isDarkMode ? 'text-[#888]' : 'text-gray-400')
                }`}>Test</span>
              </div>
            </div>

            {/* Wipe and Replace Checkbox */}
            <div className="mt-6 h-8 flex items-center justify-center w-full">
              <AnimatePresence>
                {(publishTarget === 'Production' || publishTarget === 'Test') && (
                  <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className="flex items-center">
                    <label className="flex items-center gap-2.5 cursor-pointer group">
                      <div className="relative flex items-center justify-center">
                        <input type="checkbox" checked={wipeAndReplace} onChange={e => setWipeAndReplace(e.target.checked)} className={`peer appearance-none w-4 h-4 border rounded-sm checked:bg-[#FF5252] checked:border-[#FF5252] transition-colors cursor-pointer ${isDarkMode ? 'border-[#444]' : 'border-gray-300'}`} />
                        <Check className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100" />
                      </div>
                      <span className={`text-[11px] font-bold select-none ${isDarkMode ? 'text-gray-300 group-hover:text-white' : 'text-gray-700 group-hover:text-black'}`}>
                        Wipe & Replace
                      </span>
                    </label>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Local Section */}
          <div className={`p-6 rounded-2xl border flex flex-col items-center justify-between flex-shrink-0 min-w-[200px] ${
            isDarkMode ? 'bg-[#121215]/50 border-[#2C2C2E]' : 'bg-gray-50 border-gray-200'
          }`}>
            <h3 className={`text-[10px] font-black uppercase tracking-[0.15em] mb-6 flex items-center gap-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              <Folder className="size-3.5" /> Local Platform
            </h3>

            <div className="flex items-center justify-center flex-1">
              <div className="flex flex-col items-center gap-3 cursor-pointer group"
                   onMouseEnter={() => setHoveredOptionMsg("Export project to your local machine as a JSON file.")}
                   onMouseLeave={() => setHoveredOptionMsg(null)}
                   onClick={() => setPublishTarget('Local')}>
                <div className={`p-6 rounded-2xl transition-all ${
                  publishTarget === 'Local'
                    ? 'bg-[#8039FA] text-white scale-110 shadow-xl'
                    : isDarkMode
                      ? 'bg-[#2C2C2E] border border-[#3C3C3E] text-[#8039FA] hover:bg-[#8039FA] hover:text-white hover:scale-110 shadow-lg'
                      : 'bg-[#E6E7EB] border border-[#C2A6FF] text-[#18A6D4] hover:bg-[#8039FA] hover:text-white hover:scale-110 shadow-md'
                }`}>
                  <Download className="size-8" />
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-widest transition-colors ${
                  publishTarget === 'Local'
                    ? (isDarkMode ? 'text-white' : 'text-gray-900')
                    : (isDarkMode ? 'text-[#888]' : 'text-gray-400')
                }`}>Local Only</span>
              </div>
            </div>

            <div className="mt-6 h-8 flex items-center justify-center w-full">
              <span className={`text-[10px] italic ${isDarkMode ? 'text-gray-600' : 'text-gray-400'} select-none`}>Offline File</span>
            </div>
          </div>
        </div>

        {/* Dynamic description label helper from hover, exactly like welcome screen */}
        <div className="h-12 flex items-center justify-center w-full mb-4">
          <AnimatePresence mode="wait">
            {hoveredOptionMsg && (
              <motion.p key={hoveredOptionMsg}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 5 }}
                        className={`text-[10px] uppercase font-bold tracking-[0.15em] text-center px-4 ${
                          isDarkMode ? 'text-[#8039FA]' : 'text-[#18A6D4]'
                        }`}>
                {hoveredOptionMsg}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="w-full flex items-center justify-center gap-4">
          <button onClick={onClose} className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${isDarkMode ? 'border-[#2C2C2E] hover:bg-white/5 text-white/75 hover:text-white' : 'border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900'}`}>
            Cancel
          </button>
          <button 
            disabled={isPublishing}
            onClick={async () => {
              if (publishTarget === 'Local') {
                await onPublish(publishTarget, wipeAndReplace);
                onClose();
                return;
              }
              setIsPublishing(true);
              setPublishError(null);
              setPublishWarnings(null);
              setPublishSuccess(false);
              setPublishProgress(null);
              try {
                const res = await onPublish(publishTarget, wipeAndReplace, (msg, current, total) => {
                  setPublishProgress({ msg, current, total });
                });
                if (res && res.success) {
                  if (res.warnings && res.warnings.length > 0) {
                     setPublishWarnings(res.warnings);
                  } else {
                    setPublishSuccess(true);
                    setTimeout(() => {
                      onClose();
                    }, 1500);
                  }
                } else {
                  setPublishError(res?.error || local_t('generic_error'));
                }
              } catch (err: any) {
                setPublishError(err?.message || local_t('network_error'));
              } finally {
                setIsPublishing(false);
              }
            }} 
            className="px-8 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all bg-[#8039FA] text-white hover:bg-[#9049FF] hover:brightness-110 shadow-lg flex items-center gap-2"
          >
            {isPublishing ? local_t('publishing') : "Proceed"} <ArrowRight className="size-4" />
          </button>
        </div>

      </motion.div>
    </div>
  );
}