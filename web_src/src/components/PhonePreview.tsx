import React, { useMemo, useState } from 'react';
import { Maximize2, RefreshCw, Smartphone, X } from 'lucide-react';
import { StudioProjectState, UiLang, ZipAssetEntry } from '../types';
import { compileToHtml, getTemplateHtml, injectPreviewConsoleHook, u8ToBase64 } from '../templates';
import { compileNoCodeToHtml } from '../utils/noCodeCompiler';
import { buildIconSvg } from '../utils/iconEngine';

function isLightHex(hex?: string): boolean {
  const m = /^#?([0-9a-f]{6})$/i.exec((hex || '').trim());
  if (!m) return false;
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.62;
}

export const AndroidStatusBarStrip: React.FC<{
  bgColor: string;
  compact?: boolean;
}> = ({ bgColor, compact = false }) => {
  const light = isLightHex(bgColor);
  return (
    <div
      dir="ltr"
      style={{ backgroundColor: bgColor }}
      className={`w-full ${
        compact ? 'h-5 px-2.5 text-[9px]' : 'h-6 px-3.5 text-[10px]'
      } flex items-center justify-between font-bold select-none shrink-0 border-b border-black/10 transition-colors ${
        light ? 'text-slate-900' : 'text-white'
      }`}
    >
      <span className="tabular-nums tracking-tight">09:41</span>
      <div className="flex items-center gap-1.5">
        <svg viewBox="0 0 16 12" className={compact ? 'w-2.5 h-2' : 'w-3 h-2.5'} fill="currentColor" aria-hidden="true">
          <rect x="1" y="8" width="2" height="3" rx="0.5" />
          <rect x="4.5" y="6" width="2" height="5" rx="0.5" />
          <rect x="8" y="3.5" width="2" height="7.5" rx="0.5" />
          <rect x="11.5" y="1" width="2" height="10" rx="0.5" />
        </svg>
        <svg viewBox="0 0 16 12" className={compact ? 'w-2.5 h-2' : 'w-3 h-2.5'} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
          <path d="M2 4.5a8.5 8.5 0 0 1 12 0" />
          <path d="M4.8 7.3a4.6 4.6 0 0 1 6.4 0" />
          <circle cx="8" cy="10.2" r="1" fill="currentColor" stroke="none" />
        </svg>
        <div className="flex items-center gap-0.5">
          <span className="text-[8.5px] font-extrabold tabular-nums">86%</span>
          <svg viewBox="0 0 18 10" className={compact ? 'w-3.5 h-2' : 'w-4 h-2.5'} fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
            <rect x="1" y="1.5" width="13" height="7" rx="1.5" />
            <rect x="2.5" y="3" width="9" height="4" rx="0.6" fill="currentColor" stroke="none" />
            <rect x="15" y="3.5" width="1.5" height="3" rx="0.5" fill="currentColor" stroke="none" />
          </svg>
        </div>
      </div>
    </div>
  );
};

interface PhonePreviewProps {
  state: StudioProjectState;
  zipEntries: ZipAssetEntry[] | null;
  zipEntryHtml: string;
  isViteProject?: boolean;
  reloadNonce: number;
  onReload: () => void;
  fullscreen?: boolean;
  onToggleFullscreen?: (next: boolean) => void;
  buildingOverlay?: {
    active: boolean;
    title?: string;
    progress?: number;
  } | null;
  uiLang?: UiLang;
  labels: {
    title: string;
    reload: string;
    fullscreen?: string;
    exitFullscreen?: string;
    viteNotice?: string;
  };
}

function buildZipPreviewHtml(entries: ZipAssetEntry[], entryPath: string, isViteProject?: boolean, appName?: string): string {
  if (isViteProject) {
    return `<!doctype html><html><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#070b14;color:#f8fafc;font-family:system-ui,sans-serif;text-align:center}.card{background:#111827;border:1px solid rgba(99,102,241,.4);border-radius:20px;padding:22px;max-width:260px}.badge{display:inline-block;padding:4px 10px;border-radius:99px;background:rgba(99,102,241,.2);color:#a5b4fc;font-size:11px;font-weight:700;margin-bottom:10px}h3{margin:0 0 8px;font-size:16px}p{margin:0;font-size:12.5px;color:#94a3b8;line-height:1.6}</style></head><body><div class="card"><div class="badge">React / Vite / AI Studio</div><h3>${(appName || 'Vite Project').replace(/</g, '&lt;')}</h3><p>${entries.length} source files ready. Node.js 20 will compile dist/ automatically during Cloud APK/AAB build.</p></div></body></html>`;
  }
  const entry = entries.find((x) => x.path === entryPath) || entries[0];
  if (!entry) return '<!doctype html><html><body>Empty ZIP</body></html>';
  const mime: Record<string, string> = {
    css: 'text/css',
    js: 'application/javascript',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    json: 'application/json',
    txt: 'text/plain',
    woff: 'font/woff',
    woff2: 'font/woff2',
    mp3: 'audio/mpeg',
    wav: 'audio/wav',
    mp4: 'video/mp4',
  };
  const dMap: Record<string, string> = {};
  for (const it of entries) {
    const ext = it.path.split('.').pop()?.toLowerCase() || '';
    const u = `data:${mime[ext] || 'application/octet-stream'};base64,${u8ToBase64(it.data)}`;
    dMap[it.path] = u;
    dMap['./' + it.path] = u;
  }
  let html = new TextDecoder('utf-8').decode(entry.data);
  for (const [k, v] of Object.entries(dMap)) {
    if (k === entry.path || k === './' + entry.path) continue;
    html = html.split('"' + k + '"').join('"' + v + '"').split("'" + k + "'").join("'" + v + "'");
  }
  return html;
}

export const PhonePreview: React.FC<PhonePreviewProps> = ({
  state,
  zipEntries,
  zipEntryHtml,
  isViteProject,
  reloadNonce,
  onReload,
  fullscreen,
  onToggleFullscreen,
  buildingOverlay,
  uiLang = 'ar',
  labels,
}) => {
  const [simSplash, setSimSplash] = useState(false);
  const [internalFs, setInternalFs] = useState(false);
  const isFullscreen = fullscreen !== undefined ? fullscreen : internalFs;

  const setFullscreenState = (next: boolean) => {
    if (onToggleFullscreen) onToggleFullscreen(next);
    else setInternalFs(next);
  };

  const srcDoc = useMemo(() => {
    let rawHtml = '';
    const activeUiLang = uiLang || 'ar';
    if (state.builderMode === 'nocode' || state.builderMode === 'url') {
      rawHtml = compileNoCodeToHtml(
        state.noCode,
        state.brandColor,
        state.appName || 'App',
        activeUiLang
      );
    } else if (state.sourceLang === 'zip' && zipEntries) {
      rawHtml = buildZipPreviewHtml(zipEntries, zipEntryHtml, isViteProject, state.appName);
    } else if (state.sourceLang === 'demo') {
      rawHtml = getTemplateHtml(state.templateKey || 'quran', activeUiLang);
    } else {
      rawHtml = compileToHtml(state.sourceLang, state.sourceCode, state.appName || 'App');
    }
    return injectPreviewConsoleHook(rawHtml);
  }, [state.builderMode, state.noCode, state.brandColor, state.sourceLang, state.sourceCode, state.appName, state.templateKey, zipEntries, zipEntryHtml, isViteProject, uiLang]);

  const iconSvg = useMemo(
    () =>
      buildIconSvg({
        size: 72,
        col: state.brandColor,
        sym: state.selectedSymbol,
        grad: state.gradStyle,
        img: state.uploadedIconDataUrl,
        name: state.appName,
      }),
    [state.brandColor, state.selectedSymbol, state.gradStyle, state.uploadedIconDataUrl, state.appName]
  );

  const splashDurationMs = useMemo(() => {
    const val = parseFloat(state.splashDuration || '1.5');
    return Number.isFinite(val) ? Math.max(800, Math.round(val * 1000)) : 1500;
  }, [state.splashDuration]);

  const triggerSplashTest = () => {
    onReload();
    if (state.enableSplash) {
      setSimSplash(true);
      setTimeout(() => setSimSplash(false), splashDurationMs);
    }
  };

  const animClass =
    state.splashAnimation === 'bounce'
      ? 'animate-bounce'
      : state.splashAnimation === 'slide'
        ? 'translate-y-0 transition-transform duration-500'
        : 'animate-pulse';

  const splashOverlay = simSplash && state.enableSplash && (
    <div
      style={{ backgroundColor: state.splashBgColor }}
      className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300"
    >
      {state.splashShowLogo && (
        <div className={animClass} dangerouslySetInnerHTML={{ __html: iconSvg }} />
      )}
      {state.splashTagline?.trim() && (
        <p className="mt-4 text-xs font-bold text-white/90 tracking-wide">
          {state.splashTagline}
        </p>
      )}
      {state.splashShowSpinner && (
        <div className="mt-6 w-5 h-5 rounded-full border-2 border-white/25 border-t-white animate-spin" />
      )}
    </div>
  );

  const buildProgress = Math.max(8, Math.min(100, buildingOverlay?.progress ?? 65));
  const isArabicDoc = state.noCode?.pages ? /^[\u0600-\u06FF]/.test(buildingOverlay?.title || '') : false;
  const activeBuildOverlay = buildingOverlay?.active && (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center px-5 text-center bg-slate-950/88 backdrop-blur-md text-white transition-opacity duration-200">
      <div className="relative w-14 h-14 flex items-center justify-center mb-3.5">
        <span className="absolute inset-0 rounded-2xl border-2 border-indigo-400/35 border-t-indigo-400 animate-spin" />
        <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-white animate-pulse" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
            <path d="M5 19l.9 2.1L8 22l-2.1.9L5 25l-.9-2.1L2 22l2.1-.9L5 19z" transform="translate(0 -3) scale(0.85)" />
          </svg>
        </span>
      </div>
      {buildingOverlay.title && (
        <div className="text-xs font-extrabold text-white leading-snug max-w-[210px] mb-1">
          {buildingOverlay.title}
        </div>
      )}
      <p className="text-[11px] font-semibold text-indigo-200/90 mb-3">
        {isArabicDoc ? 'جاري بناء وتنسيق التطبيق التفاعلي...' : 'Crafting interactive app UI...'}
      </p>
      <div className="w-full max-w-[180px] h-1.5 rounded-full bg-white/15 overflow-hidden">
        <div
          style={{ width: `${buildProgress}%` }}
          className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-violet-400 to-emerald-400 transition-all duration-300"
        />
      </div>
      <span className="mt-1.5 text-[10px] font-mono font-bold text-indigo-300 tabular-nums">
        {buildProgress}%
      </span>
    </div>
  );

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-[70] flex flex-col bg-slate-950 text-white">
        {/* Fixed Fullscreen Top Bar */}
        <div className="shrink-0 h-12 px-3 sm:px-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-3.5 h-3.5" />
            </span>
            <span className="text-xs sm:text-sm font-extrabold truncate">
              {state.appName?.trim() || labels.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {state.enableSplash && (
              <button
                type="button"
                onClick={triggerSplashTest}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-slate-700 bg-slate-800 text-slate-100 hover:border-indigo-500 transition-colors cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Splash</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReload}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border border-slate-700 bg-slate-800 text-slate-100 hover:border-indigo-500 transition-colors cursor-pointer"
              title={labels.reload}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{labels.reload}</span>
            </button>
            <button
              type="button"
              onClick={() => setFullscreenState(false)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>{(labels.exitFullscreen || 'Exit').replace(/^[✕×]\s*/, '')}</span>
            </button>
          </div>
        </div>

        {/* Fullscreen Live App Viewport */}
        <div className="flex-1 min-h-0 w-full relative bg-white overflow-hidden flex flex-col">
          {!state.fullScreen && (
            <AndroidStatusBarStrip
              bgColor={state.enableStatusBarColor ? state.brandColor : '#0f172a'}
            />
          )}
          <div className="flex-1 min-h-0 w-full relative">
            <iframe
              key={`fs-${reloadNonce}`}
              title="Fullscreen Android App Preview"
              srcDoc={srcDoc}
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
              style={{
                pointerEvents: 'auto',
                touchAction: 'manipulation',
                transform: 'scale(1)',
                transformOrigin: 'top center',
              }}
              className="w-full h-full border-0 block"
            />
            {splashOverlay}
            {activeBuildOverlay}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lg:sticky lg:top-20 flex flex-col items-center w-full">
      {/* Compact Preview Toolbar */}
      <div className="w-full max-w-[310px] flex items-center justify-between gap-1.5 mb-2.5">
        <span className="text-xs font-bold text-slate-600 dark:text-slate-300 truncate">
          {labels.title}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {state.enableSplash && (
            <button
              type="button"
              onClick={triggerSplashTest}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500 transition-colors cursor-pointer"
            >
              <Smartphone className="w-3 h-3" />
              <span>Splash</span>
            </button>
          )}
          <button
            type="button"
            onClick={onReload}
            title={labels.reload}
            aria-label={labels.reload}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500 transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3 h-3" />
            <span className="hidden sm:inline">{labels.reload}</span>
          </button>
          <button
            type="button"
            onClick={() => setFullscreenState(true)}
            title={labels.fullscreen || 'Fullscreen'}
            aria-label={labels.fullscreen || 'Fullscreen'}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border border-indigo-500/40 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20 transition-colors cursor-pointer shrink-0"
          >
            <Maximize2 className="w-3 h-3" />
            <span>{labels.fullscreen || 'Fullscreen'}</span>
          </button>
        </div>
      </div>

      {/* Balanced Proportioned Device Frame (9:18 full-height scaled preview) */}
      <div className="w-full max-w-[265px] sm:max-w-[285px] bg-slate-950 rounded-[36px] p-2.5 border-[3px] border-slate-700/90 shadow-2xl flex flex-col relative">
        <div className="w-2.5 h-2.5 rounded-full bg-slate-950 border-2 border-slate-700 absolute top-[14px] left-1/2 -translate-x-1/2 z-20" />

        <div className="w-full aspect-[9/18] rounded-[26px] overflow-hidden bg-white flex flex-col relative">
          {!state.fullScreen && (
            <AndroidStatusBarStrip
              compact
              bgColor={state.enableStatusBarColor ? state.brandColor : '#0f172a'}
            />
          )}
          <div className="flex-1 min-h-0 bg-white overflow-hidden relative">
            <iframe
              key={reloadNonce}
              title="Live Android App Preview"
              srcDoc={srcDoc}
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
              style={{
                pointerEvents: 'auto',
                touchAction: 'manipulation',
                position: 'absolute',
                top: 0,
                left: '50%',
                width: '181.82%',
                height: '181.82%',
                transform: 'translateX(-50%) scale(0.55)',
                transformOrigin: 'top center',
              }}
              className="border-0 block"
            />
            {splashOverlay}
            {activeBuildOverlay}
          </div>
        </div>

        <div className="w-24 h-1 rounded-full bg-slate-600 mx-auto mt-2 mb-0.5 shrink-0" />
      </div>
    </div>
  );
};
