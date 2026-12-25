import React from 'react';
import { t } from '../i18n';
import { markSessionInactive, readBackup } from '../lib/backup';
import { CURRENT_SCHEMA_VERSION } from '../lib/schemaUtils';

const downloadBackup = () => {
  const backup = readBackup();
  if (!backup) return;
  const file = new Blob([JSON.stringify({ ...backup.data, schemaVersion: CURRENT_SCHEMA_VERSION }, null, 2)], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = 'weave-backup.json';
  link.click();
  URL.revokeObjectURL(link.href);
};

/** Replaces a blank page after an unexpected error with a way to get the project back. */
export default class ErrorBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const button = 'px-5 py-2.5 rounded border border-white/20 text-xs font-bold hover:bg-white/10 transition-colors';
    return (
      <main role="alert" className="min-h-screen flex items-center justify-center p-8 bg-[#121215] text-white">
        <div className="max-w-md space-y-5">
          <h1 className="text-xl font-black">{t('crash.title')}</h1>
          <p className="text-sm leading-relaxed text-gray-300">{t('crash.desc')}</p>
          <div className="flex flex-wrap gap-3">
            <button className={button} onClick={downloadBackup}>{t('crash.download')}</button>
            <button className={button} onClick={() => window.location.reload()}>{t('crash.reload')}</button>
            <button className={button} onClick={() => { markSessionInactive(); window.location.reload(); }}>{t('crash.welcome')}</button>
          </div>
        </div>
      </main>
    );
  }
}
