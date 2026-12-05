import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import {
  BookOpen,
  Bookmark,
  Bot,
  Briefcase,
  Building2,
  Calculator,
  Calendar,
  CalendarCheck,
  Car,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Coffee,
  Coins,
  Compass,
  Copy,
  CreditCard,
  Droplets,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Film,
  FolderOpen,
  FolderPlus,
  Globe,
  GraduationCap,
  Home,
  ImagePlus,
  KeyRound,
  Layers,
  Link2,
  ListChecks,
  Mail,
  MapPin,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Newspaper,
  Paperclip,
  Palette,
  Pencil,
  Phone,
  Pill,
  Plane,
  PlayCircle,
  Plus,
  RefreshCw,
  Send,
  Share2,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Stethoscope,
  Sun,
  Trash2,
  Utensils,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import {
  DetailedAppError,
  NoCodeButtonActionType,
  NoCodeButtonStyle,
  NoCodeConfig,
  NoCodeCustomButton,
  NoCodeCustomIcon,
  NoCodeNavStyle,
  NoCodePageBtnStyle,
  NoCodePageItem,
  NoCodeType,
  NoCodeWebNavStyle,
  UiLang,
} from '../types';
import { injectPreviewConsoleHook } from '../templates';
import {
  compileNoCodeToHtml,
  compressImageAssetToDataUrl,
} from '../utils/noCodeCompiler';
import {
  generateSmartOfflineApp,
  type ProAppIdeaItem,
} from '../utils/smartAppGenerator';
import { CustomSelect, CustomSelectOption } from './CustomSelect';
import { SlidingSegmentedControl } from './SlidingSegmentedControl';
import { useBodyScrollLock } from '../utils/scrollLock';

const LS_GEMINI_KEY = 'apk_studio_gemini_key';
const LS_AI_CHAT_KEY = 'apk_studio_ai_chat_v28';
const LS_AI_PROJECTS_KEY = 'apk_studio_ai_projects_v1';
const LS_AI_ACTIVE_PROJECT_KEY = 'apk_studio_ai_active_project_v1';
const LS_AI_MODEL_KEY = 'apk_studio_ai_model_v1';

import {
  AiModelSelectModal,
  GeminiModelId,
  getModelDisplayName,
  isModelFree,
  mapToSupportedApiGeminiModel,
} from './AiModelSelectModal';

const PRIMARY_GEMINI_MODEL: GeminiModelId = 'gemini-2.5-flash';
const FALLBACK_GEMINI_MODEL: GeminiModelId = 'gemini-2.5-flash-lite';
const ALLOWED_GEMINI_MODELS: GeminiModelId[] = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash',
  'gemini-2.5-pro',
  'gemini-3.8-flash',
  'gemini-4-hydrogen',
];

interface AiChatAttachmentMeta {
  name: string;
  mimeType: string;
  previewUrl?: string;
}

interface PendingMediaAttachment {
  id: string;
  name: string;
  mimeType: string;
  data: string;
  previewUrl?: string;
  sizeLabel: string;
}

interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  nextSteps?: string[];
  appUpdated?: boolean;
  attachments?: AiChatAttachmentMeta[];
}

interface SavedAiProject {
  id: string;
  title: string;
  updatedAt: number;
  messages: AiChatMessage[];
  html: string;
}

type GeminiContentPart =
  | { text: string }
  | { inlineData: { mimeType: string; data: string } };

function serializeMessagesForStorage(msgs: AiChatMessage[]): AiChatMessage[] {
  return msgs.slice(-30).map((m) =>
    m.attachments
      ? {
          ...m,
          attachments: m.attachments.map((a) => ({
            name: a.name,
            mimeType: a.mimeType,
          })),
        }
      : m
  );
}

function extractSmartProjectTitle(html: string, prompt: string, uiLang: UiLang): string {
  const titleMatch = (html || '').match(/<title[^>]*>([^<]+)<\/title>/i);
  const rawHtmlTitle = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';
  const genericTitles = new Set(['document', 'my app', 'app', 'untitled', 'تطبيقي', 'تطبيق']);
  if (rawHtmlTitle && !genericTitles.has(rawHtmlTitle.toLowerCase()) && rawHtmlTitle.length >= 2) {
    return rawHtmlTitle.length > 48 ? `${rawHtmlTitle.slice(0, 45)}...` : rawHtmlTitle;
  }
  const cleanPrompt = (prompt || '')
    .split('\n')
    .map((s) => s.trim())
    .find(Boolean) || '';
  if (cleanPrompt) {
    return cleanPrompt.length > 44 ? `${cleanPrompt.slice(0, 42)}...` : cleanPrompt;
  }
  return uiLang === 'ar' || uiLang === 'ur' ? 'مشروع تطبيق ذكي' : 'AI App Project';
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function inferAttachmentMimeType(file: File): string {
  if (file.type && file.type.trim()) return file.type.trim();
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  if (['html', 'htm', 'css', 'js', 'mjs', 'ts', 'tsx', 'jsx', 'json', 'md', 'txt', 'csv', 'xml', 'svg'].includes(ext)) {
    return 'text/plain';
  }
  if (ext === 'png') return 'image/png';
  if (ext === 'jpg' || ext === 'jpeg') return 'image/jpeg';
  if (ext === 'webp') return 'image/webp';
  if (ext === 'mp4') return 'video/mp4';
  if (ext === 'webm') return 'video/webm';
  if (ext === 'pdf') return 'application/pdf';
  if (ext === 'mp3') return 'audio/mpeg';
  if (ext === 'wav') return 'audio/wav';
  if (ext === 'ogg') return 'audio/ogg';
  return 'application/octet-stream';
}

const LANG_NAME_MAP: Record<UiLang, string> = {
  ar: 'Arabic (العربية)',
  en: 'English',
  fr: 'French (Français)',
  es: 'Spanish (Español)',
  tr: 'Turkish (Türkçe)',
  id: 'Indonesian (Bahasa Indonesia)',
  ur: 'Urdu (اردو)',
};

function resolveFallbackGeminiEnvKey(): string {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
    const viteKey = metaEnv?.VITE_GEMINI_API_KEY ? String(metaEnv.VITE_GEMINI_API_KEY).trim() : '';
    if (viteKey && viteKey.startsWith('AIza')) {
      return viteKey;
    }
  } catch {
    // ignore
  }
  return '';
}

interface NoCodeBuilderPanelProps {
  noCode: NoCodeConfig;
  brandColor: string;
  appName: string;
  uiLang: UiLang;
  currentHtml: string;
  pendingAiFixPrompt?: { id: number; prompt: string } | null;
  onChangeNoCode: (next: NoCodeConfig) => void;
  onChangeBrandColor?: (hex: string) => void;
  onOpenBrandColorPicker?: () => void;
  onOpenDesignSheet?: () => void;
  onApplyCompiledHtml: (html: string, switchLangToHtml?: boolean) => void;
  onSwitchToPreview?: () => void;
  onQuickBuildStateChange?: (
    state: { active: boolean; title?: string; progress?: number } | null
  ) => void;
  pendingQuickIdeaToBuild?: ProAppIdeaItem | null;
  onClearPendingQuickIdea?: () => void;
  onToast: (msg: string) => void;
  onOpenVideoGuide?: () => void;
  onReportError?: (err: DetailedAppError) => void;
  labels: {
    aiTitle: string;
    aiSubtitle: string;
    aiCompactTitle?: string;
    aiCompactSubtitle?: string;
    aiSettingsActive?: string;
    aiSettingsNeeded?: string;
    aiSaveKeyDone?: string;
    aiIdeasToggle?: string;
    aiProjectsBtn?: string;
    aiProjectsTitle?: string;
    aiNewProject?: string;
    aiProjectsEmpty?: string;
    aiProjectRename?: string;
    aiProjectSaveName?: string;
    aiProjectRestore?: string;
    aiProjectDelete?: string;
    aiProjectMsgsLbl?: string;
    aiProjectRestoredToast?: string;
    aiNewProjectToast?: string;
    aiAttachTitle?: string;
    aiKeyLbl: string;
    aiGetKey: string;
    vgWatchShort: string;
    aiPromptLbl: string;
    aiPromptPh: string;
    aiBtnGen: string;
    aiGenerating: string;
    aiErrNoKey: string;
    aiErrNoPrompt: string;
    aiSuccess: string;
    aiCopilotBadge: string;
    aiChatWelcome: string;
    aiClearChat: string;
    aiNextSteps: string;
    aiAppliedBadge: string;
    aiSendBtn: string;
    aiChip1: string;
    aiChip2: string;
    aiChip3: string;
    aiChip4: string;
    aiModelLbl: string;
    aiModelPrimary: string;
    aiModelFallback: string;
    aiProgAnalyze: string;
    aiProgUi: string;
    aiProgLogic: string;
    aiProgReady: string;
    aiLivePreviewLbl: string;
    aiFullscreen: string;
    aiExitFullscreen: string;
    ncSectionTitle: string;
    ncTypePages: string;
    ncTypeWebsite: string;
    ncTypeCard: string;
    ncNavStyle: string;
    ncNavPills: string;
    ncNavBar: string;
    ncNavTabs: string;
    ncAddPage: string;
    ncRemovePage: string;
    ncPageTitle: string;
    ncPageBody: string;
    ncPageImg: string;
    ncPageLinkLbl: string;
    ncPageLinkUrl: string;
    ncWebUrl: string;
    ncWebWhatsapp: string;
    ncWebBtns: string;
    ncBtnHome: string;
    ncBtnShare: string;
    ncBtnWa: string;
    ncBtnRefresh: string;
    ncCardName: string;
    ncCardRole: string;
    ncCardBio: string;
    ncCardLogo: string;
    ncCardPhone: string;
    ncCardWhatsapp: string;
    ncCardLocation: string;
    ncCardSocial: string;
    ncSecBasicTitle?: string;
    ncSecStyleTitle?: string;
    ncSecContactsTitle?: string;
    ncStylePill?: string;
    ncStyleGrid?: string;
    ncStyleGlass?: string;
    ncStyleOutlined?: string;
    ncStyleCircular?: string;
    ncStyleList?: string;
    ncPhName?: string;
    ncPhRole?: string;
    ncPhBio?: string;
    ncPhPhone?: string;
    ncPhWhatsapp?: string;
    ncPhLocation?: string;
    ncPhSocial?: string;
    ncToggleShare?: string;
    ncAddCustomBtn?: string;
    ncCustomBtnLabelPh?: string;
    ncCustomBtnUrlPh?: string;
    ncCustomBtnIconLbl?: string;
    ncSecPagesDesignTitle?: string;
    ncPageBtnStyleLbl?: string;
    ncPageBtnRounded?: string;
    ncPageLabel?: string;
    ncPhPageTitle1?: string;
    ncPhPageTitle2?: string;
    ncPhPageTitleN?: string;
    ncPhPageBody?: string;
    ncPhPageLinkLbl?: string;
    ncPhPageLinkUrl?: string;
    ncSecWebBasicTitle?: string;
    ncSecWebNavTitle?: string;
    ncWebNavShapeLbl?: string;
    ncWebNavBar?: string;
    ncWebNavPills?: string;
    ncWebNavFloating?: string;
    ncAddWebCustomBtn?: string;
  };
}

export const NoCodeBuilderPanel: React.FC<NoCodeBuilderPanelProps> = ({
  noCode,
  brandColor,
  appName,
  uiLang,
  currentHtml,
  pendingAiFixPrompt,
  onChangeNoCode,
  onOpenDesignSheet,
  onApplyCompiledHtml,
  onSwitchToPreview,
  onQuickBuildStateChange,
  pendingQuickIdeaToBuild,
  onClearPendingQuickIdea,
  onToast,
  onOpenVideoGuide,
  onReportError,
  labels,
}) => {
  const [geminiKey, setGeminiKey] = useState<string>(() => {
    try {
      return localStorage.getItem(LS_GEMINI_KEY) || '';
    } catch {
      return '';
    }
  });
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [aiProgress, setAiProgress] = useState<number>(0);
  const [aiStageText, setAiStageText] = useState<string>('');
  const [activeModelNote, setActiveModelNote] = useState<'primary' | 'fallback'>('primary');
  const [streamPreviewHtml, setStreamPreviewHtml] = useState<string>('');
  const [previewFullscreen, setPreviewFullscreen] = useState<boolean>(false);

  useBodyScrollLock(previewFullscreen);

  useEffect(() => {
    if (!previewFullscreen || typeof window === 'undefined') return;
    try {
      window.history.pushState({ modal: 'nc_preview_fs' }, '');
    } catch {
      // ignore
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewFullscreen(false);
    };
    const onPopState = () => {
      setPreviewFullscreen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', onPopState);
    };
  }, [previewFullscreen]);

  const [selectedModel, setSelectedModel] = useState<GeminiModelId>(() => {
    try {
      const saved = localStorage.getItem(LS_AI_MODEL_KEY) as GeminiModelId | null;
      if (saved && ALLOWED_GEMINI_MODELS.includes(saved)) return saved;
    } catch {
      // ignore
    }
    return PRIMARY_GEMINI_MODEL;
  });
  const [modelModalOpen, setModelModalOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(LS_GEMINI_KEY) || '';
      return !Boolean(saved.trim());
    } catch {
      return true;
    }
  });
  const [pagesDesignOpen, setPagesDesignOpen] = useState<boolean>(false);
  const [expandedPageIds, setExpandedPageIds] = useState<Record<string, boolean>>({});
  const [webBasicOpen, setWebBasicOpen] = useState<boolean>(false);
  const [webNavOpen, setWebNavOpen] = useState<boolean>(false);
  const [cardBasicOpen, setCardBasicOpen] = useState<boolean>(false);
  const [cardStyleOpen, setCardStyleOpen] = useState<boolean>(false);
  const [cardContactsOpen, setCardContactsOpen] = useState<boolean>(false);

  const [aiFeedback, setAiFeedback] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);
  const [chatMessages, setChatMessages] = useState<AiChatMessage[]>(() => {
    try {
      const raw = localStorage.getItem(LS_AI_CHAT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.slice(-30);
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [savedProjects, setSavedProjects] = useState<SavedAiProject[]>(() => {
    try {
      const raw = localStorage.getItem(LS_AI_PROJECTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((p) => p && typeof p.id === 'string' && typeof p.html === 'string')
            .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        }
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });
  const [activeProjectId, setActiveProjectId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(LS_AI_ACTIVE_PROJECT_KEY) || null;
    } catch {
      return null;
    }
  });
  const [projectsDrawerOpen, setProjectsDrawerOpen] = useState<boolean>(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingProjectTitle, setEditingProjectTitle] = useState<string>('');
  const [pendingAttachments, setPendingAttachments] = useState<PendingMediaAttachment[]>([]);
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const [showGeminiKey, setShowGeminiKey] = useState<boolean>(false);

  const isSamplePlaceholderVal = (v: string) =>
    new Set([
      'مثال: استوديو الإبداع الرقمي',
      'استوديو الإبداع الرقمي',
      'https://example.com',
      '966500000000',
      '+966500000000',
      '+966 50 000 0000',
      '15550100000',
      '+1 555 010 0000',
    ]).has((v || '').trim());

  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const composerWrapRef = useRef<HTMLDivElement | null>(null);
  const promptTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const attachInputRef = useRef<HTMLInputElement | null>(null);
  const pageFileRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const cardLogoRef = useRef<HTMLInputElement | null>(null);
  const lastFixIdRef = useRef<number>(0);
  const speechRecRef = useRef<any>(null);
  const voiceBasePromptRef = useRef<string>('');

  useEffect(() => {
    return () => {
      try {
        speechRecRef.current?.stop?.();
      } catch {
        // ignore
      }
      speechRecRef.current = null;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_GEMINI_KEY, geminiKey.trim());
    } catch {
      // ignore storage errors
    }
  }, [geminiKey]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_AI_CHAT_KEY, JSON.stringify(serializeMessagesForStorage(chatMessages)));
    } catch {
      // ignore storage errors
    }
  }, [chatMessages]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_AI_PROJECTS_KEY, JSON.stringify(savedProjects.slice(0, 40)));
    } catch {
      // ignore storage errors
    }
  }, [savedProjects]);

  useEffect(() => {
    try {
      if (activeProjectId) {
        localStorage.setItem(LS_AI_ACTIVE_PROJECT_KEY, activeProjectId);
      } else {
        localStorage.removeItem(LS_AI_ACTIVE_PROJECT_KEY);
      }
    } catch {
      // ignore
    }
  }, [activeProjectId]);

  useBodyScrollLock(projectsDrawerOpen);

  useEffect(() => {
    try {
      localStorage.setItem(LS_AI_MODEL_KEY, selectedModel);
    } catch {
      // ignore
    }
  }, [selectedModel]);

  useEffect(() => {
    if (!projectsDrawerOpen || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setProjectsDrawerOpen(false);
        setEditingProjectId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [projectsDrawerOpen]);

  useEffect(() => {
    const el = promptTextareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextH = Math.min(160, Math.max(42, el.scrollHeight));
    el.style.height = `${nextH}px`;
  }, [aiPrompt]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatMessages, aiLoading, aiProgress]);

  const updateField = <K extends keyof NoCodeConfig>(key: K, val: NoCodeConfig[K]) => {
    const updated = { ...noCode, [key]: val };
    onChangeNoCode(updated);
    const compiled = compileNoCodeToHtml(updated, brandColor, appName, uiLang);
    onApplyCompiledHtml(compiled, true);
  };

  const toggleVoiceInput = () => {
    const isArOrUrLocal = uiLang === 'ar' || uiLang === 'ur';
    if (isRecordingVoice) {
      try {
        speechRecRef.current?.stop?.();
      } catch {
        // ignore
      }
      setIsRecordingVoice(false);
      setTimeout(() => promptTextareaRef.current?.focus(), 40);
      return;
    }

    if (typeof window === 'undefined') return;
    const SpeechRecCtor =
      (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition ||
      (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).webkitSpeechRecognition;

    if (!SpeechRecCtor) {
      onToast(
        isArOrUrLocal
          ? 'عذراً، خاصية الكتابة بالصوت غير مدعومة في هذا المتصفح. يمكنك استخدام Chrome أو الكتابة مباشرة.'
          : 'Voice dictation is not supported in this browser. Please try Chrome or type directly.'
      );
      return;
    }

    const localeMap: Record<UiLang, string> = {
      ar: 'ar-SA',
      en: 'en-US',
      fr: 'fr-FR',
      es: 'es-ES',
      tr: 'tr-TR',
      id: 'id-ID',
      ur: 'ur-PK',
    };

    try {
      const recognition = new SpeechRecCtor();
      recognition.lang = localeMap[uiLang] || 'ar-SA';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      voiceBasePromptRef.current = aiPrompt;
      speechRecRef.current = recognition;

      recognition.onstart = () => {
        setIsRecordingVoice(true);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i]?.[0]?.transcript || '';
        }
        const base = voiceBasePromptRef.current;
        const nextText = base ? `${base.trimEnd()} ${transcript.trimStart()}` : transcript.trimStart();
        setAiPrompt(nextText);
      };

      recognition.onerror = (event: any) => {
        const errCode = event?.error;
        if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
          onToast(
            isArOrUrLocal
              ? 'يرجى السماح بإذن الميكروفون من إعدادات المتصفح لاستخدام الكتابة بالصوت.'
              : 'Please allow microphone permission in your browser settings to use voice input.'
          );
        } else if (errCode === 'no-speech') {
          onToast(
            isArOrUrLocal
              ? 'لم يتم التقاط أي صوت، حاول التحدث بوضوح قرب الميكروفون.'
              : 'No speech detected. Please speak clearly near the microphone.'
          );
        } else if (errCode !== 'aborted') {
          onToast(
            isArOrUrLocal
              ? 'تعذر تشغيل الميكروفون حالياً، حاول مرة أخرى.'
              : 'Could not start voice recognition right now. Please try again.'
          );
        }
        setIsRecordingVoice(false);
        speechRecRef.current = null;
      };

      recognition.onend = () => {
        setIsRecordingVoice(false);
        speechRecRef.current = null;
      };

      recognition.start();
    } catch {
      setIsRecordingVoice(false);
      speechRecRef.current = null;
      onToast(
        isArOrUrLocal
          ? 'تعذر الوصول للميكروفون، تأكد من منح الإذن في المتصفح.'
          : 'Unable to access the microphone. Check browser permissions.'
      );
    }
  };

  const handleAddPage = () => {
    const newId = `pg_${Date.now()}`;
    const nextPage: NoCodePageItem = {
      id: newId,
      title: '',
      body: '',
      imageDataUrl: null,
      linkLabel: '',
      linkUrl: '',
      actionType: 'url',
      actionExtra: '',
    };
    updateField('pages', [...noCode.pages, nextPage]);
    setExpandedPageIds((prev) => ({ ...prev, [newId]: true }));
  };

  const handleAddWebCustomButton = () => {
    const existing = noCode.websiteCustomButtons || [];
    const nextBtn: NoCodeCustomButton = {
      id: `wb_${Date.now()}`,
      label: '',
      url: '',
      icon: 'link',
      enabled: true,
      actionType: 'url',
      actionExtra: '',
    };
    updateField('websiteCustomButtons', [...existing, nextBtn]);
  };

  const handleUpdateWebCustomButton = (id: string, patch: Partial<NoCodeCustomButton>) => {
    const existing = noCode.websiteCustomButtons || [];
    updateField(
      'websiteCustomButtons',
      existing.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  };

  const handleRemoveWebCustomButton = (id: string) => {
    const existing = noCode.websiteCustomButtons || [];
    updateField(
      'websiteCustomButtons',
      existing.filter((b) => b.id !== id)
    );
  };

  const handleUpdatePage = (idx: number, patch: Partial<NoCodePageItem>) => {
    const nextPages = noCode.pages.map((p, i) => (i === idx ? { ...p, ...patch } : p));
    updateField('pages', nextPages);
  };

  const handleRemovePage = (idx: number) => {
    if (noCode.pages.length <= 1) return;
    updateField(
      'pages',
      noCode.pages.filter((_, i) => i !== idx)
    );
  };

  const handlePageImageUpload = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const dataUrl = await compressImageAssetToDataUrl(f, 820, 0.8);
      handleUpdatePage(idx, { imageDataUrl: dataUrl });
    } catch {
      onToast('Failed reading image');
    }
  };

  const handleCardLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    try {
      const dataUrl = await compressImageAssetToDataUrl(f, 512, 0.86);
    updateField('cardLogoDataUrl', dataUrl);
    } catch {
      onToast('Failed reading logo');
    }
  };

  const handleAddCustomButton = () => {
    const existing = noCode.cardCustomButtons || [];
    const nextBtn: NoCodeCustomButton = {
      id: `cb_${Date.now()}`,
      label: '',
      url: '',
      icon: 'link',
      enabled: true,
      actionType: 'url',
      actionExtra: '',
    };
    updateField('cardCustomButtons', [...existing, nextBtn]);
  };

  const handleUpdateCustomButton = (id: string, patch: Partial<NoCodeCustomButton>) => {
    const existing = noCode.cardCustomButtons || [];
    updateField(
      'cardCustomButtons',
      existing.map((b) => (b.id === id ? { ...b, ...patch } : b))
    );
  };

  const handleRemoveCustomButton = (id: string) => {
    const existing = noCode.cardCustomButtons || [];
    updateField(
      'cardCustomButtons',
      existing.filter((b) => b.id !== id)
    );
  };

  const handleClearChat = () => {
    setChatMessages([]);
    setActiveProjectId(null);
    setAiFeedback(null);
    setAiProgress(0);
    setAiStageText('');
    setStreamPreviewHtml('');
    setPendingAttachments([]);
    try {
      localStorage.removeItem(LS_AI_CHAT_KEY);
      localStorage.removeItem(LS_AI_ACTIVE_PROJECT_KEY);
    } catch {
      // ignore
    }
  };

  const handleNewProject = () => {
    handleClearChat();
    setAiPrompt('');
    setProjectsDrawerOpen(false);
    setEditingProjectId(null);
    onToast(
      labels.aiNewProjectToast ||
        (uiLang === 'ar' || uiLang === 'ur'
          ? 'تم بدء مشروع جديد مع الاحتفاظ بمشاريعك السابقة في السجل.'
          : 'Started a new project while keeping your previous projects saved.')
    );
  };

  const handleRestoreProject = (proj: SavedAiProject) => {
    setActiveProjectId(proj.id);
    setChatMessages(Array.isArray(proj.messages) ? proj.messages : []);
    setStreamPreviewHtml(proj.html || '');
    if (proj.html) {
      onApplyCompiledHtml(proj.html, true);
    }
    setAiFeedback(null);
    setAiProgress(0);
    setAiStageText('');
    setProjectsDrawerOpen(false);
    setEditingProjectId(null);
    onToast(
      labels.aiProjectRestoredToast ||
        (uiLang === 'ar' || uiLang === 'ur'
          ? 'تمت استعادة المشروع والمحادثة والمعاينة الحية!'
          : 'Project, chat history, and live preview restored!')
    );
  };

  const handleSaveProjectRename = (id: string) => {
    const clean = editingProjectTitle.trim();
    if (!clean) {
      setEditingProjectId(null);
      return;
    }
    setSavedProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, title: clean } : p))
    );
    setEditingProjectId(null);
  };

  const handleDeleteProject = (id: string) => {
    setSavedProjects((prev) => prev.filter((p) => p.id !== id));
    if (activeProjectId === id) {
      setActiveProjectId(null);
    }
    if (editingProjectId === id) {
      setEditingProjectId(null);
    }
  };

  const handleAttachFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;

    const maxToTake = Math.max(0, 6 - pendingAttachments.length);
    const chosen = files.slice(0, maxToTake);
    if (!chosen.length) {
      onToast(uiLang === 'ar' ? 'الحد الأقصى 6 مرفقات في الرسالة الواحدة.' : 'Max 6 attachments per message.');
      return;
    }

    const readPromises = chosen.map(
      (file) =>
        new Promise<PendingMediaAttachment | null>((resolve) => {
          if (file.size > 15 * 1024 * 1024) {
            onToast(
              uiLang === 'ar'
                ? `الملف ${file.name} أكبر من 15 ميجابايت.`
                : `File ${file.name} exceeds 15MB limit.`
            );
            resolve(null);
            return;
          }
          const mimeType = inferAttachmentMimeType(file);
          const reader = new FileReader();
          reader.onerror = () => resolve(null);
          reader.onload = () => {
            const result = String(reader.result || '');
            const commaIdx = result.indexOf(',');
            const base64Data = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
            if (!base64Data) {
              resolve(null);
              return;
            }
            resolve({
              id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
              name: file.name,
              mimeType,
              data: base64Data,
              previewUrl: mimeType.startsWith('image/') ? result : undefined,
              sizeLabel: formatFileSize(file.size),
            });
          };
          reader.readAsDataURL(file);
        })
    );

    const loaded = (await Promise.all(readPromises)).filter(
      (item): item is PendingMediaAttachment => Boolean(item)
    );
    if (loaded.length) {
      setPendingAttachments((prev) => [...prev, ...loaded]);
    }
  };

  const callGeminiWithSdk = async (
    model: string,
    apiKey: string,
    systemInstruction: string,
    contents: Array<{ role: 'user' | 'model'; parts: GeminiContentPart[] }>
  ): Promise<string> => {
    const supportedModel = mapToSupportedApiGeminiModel(model);
    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
    const response = await ai.models.generateContent({
      model: supportedModel,
      contents,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: { type: Type.STRING },
            nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            shouldUpdateApp: { type: Type.BOOLEAN },
            html: { type: Type.STRING },
          },
          required: ['reply', 'nextSteps', 'shouldUpdateApp', 'html'],
        },
      },
    });
    return (response.text ?? '').trim();
  };

  const sendAiMessage = async (
    overridePrompt?: string,
    options?: { fromQuickIdea?: boolean; ideaTitle?: string; ideaId?: string }
  ) => {
    const directUserKey = geminiKey.trim() || resolveFallbackGeminiEnvKey();
    const rawPrompt = (overridePrompt ?? aiPrompt).trim();
    const turnAttachments = overridePrompt ? [] : [...pendingAttachments];
    const notifyQuickOverlay = Boolean(options?.fromQuickIdea && onQuickBuildStateChange);

    if (!directUserKey) {
      if (options?.fromQuickIdea && options?.ideaId) {
        // Automatic safe fallback to Built-in Smart Generator without throwing errors
        const generated = generateSmartOfflineApp({
          ideaId: options.ideaId,
          uiLang,
          brandColor,
          cornerRadius: noCode.cornerRadius,
          fontStyle: noCode.fontStyle,
          themeMode: noCode.themeMode,
        });
        setStreamPreviewHtml(generated.html);
        onApplyCompiledHtml(generated.html, true);
        setAiProgress(100);
        setAiStageText(labels.aiProgReady);
        const assistantMsg: AiChatMessage = {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: generated.reply,
          nextSteps: generated.nextSteps,
          appUpdated: true,
        };
        const finalHistory = [...chatMessages, { id: `u_${Date.now()}`, role: 'user', text: rawPrompt } as AiChatMessage, assistantMsg];
        setChatMessages(finalHistory);
        onToast(labels.aiSuccess);
        onQuickBuildStateChange?.(null);
        return;
      }
      setSettingsOpen(true);
      setAiFeedback({ msg: labels.aiErrNoKey, type: 'err' });
      return;
    }
    if (!rawPrompt && turnAttachments.length === 0) {
      setAiFeedback({ msg: labels.aiErrNoPrompt, type: 'err' });
      return;
    }

    const prompt =
      rawPrompt ||
      (uiLang === 'ar' || uiLang === 'ur'
        ? 'حلل الملفات والصور المرفقة وصمّم تطبيقاً مطابقاً واحترافياً متكامل الوظائف.'
        : 'Analyze the attached files/media and build a matching, production-ready mobile app.');

    const userMsg: AiChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: prompt,
      attachments: turnAttachments.length
        ? turnAttachments.map((a) => ({
            name: a.name,
            mimeType: a.mimeType,
            previewUrl: a.previewUrl,
          }))
        : undefined,
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    if (!overridePrompt) {
      setAiPrompt('');
      setPendingAttachments([]);
    }
    setAiLoading(true);
    setAiProgress(15);
    setAiStageText(labels.aiProgAnalyze);
    setActiveModelNote(selectedModel === FALLBACK_GEMINI_MODEL ? 'fallback' : 'primary');
    setAiFeedback(null);

    if (notifyQuickOverlay) {
      onQuickBuildStateChange?.({
        active: true,
        title: options?.ideaTitle,
        progress: 18,
      });
    }

    // Smooth animated percentage & step progress tracker while generateContent runs
    let progressTick = 0;
    const progressTimer = window.setInterval(() => {
      progressTick += 1;
      if (progressTick === 2) {
        setAiProgress((p) => Math.max(p, 45));
        setAiStageText(labels.aiProgUi);
        if (notifyQuickOverlay) {
          onQuickBuildStateChange?.({
            active: true,
            title: options?.ideaTitle,
            progress: 48,
          });
        }
      } else if (progressTick === 5) {
        setAiProgress((p) => Math.max(p, 80));
        setAiStageText(labels.aiProgLogic);
        if (notifyQuickOverlay) {
          onQuickBuildStateChange?.({
            active: true,
            title: options?.ideaTitle,
            progress: 80,
          });
        }
      } else if (progressTick > 5) {
        setAiProgress((p) => {
          const next = Math.min(94, p + 2);
          if (notifyQuickOverlay) {
            onQuickBuildStateChange?.({
              active: true,
              title: options?.ideaTitle,
              progress: next,
            });
          }
          return next;
        });
      }
    }, 650);

    try {
      const isRtlLang = uiLang === 'ar' || uiLang === 'ur';
      const aestheticDirections = [
        'Aurora Frosted Glass: translucent layered cards with subtle backdrop-filter blur, glowing radial ambient accents, crisp 1px borders, and smooth spring micro-interactions.',
        'Editorial Bento Luxury: asymmetrical bento stats grid, refined high-contrast typography, clean geometric dividers, soft layered shadows, and floating pill navigation.',
        'Deep Obsidian & Emerald Precision: dark-slate velvety surfaces with luminous jewel-tone gradients, hairline borders, tabular numeric readouts, and tactile pill tabs.',
        'Warm Daylight Craft: airy porcelain cards, warm stone surface depth, sculpted rounded corners, soft diffused shadows, and crisp monochrome line-art SVG iconography.',
        'Neo-Modern Gradient Studio: rich multi-stop mesh hero header, elevated floating sheets, fluid state transitions, and crisp bottom-docked navigation.',
        'Ultra-Crisp Monochrome & Accent: high-contrast editorial surfaces with bold numeric hierarchy, micro-cards, and glowing primary accent pills.',
      ];
      const randomSeedNum = Math.floor(100000 + Math.random() * 900000);
      const creativeSeed = aestheticDirections[Math.floor(Math.random() * aestheticDirections.length)];
      const dynamicAccentHints = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#14b8a6', '#f43f5e'];
      const chosenAccentHint = options?.fromQuickIdea
        ? dynamicAccentHints[Math.floor(Math.random() * dynamicAccentHints.length)]
        : (brandColor || '#6366f1');

      const systemInstruction = [
        'You are the Senior Mobile UI/UX Architect & Full-Stack Engineer powering APK Studio Pro v28.',
        `Always reply conversationally in ${LANG_NAME_MAP[uiLang] || 'English'} (respecting ${isRtlLang ? 'RTL' : 'LTR'} layout and localization).`,
        'You operate in TWO strict modes based on user intent:',
        '1) APP BUILDER & EDITOR (when creating a new app OR modifying/fixing the existing app):',
        '   Return `shouldUpdateApp: true` and output a COMPLETE, standalone, production-grade single-file HTML5 mobile web app in `html` (starting with `<!DOCTYPE html>` and ending with `</html>`, zero external CDN links or broken assets).',
        '   STRICT MANDATORY UI/UX & CREATIVITY RULES:',
        '   - STRICTLY ZERO EMOJIS ANYWHERE: It is STRICTLY FORBIDDEN to output ANY Unicode emoji characters anywhere inside the generated app UI, buttons, headers, badges, tabs, cards, alerts, or labels (NO 🏠, 🕌, 🛒, ⭐, 🔥, ❤️, 💰, ✅, 📱, 🚀, etc.). Every single icon MUST be a clean, crisp, custom inline vector `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">` icon sized cleanly (18px-22px) matching the surrounding color palette.',
        `   - CONTINUOUS CREATIVITY & BESPOKE DESIGN (Random Design Seed #${randomSeedNum}): Do NOT repeat a static or cookie-cutter template across generations. For every new app or build request, invent a fresh, domain-authentic visual identity using modern gradients, glassmorphism or soft elevated shadows, cohesive typography, balanced whitespace, and a distinctive layout tailored to the domain. Creative Direction for this build: ${creativeSeed}`,
        '   - Anchored accent color hint: `' + chosenAccentHint + '` (blend harmoniously with modern surface palettes appropriate for the domain).',
        '   - COMPLETE INTERACTIVE MULTI-VIEW APPS: Implement smooth multi-tab / multi-screen views (e.g., Home/Dashboard, Explore/Catalog, Tools/Player, Favorites/Settings tailored to the app), working interactive controls, modals/bottom sheets, search/filters, timers/calculators where relevant, and automatic `localStorage` persistence with zero dead buttons.',
        '   - LANGUAGE & DIRECTION: Set `<html lang="' + uiLang + '" dir="' + (isRtlLang ? 'rtl' : 'ltr') + '">` unless the user explicitly requests another language/direction.',
        '   - Summarize clearly in `reply` what screens, visual identity, and features you designed and built.',
        '2) APP ADVISOR & GUIDE (when asking questions such as GitHub Token setup, GitLab CI, Splash Screen, Keystore signing, or Play Store advice):',
        '   Return `shouldUpdateApp: false` and `html: ""`, and respond with clear, actionable step-by-step guidance inside APK Studio Pro.',
        '   For GitHub Token questions: explain creating a Classic Personal Access Token on github.com/settings/tokens with `repo` and `workflow` scopes checked, pasting it into Section 5 (Cloud Build), and tapping Test GitHub Token.',
        'Always include 2-3 practical `nextSteps` suggestions tailored to improving, testing in Live Preview, or building the APK.',
      ].join('\n');

      const trimmedCurrentHtml = (currentHtml || '').slice(0, 22000);
      const historyContents = nextHistory.slice(-8).map((m, idx, arr) => {
        const isLatestUser = idx === arr.length - 1 && m.role === 'user';
        const attachedNote =
          isLatestUser && turnAttachments.length
            ? `\n[ATTACHED FILES]\n${turnAttachments.map((a) => `- ${a.name} (${a.mimeType})`).join('\n')}`
            : '';
        const textPayload = isLatestUser
          ? `[CURRENT APP HTML IN STUDIO PREVIEW]\n${trimmedCurrentHtml || '(empty)'}${attachedNote}\n\n[USER MESSAGE]\n${m.text}`
          : m.text;

        const parts: GeminiContentPart[] = [{ text: textPayload }];
        if (isLatestUser && turnAttachments.length > 0) {
          for (const att of turnAttachments) {
            parts.push({
              inlineData: {
                mimeType: att.mimeType,
                data: att.data,
              },
            });
          }
        }
        return {
          role: (m.role === 'assistant' ? 'model' : 'user') as 'user' | 'model',
          parts,
        };
      });

      let rawText = '';
      try {
        rawText = await callGeminiWithSdk(
          selectedModel,
          directUserKey,
          systemInstruction,
          historyContents
        );
      } catch (primaryErr) {
        const status =
          (primaryErr as { status?: number; code?: number })?.status ??
          (primaryErr as { code?: number })?.code;
        const msg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr || '');
        const isRateLimit = status === 429 || /\b429\b|RESOURCE_EXHAUSTED|rate[- ]?limit|quota/i.test(msg);
        const isProxyOrModelErr =
          /\b404\b|not found|INVALID_ARGUMENT|unsupported|PROXY_GENERATION_DISABLED|generateContent is not supported/i.test(
            msg
          );

        if (isRateLimit && selectedModel !== FALLBACK_GEMINI_MODEL) {
          setActiveModelNote('fallback');
          setAiProgress((p) => Math.max(p, 25));
          setAiStageText(labels.aiModelFallback);
          rawText = await callGeminiWithSdk(
            FALLBACK_GEMINI_MODEL,
            directUserKey,
            systemInstruction,
            historyContents
          );
        } else if (isProxyOrModelErr && options?.fromQuickIdea && options?.ideaId) {
          // Automatic seamless recovery to local smart offline generator without breaking
          const generated = generateSmartOfflineApp({
            ideaId: options.ideaId,
            uiLang,
            brandColor,
            cornerRadius: noCode.cornerRadius,
            fontStyle: noCode.fontStyle,
            themeMode: noCode.themeMode,
          });
          rawText = JSON.stringify({
            reply: generated.reply,
            nextSteps: generated.nextSteps,
            shouldUpdateApp: true,
            html: generated.html,
          });
        } else if (isProxyOrModelErr) {
          throw new Error(
            uiLang === 'ar'
              ? 'الاتصال المباشر بالذكاء الاصطناعي يتطلب مفتاح Gemini API صالح في الإعدادات، أو يمكنك استخدام القوالب الـ 3 الجاهزة للتوليد الفوري بدون مفتاح.'
              : 'Direct AI generation requires a valid Gemini API key in Settings, or you can use the 3 Ready Templates for instant generation without a key.'
          );
        } else {
          throw primaryErr;
        }
      }

      let parsed: {
        reply?: string;
        nextSteps?: string[];
        shouldUpdateApp?: boolean;
        html?: string;
      } | null = null;

      try {
        const cleanedJson = rawText
          .replace(/^```(?:json|JSON)?\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();
        parsed = JSON.parse(cleanedJson);
      } catch {
        const htmlMatch = rawText.match(/<!doctype html[\s\S]*<\/html>|<html[\s\S]*<\/html>/i);
        if (htmlMatch) {
          parsed = {
            reply: labels.aiSuccess,
            nextSteps: [],
            shouldUpdateApp: true,
            html: htmlMatch[0],
          };
        } else if (rawText) {
          parsed = {
            reply: rawText,
            nextSteps: [],
            shouldUpdateApp: false,
            html: '',
          };
        }
      }

      if (!parsed || (!parsed.reply && !parsed.html)) {
        throw new Error(
          uiLang === 'ar'
            ? 'لم يتم استلام رد صالح من Gemini. حاول مرة أخرى.'
            : 'No valid response received from Gemini. Please try again.'
        );
      }

      let appUpdated = false;
      let generatedCleanHtml = '';
      if (parsed.shouldUpdateApp && parsed.html && /<html|<body|<div/i.test(parsed.html)) {
        generatedCleanHtml = parsed.html
          .replace(/^```(?:html|HTML)?\s*/i, '')
          .replace(/\s*```$/i, '')
          .trim();
        setStreamPreviewHtml(generatedCleanHtml);
        onApplyCompiledHtml(generatedCleanHtml, true);
        appUpdated = true;
        onToast(labels.aiSuccess);
      }

      setAiProgress(100);
      setAiStageText(labels.aiProgReady);

      const assistantMsg: AiChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: parsed.reply || labels.aiSuccess,
        nextSteps: Array.isArray(parsed.nextSteps) ? parsed.nextSteps.filter(Boolean).slice(0, 4) : [],
        appUpdated,
      };
      const finalHistory = [...nextHistory, assistantMsg];
      setChatMessages(finalHistory);

      // Auto-save / update project in Saved Projects & History
      if (appUpdated && generatedCleanHtml) {
        const now = Date.now();
        const storedMsgs = serializeMessagesForStorage(finalHistory);
        if (activeProjectId && savedProjects.some((p) => p.id === activeProjectId)) {
          setSavedProjects((prev) =>
            prev
              .map((p) =>
                p.id === activeProjectId
                  ? { ...p, updatedAt: now, messages: storedMsgs, html: generatedCleanHtml }
                  : p
              )
              .sort((a, b) => b.updatedAt - a.updatedAt)
          );
        } else {
          const newProjId = `proj_${now}`;
          const smartTitle = extractSmartProjectTitle(generatedCleanHtml, prompt, uiLang);
          const newProj: SavedAiProject = {
            id: newProjId,
            title: smartTitle,
            updatedAt: now,
            messages: storedMsgs,
            html: generatedCleanHtml,
          };
          setSavedProjects((prev) => [newProj, ...prev].slice(0, 40));
          setActiveProjectId(newProjId);
        }
      } else if (activeProjectId) {
        const now = Date.now();
        const storedMsgs = serializeMessagesForStorage(finalHistory);
        setSavedProjects((prev) =>
          prev
            .map((p) =>
              p.id === activeProjectId ? { ...p, updatedAt: now, messages: storedMsgs } : p
            )
            .sort((a, b) => b.updatedAt - a.updatedAt)
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini request failed';
      setAiFeedback({ msg, type: 'err' });
      setAiProgress(0);
      if (onReportError) {
        onReportError({
          id: `gem_${Date.now()}`,
          source: 'gemini',
          title: 'Gemini AI Request Failed',
          message: msg,
          tip:
            uiLang === 'ar'
              ? 'تأكد من صحة مفتاح Gemini API ومن اتصالك بالإنترنت. إذا ظهر خطأ 429 انتظر بضع ثوانٍ وحاول مجدداً.'
              : 'Verify your Gemini API key and network connection. If rate-limited (429), retry after a few seconds.',
        });
      }
    } finally {
      window.clearInterval(progressTimer);
      setAiLoading(false);
      if (notifyQuickOverlay) {
        onQuickBuildStateChange?.(null);
      }
    }
  };

  const handleSelectProIdea = async (idea: ProAppIdeaItem) => {
    const isArLocal = uiLang === 'ar' || uiLang === 'ur';
    const ideaTitle = isArLocal ? idea.titleAr : idea.titleEn;
    const ideaPrompt = isArLocal ? idea.promptAr : idea.promptEn;

    setTimeout(() => {
      onSwitchToPreview?.();
    }, 0);

    // Direct check: only call Gemini API if user has explicitly entered a personal API key
    const userEnteredKey = geminiKey.trim();
    if (userEnteredKey) {
      await sendAiMessage(ideaPrompt, { fromQuickIdea: true, ideaTitle, ideaId: idea.id });
      return;
    }

    // Smart Offline Instant Generator (runs immediately with zero API key required)
    const userMsg: AiChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: ideaPrompt,
    };
    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setAiFeedback(null);
    setAiLoading(true);
    setAiProgress(22);
    setAiStageText(labels.aiProgAnalyze);
    setTimeout(() => {
      onQuickBuildStateChange?.({ active: true, title: ideaTitle, progress: 22 });
    }, 0);

    try {
      await new Promise((r) => window.setTimeout(r, 170));
      setAiProgress(64);
      setAiStageText(labels.aiProgUi);
      onQuickBuildStateChange?.({ active: true, title: ideaTitle, progress: 64 });

      await new Promise((r) => window.setTimeout(r, 200));
      const generated = generateSmartOfflineApp({
        ideaId: idea.id,
        uiLang,
        brandColor,
        cornerRadius: noCode.cornerRadius,
        fontStyle: noCode.fontStyle,
        themeMode: noCode.themeMode,
      });

      setStreamPreviewHtml(generated.html);
      onApplyCompiledHtml(generated.html, true);
      setAiProgress(100);
      setAiStageText(labels.aiProgReady);
      onQuickBuildStateChange?.({ active: true, title: ideaTitle, progress: 100 });

      const assistantMsg: AiChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: generated.reply,
        nextSteps: generated.nextSteps,
        appUpdated: true,
      };
      const finalHistory = [...nextHistory, assistantMsg];
      setChatMessages(finalHistory);

      const now = Date.now();
      const storedMsgs = serializeMessagesForStorage(finalHistory);
      const newProjId = `proj_${now}`;
      const newProj: SavedAiProject = {
        id: newProjId,
        title: ideaTitle,
        updatedAt: now,
        messages: storedMsgs,
        html: generated.html,
      };
      setSavedProjects((prev) => [newProj, ...prev].slice(0, 40));
      setActiveProjectId(newProjId);
      onToast(labels.aiSuccess);

      await new Promise((r) => window.setTimeout(r, 220));
    } finally {
      onQuickBuildStateChange?.(null);
      setAiLoading(false);
    }
  };

  useEffect(() => {
    if (pendingQuickIdeaToBuild) {
      const idea = pendingQuickIdeaToBuild;
      const t = setTimeout(() => {
        onClearPendingQuickIdea?.();
        setTimeout(() => {
          void handleSelectProIdea(idea);
        }, 15);
      }, 0);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuickIdeaToBuild]);

  useEffect(() => {
    if (pendingAiFixPrompt && pendingAiFixPrompt.id !== lastFixIdRef.current) {
      lastFixIdRef.current = pendingAiFixPrompt.id;
      const t = setTimeout(() => {
        void sendAiMessage(pendingAiFixPrompt.prompt);
      }, 0);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingAiFixPrompt]);

  const inputCls =
    'w-full min-w-0 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15';

  const isArOrUr = uiLang === 'ar' || uiLang === 'ur';
  const activeAccentHex = brandColor || '#2563EB';
  const isOledAccent = activeAccentHex.trim().toUpperCase() === '#09090B';
  const miniBarStyle: React.CSSProperties = isOledAccent
    ? { backgroundColor: '#18181b', border: '1px solid rgba(255,255,255,0.35)' }
    : { backgroundColor: activeAccentHex };
  const miniOutlineStyle: React.CSSProperties = {
    borderColor: isOledAccent ? '#a1a1aa' : activeAccentHex,
  };
  const currentCorner = noCode.cornerRadius || 'soft';
  const previewCornerCls =
    currentCorner === 'sharp' ? 'rounded-md' : currentCorner === 'pill' ? 'rounded-full' : 'rounded-lg';

  const actionChoices: Array<{
    id: NoCodeButtonActionType;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'url', label: isArOrUr ? 'رابط' : 'Link', Icon: Link2 },
    { id: 'phone', label: isArOrUr ? 'اتصال' : 'Call', Icon: Phone },
    { id: 'whatsapp', label: isArOrUr ? 'واتساب' : 'WhatsApp', Icon: MessageSquare },
    { id: 'map', label: isArOrUr ? 'خريطة' : 'Map', Icon: MapPin },
    { id: 'email', label: isArOrUr ? 'بريد' : 'Email', Icon: Mail },
    { id: 'page', label: isArOrUr ? 'صفحة' : 'Page', Icon: FileText },
    { id: 'share', label: isArOrUr ? 'مشاركة' : 'Share', Icon: Share2 },
    { id: 'copy', label: isArOrUr ? 'نسخ' : 'Copy', Icon: Copy },
  ];

  const renderSmartActionEditor = (params: {
    actionType: NoCodeButtonActionType | undefined;
    labelVal: string;
    valueVal: string;
    extraVal?: string;
    labelPlaceholder: string;
    onChangeLabel: (val: string) => void;
    onChangeActionType: (nextType: NoCodeButtonActionType) => void;
    onChangeValue: (val: string) => void;
    onChangeExtra: (val: string) => void;
  }) => {
    const type: NoCodeButtonActionType = params.actionType || 'url';
    const pageOptions: CustomSelectOption<string>[] = noCode.pages.map((p, i) => ({
      value: String(i),
      label:
        p.title.trim() ||
        (i === 0 ? (isArOrUr ? 'الرئيسية' : 'Home') : `${isArOrUr ? 'صفحة' : 'Page'} ${i + 1}`),
    }));

    const valueMeta: Record<
      NoCodeButtonActionType,
      { inputType: string; dirLtr: boolean; ph: string }
    > = {
      url: {
        inputType: 'url',
        dirLtr: true,
        ph: labels.ncPhPageLinkUrl || 'https://example.com',
      },
      phone: {
        inputType: 'tel',
        dirLtr: true,
        ph: '+1 555 010 0000',
      },
      whatsapp: {
        inputType: 'tel',
        dirLtr: true,
        ph: '15550100000',
      },
      map: {
        inputType: 'text',
        dirLtr: false,
        ph: isArOrUr ? 'إحداثيات (24.71,46.67) أو رابط خرائط جوجل' : 'Coordinates or Google Maps URL',
      },
      email: {
        inputType: 'email',
        dirLtr: true,
        ph: 'info@example.com',
      },
      page: {
        inputType: 'text',
        dirLtr: false,
        ph: '',
      },
      share: {
        inputType: 'text',
        dirLtr: false,
        ph: isArOrUr ? 'رسالة مشاركة اختيارية (تلقائي إذا تُرك فارغاً)' : 'Optional share text (auto if blank)',
      },
      copy: {
        inputType: 'text',
        dirLtr: false,
        ph: isArOrUr ? 'مثال: SAVE20 أو أي نص للنسخ' : 'e.g., SAVE20 or any text to copy',
      },
    };

    const vm = valueMeta[type] || valueMeta.url;

    return (
      <div className="space-y-2">
        <div>
          <div className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 mb-1.5">
            {isArOrUr ? 'وظيفة الزر الذكية:' : 'Smart Button Action:'}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 overscroll-contain">
            {actionChoices.map(({ id, label, Icon }) => {
              const selected = type === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => params.onChangeActionType(id)}
                  className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all duration-200 active:scale-95 cursor-pointer ${
                    selected
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  <Icon className="w-3 h-3 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="relative">
            <input
              type="text"
              value={params.labelVal}
              onFocus={() => {
                if (isSamplePlaceholderVal(params.labelVal)) params.onChangeLabel('');
              }}
              onChange={(e) => params.onChangeLabel(e.target.value)}
              placeholder={params.labelPlaceholder}
              className={`${inputCls} pe-8 text-xs`}
            />
            {params.labelVal && (
              <button
                type="button"
                aria-label="Clear"
                onClick={() => params.onChangeLabel('')}
                className="absolute top-1/2 -translate-y-1/2 end-2 w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {type === 'page' ? (
            <CustomSelect<string>
              value={params.valueVal || '0'}
              ariaLabel={isArOrUr ? 'اختر الصفحة المستهدفة' : 'Select Target Page'}
              onChange={(val) => params.onChangeValue(val)}
              options={pageOptions}
              buttonClassName="!py-2 !px-2.5 !rounded-xl !text-xs"
            />
          ) : (
            <div className="relative">
              <input
                type={vm.inputType}
                dir={vm.dirLtr ? 'ltr' : undefined}
                value={params.valueVal}
                onFocus={() => {
                  if (isSamplePlaceholderVal(params.valueVal)) params.onChangeValue('');
                }}
                onChange={(e) => params.onChangeValue(e.target.value)}
                placeholder={vm.ph}
                className={`${inputCls} ${vm.dirLtr ? 'font-mono pe-8' : 'pe-8'} text-xs`}
              />
              {params.valueVal && (
                <button
                  type="button"
                  aria-label="Clear"
                  onClick={() => params.onChangeValue('')}
                  className={`absolute top-1/2 -translate-y-1/2 ${vm.dirLtr ? 'right-2' : 'end-2'} w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {type === 'whatsapp' && (
          <div className="relative">
            <input
              type="text"
              value={params.extraVal || ''}
              onChange={(e) => params.onChangeExtra(e.target.value)}
              placeholder={isArOrUr ? 'رسالة ترحيب جاهزة في واتساب (اختياري)...' : 'Optional pre-filled WhatsApp greeting...'}
              className={`${inputCls} pe-8 text-xs`}
            />
            {params.extraVal && (
              <button
                type="button"
                aria-label="Clear"
                onClick={() => params.onChangeExtra('')}
                className="absolute top-1/2 -translate-y-1/2 end-2 w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderDesignSheetTrigger = () => {
    if (!onOpenDesignSheet) return null;
    return (
      <button
        type="button"
        onClick={onOpenDesignSheet}
        className="w-full p-3 rounded-xl border border-indigo-500/35 bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-indigo-500/5 hover:border-indigo-500 flex items-center justify-between gap-2.5 text-start transition-all duration-200 active:scale-[0.99] cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            style={{ backgroundColor: activeAccentHex }}
            className="w-7 h-7 rounded-lg text-white flex items-center justify-center shrink-0 shadow-xs border border-white/25"
          >
            <Palette className="w-3.5 h-3.5" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-900 dark:text-slate-100 truncate">
              {isArOrUr ? 'الألوان، المظهر، الحواف والخطوط' : 'Colors, Theme, Corners & Typography'}
            </div>
            <div className="text-[10.5px] text-slate-600 dark:text-slate-400 truncate">
              {isArOrUr ? 'افتح لوحة الاقتراحات والتخصيص السريعة' : 'Open quick design & customization sheet'}
            </div>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[10.5px] font-bold shrink-0">
          {isArOrUr ? 'تخصيص' : 'Customize'}
        </span>
      </button>
    );
  };

  const quickChips = [labels.aiChip1, labels.aiChip2, labels.aiChip3, labels.aiChip4];

  const liveEmbedSrcDoc = useMemo(() => {
    const raw = streamPreviewHtml || currentHtml || '';
    return injectPreviewConsoleHook(raw);
  }, [streamPreviewHtml, currentHtml]);

  const hasConfiguredKey = Boolean(geminiKey.trim());

  return (
    <div className="space-y-4">
      {/* Conversational Streaming Gemini AI Co-Pilot Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 sm:p-4 space-y-3 shadow-sm">
        {/* Compact 2-Line Studio Header */}
        <div className="space-y-2.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-600/25 mt-0.5">
              <Sparkles className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                {labels.aiCompactTitle || labels.aiTitle}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5">
                {labels.aiCompactSubtitle || labels.aiSubtitle}
              </p>
            </div>
          </div>

          {/* Balanced Action Buttons Row (never clips horizontally) */}
          <div className="flex flex-wrap items-center gap-1.5 w-full">
            <button
              type="button"
              onClick={() => setProjectsDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-800 dark:text-slate-100 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer shrink-0 transition-colors"
            >
              <FolderOpen className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>{labels.aiProjectsBtn || 'المشاريع والسجل'}</span>
              {savedProjects.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] font-extrabold tabular-nums">
                  {savedProjects.length}
                </span>
              )}
            </button>
            {chatMessages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-rose-500 hover:text-rose-500 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3 h-3 shrink-0" />
                <span>{labels.aiClearChat}</span>
              </button>
            )}
            {onOpenVideoGuide && (
              <button
                type="button"
                onClick={onOpenVideoGuide}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer shrink-0 shadow-sm"
              >
                <PlayCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{labels.vgWatchShort}</span>
              </button>
            )}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:border-indigo-500 shrink-0"
            >
              <span>{labels.aiGetKey}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
        </div>

        {/* Collapsible Model & API Key Settings Bar (auto-collapsed once key is saved) */}
        <div
          data-tour-id="tour-gemini-key"
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden"
        >
          <button
            type="button"
            onClick={() => setSettingsOpen((o) => !o)}
            className="w-full px-3 py-2 flex items-center justify-between gap-2 text-start hover:bg-indigo-500/5 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <KeyRound className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                {hasConfiguredKey
                  ? labels.aiSettingsActive || 'الإعدادات ومفتاح API مفعّل'
                  : labels.aiSettingsNeeded || 'إعدادات النموذج ومفتاح API'}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="px-1.5 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-[10px] font-bold shrink-0">
                  {getModelDisplayName(selectedModel)}
                </span>
                {isModelFree(selectedModel) ? (
                  <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                    {isArOrUr ? 'مجاني' : 'Free'}
                  </span>
                ) : (
                  <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shrink-0">
                    {isArOrUr ? 'مدفوع' : 'Paid'}
                  </span>
                )}
              </div>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${settingsOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {settingsOpen && (
            <div className="px-3 pb-3 pt-1.5 border-t border-slate-200/70 dark:border-slate-800/80 space-y-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {labels.aiModelLbl}
                </label>
                <button
                  type="button"
                  onClick={() => setModelModalOpen(true)}
                  className="w-full py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500 transition-colors flex items-center justify-between gap-2 text-start cursor-pointer group shadow-2xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                      <Bot className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100 truncate">
                      {getModelDisplayName(selectedModel)}
                    </span>
                    {isModelFree(selectedModel) ? (
                      <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 shrink-0">
                        {isArOrUr ? 'مجاني' : 'Free'}
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 shrink-0">
                        {isArOrUr ? 'مدفوع' : 'Paid'}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 group-hover:underline flex items-center gap-1 shrink-0">
                    <span>{isArOrUr ? 'تغيير' : 'Change'}</span>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    {labels.aiKeyLbl}
                  </label>
                  {hasConfiguredKey && (
                    <button
                      type="button"
                      onClick={() => setSettingsOpen(false)}
                      className="text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      {labels.aiSaveKeyDone || 'حفظ وإخفاء'}
                    </button>
                  )}
                </div>
                <div className="relative" dir="ltr">
                  <input
                    type={showGeminiKey ? 'text' : 'password'}
                    dir="ltr"
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className={`${inputCls} font-mono text-xs pr-16`}
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {geminiKey && (
                      <button
                        type="button"
                        aria-label="Clear API key"
                        onClick={() => setGeminiKey('')}
                        className="w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={showGeminiKey ? 'Hide key' : 'Show key'}
                      onClick={() => setShowGeminiKey((s) => !s)}
                      className="w-6 h-6 rounded-full text-slate-400 hover:text-indigo-500 flex items-center justify-center cursor-pointer"
                    >
                      {showGeminiKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Interactive Chat Thread */}
        <div
          ref={chatScrollRef}
          style={{ overscrollBehavior: 'contain', touchAction: 'pan-y' }}
          className="max-h-[260px] overflow-y-auto overscroll-contain touch-pan-y rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/80 p-3 space-y-2.5"
        >
          {/* Welcome Assistant Bubble */}
          <div className="flex items-start gap-2">
            <span className="w-7 h-7 rounded-lg bg-indigo-600/15 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0 mt-0.5">
              <Bot className="w-3.5 h-3.5" />
            </span>
            <div className="max-w-[88%] rounded-2xl rounded-ss-sm px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-200 leading-relaxed shadow-xs">
              {labels.aiChatWelcome}
            </div>
          </div>

          {chatMessages.map((msg) =>
            msg.role === 'user' ? (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[85%] rounded-2xl rounded-ee-sm px-3.5 py-2.5 bg-indigo-600 text-white text-xs font-medium leading-relaxed whitespace-pre-wrap shadow-sm space-y-2">
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {msg.attachments.map((att, aIdx) => (
                        <div
                          key={aIdx}
                          className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white/15 border border-white/20 text-[10.5px] font-semibold"
                        >
                          {att.previewUrl ? (
                            <img
                              src={att.previewUrl}
                              alt={att.name}
                              className="w-5 h-5 rounded object-cover"
                            />
                          ) : att.mimeType.startsWith('video/') ? (
                            <Film className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span className="max-w-[140px] truncate">{att.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div>{msg.text}</div>
                </div>
              </div>
            ) : (
              <div key={msg.id} className="flex items-start gap-2">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <div className="max-w-[90%] rounded-2xl rounded-ss-sm px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-100 space-y-2 shadow-xs">
                  {msg.appUpdated && (
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[10.5px] font-bold">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{labels.aiAppliedBadge}</span>
                    </div>
                  )}
                  <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  {msg.nextSteps && msg.nextSteps.length > 0 && (
                    <div className="pt-1.5 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
                      <div className="text-[10.5px] font-extrabold text-indigo-600 dark:text-indigo-400">
                        {labels.aiNextSteps}
                      </div>
                      <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-300 list-disc ps-4">
                        {msg.nextSteps.map((step, sIdx) => (
                          <li key={sIdx}>{step}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )
          )}

          {aiLoading && (
            <div className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 font-semibold px-1 py-1">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>{aiStageText || labels.aiGenerating}</span>
            </div>
          )}
        </div>

        {/* AI Streaming Step & Percentage Progress Bar */}
        {(aiLoading || aiProgress > 0) && (
          <div className="rounded-xl border border-indigo-500/25 bg-slate-50/80 dark:bg-slate-950/90 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-indigo-700 dark:text-indigo-300">{aiStageText}</span>
              <span className="font-mono font-extrabold tabular-nums text-indigo-600 dark:text-indigo-400">
                {aiProgress}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${aiProgress}%` }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500 transition-all duration-300"
              />
            </div>
            <div className="grid grid-cols-4 gap-1 text-[10px] font-bold text-center">
              <span className={aiProgress >= 15 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}>
                15% {labels.aiProgAnalyze}
              </span>
              <span className={aiProgress >= 45 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}>
                45% {labels.aiProgUi}
              </span>
              <span className={aiProgress >= 75 ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}>
                75% {labels.aiProgLogic}
              </span>
              <span className={aiProgress >= 100 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}>
                100% {labels.aiProgReady}
              </span>
            </div>
          </div>
        )}

        <div data-tour-id="tour-ai-prompt" className="space-y-2.5">
          {/* Quick Action Chips */}
          <div className="flex flex-wrap gap-1.5">
            {quickChips.map((chip, idx) => (
              <button
                key={idx}
                type="button"
                disabled={aiLoading}
                onClick={() => sendAiMessage(chip)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-indigo-500 text-[11px] font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Modern Google Gemini-Style Auto-Expanding Capsule Composer with Media/File Attachments */}
          <div
            ref={composerWrapRef}
            style={{ scrollMarginBottom: '130px' }}
            className="rounded-3xl border border-slate-300 dark:border-slate-700 bg-slate-50/75 dark:bg-slate-950 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 px-3.5 pt-3 pb-2.5 transition-all shadow-sm"
          >
            {pendingAttachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pb-2.5 mb-2 border-b border-slate-200/80 dark:border-slate-800">
                {pendingAttachments.map((att) => (
                  <div
                    key={att.id}
                    className="relative group flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 pe-7 max-w-[200px] shadow-xs"
                  >
                    {att.previewUrl ? (
                      <img
                        src={att.previewUrl}
                        alt={att.name}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-800"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                        {att.mimeType.startsWith('video/') ? (
                          <Film className="w-4 h-4" />
                        ) : (
                          <FileText className="w-4 h-4" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate">
                        {att.name}
                      </div>
                      <div className="text-[9.5px] text-slate-500 dark:text-slate-400 font-mono">
                        {att.sizeLabel}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPendingAttachments((prev) => prev.filter((x) => x.id !== att.id))}
                      className="absolute top-1 end-1 w-5 h-5 rounded-full bg-slate-200/90 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-rose-500 hover:text-white flex items-center justify-center cursor-pointer transition-colors"
                      aria-label="Remove attachment"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <label className="sr-only">{labels.aiPromptLbl}</label>
            <textarea
              ref={promptTextareaRef}
              rows={1}
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              onFocus={(e) => {
                const target = composerWrapRef.current || e.currentTarget;
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                window.setTimeout(() => {
                  if (document.activeElement === promptTextareaRef.current) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }, 280);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendAiMessage();
                }
              }}
              style={{ scrollMarginBottom: '130px' }}
              placeholder={labels.aiPromptPh}
              className="w-full min-h-[42px] max-h-40 overflow-y-auto overscroll-contain bg-transparent border-0 resize-none text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none leading-relaxed"
            />

            <div className="flex items-center justify-between gap-2 pt-2 mt-1 border-t border-slate-200/60 dark:border-slate-800/70">
              <div className="flex items-center gap-1.5">
                <input
                  ref={attachInputRef}
                  type="file"
                  multiple
                  accept="*/*"
                  onChange={handleAttachFiles}
                  className="opacity-0 w-0 h-0 absolute pointer-events-none"
                />
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={() => attachInputRef.current?.click()}
                  title={labels.aiAttachTitle || 'إرفاق صور أو فيديو أو ملفات'}
                  aria-label={labels.aiAttachTitle || 'إرفاق صور أو فيديو أو ملفات'}
                  className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer transition-colors disabled:opacity-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
                {pendingAttachments.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 px-2">
                    <Paperclip className="w-3 h-3" />
                    <span>{pendingAttachments.length}</span>
                  </span>
                )}
                {isRecordingVoice && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/35 text-rose-600 dark:text-rose-400 text-[11px] font-extrabold animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                    <span>{isArOrUr ? 'جاري الاستماع...' : 'Listening...'}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={toggleVoiceInput}
                  title={
                    isRecordingVoice
                      ? isArOrUr
                        ? 'إيقاف التسجيل الصوتي'
                        : 'Stop voice input'
                      : isArOrUr
                        ? 'اكتب وصف التطبيق بالصوت'
                        : 'Dictate prompt by voice'
                  }
                  aria-label={
                    isRecordingVoice
                      ? isArOrUr
                        ? 'إيقاف التسجيل الصوتي'
                        : 'Stop voice input'
                      : isArOrUr
                        ? 'الكتابة بالصوت'
                        : 'Voice Input'
                  }
                  aria-pressed={isRecordingVoice}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 disabled:opacity-45 ${
                    isRecordingVoice
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/35 ring-4 ring-rose-500/25 animate-pulse'
                      : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400'
                  }`}
                >
                  {isRecordingVoice ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => sendAiMessage()}
                  disabled={aiLoading || (!aiPrompt.trim() && pendingAttachments.length === 0)}
                  title={labels.aiSendBtn}
                  aria-label={labels.aiSendBtn}
                  className="w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-45 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shrink-0 shadow-sm shadow-indigo-600/25"
                >
                  <Send className={`w-4 h-4 ${aiLoading ? 'animate-pulse' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {aiFeedback && (
          <div
            className={`p-3 rounded-xl text-xs font-medium border ${
              aiFeedback.type === 'ok'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
            }`}
          >
            {aiFeedback.msg}
          </div>
        )}

        {/* Embedded Interactive Live Phone Preview Frame with Fullscreen Toggle */}
        <div
          className={
            previewFullscreen
              ? 'fixed inset-0 z-[80] bg-slate-950 text-white flex flex-col'
              : 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 p-3 space-y-2.5'
          }
        >
          <div
            className={
              previewFullscreen
                ? 'shrink-0 h-12 px-3 sm:px-4 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between gap-2'
                : 'flex items-center justify-between gap-2'
            }
          >
            <div
              className={`flex items-center gap-2 text-xs font-extrabold min-w-0 ${
                previewFullscreen ? 'sm:text-sm text-white' : 'text-slate-800 dark:text-slate-100'
              }`}
            >
              <Smartphone className={`w-4 h-4 shrink-0 ${previewFullscreen ? 'text-indigo-400' : 'text-indigo-500'}`} />
              <span className="truncate">{labels.aiLivePreviewLbl}</span>
            </div>
            <button
              type="button"
              onClick={() => setPreviewFullscreen((v) => !v)}
              className={
                previewFullscreen
                  ? 'inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-extrabold bg-rose-600 hover:bg-rose-700 text-white shadow-sm transition-colors cursor-pointer shrink-0'
                  : 'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer shrink-0'
              }
            >
              {previewFullscreen ? (
                <span>{labels.aiExitFullscreen}</span>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>{labels.aiFullscreen}</span>
                </>
              )}
            </button>
          </div>

          {previewFullscreen ? (
            <div className="flex-1 min-h-0 w-full sm:max-w-md sm:mx-auto sm:my-3 sm:rounded-2xl sm:border-[3px] sm:border-slate-700/90 bg-white overflow-hidden relative shadow-2xl">
              <iframe
                title="AI Co-Pilot Live Preview"
                srcDoc={liveEmbedSrcDoc}
                sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups"
                style={{
                  pointerEvents: 'auto',
                  touchAction: 'manipulation',
                  transform: 'scale(1)',
                  transformOrigin: 'top center',
                }}
                className="w-full h-full border-0 block"
              />
            </div>
          ) : (
            <div className="mx-auto w-full max-w-[260px] sm:max-w-[280px] bg-slate-950 rounded-[34px] p-2 border-[3px] border-slate-700/90 shadow-xl flex flex-col relative">
              <div className="w-2 h-2 rounded-full bg-slate-800 border border-slate-700 mx-auto mb-1.5 shrink-0" />
              <div className="w-full aspect-[9/18] rounded-[24px] overflow-hidden bg-white relative">
                <iframe
                  title="AI Co-Pilot Live Preview"
                  srcDoc={liveEmbedSrcDoc}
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
              </div>
              <div className="w-20 h-1 rounded-full bg-slate-600 mx-auto mt-1.5 shrink-0" />
            </div>
          )}
        </div>
      </div>

      {/* 3 Visual No-Code Builders */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-4">
        <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100">{labels.ncSectionTitle}</div>

        <SlidingSegmentedControl<NoCodeType>
          value={noCode.type}
          onChange={(id) => updateField('type', id)}
          ariaLabel={labels.ncSectionTitle}
          className="!p-1.5 !rounded-2xl"
          buttonClassName="!py-2.5 !px-2.5 sm:!px-3"
          options={[
            { value: 'pages', label: labels.ncTypePages, icon: <Layers className="w-4 h-4 shrink-0" /> },
            { value: 'website', label: labels.ncTypeWebsite, icon: <Globe className="w-4 h-4 shrink-0" /> },
            { value: 'card', label: labels.ncTypeCard, icon: <CreditCard className="w-4 h-4 shrink-0" /> },
          ]}
        />

        {/* Mode 1: Offline Multi-Page Builder (Organized Collapsible Studio) */}
        {noCode.type === 'pages' && (
          <div className="space-y-2.5">
            {/* Collapsible: Navigation Bar & Button Style */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <button
                type="button"
                onClick={() => setPagesDesignOpen((v) => !v)}
                aria-expanded={pagesDesignOpen}
                className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  <Palette className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>{labels.ncSecPagesDesignTitle || 'تصميم شريط التنقل ونمط الأزرار'}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                    pagesDesignOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {pagesDesignOpen && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3.5">
                  {renderDesignSheetTrigger()}

                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
                      {labels.ncNavStyle}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          {
                            id: 'bar' as NoCodeNavStyle,
                            label: labels.ncNavBar,
                            preview: (
                              <div className="w-full h-12 rounded-lg bg-slate-900/95 flex flex-col justify-end overflow-hidden border border-slate-700/60">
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
                              <div className="w-full h-12 rounded-lg bg-slate-900/95 p-1.5 flex flex-col justify-end overflow-hidden border border-slate-700/60">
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
                              <div className="w-full h-12 rounded-lg bg-slate-900/95 flex flex-col justify-start overflow-hidden border border-slate-700/60">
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
                            onClick={() => updateField('navStyle', opt.id)}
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
                    {noCode.navStyle !== 'tabs' && (
                      <label className="mt-2.5 flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 cursor-pointer">
                        <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                          {uiLang === 'ar' || uiLang === 'ur'
                            ? 'إظهار شريط التنقل السفلي في التطبيق'
                            : 'Show bottom navigation bar'}
                        </span>
                        <input
                          type="checkbox"
                          checked={noCode.showBottomNav !== false}
                          onChange={(e) => updateField('showBottomNav', e.target.checked)}
                          className="w-4 h-4 accent-indigo-600 cursor-pointer"
                        />
                      </label>
                    )}
                  </div>

                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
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
                            onClick={() => updateField('pagesButtonStyle', preset.id)}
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
            </div>

            {/* Collapsible Accordion per Page */}
            {noCode.pages.map((pg, idx) => {
              const isExpanded = Boolean(expandedPageIds[pg.id]);
              const defaultSubtitle =
                idx === 0
                  ? (uiLang === 'ar' || uiLang === 'ur' ? 'الرئيسية' : 'Home')
                  : idx === 1
                    ? (uiLang === 'ar' || uiLang === 'ur' ? 'صفحة 2' : 'Page 2')
                    : '';
              const titlePlaceholder =
                idx === 0
                  ? labels.ncPhPageTitle1 || 'مثال: الرئيسية'
                  : idx === 1
                    ? labels.ncPhPageTitle2 || 'مثال: صفحة 2'
                    : labels.ncPhPageTitleN || 'عنوان الصفحة...';
              const headerLabel = `${labels.ncPageLabel || 'صفحة'} #${idx + 1}${
                pg.title.trim()
                  ? ` (${pg.title.trim()})`
                  : defaultSubtitle
                    ? ` (${defaultSubtitle})`
                    : ''
              }`;

              return (
                <div
                  key={pg.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                >
                  <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setExpandedPageIds((prev) => ({ ...prev, [pg.id]: !prev[pg.id] }))}
                      aria-expanded={isExpanded}
                      className="flex-1 flex items-center justify-between gap-2 text-start cursor-pointer min-w-0 py-0.5"
                    >
                      <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 truncate">
                        {headerLabel}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {noCode.pages.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePage(idx)}
                        aria-label={labels.ncRemovePage}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px] font-semibold cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {isExpanded && (
                    <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          {labels.ncPageTitle}
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            value={pg.title}
                            onFocus={() => {
                              if (isSamplePlaceholderVal(pg.title)) handleUpdatePage(idx, { title: '' });
                            }}
                            onChange={(e) => handleUpdatePage(idx, { title: e.target.value })}
                            placeholder={titlePlaceholder}
                            className={`${inputCls} pe-8`}
                          />
                          {pg.title && (
                            <button
                              type="button"
                              aria-label="Clear"
                              onClick={() => handleUpdatePage(idx, { title: '' })}
                              className="absolute top-1/2 -translate-y-1/2 end-2 w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                          {labels.ncPageBody}
                        </label>
                        <textarea
                          rows={3}
                          value={pg.body}
                          onChange={(e) => handleUpdatePage(idx, { body: e.target.value })}
                          placeholder={
                            labels.ncPhPageBody || 'اكتب محتوى وتفاصيل الصفحة هنا (تعمل 100% أوفلاين)...'
                          }
                          className={inputCls}
                        />
                      </div>

                      <div className="relative flex items-center gap-2 flex-wrap">
                        <input
                          ref={(el) => {
                            pageFileRefs.current[pg.id] = el;
                          }}
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePageImageUpload(idx, e)}
                          className="opacity-0 w-0 h-0 absolute pointer-events-none"
                        />
                        <button
                          type="button"
                          onClick={() => pageFileRefs.current[pg.id]?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer"
                        >
                          <ImagePlus className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{labels.ncPageImg}</span>
                        </button>
                        {pg.imageDataUrl && (
                          <button
                            type="button"
                            onClick={() => handleUpdatePage(idx, { imageDataUrl: null })}
                            aria-label="Remove image"
                            className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {renderSmartActionEditor({
                        actionType: pg.actionType,
                        labelVal: pg.linkLabel,
                        valueVal: pg.linkUrl,
                        extraVal: pg.actionExtra,
                        labelPlaceholder: labels.ncPhPageLinkLbl || labels.ncPageLinkLbl,
                        onChangeLabel: (val) => handleUpdatePage(idx, { linkLabel: val }),
                        onChangeActionType: (nextType) =>
                          handleUpdatePage(idx, {
                            actionType: nextType,
                            linkUrl: nextType === 'page' ? '0' : '',
                            actionExtra: '',
                          }),
                        onChangeValue: (val) => handleUpdatePage(idx, { linkUrl: val }),
                        onChangeExtra: (val) => handleUpdatePage(idx, { actionExtra: val }),
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            <button
              type="button"
              onClick={handleAddPage}
              className="w-full py-2.5 px-4 rounded-xl border border-dashed border-indigo-500/50 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{labels.ncAddPage}</span>
            </button>
          </div>
        )}

        {/* Mode 2: 1-Click Website / Store to App (Organized Collapsible Studio) */}
        {noCode.type === 'website' && (
          <div className="space-y-2.5">
            {/* Collapsible 1: URL & Integration Settings */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <button
                type="button"
                onClick={() => setWebBasicOpen((v) => !v)}
                aria-expanded={webBasicOpen}
                className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  <Globe className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>{labels.ncSecWebBasicTitle || 'إعدادات الرابط والتكامل'}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                    webBasicOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {webBasicOpen && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">{labels.ncWebUrl}</label>
                    <div className="relative" dir="ltr">
                      <input
                        type="url"
                        dir="ltr"
                        value={noCode.websiteUrl}
                        onFocus={() => {
                          if (isSamplePlaceholderVal(noCode.websiteUrl)) updateField('websiteUrl', '');
                        }}
                        onChange={(e) => updateField('websiteUrl', e.target.value)}
                        placeholder="https://example.com"
                        className={`${inputCls} font-mono pr-8`}
                      />
                      {noCode.websiteUrl && (
                        <button
                          type="button"
                          aria-label="Clear URL"
                          onClick={() => updateField('websiteUrl', '')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      {labels.ncWebWhatsapp}
                    </label>
                    <div className="relative" dir="ltr">
                      <input
                        type="text"
                        dir="ltr"
                        value={noCode.websiteWhatsapp}
                        onFocus={() => {
                          if (isSamplePlaceholderVal(noCode.websiteWhatsapp)) updateField('websiteWhatsapp', '');
                        }}
                        onChange={(e) => updateField('websiteWhatsapp', e.target.value)}
                        placeholder={labels.ncPhWhatsapp || '15550100000'}
                        className={`${inputCls} font-mono pr-8`}
                      />
                      {noCode.websiteWhatsapp && (
                        <button
                          type="button"
                          aria-label="Clear WhatsApp"
                          onClick={() => updateField('websiteWhatsapp', '')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible 2: Bottom Nav Bar Shape & Toggleable Buttons */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <button
                type="button"
                onClick={() => setWebNavOpen((v) => !v)}
                aria-expanded={webNavOpen}
                className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  <Compass className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>{labels.ncSecWebNavTitle || 'أزرار وشكل شريط التنقل السفلي'}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                    webNavOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {webNavOpen && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  {renderDesignSheetTrigger()}

                  {/* Visual Bottom Nav Shape Selector */}
                  <div>
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2">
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
                            onClick={() => updateField('websiteNavStyle', shape.id)}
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

                  {/* Built-in Toggleable Nav Buttons */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {labels.ncWebBtns}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(
                        [
                          { key: 'websiteNavHome' as const, label: labels.ncBtnHome, Icon: Home },
                          { key: 'websiteNavRefresh' as const, label: labels.ncBtnRefresh, Icon: RefreshCw },
                          { key: 'websiteNavShare' as const, label: labels.ncBtnShare, Icon: Share2 },
                          { key: 'websiteNavWhatsapp' as const, label: labels.ncBtnWa, Icon: MessageSquare },
                        ] as const
                      ).map(({ key, label, Icon }) => {
                        const isOn = Boolean(noCode[key]);
                        return (
                          <div
                            key={key}
                            className={`px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 transition-opacity ${
                              isOn
                                ? 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60'
                                : 'border-slate-200/70 dark:border-slate-800/60 bg-slate-100/50 dark:bg-slate-950/30 opacity-65'
                            }`}
                          >
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200">
                              <Icon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                              <span>{label}</span>
                            </div>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isOn}
                              onClick={() => updateField(key, !isOn)}
                              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                                isOn ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                              }`}
                            >
                              <span
                                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                  isOn ? 'ltr:translate-x-4.5 rtl:-translate-x-4.5' : 'ltr:translate-x-1 rtl:-translate-x-1'
                                }`}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom Nav Links for Bottom Bar */}
                  {(noCode.websiteCustomButtons || []).map((wb) => {
                    const iconChoices: Array<{ id: NoCodeCustomIcon; Icon: React.ComponentType<{ className?: string }> }> = [
                      { id: 'link', Icon: Link2 },
                      { id: 'globe', Icon: Globe },
                      { id: 'bag', Icon: ShoppingBag },
                      { id: 'calendar', Icon: Calendar },
                      { id: 'phone', Icon: Phone },
                      { id: 'message', Icon: MessageSquare },
                      { id: 'map', Icon: MapPin },
                      { id: 'mail', Icon: Mail },
                      { id: 'star', Icon: Star },
                      { id: 'share', Icon: Share2 },
                    ];
                    return (
                      <div
                        key={wb.id}
                        className={`p-2.5 rounded-xl border space-y-2 ${
                          wb.enabled
                            ? 'border-indigo-500/35 bg-indigo-500/5'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-950/30 opacity-65'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 truncate">
                            {wb.label.trim() || labels.ncCustomBtnLabelPh || 'Custom Link'}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={wb.enabled}
                              onClick={() => handleUpdateWebCustomButton(wb.id, { enabled: !wb.enabled })}
                              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                                wb.enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                              }`}
                            >
                              <span
                                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                  wb.enabled ? 'ltr:translate-x-4.5 rtl:-translate-x-4.5' : 'ltr:translate-x-1 rtl:-translate-x-1'
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveWebCustomButton(wb.id)}
                              className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                              aria-label="Delete nav link"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {renderSmartActionEditor({
                          actionType: wb.actionType,
                          labelVal: wb.label,
                          valueVal: wb.url,
                          extraVal: wb.actionExtra,
                          labelPlaceholder: labels.ncCustomBtnLabelPh || 'تسمية الزر (مثال: المتجر)',
                          onChangeLabel: (val) => handleUpdateWebCustomButton(wb.id, { label: val }),
                          onChangeActionType: (nextType) =>
                            handleUpdateWebCustomButton(wb.id, {
                              actionType: nextType,
                              url: nextType === 'page' ? '0' : '',
                              actionExtra: '',
                            }),
                          onChangeValue: (val) => handleUpdateWebCustomButton(wb.id, { url: val }),
                          onChangeExtra: (val) => handleUpdateWebCustomButton(wb.id, { actionExtra: val }),
                        })}

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-semibold text-slate-500 me-1">
                            {labels.ncCustomBtnIconLbl || 'أيقونة الزر:'}
                          </span>
                          {iconChoices.map(({ id: icId, Icon: IcComp }) => {
                            const selected = wb.icon === icId;
                            return (
                              <button
                                key={icId}
                                type="button"
                                onClick={() => handleUpdateWebCustomButton(wb.id, { icon: icId })}
                                className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                                  selected
                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                                }`}
                              >
                                <IcComp className="w-3.5 h-3.5" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleAddWebCustomButton}
                    className="w-full py-2.5 px-3 rounded-xl border border-dashed border-indigo-500/50 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{labels.ncAddWebCustomBtn || '+ إضافة رابط مخصص لشريط التنقل'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Mode 3: Offline Digital Business / Services Card (Organized Collapsible Studio) */}
        {noCode.type === 'card' && (
          <div className="space-y-2.5">
            {/* Collapsible 1: Basic Info & Logo */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <button
                type="button"
                onClick={() => setCardBasicOpen((v) => !v)}
                aria-expanded={cardBasicOpen}
                className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  <Pencil className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>{labels.ncSecBasicTitle || 'المعلومات الأساسية والشعار'}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                    cardBasicOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {cardBasicOpen && (
                <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">{labels.ncCardName}</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={noCode.cardName}
                          onFocus={() => {
                            if (isSamplePlaceholderVal(noCode.cardName)) updateField('cardName', '');
                          }}
                          onChange={(e) => updateField('cardName', e.target.value)}
                          placeholder={labels.ncPhName || 'مثال: استوديو الإبداع الرقمي'}
                          className={`${inputCls} pe-8`}
                        />
                        {noCode.cardName && (
                          <button
                            type="button"
                            aria-label="Clear"
                            onClick={() => updateField('cardName', '')}
                            className="absolute top-1/2 -translate-y-1/2 end-2 w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">{labels.ncCardRole}</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={noCode.cardRole}
                          onChange={(e) => updateField('cardRole', e.target.value)}
                          placeholder={labels.ncPhRole || 'مثال: تصميم وتطوير حلول الأعمال الذكية'}
                          className={`${inputCls} pe-8`}
                        />
                        {noCode.cardRole && (
                          <button
                            type="button"
                            aria-label="Clear"
                            onClick={() => updateField('cardRole', '')}
                            className="absolute top-1/2 -translate-y-1/2 end-2 w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">{labels.ncCardBio}</label>
                    <textarea
                      rows={3}
                      value={noCode.cardBio}
                      onChange={(e) => updateField('cardBio', e.target.value)}
                      placeholder={
                        labels.ncPhBio || 'مثال: نقدم حلولاً متكاملة لبناء المتاجر والمواقع وتطبيقات الأندرويد...'
                      }
                      className={inputCls}
                    />
                  </div>

                  <div className="relative flex items-center gap-2 flex-wrap">
                    <input
                      ref={cardLogoRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCardLogoUpload}
                      className="opacity-0 w-0 h-0 absolute pointer-events-none"
                    />
                    <button
                      type="button"
                      onClick={() => cardLogoRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold hover:border-indigo-500 cursor-pointer"
                    >
                      <ImagePlus className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{labels.ncCardLogo}</span>
                    </button>
                    {noCode.cardLogoDataUrl && (
                      <button
                        type="button"
                        onClick={() => updateField('cardLogoDataUrl', null)}
                        aria-label="Remove logo"
                        className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Collapsible 2: Button Style & Layout (6 Visual Presets) */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <button
                type="button"
                onClick={() => setCardStyleOpen((v) => !v)}
                aria-expanded={cardStyleOpen}
                className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  <Palette className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>{labels.ncSecStyleTitle || 'نمط وشكل الأزرار (6 اقتراحات جاهزة)'}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                    cardStyleOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {cardStyleOpen && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3.5">
                  {renderDesignSheetTrigger()}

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
                      ]
                    ).map((preset) => {
                      const active = (noCode.cardButtonStyle || 'pill') === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => updateField('cardButtonStyle', preset.id)}
                          className={`p-2.5 rounded-xl border text-start flex flex-col gap-2 transition-all duration-200 active:scale-95 cursor-pointer ${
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
                              className={`text-[11px] font-bold leading-tight ${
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

            {/* Collapsible 3: Contact Buttons & Custom Links */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <button
                type="button"
                onClick={() => setCardContactsOpen((v) => !v)}
                aria-expanded={cardContactsOpen}
                className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-start hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100">
                  <Phone className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>{labels.ncSecContactsTitle || 'أزرار التواصل والروابط (إضافة وتخصيص)'}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                    cardContactsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {cardContactsOpen && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  {/* Built-in Toggleable Contact Rows */}
                  {(
                    [
                      {
                        toggleKey: 'cardShowPhone' as const,
                        valueKey: 'cardPhone' as const,
                        label: labels.ncCardPhone,
                        placeholder: labels.ncPhPhone || '+1 555 010 0000',
                        type: 'tel',
                        ltr: true,
                        Icon: Phone,
                      },
                      {
                        toggleKey: 'cardShowWhatsapp' as const,
                        valueKey: 'cardWhatsapp' as const,
                        label: labels.ncCardWhatsapp,
                        placeholder: labels.ncPhWhatsapp || '15550100000',
                        type: 'text',
                        ltr: true,
                        Icon: MessageSquare,
                      },
                      {
                        toggleKey: 'cardShowLocation' as const,
                        valueKey: 'cardLocation' as const,
                        label: labels.ncCardLocation,
                        placeholder: labels.ncPhLocation || 'مثال: الرياض، المملكة العربية السعودية',
                        type: 'text',
                        ltr: false,
                        Icon: MapPin,
                      },
                      {
                        toggleKey: 'cardShowSocial' as const,
                        valueKey: 'cardSocialUrl' as const,
                        label: labels.ncCardSocial,
                        placeholder: labels.ncPhSocial || 'https://example.com',
                        type: 'url',
                        ltr: true,
                        Icon: Globe,
                      },
                    ] as const
                  ).map(({ toggleKey, valueKey, label, placeholder, type, ltr, Icon }) => {
                    const isOn = noCode[toggleKey] !== false;
                    return (
                      <div
                        key={valueKey}
                        className={`p-2.5 rounded-xl border transition-opacity ${
                          isOn
                            ? 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60'
                            : 'border-slate-200/70 dark:border-slate-800/60 bg-slate-100/50 dark:bg-slate-950/30 opacity-65'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                            <Icon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                            <span>{label}</span>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={isOn}
                            onClick={() => updateField(toggleKey, !isOn)}
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                              isOn ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                isOn ? 'ltr:translate-x-4.5 rtl:-translate-x-4.5' : 'ltr:translate-x-1 rtl:-translate-x-1'
                              }`}
                            />
                          </button>
                        </div>
                        <div className="relative" dir={ltr ? 'ltr' : undefined}>
                          <input
                            type={type}
                            dir={ltr ? 'ltr' : undefined}
                            disabled={!isOn}
                            value={noCode[valueKey]}
                            onFocus={() => {
                              if (isSamplePlaceholderVal(noCode[valueKey])) updateField(valueKey, '');
                            }}
                            onChange={(e) => updateField(valueKey, e.target.value)}
                            placeholder={placeholder}
                            className={`${inputCls} ${ltr ? 'font-mono pr-8' : 'pe-8'} text-xs disabled:cursor-not-allowed`}
                          />
                          {isOn && noCode[valueKey] && (
                            <button
                              type="button"
                              aria-label="Clear"
                              onClick={() => updateField(valueKey, '')}
                              className={`absolute top-1/2 -translate-y-1/2 ${ltr ? 'right-2' : 'end-2'} w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 flex items-center justify-center cursor-pointer`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {/* Share Button Visibility Toggle */}
                  <div className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                      <Share2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                      <span>{labels.ncToggleShare || 'زر مشاركة البطاقة'}</span>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={noCode.cardShowShare !== false}
                      onClick={() => updateField('cardShowShare', noCode.cardShowShare === false)}
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                        noCode.cardShowShare !== false ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          noCode.cardShowShare !== false
                            ? 'ltr:translate-x-4.5 rtl:-translate-x-4.5'
                            : 'ltr:translate-x-1 rtl:-translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Custom Buttons List */}
                  {(noCode.cardCustomButtons || []).map((cb) => {
                    const iconChoices: Array<{ id: NoCodeCustomIcon; Icon: React.ComponentType<{ className?: string }> }> = [
                      { id: 'link', Icon: Link2 },
                      { id: 'globe', Icon: Globe },
                      { id: 'bag', Icon: ShoppingBag },
                      { id: 'calendar', Icon: Calendar },
                      { id: 'phone', Icon: Phone },
                      { id: 'message', Icon: MessageSquare },
                      { id: 'map', Icon: MapPin },
                      { id: 'mail', Icon: Mail },
                      { id: 'star', Icon: Star },
                      { id: 'share', Icon: Share2 },
                    ];
                    return (
                      <div
                        key={cb.id}
                        className={`p-2.5 rounded-xl border space-y-2 ${
                          cb.enabled
                            ? 'border-indigo-500/35 bg-indigo-500/5'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-950/30 opacity-65'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 truncate">
                            {cb.label.trim() || labels.ncCustomBtnLabelPh || 'Custom Button'}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              role="switch"
                              aria-checked={cb.enabled}
                              onClick={() => handleUpdateCustomButton(cb.id, { enabled: !cb.enabled })}
                              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                                cb.enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                              }`}
                            >
                              <span
                                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                                  cb.enabled ? 'ltr:translate-x-4.5 rtl:-translate-x-4.5' : 'ltr:translate-x-1 rtl:-translate-x-1'
                                }`}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomButton(cb.id)}
                              className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                              aria-label="Delete button"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {renderSmartActionEditor({
                          actionType: cb.actionType,
                          labelVal: cb.label,
                          valueVal: cb.url,
                          extraVal: cb.actionExtra,
                          labelPlaceholder: labels.ncCustomBtnLabelPh || 'تسمية الزر (مثال: احجز موعدك)',
                          onChangeLabel: (val) => handleUpdateCustomButton(cb.id, { label: val }),
                          onChangeActionType: (nextType) =>
                            handleUpdateCustomButton(cb.id, {
                              actionType: nextType,
                              url: nextType === 'page' ? '0' : '',
                              actionExtra: '',
                            }),
                          onChangeValue: (val) => handleUpdateCustomButton(cb.id, { url: val }),
                          onChangeExtra: (val) => handleUpdateCustomButton(cb.id, { actionExtra: val }),
                        })}

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[10px] font-semibold text-slate-500 me-1">
                            {labels.ncCustomBtnIconLbl || 'أيقونة الزر:'}
                          </span>
                          {iconChoices.map(({ id: icId, Icon: IcComp }) => {
                            const selected = cb.icon === icId;
                            return (
                              <button
                                key={icId}
                                type="button"
                                onClick={() => handleUpdateCustomButton(cb.id, { icon: icId })}
                                className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                                  selected
                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                                }`}
                              >
                                <IcComp className="w-3.5 h-3.5" />
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleAddCustomButton}
                    className="w-full py-2.5 px-3 rounded-xl border border-dashed border-indigo-500/50 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{labels.ncAddCustomBtn || '+ إضافة زر مخصص جديد'}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Saved Projects & Chat History Drawer / Modal */}
      {projectsDrawerOpen && (
        <div
          className="fixed inset-0 z-[85] bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => {
            setProjectsDrawerOpen(false);
            setEditingProjectId(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={labels.aiProjectsTitle || 'المشاريع وسجل المحادثات'}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg max-h-[85vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-slate-950/60">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <FolderOpen className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                    {labels.aiProjectsTitle || 'المشاريع وسجل المحادثات'}
                  </h4>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleNewProject}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer shadow-xs"
                >
                  <FolderPlus className="w-3.5 h-3.5 shrink-0" />
                  <span>{labels.aiNewProject || '+ مشروع جديد'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProjectsDrawerOpen(false);
                    setEditingProjectId(null);
                  }}
                  aria-label="Close"
                  className="w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:text-rose-500 hover:border-rose-500 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Projects List */}
            <div
              style={{ overscrollBehavior: 'contain', touchAction: 'pan-y' }}
              className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-3.5 space-y-2.5"
            >
              {savedProjects.length === 0 ? (
                <div className="py-10 px-4 text-center space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                    <FolderOpen className="w-6 h-6" />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed max-w-xs mx-auto">
                    {labels.aiProjectsEmpty ||
                      'لا توجد مشاريع محفوظة بعد. سيُحفظ أي تطبيق تبنيه هنا تلقائياً لمتابعة تطويره لاحقاً.'}
                  </p>
                </div>
              ) : (
                [...savedProjects]
                  .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
                  .map((proj) => {
                    const isActive = proj.id === activeProjectId;
                    const isEditing = editingProjectId === proj.id;
                    const formattedDate = (() => {
                      try {
                        return new Date(proj.updatedAt).toLocaleString(
                          uiLang === 'ar' ? 'ar-SA' : uiLang,
                          {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          }
                        );
                      } catch {
                        return '';
                      }
                    })();

                    return (
                      <div
                        key={proj.id}
                        className={`rounded-2xl border p-3 transition-all ${
                          isActive
                            ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30 ring-1 ring-indigo-500/30'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 hover:border-indigo-400'
                        }`}
                      >
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              autoFocus
                              value={editingProjectTitle}
                              onChange={(e) => setEditingProjectTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveProjectRename(proj.id);
                                if (e.key === 'Escape') setEditingProjectId(null);
                              }}
                              className={`${inputCls} text-xs py-1.5 flex-1`}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveProjectRename(proj.id)}
                              title={labels.aiProjectSaveName || 'حفظ'}
                              className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center cursor-pointer shrink-0"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingProjectId(null)}
                              className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center cursor-pointer shrink-0"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-start justify-between gap-2.5">
                            <button
                              type="button"
                              onClick={() => handleRestoreProject(proj)}
                              className="flex-1 min-w-0 text-start cursor-pointer group"
                            >
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-snug">
                                  {proj.title}
                                </span>
                                {isActive && (
                                  <span className="w-4 h-4 rounded-full bg-indigo-600 text-white inline-flex items-center justify-center">
                                    <Check className="w-2.5 h-2.5" />
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-3 mt-1.5 text-[10.5px] text-slate-500 dark:text-slate-400">
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 shrink-0" />
                                  <span>{formattedDate}</span>
                                </span>
                                <span className="inline-flex items-center gap-1">
                                  <MessageSquare className="w-3 h-3 shrink-0" />
                                  <span>
                                    {proj.messages?.length || 0} {labels.aiProjectMsgsLbl || 'رسالة'}
                                  </span>
                                </span>
                              </div>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProjectId(proj.id);
                                  setEditingProjectTitle(proj.title);
                                }}
                                title={labels.aiProjectRename || 'إعادة تسمية'}
                                aria-label={labels.aiProjectRename || 'إعادة تسمية'}
                                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:text-indigo-600 hover:border-indigo-500 flex items-center justify-center cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProject(proj.id)}
                                title={labels.aiProjectDelete || 'حذف'}
                                aria-label={labels.aiProjectDelete || 'حذف'}
                                className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:text-rose-600 hover:border-rose-500 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </div>
      )}

      {/* AI Model Selection Modal with Free / Paid badges */}
      <AiModelSelectModal
        open={modelModalOpen}
        onClose={() => setModelModalOpen(false)}
        selectedModel={selectedModel}
        onSelectModel={(m) => setSelectedModel(m)}
        uiLang={uiLang}
      />
    </div>
  );
};
