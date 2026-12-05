import React, { useEffect } from 'react';
import { Bot, Check, Crown, Sparkles, X, Zap } from 'lucide-react';
import { UiLang } from '../types';
import { useBodyScrollLock } from '../utils/scrollLock';

export type GeminiModelId =
  | 'gemini-2.5-flash'
  | 'gemini-2.5-flash-lite'
  | 'gemini-2.0-flash'
  | 'gemini-2.5-pro'
  | 'gemini-3.8-flash'
  | 'gemini-4-hydrogen';

export interface ModelMetadata {
  id: GeminiModelId;
  name: string;
  descAr: string;
  descEn: string;
  isFree: boolean;
  tagAr: string;
  tagEn: string;
}

export const GEMINI_MODELS_CATALOG: ModelMetadata[] = [
  // Free Models
  {
    id: 'gemini-2.5-flash',
    name: 'Gemini 2.5 Flash',
    descAr: 'متوازن وسريع ومثالي لبناء التطبيقات اليومية',
    descEn: 'Balanced, fast & ideal for everyday app building',
    isFree: true,
    tagAr: 'مجاني',
    tagEn: 'Free',
  },
  {
    id: 'gemini-2.5-flash-lite',
    name: 'Gemini 2.5 Flash-Lite',
    descAr: 'خفيف وفائق السرعة بأقل استهلاك',
    descEn: 'Lightweight & ultra-fast with lowest quota usage',
    isFree: true,
    tagAr: 'مجاني',
    tagEn: 'Free',
  },
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    descAr: 'مستقر وموثوق لإنشاء الواجهات',
    descEn: 'Stable & reliable for crafting responsive UI',
    isFree: true,
    tagAr: 'مجاني',
    tagEn: 'Free',
  },
  // Advanced & Paid Models
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    descAr: 'للمشاريع المعقدة والتطبيقات الكبيرة',
    descEn: 'Deep code reasoning for complex & large-scale apps',
    isFree: false,
    tagAr: 'مدفوع',
    tagEn: 'Paid',
  },
  {
    id: 'gemini-3.8-flash',
    name: 'Gemini 3.8 Flash',
    descAr: 'الجيل الأسرع للاستجابة الفورية المتقدمة',
    descEn: 'Next-gen speed for advanced instant responses',
    isFree: false,
    tagAr: 'مدفوع',
    tagEn: 'Paid',
  },
  {
    id: 'gemini-4-hydrogen',
    name: 'Gemini 4 Hydrogen',
    descAr: 'الأقوى والأعلى ذكاءً وإبداعاً في التصميم',
    descEn: 'Most powerful, highest creative design intelligence',
    isFree: false,
    tagAr: 'مدفوع',
    tagEn: 'Paid',
  },
];

export function isModelFree(modelId: GeminiModelId): boolean {
  const found = GEMINI_MODELS_CATALOG.find((m) => m.id === modelId);
  return found ? found.isFree : false;
}

export function getModelDisplayName(modelId: GeminiModelId): string {
  const found = GEMINI_MODELS_CATALOG.find((m) => m.id === modelId);
  return found ? found.name : modelId;
}

export function mapToSupportedApiGeminiModel(modelId: GeminiModelId | string): string {
  switch (modelId) {
    case 'gemini-4-hydrogen':
      return 'gemini-2.5-pro';
    case 'gemini-3.8-flash':
      return 'gemini-2.5-flash';
    case 'gemini-2.5-pro':
      return 'gemini-2.5-pro';
    case 'gemini-2.5-flash':
      return 'gemini-2.5-flash';
    case 'gemini-2.5-flash-lite':
      return 'gemini-2.5-flash-lite';
    case 'gemini-2.0-flash':
      return 'gemini-2.0-flash';
    default:
      return 'gemini-2.5-flash';
  }
}

interface AiModelSelectModalProps {
  open: boolean;
  onClose: () => void;
  selectedModel: GeminiModelId;
  onSelectModel: (model: GeminiModelId) => void;
  uiLang: UiLang;
}

export const AiModelSelectModal: React.FC<AiModelSelectModalProps> = ({
  open,
  onClose,
  selectedModel,
  onSelectModel,
  uiLang,
}) => {
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isArOrUr = uiLang === 'ar' || uiLang === 'ur';
  const freeModels = GEMINI_MODELS_CATALOG.filter((m) => m.isFree);
  const paidModels = GEMINI_MODELS_CATALOG.filter((m) => !m.isFree);

  const handlePick = (id: GeminiModelId) => {
    onSelectModel(id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] bg-slate-950/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={isArOrUr ? 'اختيار نموذج الذكاء الاصطناعي' : 'Select AI Model'}
        onClick={(e) => e.stopPropagation()}
        className="animate-sheet-up w-full sm:max-w-md max-h-[88dvh] rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Mobile Drag Indicator */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        {/* Modal Header */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-500/25">
              <Bot className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                {isArOrUr ? 'اختيار نموذج الذكاء الاصطناعي' : 'Select AI Model'}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {isArOrUr
                  ? 'اختر النموذج المناسب لاحتياجات بناء وتطوير تطبيقك'
                  : 'Choose the ideal model for your mobile app build'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isArOrUr ? 'إغلاق' : 'Close'}
            className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-rose-500 flex items-center justify-center cursor-pointer shrink-0 transition-colors active:scale-95"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div
          style={{ overscrollBehavior: 'contain', touchAction: 'pan-y' }}
          className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-3.5 sm:p-4 space-y-4 pb-[max(1.25rem,env(safe-area-inset-bottom,16px))]"
        >
          {/* Group 1: Free Models */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                <span>{isArOrUr ? 'النماذج المجانية' : 'Free Models'}</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                {isArOrUr ? 'مجاني (3 نماذج)' : 'Free (3 Models)'}
              </span>
            </div>

            <div className="space-y-2">
              {freeModels.map((m) => {
                const isSelected = selectedModel === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handlePick(m.id)}
                    className={`w-full min-h-[54px] p-3 rounded-2xl border text-start flex items-center justify-between gap-3 transition-all duration-200 active:scale-[0.99] cursor-pointer ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/25 ring-2 ring-emerald-500/30 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-emerald-400/80 hover:bg-emerald-500/5'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                          {m.name}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          {isArOrUr ? m.tagAr : m.tagEn}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">
                        {isArOrUr ? m.descAr : m.descEn}
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-white stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Group 2: Advanced & Paid Models */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>{isArOrUr ? 'النماذج المتقدمة والمدفوعة' : 'Advanced & Paid Models'}</span>
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                {isArOrUr ? 'مدفوع (3 نماذج)' : 'Paid (3 Models)'}
              </span>
            </div>

            <div className="space-y-2">
              {paidModels.map((m) => {
                const isSelected = selectedModel === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handlePick(m.id)}
                    className={`w-full min-h-[54px] p-3 rounded-2xl border text-start flex items-center justify-between gap-3 transition-all duration-200 active:scale-[0.99] cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/25 ring-2 ring-amber-500/30 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 hover:border-amber-400/80 hover:bg-amber-500/5'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-slate-900 dark:text-slate-100 leading-snug">
                          {m.name}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-md text-[9.5px] font-bold bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                          {isArOrUr ? m.tagAr : m.tagEn}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed mt-0.5">
                        {isArOrUr ? m.descAr : m.descEn}
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'border-amber-600 bg-amber-600 text-white'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-white stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
