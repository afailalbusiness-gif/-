import { UiLang } from '../types';

export type OfflineFeatureId =
  | 'search'
  | 'themeToggle'
  | 'favorites'
  | 'bottomNav'
  | 'tasbeeh'
  | 'stats'
  | 'share';

export interface OfflineFeatureMeta {
  id: OfflineFeatureId;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  iconSvg: string;
}

export const OFFLINE_FEATURES_LIST: OfflineFeatureMeta[] = [
  {
    id: 'search',
    titleAr: 'شريط بحث فوري',
    titleEn: 'Instant Search Bar',
    descAr: 'تصفية وبحث لحظي في بطاقات ومحتوى التطبيق',
    descEn: 'Real-time filtering of cards and list items',
    iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
  },
  {
    id: 'themeToggle',
    titleAr: 'زر تبديل الوضع الليلي/النهاري',
    titleEn: 'Dark / Light Theme Toggle',
    descAr: 'زر أنيق لتبديل ألوان الواجهة بين الليلي والنهاري',
    descEn: 'Switch interface theme between dark and light',
    iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  },
  {
    id: 'favorites',
    titleAr: 'نظام المفضلة المحفوظ محلياً',
    titleEn: 'Local Favorites System',
    descAr: 'حفظ واسترجاع العناصر المفضلة في ذاكرة المتصفح',
    descEn: 'Save and view starred items in localStorage',
    iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
  },
  {
    id: 'bottomNav',
    titleAr: 'شريط تنقل سفلي',
    titleEn: 'Bottom Navigation Bar',
    descAr: 'شريط عائم للتنقل بين أقسام التطبيق مع مؤشر منزلق',
    descEn: 'Docked bottom bar with animated sliding pill',
    iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>',
  },
  {
    id: 'tasbeeh',
    titleAr: 'مسبحة / عداد تفاعلي',
    titleEn: 'Interactive Tasbeeh / Counter',
    descAr: 'عداد نقرات رقمي مع زر تصفير واهتزاز تفاعلي',
    descEn: 'Clicker counter with reset and pulse animation',
    iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
  },
  {
    id: 'stats',
    titleAr: 'بطاقة إحصائيات',
    titleEn: 'Live Stats Dashboard Card',
    descAr: 'عرض أرقام ونسب الإنجاز والمؤشرات الحيوية',
    descEn: 'Display 3 key performance and analytics metrics',
    iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/></svg>',
  },
  {
    id: 'share',
    titleAr: 'زر مشاركة / واتساب',
    titleEn: 'Direct Share / WhatsApp',
    descAr: 'مشاركة رابط التطبيق ومحتواه عبر واتساب والشبكات',
    descEn: 'Instant native share and WhatsApp direct link',
    iconSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>',
  },
];

export const VIBRANT_OFFLINE_PALETTES = [
  { accent: '#2563EB', soft: 'rgba(37,99,235,0.16)', name: 'Royal Sapphire' },
  { accent: '#10B981', soft: 'rgba(16,185,129,0.16)', name: 'Emerald Forest' },
  { accent: '#7C3AED', soft: 'rgba(124,58,237,0.16)', name: 'Vivid Violet' },
  { accent: '#F97316', soft: 'rgba(249,115,22,0.16)', name: 'Sunset Amber' },
  { accent: '#0D9488', soft: 'rgba(13,148,136,0.16)', name: 'Ocean Teal' },
  { accent: '#E11D48', soft: 'rgba(225,29,72,0.16)', name: 'Crimson Rose' },
  { accent: '#D97706', soft: 'rgba(217,119,6,0.16)', name: 'Warm Gold' },
  { accent: '#4F46E5', soft: 'rgba(79,70,229,0.16)', name: 'Deep Indigo' },
  { accent: '#0284C7', soft: 'rgba(2,132,199,0.16)', name: 'Cyan Sky' },
  { accent: '#65A30D', soft: 'rgba(101,163,13,0.16)', name: 'Fresh Lime' },
];

function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Re-styles an offline generated HTML app by injecting fresh color tokens and theme parameters.
 */
export function restyleOfflineAppHtml(
  html: string,
  _uiLang?: UiLang
): { html: string; paletteName: string } {
  if (!html || !html.includes('<style')) {
    return { html, paletteName: 'Default' };
  }

  const chosenPal =
    VIBRANT_OFFLINE_PALETTES[Math.floor(Math.random() * VIBRANT_OFFLINE_PALETTES.length)];
  const radii = ['10px', '14px', '18px', '24px'];
  const chosenRadius = radii[Math.floor(Math.random() * radii.length)];
  const flipTheme = Math.random() > 0.45;

  let next = html;

  // Replace accent variables
  next = next.replace(/--acc:\s*[^;]+;/g, `--acc:${chosenPal.accent};`);
  next = next.replace(/--acc-soft:\s*[^;]+;/g, `--acc-soft:${chosenPal.soft};`);
  next = next.replace(/--r:\s*[^;]+;/g, `--r:${chosenRadius};`);

  if (flipTheme) {
    next = next.replace(/--bg:\s*[^;]+;/g, '--bg:#090d16;');
    next = next.replace(/--card:\s*[^;]+;/g, '--card:rgba(15,23,42,0.88);');
    next = next.replace(/--border:\s*[^;]+;/g, '--border:rgba(148,163,184,0.18);');
    next = next.replace(/--text:\s*[^;]+;/g, '--text:#f8fafc;');
    next = next.replace(/--muted:\s*[^;]+;/g, '--muted:#94a3b8;');
    next = next.replace(/--input:\s*[^;]+;/g, '--input:rgba(2,6,23,0.72);');
    next = next.replace(/--nav:\s*[^;]+;/g, '--nav:rgba(10,15,28,0.94);');
  } else {
    next = next.replace(/--bg:\s*[^;]+;/g, '--bg:#f8fafc;');
    next = next.replace(/--card:\s*[^;]+;/g, '--card:rgba(255,255,255,0.96);');
    next = next.replace(/--border:\s*[^;]+;/g, '--border:rgba(15,23,42,0.09);');
    next = next.replace(/--text:\s*[^;]+;/g, '--text:#0f172a;');
    next = next.replace(/--muted:\s*[^;]+;/g, '--muted:#475569;');
    next = next.replace(/--input:\s*[^;]+;/g, '--input:#ffffff;');
    next = next.replace(/--nav:\s*[^;]+;/g, '--nav:rgba(255,255,255,0.94);');
  }

  return { html: next, paletteName: chosenPal.name };
}

/**
 * Checks which offline features exist in the HTML.
 */
export function detectOfflineFeatures(html: string): Record<OfflineFeatureId, boolean> {
  const code = html || '';
  return {
    search: code.includes('id="offline-feature-search"'),
    themeToggle: code.includes('id="offline-feature-themeToggle"'),
    favorites: code.includes('id="offline-feature-favorites"'),
    bottomNav: code.includes('id="offline-feature-bottomNav"'),
    tasbeeh: code.includes('id="offline-feature-tasbeeh"'),
    stats: code.includes('id="offline-feature-stats"'),
    share: code.includes('id="offline-feature-share"'),
  };
}

/**
 * Checks for custom user-added sections.
 */
export function detectOfflineSections(
  html: string
): Array<{ id: string; title: string }> {
  const code = html || '';
  const regex =
    /<!-- OFFLINE_SECTION_START:([a-zA-Z0-9_-]+) -->[\s\S]*?<div class="custom-sec-title">([^<]+)<\/div>[\s\S]*?<!-- OFFLINE_SECTION_END:\1 -->/g;
  const list: Array<{ id: string; title: string }> = [];
  let m: RegExpExecArray | null;
  while ((m = regex.exec(code)) !== null) {
    list.push({ id: m[1], title: m[2].trim() });
  }
  return list;
}

/**
 * Injects or removes an offline feature card in the HTML.
 */
export function toggleOfflineFeature(
  html: string,
  featureId: OfflineFeatureId,
  enable: boolean,
  uiLang: UiLang
): string {
  const isAr = uiLang === 'ar' || uiLang === 'ur';
  let next = html || '';

  // First remove any existing instance
  const pattern = new RegExp(
    `<!-- OFFLINE_FEATURE_START:${featureId} -->[\\s\\S]*?<!-- OFFLINE_FEATURE_END:${featureId} -->`,
    'g'
  );
  next = next.replace(pattern, '').trim();

  if (!enable) {
    return next;
  }

  // Generate the feature block HTML
  let blockHtml = '';

  if (featureId === 'search') {
    blockHtml = `
<!-- OFFLINE_FEATURE_START:search -->
<div id="offline-feature-search" class="card" style="margin-bottom:12px;padding:12px 14px;border:1px solid var(--acc);box-shadow:0 6px 20px -8px var(--acc-soft);">
  <div style="display:flex;align-items:center;gap:8px;">
    <span style="color:var(--acc);display:inline-flex;">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
    </span>
    <input type="text" class="inp" placeholder="${isAr ? 'بحث فوري في محتوى التطبيق...' : 'Live instant search in app content...'}" oninput="
      const q = this.value.toLowerCase().trim();
      document.querySelectorAll('.card:not(#offline-feature-search), .list-row, .q-item').forEach(el => {
        el.style.display = (!q || el.innerText.toLowerCase().includes(q)) ? '' : 'none';
      });
    " style="flex:1;padding:8px 12px;font-size:12.5px;" />
  </div>
</div>
<!-- OFFLINE_FEATURE_END:search -->`;
  } else if (featureId === 'themeToggle') {
    blockHtml = `
<!-- OFFLINE_FEATURE_START:themeToggle -->
<div id="offline-feature-themeToggle" class="card" style="margin-bottom:12px;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;">
  <div style="display:flex;align-items:center;gap:8px;">
    <span style="color:var(--acc);display:inline-flex;">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
    </span>
    <span style="font-size:12.5px;font-weight:800;">${isAr ? 'مظهر التطبيق (ليلي / نهاري)' : 'Theme Mode (Dark / Light)'}</span>
  </div>
  <button class="btn btn-soft" onclick="
    const isDark = document.body.classList.toggle('dark-theme-override');
    const r = document.documentElement;
    if (isDark) {
      r.style.setProperty('--bg', '#090d16');
      r.style.setProperty('--card', 'rgba(15,23,42,0.92)');
      r.style.setProperty('--border', 'rgba(148,163,184,0.18)');
      r.style.setProperty('--text', '#f8fafc');
      r.style.setProperty('--muted', '#94a3b8');
      r.style.setProperty('--input', 'rgba(2,6,23,0.72)');
    } else {
      r.style.setProperty('--bg', '#f8fafc');
      r.style.setProperty('--card', 'rgba(255,255,255,0.96)');
      r.style.setProperty('--border', 'rgba(15,23,42,0.09)');
      r.style.setProperty('--text', '#0f172a');
      r.style.setProperty('--muted', '#475569');
      r.style.setProperty('--input', '#ffffff');
    }
  " style="padding:6px 12px;font-size:11.5px;">${isAr ? 'تبديل المظهر' : 'Toggle'}</button>
</div>
<!-- OFFLINE_FEATURE_END:themeToggle -->`;
  } else if (featureId === 'favorites') {
    blockHtml = `
<!-- OFFLINE_FEATURE_START:favorites -->
<div id="offline-feature-favorites" class="card" style="margin-bottom:12px;padding:12px 14px;">
  <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
    <span style="font-size:13px;font-weight:800;display:flex;align-items:center;gap:6px;">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;color:#f43f5e"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
      <span>${isAr ? 'قائمة المفضلة المحفوظة' : 'My Saved Favorites'}</span>
    </span>
    <span id="offline-fav-count" class="badge">0 ${isAr ? 'عناصر' : 'items'}</span>
  </div>
  <div id="offline-fav-list" style="font-size:12px;color:var(--muted);line-height:1.6;">
    ${isAr ? 'اضغط على رمز النجمة أو القلب في أي بطاقة لحفظها هنا.' : 'Tap star or heart on any card to save it here.'}
  </div>
</div>
<!-- OFFLINE_FEATURE_END:favorites -->`;
  } else if (featureId === 'bottomNav') {
    blockHtml = `
<!-- OFFLINE_FEATURE_START:bottomNav -->
<div id="offline-feature-bottomNav" style="position:fixed;bottom:12px;left:12px;right:12px;max-width:516px;margin:0 auto;background:var(--nav);border:1px solid var(--border);border-radius:20px;padding:6px;display:grid;grid-template-columns:repeat(4,1fr);gap:4px;backdrop-filter:blur(18px);box-shadow:0 12px 32px -10px rgba(0,0,0,.45);z-index:45;">
  <button style="background:transparent;border:none;color:var(--acc);padding:8px 4px;border-radius:12px;font-size:11px;font-weight:800;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10"/></svg>
    <span>${isAr ? 'الرئيسية' : 'Home'}</span>
  </button>
  <button style="background:transparent;border:none;color:var(--muted);padding:8px 4px;border-radius:12px;font-size:11px;font-weight:700;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
    <span>${isAr ? 'بحث' : 'Search'}</span>
  </button>
  <button style="background:transparent;border:none;color:var(--muted);padding:8px 4px;border-radius:12px;font-size:11px;font-weight:700;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
    <span>${isAr ? 'المفضلة' : 'Saved'}</span>
  </button>
  <button style="background:transparent;border:none;color:var(--muted);padding:8px 4px;border-radius:12px;font-size:11px;font-weight:700;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
    <span>${isAr ? 'الإعدادات' : 'Settings'}</span>
  </button>
</div>
<!-- OFFLINE_FEATURE_END:bottomNav -->`;
  } else if (featureId === 'tasbeeh') {
    blockHtml = `
<!-- OFFLINE_FEATURE_START:tasbeeh -->
<div id="offline-feature-tasbeeh" class="card" style="margin-bottom:12px;padding:14px;text-align:center;border:1px solid var(--acc);">
  <div style="font-size:12px;font-weight:800;color:var(--muted);margin-bottom:6px;">${isAr ? 'مسبحة / عداد الذكر والاستغفار' : 'Tasbeeh & Counter Tool'}</div>
  <div id="offline-tasbeeh-num" style="font-size:36px;font-weight:900;color:var(--acc);margin-bottom:10px;font-variant-numeric:tabular-nums;">0</div>
  <div style="display:flex;align-items:center;justify-content:center;gap:10px;">
    <button class="btn btn-primary" onclick="
      const el = document.getElementById('offline-tasbeeh-num');
      el.innerText = Number(el.innerText || 0) + 1;
    " style="min-width:110px;padding:10px 18px;font-size:14px;">${isAr ? 'تسبيح / عد (+1)' : 'Count (+1)'}</button>
    <button class="btn btn-outline" onclick="
      document.getElementById('offline-tasbeeh-num').innerText = '0';
    " style="padding:10px 14px;font-size:12px;">${isAr ? 'تصفير' : 'Reset'}</button>
  </div>
</div>
<!-- OFFLINE_FEATURE_END:tasbeeh -->`;
  } else if (featureId === 'stats') {
    blockHtml = `
<!-- OFFLINE_FEATURE_START:stats -->
<div id="offline-feature-stats" class="card" style="margin-bottom:12px;padding:14px;">
  <div style="font-size:12px;font-weight:800;color:var(--muted);margin-bottom:10px;">${isAr ? 'لوحة المؤشرات والإحصائيات' : 'Performance Indicators'}</div>
  <div class="grid3" style="text-align:center;">
    <div style="padding:8px;background:var(--input);border-radius:12px;border:1px solid var(--border);">
      <div style="font-size:18px;font-weight:900;color:var(--acc);">98%</div>
      <div class="muted" style="font-size:10.5px;margin-top:2px;">${isAr ? 'الإنجاز' : 'Completion'}</div>
    </div>
    <div style="padding:8px;background:var(--input);border-radius:12px;border:1px solid var(--border);">
      <div style="font-size:18px;font-weight:900;color:#10b981;">24</div>
      <div class="muted" style="font-size:10.5px;margin-top:2px;">${isAr ? 'المهام' : 'Tasks'}</div>
    </div>
    <div style="padding:8px;background:var(--input);border-radius:12px;border:1px solid var(--border);">
      <div style="font-size:18px;font-weight:900;color:#f59e0b;">15d</div>
      <div class="muted" style="font-size:10.5px;margin-top:2px;">${isAr ? 'الاستمرارية' : 'Streak'}</div>
    </div>
  </div>
</div>
<!-- OFFLINE_FEATURE_END:stats -->`;
  } else if (featureId === 'share') {
    blockHtml = `
<!-- OFFLINE_FEATURE_START:share -->
<div id="offline-feature-share" class="card" style="margin-bottom:12px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
  <div style="min-width:0;">
    <div style="font-size:12.5px;font-weight:800;">${isAr ? 'مشاركة التطبيق' : 'Share Application'}</div>
    <div class="muted" style="font-size:11px;">${isAr ? 'أرسل التطبيق لأصدقائك عبر واتساب' : 'Direct WhatsApp and native share'}</div>
  </div>
  <button class="btn btn-primary" onclick="
    if (navigator.share) {
      navigator.share({ title: document.title, url: window.location.href });
    } else {
      window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(document.title + ' ' + window.location.href), '_blank');
    }
  " style="padding:8px 14px;font-size:12px;gap:6px;">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
    <span>${isAr ? 'مشاركة' : 'Share'}</span>
  </button>
</div>
<!-- OFFLINE_FEATURE_END:share -->`;
  }

  // Insert inside the first .app-shell or #view-root or before </body>
  if (next.includes('class="app-shell"')) {
    next = next.replace(
      'class="app-shell">',
      `class="app-shell">\n${blockHtml}`
    );
  } else if (next.includes('</body>')) {
    next = next.replace('</body>', `${blockHtml}\n</body>`);
  } else {
    next += `\n${blockHtml}`;
  }

  return next;
}

/**
 * Adds a custom interactive section to the HTML.
 */
export function addOfflineCustomSection(
  html: string,
  section: { title: string; body: string; btnLabel?: string; btnUrl?: string },
  isAr: boolean
): string {
  const sectionId = `sec_${Date.now()}`;
  const title = escapeHtml(section.title.trim() || (isAr ? 'قسم جديد' : 'New Section'));
  const body = escapeHtml(section.body.trim() || (isAr ? 'محتوى توضيحي للقسم الجديد.' : 'Custom content for this section.'));
  const btnLabel = section.btnLabel?.trim() ? escapeHtml(section.btnLabel.trim()) : '';

  const btnHtml = btnLabel
    ? `<div style="margin-top:10px;"><button class="btn btn-primary" onclick="if(typeof toast==='function'){toast('${btnLabel}');}else{var t=document.createElement('div');t.textContent='${btnLabel}';t.style.cssText='position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:8px 14px;border-radius:10px;font-size:12px;font-weight:700;z-index:9999;border:1px solid rgba(148,163,184,.3)';document.body.appendChild(t);setTimeout(function(){t.remove();},2200);}" style="padding:8px 14px;font-size:12px;">${btnLabel}</button></div>`
    : '';

  const sectionHtml = `
<!-- OFFLINE_SECTION_START:${sectionId} -->
<div id="${sectionId}" class="card" style="margin-bottom:12px;padding:14px;border:1px solid var(--border);">
  <div class="row" style="margin-bottom:6px;">
    <div class="custom-sec-title" style="font-weight:800;font-size:14px;color:var(--text);">${title}</div>
    <span class="badge" style="font-size:10px;">${isAr ? 'مخصص' : 'Custom'}</span>
  </div>
  <div style="font-size:12.5px;color:var(--muted);line-height:1.6;">${body}</div>
  ${btnHtml}
</div>
<!-- OFFLINE_SECTION_END:${sectionId} -->`;

  let next = html;
  if (next.includes('class="app-shell"')) {
    next = next.replace('class="app-shell">', `class="app-shell">\n${sectionHtml}`);
  } else if (next.includes('</body>')) {
    next = next.replace('</body>', `${sectionHtml}\n</body>`);
  } else {
    next += `\n${sectionHtml}`;
  }

  return next;
}

/**
 * Removes a custom section from the HTML.
 */
export function removeOfflineCustomSection(html: string, sectionId: string): string {
  const pattern = new RegExp(
    `<!-- OFFLINE_SECTION_START:${sectionId} -->[\\s\\S]*?<!-- OFFLINE_SECTION_END:${sectionId} -->`,
    'g'
  );
  return (html || '').replace(pattern, '').trim();
}
