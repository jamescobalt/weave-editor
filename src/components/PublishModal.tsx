import { ReactNode, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, AlertTriangle, ArrowRight, Beaker, Check, CheckCircle2, Download, Folder, Lock, RefreshCw, Rocket, UploadCloud } from 'lucide-react';
import { useTranslation } from '../i18n';
import type { FailedFile, PublishProgress, PublishResult } from '../lib/publish';
import type { CurrentUser } from '../types';

type Target = 'Production' | 'Test';
type Step =
  | { name: 'choose' | 'confirm-wipe' }
  | { name: 'running'; progress?: PublishProgress }
  | { name: 'result'; result: PublishResult };

function Panel({ tone, title, children, actions }: { tone: 'yellow' | 'red'; title: string; children: ReactNode; actions: ReactNode }) {
  const isRed = tone === 'red';
  return (
    <div role="alertdialog" aria-label={title} className={`absolute inset-0 z-10 flex flex-col items-center justify-center p-8 rounded-2xl bg-[#1C1C1E] text-white border animate-in fade-in duration-200 ${isRed ? 'border-red-500/30' : 'border-yellow-500/30'}`}>
      <div className={`p-4 rounded-full mb-4 ${isRed ? 'bg-red-500/10 text-red-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
        {isRed ? <AlertCircle className="size-10" /> : <AlertTriangle className="size-10" />}
      </div>
      <h3 className="text-lg font-black tracking-widest uppercase mb-2">{title}</h3>
      <div className="w-full flex flex-col items-center min-h-0 mb-6 text-xs leading-relaxed text-gray-300">{children}</div>
      <div className="flex flex-wrap items-center justify-center gap-3">{actions}</div>
    </div>
  );
}

const PanelButton = ({ onClick, isDanger, children }: { onClick: () => void; isDanger?: boolean; children: ReactNode }) => (
  <button onClick={onClick} className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest text-white transition-all active:scale-95 border ${isDanger ? 'bg-red-600 border-red-600 hover:bg-red-500' : 'border-white/20 hover:bg-white/10'}`}>
    {children}
  </button>
);

export default function PublishModal({ isDarkMode, onClose, currentUser, onExport, onPublish, onRetry }: {
  isDarkMode: boolean;
  onClose: () => void;
  currentUser: CurrentUser | null;
  onExport: () => void;
  onPublish: (target: Target, options: { wipe: boolean; allowMissing: string[] }, onProgress: (progress: PublishProgress) => void) => Promise<PublishResult>;
  onRetry: (target: Target, failed: FailedFile[], onProgress: (progress: PublishProgress) => void) => Promise<PublishResult>;
}) {
  const { t } = useTranslation();
  const [publishTarget, setPublishTarget] = useState<Target | 'Local'>('Test');
  const [wipeAndReplace, setWipeAndReplace] = useState(false);
  const [hoveredOptionMsg, setHoveredOptionMsg] = useState<string | null>(null);
  const [step, setStep] = useState<Step>({ name: 'choose' });
  const isPublishing = step.name === 'running';
  const result = step.name === 'result' ? step.result : null;

  const run = async (work: (onProgress: (progress: PublishProgress) => void) => Promise<PublishResult>) => {
    setStep({ name: 'running' });
    try {
      const outcome = await work((progress) => setStep({ name: 'running', progress }));
      setStep({ name: 'result', result: outcome });
      if (outcome.status === 'published') setTimeout(onClose, 1500);
    } catch (error) {
      console.error('Publish error:', error);
      setStep({ name: 'result', result: { status: 'failed' } });
    }
  };
  const publish = (allowMissing: string[] = []) => {
    if (publishTarget === 'Local') return;
    run((onProgress) => onPublish(publishTarget, { wipe: wipeAndReplace, allowMissing }, onProgress));
  };
  const retry = (failed: FailedFile[]) => {
    if (publishTarget === 'Local') return;
    run((onProgress) => onRetry(publishTarget, failed, onProgress));
  };
  const proceed = () => {
    if (publishTarget === 'Local') {
      onExport();
      onClose();
    } else if (wipeAndReplace) setStep({ name: 'confirm-wipe' });
    else publish();
  };

  const describeProgress = (progress?: PublishProgress) => {
    if (progress?.phase === 'uploading') return t('publish.uploading', { file: progress.file });
    return t(progress?.phase === 'checking' ? 'publish.checking' : 'publish.connecting');
  };
  const describeFailure = (failure: Extract<PublishResult, { status: 'failed' }>) => {
    if (failure.isUnauthorized) return t('publish.unauthorized');
    return failure.error || t('publish.network_error');
  };
  const fileList = (failed: FailedFile[]) => (
    <ul className="mt-3 max-h-[160px] overflow-y-auto w-full max-w-[480px] text-start custom-scrollbar p-2 rounded-lg bg-black/30 border border-yellow-500/10 text-yellow-400/90 font-mono">
      {failed.map(({ path, reason, detail }) => (
        <li key={path} className="py-1 break-all">{path}: {reason === 'unreadable' ? t('publish.unreadable') : t('publish.upload_failed', { detail: detail ?? '' })}</li>
      ))}
    </ul>
  );

  return (
    <div className={`fixed inset-0 backdrop-blur-xl z-[300] flex items-center justify-center p-4 ${isDarkMode ? 'bg-black/80' : 'bg-[#E6E7EB]/80'}`} onClick={isPublishing ? undefined : onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.25, ease: "easeInOut" }} className={`relative z-[2] w-full max-w-[640px] p-8 md:p-10 rounded-2xl shadow-2xl border flex flex-col items-center text-center overflow-hidden ${isDarkMode ? 'bg-[#1C1C1E] border-[#2C2C2E]' : 'bg-white border-gray-100'}`} onClick={e => e.stopPropagation()}>

        {step.name === 'running' && (
          <div role="status" className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 rounded-2xl bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <RefreshCw className="size-10 text-primary animate-spin mb-4" />
            <p className="text-sm font-bold text-white tracking-wide break-all">{describeProgress(step.progress)}</p>
            {step.progress?.phase === 'uploading' && <>
              <div className="w-64 mt-4 bg-gray-700 rounded-full h-1.5 overflow-hidden">
                <div className="bg-primary h-full transition-all duration-300" style={{ width: `${(step.progress.current / step.progress.total) * 100}%` }} />
              </div>
              <p className="text-xs text-gray-300 mt-2 font-mono">{step.progress.current} / {step.progress.total}</p>
            </>}
          </div>
        )}

        {step.name === 'confirm-wipe' && (
          <Panel tone="red" title="Wipe & Replace" actions={<>
            <PanelButton onClick={() => setStep({ name: 'choose' })}>{t('ui.cancel')}</PanelButton>
            <PanelButton isDanger onClick={() => publish()}>{t('publish.wipe_confirm')}</PanelButton>
          </>}>
            <p className="max-w-[420px]">{t('publish.wipe_desc', { target: publishTarget })}</p>
          </Panel>
        )}

        {result?.status === 'published' && (
          <div role="status" className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 rounded-2xl bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <CheckCircle2 className="size-12 text-emerald-400 mb-4 animate-bounce" />
            <p className="text-sm font-bold text-white max-w-[320px]">{t('publish.success')}</p>
          </div>
        )}

        {result?.status === 'missing' && (
          <Panel tone="yellow" title={t('publish.missing_title')} actions={<>
            <PanelButton onClick={() => setStep({ name: 'choose' })}>{t('ui.cancel')}</PanelButton>
            <PanelButton isDanger onClick={() => publish(result.failed.map(({ path }) => path))}>{t('publish.without_files')}</PanelButton>
          </>}>
            <p className="max-w-[420px]">{t('publish.missing_desc')}</p>
            {fileList(result.failed)}
          </Panel>
        )}

        {result?.status === 'incomplete' && (
          <Panel tone="yellow" title={t('publish.incomplete_title')} actions={<>
            <PanelButton onClick={onClose}>{t('ui.close')}</PanelButton>
            <PanelButton onClick={() => retry(result.failed)}>{t('publish.retry')}</PanelButton>
          </>}>
            <p className="max-w-[420px]">{t('publish.incomplete_desc', { count: result.failed.length, total: result.total })}</p>
            {fileList(result.failed)}
          </Panel>
        )}

        {result?.status === 'failed' && (
          <Panel tone="red" title={t('publish.failed_title')} actions={<PanelButton onClick={() => setStep({ name: 'choose' })}>{t('ui.close')}</PanelButton>}>
            <p className="max-w-[420px] select-text">{describeFailure(result)}</p>
            {result.mayBeWiped && <p className="max-w-[420px] mt-3 font-bold text-red-400">{t('publish.may_be_wiped')}</p>}
          </Panel>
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
            {t('ui.cancel')}
          </button>
          <button
            disabled={isPublishing}
            onClick={proceed}
            className="px-8 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all bg-[#8039FA] text-white hover:bg-[#9049FF] hover:brightness-110 shadow-lg flex items-center gap-2"
          >
            {t('publish.proceed')} <ArrowRight className="size-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
