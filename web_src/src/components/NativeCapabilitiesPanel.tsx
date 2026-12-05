import React, { useEffect, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  CreditCard,
  Headphones,
  QrCode,
  Radio,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { I18N } from '../i18n';
import { StudioProjectState, UiLang } from '../types';

export function scanAndDetectCapabilities(
  proj: StudioProjectState,
  uiLang: UiLang = 'ar',
  extraCode = ''
): {
  patch: Partial<StudioProjectState>;
  detected: string[];
} {
  const isAr = uiLang === 'ar' || uiLang === 'ur';
  const combined = [
    proj.sourceCode || '',
    proj.noCode?.websiteUrl || '',
    proj.noCode?.websiteWhatsapp || proj.noCode?.cardWhatsapp ? 'whatsapp' : '',
    proj.noCode?.cardSocialUrl || '',
    JSON.stringify(proj.noCode?.pages || []),
    JSON.stringify(proj.noCode?.websiteCustomButtons || []),
    JSON.stringify(proj.noCode?.cardCustomButtons || []),
    proj.supportUrl || '',
    proj.checkoutUrl || '',
    proj.otaConfigUrl || '',
    extraCode || '',
  ]
    .join('\n')
    .toLowerCase();

  const patch: Partial<StudioProjectState> = {};
  const detected: string[] = [];
  const pushUnique = (label: string) => {
    if (!detected.includes(label)) detected.push(label);
  };
  const wakeLockLabel = isAr ? 'الصوت والعمل بالخلفية (WakeLock)' : 'Background Audio / WakeLock';

  // 1. Internet / Network API (fetch, XMLHttpRequest, http, WebSocket)
  if (/fetch\s*\(|xmlhttprequest|\bws\b|websocket|http:\/\/|https:\/\//.test(combined) || proj.builderMode === 'url') {
    pushUnique(isAr ? 'الإنترنت وحالة الشبكة (INTERNET, ACCESS_NETWORK_STATE)' : 'Internet & Network State');
    if (!proj.allowInternet) patch.allowInternet = true;
  }

  // 2. Geolocation API (navigator.geolocation)
  if (/navigator\.geolocation|geolocation\.getcurrentposition/.test(combined)) {
    pushUnique(isAr ? 'الموقع الجغرافي (ACCESS_FINE_LOCATION)' : 'Geolocation (ACCESS_FINE_LOCATION)');
    if (!proj.enableWebPerms) patch.enableWebPerms = true;
  }

  // 3. Camera & Microphone (getUserMedia, camera, video)
  if (/getusermedia|navigator\.mediadevices|\bcamera\b|<video\b|barcodedetector/.test(combined)) {
    pushUnique(isAr ? 'الكاميرا والميكروفون (CAMERA, RECORD_AUDIO)' : 'Camera & Microphone');
    if (!proj.enableQrScanner) patch.enableQrScanner = true;
    if (!proj.enableWebPerms) patch.enableWebPerms = true;
  }

  // 4. Storage & Files (localStorage, indexedDB, input type="file")
  if (/localstorage|indexeddb|type\s*=\s*["']file["']|filereader/.test(combined)) {
    pushUnique(isAr ? 'التخزين والملفات (READ/WRITE_EXTERNAL_STORAGE)' : 'External Storage & Files');
    if (!proj.enableSmartCache) patch.enableSmartCache = true;
    if (!proj.enableOfflinePage) patch.enableOfflinePage = true;
  }

  // 5. Notifications & Push (Notification, push, alarms, timers)
  if (/new\s+notification|\bnotification\b|pushmanager|serviceworker|setinterval|\balarm\b|\btimer\b/.test(combined)) {
    pushUnique(isAr ? 'الإشعارات والتنبيهات (POST_NOTIFICATIONS)' : 'Notifications & Push');
    pushUnique(wakeLockLabel);
    if (!proj.enableLocalNotifs) patch.enableLocalNotifs = true;
    if (!proj.enablePersistentBg) patch.enablePersistentBg = true;
  }

  // 6. Vibration (navigator.vibrate)
  if (/navigator\.vibrate|vibrate\s*\(/.test(combined)) {
    pushUnique(isAr ? 'الاهتزاز (VIBRATE)' : 'Vibration (VIBRATE)');
  }

  // 7. External Links / WhatsApp / Payments
  if (
    /mailto:|tel:|whatsapp|wa\.me|stripe|gumroad|paypal|opencheckout|target\s*=\s*["']_blank["']/.test(
      combined
    )
  ) {
    pushUnique(isAr ? 'الروابط الخارجية / واتساب' : 'External Links');
    if (!proj.enableExternalLinks) patch.enableExternalLinks = true;
  }
  if (/opencheckout|stripe|gumroad|paypal/.test(combined)) {
    pushUnique(isAr ? 'روابط الدفع' : 'Payment Links');
    if (!proj.enableCheckoutBtn) patch.enableCheckoutBtn = true;
  }

  // 8. Media Engine (Video / Streaming)
  if (/extractmediainfo|startmediadownload|youtubedl|ffmpeg|<audio\b/.test(combined)) {
    pushUnique(isAr ? 'محرك الوسائط' : 'Media Engine');
    if (!proj.enableMediaEngine) patch.enableMediaEngine = true;
    if (!proj.enablePersistentBg) patch.enablePersistentBg = true;
  }

  // 9. OTA / Biometric
  if (/getotaconfig|ota config/.test(combined)) {
    pushUnique(isAr ? 'التحديث عن بُعد (OTA)' : 'OTA Config');
    if (!proj.enableOtaConfig) patch.enableOtaConfig = true;
  }
  if (/biometric|fingerprint/.test(combined)) {
    pushUnique(isAr ? 'قفل البصمة الحيوية' : 'Biometric Lock');
    if (!proj.enableBiometricLock) patch.enableBiometricLock = true;
  }

  return { patch, detected };
}

export interface NativeCapabilitiesToggleRow {
  key: keyof StudioProjectState;
  title: string;
  desc: string;
}

export interface NativeCapabilitiesPanelProps {
  project: StudioProjectState;
  uiLang: UiLang;
  accNative: boolean;
  setAccNative: React.Dispatch<React.SetStateAction<boolean>>;
  accBridgeDoc: boolean;
  setAccBridgeDoc: React.Dispatch<React.SetStateAction<boolean>>;
  autoDetectedList: string[];
  onManualScan: () => { detected: string[]; updatedCount: number };
  updateProject: <K extends keyof StudioProjectState>(key: K, val: StudioProjectState[K]) => void;
  toggleRows: NativeCapabilitiesToggleRow[];
  inputCls: string;
  toWesternDigits: (val: string) => string;
  isSamplePlaceholder: (v?: string | null) => boolean;
  androidBridgeSnippet: string;
  onShowToast: (msg: string) => void;
}

export const NativeCapabilitiesPanel: React.FC<NativeCapabilitiesPanelProps> = ({
  project,
  uiLang,
  accNative,
  setAccNative,
  accBridgeDoc,
  setAccBridgeDoc,
  autoDetectedList,
  onManualScan,
  updateProject,
  toggleRows,
  inputCls,
  toWesternDigits,
  isSamplePlaceholder,
  androidBridgeSnippet,
  onShowToast,
}) => {
  const t = I18N[uiLang];
  const isAr = uiLang === 'ar' || uiLang === 'ur';
  const [scanStatusMsg, setScanStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!scanStatusMsg) return;
    const timer = window.setTimeout(() => setScanStatusMsg(null), 5000);
    return () => window.clearTimeout(timer);
  }, [scanStatusMsg]);

  const handleScanButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const result = onManualScan();
    if (result.detected.length > 0) {
      const msg = isAr
        ? 'تم فحص الكود وتحديث الصلاحيات تلقائياً'
        : 'Code scanned & permissions updated automatically';
      setScanStatusMsg(msg);
      onShowToast(`${msg}: ${result.detected.join(' • ')}`);
    } else {
      setScanStatusMsg(t.autoDetectNone);
      onShowToast(t.autoDetectNone);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
      <button
        type="button"
        onClick={() => setAccNative((v) => !v)}
        className="w-full flex items-center justify-between gap-3 cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <Cpu className="w-4 h-4" />
          </span>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100 text-start">
            {t.secNative}
          </h2>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${accNative ? 'rotate-180' : ''}`}
        />
      </button>

      {accNative && (
        <div className="pt-4 space-y-2.5">
          {/* Smart Auto-Detect Permissions Card */}
          <div
            data-tour-id="tour-autodetect"
            className="p-3.5 rounded-xl border-2 border-emerald-500/40 bg-emerald-500/5"
          >
            <label className="flex items-start justify-between gap-3 cursor-pointer">
              <div className="flex-1 min-w-0">
                <div className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                  <Wand2 className="w-4 h-4 shrink-0" />
                  <span>{t.autoDetectTitle}</span>
                </div>
                <p className="block text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-relaxed break-words">
                  {t.autoDetectDesc}
                </p>
              </div>
              <input
                type="checkbox"
                checked={project.autoDetectPermissions !== false}
                onChange={(e) => updateProject('autoDetectPermissions', e.target.checked)}
                className="w-4 h-4 accent-emerald-600 shrink-0 mt-0.5 cursor-pointer pointer-events-auto"
              />
            </label>

            <div className="mt-3 block w-full">
              <button
                type="button"
                onClick={handleScanButtonClick}
                style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                className="relative z-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-bold cursor-pointer pointer-events-auto select-none transition-all shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{t.autoDetectScanBtn}</span>
              </button>
            </div>

            <div className="mt-2 block w-full">
              <div className="inline-flex flex-wrap items-center gap-1.5 max-w-full px-2.5 py-1.5 rounded-lg bg-emerald-600/15 border border-emerald-500/30 text-[11px] font-semibold text-emerald-800 dark:text-emerald-200 leading-relaxed break-words whitespace-normal">
                <span>
                  {autoDetectedList.length > 0
                    ? `${t.autoDetectBadgePrefix} ${autoDetectedList.join(' • ')}`
                    : t.autoDetectNone}
                </span>
              </div>
            </div>

            {scanStatusMsg && (
              <div
                role="status"
                className="mt-2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 leading-relaxed"
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span className="break-words">{scanStatusMsg}</span>
              </div>
            )}
          </div>

          <div className="p-3.5 rounded-xl border border-indigo-500/25 bg-indigo-500/5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <Bell className="w-4 h-4 shrink-0" />
              <span>{t.secNotifBg}</span>
            </div>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{t.togLocalNotifTitle}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.togLocalNotifDesc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(project.enableLocalNotifs)}
                onChange={(e) => updateProject('enableLocalNotifs', e.target.checked)}
                className="w-4 h-4 accent-indigo-600 shrink-0 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{t.togPersistBgTitle}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.togPersistBgDesc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(project.enablePersistentBg)}
                onChange={(e) => updateProject('enablePersistentBg', e.target.checked)}
                className="w-4 h-4 accent-indigo-600 shrink-0 cursor-pointer"
              />
            </label>

            {project.enablePersistentBg && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {t.lblBgNotifTitle}
                  </label>
                  <input
                    type="text"
                    value={project.bgNotifTitle}
                    onChange={(e) => updateProject('bgNotifTitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {t.lblBgNotifText}
                  </label>
                  <input
                    type="text"
                    value={project.bgNotifText}
                    onChange={(e) => updateProject('bgNotifText', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Commercial App Activation Lock & Creator Support (Zero Ads) */}
          <div className="p-3.5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t.secCommercial}</span>
            </div>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{t.togActTitle}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.togActDesc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(project.enableActivationLock)}
                onChange={(e) => updateProject('enableActivationLock', e.target.checked)}
                className="w-4 h-4 accent-emerald-600 shrink-0 cursor-pointer"
              />
            </label>

            {project.enableActivationLock && (
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      {t.lblActPin}
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        dir="ltr"
                        value={project.activationPin}
                        onFocus={() => {
                          if (isSamplePlaceholder(project.activationPin)) {
                            updateProject('activationPin', '');
                          }
                        }}
                        onChange={(e) => updateProject('activationPin', toWesternDigits(e.target.value))}
                        placeholder="PRO-2026"
                        className={`${inputCls} font-mono pe-9`}
                      />
                      {project.activationPin && (
                        <button
                          type="button"
                          onClick={() => updateProject('activationPin', '')}
                          aria-label="Clear PIN"
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                      {t.lblActTitle}
                    </label>
                    <input
                      type="text"
                      value={project.activationTitle}
                      onChange={(e) => updateProject('activationTitle', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {t.lblActMsg}
                  </label>
                  <input
                    type="text"
                    value={project.activationMessage}
                    onChange={(e) => updateProject('activationMessage', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{t.togSupTitle}</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.togSupDesc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(project.enableSupportBtn)}
                onChange={(e) => updateProject('enableSupportBtn', e.target.checked)}
                className="w-4 h-4 accent-emerald-600 shrink-0 cursor-pointer"
              />
            </label>

            {project.enableSupportBtn && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {t.lblSupLabel}
                  </label>
                  <input
                    type="text"
                    value={project.supportLabel}
                    onChange={(e) => updateProject('supportLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {t.lblSupUrl}
                  </label>
                  <div className="relative">
                    <input
                      type="url"
                      dir="ltr"
                      value={project.supportUrl}
                      onFocus={() => {
                        if (isSamplePlaceholder(project.supportUrl)) {
                          updateProject('supportUrl', '');
                        }
                      }}
                      onChange={(e) => updateProject('supportUrl', e.target.value)}
                      placeholder="https://wa.me/..."
                      className={`${inputCls} font-mono pe-9`}
                    />
                    {project.supportUrl && (
                      <button
                        type="button"
                        onClick={() => updateProject('supportUrl', '')}
                        aria-label="Clear support URL"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Direct Checkout Button (Gumroad / Stripe / PayPal) */}
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{t.togCheckoutTitle}</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.togCheckoutDesc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(project.enableCheckoutBtn)}
                onChange={(e) => updateProject('enableCheckoutBtn', e.target.checked)}
                className="w-4 h-4 accent-emerald-600 shrink-0 cursor-pointer"
              />
            </label>

            {project.enableCheckoutBtn && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {t.lblCheckoutLabel}
                  </label>
                  <input
                    type="text"
                    value={project.checkoutLabel}
                    onChange={(e) => updateProject('checkoutLabel', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    {t.lblCheckoutUrl}
                  </label>
                  <div className="relative">
                    <input
                      type="url"
                      dir="ltr"
                      value={project.checkoutUrl}
                      onFocus={() => {
                        if (isSamplePlaceholder(project.checkoutUrl)) {
                          updateProject('checkoutUrl', '');
                        }
                      }}
                      onChange={(e) => updateProject('checkoutUrl', e.target.value)}
                      placeholder="https://gumroad.com/l/..."
                      className={`${inputCls} font-mono pe-9`}
                    />
                    {project.checkoutUrl && (
                      <button
                        type="button"
                        onClick={() => updateProject('checkoutUrl', '')}
                        aria-label="Clear checkout URL"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Native QR & Barcode Scanner */}
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <QrCode className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>{t.togQrTitle}</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.togQrDesc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(project.enableQrScanner)}
                onChange={(e) => updateProject('enableQrScanner', e.target.checked)}
                className="w-4 h-4 accent-indigo-600 shrink-0 cursor-pointer"
              />
            </label>

            {/* OTA Remote JSON Config */}
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 cursor-pointer">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span>{t.togOtaTitle}</span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{t.togOtaDesc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(project.enableOtaConfig)}
                onChange={(e) => updateProject('enableOtaConfig', e.target.checked)}
                className="w-4 h-4 accent-sky-600 shrink-0 cursor-pointer"
              />
            </label>

            {project.enableOtaConfig && (
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  {t.lblOtaUrl}
                </label>
                <div className="relative">
                  <input
                    type="url"
                    dir="ltr"
                    value={project.otaConfigUrl}
                    onChange={(e) => updateProject('otaConfigUrl', e.target.value)}
                    placeholder="https://example.com/app-config.json"
                    className={`${inputCls} font-mono pe-9`}
                  />
                  {project.otaConfigUrl && (
                    <button
                      type="button"
                      onClick={() => updateProject('otaConfigUrl', '')}
                      aria-label="Clear OTA URL"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {toggleRows.slice(0, 1).map((row) => (
            <label
              key={row.key}
              className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-indigo-500/40 transition-colors cursor-pointer"
            >
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{row.title}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{row.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(project[row.key])}
                onChange={(e) => updateProject(row.key, e.target.checked as never)}
                className="w-4 h-4 accent-indigo-600 shrink-0 cursor-pointer"
              />
            </label>
          ))}

          <div data-tour-id="tour-url-webview-opts" className="space-y-2.5">
            {toggleRows.slice(1, 6).map((row) => (
              <label
                key={row.key}
                className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-indigo-500/40 transition-colors cursor-pointer"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{row.title}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">{row.desc}</div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(project[row.key])}
                  onChange={(e) => updateProject(row.key, e.target.checked as never)}
                  className="w-4 h-4 accent-indigo-600 shrink-0 cursor-pointer"
                />
              </label>
            ))}
          </div>

          {toggleRows.slice(6).map((row) => (
            <label
              key={row.key}
              className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 hover:border-indigo-500/40 transition-colors cursor-pointer"
            >
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">{row.title}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{row.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={Boolean(project[row.key])}
                onChange={(e) => updateProject(row.key, e.target.checked as never)}
                className="w-4 h-4 accent-indigo-600 shrink-0 cursor-pointer"
              />
            </label>
          ))}

          <div className="pt-2">
            <button
              type="button"
              onClick={() => setAccBridgeDoc((v) => !v)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <span>{t.accBridge.replace('v26', 'v28')}</span>
              <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${accBridgeDoc ? 'rotate-180' : ''}`} />
            </button>
            {accBridgeDoc && (
              <div className="mt-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 overflow-hidden">
                <div
                  dir="ltr"
                  className="flex items-center justify-between gap-2 px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-200/70 dark:bg-slate-900/90"
                >
                  <span className="text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300">
                    AndroidBridge.js
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(androidBridgeSnippet);
                      } catch {
                        // ignore clipboard errors
                      }
                      onShowToast(t.toastCodeCopied);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer transition-colors shrink-0"
                  >
                    <Copy className="w-3 h-3" />
                    <span>{t.copyCode}</span>
                  </button>
                </div>
                <pre
                  dir="ltr"
                  className="p-3 text-slate-800 dark:text-slate-200 text-[11.5px] font-mono whitespace-pre-wrap break-all text-left leading-relaxed"
                >
                  {androidBridgeSnippet}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
