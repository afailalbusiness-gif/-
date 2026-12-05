import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import {
  BatteryCharging,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCopy,
  FolderGit2,
  KeyRound,
  Lock,
  Menu,
  MoreVertical,
  Pause,
  Play,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
  Wifi,
  X,
} from 'lucide-react';
import { UiLang } from '../types';
import { CustomSelect } from './CustomSelect';

export type VideoGuideTopic = 'gemini' | 'github';

interface InteractiveVideoGuideModalProps {
  open: boolean;
  initialTopic: VideoGuideTopic;
  uiLang: UiLang;
  onClose: () => void;
  labels: {
    title: string;
    compactTitle?: string;
    subtitle: string;
    lessonSelectToggle?: string;
    tab1: string;
    tab2: string;
    play: string;
    pause: string;
    replay: string;
    voiceOn: string;
    voiceOff: string;
    voiceSelectLbl: string;
    voiceAutoMale: string;
    stepLbl: string;
    v1Steps: string[];
    v2Steps: string[];
  };
}

const VOICE_LANG_MAP: Record<UiLang, string> = {
  ar: 'ar-SA',
  en: 'en-US',
  fr: 'fr-FR',
  es: 'es-ES',
  tr: 'tr-TR',
  id: 'id-ID',
  ur: 'ur-PK',
};

const DURATION_BY_TOPIC: Record<VideoGuideTopic, number> = {
  gemini: 36,
  github: 48,
};

export function selectBestVoice(
  voices: SpeechSynthesisVoice[],
  uiLang: UiLang
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  // 1. Search for best Arabic voice if uiLang === 'ar'
  if (uiLang === 'ar') {
    const arVoices = voices.filter(
      (v) => v.lang && v.lang.toLowerCase().replace('_', '-').includes('ar')
    );
    if (arVoices.length > 0) {
      const natural = arVoices.find((v) => {
        const n = `${v.name} ${v.voiceURI}`.toLowerCase();
        return n.includes('natural') || n.includes('google') || n.includes('neural') || n.includes('enhanced');
      });
      return natural || arVoices[0];
    }
  }

  // 2. Exact match for target language code
  const targetLocale = (VOICE_LANG_MAP[uiLang] || 'en-US').toLowerCase();
  const langPrefix = targetLocale.split('-')[0];
  const langVoices = voices.filter(
    (v) => v.lang && v.lang.toLowerCase().startsWith(langPrefix)
  );
  if (langVoices.length > 0) {
    const natural = langVoices.find((v) => {
      const n = `${v.name} ${v.voiceURI}`.toLowerCase();
      return n.includes('natural') || n.includes('google') || n.includes('neural');
    });
    return natural || langVoices[0];
  }

  // 3. Fallback
  return voices.find((v) => v.default) || voices[0] || null;
}

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export const InteractiveVideoGuideModal: React.FC<InteractiveVideoGuideModalProps> = ({
  open,
  initialTopic,
  uiLang,
  onClose,
  labels,
}) => {
  const [topic, setTopic] = useState<VideoGuideTopic>(initialTopic);
  const [lessonsOpen, setLessonsOpen] = useState(false);
  const [playing, setPlaying] = useState<boolean>(false);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceUri, setSelectedVoiceUri] = useState<string>('auto');
  const lastSpokenKeyRef = useRef<string>('');
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  const duration = DURATION_BY_TOPIC[topic];
  const steps = useMemo(
    () => (topic === 'gemini' ? labels.v1Steps.slice(0, 4) : labels.v2Steps),
    [topic, labels.v1Steps, labels.v2Steps]
  );
  const stepDuration = duration / Math.max(1, steps.length);
  const activeStepIdx = Math.min(
    steps.length - 1,
    Math.max(0, Math.floor(currentTime / stepDuration))
  );
  const stepProgress = Math.min(
    1,
    Math.max(0, (currentTime - activeStepIdx * stepDuration) / stepDuration)
  );
  const isPageLoading = stepProgress < 0.16;
  const isTapFlash = stepProgress > 0.32 && stepProgress < 0.82;

  // Load SpeechSynthesis voices asynchronously when available
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      try {
        const list = window.speechSynthesis.getVoices();
        if (list && list.length > 0) {
          setVoices(list);
        }
      } catch {
        // ignore unsupported browser TTS
      }
    };
    syncVoices();
    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', syncVoices);
      return () => synth.removeEventListener('voiceschanged', syncVoices);
    }
    return undefined;
  }, []);

  const stopSpeech = useCallback(() => {
    if (activeAudioRef.current) {
      try {
        activeAudioRef.current.pause();
        activeAudioRef.current.src = '';
      } catch {
        // ignore
      }
      activeAudioRef.current = null;
    }
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // ignore speech synthesis errors
    }
  }, []);

  const speakWithWebSpeech = useCallback(
    (text: string) => {
      try {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        const synth = window.speechSynthesis;
        synth.cancel();
        if (synth.paused) {
          synth.resume();
        }
        const available = voices.length > 0 ? voices : synth.getVoices();
        const manualChoice =
          selectedVoiceUri !== 'auto'
            ? available.find(
                (v, idx) =>
                  `${v.voiceURI}::${v.lang}::${idx}` === selectedVoiceUri ||
                  v.voiceURI === selectedVoiceUri
              ) || null
            : null;
        const chosen = manualChoice || selectBestVoice(available, uiLang);

        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = uiLang === 'ar' ? 'ar-SA' : (VOICE_LANG_MAP[uiLang] || 'en-US');
        utter.pitch = 1.0;
        utter.rate = 0.95;
        if (chosen) {
          utter.voice = chosen;
        }
        synth.speak(utter);
      } catch {
        // ignore unsupported browser TTS
      }
    },
    [uiLang, voices, selectedVoiceUri]
  );

  const speakStep = useCallback(
    async (text: string) => {
      if (!voiceEnabled || !text) return;
      stopSpeech();

      // 1. Try natural Gemini TTS if a Gemini API key is configured
      let geminiApiKey = '';
      try {
        geminiApiKey = localStorage.getItem('apk_studio_gemini_key') || '';
      } catch {
        // ignore storage errors
      }

      if (geminiApiKey) {
        try {
          const ai = new GoogleGenAI({ apiKey: geminiApiKey });
          const res = await ai.models.generateContent({
            model: 'gemini-3.8-flash-lite-tts',
            contents: [{ role: 'user', parts: [{ text }] }],
            config: {
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: 'Puck',
                  },
                },
              },
            },
          });
          const cand = res.candidates?.[0];
          const part = cand?.content?.parts?.find(
            (p: { inlineData?: { data?: string; mimeType?: string } }) => p.inlineData?.data
          );
          if (part?.inlineData?.data) {
            const mime = part.inlineData.mimeType || 'audio/mp3';
            const audio = new Audio(`data:${mime};base64,${part.inlineData.data}`);
            activeAudioRef.current = audio;
            audio.play().catch(() => {
              speakWithWebSpeech(text);
            });
            return;
          }
        } catch {
          // Fallback to Web Speech API
        }
      }

      // 2. Fallback to Web Speech API with warm masculine parameters
      speakWithWebSpeech(text);
    },
    [voiceEnabled, stopSpeech, speakWithWebSpeech]
  );

  // Sync initialTopic and reset playback when opened
  useEffect(() => {
    if (open) {
      setTopic(initialTopic);
      setCurrentTime(0);
      setPlaying(true);
      lastSpokenKeyRef.current = '';
    } else {
      setPlaying(false);
      stopSpeech();
      lastSpokenKeyRef.current = '';
    }
  }, [open, initialTopic, stopSpeech]);

  // Cancel TTS on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, [stopSpeech]);

  // Playback timer
  useEffect(() => {
    if (!open || !playing) return;
    const timer = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.1;
        if (next >= duration) {
          setPlaying(false);
          return duration;
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [open, playing, duration]);

  // Trigger natural male AI Voiceover whenever active step changes while playing
  useEffect(() => {
    if (!open || !playing || !voiceEnabled) return;
    const key = `${topic}:${activeStepIdx}:${uiLang}`;
    if (lastSpokenKeyRef.current === key) return;
    lastSpokenKeyRef.current = key;
    const caption = steps[activeStepIdx] || '';
    speakStep(caption);
  }, [open, playing, voiceEnabled, topic, activeStepIdx, uiLang, steps, speakStep]);

  if (!open) return null;

  const handleTogglePlay = () => {
    if (playing) {
      setPlaying(false);
      stopSpeech();
    } else {
      if (currentTime >= duration - 0.15) {
        setCurrentTime(0);
      }
      try {
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.resume();
        }
      } catch {
        // ignore
      }
      lastSpokenKeyRef.current = '';
      setPlaying(true);
    }
  };

  const handleReplay = () => {
    stopSpeech();
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.resume();
      }
    } catch {
      // ignore
    }
    lastSpokenKeyRef.current = '';
    setCurrentTime(0);
    setPlaying(true);
  };

  const handleSelectTopic = (nextTopic: VideoGuideTopic) => {
    stopSpeech();
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.resume();
      }
    } catch {
      // ignore
    }
    lastSpokenKeyRef.current = '';
    setTopic(nextTopic);
    setCurrentTime(0);
    setPlaying(true);
  };

  const handleSeek = (nextSec: number) => {
    const clamped = Math.max(0, Math.min(duration, nextSec));
    setCurrentTime(clamped);
    lastSpokenKeyRef.current = '';
    if (!playing) {
      stopSpeech();
    }
  };

  const handleJumpStep = (idx: number) => {
    stopSpeech();
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.resume();
      }
    } catch {
      // ignore
    }
    lastSpokenKeyRef.current = '';
    setCurrentTime(idx * stepDuration + 0.05);
    setPlaying(true);
  };

  const handleToggleVoice = () => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeech();
      } else if (playing) {
        try {
          if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.resume();
          }
        } catch {
          // ignore
        }
        lastSpokenKeyRef.current = '';
      }
      return next;
    });
  };

  // Cursor coordinates (% inside simulated mobile viewport) per tutorial & step
  const cursorPos = (() => {
    if (topic === 'gemini') {
      switch (activeStepIdx) {
        case 0:
          return { x: '50%', y: '56%' }; // Centered on Google Account Card
        case 1:
          return { x: '78%', y: '86%' }; // Centered on + Create new button in prompt box
        case 2:
          return { x: '82%', y: '16%' }; // Centered on Copy code button in action header
        case 3:
        default:
          return { x: '50%', y: '84%' }; // Centered on Run Preview action button
      }
    }
    switch (activeStepIdx) {
      case 0:
        return { x: '78%', y: '22%' };
      case 1:
        return { x: '54%', y: '80%' };
      case 2:
        return { x: '26%', y: '75%' };
      case 3:
        return { x: '34%', y: '82%' };
      case 4:
        return { x: '46%', y: '58%' };
      case 5:
        return { x: '60%', y: '54%' };
      case 6:
        return { x: '68%', y: '80%' };
      default:
        return { x: '32%', y: '79%' };
    }
  })();

  const progressPct = Math.min(100, Math.max(0, (currentTime / duration) * 100));

  const browserUrl = (() => {
    if (topic === 'gemini') {
      switch (activeStepIdx) {
        case 0:
          return 'https://accounts.google.com/signin/v2/identifier?service=aistudio';
        case 1:
          return 'https://aistudio.google.com/app/prompts/new';
        case 2:
          return 'https://aistudio.google.com/app/project/live-preview';
        case 3:
        default:
          return 'https://apk-studio-pro.app/developer-mode';
      }
    }
    switch (activeStepIdx) {
      case 0:
        return 'https://github.com';
      case 1:
        return 'https://github.com/signup';
      case 2:
        return 'https://github.com/dashboard';
      case 3:
        return 'https://github.com/settings/profile';
      case 4:
        return 'https://github.com/settings/apps';
      case 5:
        return 'https://github.com/settings/tokens';
      case 6:
        return 'https://github.com/settings/tokens/new';
      default:
        return 'https://apk-studio-pro.app/studio#cloud';
    }
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-3 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full max-w-2xl rounded-3xl border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[97dvh]">
        {/* Compact 1-Line 14px Header (subtitle hidden) */}
        <div className="px-3.5 sm:px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-gradient-to-r from-indigo-500/10 via-violet-500/5 to-emerald-500/10 shrink-0">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-600/30">
              <Play className="w-3.5 h-3.5 fill-current" />
            </span>
            <h2 className="text-[14px] font-extrabold text-slate-900 dark:text-white truncate leading-tight">
              {labels.compactTitle || labels.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            aria-label="Close"
            className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800 text-slate-500 dark:text-slate-300 hover:text-rose-500 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Collapsible Lesson Selector (collapsed by default) */}
        <div className="border-b border-slate-200/70 dark:border-slate-800/70 bg-slate-50/80 dark:bg-slate-950/70 shrink-0">
          <button
            type="button"
            onClick={() => setLessonsOpen((o) => !o)}
            className="w-full px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-extrabold text-slate-800 dark:text-slate-100 hover:bg-slate-100/80 dark:hover:bg-slate-900/80 transition-colors cursor-pointer"
          >
            <span className="truncate">{labels.lessonSelectToggle || 'اختيار الدرس (2 خيارات متاحة)'}</span>
            <ChevronDown
              className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${lessonsOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {lessonsOpen && (
            <div className="px-3.5 pb-2.5 pt-0.5 grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  handleSelectTopic('gemini');
                  setLessonsOpen(false);
                }}
                className={`px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer text-start ${
                  topic === 'gemini'
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-indigo-500'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span className="whitespace-normal break-words leading-snug">{labels.tab1}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSelectTopic('github');
                  setLessonsOpen(false);
                }}
                className={`px-3 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer text-start ${
                  topic === 'github'
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-emerald-500'
                }`}
              >
                <FolderGit2 className="w-4 h-4 shrink-0" />
                <span className="whitespace-normal break-words leading-snug">{labels.tab2}</span>
              </button>
            </div>
          )}
        </div>

        {/* Scroll-safe Mobile Phone Browser Recording + Controls */}
        <div className="p-2.5 sm:p-3 overflow-y-auto overscroll-contain space-y-2 flex-1 min-h-0 flex flex-col items-center">
          {/* Realistic Mobile Phone Frame (Proportional full edge-to-edge height) */}
          <div
            dir="ltr"
            style={{ maxHeight: 'calc(100dvh - 135px)' }}
            className="mx-auto w-auto max-w-full h-[min(520px,calc(100dvh-250px))] min-h-[310px] aspect-[9/17.5] rounded-[28px] border-[4px] border-slate-800 bg-slate-950 text-slate-100 overflow-hidden shadow-[0_16px_40px_rgba(2,6,23,0.55)] select-none flex flex-col shrink-0"
          >
            {/* Mobile Status Bar */}
            <div className="h-7 px-3.5 bg-[#0b0f19] border-b border-slate-800/40 flex items-center justify-between text-[10px] font-semibold text-slate-200 shrink-0">
              <span className="tabular-nums font-bold">09:41</span>
              <div className="w-16 h-3.5 rounded-full bg-black border border-slate-800/90 flex items-center justify-end px-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-900" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-bold">5G</span>
                <Wifi className="w-3 h-3 text-slate-200" />
                <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
              </div>
            </div>

            {/* Mobile Chrome Browser Address Bar */}
            <div className="relative h-8 px-2.5 bg-[#161b26] border-b border-slate-800 flex items-center gap-1.5 shrink-0">
              <div className="flex-1 min-w-0 h-6 rounded-full bg-[#0b0f19] border border-slate-700/80 px-2 flex items-center gap-1.5 overflow-hidden">
                <Lock className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                <span className="text-[10px] font-mono text-slate-200 truncate whitespace-nowrap leading-none select-none">
                  {browserUrl}
                </span>
              </div>
              <div className="w-5 h-5 rounded border border-slate-600 text-[9px] font-bold flex items-center justify-center text-slate-200 shrink-0 select-none">
                2
              </div>
              <MoreVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />

              {/* Browser Loading Bar */}
              <div className="absolute bottom-0 inset-x-0 h-[2px] bg-transparent overflow-hidden">
                <div
                  className={`h-full bg-blue-500 transition-all duration-300 ${
                    isPageLoading ? 'w-4/5 opacity-100' : 'w-full opacity-0'
                  }`}
                />
              </div>
            </div>

            {/* Mobile Web Page Viewport */}
            <div className="relative flex-1 min-h-0 overflow-hidden bg-[#0e1117] flex flex-col">
              {/* ================= VIDEO 1: GOOGLE AI STUDIO (4 ACCURATE REALISTIC STEPS) ================= */}
              {topic === 'gemini' && activeStepIdx === 0 && (
                <div className="h-full bg-[#f8fafd] text-slate-900 p-3.5 flex flex-col justify-center">
                  <div className="rounded-2xl bg-white border border-slate-200/90 shadow-lg p-4 space-y-3.5">
                    {/* Google G logo + Header */}
                    <div className="flex items-center gap-2.5">
                      <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.65v3.03h3.88c2.27-2.09 3.66-5.17 3.66-9.12z" />
                        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.03c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.94H1.26v3.13C3.25 21.31 7.31 24 12 24z" />
                        <path fill="#FBBC05" d="M5.28 14.28c-.25-.72-.38-1.49-.38-2.28s.13-1.56.38-2.28V6.59H1.26C.46 8.19 0 9.99 0 12s.46 3.81 1.26 5.41l4.02-3.13z" />
                        <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.79l3.43-3.43C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.69 1.26 6.59l4.02 3.13c.95-2.84 3.6-4.95 6.72-4.95z" />
                      </svg>
                      <span className="text-xs font-bold text-slate-700 tracking-tight">Sign in with Google</span>
                    </div>

                    <div>
                      <div className="text-sm font-black text-slate-900 leading-tight">Choose an account</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        to continue to <span className="font-bold text-blue-600">Google AI Studio</span>
                      </div>
                    </div>

                    {/* Target: Account chooser button */}
                    <div
                      id="vg-target-gemini-step0"
                      className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all duration-300 ${
                        isTapFlash
                          ? 'border-blue-600 bg-blue-50/90 ring-2 ring-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.5)] scale-[0.98]'
                          : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-blue-500 text-white text-xs font-black flex items-center justify-center shrink-0 shadow-sm">
                        A
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 truncate">App Creator</div>
                        <div className="text-[10px] font-medium text-slate-500 truncate">creator@gmail.com</div>
                      </div>
                      {isTapFlash && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping shrink-0" />
                      )}
                    </div>

                    <div className="pt-1 flex items-center justify-between text-[9.5px] text-slate-400">
                      <span className="text-blue-600 font-medium">Use another account</span>
                      <span>العربية (مصر)</span>
                    </div>
                  </div>
                </div>
              )}

              {topic === 'gemini' && activeStepIdx === 1 && (
                <div className="h-full bg-[#131314] text-slate-100 flex flex-col justify-between">
                  {/* Top Header of Google AI Studio */}
                  <div className="h-10 px-3 bg-[#1e1f20] border-b border-slate-800 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-400" />
                      <span className="text-xs font-bold text-white tracking-wide">Google AI Studio</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/30 font-semibold">
                        Gemini 2.5
                      </span>
                      <div className="w-6 h-6 rounded-full bg-indigo-600 text-[10px] font-bold flex items-center justify-center text-white">
                        A
                      </div>
                    </div>
                  </div>

                  {/* Center Welcome / Suggestions */}
                  <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-center">
                    <div className="space-y-1">
                      <div className="text-xs font-black text-white flex items-center gap-1.5">
                        <span>Build your app with AI</span>
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-mono">Mobile</span>
                      </div>
                      <div className="text-[10px] text-slate-400 leading-relaxed">
                        Describe the interface, features, and style in plain Arabic or English.
                      </div>
                    </div>

                    {/* Suggestion quick chip */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-1">
                      <span className="text-[9.5px] px-2 py-1 rounded-lg bg-[#1e1f20] border border-slate-700/80 text-slate-300">
                        تطبيق أذكار ومسبحة
                      </span>
                      <span className="text-[9.5px] px-2 py-1 rounded-lg bg-[#1e1f20] border border-slate-800 text-slate-400">
                        متتبع مهام
                      </span>
                    </div>
                  </div>

                  {/* Prompt input card & Send button at bottom */}
                  <div className="p-3 bg-[#1e1f20] border-t border-slate-800 space-y-2 shrink-0">
                    <div className="relative rounded-xl bg-[#131314] border border-slate-700/80 p-2.5">
                      <div className="text-[9px] text-blue-400 font-bold mb-1">Describe your app...</div>
                      <p className="text-[10.5px] text-slate-200 font-medium leading-snug line-clamp-2" dir="rtl">
                        ابنِ تطبيق أذكار ومسبحة إلكترونية بعداد لمس وصوت تسبيح يعمل 100% أوفلاين
                      </p>

                      {/* Generate / Run Action Button */}
                      <div className="flex items-center justify-between pt-2 mt-1 border-t border-slate-800/80">
                        <span className="text-[9px] text-slate-400 font-mono">Model: 2.5 Flash</span>
                        <div
                          id="vg-target-gemini-step1"
                          className={`px-3 py-1.5 rounded-full text-[10.5px] font-extrabold flex items-center gap-1.5 transition-all duration-300 ${
                            isTapFlash
                              ? 'bg-blue-500 text-white ring-2 ring-blue-400/50 shadow-[0_0_15px_rgba(59,130,246,0.6)] scale-95'
                              : 'bg-blue-600 text-white shadow-md'
                          }`}
                        >
                          <Sparkles className="w-3 h-3 text-cyan-200" />
                          <span>+ Create new</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {topic === 'gemini' && activeStepIdx === 2 && (
                <div className="h-full bg-[#131314] text-slate-100 flex flex-col">
                  {/* Tab Bar: Code vs Preview */}
                  <div className="h-9 px-2 bg-[#1e1f20] border-b border-slate-800 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-1">
                      <div className="px-2.5 py-1 rounded-md text-[10px] font-bold text-slate-400">
                        &lt;/&gt; Code
                      </div>
                      <div className="px-2.5 py-1 rounded-md bg-blue-600/20 text-blue-400 border border-blue-500/40 text-[10px] font-extrabold flex items-center gap-1">
                        <span>👁 Preview</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      </div>
                    </div>

                    {/* Copy Code Button Target */}
                    <div
                      id="vg-target-gemini-step2"
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold flex items-center gap-1 transition-all duration-300 ${
                        isTapFlash
                          ? 'bg-emerald-500 text-white ring-2 ring-emerald-400/50 shadow-[0_0_15px_rgba(16,185,129,0.6)] scale-95'
                          : 'bg-blue-600 text-white shadow-sm'
                      }`}
                    >
                      {isTapFlash ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>✓ Copied!</span>
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="w-3 h-3" />
                          <span>Copy code</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Live Preview of Islamic Athkar App */}
                  <div className="flex-1 min-h-0 bg-emerald-950/60 p-3 flex flex-col justify-between overflow-hidden">
                    {/* App Mockup Card inside Preview */}
                    <div className="rounded-xl border border-emerald-500/40 bg-emerald-900/40 p-3 space-y-2 text-center" dir="rtl">
                      <div className="text-[11px] font-black text-emerald-200">تطبيق الأذكار والمسبحة</div>
                      <div className="p-2 rounded-lg bg-emerald-950/70 border border-emerald-500/30 text-[10px] text-emerald-300 font-semibold">
                        سُبْحَانَ اللَّهِ وَبِحَمْدِهِ
                      </div>
                      <div className="flex items-center justify-center py-1">
                        <div className="w-14 h-14 rounded-full border-2 border-emerald-400 flex flex-col items-center justify-center bg-emerald-500/20 shadow-inner">
                          <span className="text-base font-black text-white tabular-nums">33</span>
                          <span className="text-[8px] text-emerald-300 font-bold">تسبيحة</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 pt-1">
                        <div className="py-1 rounded bg-emerald-600 text-white text-[9px] font-bold">تسبيح (+1)</div>
                        <div className="py-1 rounded bg-emerald-950 border border-emerald-500/40 text-emerald-300 text-[9px]">إعادة</div>
                      </div>
                    </div>

                    {/* Code generated indicator */}
                    <div className="p-2 rounded-lg bg-[#1e1f20]/90 border border-slate-700/80 flex items-center justify-between text-[9.5px]">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        <span>index.html (363 lines ready)</span>
                      </div>
                      <span className="text-blue-400 font-mono font-semibold">Clean Web Code</span>
                    </div>
                  </div>
                </div>
              )}

              {topic === 'gemini' && activeStepIdx === 3 && (
                <div className="h-full bg-slate-950 text-slate-100 flex flex-col justify-between p-2.5">
                  {/* APK Studio Pro Top Bar */}
                  <div className="rounded-xl bg-slate-900 border border-slate-800 p-2 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white text-[10px] font-black flex items-center justify-center">
                        APK
                      </div>
                      <span className="text-xs font-black text-white">APK Studio Pro</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 text-[9px] font-extrabold">
                      وضع المبرمجين
                    </span>
                  </div>

                  {/* Code Editor Mockup with Pasted Code & Success Badge */}
                  <div className="my-auto space-y-2">
                    {/* Toast confirmation */}
                    <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-[10px] font-bold text-emerald-300 truncate" dir="rtl">
                        ✓ تم لصق كود تطبيق الأذكار بنجاح (363 سطر)
                      </span>
                    </div>

                    {/* Code window */}
                    <div className="rounded-xl border border-slate-800 bg-[#090d16] p-2.5 font-mono text-[9px] space-y-1 overflow-hidden">
                      <div className="text-slate-500 flex justify-between border-b border-slate-800 pb-1 text-[8.5px]">
                        <span>src/index.html</span>
                        <span className="text-emerald-400">100% Offline Ready</span>
                      </div>
                      <div className="text-cyan-400">&lt;!DOCTYPE html&gt;</div>
                      <div className="text-slate-300">&lt;<span className="text-rose-400">html</span> <span className="text-amber-300">dir</span>=<span className="text-emerald-300">&quot;rtl&quot;</span>&gt;</div>
                      <div className="text-slate-400 pl-2">&lt;<span className="text-rose-400">title</span>&gt;تطبيق الأذكار والمسبحة&lt;/<span className="text-rose-400">title</span>&gt;</div>
                      <div className="text-slate-500 pl-2">...</div>
                    </div>
                  </div>

                  {/* Bottom Actions: Run Preview & Build APK */}
                  <div className="space-y-1.5 shrink-0">
                    <div
                      id="vg-target-gemini-step3"
                      className={`w-full py-2 px-3 rounded-xl text-center text-[11px] font-extrabold flex items-center justify-center gap-1.5 transition-all duration-300 ${
                        isTapFlash
                          ? 'bg-emerald-500 text-white ring-2 ring-emerald-400/50 shadow-[0_0_15px_rgba(16,185,129,0.6)] scale-[0.98]'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md'
                      }`}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>تشغيل المعاينة الحية وحفظ الكود</span>
                    </div>

                    <div className="w-full py-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 text-center text-[9.5px] font-bold">
                      جاهز لبناء ملف APK و PWA فوري
                    </div>
                  </div>
                </div>
              )}

              {/* ================= VIDEO 2: GITHUB SIGNUP & TOKEN (8 STEPS) ================= */}
              {topic === 'github' && activeStepIdx === 0 && (
                <div className="h-full bg-[#0d1117] p-3.5 flex flex-col justify-between">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                    <div className="flex items-center gap-2">
                      <Menu className="w-4 h-4 text-slate-300" />
                      <span className="w-6 h-6 rounded-full bg-white text-slate-950 text-xs font-black flex items-center justify-center">
                        GH
                      </span>
                      <span className="text-xs font-bold text-white">GitHub</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-1 text-[10px] text-slate-300">Sign in</span>
                      <span
                        className={`px-2.5 py-1 rounded-md border text-[10.5px] font-bold transition-all ${
                          isTapFlash
                            ? 'border-emerald-400 bg-emerald-600 text-white scale-95 ring-4 ring-emerald-400/40'
                            : 'border-slate-500 bg-slate-900 text-white'
                        }`}
                      >
                        Sign up
                      </span>
                    </div>
                  </div>
                  <div className="my-auto text-center space-y-2 px-2">
                    <div className="text-sm font-extrabold text-white leading-snug">
                      Build and ship software on a single platform
                    </div>
                    <div className="text-[10.5px] text-slate-400">
                      Free GitHub Actions cloud builds for APK &amp; AAB apps.
                    </div>
                  </div>
                  <div className="h-2" />
                </div>
              )}

              {topic === 'github' && activeStepIdx === 1 && (
                <div className="h-full bg-[#040d21] p-3.5 flex flex-col justify-center">
                  <div className="rounded-xl border border-slate-700/80 bg-[#0d1117] p-3.5 space-y-2 shadow-xl">
                    <div className="text-[11px] font-mono text-emerald-400">
                      Welcome to GitHub! Let&apos;s begin...
                    </div>
                    <div className="space-y-1.5 text-[10px] font-mono">
                      <div className="p-1.5 rounded bg-slate-950 border border-slate-700 text-slate-200 flex justify-between items-center">
                        <span>Email: dev@studio.com</span>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                      <div className="p-1.5 rounded bg-slate-950 border border-slate-700 text-slate-200 flex justify-between items-center">
                        <span>Password: ••••••••••••</span>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                      <div className="p-1.5 rounded bg-slate-950 border border-slate-700 text-slate-200 flex justify-between items-center">
                        <span>Username: studio-creator</span>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                    </div>
                    <div
                      className={`w-full py-1.5 rounded-lg text-center text-[11px] font-bold transition-all ${
                        isTapFlash
                          ? 'bg-emerald-500 text-white scale-95 ring-4 ring-emerald-400/40'
                          : 'bg-[#238636] text-white'
                      }`}
                    >
                      Create account
                    </div>
                  </div>
                </div>
              )}

              {topic === 'github' && activeStepIdx === 2 && (
                <div className="h-full bg-[#0d1117] flex flex-col">
                  <div className="h-10 px-3 border-b border-slate-800 bg-[#161b22] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Menu className="w-4 h-4 text-white" />
                      <span className="text-xs font-bold text-white">studio-creator</span>
                    </div>
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-[10px] font-bold flex items-center justify-center">
                      S
                    </span>
                  </div>
                  <div className="flex-1 grid grid-cols-[64%_1fr]">
                    <div className="bg-[#161b22] border-r border-slate-800 p-2.5 space-y-1 text-[10.5px]">
                      <div className="px-2 py-1 text-slate-300">Home</div>
                      <div className="px-2 py-1 text-slate-400">Repositories</div>
                      <div className="px-2 py-1 text-slate-400">Actions</div>
                      <div className="border-t border-slate-800 my-1.5" />
                      <div
                        className={`px-2.5 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
                          isTapFlash
                            ? 'bg-indigo-600 text-white ring-4 ring-indigo-400/40 scale-95'
                            : 'bg-slate-800 text-white'
                        }`}
                      >
                        <Settings className="w-3.5 h-3.5 shrink-0" />
                        <span>Settings</span>
                      </div>
                    </div>
                    <div className="p-3 opacity-40 text-[10px] text-slate-400">Dashboard feed...</div>
                  </div>
                </div>
              )}

              {topic === 'github' && activeStepIdx === 3 && (
                <div className="h-full bg-[#0d1117] p-3.5 flex flex-col justify-between">
                  <div className="text-xs font-bold text-slate-300 border-b border-slate-800 pb-2">
                    Settings → Scroll to bottom
                  </div>
                  <div className="space-y-1.5 text-[10.5px]">
                    <div className="px-3 py-1.5 rounded-lg text-slate-400 bg-[#161b22]">
                      Billing &amp; plans
                    </div>
                    <div className="px-3 py-1.5 rounded-lg text-slate-400 bg-[#161b22]">
                      SSH and GPG keys
                    </div>
                    <div className="px-3 py-1.5 rounded-lg text-slate-400 bg-[#161b22]">
                      Repositories &amp; Packages
                    </div>
                    <div className="border-t border-slate-800 my-1" />
                    <div
                      className={`px-3 py-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
                        isTapFlash
                          ? 'bg-indigo-600 text-white scale-95 ring-4 ring-indigo-400/40'
                          : 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-200'
                      }`}
                    >
                      <span>&lt;/&gt;</span>
                      <span>Developer settings</span>
                    </div>
                  </div>
                </div>
              )}

              {topic === 'github' && activeStepIdx === 4 && (
                <div className="h-full bg-[#0d1117] p-3.5 flex flex-col space-y-2.5">
                  <div className="text-xs font-bold text-white border-b border-slate-800 pb-2">
                    Developer settings
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#161b22] p-2 space-y-1 text-[10.5px]">
                    <div className="px-2.5 py-1.5 text-slate-400">GitHub Apps</div>
                    <div className="px-2.5 py-1.5 text-slate-400">OAuth Apps</div>
                    <div className="px-2.5 py-1.5 font-bold text-white bg-slate-800/70 rounded-lg">
                      Personal access tokens ▾
                    </div>
                    <div className="pl-4 space-y-1 pt-1">
                      <div className="px-2.5 py-1 text-slate-400">Fine-grained tokens</div>
                      <div
                        className={`px-2.5 py-1.5 rounded-lg font-bold transition-all ${
                          isTapFlash
                            ? 'bg-indigo-600 text-white scale-95 ring-4 ring-indigo-400/40'
                            : 'bg-indigo-500/25 text-indigo-200 border border-indigo-500/40'
                        }`}
                      >
                        Tokens (classic)
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {topic === 'github' && activeStepIdx === 5 && (
                <div className="h-full bg-[#0d1117] p-3.5 flex flex-col space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-[11px] font-bold text-white">
                      Personal access tokens (classic)
                    </span>
                    <span className="px-2.5 py-1 rounded-md border border-slate-600 bg-[#21262d] text-[10px] font-bold text-white">
                      Generate new token ▾
                    </span>
                  </div>
                  <div className="ml-auto w-[82%] rounded-xl border border-slate-700 bg-[#161b22] p-1.5 shadow-2xl space-y-1">
                    <div className="p-2 rounded-lg text-[10px] text-slate-400">
                      Generate new token (Beta)
                    </div>
                    <div
                      className={`p-2.5 rounded-lg transition-all ${
                        isTapFlash
                          ? 'bg-emerald-600 text-white scale-95 ring-4 ring-emerald-400/40'
                          : 'bg-indigo-600 text-white'
                      }`}
                    >
                      <div className="text-[11px] font-extrabold">Generate new token (classic)</div>
                      <div className="text-[9.5px] opacity-85">For general use with repo + workflow</div>
                    </div>
                  </div>
                </div>
              )}

              {topic === 'github' && activeStepIdx === 6 && (
                <div className="h-full bg-[#0d1117] p-3 flex flex-col justify-between">
                  <div className="text-[11px] font-bold text-white border-b border-slate-800 pb-1.5">
                    Select scopes &amp; Generate
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40">
                      <span className="w-4 h-4 rounded bg-emerald-500 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                      <span className="text-[11px] font-mono font-extrabold text-emerald-300">repo</span>
                      <span className="text-[9.5px] text-slate-300 break-words">Full control of repositories</span>
                    </div>
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-500/15 border border-emerald-500/40">
                      <span className="w-4 h-4 rounded bg-emerald-500 text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                      <span className="text-[11px] font-mono font-extrabold text-emerald-300">workflow</span>
                      <span className="text-[9.5px] text-slate-300 break-words">Update GitHub Action workflows</span>
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-[#161b22] border border-slate-700 flex items-center justify-between gap-2">
                    <code className="text-[10px] font-mono text-emerald-300 break-all">
                      ghp_8xK2mL9pQ4rT7vW3zN7qWz
                    </code>
                    <div
                      className={`px-2.5 py-1 rounded-md text-[10px] font-extrabold shrink-0 transition-all ${
                        isTapFlash
                          ? 'bg-emerald-500 text-white scale-95 ring-4 ring-emerald-400/40'
                          : 'bg-[#238636] text-white'
                      }`}
                    >
                      {isTapFlash ? 'Copied' : 'Generate & Copy'}
                    </div>
                  </div>
                </div>
              )}

              {topic === 'github' && activeStepIdx === 7 && (
                <div className="h-full bg-slate-950 p-3.5 flex flex-col justify-center">
                  <div className="rounded-2xl border border-indigo-500/40 bg-slate-900 p-3.5 space-y-2.5 shadow-xl">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-extrabold text-indigo-300">
                        APK Studio Pro · Section 5
                      </span>
                      {isTapFlash && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          <span>Verified</span>
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                      <div className="p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 break-all">
                        studio-creator
                      </div>
                      <div className="p-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 break-all">
                        apk-builder
                      </div>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-950 border border-emerald-500/50 text-[10px] font-mono text-emerald-300 break-all">
                      ghp_8xK2mL9pQ4rT7vW3zN7qWz
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div
                        className={`py-2 px-2 rounded-xl text-center text-[10.5px] font-extrabold transition-all ${
                          isTapFlash
                            ? 'bg-emerald-600 text-white scale-95 ring-4 ring-emerald-400/40'
                            : 'bg-indigo-500/25 border border-indigo-400 text-indigo-200'
                        }`}
                      >
                        Test GitHub Token
                      </div>
                      <div className="py-2 px-2 rounded-xl bg-indigo-600 text-white text-center text-[10.5px] font-bold">
                        Build APK / AAB
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Animated Pointer Cursor & Tap Ripple */}
              <div
                style={{ left: cursorPos.x, top: cursorPos.y }}
                className={`pointer-events-none absolute -translate-x-1 -translate-y-1 transition-all duration-700 ease-out z-30 ${
                  isTapFlash ? 'scale-90' : 'scale-100'
                }`}
              >
                {isTapFlash && (
                  <>
                    <span className="absolute -inset-3.5 rounded-full border-2 border-blue-400 bg-blue-500/20 animate-ping pointer-events-none" />
                    <span className="absolute -inset-1.5 rounded-full border-2 border-cyan-300 pointer-events-none" />
                  </>
                )}
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]"
                >
                  <path
                    d="M4 2L20 11.5L12.2 13.6L9.5 21L4 2Z"
                    fill="#ffffff"
                    stroke="#0f172a"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>

            {/* Bottom Phone Gesture Pill */}
            <div className="h-5 bg-[#0b0f19] border-t border-slate-800/80 flex items-center justify-center">
              <span className="w-24 h-1 rounded-full bg-slate-600" />
            </div>
          </div>

          {/* Synchronized Subtitle / Caption Bar (clean wrapping, zero truncation) */}
          <div className="w-full px-3 py-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-[11.5px] sm:text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug text-center min-h-[38px] flex items-center justify-center shrink-0">
            <span className="whitespace-normal break-words leading-snug">
              {steps[activeStepIdx] || ''}
            </span>
          </div>

          {/* Video Timeline Scrubber & Step Dots */}
          <div className="w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 space-y-2 shrink-0">
            <div dir="ltr" className="flex items-center gap-3">
              <span className="text-[11px] font-mono font-bold tabular-nums text-slate-600 dark:text-slate-300 w-10 text-start">
                {formatTime(currentTime)}
              </span>

              <div className="relative flex-1 flex items-center">
                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.1}
                  value={currentTime}
                  onChange={(e) => handleSeek(parseFloat(e.target.value))}
                  aria-label="Video timeline"
                  className="w-full accent-indigo-600 cursor-pointer h-2"
                />
              </div>

              <span className="text-[11px] font-mono font-bold tabular-nums text-slate-500 dark:text-slate-400 w-10 text-end">
                {formatTime(duration)}
              </span>
            </div>

            {/* Step Jump Pills */}
            <div className="flex items-center justify-center gap-1.5 flex-wrap">
              {steps.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleJumpStep(idx)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-normal ${
                    idx === activeStepIdx
                      ? 'bg-indigo-600 text-white'
                      : idx < activeStepIdx
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {labels.stepLbl} {idx + 1}
                </button>
              ))}
            </div>

            {/* Player Control Buttons */}
            <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-slate-200/80 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-md shadow-indigo-600/20 cursor-pointer"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                  <span>{playing ? labels.pause : labels.play}</span>
                </button>
                <button
                  type="button"
                  onClick={handleReplay}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 hover:border-indigo-500 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{labels.replay}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleToggleVoice}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    voiceEnabled
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {voiceEnabled ? <Volume2 className="w-3.5 h-3.5 shrink-0" /> : <VolumeX className="w-3.5 h-3.5 shrink-0" />}
                  <span className="whitespace-normal break-words">{voiceEnabled ? labels.voiceOn : labels.voiceOff}</span>
                </button>

                {voices.length > 0 && (
                  <CustomSelect<string>
                    value={selectedVoiceUri}
                    ariaLabel={labels.voiceSelectLbl}
                    direction="up"
                    className="w-[195px] sm:w-[215px]"
                    buttonClassName="!py-2 !px-2.5 !rounded-xl !text-[11px] !font-bold"
                    onChange={(val) => {
                      setSelectedVoiceUri(val);
                      lastSpokenKeyRef.current = '';
                    }}
                    options={[
                      { value: 'auto', label: labels.voiceAutoMale || 'تلقائي (أفضل صوت متاح)' },
                      ...voices.map((v, idx) => ({
                        value: `${v.voiceURI}::${v.lang}::${idx}`,
                        label: `${v.name} (${v.lang})`,
                      })),
                    ]}
                  />
                )}
              </div>
            </div>

            {/* Progress summary bar */}
            <div className="h-1 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-100"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
