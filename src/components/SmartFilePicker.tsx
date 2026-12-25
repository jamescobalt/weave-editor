import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, FolderOpen, Plus } from 'lucide-react';
import { useTranslation } from '../i18n';
import { chooseLocalFolder, isLocalPathAmbiguous, localPath, unlockLocalFolder, useLocalMedia } from '../lib/localMedia';
import { canonicalValue } from '../lib/localPaths';
import { assetFolder, assetPath, getMediaOptions, isSampleFile, MediaCategory } from '../lib/media';

const LOCAL = 'local:';
const EXTENSIONS: Record<string, RegExp> = {
  'image/*': /\.(png|jpe?g|gif|webp|svg|avif)$/i,
  'video/*': /\.(mp4|webm|mov)$/i,
  'audio/*': /\.(wav|mp3|ogg|oga|m4a|aac|flac)$/i,
};
/** Whether a file name fits an `accept` attribute such as ".wav,.mp3" or "image/*". */
const isAccepted = (name: string, accept?: string) =>
  !accept || accept.split(',').map((type) => type.trim().toLowerCase())
    .some((type) => (type.startsWith('.') ? name.toLowerCase().endsWith(type) : EXTENSIONS[type]?.test(name)));

export default function SmartFilePicker({ value, onSelect, category, isDarkMode, label, accept, onClear, hasError, errorMessage }: {
  value?: string;
  onSelect: (val: string) => void;
  category: MediaCategory;
  isDarkMode: boolean;
  label: string;
  accept?: string;
  onClear: () => void;
  hasError?: boolean;
  errorMessage?: string;
}) {
  const { t } = useTranslation();
  const media = useLocalMedia();
  const inputRef = useRef<HTMLInputElement>(null);
  const samples = getMediaOptions(category);
  /** What the project stores for a file in the folder. */
  const valueFor = (path: string) => canonicalValue(path, assetFolder(path, category));
  const localFiles = media.paths.filter((path) => isAccepted(path, accept) && !isSampleFile(valueFor(path)));
  const isNone = !value || value === 'None';
  const displayValue = isNone ? undefined : value.split('/').pop();
  const path = isNone ? undefined : assetPath(value, category);
  const connectedPath = path && !isSampleFile(path) ? localPath(path) : undefined;
  const isSample = !!path && !connectedPath && path.split('/').length === 2 && samples.some((sample) => sample.name === displayValue);
  const ownFile = isSample ? undefined : path;
  const isListed = !!connectedPath && localFiles.includes(connectedPath);
  const [isCustomMode, setIsCustomMode] = useState(!isNone && !isSample);
  useEffect(() => {
    setIsCustomMode(!isNone && !isSample);
  }, [value, isSample, isNone]);

  const showsCustom = isCustomMode && !isListed;
  const selectValue = isListed ? LOCAL + connectedPath : isCustomMode ? 'custom' : isNone ? 'none' : displayValue;
  const select = (choice: string) => {
    setIsCustomMode(choice === 'custom');
    if (choice === 'custom') return;
    if (choice === 'none') onClear();
    else if (choice.startsWith(LOCAL)) onSelect(valueFor(choice.slice(LOCAL.length)));
    else onSelect(assetPath(choice, category));
  };
  const linkClass = 'flex items-center gap-1.5 text-[10px] font-bold text-primary hover:underline text-start';

  return <div className="space-y-2">
      {label && <div className="flex justify-between items-center px-1">
          <label className={`text-[9px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-[#666]' : 'text-gray-500'}`}>{label}</label>
          {!isNone && <button onClick={onClear} className={`text-[8px] font-bold uppercase tracking-widest transition-colors cursor-pointer ${isDarkMode ? 'text-[#666] hover:text-[#FF5252]' : 'text-gray-400 hover:text-[#FF5252]'}`}> {t("ui.clear")} </button>}
        </div>}
      <div className="space-y-2 relative">
        <div className="relative group">
          <select value={selectValue} onChange={e => select(e.target.value)} className={`w-full border p-2 pe-14 text-[12px] font-mono outline-none rounded-sm cursor-pointer transition-colors ${hasError ? 'border-[#FF5252] ring-1 ring-[#FF5252]' : isDarkMode ? 'bg-[#111] border-[#222] text-white focus:border-primary' : 'bg-gray-50 border-gray-100 text-gray-700 focus:border-primary'}`}>
            <option value="custom">{t("ui.custom_file_local")}</option>
            <option value="none">{t("ui.none")}</option>
            {localFiles.length > 0 && <optgroup label={t("media.your_folder", { name: media.name })}>
              {/* 'a.mp3' and 'music/a.mp3' are stored alike, so only the one that is found can be chosen. */}
              {localFiles.map(path => <option key={path} value={LOCAL + path} disabled={localPath(valueFor(path)) !== path}>{path}</option>)}
            </optgroup>}
            <optgroup label={t("ui.sample_library")}>
              {samples.map(({ name, length }) => {
              const lengthText = length ? `${length}s` : '';
              const spaces = '\u00A0'.repeat(Math.max(2, 35 - name.length - lengthText.length));
              return <option key={name} value={name}>{name}{lengthText && spaces + lengthText}</option>;
            })}
            </optgroup>
          </select>
          {hasError && <div className="absolute end-8 top-1/2 -translate-y-1/2 pointer-events-none group-hover:pointer-events-auto" title={errorMessage}>
              <AlertTriangle className="size-3.5 text-[#FF5252]" />
            </div>}
        </div>

        {showsCustom && <div className="relative space-y-2 animate-in fade-in slide-in-from-top-1">
            <input type="file" ref={inputRef} className="hidden" accept={accept} onChange={e => {
          const file = e.target.files?.[0];
          if (file) onSelect(`${assetFolder(file.name, category)}/${file.name}`);
          e.target.value = '';
        }} />
            <button onClick={() => inputRef.current?.click()} className={`w-full border p-2 text-[12px] font-mono outline-none rounded-sm cursor-pointer text-start flex items-center justify-between group transition-colors shadow-sm ${isDarkMode ? 'bg-[#151E30] border-[#2A2A2F] text-primary hover:border-primary/50' : 'bg-white border-gray-200 text-primary hover:border-primary/50'}`}>
              <span className="truncate">{ownFile ? displayValue : t("ui.select_local_file")}</span>
              <Plus className={`size-3 transition-colors ${isDarkMode ? 'text-[#666]' : 'text-gray-300'} group-hover:text-primary`} />
            </button>
            {ownFile && media.status === 'ready' && <p role="status" className="text-[10px] leading-relaxed text-[#FF5252]">{t(isLocalPathAmbiguous(ownFile) ? "media.ambiguous" : "media.not_found", { file: displayValue! })}</p>}
            {ownFile && media.status === 'none' && <p className={`text-[10px] leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{t("media.no_folder", { file: displayValue! })}</p>}
            {media.status === 'locked'
              ? <button onClick={() => unlockLocalFolder()} className={linkClass}><FolderOpen className="size-3 shrink-0" />{t("media.reconnect", { name: media.name })}</button>
              : <button onClick={() => chooseLocalFolder()} className={linkClass}><FolderOpen className="size-3 shrink-0" />{t(media.status === 'ready' ? "media.change_folder" : "media.choose_folder")}</button>}
          </div>}
      </div>
    </div>;
}
