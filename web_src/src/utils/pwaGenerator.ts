import JSZip from 'jszip';
import { StudioProjectState, UiLang } from '../types';
import { u8ToBase64 } from '../templates';
import { buildIconSvg, svgToPngBytes } from './iconEngine';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface GeneratedPwaBundle {
  appName: string;
  shortName: string;
  themeColor: string;
  backgroundColor: string;
  indexHtml: string;
  standaloneRunnerHtml: string;
  manifestJson: string;
  swJs: string;
  iconSvg: string;
  icon192Png: Uint8Array;
  icon512Png: Uint8Array;
  iconMaskable512Png: Uint8Array;
  appleTouchIconPng: Uint8Array;
}

function escapeAttr(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildShortName(name: string): string {
  const clean = (name || 'App').trim() || 'App';
  const chars = Array.from(clean);
  return chars.length <= 12 ? clean : chars.slice(0, 12).join('').trim() || clean.slice(0, 12);
}

async function buildMaskablePngBytes(
  base512: Uint8Array,
  brandColor: string,
  size = 512
): Promise<Uint8Array> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(base512);
        return;
      }
      ctx.fillStyle = brandColor || '#6366f1';
      ctx.fillRect(0, 0, size, size);
      // 14% safe-zone padding on all sides so Android circle/squircle masks never clip edges
      const pad = Math.round(size * 0.14);
      const inner = size - pad * 2;
      ctx.drawImage(img, pad, pad, inner, inner);
      canvas.toBlob(async (b) => {
        if (!b) resolve(base512);
        else resolve(new Uint8Array(await b.arrayBuffer()));
      }, 'image/png');
    };
    img.onerror = () => resolve(base512);
    img.src = 'data:image/png;base64,' + u8ToBase64(base512);
  });
}

function injectPwaTagsIntoHtml(
  rawHtml: string,
  opts: {
    appName: string;
    shortName: string;
    themeColor: string;
    manifestHref: string;
    icon192Href: string;
    appleIconHref: string;
    iconSvgHref: string;
    swPath: string;
    isAr: boolean;
  }
): string {
  const baseHtml =
    rawHtml && rawHtml.trim().length > 0
      ? rawHtml
      : `<!DOCTYPE html><html lang="${opts.isAr ? 'ar' : 'en'}" dir="${opts.isAr ? 'rtl' : 'ltr'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><h1>${escapeAttr(opts.appName)}</h1></body></html>`;

  const pwaHead = `
<meta name="theme-color" content="${escapeAttr(opts.themeColor)}" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="${escapeAttr(opts.shortName)}" />
<link rel="manifest" href="${opts.manifestHref}" />
<link rel="icon" type="image/svg+xml" href="${opts.iconSvgHref}" />
<link rel="icon" type="image/png" sizes="192x192" href="${opts.icon192Href}" />
<link rel="apple-touch-icon" sizes="180x180" href="${opts.appleIconHref}" />`;

  const installTitle = opts.isAr ? 'تثبيت التطبيق' : 'Install App';
  const offlineTitle = opts.isAr ? 'وضع أوفلاين نشط' : 'Offline Ready';

  const pwaRuntimeScript = `
<script>
(function(){
  if('serviceWorker' in navigator){
    window.addEventListener('load',function(){
      navigator.serviceWorker.register('${opts.swPath}').catch(function(){});
    });
  }
  var deferred=null;
  var isStandalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault();
    deferred=e;
    if(isStandalone) return;
    var existing=document.getElementById('__pwa_install_pill');
    if(existing){existing.style.display='inline-flex';return;}
    var btn=document.createElement('button');
    btn.id='__pwa_install_pill';
    btn.type='button';
    btn.textContent='${installTitle}';
    btn.setAttribute('style','position:fixed;bottom:16px;right:16px;z-index:99999;padding:10px 16px;border-radius:12px;border:none;background:${escapeAttr(opts.themeColor)};color:#fff;font-family:system-ui,sans-serif;font-weight:700;font-size:13px;box-shadow:0 10px 24px rgba(0,0,0,0.3);cursor:pointer;display:inline-flex;align-items:center;gap:6px;');
    btn.onclick=function(){
      if(!deferred)return;
      deferred.prompt();
      deferred.userChoice.then(function(){deferred=null;btn.remove();}).catch(function(){});
    };
    document.body && document.body.appendChild(btn);
  });
  window.addEventListener('appinstalled',function(){
    deferred=null;
    var el=document.getElementById('__pwa_install_pill');
    if(el) el.remove();
  });
  window.addEventListener('offline',function(){
    if(document.getElementById('__pwa_offline_badge')) return;
    var b=document.createElement('div');
    b.id='__pwa_offline_badge';
    b.textContent='${offlineTitle}';
    b.setAttribute('style','position:fixed;bottom:16px;left:16px;z-index:99998;padding:6px 12px;border-radius:10px;background:#f59e0b;color:#111827;font-family:system-ui,sans-serif;font-weight:700;font-size:11px;box-shadow:0 6px 16px rgba(0,0,0,0.22);');
    document.body && document.body.appendChild(b);
  });
  window.addEventListener('online',function(){
    var b=document.getElementById('__pwa_offline_badge');
    if(b) b.remove();
  });
})();
</script>`;

  let out = baseHtml;
  if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, `${pwaHead}\n</head>`);
  } else if (/<body[^>]*>/i.test(out)) {
    out = out.replace(/<body([^>]*)>/i, `<head>${pwaHead}</head><body$1>`);
  } else {
    out = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">${pwaHead}</head><body>${out}</body></html>`;
  }

  if (/<\/body>/i.test(out)) {
    out = out.replace(/<\/body>/i, `${pwaRuntimeScript}\n</body>`);
  } else {
    out = `${out}\n${pwaRuntimeScript}`;
  }
  return out;
}

export async function generatePwaBundle(
  project: StudioProjectState,
  compiledHtml: string,
  uiLang: UiLang
): Promise<GeneratedPwaBundle> {
  const isAr = uiLang === 'ar' || uiLang === 'ur';
  const appName = (project.appName || '').trim() || 'Standalone App';
  const shortName = buildShortName(appName);
  const themeColor = project.brandColor || '#6366f1';
  const backgroundColor = project.splashBgColor || '#070b14';
  const orientation =
    project.orientation === 'portrait'
      ? 'portrait'
      : project.orientation === 'landscape'
        ? 'landscape'
        : 'any';

  const iconSvg = buildIconSvg({
    size: 512,
    col: themeColor,
    sym: project.selectedSymbol,
    grad: project.gradStyle,
    img: project.uploadedIconDataUrl,
    name: appName,
  });

  const [icon192Png, icon512Png, appleTouchIconPng] = await Promise.all([
    svgToPngBytes({
      size: 192,
      col: themeColor,
      sym: project.selectedSymbol,
      grad: project.gradStyle,
      img: project.uploadedIconDataUrl,
      name: appName,
    }),
    svgToPngBytes({
      size: 512,
      col: themeColor,
      sym: project.selectedSymbol,
      grad: project.gradStyle,
      img: project.uploadedIconDataUrl,
      name: appName,
    }),
    svgToPngBytes({
      size: 180,
      col: themeColor,
      sym: project.selectedSymbol,
      grad: project.gradStyle,
      img: project.uploadedIconDataUrl,
      name: appName,
    }),
  ]);

  const iconMaskable512Png = await buildMaskablePngBytes(icon512Png, themeColor, 512);

  const manifestObj = {
    id: './',
    name: appName,
    short_name: shortName,
    description: isAr
      ? `${appName} — تطبيق مستقل يعمل بدون إنترنت`
      : `${appName} — Installable Offline Standalone App`,
    start_url: './index.html',
    scope: './',
    display: project.fullScreen ? 'fullscreen' : 'standalone',
    orientation,
    theme_color: themeColor,
    background_color: backgroundColor,
    icons: [
      {
        src: './icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: './icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: './icon-maskable-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: './icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };

  const manifestJson = JSON.stringify(manifestObj, null, 2);

  const cacheVersion = `pwa-${Date.now().toString(36)}`;
  const swJs = `const CACHE_NAME = '${cacheVersion}';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_ASSETS).catch(function () {});
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys
          .filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;
      return fetch(event.request)
        .then(function (networkRes) {
          if (networkRes && networkRes.status === 200 && event.request.url.startsWith(self.location.origin)) {
            var copy = networkRes.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(event.request, copy);
            }).catch(function () {});
          }
          return networkRes;
        })
        .catch(function () {
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return new Response('Offline', { status: 503 });
        });
    })
  );
});
`;

  const indexHtml = injectPwaTagsIntoHtml(compiledHtml, {
    appName,
    shortName,
    themeColor,
    manifestHref: './manifest.json',
    icon192Href: './icon-192.png',
    appleIconHref: './apple-touch-icon.png',
    iconSvgHref: './icon.svg',
    swPath: './sw.js',
    isAr,
  });

  const data192 = `data:image/png;base64,${u8ToBase64(icon192Png)}`;
  const data512 = `data:image/png;base64,${u8ToBase64(icon512Png)}`;
  const dataMask = `data:image/png;base64,${u8ToBase64(iconMaskable512Png)}`;
  const dataApple = `data:image/png;base64,${u8ToBase64(appleTouchIconPng)}`;
  const dataSvg = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(iconSvg)}`;

  const inlineManifestObj = {
    ...manifestObj,
    start_url: typeof window !== 'undefined' ? window.location.origin + '/' : './',
    scope: typeof window !== 'undefined' ? window.location.origin + '/' : './',
    icons: [
      { src: data192, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: data512, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: dataMask, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };

  const inlineManifestHref = `data:application/manifest+json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(inlineManifestObj)
  )}`;

  const standaloneRunnerHtml = injectPwaTagsIntoHtml(compiledHtml, {
    appName,
    shortName,
    themeColor,
    manifestHref: inlineManifestHref,
    icon192Href: data192,
    appleIconHref: dataApple,
    iconSvgHref: dataSvg,
    swPath: '/pwa-sw.js',
    isAr,
  });

  return {
    appName,
    shortName,
    themeColor,
    backgroundColor,
    indexHtml,
    standaloneRunnerHtml,
    manifestJson,
    swJs,
    iconSvg,
    icon192Png,
    icon512Png,
    iconMaskable512Png,
    appleTouchIconPng,
  };
}

export async function exportPwaZipArchive(bundle: GeneratedPwaBundle): Promise<{ fileName: string; sizeKb: number }> {
  const zip = new JSZip();
  zip.file('index.html', bundle.indexHtml);
  zip.file('manifest.json', bundle.manifestJson);
  zip.file('sw.js', bundle.swJs);
  zip.file('icon.svg', bundle.iconSvg);
  zip.file('icon-192.png', bundle.icon192Png);
  zip.file('icon-512.png', bundle.icon512Png);
  zip.file('icon-maskable-512.png', bundle.iconMaskable512Png);
  zip.file('apple-touch-icon.png', bundle.appleTouchIconPng);

  const blob = await zip.generateAsync({ type: 'blob' });
  const slug =
    bundle.appName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'standalone_pwa';
  const fileName = `${slug}_pwa_bundle.zip`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);

  return { fileName, sizeKb: Math.max(1, Math.round(blob.size / 1024)) };
}

export async function activateDynamicPwaRuntime(bundle: GeneratedPwaBundle): Promise<void> {
  if (typeof document === 'undefined') return;

  const data192 = `data:image/png;base64,${u8ToBase64(bundle.icon192Png)}`;
  const data512 = `data:image/png;base64,${u8ToBase64(bundle.icon512Png)}`;
  const dataMask = `data:image/png;base64,${u8ToBase64(bundle.iconMaskable512Png)}`;
  const dataApple = `data:image/png;base64,${u8ToBase64(bundle.appleTouchIconPng)}`;

  const runtimeManifest = {
    id: window.location.origin + '/?pwa=1',
    name: bundle.appName,
    short_name: bundle.shortName,
    description: `${bundle.appName} — Offline Standalone PWA`,
    start_url: window.location.origin + '/?pwa=1',
    scope: window.location.origin + '/',
    display: 'standalone',
    theme_color: bundle.themeColor,
    background_color: bundle.backgroundColor,
    icons: [
      { src: data192, sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: data512, sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: dataMask, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };

  const manifestStr = JSON.stringify(runtimeManifest);
  const manifestBlobUrl = URL.createObjectURL(
    new Blob([manifestStr], { type: 'application/manifest+json' })
  );

  let link = document.querySelector('link[rel="manifest"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'manifest';
    document.head.appendChild(link);
  }
  link.href = manifestBlobUrl;

  let themeMeta = document.querySelector('meta[name="theme-color"]') as HTMLMetaElement | null;
  if (!themeMeta) {
    themeMeta = document.createElement('meta');
    themeMeta.name = 'theme-color';
    document.head.appendChild(themeMeta);
  }
  themeMeta.content = bundle.themeColor;

  let appleIcon = document.querySelector('link[rel="apple-touch-icon"]') as HTMLLinkElement | null;
  if (!appleIcon) {
    appleIcon = document.createElement('link');
    appleIcon.rel = 'apple-touch-icon';
    document.head.appendChild(appleIcon);
  }
  appleIcon.href = dataApple;

  try {
    localStorage.setItem('apk_studio_pwa_runtime_html_v1', bundle.standaloneRunnerHtml);
    localStorage.setItem('apk_studio_pwa_runtime_name_v1', bundle.appName);
  } catch {
    // ignore quota errors
  }

  if ('serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.register('/pwa-sw.js');
      const sw = reg.active || reg.waiting || reg.installing;
      sw?.postMessage({
        type: 'CACHE_STANDALONE_APP',
        html: bundle.standaloneRunnerHtml,
        manifestJson: manifestStr,
        appName: bundle.appName,
      });
    } catch {
      // Service Worker unavailable in restricted sandbox; fallback runtime remains active
    }
  }
}
