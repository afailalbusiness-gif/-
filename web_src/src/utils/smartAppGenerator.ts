import { NoCodeCornerRadius, NoCodeFontStyle, NoCodeThemeMode, UiLang } from '../types';

export type SmartIdeaIconKey = 'book' | 'code' | 'check';

export interface ProAppIdeaItem {
  id: 'quran' | 'devtools' | 'tasks';
  titleAr: string;
  summaryAr: string;
  titleEn: string;
  summaryEn: string;
  promptAr: string;
  promptEn: string;
  iconKey: SmartIdeaIconKey;
  accent: string;
}

export const PRO_APP_IDEAS: ProAppIdeaItem[] = [
  {
    id: 'quran',
    titleAr: 'تطبيق القرآن الكريم والأذكار',
    summaryAr: 'فهرس السور، تكبير الخط، مشغل التلاوات، وأذكار الصباح والمساء والمسبحة أوفلاين',
    titleEn: 'Quran & Daily Azkar App',
    summaryEn: 'Surah index, audio reciter player, adjustable typography, daily Azkar & Tasbeeh counter',
    promptAr: 'تطبيق القرآن الكريم والأذكار المتكامل مع فهرس السور ومشغل تلاوات ومسبحة إلكترونية يعمل أوفلاين.',
    promptEn: 'Offline-first Quran reader, audio reciter player, daily Azkar & haptic Tasbeeh counter.',
    iconKey: 'book',
    accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
  },
  {
    id: 'devtools',
    titleAr: 'منصة أدوات المطورين DevTools Pro',
    summaryAr: 'منسّق JSON، ترميز Base64/URL، مختبر Regex الحي، ومحوّل الألوان والتباين أوفلاين',
    titleEn: 'DevTools Pro Utility Suite',
    summaryEn: 'JSON formatter/validator, Base64/URL encoder, live Regex tester & WCAG color converter',
    promptAr: 'منصة أدوات المطورين DevTools Pro لفحص JSON و Base64 و Regex وتحويل الألوان وتخزين القصاصات أوفلاين.',
    promptEn: 'Developer utility suite with JSON formatter, Base64/URL encoder, live Regex tester & color tools.',
    iconKey: 'code',
    accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/25',
  },
  {
    id: 'tasks',
    titleAr: 'تطبيق المهام والملاحظات الذكي',
    summaryAr: 'مهام بأولويات وحلقة إنجاز، ملاحظات سريعة ملونة، ومؤقت تركيز بومودورو 25 دقيقة',
    titleEn: 'Smart Tasks, Notes & Focus',
    summaryEn: 'Prioritized tasks with SVG progress ring, pinned notes vault & Pomodoro focus timer',
    promptAr: 'تطبيق إدارة المهام بأولويات وملاحظات ملونة ومؤقت تركيز بومودورو يعمل 100% أوفلاين.',
    promptEn: 'Smart productivity app with prioritized tasks, quick pinned notes and Pomodoro timer.',
    iconKey: 'check',
    accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
  },
];

const RANDOM_PALETTES = [
  { name: 'Emerald Jade', accent: '#10b981', soft: 'rgba(16,185,129,0.16)' },
  { name: 'Indigo Electric', accent: '#6366f1', soft: 'rgba(99,102,241,0.16)' },
  { name: 'Amber Gold', accent: '#f59e0b', soft: 'rgba(245,158,11,0.16)' },
  { name: 'Teal Horizon', accent: '#14b8a6', soft: 'rgba(20,184,166,0.16)' },
  { name: 'Sky Cyan', accent: '#0ea5e9', soft: 'rgba(14,165,233,0.16)' },
];

const SVG_ICONS: Record<string, string> = {
  book: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
  code: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
  check: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
  heart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  star: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  starFill: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
  pause: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',
  prev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/></svg>',
  speaker: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
  sparkles: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
  sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  copy: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>',
  trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  plus: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
  clock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  note: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"/><path d="M15 3v4a2 2 0 0 0 2 2h4"/></svg>',
  search: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  sliders: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/></svg>',
  palette: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>',
  refresh: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>',
};

function esc(v: string): string {
  return String(v || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function resolveIdeaId(rawId: string): 'quran' | 'devtools' | 'tasks' {
  const id = String(rawId || '').toLowerCase();
  if (id === 'quran' || id === 'salat' || id === 'azkar') return 'quran';
  if (
    id === 'devtools' ||
    id === 'bridge' ||
    id === 'ai' ||
    id === 'ai_assistant' ||
    id === 'converter' ||
    id === 'qr' ||
    id === 'calc' ||
    id === 'portfolio'
  ) {
    return 'devtools';
  }
  if (
    id === 'tasks' ||
    id === 'habits' ||
    id === 'pomodoro' ||
    id === 'notes' ||
    id === 'fitness' ||
    id === 'store'
  ) {
    return 'tasks';
  }
  return 'quran';
}

function resolvePaletteForIdea(
  ideaId: 'quran' | 'devtools' | 'tasks',
  explicitBrand?: string,
  deterministic?: boolean
): { name: string; accent: string; soft: string } {
  if (explicitBrand && /^#[0-9a-fA-F]{6}$/.test(explicitBrand)) {
    const r = parseInt(explicitBrand.slice(1, 3), 16);
    const g = parseInt(explicitBrand.slice(3, 5), 16);
    const b = parseInt(explicitBrand.slice(5, 7), 16);
    return {
      name: 'Custom Brand',
      accent: explicitBrand,
      soft: `rgba(${r},${g},${b},0.16)`,
    };
  }
  if (deterministic) {
    if (ideaId === 'quran') return RANDOM_PALETTES[0];
    if (ideaId === 'devtools') return RANDOM_PALETTES[1];
    return RANDOM_PALETTES[2];
  }
  return RANDOM_PALETTES[Math.floor(Math.random() * RANDOM_PALETTES.length)];
}

export interface SmartOfflineGenResult {
  html: string;
  reply: string;
  nextSteps: string[];
  paletteName: string;
}

export function generateSmartOfflineApp(params: {
  ideaId: string;
  promptText?: string;
  uiLang: UiLang;
  brandColor?: string;
  cornerRadius?: NoCodeCornerRadius;
  fontStyle?: NoCodeFontStyle;
  themeMode?: NoCodeThemeMode;
  deterministic?: boolean;
}): SmartOfflineGenResult {
  const { uiLang, deterministic } = params;
  const resolvedId = resolveIdeaId(params.ideaId);
  const isAr = uiLang === 'ar' || uiLang === 'ur';
  const dir = isAr ? 'rtl' : 'ltr';

  const pal = resolvePaletteForIdea(resolvedId, params.brandColor, deterministic);
  const isDark =
    params.themeMode === 'light'
      ? false
      : params.themeMode === 'dark'
        ? true
        : true;

  const radVal =
    params.cornerRadius === 'sharp'
      ? '8px'
      : params.cornerRadius === 'pill'
        ? '22px'
        : '16px';

  const fontCss =
    params.fontStyle === 'formal'
      ? "'IBM Plex Sans Arabic', 'Plus Jakarta Sans', system-ui, sans-serif"
      : params.fontStyle === 'rounded'
        ? "'Readex Pro', 'Plus Jakarta Sans', system-ui, sans-serif"
        : "'Cairo', 'Tajawal', 'Plus Jakarta Sans', system-ui, sans-serif";

  const bgMain = isDark ? '#070b14' : '#f4f7fb';
  const cardBg = isDark ? 'rgba(15, 23, 42, 0.90)' : 'rgba(255, 255, 255, 0.96)';
  const cardBorder = isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(15, 23, 42, 0.09)';
  const textMain = isDark ? '#f8fafc' : '#0f172a';
  const textMuted = isDark ? '#94a3b8' : '#475569';
  const inputBg = isDark ? 'rgba(2, 6, 23, 0.78)' : '#f8fafc';
  const navBg = isDark ? 'rgba(10, 15, 28, 0.94)' : 'rgba(255, 255, 255, 0.96)';

  const idea = PRO_APP_IDEAS.find((i) => i.id === resolvedId) || PRO_APP_IDEAS[0];
  const appTitle = isAr ? idea.titleAr : idea.titleEn;

  const domainScript =
    resolvedId === 'quran'
      ? buildQuranAzkarScript(isAr)
      : resolvedId === 'devtools'
        ? buildDevToolsScript(isAr)
        : buildTasksNotesScript(isAr);

  const html = `<!DOCTYPE html>
<html lang="${esc(uiLang)}" dir="${dir}">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no"/>
<title>${esc(appTitle)}</title>
<style>
:root{
  --acc:${pal.accent};
  --acc-soft:${pal.soft};
  --bg:${bgMain};
  --card:${cardBg};
  --border:${cardBorder};
  --text:${textMain};
  --muted:${textMuted};
  --input:${inputBg};
  --nav:${navBg};
  --r:${radVal};
}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;padding:0;min-height:100vh;background:var(--bg);color:var(--text);font-family:${fontCss};overflow-x:hidden}
body{
  background-image:radial-gradient(circle at 15% 0%, var(--acc-soft), transparent 46%), radial-gradient(circle at 90% 20%, rgba(16,185,129,0.06), transparent 44%);
  padding-bottom:88px;
}
.app-shell{max-width:540px;margin:0 auto;padding:14px 14px 24px}
.topbar{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:14px 16px;border-radius:var(--r);
  background:linear-gradient(135deg, var(--acc), #0f172a);
  color:#fff;box-shadow:0 12px 28px -10px var(--acc-soft);margin-bottom:14px;
}
.topbar h1{margin:0;font-size:15.5px;font-weight:800;line-height:1.3}
.topbar p{margin:3px 0 0;font-size:11px;opacity:.88}
.top-ico{width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.card{
  background:var(--card);border:1px solid var(--border);border-radius:var(--r);
  padding:14px;margin-bottom:12px;backdrop-filter:blur(12px);
  box-shadow:0 8px 24px -14px rgba(0,0,0,.35);
}
.row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.grid2{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.btn{
  border:none;border-radius:calc(var(--r) - 3px);padding:9px 13px;
  font-family:inherit;font-size:12px;font-weight:700;cursor:pointer;
  display:inline-flex;align-items:center;justify-content:center;gap:6px;
  transition:transform .15s ease, opacity .15s ease, background .2s ease;
}
.btn:active{transform:scale(.95)}
.btn-primary{background:var(--acc);color:#fff;box-shadow:0 6px 16px -6px var(--acc)}
.btn-soft{background:var(--acc-soft);color:var(--acc);border:1px solid rgba(255,255,255,.08)}
.btn-outline{background:transparent;color:var(--text);border:1px solid var(--border)}
.btn-danger{background:rgba(239,68,68,.14);color:#ef4444}
.chip{
  padding:7px 12px;border-radius:999px;border:1px solid var(--border);
  background:var(--card);color:var(--muted);font-family:inherit;font-size:11.5px;font-weight:700;cursor:pointer;
  white-space:nowrap;transition:all .18s ease;
}
.chip.active{background:var(--acc);color:#fff;border-color:var(--acc);box-shadow:0 4px 12px -4px var(--acc)}
.chips-row{display:flex;gap:7px;overflow-x:auto;padding-bottom:6px;margin-bottom:10px}
.inp,select,textarea,input{
  width:100%;max-width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid var(--border);
  background:var(--input);color:var(--text);font-family:inherit;font-size:13px;outline:none;
  pointer-events:auto;user-select:text;-webkit-user-select:text;touch-action:manipulation;
}
.inp:focus,select:focus,textarea:focus,input:focus{border-color:var(--acc)}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;direction:ltr;text-align:left}
input[type="range"]{padding:0;border:none;background:transparent}
.muted{color:var(--muted);font-size:11.5px}
.badge{display:inline-flex;align-items:center;gap:5px;padding:4px 9px;border-radius:999px;background:var(--acc-soft);color:var(--acc);font-size:11px;font-weight:700}
.stat-num{font-size:22px;font-weight:900;font-variant-numeric:tabular-nums}
.bnav{
  position:fixed;bottom:10px;left:12px;right:12px;max-width:516px;margin:0 auto;
  background:var(--nav);border:1px solid var(--border);border-radius:20px;
  padding:6px;display:grid;gap:4px;backdrop-filter:blur(18px);
  box-shadow:0 12px 32px -10px rgba(0,0,0,.45);z-index:40;
}
.nav-pill{
  position:absolute;top:6px;left:0;border-radius:14px;background:var(--acc-soft);
  border:1px solid rgba(255,255,255,.08);pointer-events:none;transition:transform .28s cubic-bezier(.22,1,.36,1),width .28s cubic-bezier(.22,1,.36,1);
}
.bnav button{
  position:relative;z-index:2;background:transparent;border:none;color:var(--muted);
  padding:8px 4px;border-radius:14px;font-family:inherit;font-size:11px;font-weight:700;
  display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;
  transition:color .2s ease,transform .15s ease;
}
.bnav button:active{transform:scale(.94)}
.bnav button.active{color:var(--acc)}
.toast{
  position:fixed;top:16px;left:50%;transform:translateX(-50%) translateY(-20px);
  background:#0f172a;color:#fff;padding:9px 16px;border-radius:999px;font-size:12px;font-weight:700;
  opacity:0;pointer-events:none;transition:all .24s ease;z-index:90;border:1px solid rgba(255,255,255,.15);
  box-shadow:0 10px 26px rgba(0,0,0,.4);
}
.toast.show{opacity:1;transform:translateX(-50%) translateY(0)}
.item-list{display:flex;flex-direction:column;gap:8px}
.list-row{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:11px 12px;border-radius:14px;border:1px solid var(--border);background:var(--input);
}
.code-box{
  background:rgba(2,6,23,0.9);color:#e2e8f0;border:1px solid var(--border);border-radius:12px;
  padding:10px 12px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;
  direction:ltr;text-align:left;white-space:pre-wrap;word-break:break-word;max-height:190px;overflow:auto;
}
mark.rx-hit{background:rgba(16,185,129,0.3);color:#34d399;border-radius:4px;padding:0 2px}
.ring-track{stroke:var(--border)}
.ring-val{stroke:var(--acc);transition:stroke-dashoffset .35s ease}
</style>
</head>
<body>
<div id="toast" class="toast"></div>
<div class="app-shell">
  <header class="topbar">
    <div>
      <h1 id="app-title">${esc(appTitle)}</h1>
      <p id="app-subtitle">${esc(isAr ? 'تطبيق تفاعلي احترافي يعمل 100% أوفلاين' : 'Interactive 100% Offline Mobile App')}</p>
    </div>
    <div class="top-ico" id="top-icon">${SVG_ICONS[idea.iconKey] || SVG_ICONS.book}</div>
  </header>
  <main id="view-root"></main>
</div>
<nav class="bnav" id="bnav"><div class="nav-pill" id="nav-pill"></div></nav>
<script>
const STORE_KEY = 'smart_pro_${resolvedId}_v2';
const ICONS = ${JSON.stringify(SVG_ICONS)};
function toast(msg){
  const el=document.getElementById('toast');
  if(!el)return;
  el.textContent=msg;
  el.classList.add('show');
  clearTimeout(window.__tt);
  window.__tt=setTimeout(()=>el.classList.remove('show'),2200);
}
function loadState(def){
  try{
    const raw=localStorage.getItem(STORE_KEY);
    return raw?Object.assign({},def,JSON.parse(raw)):def;
  }catch(e){return def;}
}
function saveState(st){
  try{localStorage.setItem(STORE_KEY,JSON.stringify(st));}catch(e){}
}
function copyValue(txt){
  try{
    if(navigator.clipboard) navigator.clipboard.writeText(String(txt||''));
    else if(window.AndroidBridge && AndroidBridge.copyToClipboard) AndroidBridge.copyToClipboard(String(txt||''));
  }catch(e){}
  toast(${JSON.stringify(isAr ? 'تم النسخ إلى الحافظة' : 'Copied to clipboard')});
}
function moveNavPill(){
  const nav=document.getElementById('bnav');
  const pill=document.getElementById('nav-pill');
  const active=nav?nav.querySelector('button.active'):null;
  if(!nav||!pill||!active)return;
  const nr=nav.getBoundingClientRect();
  const br=active.getBoundingClientRect();
  pill.style.width=br.width+'px';
  pill.style.height=br.height+'px';
  pill.style.transform='translate3d('+(br.left-nr.left)+'px,0,0)';
}
window.addEventListener('resize',moveNavPill);
${domainScript}
</script>
</body>
</html>`;

  const reply = isAr
    ? `تم تجهيز تطبيق "${appTitle}" المتكامل ليعمل 100% أوفلاين بدون أي رموز عشوائية وبواجهة SVG تفاعلية متكاملة.`
    : `Built "${appTitle}" 100% offline with crisp SVG iconography and persistent local storage.`;

  const nextSteps = isAr
    ? [
        'تصفح التبويبات السفلية وجرب التفاعل مع جميع الأدوات داخل المعاينة الحية.',
        'افتح "اقتراحات وتخصيص" لتغيير الألوان، إظهار أو إخفاء الشريط العلوي، وتعديل المظهر.',
        'قم بتثبيت التطبيق أوفلاين (PWA) أو أرسله للبناء السحابي كملف APK / AAB.',
      ]
    : [
        'Explore the bottom tabs and test every interactive control in Live Preview.',
        'Open Design & Customization to tune colors, status bar visibility, or theme.',
        'Install directly as a standalone offline PWA or build APK / AAB in the cloud.',
      ];

  return { html, reply, nextSteps, paletteName: pal.name };
}

function buildQuranAzkarScript(isAr: boolean): string {
  return `
const RECITERS = [
  {name:${JSON.stringify(isAr ? 'الشيخ مشاري العفاسي' : 'Mishary Alafasy')},base:'https://server8.mp3quran.net/afs/'},
  {name:${JSON.stringify(isAr ? 'الشيخ ناصر القطامي' : 'Nasser Al-Qatami')},base:'https://server6.mp3quran.net/qtm/'},
  {name:${JSON.stringify(isAr ? 'الشيخ ماهر المعيقلي' : 'Maher Al-Muaiqly')},base:'https://server12.mp3quran.net/maher/'}
];
const SURAHS = [
  {id:1,code:'001',ar:'سورة الفاتحة',en:'Al-Fatihah',ayahs:7,typeAr:'مكية',typeEn:'Makkiyah',dur:55,noteAr:'فاتحة الكتاب والسبع المثاني وأم القرآن.',noteEn:'The Opening — Foundation of the Quran.',linesAr:['1. بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ','2. الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ','3. الرَّحْمَٰنِ الرَّحِيمِ','4. مَالِكِ يَوْمِ الدِّينِ','5. إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ','6. اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ','7. صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ']},
  {id:18,code:'018',ar:'سورة الكهف',en:'Al-Kahf',ayahs:110,typeAr:'مكية',typeEn:'Makkiyah',dur:240,noteAr:'تتناول قصص أصحاب الكهف وموسى والخضر وذي القرنين.',noteEn:'Stories of faith, patience, and divine wisdom.',linesAr:['سورة الكهف — نور ما بين الجمعتين.','اقرأها بالتدبر أو استمع للتلاوة عبر المشغل أعلاه أو حمّل الآيات كاملة عند الاتصال.']},
  {id:36,code:'036',ar:'سورة يس',en:'Ya-Sin',ayahs:83,typeAr:'مكية',typeEn:'Makkiyah',dur:195,noteAr:'تؤكد رسالة التوحيد والبعث وآيات الله في الكون.',noteEn:'Focuses on Prophethood, signs in creation, and resurrection.',linesAr:['سورة يس — تذكير ببديع خلق الله في الليل والنهار والشمس والقمر.','استمع للتلاوة بصوت القارئ المختار مع دعم القراءة الصوتية دون اتصال.']},
  {id:55,code:'055',ar:'سورة الرحمن',en:'Ar-Rahman',ayahs:78,typeAr:'مدنية',typeEn:'Madaniyah',dur:175,noteAr:'تعدّد نعم الله العظيمة في الدنيا والآخرة.',noteEn:'Celebrates the boundless mercy and blessings of Allah.',linesAr:['سورة الرحمن — عروس القرآن في تذكير العباد بنعم الله في الخلق والبيان.']},
  {id:67,code:'067',ar:'سورة الملك',en:'Al-Mulk',ayahs:30,typeAr:'مكية',typeEn:'Makkiyah',dur:155,noteAr:'المنجية التي تُقرأ كل ليلة للتأمل في ملكوت السماوات والأرض.',noteEn:'Reflects on the dominion of the Creator over all creation.',linesAr:['سورة الملك — ثلاثون آية تشفع لصاحبها؛ تدبر آيات السماوات السبع والتوكل على الله.']},
  {id:112,code:'112',ar:'سورة الإخلاص',en:'Al-Ikhlas',ayahs:4,typeAr:'مكية',typeEn:'Makkiyah',dur:30,noteAr:'تعدل ثلث القرآن في بيان توحيد الله وصفاته.',noteEn:'Declares the absolute Oneness of Allah.',linesAr:['1. قُلْ هُوَ اللَّهُ أَحَدٌ','2. اللَّهُ الصَّمَدُ','3. لَمْ يَلِدْ وَلَمْ يُولَدْ','4. وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ']},
  {id:113,code:'113',ar:'سورة الفلق',en:'Al-Falaq',ayahs:5,typeAr:'مكية',typeEn:'Makkiyah',dur:35,noteAr:'المعوذة الأولى للاستعاذة بالله من كل شر.',noteEn:'Seeking refuge in the Lord of Daybreak.',linesAr:['1. قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ','2. مِن شَرِّ مَا خَلَقَ','3. وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ','4. وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ','5. وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ']},
  {id:114,code:'114',ar:'سورة الناس',en:'An-Nas',ayahs:6,typeAr:'مكية',typeEn:'Makkiyah',dur:40,noteAr:'خاتمة المصحف الشريف للاستعاذة من الوسواس.',noteEn:'Seeking refuge in the Lord of Mankind.',linesAr:['1. قُلْ أَعُوذُ بِرَبِّ النَّاسِ','2. مَلِكِ النَّاسِ','3. إِلَٰهِ النَّاسِ','4. مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ','5. الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ','6. مِنَ الْجِنَّةِ وَالنَّاسِ']}
];
const AZKAR_DATA = [
  {id:'z1',cat:'morning',text:'سبحان الله وبحمده، عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته',target:3,ref:'أذكار الصباح'},
  {id:'z2',cat:'morning',text:'رضيت بالله رباً، وبالإسلام ديناً، وبمحمد صلى الله عليه وسلم نبياً',target:3,ref:'أذكار الصباح والمساء'},
  {id:'z3',cat:'morning',text:'حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم',target:7,ref:'أذكار الصباح والمساء'},
  {id:'z4',cat:'evening',text:'أمسينا وأمسى الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له',target:1,ref:'أذكار المساء'},
  {id:'z5',cat:'evening',text:'أعوذ بكلمات الله التامات من شر ما خلق',target:3,ref:'أذكار المساء والنوم'},
  {id:'z6',cat:'sleep',text:'باسمك ربي وضعت جنبي وبك أرفعه، إن أمسكت نفسي فارحمها وإن أرسلتها فاحفظها',target:1,ref:'أذكار النوم'}
];
const TASBEEH_PHRASES = ${JSON.stringify(isAr ? ['سبحان الله', 'الحمد لله', 'لا إله إلا الله', 'الله أكبر', 'أستغفر الله العظيم'] : ['SubhanAllah', 'Alhamdulillah', 'La ilaha illAllah', 'Allahu Akbar', 'Astaghfirullah'])};

let st = loadState({
  tab:'surahs',
  reciter:0,
  current:1,
  playing:false,
  speed:1,
  currentTime:0,
  duration:55,
  fontSize:18,
  q:'',
  favs:[1,18],
  zCat:'all',
  zCounts:{},
  tasbeeh:0,
  tasbeehTotal:0,
  phraseIdx:0,
  modeLabel:'',
  cachedSurahs:{}
});
let audioObj = null;
let speechTimer = null;
let speechSyn = window.speechSynthesis || null;
let usingSpeech = false;

function getSurah(id){ return SURAHS.find(x=>x.id===id)||SURAHS[0]; }
function stopSpeech(){
  usingSpeech = false;
  if(speechTimer){ clearInterval(speechTimer); speechTimer=null; }
  try{ if(speechSyn) speechSyn.cancel(); }catch(e){}
}
function teardownAudio(){
  if(audioObj){ try{audioObj.pause();audioObj.src='';}catch(e){} audioObj=null; }
  stopSpeech();
}
function playOfflineVoice(s){
  stopSpeech();
  usingSpeech = true;
  st.duration = s.dur || 60;
  st.modeLabel = ${JSON.stringify(isAr ? 'قراءة صوتية أوفلاين (ar-SA)' : 'Offline Voice Mode')};
  updatePlayerBar();
  try{
    if(speechSyn && typeof SpeechSynthesisUtterance !== 'undefined'){
      const txt = (s.linesAr||[]).join(' ');
      const u = new SpeechSynthesisUtterance(txt || s.ar);
      u.lang = 'ar-SA';
      u.rate = st.speed || 1;
      u.onend = ()=>{ if(st.playing){ st.playing=false; saveState(st); render(); } };
      speechSyn.speak(u);
    }
  }catch(e){}
  speechTimer = setInterval(()=>{
    if(!st.playing || !usingSpeech) return;
    st.currentTime = Math.min(st.duration, (st.currentTime||0) + (st.speed||1));
    updatePlayerBar();
    if(st.currentTime >= st.duration){
      stopSpeech();
      st.playing = false;
      st.currentTime = 0;
      saveState(st);
      render();
    }
  }, 1000);
}
function startPlayback(){
  const s = getSurah(st.current);
  teardownAudio();
  st.duration = s.dur || 90;
  if(typeof navigator !== 'undefined' && navigator.onLine === false){
    playOfflineVoice(s);
    return;
  }
  st.modeLabel = '';
  const rec = RECITERS[st.reciter] || RECITERS[0];
  const url = rec.base + s.code + '.mp3';
  audioObj = new Audio(url);
  audioObj.playbackRate = st.speed || 1;
  audioObj.onloadedmetadata = ()=>{
    if(audioObj && audioObj.duration && !isNaN(audioObj.duration)){
      st.duration = audioObj.duration;
      updatePlayerBar();
    }
  };
  audioObj.ontimeupdate = ()=>{
    if(!audioObj) return;
    st.currentTime = audioObj.currentTime || 0;
    st.duration = audioObj.duration || s.dur || 90;
    updatePlayerBar();
  };
  audioObj.onended = ()=>{
    st.currentTime = 0;
    stepSurah(1);
  };
  audioObj.onerror = ()=>{ playOfflineVoice(s); };
  audioObj.play().catch(()=>{ playOfflineVoice(s); });
}
function togglePlay(){
  st.playing = !st.playing;
  saveState(st);
  if(st.playing){
    if(audioObj && !usingSpeech) audioObj.play().catch(()=>{ startPlayback(); });
    else startPlayback();
  } else {
    if(audioObj){ try{audioObj.pause();}catch(e){} }
    stopSpeech();
  }
  render();
}
function selectSurah(id, openReader){
  st.current = id;
  st.currentTime = 0;
  if(openReader) st.tab = 'reader';
  else st.playing = true;
  saveState(st);
  if(!openReader) startPlayback();
  render();
}
function stepSurah(delta){
  const idx = SURAHS.findIndex(x=>x.id===st.current);
  const next = SURAHS[(idx + delta + SURAHS.length) % SURAHS.length];
  selectSurah(next.id, st.tab === 'reader');
}
function seekAudio(val){
  st.currentTime = Math.max(0, Math.min(st.duration||60, Number(val)||0));
  if(audioObj && !usingSpeech && audioObj.duration){
    try{ audioObj.currentTime = st.currentTime; }catch(e){}
  }
  updatePlayerBar();
}
function changeSpeed(){
  const list=[1,1.25,1.5,2];
  st.speed = list[(list.indexOf(st.speed)+1)%list.length];
  if(audioObj) audioObj.playbackRate = st.speed;
  saveState(st);
  render();
}
function fmtTime(s){
  if(isNaN(s)||s<0) return '00:00';
  return String(Math.floor(s/60)).padStart(2,'0')+':'+String(Math.floor(s%60)).padStart(2,'0');
}
function updatePlayerBar(){
  const b=document.getElementById('q-bar'), l=document.getElementById('q-time'), m=document.getElementById('q-mode');
  if(b){ b.max=st.duration||60; b.value=st.currentTime||0; }
  if(l) l.textContent=fmtTime(st.currentTime)+' / '+fmtTime(st.duration);
  if(m) m.textContent=st.modeLabel||'';
}
function toggleFav(id){
  st.favs = st.favs.includes(id) ? st.favs.filter(x=>x!==id) : [...st.favs, id];
  saveState(st);
  render();
}
function tapZikr(id, target){
  const cur = st.zCounts[id] || 0;
  if(cur >= target) return;
  st.zCounts[id] = cur + 1;
  try{ if(window.AndroidBridge && AndroidBridge.vibrate) AndroidBridge.vibrate(22); else if(navigator.vibrate) navigator.vibrate(22); }catch(e){}
  saveState(st);
  render();
}
function tapTasbeeh(){
  st.tasbeeh = (st.tasbeeh||0) + 1;
  st.tasbeehTotal = (st.tasbeehTotal||0) + 1;
  try{ if(window.AndroidBridge && AndroidBridge.vibrate) AndroidBridge.vibrate(25); else if(navigator.vibrate) navigator.vibrate(25); }catch(e){}
  if(st.tasbeeh % 33 === 0) toast(${JSON.stringify(isAr ? 'أتممت 33 تسبيحة مباركة' : '33 Tasbeeh milestone reached')});
  saveState(st);
  render();
}
function setTab(t){ st.tab=t; saveState(st); render(); }
function render(){
  const cur = getSurah(st.current);
  const root = document.getElementById('view-root');
  const playerCard = \`
    <div class="card" style="box-shadow:0 10px 26px -12px var(--acc-soft)">
      <div class="row" style="margin-bottom:8px;flex-wrap:wrap">
        <span class="badge">\${ICONS.speaker} \${${isAr ? 'cur.ar' : 'cur.en'}}</span>
        <select style="width:auto;max-width:60%;padding:5px 9px;font-size:11.5px" onchange="st.reciter=Number(this.value)||0;st.currentTime=0;saveState(st);if(st.playing)startPlayback();render()">
          \${RECITERS.map((r,i)=>\`<option value="\${i}" \${st.reciter===i?'selected':''}>\${r.name}</option>\`).join('')}
        </select>
      </div>
      <div class="row" style="margin-bottom:4px">
        <span id="q-mode" class="muted">\${st.modeLabel||(${isAr ? 'cur.typeAr' : 'cur.typeEn'}+' · '+cur.ayahs+' ${isAr ? 'آية' : 'Ayahs'}')}</span>
        <span id="q-time" class="muted" style="font-variant-numeric:tabular-nums;font-weight:700">\${fmtTime(st.currentTime)} / \${fmtTime(st.duration)}</span>
      </div>
      <input id="q-bar" type="range" min="0" max="\${st.duration}" value="\${st.currentTime}" oninput="seekAudio(this.value)" style="width:100%;accent-color:var(--acc);cursor:pointer;margin-bottom:10px"/>
      <div style="display:grid;grid-template-columns:auto 1fr auto auto;gap:6px;align-items:center">
        <button class="btn btn-soft" style="padding:9px" onclick="stepSurah(-1)" aria-label="Prev">\${ICONS.prev}</button>
        <button class="btn btn-primary" onclick="togglePlay()" style="width:100%">\${st.playing?ICONS.pause:ICONS.play}<span>\${st.playing?'${isAr ? 'إيقاف' : 'Pause'}':'${isAr ? 'تلاوة' : 'Play'}'}</span></button>
        <button class="btn btn-soft" style="padding:9px;font-weight:900;font-variant-numeric:tabular-nums" onclick="changeSpeed()">\${st.speed}x</button>
        <button class="btn btn-soft" style="padding:9px" onclick="setTab('reader')" aria-label="Read">\${ICONS.book}</button>
      </div>
    </div>\`;

  if(st.tab==='surahs'){
    const list = SURAHS.filter(s=>(s.ar+' '+s.en).toLowerCase().includes((st.q||'').toLowerCase()));
    root.innerHTML = playerCard + \`
      <input class="inp" style="margin-bottom:10px" placeholder="${isAr ? 'ابحث باسم السورة...' : 'Search Surah...'}" value="\${st.q||''}" oninput="st.q=this.value;render()"/>
      <div class="item-list">\${list.map(s=>\`
        <div class="list-row" style="\${st.current===s.id?'border-color:var(--acc);background:var(--acc-soft)':''}">
          <div style="cursor:pointer;flex:1;min-width:0" onclick="selectSurah(\${s.id}, true)">
            <div style="font-weight:800;font-size:13.5px;display:flex;align-items:center;gap:6px">
              <span class="badge" style="padding:2px 7px;font-size:10px">\${s.code}</span>
              <span>\${${isAr ? 's.ar' : 's.en'}}</span>
            </div>
            <div class="muted" style="margin-top:3px">\${${isAr ? 's.typeAr' : 's.typeEn'}} · \${s.ayahs} ${isAr ? 'آية' : 'Ayahs'}</div>
          </div>
          <div class="row" style="gap:6px;flex-shrink:0">
            <button class="btn btn-soft" style="padding:7px" onclick="toggleFav(\${s.id})" aria-label="Fav">\${st.favs.includes(s.id)?ICONS.starFill:ICONS.star}</button>
            <button class="btn btn-primary" style="padding:7px" onclick="selectSurah(\${s.id}, false)" aria-label="Play">\${st.current===s.id&&st.playing?ICONS.pause:ICONS.play}</button>
          </div>
        </div>\`).join('')}</div>\`;
  } else if(st.tab==='reader'){
    root.innerHTML = playerCard + \`
      <div class="card">
        <div class="row" style="margin-bottom:10px">
          <div style="font-weight:900;font-size:15px">\${cur.ar}</div>
          <div class="row" style="gap:6px">
            <button class="btn btn-outline" style="padding:5px 10px" onclick="st.fontSize=Math.max(14,(st.fontSize||18)-2);saveState(st);render()">A-</button>
            <button class="btn btn-outline" style="padding:5px 10px" onclick="st.fontSize=Math.min(28,(st.fontSize||18)+2);saveState(st);render()">A+</button>
          </div>
        </div>
        <div class="muted" style="margin-bottom:10px">\${${isAr ? 'cur.noteAr' : 'cur.noteEn'}}</div>
        <div style="background:var(--input);border:1px solid var(--border);border-radius:14px;padding:14px;line-height:2.1;font-size:\${st.fontSize||18}px;font-weight:600;text-align:center">
          \${cur.linesAr.map(ln=>'<div style="margin-bottom:6px">'+ln+'</div>').join('')}
        </div>
      </div>\`;
  } else if(st.tab==='azkar'){
    const zList = st.zCat==='all' ? AZKAR_DATA : AZKAR_DATA.filter(z=>z.cat===st.zCat);
    root.innerHTML = \`
      <div class="chips-row">
        \${[['all','${isAr ? 'الكل' : 'All'}'],['morning','${isAr ? 'الصباح' : 'Morning'}'],['evening','${isAr ? 'المساء' : 'Evening'}'],['sleep','${isAr ? 'النوم' : 'Sleep'}']].map(c=>\`
          <button class="chip \${st.zCat===c[0]?'active':''}" onclick="st.zCat='\${c[0]}';saveState(st);render()">\${c[1]}</button>
        \`).join('')}
      </div>
      <div class="item-list">\${zList.map(z=>{
        const cnt = st.zCounts[z.id] || 0;
        const done = cnt >= z.target;
        return \`
          <div class="card" style="margin:0;\${done?'border-color:var(--acc);opacity:0.85':''}">
            <div class="row" style="margin-bottom:8px">
              <span class="badge">\${z.ref}</span>
              <span class="muted" style="font-weight:800">\${cnt} / \${z.target}</span>
            </div>
            <div style="font-size:15px;line-height:1.85;font-weight:600;margin-bottom:10px">\${z.text}</div>
            <button class="btn \${done?'btn-soft':'btn-primary'}" style="width:100%" onclick="tapZikr('\${z.id}',\${z.target})">
              \${done ? ICONS.check + ' <span>${isAr ? 'تم الذكر' : 'Completed'}</span>' : '<span>${isAr ? 'تسبيح / قراءة (+1)' : 'Count (+1)'}</span>'}
            </button>
          </div>\`;
      }).join('')}</div>
      <button class="btn btn-outline" style="width:100%;margin-top:10px" onclick="st.zCounts={};saveState(st);render()">\${ICONS.refresh} <span>${isAr ? 'تصفير عداد الأذكار' : 'Reset Daily Azkar'}</span></button>\`;
  } else {
    root.innerHTML = \`
      <div class="card" style="text-align:center;padding:20px 14px">
        <div class="chips-row" style="justify-content:center">
          \${TASBEEH_PHRASES.map((p,i)=>\`<button class="chip \${st.phraseIdx===i?'active':''}" onclick="st.phraseIdx=\${i};st.tasbeeh=0;saveState(st);render()">\${p}</button>\`).join('')}
        </div>
        <div style="font-size:18px;font-weight:800;margin:8px 0">\${TASBEEH_PHRASES[st.phraseIdx||0]}</div>
        <div class="stat-num" style="font-size:48px;color:var(--acc);margin:8px 0">\${st.tasbeeh||0}</div>
        <div class="muted" style="margin-bottom:14px">${isAr ? 'الإجمالي الكلي:' : 'Total lifetime:'} <strong>\${st.tasbeehTotal||0}</strong></div>
        <div class="row" style="justify-content:center;gap:10px">
          <button class="btn btn-primary" style="flex:1;padding:14px 20px;font-size:15px" onclick="tapTasbeeh()">${isAr ? 'سبّح الآن +1' : 'Count +1'}</button>
          <button class="btn btn-outline" style="padding:14px" onclick="st.tasbeeh=0;saveState(st);render()">${isAr ? 'تصفير' : 'Reset'}</button>
        </div>
      </div>\`;
  }

  const nav=document.getElementById('bnav');
  if(nav){
    const tabs=[
      {id:'surahs',label:'${isAr ? 'السور' : 'Surahs'}',ico:'book'},
      {id:'reader',label:'${isAr ? 'المصحف' : 'Reader'}',ico:'note'},
      {id:'azkar',label:'${isAr ? 'الأذكار' : 'Azkar'}',ico:'sun'},
      {id:'tasbeeh',label:'${isAr ? 'المسبحة' : 'Tasbeeh'}',ico:'sparkles'}
    ];
    nav.style.gridTemplateColumns='repeat('+tabs.length+',1fr)';
    nav.innerHTML='<div class="nav-pill" id="nav-pill"></div>'+tabs.map(t=>\`<button class="\${st.tab===t.id?'active':''}" onclick="setTab('\${t.id}')">\${ICONS[t.ico]}<span>\${t.label}</span></button>\`).join('');
    requestAnimationFrame(moveNavPill);
  }
}
render();`;
}

function buildDevToolsScript(isAr: boolean): string {
  return `
let st = loadState({
  tab:'json',
  jsonIn:'{\\n  "app": "DevTools Pro",\\n  "offline": true,\\n  "sdk": 35,\\n  "features": ["JSON", "Base64", "Regex", "Colors"]\\n}',
  jsonOut:'',
  jsonErr:'',
  encIn:'APK Studio Pro v28 — DevTools',
  encOut:'',
  rxPat:'\\\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\\\.[A-Za-z]{2,}\\\\b',
  rxFlags:'gi',
  rxText:'Contact: dev@studio.io or support@mobile-build.dev for APK builds.',
  hex:'#6366f1',
  snippets:[]
});
function setTab(t){ st.tab=t; saveState(st); render(); }
function runJson(pretty){
  try{
    const parsed = JSON.parse(st.jsonIn);
    st.jsonOut = JSON.stringify(parsed, null, pretty ? 2 : 0);
    st.jsonErr = '';
    saveState(st); render();
    toast(${JSON.stringify(isAr ? 'JSON سليم 100%' : 'Valid JSON')});
  }catch(e){
    st.jsonErr = e && e.message ? e.message : 'Invalid JSON';
    saveState(st); render();
  }
}
function runEncode(mode){
  try{
    const v = st.encIn || '';
    if(mode==='b64e') st.encOut = btoa(unescape(encodeURIComponent(v)));
    else if(mode==='b64d') st.encOut = decodeURIComponent(escape(atob(v.trim())));
    else if(mode==='urle') st.encOut = encodeURIComponent(v);
    else if(mode==='urld') st.encOut = decodeURIComponent(v);
    else if(mode==='uuid'){
      st.encOut = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){
        const r = Math.random()*16|0, d = c==='x'?r:(r&0x3|0x8);
        return d.toString(16);
      });
    }
    saveState(st); render();
  }catch(e){
    st.encOut = 'Error: ' + (e && e.message ? e.message : 'Decode failed');
    saveState(st); render();
  }
}
function hexToRgb(h){
  const m = /^#?([0-9a-f]{6})$/i.exec((h||'').trim());
  if(!m) return {r:99,g:102,b:241};
  return {r:parseInt(m[1].slice(0,2),16),g:parseInt(m[1].slice(2,4),16),b:parseInt(m[1].slice(4,6),16)};
}
function rgbToHsl(r,g,b){
  r/=255;g/=255;b/=255;
  const max=Math.max(r,g,b),min=Math.min(r,g,b);
  let h=0,s=0,l=(max+min)/2;
  if(max!==min){
    const d=max-min;
    s=l>0.5?d/(2-max-min):d/(max+min);
    switch(max){case r:h=(g-b)/d+(g<b?6:0);break;case g:h=(b-r)/d+2;break;case b:h=(r-g)/d+4;break;}
    h/=6;
  }
  return Math.round(h*360)+', '+Math.round(s*100)+'%, '+Math.round(l*100)+'%';
}
function lum(r,g,b){
  const a=[r,g,b].map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});
  return 0.2126*a[0]+0.7152*a[1]+0.0722*a[2];
}
function saveSnippet(){
  const txt = st.tab==='json' ? (st.jsonOut||st.jsonIn) : st.tab==='encode' ? (st.encOut||st.encIn) : st.rxPat;
  if(!txt || !txt.trim()) return;
  st.snippets.unshift({id:Date.now(), tag:st.tab.toUpperCase(), code:txt.slice(0,500)});
  if(st.snippets.length>20) st.snippets.length=20;
  saveState(st); render();
  toast(${JSON.stringify(isAr ? 'تم حفظ القصاصة في المحفوظات' : 'Saved snippet offline')});
}
function escapeHtml(s){
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function render(){
  const root = document.getElementById('view-root');
  if(st.tab==='json'){
    const bytes = new Blob([st.jsonIn||'']).size;
    root.innerHTML = \`
      <div class="card">
        <div class="row" style="margin-bottom:8px">
          <span class="badge">\${ICONS.code} JSON Formatter</span>
          <span class="muted">\${bytes} B</span>
        </div>
        <textarea class="mono" rows="5" oninput="st.jsonIn=this.value;saveState(st)">\${escapeHtml(st.jsonIn)}</textarea>
        <div class="grid3" style="margin-top:8px">
          <button class="btn btn-primary" onclick="runJson(true)">${isAr ? 'تنسيق' : 'Format'}</button>
          <button class="btn btn-soft" onclick="runJson(false)">${isAr ? 'ضغط' : 'Minify'}</button>
          <button class="btn btn-outline" onclick="copyValue(st.jsonOut||st.jsonIn)">\${ICONS.copy} ${isAr ? 'نسخ' : 'Copy'}</button>
        </div>
        \${st.jsonErr ? \`<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(239,68,68,.14);color:#f87171;font-size:12px">\${escapeHtml(st.jsonErr)}</div>\` : ''}
      </div>
      \${st.jsonOut ? \`<div class="card"><div class="row" style="margin-bottom:6px"><span class="muted">${isAr ? 'المخرجات' : 'Output'}</span><button class="btn btn-soft" style="padding:5px 9px" onclick="saveSnippet()">\${ICONS.plus} ${isAr ? 'حفظ' : 'Save'}</button></div><div class="code-box">\${escapeHtml(st.jsonOut)}</div></div>\` : ''}\`;
  } else if(st.tab==='encode'){
    root.innerHTML = \`
      <div class="card">
        <div class="row" style="margin-bottom:8px"><span class="badge">Base64 / URL / UUID</span></div>
        <textarea class="mono" rows="3" oninput="st.encIn=this.value;saveState(st)">\${escapeHtml(st.encIn)}</textarea>
        <div class="grid2" style="margin-top:8px">
          <button class="btn btn-primary" onclick="runEncode('b64e')">Base64 Encode</button>
          <button class="btn btn-soft" onclick="runEncode('b64d')">Base64 Decode</button>
          <button class="btn btn-soft" onclick="runEncode('urle')">URL Encode</button>
          <button class="btn btn-outline" onclick="runEncode('urld')">URL Decode</button>
        </div>
        <button class="btn btn-outline" style="width:100%;margin-top:8px" onclick="runEncode('uuid')">\${ICONS.sparkles} Generate UUID v4</button>
      </div>
      \${st.encOut ? \`<div class="card"><div class="row" style="margin-bottom:6px"><span class="muted">${isAr ? 'النتيجة' : 'Result'}</span><button class="btn btn-soft" style="padding:5px 9px" onclick="copyValue(st.encOut)">\${ICONS.copy} ${isAr ? 'نسخ' : 'Copy'}</button></div><div class="code-box">\${escapeHtml(st.encOut)}</div></div>\` : ''}\`;
  } else if(st.tab==='regex'){
    let matchesCount = 0;
    let highlighted = escapeHtml(st.rxText);
    let rxErr = '';
    try{
      const re = new RegExp(st.rxPat || '', st.rxFlags || 'g');
      const all = st.rxText.match(re);
      matchesCount = all ? all.length : 0;
      highlighted = escapeHtml(st.rxText).replace(new RegExp(st.rxPat || '(?!)', st.rxFlags || 'g'), function(m){ return '<mark class="rx-hit">'+m+'</mark>'; });
    }catch(e){ rxErr = e && e.message ? e.message : 'Regex error'; }
    root.innerHTML = \`
      <div class="card">
        <div class="row" style="margin-bottom:8px"><span class="badge">Regex Tester</span><span class="badge">\${matchesCount} ${isAr ? 'تطابق' : 'matches'}</span></div>
        <div style="display:grid;grid-template-columns:1fr 68px;gap:8px;margin-bottom:8px">
          <input class="mono" placeholder="Pattern" value="\${escapeHtml(st.rxPat)}" oninput="st.rxPat=this.value;saveState(st);render()"/>
          <input class="mono" placeholder="Flags" value="\${escapeHtml(st.rxFlags)}" oninput="st.rxFlags=this.value;saveState(st);render()"/>
        </div>
        <textarea class="mono" rows="3" oninput="st.rxText=this.value;saveState(st);render()">\${escapeHtml(st.rxText)}</textarea>
        \${rxErr ? \`<div style="margin-top:8px;color:#f87171;font-size:12px">\${escapeHtml(rxErr)}</div>\` : \`<div class="code-box" style="margin-top:8px">\${highlighted}</div>\`}
      </div>\`;
  } else {
    const rgb = hexToRgb(st.hex);
    const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    const L = lum(rgb.r, rgb.g, rgb.b);
    const cWhite = ((1.05) / (L + 0.05)).toFixed(2);
    const cDark = ((L + 0.05) / 0.05).toFixed(2);
    root.innerHTML = \`
      <div class="card">
        <div class="row" style="margin-bottom:10px"><span class="badge">\${ICONS.palette} Color & WCAG</span><input type="color" value="\${escapeHtml(st.hex)}" oninput="st.hex=this.value;saveState(st);render()" style="width:44px;height:32px;padding:0;border:none;cursor:pointer"/></div>
        <input class="mono" value="\${escapeHtml(st.hex)}" oninput="if(/^#[0-9a-fA-F]{6}$/.test(this.value)){st.hex=this.value;saveState(st);render();}"/>
        <div class="grid2" style="margin-top:8px">
          <div class="list-row" style="padding:8px 10px"><span class="muted">RGB</span><span class="mono" style="font-size:11.5px">\${rgb.r}, \${rgb.g}, \${rgb.b}</span></div>
          <div class="list-row" style="padding:8px 10px"><span class="muted">HSL</span><span class="mono" style="font-size:11.5px">\${hsl}</span></div>
          <div class="list-row" style="padding:8px 10px"><span class="muted">vs #FFF</span><strong style="color:#fff;background:\${st.hex};padding:2px 8px;border-radius:6px">\${cWhite}:1</strong></div>
          <div class="list-row" style="padding:8px 10px"><span class="muted">vs #000</span><strong style="color:#000;background:\${st.hex};padding:2px 8px;border-radius:6px">\${cDark}:1</strong></div>
        </div>
      </div>
      <div class="card">
        <div class="row" style="margin-bottom:8px"><span style="font-weight:800;font-size:13px">${isAr ? 'محفوظات المطور' : 'Saved Snippets'} (\${st.snippets.length})</span></div>
        <div class="item-list">\${st.snippets.length ? st.snippets.map((sn,idx)=>\`
          <div class="list-row">
            <div style="min-width:0;flex:1"><span class="badge">\${sn.tag}</span><div class="mono muted" style="margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">\${escapeHtml(sn.code)}</div></div>
            <div class="row" style="gap:4px">
              <button class="btn btn-soft" style="padding:6px" onclick="copyValue(st.snippets[\${idx}].code)">\${ICONS.copy}</button>
              <button class="btn btn-danger" style="padding:6px" onclick="st.snippets.splice(\${idx},1);saveState(st);render()">\${ICONS.trash}</button>
            </div>
          </div>\`).join('') : '<div class="muted" style="text-align:center">${isAr ? 'لا توجد قصاصات محفوظة بعد' : 'No saved snippets yet'}</div>'}</div>
      </div>\`;
  }

  const nav=document.getElementById('bnav');
  if(nav){
    const tabs=[
      {id:'json',label:'JSON',ico:'code'},
      {id:'encode',label:'Encode',ico:'sliders'},
      {id:'regex',label:'Regex',ico:'search'},
      {id:'colors',label:'${isAr ? 'ألوان' : 'Colors'}',ico:'palette'}
    ];
    nav.style.gridTemplateColumns='repeat('+tabs.length+',1fr)';
    nav.innerHTML='<div class="nav-pill" id="nav-pill"></div>'+tabs.map(t=>\`<button class="\${st.tab===t.id?'active':''}" onclick="setTab('\${t.id}')">\${ICONS[t.ico]}<span>\${t.label}</span></button>\`).join('');
    requestAnimationFrame(moveNavPill);
  }
}
render();`;
}

function buildTasksNotesScript(isAr: boolean): string {
  return `
let st = loadState({
  tab:'tasks',
  filter:'all',
  tasks:[
    {id:1,text:${JSON.stringify(isAr ? 'مراجعة واجهات التطبيق وتجربة الألوان' : 'Review app layouts & brand contrast')},prio:'high',done:true},
    {id:2,text:${JSON.stringify(isAr ? 'تصدير حزمة APK النهائية للتجربة' : 'Export final APK build for device QA')},prio:'medium',done:false},
    {id:3,text:${JSON.stringify(isAr ? 'جلسة تركيز بومودورو 25 دقيقة' : 'Complete a 25m deep focus sprint')},prio:'low',done:false}
  ],
  notes:[
    {id:101,title:${JSON.stringify(isAr ? 'ملاحظات الإصدار القادم' : 'Release Checklist')},body:${JSON.stringify(isAr ? 'تفعيل التخزين أوفلاين وفحص الأيقونة 512px.' : 'Verify offline cache & 512px adaptive icon.')},color:'#6366f1'},
    {id:102,title:${JSON.stringify(isAr ? 'أفكار التطوير' : 'Product Ideas')},body:${JSON.stringify(isAr ? 'إضافة الوضع الداكن وإشعارات التذكير اليومية.' : 'Add daily task reminders and dark theme toggle.')},color:'#10b981'}
  ],
  noteQuery:'',
  pomoPreset:25,
  pomoSec:1500,
  pomoRunning:false,
  pomoDone:2
});
let pomoTimer = null;
function ensurePomoTimer(){
  if(pomoTimer){ clearInterval(pomoTimer); pomoTimer=null; }
  if(!st.pomoRunning) return;
  pomoTimer = setInterval(()=>{
    if(!st.pomoRunning) return;
    if(st.pomoSec > 0){
      st.pomoSec--;
      const tEl = document.getElementById('pomo-time');
      if(tEl) tEl.textContent = fmtSec(st.pomoSec);
      const rEl = document.getElementById('pomo-ring');
      if(rEl){
        const total = (st.pomoPreset||25)*60;
        const pct = total>0 ? st.pomoSec/total : 0;
        rEl.style.strokeDashoffset = String(289 * (1 - pct));
      }
    } else {
      st.pomoRunning = false;
      st.pomoDone = (st.pomoDone||0) + 1;
      st.pomoSec = (st.pomoPreset||25)*60;
      saveState(st);
      try{
        if(window.AndroidBridge && AndroidBridge.showNotification){
          AndroidBridge.showNotification(404, ${JSON.stringify(isAr ? 'انتهت جلسة التركيز!' : 'Focus Sprint Complete!')}, ${JSON.stringify(isAr ? 'أحسنت! خذ استراحة قصيرة الآن.' : 'Great job! Take a short break.')}, '');
        }
        if(window.AndroidBridge && AndroidBridge.vibrate) AndroidBridge.vibrate(120);
      }catch(e){}
      toast(${JSON.stringify(isAr ? 'انتهت جلسة التركيز بنجاح' : 'Focus session finished!')});
      render();
    }
  }, 1000);
}
function fmtSec(sec){
  const s = Math.max(0, Number(sec)||0);
  return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
}
function setTab(t){ st.tab=t; saveState(st); render(); }
function addTask(){
  const inp = document.getElementById('t-inp');
  const pr = document.getElementById('t-prio');
  const v = inp ? inp.value.trim() : '';
  if(!v) return;
  st.tasks.unshift({id:Date.now(),text:v,prio:pr?pr.value:'medium',done:false});
  saveState(st); render();
}
function addNote(){
  const t = document.getElementById('n-title');
  const b = document.getElementById('n-body');
  const c = document.getElementById('n-col');
  const title = t ? t.value.trim() : '';
  const body = b ? b.value.trim() : '';
  if(!title && !body) return;
  st.notes.unshift({id:Date.now(),title:title||(${JSON.stringify(isAr ? 'ملاحظة سريعة' : 'Quick Note')}),body:body,color:c?c.value:'#6366f1'});
  saveState(st); render();
  toast(${JSON.stringify(isAr ? 'تم حفظ الملاحظة' : 'Note saved')});
}
function prioLabel(p){
  if(p==='high') return {txt:'${isAr ? 'عالية' : 'High'}',col:'#ef4444'};
  if(p==='low') return {txt:'${isAr ? 'منخفضة' : 'Low'}',col:'#10b981'};
  return {txt:'${isAr ? 'متوسطة' : 'Medium'}',col:'#f59e0b'};
}
function escHtml(s){
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function render(){
  const root = document.getElementById('view-root');
  if(st.tab==='tasks'){
    const doneCnt = st.tasks.filter(x=>x.done).length;
    const total = st.tasks.length;
    const pct = total ? Math.round((doneCnt/total)*100) : 0;
    const dash = 176 - (176 * pct / 100);
    const list = st.tasks.filter(t=>st.filter==='all'||(st.filter==='done'?t.done:!t.done));
    root.innerHTML = \`
      <div class="card row">
        <div>
          <div style="font-weight:800;font-size:14px">${isAr ? 'مؤشر الإنجاز اليومي' : 'Daily Completion'}</div>
          <div class="muted" style="margin-top:3px">\${doneCnt} / \${total} ${isAr ? 'مهمة مكتملة' : 'tasks completed'}</div>
        </div>
        <svg width="64" height="64" viewBox="0 0 64 64">
          <circle class="ring-track" cx="32" cy="32" r="28" fill="none" stroke-width="6"/>
          <circle class="ring-val" cx="32" cy="32" r="28" fill="none" stroke-width="6" stroke-dasharray="176" stroke-dashoffset="\${dash}" stroke-linecap="round" transform="rotate(-90 32 32)"/>
          <text x="32" y="37" text-anchor="middle" fill="var(--text)" font-size="13" font-weight="800">\${pct}%</text>
        </svg>
      </div>
      <div class="card" style="display:grid;gap:8px">
        <input id="t-inp" class="inp" placeholder="${isAr ? 'أضف مهمة جديدة...' : 'Add a new task...'}"/>
        <div style="display:grid;grid-template-columns:1fr auto;gap:8px">
          <select id="t-prio">
            <option value="high">${isAr ? 'أولوية عالية' : 'High Priority'}</option>
            <option value="medium" selected>${isAr ? 'أولوية متوسطة' : 'Medium Priority'}</option>
            <option value="low">${isAr ? 'أولوية منخفضة' : 'Low Priority'}</option>
          </select>
          <button class="btn btn-primary" onclick="addTask()">\${ICONS.plus} ${isAr ? 'إضافة' : 'Add'}</button>
        </div>
      </div>
      <div class="chips-row">
        \${[['all','${isAr ? 'الكل' : 'All'}'],['todo','${isAr ? 'قيد التنفيذ' : 'Active'}'],['done','${isAr ? 'مكتملة' : 'Done'}']].map(f=>\`
          <button class="chip \${st.filter===f[0]?'active':''}" onclick="st.filter='\${f[0]}';saveState(st);render()">\${f[1]}</button>
        \`).join('')}
      </div>
      <div class="item-list">\${list.map(t=>{
        const pr = prioLabel(t.prio);
        return \`
          <div class="list-row">
            <button class="btn \${t.done?'btn-primary':'btn-outline'}" style="padding:7px;flex-shrink:0" onclick="const x=st.tasks.find(i=>i.id===\${t.id});if(x){x.done=!x.done;saveState(st);render();}">\${ICONS.check}</button>
            <div style="flex:1;min-width:0">
              <div style="font-size:13px;font-weight:700;\${t.done?'text-decoration:line-through;opacity:0.55':''}">\${escHtml(t.text)}</div>
              <span style="display:inline-block;margin-top:3px;font-size:10px;font-weight:800;color:\${pr.col}">\${pr.txt}</span>
            </div>
            <button class="btn btn-danger" style="padding:7px" onclick="st.tasks=st.tasks.filter(i=>i.id!==\${t.id});saveState(st);render()">\${ICONS.trash}</button>
          </div>\`;
      }).join('')}</div>\`;
  } else if(st.tab==='notes'){
    const filtered = st.notes.filter(n=>(n.title+' '+n.body).toLowerCase().includes((st.noteQuery||'').toLowerCase()));
    root.innerHTML = \`
      <div class="card" style="display:grid;gap:8px">
        <input id="n-title" class="inp" placeholder="${isAr ? 'عنوان الملاحظة...' : 'Note title...'}"/>
        <textarea id="n-body" rows="2" placeholder="${isAr ? 'اكتب تفاصيل الملاحظة لحفظها أوفلاين...' : 'Write your note offline...'}"></textarea>
        <div class="row">
          <select id="n-col" style="width:auto">
            <option value="#6366f1">${isAr ? 'أزرق نيلي' : 'Indigo'}</option>
            <option value="#10b981">${isAr ? 'أخضر زمردي' : 'Emerald'}</option>
            <option value="#f59e0b">${isAr ? 'ذهبي دافئ' : 'Amber'}</option>
            <option value="#ec4899">${isAr ? 'وردي' : 'Rose'}</option>
          </select>
          <button class="btn btn-primary" onclick="addNote()">\${ICONS.plus} ${isAr ? 'حفظ الملاحظة' : 'Save Note'}</button>
        </div>
      </div>
      <input class="inp" style="margin-bottom:10px" placeholder="${isAr ? 'بحث في الملاحظات...' : 'Search notes...'}" value="\${escHtml(st.noteQuery)}" oninput="st.noteQuery=this.value;render()"/>
      <div class="item-list">\${filtered.map(n=>\`
        <div class="card" style="margin:0;border-inline-start:4px solid \${n.color}">
          <div class="row" style="margin-bottom:6px">
            <strong style="font-size:13.5px">\${escHtml(n.title)}</strong>
            <button class="btn btn-danger" style="padding:6px" onclick="st.notes=st.notes.filter(x=>x.id!==\${n.id});saveState(st);render()">\${ICONS.trash}</button>
          </div>
          <div class="muted" style="font-size:12.5px;line-height:1.65;color:var(--text);opacity:0.86">\${escHtml(n.body)}</div>
        </div>\`).join('')}</div>\`;
  } else {
    const total = (st.pomoPreset||25)*60;
    const pct = total>0 ? (st.pomoSec||0)/total : 0;
    const dash = 289 * (1 - pct);
    root.innerHTML = \`
      <div class="card" style="text-align:center;padding:20px 14px">
        <div class="chips-row" style="justify-content:center">
          \${[[25,'${isAr ? 'تركيز 25د' : 'Focus 25m'}'],[5,'${isAr ? 'راحة 5د' : 'Break 5m'}'],[15,'${isAr ? 'استراحة 15د' : 'Long 15m'}']].map(p=>\`
            <button class="chip \${st.pomoPreset===p[0]?'active':''}" onclick="st.pomoRunning=false;st.pomoPreset=\${p[0]};st.pomoSec=\${p[0]*60};saveState(st);ensurePomoTimer();render()">\${p[1]}</button>
          \`).join('')}
        </div>
        <div style="position:relative;width:128px;height:128px;margin:10px auto">
          <svg width="128" height="128" viewBox="0 0 108 108">
            <circle class="ring-track" cx="54" cy="54" r="46" fill="none" stroke-width="7"/>
            <circle id="pomo-ring" class="ring-val" cx="54" cy="54" r="46" fill="none" stroke-width="7" stroke-dasharray="289" stroke-dashoffset="\${dash}" stroke-linecap="round" transform="rotate(-90 54 54)"/>
          </svg>
          <div id="pomo-time" class="stat-num" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px">\${fmtSec(st.pomoSec)}</div>
        </div>
        <div class="muted" style="margin-bottom:12px">${isAr ? 'الجلسات المكتملة اليوم:' : 'Completed sessions:'} <strong>\${st.pomoDone||0}</strong></div>
        <div class="row" style="justify-content:center;gap:8px">
          <button class="btn btn-primary" style="min-width:130px" onclick="st.pomoRunning=!st.pomoRunning;saveState(st);ensurePomoTimer();render()">\${st.pomoRunning?ICONS.pause:ICONS.play}<span>\${st.pomoRunning?'${isAr ? 'إيقاف مؤقت' : 'Pause'}':'${isAr ? 'بدء التركيز' : 'Start Focus'}'}</span></button>
          <button class="btn btn-outline" onclick="st.pomoRunning=false;st.pomoSec=(st.pomoPreset||25)*60;saveState(st);ensurePomoTimer();render()">\${ICONS.refresh}</button>
        </div>
      </div>\`;
    ensurePomoTimer();
  }

  const nav=document.getElementById('bnav');
  if(nav){
    const tabs=[
      {id:'tasks',label:'${isAr ? 'المهام' : 'Tasks'}',ico:'check'},
      {id:'notes',label:'${isAr ? 'الملاحظات' : 'Notes'}',ico:'note'},
      {id:'focus',label:'${isAr ? 'التركيز' : 'Focus'}',ico:'clock'}
    ];
    nav.style.gridTemplateColumns='repeat('+tabs.length+',1fr)';
    nav.innerHTML='<div class="nav-pill" id="nav-pill"></div>'+tabs.map(t=>\`<button class="\${st.tab===t.id?'active':''}" onclick="setTab('\${t.id}')">\${ICONS[t.ico]}<span>\${t.label}</span></button>\`).join('');
    requestAnimationFrame(moveNavPill);
  }
}
render();`;
}
