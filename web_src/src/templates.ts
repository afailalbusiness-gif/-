import { SourceLang, TemplateKey, UiLang } from './types';
import { generateSmartOfflineApp } from './utils/smartAppGenerator';

export function getTemplateHtml(key: TemplateKey, lang: UiLang = 'ar'): string {
  const brandColors: Record<TemplateKey, string> = {
    quran: '#10b981',
    devtools: '#6366f1',
    tasks: '#f59e0b',
  };
  return generateSmartOfflineApp({
    ideaId: key,
    uiLang: lang,
    brandColor: brandColors[key] || '#10b981',
    cornerRadius: 'soft',
    fontStyle: 'modern',
    themeMode: 'dark',
    deterministic: true,
  }).html;
}

export function getTemplatesForLang(lang: UiLang): Record<TemplateKey, string> {
  return {
    quran: getTemplateHtml('quran', lang),
    devtools: getTemplateHtml('devtools', lang),
    tasks: getTemplateHtml('tasks', lang),
  };
}

export const TEMPLATES: Record<TemplateKey, string> = getTemplatesForLang('ar');

export function isDefaultTemplateCode(code?: string | null): boolean {
  if (!code) return false;
  const trimmed = code.trim();
  const validLangs: UiLang[] = ['ar', 'en', 'fr', 'es', 'tr', 'id', 'ur'];
  const keys: TemplateKey[] = ['quran', 'devtools', 'tasks'];
  for (const k of keys) {
    for (const l of validLangs) {
      if (getTemplateHtml(k, l).trim() === trimmed) {
        return true;
      }
    }
  }
  return false;
}

export const DEFAULT_SNIPPETS: Record<Exclude<SourceLang, 'zip' | 'demo'>, string> = {
  html: TEMPLATES.quran,
  js: `console.log("JavaScript App Started!");
document.getElementById("app").innerHTML = "<h2 style='color:#4f46e5'>Hello from JavaScript</h2><p>Edit this script in CodeMirror.</p>";`,
  py: `print("Hello from Python 3!")
for i in range(1, 5):
    print(f"Step {i} -> {i * 25}")`,
  md: `# Book Title

Welcome to offline Markdown reader.

## Chapter 1
- Supports **bold** and *italic*.
- Inline \`code()\` styling.`,
};

export function escapeXml(s: string): string {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function u8ToBase64(u8: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < u8.length; i += 0x8000) {
    bin += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  }
  return btoa(bin);
}

export function base64ToU8(b64: string): Uint8Array {
  const bin = atob(b64.replace(/\s/g, ''));
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8;
}

export function mdToHtml(md: string, title: string): string {
  const s = escapeXml(md)
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/\n/g, '<br>');
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>${escapeXml(title)}</title><style>body{font-family:system-ui,Tahoma,sans-serif;line-height:1.75;padding:20px;background:#f8fafc;color:#0f172a;margin:0}h1,h2,h3{color:#1e293b;margin:14px 0 8px}code{background:#e2e8f0;padding:2px 6px;border-radius:6px;font-family:monospace}li{margin:4px 0}</style></head><body>${s}</body></html>`;
}

export function jsToHtml(js: string, title: string): string {
  const safeJs = js.replace(/<\/script>/gi, '<\\/script>');
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>${escapeXml(title)}</title><style>body{margin:0;font-family:system-ui,Tahoma,sans-serif;background:#f8fafc;color:#0f172a;padding:16px}#console_out{background:#0f172a;color:#38bdf8;padding:12px;border-radius:12px;font-family:monospace;direction:ltr;text-align:left;white-space:pre-wrap;display:none;margin-top:10px}</style></head><body><div id="app"></div><pre id="console_out"></pre><script>(function(){var o=document.getElementById('console_out'),lg=console.log;console.log=function(){o.style.display='block';o.textContent+=Array.from(arguments).join(' ')+'\\n';if(lg)lg.apply(console,arguments);};})();\n${safeJs}\n</script></body></html>`;
}

export function pyToHtml(py: string, title: string): string {
  const b64Py = u8ToBase64(new TextEncoder().encode(py));
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>${escapeXml(title)}</title><script src="https://cdn.jsdelivr.net/npm/brython@3.12.3/brython.min.js"></script><script src="https://cdn.jsdelivr.net/npm/brython@3.12.3/brython_stdlib.js"></script><style>body{margin:0;background:#0f172a;color:#f8fafc;font-family:system-ui,sans-serif;padding:18px}pre{background:#1e293b;color:#34d399;padding:14px;border-radius:12px;direction:ltr;text-align:left;white-space:pre-wrap;font-family:monospace;font-size:14px;min-height:120px}</style></head><body onload="brython()"><h3 style="margin-top:0;color:#60a5fa">${escapeXml(title)} (Python 3)</h3><pre id="py_out">Loading Python...</pre><script type="text/python">
import sys, base64
from browser import document
out = document['py_out']
out.text = ''
class W:
    def write(self, s): out.text += str(s)
sys.stdout = sys.stderr = W()
code = base64.b64decode("${b64Py}").decode("utf-8")
exec(code, globals())
</script></body></html>`;
}

export function compileToHtml(lang: SourceLang, code: string, title: string): string {
  if (lang === 'md') return mdToHtml(code, title);
  if (lang === 'js') return jsToHtml(code, title);
  if (lang === 'py') return pyToHtml(code, title);
  return code;
}

export function injectPreviewConsoleHook(html: string): string {
  const hook = `<style>button,a,[role="button"],input,select,textarea,label{pointer-events:auto!important;touch-action:manipulation;}</style><script>(function(){if(window.__conHooked)return;window.__conHooked=true;['log','warn','error'].forEach(function(lv){var orig=console[lv];console[lv]=function(){try{var msg=Array.from(arguments).map(function(a){return typeof a==='object'?JSON.stringify(a):String(a);}).join(' ');window.parent.postMessage({type:'apk_studio_console',level:lv,text:msg},'*');}catch(e){}if(orig)orig.apply(console,arguments);};});window.addEventListener('error',function(e){try{window.parent.postMessage({type:'apk_studio_console',level:'error',text:e.message+' (Line '+(e.lineno||0)+')',lineno:e.lineno||0,colno:e.colno||0,rawMessage:e.message||'Script error'},'*');}catch(err){}});window.addEventListener('unhandledrejection',function(e){try{var reason=e.reason&&e.reason.message?e.reason.message:String(e.reason||'Unhandled Promise rejection');window.parent.postMessage({type:'apk_studio_console',level:'error',text:'Promise Error: '+reason,lineno:0,colno:0,rawMessage:reason},'*');}catch(err){}});function showPrevToast(msg,isNotif,title){try{var host=document.body||document.documentElement;if(!host)return;var box=document.getElementById('__apk_prev_toast');if(box)box.remove();box=document.createElement('div');box.id='__apk_prev_toast';box.style.cssText=isNotif?'position:fixed;top:10px;left:10px;right:10px;z-index:2147483647;background:rgba(15,23,42,0.96);color:#f8fafc;border:1px solid rgba(99,102,241,0.6);border-radius:14px;padding:10px 12px;font:600 12px/1.45 system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,0.4);pointer-events:auto;':'position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:2147483647;max-width:90%;background:rgba(15,23,42,0.95);color:#fff;border:1px solid rgba(148,163,184,0.35);border-radius:999px;padding:7px 14px;font:600 11.5px/1.35 system-ui,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,0.35);text-align:center;pointer-events:none;';if(isNotif){var tEl=document.createElement('div');tEl.style.cssText='font-weight:800;font-size:12px;color:#818cf8;margin-bottom:2px;';tEl.textContent=title||'Notification';var bEl=document.createElement('div');bEl.style.cssText='font-weight:500;font-size:11.5px;color:#e2e8f0;';bEl.textContent=String(msg||'');box.appendChild(tEl);box.appendChild(bEl);}else{box.textContent=String(msg||'');}host.appendChild(box);setTimeout(function(){try{if(box&&box.parentNode)box.remove();}catch(e){}},isNotif?3200:2200);}catch(e){}}if(!window.AndroidBridge){window.AndroidBridge={showToast:function(m){showPrevToast(m,false);console.log('Toast:',m);},showNotification:function(id,t,m,b){showPrevToast(b||m,true,t);console.log('Notification #'+id+':',t,m);},scheduleNotification:function(id,t,m,sec){var s=Math.max(1,Number(sec)||5);showPrevToast('Scheduled "'+t+'" ('+s+'s)',false);if(s<=20){setTimeout(function(){showPrevToast(m,true,t);},s*1000);}},cancelNotification:function(id){showPrevToast('Cancelled notification #'+id,false);},startBackgroundMode:function(t,m){showPrevToast(m||t,true,t||'Background Service');},stopBackgroundMode:function(){showPrevToast('Background service stopped',false);},vibrate:function(ms){try{if(navigator.vibrate)navigator.vibrate(ms||30);}catch(e){}console.log('Vibrate:',ms);},shareText:function(t,txt){try{if(navigator.clipboard)navigator.clipboard.writeText(txt||t||'');}catch(e){}showPrevToast('Share: '+(t||txt||'Ready'),false);},copyToClipboard:function(txt){try{if(navigator.clipboard)navigator.clipboard.writeText(String(txt||''));}catch(e){}showPrevToast('Copied to clipboard',false);},openSupportLink:function(){showPrevToast('Support action triggered',false);},openCheckout:function(){showPrevToast('Checkout link triggered',false);},scanQrCode:function(cb){var demo='APK-STUDIO-QR-2026';showPrevToast('QR Scanned: '+demo,false);if(cb&&typeof window.__onAndroidBridgeResult==='function'){window.__onAndroidBridgeResult(cb,demo);}else if(cb&&typeof window[cb]==='function'){window[cb](demo);}},getOtaConfig:function(){return JSON.stringify({preview:true,status:'ok'});},getCapabilities:function(){return JSON.stringify({mode:'Live Browser Preview',version:'v28',notifications:true,wakeLock:true,qrScanner:true,checkout:true,ota:true,packageId:'com.studio.preview'});},getInstalledApps:function(){return JSON.stringify([]);},shareInstalledApk:function(pkg){showPrevToast('Share APK: '+pkg,false);},downloadAndInstallApk:function(u,f){showPrevToast('Direct Install: '+(f||'app.apk'),false);},updateYoutubeDL:function(cb){var msg='yt-dlp preview engine ready';showPrevToast(msg,false);if(cb&&typeof window.__onAndroidBridgeResult==='function')window.__onAndroidBridgeResult(cb,msg);},extractMediaInfo:function(u,cb){var res=JSON.stringify({title:'Preview Sample Media',url:u,formats:['1080p MP4','Audio M4A']});showPrevToast('Media info loaded (Preview)',false);if(cb&&typeof window.__onAndroidBridgeResult==='function')window.__onAndroidBridgeResult(cb,res);},startMediaDownload:function(u,f,t,cb){var msg='Preview download queued: '+(t||'media');showPrevToast(msg,false);if(cb&&typeof window.__onAndroidBridgeResult==='function')window.__onAndroidBridgeResult(cb,msg);}};}document.addEventListener('click',function(ev){var a=ev.target&&ev.target.closest?ev.target.closest('a'):null;if(!a)return;var href=a.getAttribute('href')||'';if(href==='#'||href==='javascript:void(0)'){ev.preventDefault();return;}if(/^(tel:|mailto:|whatsapp:|intent:|https:\/\/wa\.me\/)/i.test(href)){ev.preventDefault();showPrevToast('Link action: '+href.slice(0,42),false);}},true);})();</script>`;
  if (/<head>/i.test(html)) return html.replace(/<head>/i, '<head>' + hook);
  return hook + html;
}

export function isFlutterOrDart(code: string): boolean {
  if (!code) return false;
  const hasDart = /\b(StatelessWidget|StatefulWidget|Widget\s+build\s*\(|MaterialApp\s*\(|package:flutter\/|TextStyle\s*\(|Colors\.\w+)/.test(code);
  const hasHtml = /<html|<body|<head|<div|<script|<style/i.test(code);
  return hasDart && !hasHtml;
}
