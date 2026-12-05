import React, { useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  FolderOpen,
  Plus,
  RefreshCw,
  Sliders,
  Sparkles,
  Trash2,
  Zap,
} from 'lucide-react';
import { UiLang } from '../types';
import {
  OFFLINE_FEATURES_LIST,
  OfflineFeatureId,
  addOfflineCustomSection,
  detectOfflineFeatures,
  detectOfflineSections,
  removeOfflineCustomSection,
  restyleOfflineAppHtml,
  toggleOfflineFeature,
} from '../utils/offlineCustomizerEngine';

interface OfflineInteractiveCustomizerProps {
  currentHtml: string;
  uiLang: UiLang;
  onUpdateHtml: (newHtml: string) => void;
  onToast: (msg: string) => void;
  className?: string;
  defaultExpanded?: boolean;
}

export const OfflineInteractiveCustomizer: React.FC<OfflineInteractiveCustomizerProps> = ({
  currentHtml,
  uiLang,
  onUpdateHtml,
  onToast,
  className = '',
  defaultExpanded = false,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [activeTab, setActiveTab] = useState<'features' | 'sections'>('features');

  // Custom section form fields
  const [newTitle, setNewTitle] = useState<string>('');
  const [newBody, setNewBody] = useState<string>('');
  const [newBtnLabel, setNewBtnLabel] = useState<string>('');

  const isAr = uiLang === 'ar' || uiLang === 'ur';

  // Detect currently active features & sections from HTML
  const activeFeatures = detectOfflineFeatures(currentHtml);
  const detectedSections = detectOfflineSections(currentHtml);

  const handleRestyle = () => {
    const res = restyleOfflineAppHtml(currentHtml, uiLang);
    onUpdateHtml(res.html);
    onToast(
      isAr
        ? `تم تحديث المظهر بالكامل إلى: ${res.paletteName}`
        : `Theme updated to: ${res.paletteName}`
    );
  };

  const handleToggleFeature = (id: OfflineFeatureId) => {
    const isNowActive = !activeFeatures[id];
    const updatedHtml = toggleOfflineFeature(currentHtml, id, isNowActive, uiLang);
    onUpdateHtml(updatedHtml);

    const feat = OFFLINE_FEATURES_LIST.find((f) => f.id === id);
    const title = isAr ? feat?.titleAr : feat?.titleEn;
    onToast(
      isNowActive
        ? isAr
          ? `تمت إضافة ${title} للتطبيق بنجاح!`
          : `Added ${title} to preview app!`
        : isAr
          ? `تمت إزالة ${title} من التطبيق.`
          : `Removed ${title} from preview app.`
    );
  };

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    const titleClean = newTitle.trim();
    const bodyClean = newBody.trim();
    if (!titleClean && !bodyClean) {
      onToast(isAr ? 'يرجى كتابة عنوان أو محتوى للقسم.' : 'Please enter title or body.');
      return;
    }

    const updated = addOfflineCustomSection(
      currentHtml,
      {
        title: titleClean,
        body: bodyClean,
        btnLabel: newBtnLabel.trim() || undefined,
      },
      isAr
    );

    onUpdateHtml(updated);
    setNewTitle('');
    setNewBody('');
    setNewBtnLabel('');
    onToast(isAr ? 'تمت إضافة القسم المخصص للتطبيق أوفلاين!' : 'Custom section added offline!');
  };

  const handleDeleteSection = (sectionId: string) => {
    const updated = removeOfflineCustomSection(currentHtml, sectionId);
    onUpdateHtml(updated);
    onToast(isAr ? 'تم حذف القسم بنجاح.' : 'Section removed.');
  };

  return (
    <div
      className={`w-full max-w-[340px] sm:max-w-md mx-auto rounded-3xl border border-indigo-500/35 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-xl transition-all duration-300 overflow-hidden ${className}`}
    >
      {/* Pull-up Bar / Interactive Header */}
      <button
        type="button"
        onClick={() => setIsExpanded((v) => !v)}
        className="w-full px-4 py-3 bg-gradient-to-r from-indigo-600/10 via-violet-600/10 to-emerald-600/10 hover:bg-indigo-500/15 flex items-center justify-between gap-2.5 text-start cursor-pointer transition-colors border-b border-indigo-500/20"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm shadow-indigo-500/30">
            <Sliders className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 flex-wrap">
              <ArrowUp className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>{isAr ? 'تخصيص التطبيق التجريبي' : 'Offline App Customizer'}</span>
              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                {isAr ? '100% أوفلاين' : '100% Offline'}
              </span>
            </div>
            <div className="text-[10.5px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
              {isAr
                ? 'إضافة / إزالة ميزات وتغيير الشكل والأقسام بدون إنترنت'
                : 'Toggle features, re-style & manage sections offline'}
            </div>
          </div>
        </div>

        <span className="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 transition-transform">
          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </span>
      </button>

      {/* Expandable Drawer Content */}
      {isExpanded && (
        <div className="p-3.5 sm:p-4 space-y-3.5 animate-fadeIn">
          {/* Main Action Bar: 1-Tap Re-Style Button & Offline Install */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="p-3 rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-indigo-500/5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                  <span>{isAr ? 'تغيير الهوية والشكل' : 'Randomize Style'}</span>
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                  {isAr ? 'توليد ألوان وتخطيط جديد' : 'Instant new palette'}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRestyle}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-bold shadow-sm active:scale-95 transition-transform cursor-pointer shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isAr ? 'تغيير' : 'Style'}</span>
              </button>
            </div>

            <div className="p-3 rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-emerald-500/5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                  {isAr ? 'تثبيت الهاتف أوفلاين' : 'Install Offline'}
                </div>
                <div className="text-[10px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                  {isAr ? 'تحميل التطبيق المستقل' : 'Standalone app'}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const evt = new CustomEvent('open_offline_install_modal');
                  window.dispatchEvent(evt);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-bold shadow-sm active:scale-95 transition-transform cursor-pointer shrink-0"
              >
                <ArrowDownToLine className="w-3.5 h-3.5" />
                <span>{isAr ? 'تحميل' : 'Install'}</span>
              </button>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('features')}
              className={`py-2 px-2.5 rounded-lg text-xs font-extrabold transition-all duration-200 cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'features'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? 'ميزات تفاعلية' : 'Live Features'}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('sections')}
              className={`py-2 px-2.5 rounded-lg text-xs font-extrabold transition-all duration-200 cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                activeTab === 'sections'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isAr
                  ? `أقسام مخصصة (${detectedSections.length})`
                  : `Sections (${detectedSections.length})`}
              </span>
            </button>
          </div>

          {/* TAB 1: Offline Feature Toggles */}
          {activeTab === 'features' && (
            <div className="space-y-2">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-1">
                {isAr
                  ? 'تفعيل أو إلغاء ميزات حقيقية تُضاف لكود التطبيق فوراً:'
                  : 'Toggle real interactive features injected directly into preview:'}
              </div>

              <div className="space-y-1.5 max-h-56 overflow-y-auto overscroll-contain pr-1">
                {OFFLINE_FEATURES_LIST.map((feat) => {
                  const isActive = activeFeatures[feat.id];
                  return (
                    <div
                      key={feat.id}
                      className={`p-2.5 rounded-xl border flex items-center justify-between gap-2.5 transition-all duration-200 ${
                        isActive
                          ? 'border-emerald-500/50 bg-emerald-50/60 dark:bg-emerald-950/20'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                            isActive
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                          dangerouslySetInnerHTML={{ __html: feat.iconSvg }}
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                            {isAr ? feat.titleAr : feat.titleEn}
                          </div>
                          <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                            {isAr ? feat.descAr : feat.descEn}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleToggleFeature(feat.id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 active:scale-95 cursor-pointer shrink-0 ${
                          isActive
                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                        }`}
                      >
                        {isActive ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                        <span>{isActive ? (isAr ? 'مفعّل' : 'Active') : isAr ? 'تفعيل' : 'Add'}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2: Add or Remove Custom Sections */}
          {activeTab === 'sections' && (
            <div className="space-y-3">
              {/* Add Section Form */}
              <form
                onSubmit={handleAddSection}
                className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 space-y-2"
              >
                <div className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                  {isAr ? 'إضافة قسم جديد للتطبيق أوفلاين:' : 'Add New Custom Section:'}
                </div>

                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={isAr ? 'عنوان القسم (مثال: عروض اليوم / نبذة عنّا)' : 'Section Title'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                />

                <textarea
                  rows={2}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder={
                    isAr ? 'محتوى وتفاصيل القسم...' : 'Section content and details...'
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500 resize-none"
                />

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newBtnLabel}
                    onChange={(e) => setNewBtnLabel(e.target.value)}
                    placeholder={isAr ? 'نص زر تفاعلي (اختياري)' : 'Button Label (optional)'}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                  />

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all active:scale-95 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAr ? 'إضافة القسم' : 'Add Section'}</span>
                  </button>
                </div>
              </form>

              {/* Detected Custom Sections List */}
              {detectedSections.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-1">
                    {isAr ? 'الأقسام المضافة حالياً (اضغط لحذفها):' : 'Custom sections in app:'}
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto overscroll-contain">
                    {detectedSections.map((sec) => (
                      <div
                        key={sec.id}
                        className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-bold text-slate-900 dark:text-slate-100 truncate">
                          {sec.title}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteSection(sec.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 text-[11px] font-bold transition-colors cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{isAr ? 'حذف' : 'Delete'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
