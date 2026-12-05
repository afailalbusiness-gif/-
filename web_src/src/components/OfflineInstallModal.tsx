import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CloudUpload,
  Download,
  ExternalLink,
  FileArchive,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { StudioProjectState, UiLang } from '../types';
import { useBodyScrollLock } from '../utils/scrollLock';
import { buildIconSvg } from '../utils/iconEngine';
import {
  activateDynamicPwaRuntime,
  BeforeInstallPromptEvent,
  exportPwaZipArchive,
  GeneratedPwaBundle,
  generatePwaBundle,
} from '../utils/pwaGenerator';

interface OfflineInstallModalProps {
  open: boolean;
  onClose: () => void;
  project: StudioProjectState;
  currentHtml: string;
  uiLang: UiLang;
  deferredInstallPrompt: BeforeInstallPromptEvent | null;
  onConsumeInstallPrompt: () => void;
  onToast: (msg: string) => void;
  onOpenCloudBuild?: () => void;
}

export const OfflineInstallModal: React.FC<OfflineInstallModalProps> = ({
  open,
  onClose,
  project,
  currentHtml,
  uiLang,
  deferredInstallPrompt,
  onConsumeInstallPrompt,
  onToast,
  onOpenCloudBuild,
}) => {
  const [busyMode, setBusyMode] = useState<'launch' | 'zip' | null>(null);
  const [standaloneHtml, setStandaloneHtml] = useState<string | null>(null);
  const [activeBundle, setActiveBundle] = useState<GeneratedPwaBundle | null>(null);
  const [showHomeScreenSteps, setShowHomeScreenSteps] = useState(false);

  useBodyScrollLock(open || standaloneHtml !== null);

  const isAr = uiLang === 'ar' || uiLang === 'ur';
  const appTitle = (project.appName || '').trim() || (isAr ? 'تطبيقي المستقل' : 'My Standalone App');
  const isIOS =
    typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent || '');

  const iconSvg = useMemo(
    () =>
      buildIconSvg({
        size: 56,
        col: project.brandColor || '#6366f1',
        sym: project.selectedSymbol,
        grad: project.gradStyle,
        img: project.uploadedIconDataUrl,
        name: appTitle,
      }),
    [project.brandColor, project.selectedSymbol, project.gradStyle, project.uploadedIconDataUrl, appTitle]
  );

  if (!open && standaloneHtml === null) return null;

  const triggerNativeInstallPrompt = async (): Promise<boolean> => {
    if (!deferredInstallPrompt) return false;
    try {
      await deferredInstallPrompt.prompt();
      const { outcome } = await deferredInstallPrompt.userChoice;
      onConsumeInstallPrompt();
      if (outcome === 'accepted') {
        onToast(isAr ? 'تمت إضافة التطبيق إلى الشاشة الرئيسية بنجاح!' : 'App installed to Home Screen!');
        return true;
      }
    } catch {
      // Prompt dismissed or unsupported in current context
    }
    return false;
  };

  const handleLaunchAndInstall = async () => {
    setBusyMode('launch');
    try {
      const bundle = await generatePwaBundle(project, currentHtml, uiLang);
      await activateDynamicPwaRuntime(bundle);
      setActiveBundle(bundle);

      const blob = new Blob([bundle.standaloneRunnerHtml], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const newWin = window.open(blobUrl, '_blank');
      if (!newWin) {
        // Fallback if popup blocked: set standaloneHtml inline
        setStandaloneHtml(bundle.standaloneRunnerHtml);
      } else {
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      }

      const prompted = await triggerNativeInstallPrompt();
      if (!prompted) {
        setShowHomeScreenSteps(true);
      }

      onToast(
        isAr
          ? '✓ تم تجهيز وتشغيل التطبيق المستقل في نافذة جديدة (جاهز 100% أوفلاين)!'
          : '✓ Standalone PWA launched in new tab (100% offline ready)!'
      );
    } catch {
      onToast(isAr ? 'تعذر تشغيل وضع PWA، حاول مرة أخرى.' : 'Failed to launch standalone PWA mode.');
    } finally {
      setBusyMode(null);
    }
  };

  const handleDownloadPwaZip = async () => {
    setBusyMode('zip');
    try {
      const bundle = await generatePwaBundle(project, currentHtml, uiLang);
      const { fileName, sizeKb } = await exportPwaZipArchive(bundle);
      onToast(
        isAr
          ? `تم تنزيل حزمة PWA كاملة (${fileName} · ${sizeKb} KB)`
          : `Complete PWA bundle downloaded (${fileName} · ${sizeKb} KB)`
      );
    } catch {
      onToast(isAr ? 'تعذر إنشاء حزمة PWA المضغوطة.' : 'Failed to generate PWA ZIP package.');
    } finally {
      setBusyMode(null);
    }
  };

  if (standaloneHtml !== null) {
    return (
      <div className="fixed inset-0 z-[95] bg-slate-950 flex flex-col">
        {/* Minimal Standalone Top Control Bar */}
        <div
          style={{ borderBottomColor: `${project.brandColor || '#6366f1'}33` }}
          className="px-3 sm:px-4 py-2.5 bg-slate-900/95 border-b flex flex-wrap items-center justify-between gap-2 shrink-0"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-8 h-8 rounded-xl overflow-hidden shrink-0 shadow-sm"
              dangerouslySetInnerHTML={{ __html: iconSvg }}
            />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-white truncate">{appTitle}</div>
              <div className="text-[10.5px] font-semibold text-emerald-400 flex items-center gap-1">
                <WifiOff className="w-3 h-3 shrink-0" />
                <span>{isAr ? 'وضع PWA المستقل · جاهز للعمل بدون إنترنت' : 'Standalone PWA · Offline Ready'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={async () => {
                const ok = await triggerNativeInstallPrompt();
                if (!ok) setShowHomeScreenSteps((s) => !s);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? 'تثبيت على الشاشة الرئيسية' : 'Add to Home Screen'}</span>
            </button>

            {activeBundle && (
              <button
                type="button"
                onClick={async () => {
                  const { fileName } = await exportPwaZipArchive(activeBundle);
                  onToast(isAr ? `تم تنزيل ${fileName}` : `Downloaded ${fileName}`);
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold cursor-pointer transition-colors"
              >
                <FileArchive className="w-3.5 h-3.5 shrink-0" />
                <span>.zip</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setStandaloneHtml(null);
                setShowHomeScreenSteps(false);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-rose-600/20 hover:border-rose-500/50 text-slate-200 hover:text-rose-300 text-xs font-bold cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? 'إغلاق' : 'Close'}</span>
            </button>
          </div>
        </div>

        {/* One-Tap Home Screen Install Banner (for browsers/iOS/iframe when automatic prompt needs user menu gesture) */}
        {showHomeScreenSteps && (
          <div className="px-3 sm:px-4 py-2.5 bg-indigo-950/90 border-b border-indigo-500/30 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-100">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Smartphone className="w-4 h-4 text-indigo-300 shrink-0" />
              <span className="leading-relaxed">
                {deferredInstallPrompt
                  ? isAr
                    ? 'متصفحك يدعم التثبيت المباشر! اضغط زر "تثبيت على الشاشة الرئيسية" أعلاه لإضافته بلمسة واحدة.'
                    : 'Direct install is ready! Tap "Add to Home Screen" above to install in one tap.'
                  : isIOS
                    ? isAr
                      ? 'على آيفون/آيباد: اضغط زر المشاركة (Share) في Safari ثم اختر "إضافة إلى الشاشة الرئيسية (Add to Home Screen)".'
                      : 'On iOS Safari: tap Share then choose "Add to Home Screen".'
                    : isAr
                      ? 'للتثبيت كأيقونة مستقلة من متصفح الهاتف: افتح قائمة المتصفح (⋮) واختر "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".'
                      : 'In mobile browser menu (⋮), tap "Install app" or "Add to Home screen" to launch standalone.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowHomeScreenSteps(false)}
              aria-label="Hide instructions"
              className="p-1 rounded-lg text-indigo-300 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Standalone App Viewport */}
        <iframe
          title={appTitle}
          srcDoc={standaloneHtml}
          sandbox="allow-scripts allow-forms allow-modals allow-popups allow-downloads allow-same-origin"
          allow="microphone; camera; geolocation; autoplay"
          className="flex-1 w-full h-full border-0 bg-white dark:bg-slate-950"
        />
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[85] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/70">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Smartphone className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                {isAr
                  ? 'تثبيت كتطبيق مستقل (PWA - بدون إنترنت)'
                  : 'Install as Standalone App (Offline PWA)'}
              </h3>
              <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-bold truncate">
                {isAr
                  ? 'أيقونة مستقلة وملء الشاشة دون الحاجة لحساب GitHub'
                  : 'Standalone home screen icon & fullscreen without GitHub'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-rose-500 flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[78dvh] overflow-y-auto overscroll-contain">
          {/* Dynamic App Identity Preview */}
          <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-2xl overflow-hidden shrink-0 shadow-md"
              dangerouslySetInnerHTML={{ __html: iconSvg }}
            />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{appTitle}</div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  <span>Manifest + SW</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25">
                  <WifiOff className="w-3 h-3 shrink-0" />
                  <span>{isAr ? 'يعمل 100% أوفلاين' : '100% Offline'}</span>
                </span>
                <span
                  style={{ backgroundColor: project.brandColor || '#6366f1' }}
                  className="w-3.5 h-3.5 rounded-full border border-white/40 shadow-xs inline-block"
                  title={project.brandColor}
                />
              </div>
            </div>
          </div>

          {/* Primary Action: Launch & Install Standalone PWA */}
          <button
            type="button"
            onClick={handleLaunchAndInstall}
            disabled={busyMode !== null}
            className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-600 hover:brightness-105 disabled:opacity-60 text-white shadow-lg shadow-indigo-600/25 flex items-center justify-between gap-3 transition-all active:scale-[0.99] cursor-pointer text-start"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Play className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold">
                  {busyMode === 'launch'
                    ? isAr
                      ? 'جارٍ تجهيز التطبيق...'
                      : 'Preparing Standalone App...'
                    : isAr
                      ? 'تشغيل وتثبيت التطبيق الآن'
                      : 'Launch & Install App Now'}
                </div>
                <div className="text-[11px] font-medium text-white/85 leading-snug mt-0.5">
                  {isAr
                    ? 'يضبط Web App Manifest و Service Worker ويفتح التطبيق بوضع مستقل وملء الشاشة'
                    : 'Activates Web App Manifest & Service Worker and launches fullscreen standalone mode'}
                </div>
              </div>
            </div>
            <ExternalLink className="w-4 h-4 shrink-0 opacity-85" />
          </button>

          {/* Secondary Action: Download Complete PWA ZIP Package */}
          <button
            type="button"
            onClick={handleDownloadPwaZip}
            disabled={busyMode !== null}
            className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-105 disabled:opacity-60 text-white shadow-md shadow-emerald-600/20 flex items-center justify-between gap-3 transition-all active:scale-[0.99] cursor-pointer text-start"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <FileArchive className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-extrabold">
                  {busyMode === 'zip'
                    ? isAr
                      ? 'جارٍ ضغط حزمة PWA...'
                      : 'Packaging PWA ZIP...'
                    : isAr
                      ? 'تنزيل حزمة PWA كاملة (.zip)'
                      : 'Download Complete PWA Bundle (.zip)'}
                </div>
                <div className="text-[11px] font-medium text-white/85 leading-snug mt-0.5">
                  {isAr
                    ? 'يحتوي على index.html + manifest.json + sw.js + الأيقونات (192 / 512 / Apple) جاهز للاستضافة'
                    : 'Includes index.html + manifest.json + sw.js + icons ready for instant hosting'}
                </div>
              </div>
            </div>
            <Download className="w-4 h-4 shrink-0 opacity-85" />
          </button>

          {/* Checklist / Package Contents */}
          <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-2">
            <div className="text-xs font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{isAr ? 'محتويات التثبيت التلقائي المستقل' : 'Included Standalone PWA Engine'}</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-medium">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>manifest.json (Standalone)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <WifiOff className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>sw.js (100% Offline Cache)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                <span>{isAr ? 'تثبيت للشاشة الرئيسية' : 'Home Screen Install'}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>192px & 512px PNG Icons</span>
              </div>
            </div>
          </div>

          {/* Clarification Notice: Google Play APK / AAB vs PWA */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {isAr ? 'هل تحتاج ملف APK / AAB لمتجر Google Play؟' : 'Need official APK / AAB for Google Play?'}
              </div>
              <div className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {isAr
                  ? 'استخدم زر «إنشاء تطبيق المتجر» الأخضر للبناء السحابي عبر GitHub Actions / GitLab CI.'
                  : 'Use the green "Build Store App" button for GitHub Actions / GitLab CI cloud builds.'}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCloudBuild?.();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <CloudUpload className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? 'إنشاء APK / AAB' : 'Build APK / AAB'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
