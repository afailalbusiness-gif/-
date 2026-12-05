/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  FileCode,
  FileText,
  History,
  Loader2,
  Package,
  RefreshCw,
  Rocket,
  Scale,
  ShieldCheck,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  ActiveCloudBuildState,
  CloudBuildHistoryEntry,
  GithubConfig,
  GithubReleaseItem,
  GradStyle,
  IconSymbol,
  StudioProjectState,
  UiLang,
} from '../types';
import { buildIconSvg } from '../utils/iconEngine';

interface CloudAppsPanelProps {
  ghConfig: GithubConfig;
  releases: GithubReleaseItem[];
  loading: boolean;
  error: string | null;
  activeBuild: ActiveCloudBuildState | null;
  buildHistory: CloudBuildHistoryEntry[];
  elapsedSeconds: number;
  onRefresh: () => void;
  onLoadRelease: (rel: GithubReleaseItem) => void;
  onQuickUpdate: (rel: GithubReleaseItem) => void;
  onInstallApk?: (url: string, fileName: string) => void;
  onViewErrorDetails?: (entry: CloudBuildHistoryEntry) => void;
  currentProject?: StudioProjectState;
  uiLang?: UiLang;
  onToast?: (msg: string) => void;
  labels: {
    title: string;
    refresh: string;
    placeholder: string;
    empty: string;
    loadToEdit: string;
    quickUpdate: string;
    viewRelease: string;
    downloadAsset: string;
    shareInstalledApps: string;
    installedAppsTitle: string;
    shareApk: string;
    browserInstalledNotice: string;
    searchAppsPh: string;
    activeTrackerTitle: string;
    historyLogTitle: string;
    historyEmpty: string;
    statusSucceeded: string;
    statusInProgress: string;
    statusFailed: string;
    viewErrorDetails: string;
    downloadApkBtn: string;
    elapsedLbl: string;
  };
}

function formatBytes(bytes?: number): string {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num <= 0) return '0 KB';
  const mb = num / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)} MB`;
  return `${Math.round(num / 1024)} KB`;
}

function formatDuration(sec?: number): string {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
}

function safeFormatDate(dateInput?: string | number | null, dateOnly = false): string {
  if (!dateInput) return '';
  try {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return '';
    return dateOnly ? d.toLocaleDateString() : d.toLocaleString();
  } catch {
    return '';
  }
}

function safeJsonParse<T>(raw: string | null): T | null {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as T) : null;
  } catch {
    return null;
  }
}

interface LocalRepoIconEntry {
  imageDataUrl?: string | null;
  brandColor?: string;
  selectedSymbol?: IconSymbol;
  gradStyle?: GradStyle;
}

function findLocalSavedIcon(
  owner: string,
  repo: string,
  packageId?: string,
  appId?: string,
  appName?: string
): LocalRepoIconEntry {
  const fullRepo = owner && repo ? `${owner}/${repo}` : '';
  const candidateKeys = [fullRepo, packageId, appId, appName].filter(Boolean) as string[];
  try {
    const map = safeJsonParse<Record<string, LocalRepoIconEntry>>(
      localStorage.getItem('apk_studio_repo_icons_v1')
    );
    if (map) {
      for (const k of candidateKeys) {
        if (map[k]) return map[k];
      }
    }
  } catch {
    // ignore storage errors
  }
  try {
    const snaps = safeJsonParse<
      Record<
        string,
        {
          uploadedIconDataUrl?: string | null;
          brandColor?: string;
          selectedSymbol?: IconSymbol;
          gradStyle?: GradStyle;
        }
      >
    >(localStorage.getItem('apk_studio_pro_cloud_snapshots_v26'));
    if (snaps) {
      for (const k of candidateKeys) {
        const hit = snaps[k];
        if (hit) {
          return {
            imageDataUrl: hit.uploadedIconDataUrl,
            brandColor: hit.brandColor,
            selectedSymbol: hit.selectedSymbol,
            gradStyle: hit.gradStyle,
          };
        }
      }
    }
  } catch {
    // ignore storage errors
  }
  try {
    const st = safeJsonParse<{
      packageId?: string;
      appName?: string;
      uploadedIconDataUrl?: string | null;
      brandColor?: string;
      selectedSymbol?: IconSymbol;
      gradStyle?: GradStyle;
    }>(localStorage.getItem('apk_studio_pro_state_v26'));
    if (
      st &&
      ((packageId && st.packageId === packageId) ||
        (appName && st.appName && st.appName === appName))
    ) {
      return {
        imageDataUrl: st.uploadedIconDataUrl,
        brandColor: st.brandColor,
        selectedSymbol: st.selectedSymbol,
        gradStyle: st.gradStyle,
      };
    }
  } catch {
    // ignore storage errors
  }
  return {};
}

interface CloudAppIconProps {
  owner: string;
  repo: string;
  appName: string;
  packageId?: string;
  appId?: string;
  themeColor?: string;
  iconSymbol?: IconSymbol;
  gradStyle?: GradStyle;
  size?: number;
}

const CloudAppIcon: React.FC<CloudAppIconProps> = ({
  owner,
  repo,
  appName,
  packageId,
  appId,
  themeColor,
  iconSymbol,
  gradStyle,
  size = 44,
}) => {
  const cleanOwner = (owner || '').trim();
  const cleanRepo = (repo || '').trim();
  const repoIconUrl =
    cleanOwner && cleanRepo
      ? `https://raw.githubusercontent.com/${encodeURIComponent(cleanOwner)}/${encodeURIComponent(cleanRepo)}/main/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png`
      : '';

  const [stage, setStage] = useState<'repo' | 'local' | 'svg'>(() =>
    repoIconUrl ? 'repo' : 'local'
  );

  useEffect(() => {
    setStage(repoIconUrl ? 'repo' : 'local');
  }, [repoIconUrl]);

  const localSaved = findLocalSavedIcon(cleanOwner, cleanRepo, packageId, appId, appName);

  if (stage === 'repo' && repoIconUrl) {
    return (
      <img
        src={repoIconUrl}
        alt={appName}
        width={size}
        height={size}
        onError={() => setStage('local')}
        style={{ width: size, height: size }}
        className="rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shadow-sm"
      />
    );
  }

  if (stage !== 'svg' && localSaved?.imageDataUrl) {
    return (
      <img
        src={localSaved.imageDataUrl}
        alt={appName}
        width={size}
        height={size}
        onError={() => setStage('svg')}
        style={{ width: size, height: size }}
        className="rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shadow-sm"
      />
    );
  }

  const candidateSym = iconSymbol || localSaved?.selectedSymbol;
  const safeVectorSym: IconSymbol =
    candidateSym && candidateSym !== 'letter' ? candidateSym : 'rocket';

  const svgMarkup = buildIconSvg({
    size,
    col: themeColor || localSaved?.brandColor || '#6366f1',
    sym: safeVectorSym,
    grad: gradStyle || localSaved?.gradStyle || 'diagonal',
    name: '',
  });

  return (
    <div
      style={{ width: size, height: size }}
      className="inline-flex items-center justify-center rounded-xl overflow-hidden shrink-0 drop-shadow-sm"
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
};

const CloudEmptyStateSvg: React.FC = () => (
  <svg
    viewBox="0 0 120 90"
    width="120"
    height="90"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="block mx-auto mb-3 text-indigo-400"
    aria-hidden="true"
  >
    <rect x="14" y="14" width="92" height="62" rx="14" fill="#0f172a" stroke="#334155" strokeWidth="2" />
    <path
      d="M46 50.5a9.5 9.5 0 0 1-1.2-18.9A13.5 13.5 0 0 1 70.7 29.8a10.5 10.5 0 0 1 3.8 20.3"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M60 41v16m0 0-4.5-4.5M60 57l4.5-4.5"
      stroke="#34d399"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const CloudAppsPanel: React.FC<CloudAppsPanelProps> = ({
  ghConfig,
  releases,
  loading,
  error,
  activeBuild,
  buildHistory,
  elapsedSeconds,
  onRefresh,
  onLoadRelease,
  onQuickUpdate,
  onInstallApk,
  onViewErrorDetails,
  currentProject,
  uiLang = 'ar',
  onToast,
  labels,
}) => {
  const safeReleases = Array.isArray(releases) ? releases : [];
  const safeHistory = Array.isArray(buildHistory) ? buildHistory : [];
  const safeUser = (ghConfig?.user || '').trim();
  const safeRepo = (ghConfig?.repo || '').trim();
  const safeToken = (ghConfig?.token || '').trim();
  const hasCredentials = Boolean(safeUser && safeRepo && safeToken);

  const isAr = uiLang === 'ar' || uiLang === 'ur';
  const [storeLang, setStoreLang] = useState<'ar' | 'en'>(isAr ? 'ar' : 'en');
  const [privacyEmail, setPrivacyEmail] = useState<string>('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const rawAppName = (currentProject?.appName || '').trim();
  const rawPackageId = (currentProject?.packageId || '').trim();
  const versionName = (currentProject?.verName || '').trim() || '1.0.0';
  const versionCode = Number(currentProject?.verCode) || 1;
  const hasIcon = Boolean(
    currentProject?.uploadedIconDataUrl || currentProject?.selectedSymbol
  );
  const targetSdk = 35;

  const isSampleAppName =
    !rawAppName ||
    rawAppName.toLowerCase() === 'my application' ||
    rawAppName === 'مثال: استوديو الإبداع الرقمي';

  const displayAppName = isSampleAppName
    ? storeLang === 'ar'
      ? 'تطبيقك المخصص'
      : 'Your Custom App'
    : rawAppName;

  const isPlaceholderPkg =
    !rawPackageId ||
    rawPackageId === 'com.example.app' ||
    rawPackageId === 'com.studio.a013377';

  // Store Readiness Calculations (Android 15 / SDK 35 + Valid custom fields)
  const nameValid = !isSampleAppName && rawAppName.length >= 2 && rawAppName.length <= 30;
  const pkgValid =
    !isPlaceholderPkg &&
    rawPackageId.includes('.') &&
    rawPackageId.split('.').length >= 2 &&
    /^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$/.test(rawPackageId);
  const iconValid = hasIcon;
  const targetSdkValid = targetSdk >= 35;

  const readinessScore =
    (nameValid ? 25 : 0) +
    (pkgValid ? 25 : 0) +
    (iconValid ? 25 : 0) +
    (targetSdkValid ? 25 : 0);

  const generatedListing = useMemo(() => {
    const activeName = isSampleAppName
      ? storeLang === 'ar'
        ? 'تطبيقك الذكي'
        : 'Smart Mobile App'
      : rawAppName;

    if (storeLang === 'ar') {
      const title = activeName.slice(0, 30);
      const shortDesc = `تطبيق ${activeName} - تجربة سريعة وعملية بمزايا متكاملة وواجهة عصرية.`.slice(0, 80);
      const fullDesc = `مرحباً بك في تطبيق ${activeName}!

يقدم ${activeName} تجربة استخدام حديثة وموثوقة مصممة لتلبية احتياجاتك اليومية بسرعة وسلاسة.

أبرز المميزات:
- واجهة عصرية وتصميم مريح وسهل الاستخدام
- أداء سريع واستهلاك اقتصادي لموارد الجهاز والبطارية
- دعم العمل دون اتصال بالإنترنت للبيانات المحفوظة محلياً
- حماية وخصوصية تامة للبيانات وفق سياسات Google Play
- تحديثات دورية وتحسينات مستمرة

الأذونات المستخدمة:
يطلب التطبيق الأذونات القياسية الضرورية فقط لتشغيل وظائفه الأساسية بكفاءة.

حمّل تطبيق ${activeName} الآن واستمتع بتجربة متكاملة!`;
      return { title, shortDesc, fullDesc };
    } else {
      const title = activeName.slice(0, 30);
      const shortDesc = `Experience ${activeName} - fast, modern, and reliable mobile utility.`.slice(0, 80);
      const fullDesc = `Welcome to ${activeName}!

${activeName} is crafted to deliver a fast, intuitive, and dependable mobile experience built for everyday efficiency.

Key Highlights:
- Clean, modern, and responsive user interface
- Lightweight performance and battery-friendly architecture
- Local offline data storage for uninterrupted accessibility
- Privacy-first protection aligned with Google Play standards
- Regular updates and ongoing enhancements

Permissions:
Only essential permissions required for core application features are requested.

Download ${activeName} today and get started in seconds!`;
      return { title, shortDesc, fullDesc };
    }
  }, [storeLang, rawAppName, isSampleAppName]);

  const [storeTitleInput, setStoreTitleInput] = useState<string>(generatedListing.title);
  const [storeShortInput, setStoreShortInput] = useState<string>(generatedListing.shortDesc);
  const [storeFullInput, setStoreFullInput] = useState<string>(generatedListing.fullDesc);

  useEffect(() => {
    setStoreTitleInput(generatedListing.title);
    setStoreShortInput(generatedListing.shortDesc);
    setStoreFullInput(generatedListing.fullDesc);
  }, [generatedListing]);

  const handleCopyText = (text: string, fieldKey: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(text);
      }
      setCopiedField(fieldKey);
      if (onToast) {
        onToast(
          isAr ? 'تم النسخ إلى الحافظة بنجاح!' : 'Copied to clipboard successfully!'
        );
      }
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleDownloadPrivacyHtml = () => {
    try {
      const safeName = (rawAppName || displayAppName).replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const safePkg = (rawPackageId || 'com.company.app').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const contactMail = (privacyEmail || 'support@example.com').trim();
      const html = `<!DOCTYPE html>
<html lang="${storeLang}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Privacy Policy - ${safeName}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; line-height: 1.6; color: #1e293b; max-width: 720px; margin: 40px auto; padding: 0 20px; }
    h1 { color: #0f172a; border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; }
    h2 { color: #334155; margin-top: 24px; }
    p, li { color: #475569; }
    .badge { display: inline-block; background: #e0e7ff; color: #4338ca; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: bold; }
    .footer { margin-top: 48px; font-size: 13px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 16px; }
  </style>
</head>
<body>
  <span class="badge">Google Play Store Compliant (SDK 35)</span>
  <h1>Privacy Policy for ${safeName}</h1>
  <p><strong>Effective Date:</strong> ${new Date().toLocaleDateString()}</p>
  <p><strong>Package ID:</strong> <code>${safePkg}</code></p>

  <h2>1. Overview</h2>
  <p>${safeName} respects and protects user privacy. This policy explains how preferences and permissions are handled.</p>

  <h2>2. Information Collection and Use</h2>
  <p>The application follows privacy-first principles and does not sell or share personal data with unauthorized third parties.</p>

  <h2>3. Device Permissions</h2>
  <p>Requested permissions (such as network access or audio capture when explicitly invoked by the user) are used strictly for core features.</p>

  <h2>4. Local Storage and Security</h2>
  <p>Application preferences and saved states remain stored locally on the user's device.</p>

  <h2>5. Contact and Support</h2>
  <p>For privacy inquiries, contact: <a href="mailto:${contactMail}">${contactMail}</a></p>

  <div class="footer">
    &copy; ${new Date().getFullYear()} ${safeName}. All rights reserved.
  </div>
</body>
</html>`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `privacy-policy-${(rawAppName || 'app').toLowerCase().replace(/[^a-z0-9]/g, '-')}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      if (onToast) {
        onToast(
          isAr
            ? 'تم تنزيل ملف privacy-policy.html بنجاح!'
            : 'privacy-policy.html downloaded successfully!'
        );
      }
    } catch {
      if (onToast) onToast(isAr ? 'تعذر تنزيل ملف الخصوصية.' : 'Failed to export privacy policy.');
    }
  };

  return (
    <div className="space-y-5 pb-2">
      {/* 1. Active Upload & Build Tracker */}
      {activeBuild && (
        <div className="rounded-2xl border-2 border-indigo-500/45 bg-gradient-to-br from-indigo-500/10 via-sky-500/5 to-emerald-500/10 p-5 shadow-md space-y-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              <CloudAppIcon
                owner={activeBuild.repoOwner || safeUser}
                repo={activeBuild.repoName || safeRepo}
                appName={activeBuild.appName || displayAppName}
                size={42}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  {activeBuild.status === 'completed' && activeBuild.conclusion === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : activeBuild.status === 'completed' ? (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  ) : (
                    <Loader2 className="w-4 h-4 text-indigo-500 animate-spin shrink-0" />
                  )}
                  <h2 className="text-sm font-extrabold text-slate-900 dark:text-white break-words">
                    {labels.activeTrackerTitle}
                  </h2>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold break-words mt-0.5">
                  <bdi>{activeBuild.appName}</bdi> ·{' '}
                  <bdi dir="ltr">
                    {activeBuild.repoOwner}/{activeBuild.repoName}
                  </bdi>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-mono font-bold tabular-nums">
                {labels.elapsedLbl}: {formatDuration(elapsedSeconds)}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-mono font-extrabold tabular-nums">
                {Number(activeBuild.progressPercent) || 0}%
              </span>
            </div>
          </div>

          <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              style={{ width: `${Math.max(0, Math.min(100, Number(activeBuild.progressPercent) || 0))}%` }}
              className={`h-full rounded-full transition-all duration-500 ${
                activeBuild.status === 'completed' && activeBuild.conclusion !== 'success'
                  ? 'bg-rose-500'
                  : activeBuild.status === 'completed'
                    ? 'bg-emerald-500'
                    : 'bg-gradient-to-r from-indigo-500 to-sky-500'
              }`}
            />
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-200 break-words">
              {activeBuild.currentStepLabel}
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {activeBuild.status === 'completed' &&
                activeBuild.conclusion !== 'success' &&
                onViewErrorDetails && (
                  <button
                    type="button"
                    onClick={() =>
                      onViewErrorDetails({
                        id: activeBuild.runId || activeBuild.commitSha || 'active',
                        appName: activeBuild.appName,
                        repoName: `${activeBuild.repoOwner}/${activeBuild.repoName}`,
                        provider: activeBuild.provider,
                        status: activeBuild.status,
                        conclusion: activeBuild.conclusion,
                        createdAt: new Date(activeBuild.startTime || Date.now()).toISOString(),
                        progressPercent: activeBuild.progressPercent,
                        workflowUrl: activeBuild.workflowUrl,
                        commitSha: activeBuild.commitSha,
                        errorSummary: activeBuild.errorSummary,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer shadow-sm"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>{labels.viewErrorDetails}</span>
                  </button>
                )}
              {activeBuild.installAsset?.downloadUrl && onInstallApk && (
                <button
                  type="button"
                  onClick={() =>
                    onInstallApk(
                      activeBuild.installAsset!.downloadUrl,
                      activeBuild.installAsset!.assetName
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{labels.downloadApkBtn}</span>
                </button>
              )}
              {activeBuild.workflowUrl && (
                <a
                  href={activeBuild.workflowUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-500"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>GitHub Actions</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Cloud Build History Log */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
              <History className="w-4 h-4" />
            </span>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {labels.historyLogTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading || !hasCredentials}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{labels.refresh}</span>
          </button>
        </div>

        {safeHistory.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-950 text-slate-200 p-6 text-center">
            <CloudEmptyStateSvg />
            <div className="text-sm font-extrabold text-white mb-1">
              {isAr ? 'لا توجد بناءات سحابية مسجلة حتى الآن' : 'No Cloud Builds Recorded Yet'}
            </div>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              {labels.historyEmpty}
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {safeHistory.map((item, idx) => {
              if (!item) return null;
              const isSuccess = item.status === 'completed' && item.conclusion === 'success';
              const isFailed = item.status === 'completed' && item.conclusion !== 'success';
              const isRunning = item.status !== 'completed';
              const pct = isRunning ? Math.max(15, Number(item.progressPercent) || 45) : 100;
              const repoStr = String(item.repoName || '');
              const repoParts = repoStr.includes('/') ? repoStr.split('/') : [safeUser, safeRepo];
              const itemOwner = repoParts[0] || safeUser;
              const itemRepo = repoParts[1] || safeRepo;
              const createdLabel = safeFormatDate(item.createdAt);

              return (
                <div
                  key={item.id || `hist-${idx}`}
                  className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-950/60 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2.5 flex-wrap">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <CloudAppIcon
                        owner={itemOwner}
                        repo={itemRepo}
                        appName={item.appName || displayAppName}
                        size={40}
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100 break-words">
                            <bdi>{item.appName || displayAppName}</bdi>
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                              isSuccess
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : isFailed
                                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                  : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            }`}
                          >
                            {isRunning && <Clock className="w-3 h-3 animate-spin" />}
                            <span>
                              {isSuccess
                                ? labels.statusSucceeded
                                : isFailed
                                  ? labels.statusFailed
                                  : labels.statusInProgress}
                            </span>
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono break-all">
                          <bdi dir="ltr">{repoStr || `${safeUser}/${safeRepo}`}</bdi>
                          {createdLabel ? ` · ${createdLabel}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {isSuccess && item.downloadUrl && onInstallApk && (
                        <button
                          type="button"
                          onClick={() =>
                            onInstallApk(item.downloadUrl!, item.assetName || 'app-release.apk')
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>{labels.downloadApkBtn}</span>
                        </button>
                      )}
                      {isFailed && onViewErrorDetails && (
                        <button
                          type="button"
                          onClick={() => onViewErrorDetails(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>{labels.viewErrorDetails}</span>
                        </button>
                      )}
                      {item.workflowUrl && (
                        <a
                          href={item.workflowUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Actions</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Mini Progress Bar */}
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${pct}%` }}
                      className={`h-full rounded-full transition-all duration-300 ${
                        isSuccess
                          ? 'bg-emerald-500'
                          : isFailed
                            ? 'bg-rose-500'
                            : 'bg-indigo-500 animate-pulse'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Published Releases List */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Package className="w-4 h-4" />
            </span>
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">{labels.title}</h2>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading || !hasCredentials}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500 disabled:opacity-50 cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{labels.refresh}</span>
          </button>
        </div>

        {!hasCredentials ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-950 text-slate-200 p-6 text-center">
            <CloudEmptyStateSvg />
            <div className="text-sm font-extrabold text-white mb-1">
              {isAr ? 'اربط حساب GitHub / GitLab لعرض إصداراتك' : 'Connect GitHub / GitLab to View Releases'}
            </div>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              {labels.placeholder}
            </p>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-800/40 animate-pulse"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10 text-sm text-rose-600 dark:text-rose-400">
            {error}
          </div>
        ) : safeReleases.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-950 text-slate-200 p-6 text-center">
            <CloudEmptyStateSvg />
            <div className="text-sm font-extrabold text-white mb-1">
              {isAr ? 'لا توجد إصدارات منشورة في المستودع بعد' : 'No Published Releases Found Yet'}
            </div>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              {labels.empty}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {safeReleases.map((rel, idx) => {
              if (!rel) return null;
              const meta = rel.meta;
              const appTitle = meta?.appName || rel.name || rel.tag_name || displayAppName;
              const dateStr = safeFormatDate(rel.published_at, true);

              return (
                <div key={rel.id || `rel-${idx}`} className="py-4 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-3 min-w-0">
                      <CloudAppIcon
                        owner={safeUser}
                        repo={safeRepo}
                        appName={appTitle}
                        packageId={meta?.packageId}
                        appId={meta?.appId}
                        themeColor={meta?.themeColor}
                        iconSymbol={meta?.iconSymbol}
                        gradStyle={meta?.gradStyle}
                        size={46}
                      />
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 break-words">
                          <bdi>{appTitle}</bdi>
                        </h3>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          {meta?.packageId && (
                            <span className="font-mono break-all" dir="ltr">
                              {meta.packageId}
                            </span>
                          )}
                          {meta?.packageId && <span aria-hidden="true">·</span>}
                          <span>{meta?.versionName ? `v${meta.versionName}` : rel.tag_name}</span>
                          {meta?.buildFormat && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{String(meta.buildFormat).toUpperCase()}</span>
                            </>
                          )}
                          {dateStr && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{dateStr}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => onQuickUpdate(rel)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer shrink-0 shadow-md ring-2 ring-indigo-500/20"
                      >
                        <Rocket className="w-3.5 h-3.5" />
                        <span>{labels.quickUpdate}</span>
                      </button>
                      {meta && (
                        <button
                          type="button"
                          onClick={() => onLoadRelease(rel)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-indigo-500 cursor-pointer shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{labels.loadToEdit}</span>
                        </button>
                      )}
                      {rel.html_url && (
                        <a
                          href={rel.html_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:border-indigo-500 shrink-0"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{labels.viewRelease}</span>
                        </a>
                      )}
                    </div>
                  </div>

                  {Array.isArray(rel.assets) && rel.assets.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      {rel.assets.map((asset) => {
                        if (!asset) return null;
                        const isApk = String(asset.name || '').toLowerCase().endsWith('.apk');
                        if (isApk && onInstallApk) {
                          return (
                            <button
                              key={asset.id}
                              type="button"
                              onClick={() => onInstallApk(asset.browser_download_url, asset.name)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors tabular-nums shrink-0 cursor-pointer shadow-sm"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span className="break-all">{asset.name}</span>
                              <span className="opacity-80">({formatBytes(asset.size)})</span>
                            </button>
                          );
                        }
                        return (
                          <a
                            key={asset.id}
                            href={asset.browser_download_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors tabular-nums shrink-0"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span className="break-all">{asset.name}</span>
                            <span className="opacity-80">({formatBytes(asset.size)})</span>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Play Store Readiness & Kit */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-6">
        <div className="flex items-center justify-between gap-3 flex-wrap border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 flex-wrap">
                <span>{labels.shareInstalledApps || 'فاحص الجاهزية وحقيبة المتجر (Play Store Readiness & Kit)'}</span>
                <span className="text-[10.5px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                  Android 15 · SDK 35 Ready
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {labels.installedAppsTitle || 'أدوات احترافية لفحص توافق تطبيقك مع متجر Google Play وتوليد السياسة والوصف'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-black flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>{isAr ? `جاهزية المتجر: ${readinessScore}%` : `Store Readiness: ${readinessScore}%`}</span>
            </div>
          </div>
        </div>

        {/* 1. Readiness Score Meter & Checklist */}
        <div className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-200 flex-wrap gap-2">
            <span>
              {isAr
                ? 'نسبة توافق المشروع مع متطلبات متجر Google Play:'
                : 'Google Play Store Compliance Score:'}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                readinessScore === 100
                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                  : readinessScore >= 75
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                    : 'bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/30'
              }`}
            >
              {readinessScore === 100
                ? isAr
                  ? 'جاهز للمتجر 100%'
                  : '100% Store Ready'
                : isAr
                  ? `${readinessScore}% - يرجى إكمال البيانات المخصصة`
                  : `${readinessScore}% - Complete custom project fields`}
            </span>
          </div>

          <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              style={{ width: `${readinessScore}%` }}
              className={`h-full transition-all duration-500 ${
                readinessScore === 100
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  : readinessScore >= 75
                    ? 'bg-gradient-to-r from-indigo-500 to-amber-500'
                    : 'bg-gradient-to-r from-rose-500 to-amber-500'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <div
              className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-xs ${
                nameValid
                  ? 'border-emerald-500/30 bg-emerald-500/5 text-slate-800 dark:text-slate-200'
                  : 'border-amber-500/30 bg-amber-500/5 text-slate-800 dark:text-slate-200'
              }`}
            >
              {nameValid ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <div className="font-bold">{isAr ? 'اسم التطبيق المخصص (2 - 30 حرف)' : 'Custom App Name (2 - 30 chars)'}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {nameValid ? (
                    <bdi>{rawAppName} ({rawAppName.length})</bdi>
                  ) : isAr ? (
                    'أدخل اسم تطبيق مخصص في الاستوديو'
                  ) : (
                    'Set a custom app name in Studio'
                  )}
                </div>
              </div>
            </div>

            <div
              className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-xs ${
                pkgValid
                  ? 'border-emerald-500/30 bg-emerald-500/5 text-slate-800 dark:text-slate-200'
                  : 'border-amber-500/30 bg-amber-500/5 text-slate-800 dark:text-slate-200'
              }`}
            >
              {pkgValid ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <div className="font-bold">{isAr ? 'معرف الحزمة (Package ID)' : 'Valid Package ID'}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
                  <bdi dir="ltr">{rawPackageId || 'com.company.app'}</bdi>{' '}
                  {!pkgValid && (isAr ? '— يتطلب معرفاً فريداً مثل com.brand.app' : '— needs unique com.brand.app')}
                </div>
              </div>
            </div>

            <div
              className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-xs ${
                iconValid
                  ? 'border-emerald-500/30 bg-emerald-500/5 text-slate-800 dark:text-slate-200'
                  : 'border-amber-500/30 bg-amber-500/5 text-slate-800 dark:text-slate-200'
              }`}
            >
              {iconValid ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <div className="font-bold">{isAr ? 'أيقونة التطبيق (512x512)' : 'App Launcher Icon (512x512)'}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {iconValid
                    ? isAr
                      ? 'أيقونة جاهزة للتصدير بجودة عالية'
                      : 'Adaptive icon configured'
                    : isAr
                      ? 'يرجى اختيار أو رفع أيقونة للتطبيق'
                      : 'Please upload or pick an icon'}
                </div>
              </div>
            </div>

            <div
              className={`p-2.5 rounded-xl border flex items-center gap-2.5 text-xs ${
                targetSdkValid
                  ? 'border-emerald-500/30 bg-emerald-500/5 text-slate-800 dark:text-slate-200'
                  : 'border-amber-500/30 bg-amber-500/5 text-slate-800 dark:text-slate-200'
              }`}
            >
              {targetSdkValid ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <div className="font-bold">Target SDK {targetSdk} (Android 15)</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  <bdi dir="ltr">SDK {targetSdk} · v{versionName} ({versionCode})</bdi>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Privacy Policy Generator */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <FileCode className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {isAr ? 'مولّد صفحة سياسة الخصوصية (privacy-policy.html)' : 'Privacy Policy Generator'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'Google Play يشترط رابط سياسة خصوصية فعال لكل تطبيق. نزّل الصفحة وارفعها على استضافتك أو GitHub Pages.'
                    : 'Google Play requires an active Privacy Policy URL. Export this HTML file ready for GitHub Pages.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleDownloadPrivacyHtml}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>privacy-policy.html</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleCopyText(
                    `https://${safeUser || 'username'}.github.io/${safeRepo || 'repo'}/privacy-policy.html`,
                    'privacy_url'
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
              >
                {copiedField === 'privacy_url' ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>
                  {copiedField === 'privacy_url'
                    ? isAr
                      ? 'تم النسخ'
                      : 'Copied'
                    : isAr
                      ? 'نسخ رابط الصفحة'
                      : 'Copy Page URL'}
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap pt-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 shrink-0">
              {isAr ? 'البريد الإلكتروني للدعم:' : 'Support Email:'}
            </span>
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <input
                type="email"
                dir="ltr"
                value={privacyEmail}
                onChange={(e) => setPrivacyEmail(e.target.value)}
                placeholder="support@example.com"
                style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                className="w-full px-3 py-1.5 pe-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
              />
              {privacyEmail && (
                <button
                  type="button"
                  onClick={() => setPrivacyEmail('')}
                  aria-label="Clear email"
                  className="absolute inset-y-0 right-2 flex items-center text-slate-400 hover:text-rose-500 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 3. Dynamic Editable Store Listing Generator */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {isAr
                    ? 'مولّد ومحرّر بطاقة المتجر (Store Listing Generator)'
                    : 'Dynamic Store Listing Editor'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isAr
                    ? 'عدّل العنوان والوصف مباشرة بما يناسب تطبيقك مع عداد الأحرف المعتمد في Google Play.'
                    : 'Edit your Store Title and descriptions directly within Google Play Console limits.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setStoreLang('ar')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  storeLang === 'ar'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setStoreLang('en')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  storeLang === 'en'
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                English
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            {/* Title (Editable, Max 30 chars) */}
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>
                  <bdi>
                    {isAr
                      ? 'اسم التطبيق في المتجر (Title - بحد أقصى 30 حرفاً)'
                      : 'Store Title (Max 30 chars)'}
                  </bdi>
                </span>
                <span className="font-mono text-[11px] font-bold tabular-nums">
                  {storeTitleInput.length}/30
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative flex-1 min-w-[200px]">
                  <input
                    type="text"
                    maxLength={30}
                    dir={storeLang === 'ar' ? 'rtl' : 'ltr'}
                    value={storeTitleInput}
                    onChange={(e) => setStoreTitleInput(e.target.value)}
                    placeholder={storeLang === 'ar' ? 'أدخل اسم التطبيق للمتجر' : 'Enter Store Title'}
                    style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                    className="w-full px-3 py-2 pe-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-bold text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                  />
                  {storeTitleInput && (
                    <button
                      type="button"
                      onClick={() => setStoreTitleInput('')}
                      aria-label="Clear title"
                      className="absolute inset-y-0 end-2 flex items-center text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText(storeTitleInput, 'store_title')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:border-indigo-500 cursor-pointer shrink-0"
                >
                  {copiedField === 'store_title' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedField === 'store_title' ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ العنوان' : 'Copy Title'}</span>
                </button>
              </div>
            </div>

            {/* Short Desc (Editable, Max 80 chars) */}
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>
                  <bdi>
                    {isAr
                      ? 'الوصف القصير (Short Description - بحد أقصى 80 حرفاً)'
                      : 'Short Description (Max 80 chars)'}
                  </bdi>
                </span>
                <span className="font-mono text-[11px] font-bold tabular-nums">
                  {storeShortInput.length}/80
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <div className="relative flex-1 min-w-[200px]">
                  <input
                    type="text"
                    maxLength={80}
                    dir={storeLang === 'ar' ? 'rtl' : 'ltr'}
                    value={storeShortInput}
                    onChange={(e) => setStoreShortInput(e.target.value)}
                    placeholder={storeLang === 'ar' ? 'أدخل وصفاً قصيراً جذاباً' : 'Enter short description'}
                    style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                    className="w-full px-3 py-2 pe-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                  />
                  {storeShortInput && (
                    <button
                      type="button"
                      onClick={() => setStoreShortInput('')}
                      aria-label="Clear short description"
                      className="absolute inset-y-0 end-2 flex items-center text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyText(storeShortInput, 'store_short')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:border-indigo-500 cursor-pointer shrink-0"
                >
                  {copiedField === 'store_short' ? (
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {copiedField === 'store_short'
                      ? isAr
                        ? 'تم النسخ'
                        : 'Copied'
                      : isAr
                        ? 'نسخ الوصف القصير'
                        : 'Copy Short'}
                  </span>
                </button>
              </div>
            </div>

            {/* Full Desc (Editable, Max 4000 chars) */}
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 flex-wrap">
                <span>
                  <bdi>
                    {isAr
                      ? 'الوصف الكامل للمتجر (Full Description)'
                      : 'Full Store Description'}
                  </bdi>
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold tabular-nums">
                    {storeFullInput.length}/4000
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText(storeFullInput, 'store_full')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold hover:border-indigo-500 cursor-pointer shrink-0"
                  >
                    {copiedField === 'store_full' ? (
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {copiedField === 'store_full'
                        ? isAr
                          ? 'تم النسخ'
                          : 'Copied'
                        : isAr
                          ? 'نسخ الوصف الكامل'
                          : 'Copy Full'}
                    </span>
                  </button>
                </div>
              </div>
              <textarea
                rows={7}
                maxLength={4000}
                dir={storeLang === 'ar' ? 'rtl' : 'ltr'}
                value={storeFullInput}
                onChange={(e) => setStoreFullInput(e.target.value)}
                style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                className="w-full text-xs text-slate-800 dark:text-slate-200 font-sans leading-relaxed p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 outline-none focus:border-indigo-500 resize-y"
              />
            </div>
          </div>
        </div>

        {/* 4. Legal & Ethical Disclaimer Footer Banner */}
        <div className="rounded-2xl border border-slate-700/80 bg-slate-900/95 dark:bg-slate-950/95 text-white p-4 sm:p-5 shadow-lg flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 border border-emerald-500/30">
            <Scale className="w-5 h-5" />
          </div>
          <div className="space-y-1 min-w-0 flex-1">
            <div className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>إخلاء مسؤولية وتعهد قانوني وأخلاقي (Legal & Compliance Notice)</span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed font-medium">
              منصة APK Studio Pro مخصصة حصراً لبناء وتطوير واختبار المشاريع والبرمجيات المشروعة وخدمة المطورين والمستخدمين. يُمنع منعاً باتاً استخدام هذه المنصة في أي نشاط يخالف القوانين أو ينتهك حقوق الملكية الفكرية والعلامات التجارية للغير، أو إنشاء برمجيات احتيالية أو ضارة أو مخالفة لسياسات Google Play Developer Program. يتحمل مطور التطبيق وحده كامل المسؤولية القانونية والأخلاقية عن تطبيقه ومحتواه أمام الجهات المختصة ومتاجر التطبيقات.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
