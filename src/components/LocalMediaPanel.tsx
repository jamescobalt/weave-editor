import { FolderOpen } from 'lucide-react';
import { useTranslation } from '../i18n';
import { chooseLocalFolder, forgetLocalFolder, unlockLocalFolder, useLocalMedia } from '../lib/localMedia';

/** Shows which folder the project's own media is read from, and lets the visitor change it. */
export default function LocalMediaPanel({ isDarkMode }: { isDarkMode: boolean }) {
  const { t } = useTranslation();
  const { status, name, paths, isRemembered } = useLocalMedia();
  const muted = `text-[11px] leading-relaxed ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`;
  const button = `px-4 py-2.5 flex items-center gap-2 border rounded-xs font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 ${isDarkMode ? 'bg-[#1A1A1A] border-[#333] text-white hover:bg-white/10' : 'bg-white border-gray-200 text-gray-900 hover:bg-gray-100'}`;
  const message = {
    none: t('media.none'),
    locked: t('media.locked', { name }),
    ready: t('media.connected', { name, count: paths.length }),
  }[status];
  return <div className={`p-4 border rounded space-y-4 ${isDarkMode ? 'bg-[#101827] border-[#222]' : 'bg-gray-50 border-gray-100'}`}>
      <p className={muted}>{t('media.about')}</p>
      <p role="status" className={`text-[12px] font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{message}</p>
      {status === 'ready' && !isRemembered && <p className={muted}>{t('media.temporary')}</p>}
      <div className="flex flex-wrap gap-2">
        {status === 'locked' && <button onClick={() => unlockLocalFolder()} className={button}><FolderOpen className="size-3.5" />{t('media.reconnect', { name })}</button>}
        <button onClick={() => chooseLocalFolder()} className={button}><FolderOpen className="size-3.5" />{t(status === 'none' ? 'media.choose_folder' : 'media.change_folder')}</button>
        {status !== 'none' && <button onClick={() => forgetLocalFolder()} className={button}>{t('media.disconnect')}</button>}
      </div>
    </div>;
}
