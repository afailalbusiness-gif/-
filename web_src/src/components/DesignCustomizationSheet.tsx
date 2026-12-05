import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  CheckSquare,
  Code2,
  Eye,
  EyeOff,
  FlaskConical,
  Lightbulb,
  Maximize2,
  Minimize2,
  Moon,
  Palette,
  PanelBottom,
  Smartphone,
  Sparkles,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import {
  NoCodeButtonAnimation,
  NoCodeButtonStyle,
  NoCodeConfig,
  NoCodeCornerRadius,
  NoCodeFontStyle,
  NoCodeNavStyle,
  NoCodePageBtnStyle,
  NoCodeThemeMode,
  NoCodeWebNavStyle,
  UiLang,
} from '../types';
import { APP_COLOR_PALETTES, compileNoCodeToHtml } from '../utils/noCodeCompiler';
import {
  PRO_APP_IDEAS,
  ProAppIdeaItem,
  SmartIdeaIconKey,
} from '../utils/smartAppGenerator';
import { injectPreviewConsoleHook } from '../templates';
import { SlidingSegmentedControl } from './SlidingSegmentedControl';
import { AndroidStatusBarStrip } from './PhonePreview';
import { useBodyScrollLock } from '../utils/scrollLock';

interface DesignCustomizationSheetProps {
  open: boolean;
  onClose: () => void;
  noCode: NoCodeConfig;
  brandColor: string;
  appName?: string;
  fullScreen: boolean;
  enableStatusBarColor?: boolean;
  livePreviewHtml?: string;
  uiLang: UiLang;
  initialTab?: 'ideas' | 'design';
  onSelectProIdea?: (idea: ProAppIdeaItem) => void;
  onUpdateNoCode: <K extends keyof NoCodeConfig>(key: K, val: NoCodeConfig[K]) => void;
  onChangeBrandColor: (hex: string) => void;
  onChangeFullScreen: (next: boolean) => void;
  onOpenCustomColorPicker: () => void;
  labels: {
    ncNavStyle: string;
    ncNavBar: string;
    ncNavPills: string;
    ncNavTabs: string;
    ncPageBtnStyleLbl?: string;
    ncStylePill?: string;
    ncPageBtnRounded?: string;
    ncStyleGlass?: string;
    ncStyleOutlined?: string;
    ncStyleGrid?: string;
    ncStyleCircular?: string;
    ncStyleList?: string;
    ncWebNavShapeLbl?: string;
    ncWebNavBar?: string;
    ncWebNavPills?: string;
    ncWebNavFloating?: string;
  };
}

const IDEA_ICON_MAP: Record<SmartIdeaIconKey, React.ComponentType<{ className?: string }>> = {
  book: BookOpen,
  code: Code2,
  check: CheckSquare,
};

export const DesignCustomizationSheet: React.FC<DesignCustomizationSheetProps> = ({
  open,
  onClose,
  noCode,
  brandColor,
  appName,
  fullScreen,
  enableStatusBarColor = true,
  livePreviewHtml,
  uiLang,
  initialTab = 'design',
  onSelectProIdea,
  onUpdateNoCode,
  onChangeBrandColor,
  onChangeFullScreen,
  onOpenCustomColorPicker,
  labels,
}) => {
  const [activeTab, setActiveTab] = useState<'ideas' | 'design'>(initialTab);
  const [miniPreviewVisible, setMiniPreviewVisible] = useState<boolean>(true);

  useBodyScrollLock(open);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab || 'design');
    }
  }, [open, initialTab]);

  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const effectivePreviewDoc = useMemo(() => {
    const raw =
      livePreviewHtml && livePreviewHtml.trim().length > 0
        ? livePreviewHtml
        : compileNoCodeToHtml(noCode, brandColor, appName || 'App Preview', uiLang);
    return injectPreviewConsoleHook(raw);
  }, [livePreviewHtml, noCode, brandColor, appName, uiLang]);

  if (!open) return null;

  const isArOrUr = uiLang === 'ar' || uiLang === 'ur';
  const activeAccentHex = brandColor || '#2563EB';
  const activeHexNorm = activeAccentHex.trim().toUpperCase();
  const isOledAccent = activeHexNorm === '#09090B';

  const miniBarStyle: React.CSSProperties = isOledAccent
    ? { backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.35)' }
    : { backgroundColor: activeAccentHex };
  const miniOutlineStyle: React.CSSProperties = {
    borderColor: isOledAccent ? '#a1a1aa' : activeAccentHex,
  };
  const currentCorner = noCode.cornerRadius || 'soft';
  const previewCornerCls =
    currentCorner === 'sharp' ? 'rounded-md' : currentCorner === 'pill' ? 'rounded-full' : 'rounded-lg';

  return (
    <div
      className="fixed inset-0 z-[75] bg-slate-950/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isArOrUr ? 'اقتراحات وتخصيص مظهر التطبيق' : 'App Design & Suggestions'}
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full sm:max-w-2xl max-h-[92dvh] rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Drag Handle (Mobile) */}
        <div className="sm:hidden pt-2 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Sticky Sheet Header */}
        <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-500/30">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                {isArOrUr ? 'اقتراحات وتخصيص التصميم المباشر' : 'Live Design Studio & Templates'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isArOrUr
                  ? 'عدّل الألوان والشريط العلوي والسفلي وشاهد النتيجة فوراً'
                  : 'Tune colors, status bar, nav bar and watch live preview update'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setMiniPreviewVisible((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-indigo-500/35 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-[11px] font-bold cursor-pointer"
            >
              {miniPreviewVisible ? <Minimize2 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{isArOrUr ? (miniPreviewVisible ? 'طي المعاينة' : 'المعاينة') : miniPreviewVisible ? 'Hide Preview' : 'Preview'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isArOrUr ? 'إغلاق' : 'Close'}
              className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-500 flex items-center justify-center cursor-pointer shrink-0 transition-colors active:scale-95"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Always-Visible Floating Live Mini Preview Inside Sheet */}
        {miniPreviewVisible && (
          <div className="px-3.5 py-2.5 bg-slate-950 border-b border-slate-800 flex items-center justify-center shrink-0">
            <div className="w-full max-w-[300px] rounded-2xl border-2 border-slate-700 bg-slate-900 p-1.5 shadow-xl">
              <div className="flex items-center justify-between px-2 pb-1 text-[10px] font-bold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>{isArOrUr ? 'معاينة حية فورية' : 'Live Floating Preview'}</span>
                </span>
                <span className="text-[9.5px] font-mono text-slate-400">
                  {fullScreen
                    ? isArOrUr ? 'ملء الشاشة' : 'Fullscreen'
                    : isArOrUr ? 'شريط الحالة مفعل' : 'Status Bar On'}
                </span>
              </div>
              <div className="w-full h-[178px] rounded-xl overflow-hidden bg-white flex flex-col relative border border-slate-800">
                {!fullScreen && (
                  <AndroidStatusBarStrip
                    compact
                    bgColor={enableStatusBarColor ? activeAccentHex : '#0f172a'}
                  />
                )}
                <div className="flex-1 min-h-0 relative overflow-hidden">
                  <iframe
                    title="Design Sheet Live Preview"
                    srcDoc={effectivePreviewDoc}
                    sandbox="allow-scripts allow-same-origin allow-forms"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: '50%',
                      width: '200%',
                      height: '200%',
                      transform: 'translateX(-50%) scale(0.5)',
                      transformOrigin: 'top center',
                      pointerEvents: 'auto',
                    }}
                    className="border-0 block"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Two Top Navigation Tabs: Design & 3 Templates */}
        <div className="px-4 pt-2.5 pb-2 shrink-0 bg-slate-50/70 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
          <SlidingSegmentedControl<'ideas' | 'design'>
            value={activeTab}
            onChange={(t) => setActiveTab(t)}
            ariaLabel={isArOrUr ? 'تبويبات التخصيص والقوالب' : 'Customization & Templates Tabs'}
            buttonClassName="!py-2 !text-xs font-extrabold"
            options={[
              {
                value: 'design',
                label: isArOrUr ? 'تخصيص الشكل والواجهة' : 'Customize Appearance',
                icon: <Palette className="w-3.5 h-3.5 shrink-0 text-indigo-500" />,
                pillClassName: 'bg-indigo-600 text-white shadow-sm',
              },
              {
                value: 'ideas',
                label: isArOrUr ? '3 قوالب جاهزة أوفلاين' : '3 Offline App Templates',
                icon: <Lightbulb className="w-3.5 h-3.5 shrink-0 text-amber-500" />,
                pillClassName: 'bg-indigo-600 text-white shadow-sm',
              },
            ]}
          />
        </div>

        {/* Scrollable Container */}
        <div
          style={{ overscrollBehavior: 'contain', touchAction: 'pan-y' }}
          className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-3.5 sm:p-4 space-y-4 pb-[max(1.25rem,env(safe-area-inset-bottom,16px))]"
        >
          {activeTab === 'ideas' ? (
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-500/15 via-indigo-500/10 to-emerald-500/10 flex items-start gap-2.5 shadow-xs">
                <span className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                  <FlaskConical className="w-4 h-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold text-amber-800 dark:text-amber-300">
                    {isArOrUr
                      ? '3 تطبيقات متقنة وجاهزة 100% بدون إنترنت'
                      : '3 Polished 100%-Offline App Templates'}
                  </div>
                  <div className="text-[11px] text-slate-700 dark:text-slate-300 leading-relaxed mt-1">
                    {isArOrUr
                      ? 'اختر أياً من التطبيقات الثلاثة المتكاملة ليتم تحميله مباشرة في المعاينة الحية وتخصيصه بالهوية اللونية.'
                      : 'Tap any of the 3 curated offline-ready apps to load it immediately into Live Preview and customize its colors.'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {PRO_APP_IDEAS.map((idea, idx) => {
                  const IdeaIcon = IDEA_ICON_MAP[idea.iconKey] || Sparkles;
                  return (
                    <button
                      key={idea.id}
                      type="button"
                      onClick={() => {
                        onSelectProIdea?.(idea);
                        onClose();
                      }}
                      className="p-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 hover:border-indigo-500/70 hover:bg-indigo-500/5 text-start flex items-start gap-3 transition-all duration-200 active:scale-[0.98] cursor-pointer group shadow-xs"
                    >
                      <span
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${idea.accent}`}
                      >
                        <IdeaIcon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                            {idx + 1}. {isArOrUr ? idea.titleAr : idea.titleEn}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 shrink-0">
                            <span>{isArOrUr ? 'أوفلاين 100%' : '100% Offline'}</span>
                          </span>
                        </div>
                        <p className="text-[11.5px] text-slate-600 dark:text-slate-400 leading-relaxed mt-1">
                          {isArOrUr ? idea.summaryAr : idea.summaryEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* 1. Top Status Bar & Bottom Nav Visibility Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/60 p-3 space-y-2">
                  <div className="text-[11.5px] font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Maximize2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>{isArOrUr ? 'شريط الحالة والإشعارات العلوي' : 'Top System Status Bar'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onChangeFullScreen(false)}
                      className={`px-2.5 py-2 rounded-xl border text-[10.5px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                        !fullScreen
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Eye className="w-3 h-3 shrink-0" />
                      <span>{isArOrUr ? 'إظهار الشريط' : 'Show Bar'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeFullScreen(true)}
                      className={`px-2.5 py-2 rounded-xl border text-[10.5px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                        fullScreen
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <EyeOff className="w-3 h-3 shrink-0" />
                      <span>{isArOrUr ? 'إخفاء (ملء الشاشة)' : 'Hide (Fullscreen)'}</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/60 p-3 space-y-2">
                  <div className="text-[11.5px] font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <PanelBottom className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{isArOrUr ? 'شريط التنقل السفلي للتطبيق' : 'App Bottom Navigation Bar'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateNoCode('showBottomNav', true)}
                      className={`px-2.5 py-2 rounded-xl border text-[10.5px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                        noCode.showBottomNav !== false
                          ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Eye className="w-3 h-3 shrink-0" />
                      <span>{isArOrUr ? 'إظهار السفلي' : 'Show Bottom'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateNoCode('showBottomNav', false)}
                      className={`px-2.5 py-2 rounded-xl border text-[10.5px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-all ${
                        noCode.showBottomNav === false
                          ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <EyeOff className="w-3 h-3 shrink-0" />
                      <span>{isArOrUr ? 'إخفاء السفلي' : 'Hide Bottom'}</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. 8 Color Identities + Custom Color Picker */}
              <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/60 p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Palette className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span>{isArOrUr ? 'الهوية اللونية (8 ألوان متناسقة + مخصص)' : 'Color Identity (8 Palettes + Custom)'}</span>
                  </span>
                  <span className="text-[10.5px] font-mono font-bold text-slate-500 dark:text-slate-400" dir="ltr">
                    {activeHexNorm}
                  </span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5 overscroll-contain">
                  {APP_COLOR_PALETTES.map((pal) => {
                    const isSelected = activeHexNorm === pal.hex.toUpperCase();
                    const isOled = pal.hex.toUpperCase() === '#09090B';
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() => onChangeBrandColor(pal.hex)}
                        className={`shrink-0 flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-[11px] font-bold transition-all duration-200 active:scale-95 cursor-pointer ${
                          isSelected
                            ? 'border-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm ring-2 ring-indigo-500/25'
                            : 'border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: pal.hex }}
                          className={`w-4 h-4 rounded-full shrink-0 flex items-center justify-center shadow-xs ${
                            isOled ? 'border border-slate-400/70' : 'border border-white/30'
                          }`}
                        >
                          {isSelected && <Check className="w-2.5 h-2.5 text-white drop-shadow" />}
                        </span>
                        <span className="whitespace-nowrap">{isArOrUr ? pal.nameAr : pal.nameEn}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={onOpenCustomColorPicker}
                    className="shrink-0 flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-dashed border-indigo-400/70 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-bold transition-all active:scale-95 cursor-pointer"
                  >
                    <span
                      style={{
                        background:
                          'conic-gradient(from 0deg, #ef4444, #f59e0b, #10b981, #06b6d4, #6366f1, #ec4899, #ef4444)',
                      }}
                      className="w-4 h-4 rounded-full shrink-0 border border-white/40 shadow-xs"
                    />
                    <span className="whitespace-nowrap">{isArOrUr ? 'لون مخصص' : 'Custom'}</span>
                  </button>
                </div>
              </div>

              {/* 3. Theme Mode & Corner Radius */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="text-[11.5px] font-extrabold text-slate-700 dark:text-slate-200 mb-1.5">
                    {isArOrUr ? 'مظهر التطبيق (نهاري / ليلي):' : 'App Theme Mode:'}
                  </div>
                  <SlidingSegmentedControl<NoCodeThemeMode>
                    value={noCode.themeMode || 'dark'}
                    onChange={(v) => onUpdateNoCode('themeMode', v)}
                    ariaLabel={isArOrUr ? 'مظهر التطبيق' : 'App Theme Mode'}
                    options={[
                      {
                        value: 'light',
                        label: isArOrUr ? 'نهاري' : 'Light',
                        icon: <Sun className="w-3.5 h-3.5 shrink-0" />,
                      },
                      {
                        value: 'dark',
                        label: isArOrUr ? 'ليلي' : 'Dark',
                        icon: <Moon className="w-3.5 h-3.5 shrink-0" />,
                      },
                      {
                        value: 'auto',
                        label: isArOrUr ? 'تلقائي' : 'Auto',
                        icon: <Smartphone className="w-3.5 h-3.5 shrink-0" />,
                      },
                    ]}
                  />
                </div>

                <div>
                  <div className="text-[11.5px] font-extrabold text-slate-700 dark:text-slate-200 mb-1.5">
                    {isArOrUr ? 'استدارة الحواف:' : 'Corner Radius:'}
                  </div>
                  <SlidingSegmentedControl<NoCodeCornerRadius>
                    value={noCode.cornerRadius || 'soft'}
                    onChange={(v) => onUpdateNoCode('cornerRadius', v)}
                    ariaLabel={isArOrUr ? 'استدارة الحواف' : 'Corner Radius'}
                    options={[
                      {
                        value: 'sharp',
                        label: isArOrUr ? 'حادة' : 'Sharp',
                        icon: <span className="w-3 h-3 rounded-[3px] border-2 border-current inline-block shrink-0" />,
                      },
                      {
                        value: 'soft',
                        label: isArOrUr ? 'متوازنة' : 'Soft',
                        icon: <span className="w-3 h-3 rounded-md border-2 border-current inline-block shrink-0" />,
                      },
                      {
                        value: 'pill',
                        label: isArOrUr ? 'كبسولية' : 'Pill',
                        icon: <span className="w-3.5 h-3 rounded-full border-2 border-current inline-block shrink-0" />,
                      },
                    ]}
                  />
                </div>
              </div>

              {/* 4. Typography & Button Animation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="text-[11.5px] font-extrabold text-slate-700 dark:text-slate-200 mb-1.5">
                    {isArOrUr ? 'نوع الخط:' : 'Typography:'}
                  </div>
                  <SlidingSegmentedControl<NoCodeFontStyle>
                    value={noCode.fontStyle || 'modern'}
                    onChange={(v) => onUpdateNoCode('fontStyle', v)}
                    ariaLabel={isArOrUr ? 'نوع الخط' : 'Font Style'}
                    options={[
                      { value: 'modern', label: isArOrUr ? 'عصري' : 'Modern' },
                      { value: 'formal', label: isArOrUr ? 'رسمي' : 'Formal' },
                      { value: 'rounded', label: isArOrUr ? 'مستدير' : 'Rounded' },
                    ]}
                  />
                </div>

                <div>
                  <div className="text-[11.5px] font-extrabold text-slate-700 dark:text-slate-200 mb-1.5">
                    {isArOrUr ? 'مؤثرات وحركة الأزرار:' : 'Button Motion:'}
                  </div>
                  <SlidingSegmentedControl<NoCodeButtonAnimation>
                    value={noCode.buttonAnimation || 'static'}
                    onChange={(v) => onUpdateNoCode('buttonAnimation', v)}
                    ariaLabel={isArOrUr ? 'مؤثرات الأزرار' : 'Button Motion'}
                    options={[
                      { value: 'static', label: isArOrUr ? 'ثابت أنيق' : 'Static' },
                      {
                        value: 'pulse',
                        label: isArOrUr ? 'نبض خفيف' : 'Pulse',
                        icon: <Zap className="w-3 h-3 shrink-0" />,
                      },
                      {
                        value: 'gradient',
                        label: isArOrUr ? 'تدرج متحرك' : 'Gradient',
                        icon: <Sparkles className="w-3 h-3 shrink-0" />,
                      },
                    ]}
                  />
                </div>
              </div>

              {/* 5. Visual Style Suggestions for the Active Mode */}
              {noCode.type === 'pages' && (
                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <div className="text-[11.5px] font-extrabold text-slate-700 dark:text-slate-200 mb-2">
                      {labels.ncNavStyle}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          {
                            id: 'bar' as NoCodeNavStyle,
                            label: labels.ncNavBar,
                            preview: (
                              <div className="w-full h-11 rounded-lg bg-slate-900/95 flex flex-col justify-end overflow-hidden border border-slate-700/60">
                                <div className="h-3.5 w-full bg-slate-800 border-t border-slate-700 flex items-center justify-around px-1.5">
                                  <span style={miniBarStyle} className="w-3.5 h-1.5 rounded-sm transition-colors" />
                                  <span className="w-3 h-1.5 rounded-sm bg-slate-500/70" />
                                  <span className="w-3 h-1.5 rounded-sm bg-slate-500/70" />
                                </div>
                              </div>
                            ),
                          },
                          {
                            id: 'pills' as NoCodeNavStyle,
                            label: labels.ncNavPills,
                            preview: (
                              <div className="w-full h-11 rounded-lg bg-slate-900/95 p-1.5 flex flex-col justify-end overflow-hidden border border-slate-700/60">
                                <div className="h-3.5 w-full rounded-full bg-slate-800 border border-slate-700 flex items-center justify-around px-1">
                                  <span style={miniBarStyle} className="w-4 h-2 rounded-full transition-colors" />
                                  <span className="w-3 h-1.5 rounded-full bg-slate-500/70" />
                                  <span className="w-3 h-1.5 rounded-full bg-slate-500/70" />
                                </div>
                              </div>
                            ),
                          },
                          {
                            id: 'tabs' as NoCodeNavStyle,
                            label: labels.ncNavTabs,
                            preview: (
                              <div className="w-full h-11 rounded-lg bg-slate-900/95 flex flex-col justify-start overflow-hidden border border-slate-700/60">
                                <div className="h-3.5 w-full bg-slate-800 border-b border-slate-700 flex items-center justify-around px-1.5">
                                  <span style={miniBarStyle} className="w-4 h-1.5 rounded-sm transition-colors" />
                                  <span className="w-4 h-1.5 rounded-sm bg-slate-500/70" />
                                  <span className="w-4 h-1.5 rounded-sm bg-slate-500/70" />
                                </div>
                              </div>
                            ),
                          },
                        ] as const
                      ).map((opt) => {
                        const active = noCode.navStyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onUpdateNoCode('navStyle', opt.id)}
                            className={`p-2 rounded-xl border text-start flex flex-col gap-1.5 transition-all duration-200 active:scale-95 cursor-pointer ${
                              active
                                ? 'border-indigo-600 bg-indigo-500/10 ring-1 ring-indigo-500/40 shadow-sm'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-indigo-400'
                            }`}
                          >
                            {opt.preview}
                            <div className="flex items-center justify-between gap-1 w-full">
                              <span
                                className={`text-[10.5px] font-bold leading-tight ${
                                  active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {opt.label}
                              </span>
                              {active && <CheckCircle2 className="w-3 h-3 text-indigo-600 shrink-0" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11.5px] font-extrabold text-slate-700 dark:text-slate-200 mb-2">
                      {labels.ncPageBtnStyleLbl || 'نمط الأزرار داخل الصفحات'}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {(
                        [
                          {
                            id: 'pill' as NoCodePageBtnStyle,
                            label: labels.ncStylePill || 'أزرار عريضة ممتلئة',
                            preview: <div style={miniBarStyle} className="h-4 w-full rounded-full transition-colors" />,
                          },
                          {
                            id: 'rounded' as NoCodePageBtnStyle,
                            label: labels.ncPageBtnRounded || 'بطاقة عصرية مستديرة',
                            preview: <div style={miniBarStyle} className={`h-4 w-full ${previewCornerCls} transition-colors`} />,
                          },
                          {
                            id: 'glass' as NoCodePageBtnStyle,
                            label: labels.ncStyleGlass || 'أزرار زجاجية شفافة',
                            preview: (
                              <div className={`h-4 w-full ${previewCornerCls} bg-white/20 border border-white/35 backdrop-blur-sm`} />
                            ),
                          },
                          {
                            id: 'outlined' as NoCodePageBtnStyle,
                            label: labels.ncStyleOutlined || 'أزرار بإطار أنيق',
                            preview: <div style={miniOutlineStyle} className={`h-4 w-full ${previewCornerCls} border-2 bg-transparent transition-colors`} />,
                          },
                        ] as const
                      ).map((preset) => {
                        const active = (noCode.pagesButtonStyle || 'pill') === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => onUpdateNoCode('pagesButtonStyle', preset.id)}
                            className={`p-2 rounded-xl border text-start flex flex-col gap-1.5 transition-all duration-200 active:scale-95 cursor-pointer ${
                              active
                                ? 'border-indigo-600 bg-indigo-500/10 ring-1 ring-indigo-500/40 shadow-sm'
                                : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-indigo-400'
                            }`}
                          >
                            <div className="w-full h-9 px-2 rounded-lg bg-slate-900/90 flex items-center justify-center">
                              {preset.preview}
                            </div>
                            <span
                              className={`text-[10.5px] font-bold leading-tight ${
                                active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {preset.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {noCode.type === 'website' && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-[11.5px] font-extrabold text-slate-700 dark:text-slate-200 mb-2">
                    {labels.ncWebNavShapeLbl || 'شكل شريط التنقل السفلي'}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        {
                          id: 'bar' as NoCodeWebNavStyle,
                          label: labels.ncWebNavBar || 'شريط سفلي كلاسيكي',
                          preview: (
                            <div className="w-full h-11 rounded-lg bg-slate-900/95 flex flex-col justify-end overflow-hidden border border-slate-700/60">
                              <div className="h-3.5 w-full bg-slate-800 border-t border-slate-700 flex items-center justify-around px-1">
                                <span style={miniBarStyle} className="w-2.5 h-2 rounded-sm transition-colors" />
                                <span className="w-2.5 h-2 rounded-sm bg-slate-500/70" />
                                <span className="w-2.5 h-2 rounded-sm bg-slate-500/70" />
                                <span className="w-2.5 h-2 rounded-sm bg-emerald-500/80" />
                              </div>
                            </div>
                          ),
                        },
                        {
                          id: 'pills' as NoCodeWebNavStyle,
                          label: labels.ncWebNavPills || 'أزرار كبسولية',
                          preview: (
                            <div className="w-full h-11 rounded-lg bg-slate-900/95 flex flex-col justify-end overflow-hidden border border-slate-700/60">
                              <div className="h-4 w-full bg-slate-800 border-t border-slate-700 flex items-center justify-around px-1">
                                <span style={miniBarStyle} className="w-4 h-2.5 rounded-full transition-colors" />
                                <span className="w-2.5 h-2 rounded-full bg-slate-500/70" />
                                <span className="w-2.5 h-2 rounded-full bg-slate-500/70" />
                              </div>
                            </div>
                          ),
                        },
                        {
                          id: 'floating' as NoCodeWebNavStyle,
                          label: labels.ncWebNavFloating || 'شريط عائم أنيق',
                          preview: (
                            <div className="w-full h-11 rounded-lg bg-slate-900/95 p-1 flex flex-col justify-end overflow-hidden border border-slate-700/60">
                              <div className="h-3.5 w-full rounded-xl bg-slate-800 border border-slate-600/80 flex items-center justify-around px-1">
                                <span style={miniBarStyle} className="w-2.5 h-2 rounded-sm transition-colors" />
                                <span className="w-2.5 h-2 rounded-sm bg-slate-500/70" />
                                <span className="w-2.5 h-2 rounded-sm bg-emerald-500/80" />
                              </div>
                            </div>
                          ),
                        },
                      ] as const
                    ).map((shape) => {
                      const active = (noCode.websiteNavStyle || 'bar') === shape.id;
                      return (
                        <button
                          key={shape.id}
                          type="button"
                          onClick={() => onUpdateNoCode('websiteNavStyle', shape.id)}
                          className={`p-2 rounded-xl border text-start flex flex-col gap-1.5 transition-all duration-200 active:scale-95 cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-indigo-500/10 ring-1 ring-indigo-500/40 shadow-sm'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-indigo-400'
                          }`}
                        >
                          {shape.preview}
                          <div className="flex items-center justify-between gap-1 w-full">
                            <span
                              className={`text-[10.5px] font-bold leading-tight ${
                                active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {shape.label}
                            </span>
                            {active && <CheckCircle2 className="w-3 h-3 text-indigo-600 shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {noCode.type === 'card' && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="text-[11.5px] font-extrabold text-slate-700 dark:text-slate-200 mb-2">
                    {isArOrUr ? 'اقتراحات شكل الأزرار (6 أنماط جاهزة):' : 'Button Layout Presets (6 Styles):'}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {(
                      [
                        {
                          id: 'pill' as NoCodeButtonStyle,
                          label: labels.ncStylePill || 'أزرار عريضة ممتلئة',
                          preview: (
                            <div className="w-full space-y-1.5 py-1">
                              <div style={miniBarStyle} className="h-3.5 w-full rounded-full transition-colors" />
                              <div className="h-3.5 w-full rounded-full bg-emerald-500/80" />
                              <div className="h-3.5 w-full rounded-full bg-slate-600/60" />
                            </div>
                          ),
                        },
                        {
                          id: 'grid' as NoCodeButtonStyle,
                          label: labels.ncStyleGrid || 'شبكة بطاقات مزدوجة',
                          preview: (
                            <div className="w-full grid grid-cols-2 gap-1.5 py-1">
                              <div style={miniBarStyle} className={`h-6 ${previewCornerCls} transition-colors`} />
                              <div className={`h-6 ${previewCornerCls} bg-emerald-500/80`} />
                              <div className={`h-6 ${previewCornerCls} bg-slate-600/60`} />
                              <div className={`h-6 ${previewCornerCls} bg-slate-600/60`} />
                            </div>
                          ),
                        },
                        {
                          id: 'glass' as NoCodeButtonStyle,
                          label: labels.ncStyleGlass || 'أزرار زجاجية شفافة',
                          preview: (
                            <div className="w-full space-y-1.5 py-1 px-1 rounded-lg bg-gradient-to-br from-slate-800/80 to-slate-900/90">
                              <div className={`h-3.5 w-full ${previewCornerCls} bg-white/20 border border-white/30 backdrop-blur-sm`} />
                              <div className={`h-3.5 w-full ${previewCornerCls} bg-emerald-400/20 border border-emerald-300/35`} />
                              <div className={`h-3.5 w-full ${previewCornerCls} bg-white/10 border border-white/20`} />
                            </div>
                          ),
                        },
                        {
                          id: 'outlined' as NoCodeButtonStyle,
                          label: labels.ncStyleOutlined || 'أزرار بإطار أنيق',
                          preview: (
                            <div className="w-full space-y-1.5 py-1">
                              <div style={miniOutlineStyle} className={`h-3.5 w-full ${previewCornerCls} border-2 bg-transparent transition-colors`} />
                              <div className={`h-3.5 w-full ${previewCornerCls} border-2 border-emerald-500 bg-transparent`} />
                              <div className={`h-3.5 w-full ${previewCornerCls} border border-slate-400 dark:border-slate-600 bg-transparent`} />
                            </div>
                          ),
                        },
                        {
                          id: 'circular' as NoCodeButtonStyle,
                          label: labels.ncStyleCircular || 'شريط أيقونات دائرية سريعة',
                          preview: (
                            <div className="w-full flex items-center justify-center gap-2 py-2.5">
                              <div className="flex flex-col items-center gap-1">
                                <div style={miniBarStyle} className="w-5 h-5 rounded-full transition-colors" />
                                <div className="w-4 h-1 rounded bg-slate-400/60" />
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <div className="w-5 h-5 rounded-full bg-emerald-500/85" />
                                <div className="w-4 h-1 rounded bg-slate-400/60" />
                              </div>
                              <div className="flex flex-col items-center gap-1">
                                <div className="w-5 h-5 rounded-full bg-slate-500/75" />
                                <div className="w-4 h-1 rounded bg-slate-400/60" />
                              </div>
                            </div>
                          ),
                        },
                        {
                          id: 'list' as NoCodeButtonStyle,
                          label: labels.ncStyleList || 'قائمة بطاقات بأيقونات جانبية',
                          preview: (
                            <div className="w-full space-y-1.5 py-1">
                              <div className={`h-3.5 w-full ${previewCornerCls} bg-slate-200 dark:bg-slate-800 px-1 flex items-center gap-1.5`}>
                                <span style={miniBarStyle} className="w-2 h-2 rounded-sm shrink-0 transition-colors" />
                                <span className="h-1 flex-1 rounded bg-slate-400/70" />
                              </div>
                              <div className={`h-3.5 w-full ${previewCornerCls} bg-slate-200 dark:bg-slate-800 px-1 flex items-center gap-1.5`}>
                                <span className="w-2 h-2 rounded-sm bg-emerald-500 shrink-0" />
                                <span className="h-1 flex-1 rounded bg-slate-400/70" />
                              </div>
                              <div className={`h-3.5 w-full ${previewCornerCls} bg-slate-200 dark:bg-slate-800 px-1 flex items-center gap-1.5`}>
                                <span className="w-2 h-2 rounded-sm bg-slate-500 shrink-0" />
                                <span className="h-1 flex-1 rounded bg-slate-400/70" />
                              </div>
                            </div>
                          ),
                        },
                      ] as const
                    ).map((preset) => {
                      const active = (noCode.cardButtonStyle || 'pill') === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => onUpdateNoCode('cardButtonStyle', preset.id)}
                          className={`p-2 rounded-xl border text-start flex flex-col gap-1.5 transition-all duration-200 active:scale-95 cursor-pointer ${
                            active
                              ? 'border-indigo-600 bg-indigo-500/10 ring-1 ring-indigo-500/40 shadow-sm'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-indigo-400'
                          }`}
                        >
                          <div className="w-full h-14 px-2 rounded-lg bg-slate-900/90 flex items-center justify-center overflow-hidden">
                            {preset.preview}
                          </div>
                          <div className="flex items-center justify-between gap-1 w-full">
                            <span
                              className={`text-[10.5px] font-bold leading-tight ${
                                active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'
                              }`}
                            >
                              {preset.label}
                            </span>
                            {active && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
