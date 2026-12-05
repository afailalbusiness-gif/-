import React, { useEffect, useRef, useState } from 'react';
import type { Compartment, Extension } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';
import type { SearchCursor as SearchCursorType } from '@codemirror/search';
import { useBodyScrollLock } from '../utils/scrollLock';
import {
  BookmarkCheck,
  ChevronDown,
  Code2,
  Copy,
  ClipboardPaste,
  ImagePlus,
  ListOrdered,
  Maximize2,
  Minimize2,
  Play,
  Plus,
  Redo2,
  Replace,
  Save,
  Search,
  Sparkles,
  Trash2,
  Undo2,
  Wand2,
  WrapText,
  X,
} from 'lucide-react';
import { ConsoleLogEntry, SourceLang } from '../types';

function toWesternDigits(val: string): string {
  return String(val || '')
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export interface SavedCodeSnippet {
  id: string;
  name: string;
  lang: SourceLang;
  code: string;
  createdAt: number;
}

const LS_SAVED_SNIPPETS_KEY = 'apk_studio_saved_code_snippets_v1';

function loadSavedSnippets(): SavedCodeSnippet[] {
  try {
    const raw = localStorage.getItem(LS_SAVED_SNIPPETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface CodeEditorPanelProps {
  value: string;
  onChange: (val: string) => void;
  sourceLang: SourceLang;
  isDark: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
  onRunPreview: () => void;
  logs: ConsoleLogEntry[];
  onClearLogs: () => void;
  onToast: (msg: string) => void;
  savedDrawerOpen?: boolean;
  onSavedDrawerOpenChange?: (open: boolean) => void;
  fullscreen?: boolean;
  onFullscreenChange?: (open: boolean) => void;
  labels: {
    title: string;
    controlLabel: string;
    openHint: string;
    closeHint: string;
    savedCodesBtn: string;
    savedDrawerTitle: string;
    savedNamePh: string;
    saveCurrentBtn: string;
    savedEmpty: string;
    insertCode: string;
    snippetSaved: string;
    snippetInserted: string;
    consoleTitle: string;
    findPh: string;
    replacePh: string;
    copied: string;
    pasted: string;
    beautify: string;
    snippet: string;
    embedAsset: string;
    assetEmbedded: string;
    find: string;
    wrap: string;
    copy: string;
    paste: string;
    clear: string;
    run: string;
  };
}

const CODE_SNIPPETS: Array<{ key: string; label: string; code: string }> = [
  {
    key: 'notif',
    label: 'Instant Notification',
    code: `\n<script>\nif(window.AndroidBridge && AndroidBridge.showNotification){\n  AndroidBridge.showNotification(101, "Alert", "Short msg", "Detailed big text notification body!");\n}\n</script>\n`,
  },
  {
    key: 'alarm',
    label: 'Scheduled Alarm (15s)',
    code: `\n<script>\nif(window.AndroidBridge && AndroidBridge.scheduleNotification){\n  AndroidBridge.scheduleNotification(102, "Reminder", "Scheduled alert fired!", 15);\n}\n</script>\n`,
  },
  {
    key: 'wakelock',
    label: 'WakeLock Background',
    code: `\n<script>\nif(window.AndroidBridge && AndroidBridge.startBackgroundMode){\n  AndroidBridge.startBackgroundMode("Background Service", "Tasks & audio remain active");\n}\n</script>\n`,
  },
  {
    key: 'caps',
    label: 'Caps + Vibrate',
    code: `\n<script>\nif(window.AndroidBridge){\n  var caps = JSON.parse(AndroidBridge.getCapabilities());\n  AndroidBridge.vibrate(35);\n  AndroidBridge.showToast("Ready: " + caps.packageId);\n}\n</script>\n`,
  },
  {
    key: 'glasscard',
    label: 'Glass Card UI',
    code: `\n<div style="background:rgba(255,255,255,.08);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.16);border-radius:16px;padding:16px;margin:12px 0;">\n  <h3 style="margin:0 0 6px;">Glass Card</h3>\n  <p style="margin:0;opacity:.8;font-size:13px;">Responsive commercial card ready for offline APK.</p>\n</div>\n`,
  },
  {
    key: 'storage',
    label: 'LocalStorage Save',
    code: `\n<script>\nfunction saveAppData(k, v){ localStorage.setItem(k, JSON.stringify(v)); }\nfunction loadAppData(k, d){ try{ return JSON.parse(localStorage.getItem(k)) || d; }catch(e){ return d; } }\n</script>\n`,
  },
];

const QUICK_SYMBOLS = ['<', '>', '/', '{', '}', '(', ')', ';', '=', '"', "'"];

interface LoadedCodeMirrorApi {
  EditorView: typeof EditorView;
  SearchCursor: typeof SearchCursorType;
  undo: (target: EditorView) => boolean;
  redo: (target: EditorView) => boolean;
  oneDark: Extension;
  getLangExtension: (lang: SourceLang) => Extension;
}

function compressImageFile(file: File, maxDim = 960, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read error'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Decode error'));
      img.onload = () => {
        const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function beautifyHtmlCode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || !trimmed.includes('<')) {
    return raw
      .split('\n')
      .map((line) => line.replace(/\s+$/g, ''))
      .join('\n');
  }
  const voids = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const tokens = trimmed.replace(/>\s+</g, '><').split(/(<[^>]+>)/g).filter(Boolean);
  let indent = 0;
  const out: string[] = [];
  for (const tok of tokens) {
    if (tok.startsWith('</')) {
      indent = Math.max(0, indent - 1);
      out.push('  '.repeat(indent) + tok.trim());
    } else if (tok.startsWith('<')) {
      const tagMatch = tok.match(/^<([a-zA-Z0-9-]+)/);
      const tagName = tagMatch ? tagMatch[1].toLowerCase() : '';
      const selfClose = tok.endsWith('/>') || tok.startsWith('<!') || voids.has(tagName);
      out.push('  '.repeat(indent) + tok.trim());
      if (!selfClose && !tok.includes('</')) indent++;
    } else {
      const text = tok.trim();
      if (text) out.push('  '.repeat(indent) + text);
    }
  }
  return out.join('\n');
}

export const CodeEditorPanel: React.FC<CodeEditorPanelProps> = ({
  value,
  onChange,
  sourceLang,
  isDark,
  isOpen,
  onToggleOpen,
  onRunPreview,
  logs,
  onClearLogs,
  onToast,
  savedDrawerOpen: controlledSavedOpen,
  onSavedDrawerOpenChange,
  fullscreen: controlledFullscreen,
  onFullscreenChange,
  labels,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const cmApiRef = useRef<LoadedCodeMirrorApi | null>(null);
  const assetInputRef = useRef<HTMLInputElement | null>(null);
  const langComp = useRef<Compartment | null>(null);
  const themeComp = useRef<Compartment | null>(null);
  const wrapComp = useRef<Compartment | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [wrap, setWrap] = useState(true);
  const [cmLoading, setCmLoading] = useState(false);
  const latestValueRef = useRef(value);
  const latestSourceLangRef = useRef(sourceLang);
  const latestIsDarkRef = useRef(isDark);
  const latestWrapRef = useRef(wrap);
  latestValueRef.current = value;
  latestSourceLangRef.current = sourceLang;
  latestIsDarkRef.current = isDark;
  latestWrapRef.current = wrap;

  const [internalFullscreen, setInternalFullscreen] = useState(false);
  const fullscreen = controlledFullscreen !== undefined ? controlledFullscreen : internalFullscreen;
  const setFullscreen = (updater: boolean | ((prev: boolean) => boolean)) => {
    const next = typeof updater === 'function' ? updater(fullscreen) : updater;
    if (onFullscreenChange) onFullscreenChange(next);
    else setInternalFullscreen(next);
  };

  const [internalSavedOpen, setInternalSavedOpen] = useState(false);
  const savedDrawerOpen = controlledSavedOpen !== undefined ? controlledSavedOpen : internalSavedOpen;
  const setSavedDrawerOpen = (next: boolean) => {
    if (onSavedDrawerOpenChange) onSavedDrawerOpenChange(next);
    else setInternalSavedOpen(next);
  };

  const [savedSnippets, setSavedSnippets] = useState<SavedCodeSnippet[]>(loadSavedSnippets);
  const [snippetNameInput, setSnippetNameInput] = useState('');
  const [saveButtonState, setSaveButtonState] = useState<'idle' | 'saved'>('idle');

  const handleQuickSaveCurrentCode = () => {
    if (!value.trim()) return;
    const name = `Snippet ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const item: SavedCodeSnippet = {
      id: `snip_${Date.now()}`,
      name,
      lang: sourceLang,
      code: value,
      createdAt: Date.now(),
    };
    const next = [item, ...savedSnippets].slice(0, 50);
    setSavedSnippets(next);
    try {
      localStorage.setItem(LS_SAVED_SNIPPETS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    setSaveButtonState('saved');
    onToast(labels.snippetSaved || 'Snippet saved!');
    setTimeout(() => {
      setSaveButtonState('idle');
    }, 2000);
  };

  const [showFind, setShowFind] = useState(false);
  const [showSnippets, setShowSnippets] = useState(false);
  const [findQuery, setFindQuery] = useState('');
  const [replaceQuery, setReplaceQuery] = useState('');
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [cursorInfo, setCursorInfo] = useState({ line: 1, col: 1 });
  const [pasteModalOpen, setPasteModalOpen] = useState(false);
  const [pasteDraft, setPasteDraft] = useState('');
  const [pasteMode, setPasteMode] = useState<'cursor' | 'line' | 'replace'>('cursor');
  const [pasteTargetLine, setPasteTargetLine] = useState('1');
  const savedSelRef = useRef<{ from: number; to: number; line: number }>({
    from: 0,
    to: 0,
    line: 1,
  });

  // Smart Range & Code Replacer state (collapsed by default)
  const [smartBarOpen, setSmartBarOpen] = useState(false);
  const [smartMode, setSmartMode] = useState<'lines' | 'snippet'>('lines');
  const [rangeFromLine, setRangeFromLine] = useState('1');
  const [rangeToLine, setRangeToLine] = useState('1');
  const [targetSnippet, setTargetSnippet] = useState('');
  const [replacementCode, setReplacementCode] = useState('');
  const [smartUndoStack, setSmartUndoStack] = useState<string[]>([]);
  const [deleteConfirmArmed, setDeleteConfirmArmed] = useState(false);
  const deleteTimerRef = useRef<number | null>(null);

  useBodyScrollLock(fullscreen || savedDrawerOpen || pasteModalOpen);

  useEffect(() => {
    return () => {
      if (deleteTimerRef.current) {
        window.clearTimeout(deleteTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setDeleteConfirmArmed(false);
    if (deleteTimerRef.current) {
      window.clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }
  }, [smartMode, rangeFromLine, rangeToLine, targetSnippet]);

  useEffect(() => {
    if (!isOpen || !hostRef.current) return;
    let cancelled = false;
    setCmLoading(true);

    Promise.all([
      import('@codemirror/state'),
      import('@codemirror/view'),
      import('codemirror'),
      import('@codemirror/commands'),
      import('@codemirror/search'),
      import('@codemirror/lang-html'),
      import('@codemirror/lang-javascript'),
      import('@codemirror/lang-python'),
      import('@codemirror/lang-markdown'),
      import('@codemirror/theme-one-dark'),
    ])
      .then(
        ([
          stateMod,
          viewMod,
          cmMod,
          cmdMod,
          searchMod,
          htmlMod,
          jsMod,
          pyMod,
          mdMod,
          darkMod,
        ]) => {
          if (cancelled || !hostRef.current) return;

          const getLangExtension = (lang: SourceLang): Extension => {
            if (lang === 'js') return jsMod.javascript();
            if (lang === 'py') return pyMod.python();
            if (lang === 'md') return mdMod.markdown();
            return htmlMod.html();
          };

          cmApiRef.current = {
            EditorView: viewMod.EditorView,
            SearchCursor: searchMod.SearchCursor,
            undo: cmdMod.undo,
            redo: cmdMod.redo,
            oneDark: darkMod.oneDark,
            getLangExtension,
          };

          langComp.current = new stateMod.Compartment();
          themeComp.current = new stateMod.Compartment();
          wrapComp.current = new stateMod.Compartment();

          const updateListener = viewMod.EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              onChangeRef.current(update.state.doc.toString());
            }
            if (update.selectionSet || update.docChanged || update.focusChanged) {
              const head = update.state.selection.main.head;
              const ln = update.state.doc.lineAt(head);
              setCursorInfo({ line: ln.number, col: head - ln.from + 1 });
              if (update.view.hasFocus && typeof window !== 'undefined' && window.visualViewport) {
                const vv = window.visualViewport;
                const kbGap = window.innerHeight - (vv.height + vv.offsetTop);
                if (kbGap > 90) {
                  requestAnimationFrame(() => {
                    try {
                      const coords = update.view.coordsAtPos(head);
                      if (!coords) return;
                      const safeBottom = vv.offsetTop + vv.height - 28;
                      const safeTop = vv.offsetTop + 72;
                      if (coords.bottom > safeBottom) {
                        window.scrollBy({ top: coords.bottom - safeBottom, behavior: 'smooth' });
                      } else if (coords.top < safeTop) {
                        window.scrollBy({ top: coords.top - safeTop, behavior: 'smooth' });
                      }
                    } catch {
                      // ignore coordinate calculation edge errors
                    }
                  });
                }
              }
            }
          });

          const state = stateMod.EditorState.create({
            doc: latestValueRef.current,
            extensions: [
              cmMod.basicSetup,
              viewMod.keymap.of([cmdMod.indentWithTab]),
              langComp.current.of(getLangExtension(latestSourceLangRef.current)),
              themeComp.current.of(latestIsDarkRef.current ? darkMod.oneDark : []),
              wrapComp.current.of(latestWrapRef.current ? viewMod.EditorView.lineWrapping : []),
              updateListener,
            ],
          });

          const view = new viewMod.EditorView({ state, parent: hostRef.current });
          viewRef.current = view;
          setCmLoading(false);
        }
      )
      .catch(() => {
        if (!cancelled) setCmLoading(false);
      });

    return () => {
      cancelled = true;
      if (viewRef.current) {
        viewRef.current.destroy();
        viewRef.current = null;
      }
    };
  }, [isOpen]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  useEffect(() => {
    const view = viewRef.current;
    const api = cmApiRef.current;
    if (!view || !api || !langComp.current) return;
    view.dispatch({
      effects: langComp.current.reconfigure(api.getLangExtension(sourceLang)),
    });
  }, [sourceLang]);

  useEffect(() => {
    const view = viewRef.current;
    const api = cmApiRef.current;
    if (!view || !api || !themeComp.current) return;
    view.dispatch({
      effects: themeComp.current.reconfigure(isDark ? api.oneDark : []),
    });
  }, [isDark]);

  useEffect(() => {
    const view = viewRef.current;
    const api = cmApiRef.current;
    if (!view || !api || !wrapComp.current) return;
    view.dispatch({
      effects: wrapComp.current.reconfigure(wrap ? api.EditorView.lineWrapping : []),
    });
  }, [wrap]);

  useEffect(() => {
    if (logs.some((l) => l.level === 'error')) {
      setConsoleOpen(true);
    }
  }, [logs]);

  const insertAtCursor = (txt: string) => {
    const view = viewRef.current;
    if (!view) {
      onChange(value + txt);
      return;
    }
    const sel = view.state.selection.main;
    view.dispatch({
      changes: { from: sel.from, to: sel.to, insert: txt },
      selection: { anchor: sel.from + txt.length },
      scrollIntoView: true,
    });
    view.focus();
  };

  const handleFindNext = (forward: boolean) => {
    const view = viewRef.current;
    const api = cmApiRef.current;
    if (!view || !api || !findQuery) return;
    const doc = view.state.doc;
    const lower = (s: string) => s.toLowerCase();
    const sel = view.state.selection.main;
    const SearchCursorCtor = api.SearchCursor;

    if (forward) {
      let cur = new SearchCursorCtor(doc, findQuery, sel.to, doc.length, lower);
      if (!cur.next().done) {
        view.dispatch({ selection: { anchor: cur.value.from, head: cur.value.to }, scrollIntoView: true });
        return;
      }
      cur = new SearchCursorCtor(doc, findQuery, 0, doc.length, lower);
      if (!cur.next().done) {
        view.dispatch({ selection: { anchor: cur.value.from, head: cur.value.to }, scrollIntoView: true });
      }
    } else {
      const all: Array<{ from: number; to: number }> = [];
      const cur = new SearchCursorCtor(doc, findQuery, 0, doc.length, lower);
      while (!cur.next().done) {
        all.push({ from: cur.value.from, to: cur.value.to });
      }
      const prev = [...all].reverse().find((m) => m.to <= sel.from) || all[all.length - 1];
      if (prev) {
        view.dispatch({ selection: { anchor: prev.from, head: prev.to }, scrollIntoView: true });
      }
    }
  };

  const handleReplaceOne = () => {
    const view = viewRef.current;
    if (!view || !findQuery) return;
    const sel = view.state.selection.main;
    const selectedText = view.state.sliceDoc(sel.from, sel.to);
    if (selectedText.toLowerCase() === findQuery.toLowerCase()) {
      view.dispatch({
        changes: { from: sel.from, to: sel.to, insert: replaceQuery },
        selection: { anchor: sel.from, head: sel.from + replaceQuery.length },
      });
    }
    handleFindNext(true);
  };

  const handleReplaceAll = () => {
    const view = viewRef.current;
    const api = cmApiRef.current;
    if (!view || !api || !findQuery) return;
    const doc = view.state.doc;
    const cur = new api.SearchCursor(doc, findQuery, 0, doc.length, (s) => s.toLowerCase());
    const changes: Array<{ from: number; to: number; insert: string }> = [];
    while (!cur.next().done) {
      changes.push({ from: cur.value.from, to: cur.value.to, insert: replaceQuery });
    }
    if (changes.length > 0) {
      view.dispatch({ changes });
    }
  };

  const handleBeautify = () => {
    onChange(beautifyHtmlCode(value));
    onToast('Formatted');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      onToast(labels.copied);
    } catch {
      // ignore
    }
  };

  const handlePaste = async () => {
    const view = viewRef.current;
    if (view) {
      const sel = view.state.selection.main;
      const ln = view.state.doc.lineAt(sel.from).number;
      savedSelRef.current = { from: sel.from, to: sel.to, line: ln };
      setPasteTargetLine(String(ln));
    } else {
      savedSelRef.current = { from: value.length, to: value.length, line: cursorInfo.line };
      setPasteTargetLine(String(cursorInfo.line));
    }

    try {
      if (navigator.clipboard?.readText) {
        const txt = await navigator.clipboard.readText();
        if (txt && txt.length > 0) {
          const v = viewRef.current;
          const saved = savedSelRef.current;
          if (v) {
            v.dispatch({
              changes: { from: saved.from, to: saved.to, insert: txt },
              selection: { anchor: saved.from + txt.length },
              scrollIntoView: true,
            });
            v.focus();
          } else {
            onChange(value.slice(0, saved.from) + txt + value.slice(saved.to));
          }
          onToast(`${labels.pasted} (Ln ${saved.line})`);
          return;
        }
      }
    } catch {
      // Clipboard API blocked or unavailable (e.g. Android WebView) -> open fallback modal
    }

    setPasteDraft('');
    setPasteMode('cursor');
    setPasteModalOpen(true);
  };

  const applyPasteModal = () => {
    const txt = pasteDraft;
    if (!txt) {
      setPasteModalOpen(false);
      return;
    }

    const view = viewRef.current;
    if (pasteMode === 'replace') {
      onChange(txt);
      if (view) {
        view.dispatch({
          changes: { from: 0, to: view.state.doc.length, insert: txt },
          selection: { anchor: txt.length },
          scrollIntoView: true,
        });
        view.focus();
      }
      setPasteModalOpen(false);
      setPasteDraft('');
      onToast(labels.pasted);
      return;
    }

    if (pasteMode === 'line') {
      const targetLineNum = Math.max(1, parseInt(pasteTargetLine, 10) || 1);
      if (view) {
        const totalLines = view.state.doc.lines;
        const clamped = Math.min(totalLines, targetLineNum);
        const lineObj = view.state.doc.line(clamped);
        const insertStr = txt.endsWith('\n') ? txt : `${txt}\n`;
        view.dispatch({
          changes: { from: lineObj.from, to: lineObj.from, insert: insertStr },
          selection: { anchor: lineObj.from + insertStr.length },
          scrollIntoView: true,
        });
        view.focus();
      } else {
        const lines = value.split('\n');
        const idx = Math.min(lines.length, targetLineNum - 1);
        lines.splice(idx, 0, txt);
        onChange(lines.join('\n'));
      }
      setPasteModalOpen(false);
      setPasteDraft('');
      onToast(`${labels.pasted} (Ln ${targetLineNum})`);
      return;
    }

    // Default: exact saved cursor position
    const saved = savedSelRef.current;
    if (view) {
      const docLen = view.state.doc.length;
      const from = Math.max(0, Math.min(docLen, saved.from));
      const to = Math.max(from, Math.min(docLen, saved.to));
      view.dispatch({
        changes: { from, to, insert: txt },
        selection: { anchor: from + txt.length },
        scrollIntoView: true,
      });
      view.focus();
    } else {
      onChange(value.slice(0, saved.from) + txt + value.slice(saved.to));
    }
    setPasteModalOpen(false);
    setPasteDraft('');
    onToast(`${labels.pasted} (Ln ${saved.line})`);
  };

  const handleAssetEmbed = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      if (f.type.startsWith('image/')) {
        const dataUrl = await compressImageFile(f);
        const cleanName = f.name.replace(/"/g, '');
        insertAtCursor(`\n<img src="${dataUrl}" alt="${cleanName}" style="max-width:100%;border-radius:12px;" />\n`);
        onToast(labels.assetEmbedded);
      } else if (f.type.startsWith('audio/')) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => resolve(String(fr.result || ''));
          fr.onerror = () => reject(new Error('Audio read failed'));
          fr.readAsDataURL(f);
        });
        insertAtCursor(`\n<audio controls src="${dataUrl}" style="width:100%;margin:8px 0;"></audio>\n`);
        onToast(labels.assetEmbedded);
      }
    } catch {
      // ignore read/decode error
    }
    e.target.value = '';
  };

  const persistSnippets = (next: SavedCodeSnippet[]) => {
    setSavedSnippets(next);
    try {
      localStorage.setItem(LS_SAVED_SNIPPETS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleSaveCurrentSnippet = () => {
    if (!value.trim()) return;
    const label =
      snippetNameInput.trim() ||
      `${sourceLang.toUpperCase()} #${savedSnippets.length + 1} (${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })})`;
    const item: SavedCodeSnippet = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: label,
      lang: sourceLang,
      code: value,
      createdAt: Date.now(),
    };
    persistSnippets([item, ...savedSnippets]);
    setSnippetNameInput('');
    onToast(labels.snippetSaved);
  };

  const handleInsertSavedSnippet = (item: SavedCodeSnippet) => {
    onChange(item.code);
    if (!isOpen) onToggleOpen();
    setSavedDrawerOpen(false);
    onToast(labels.snippetInserted);
  };

  const handleCopySavedSnippet = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      onToast(labels.copied);
    } catch {
      // ignore
    }
  };

  const handleDeleteSavedSnippet = (id: string) => {
    persistSnippets(savedSnippets.filter((s) => s.id !== id));
  };

  const applySmartCodeMutation = (nextCode: string, scrollLine?: number) => {
    setSmartUndoStack((prev) => [...prev.slice(-19), value]);
    const view = viewRef.current;
    if (view) {
      const targetLine = Math.max(1, Math.min(nextCode.split('\n').length, scrollLine || 1));
      const approxPos = nextCode
        .split('\n')
        .slice(0, targetLine - 1)
        .reduce((acc, l) => acc + l.length + 1, 0);
      const clampedPos = Math.min(approxPos, nextCode.length);
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: nextCode },
        selection: { anchor: clampedPos },
        scrollIntoView: true,
      });
    } else {
      onChange(nextCode);
    }
  };

  const handleSmartReplace = () => {
    setDeleteConfirmArmed(false);
    if (deleteTimerRef.current) {
      window.clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }

    if (smartMode === 'lines') {
      const lines = value.split('\n');
      const total = lines.length;
      const from = parseInt(toWesternDigits(rangeFromLine), 10);
      const to = parseInt(toWesternDigits(rangeToLine), 10);
      if (!from || !to || from < 1 || to < from) {
        onToast('يرجى إدخال نطاق أسطر صحيح (من سطر ≤ إلى سطر)');
        return;
      }
      if (from > total) {
        onToast(`رقم السطر (${from}) يتجاوز إجمالي الأسطر (${total})`);
        return;
      }
      const clampedTo = Math.min(to, total);
      const replacementLines = replacementCode.split('\n');
      const nextLines = [...lines.slice(0, from - 1), ...replacementLines, ...lines.slice(clampedTo)];
      applySmartCodeMutation(nextLines.join('\n'), from);
      onToast(`تم استبدال الأسطر ${from}–${clampedTo} وتحديث المعاينة`);
      return;
    }

    if (!targetSnippet) {
      onToast('أدخل الكود أو النص المطلوب البحث عنه أولاً');
      return;
    }
    if (!value.includes(targetSnippet)) {
      onToast('الكود المطلوب استبداله غير موجود في المحرر');
      return;
    }
    const occurrences = value.split(targetSnippet).length - 1;
    const nextCode = value.split(targetSnippet).join(replacementCode);
    applySmartCodeMutation(nextCode);
    onToast(`تم استبدال الكود (${occurrences}) وتحديث المعاينة`);
  };

  const handleSmartDelete = () => {
    if (smartMode === 'lines') {
      const lines = value.split('\n');
      const total = lines.length;
      const from = parseInt(toWesternDigits(rangeFromLine), 10);
      const to = parseInt(toWesternDigits(rangeToLine), 10);
      if (!from || !to || from < 1 || to < from || from > total) {
        onToast(`نطاق الأسطر غير صالح (الإجمالي: ${total})`);
        return;
      }
    } else {
      if (!targetSnippet) {
        onToast('أدخل الكود المطلوب حذفه أولاً');
        return;
      }
      if (!value.includes(targetSnippet)) {
        onToast('الكود المطلوب حذفه غير موجود في المحرر');
        return;
      }
    }

    if (!deleteConfirmArmed) {
      setDeleteConfirmArmed(true);
      if (deleteTimerRef.current) window.clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = window.setTimeout(() => {
        setDeleteConfirmArmed(false);
        deleteTimerRef.current = null;
      }, 3000);
      return;
    }

    if (deleteTimerRef.current) {
      window.clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }
    setDeleteConfirmArmed(false);

    if (smartMode === 'lines') {
      const lines = value.split('\n');
      const total = lines.length;
      const from = parseInt(toWesternDigits(rangeFromLine), 10);
      const clampedTo = Math.min(parseInt(toWesternDigits(rangeToLine), 10), total);
      const nextLines = [...lines.slice(0, from - 1), ...lines.slice(clampedTo)];
      applySmartCodeMutation(nextLines.join('\n'), Math.max(1, from - 1));
      onToast(`تم حذف الأسطر ${from}–${clampedTo}`);
      return;
    }

    const occurrences = value.split(targetSnippet).length - 1;
    const nextCode = value.split(targetSnippet).join('');
    applySmartCodeMutation(nextCode);
    onToast(`تم حذف الكود (${occurrences}) بنجاح`);
  };

  const handleSmartUndo = () => {
    if (smartUndoStack.length === 0) return;
    if (deleteTimerRef.current) {
      window.clearTimeout(deleteTimerRef.current);
      deleteTimerRef.current = null;
    }
    setDeleteConfirmArmed(false);
    const prevSnapshot = smartUndoStack[smartUndoStack.length - 1];
    setSmartUndoStack((prev) => prev.slice(0, -1));
    const view = viewRef.current;
    if (view) {
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: prevSnapshot },
        scrollIntoView: true,
      });
    } else {
      onChange(prevSnapshot);
    }
    onToast('تم التراجع عن آخر تعديل وإعادة الكود السابق');
  };

  const lineCount = value ? value.split('\n').length : 0;
  const snippetMatchCount =
    smartMode === 'snippet' && targetSnippet ? value.split(targetSnippet).length - 1 : 0;

  return (
    <div className="mt-3">
      <input
        ref={assetInputRef}
        type="file"
        accept="image/*,audio/*"
        onChange={handleAssetEmbed}
        className="opacity-0 w-0 h-0 absolute pointer-events-none"
      />

      {/* 2-Button Code Control Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          type="button"
          data-tour-no-auto="true"
          onClick={onToggleOpen}
          className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
            isOpen
              ? 'border-indigo-500/60 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
              : 'border-slate-200 dark:border-slate-800 bg-slate-100/85 dark:bg-slate-900/75 text-slate-900 dark:text-slate-100 hover:border-indigo-500/60'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Code2 className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span>{labels.controlLabel}</span>
          </span>
          <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-white/80 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700/70 shrink-0">
            {isOpen ? labels.closeHint : labels.openHint}
          </span>
        </button>

        <button
          type="button"
          data-tour-no-auto="true"
          onClick={() => setSavedDrawerOpen(true)}
          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/85 dark:bg-slate-900/75 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 hover:border-emerald-500/60 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <BookmarkCheck className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{labels.savedCodesBtn}</span>
          </span>
          <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 tabular-nums shrink-0">
            {savedSnippets.length}
          </span>
        </button>
      </div>

      {/* Saved Code Vault Drawer / Modal */}
      {savedDrawerOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-end sm:items-center justify-center bg-slate-950/75 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setSavedDrawerOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg max-h-[86dvh] rounded-t-3xl sm:rounded-3xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-950/60">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <BookmarkCheck className="w-4 h-4" />
                </span>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  {labels.savedDrawerTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSavedDrawerOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-rose-500 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Save Current Code Bar */}
            <div className="p-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={snippetNameInput}
                  onChange={(e) => setSnippetNameInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveCurrentSnippet()}
                  placeholder={labels.savedNamePh}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={handleSaveCurrentSnippet}
                  disabled={!value.trim()}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-extrabold transition-colors cursor-pointer shrink-0"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{labels.saveCurrentBtn}</span>
                </button>
              </div>
            </div>

            {/* Saved Snippets List */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-3.5 space-y-2.5">
              {savedSnippets.length === 0 ? (
                <div className="py-8 px-4 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {labels.savedEmpty}
                </div>
              ) : (
                savedSnippets.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white break-words">
                          {item.name}
                        </div>
                        <div className="text-[10.5px] text-slate-500 dark:text-slate-400 font-mono mt-0.5 tabular-nums">
                          {item.lang.toUpperCase()} · {item.code.split('\n').length} ln · {item.code.length} chars
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSavedSnippet(item.id)}
                        aria-label="Delete"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <pre
                      dir="ltr"
                      className="text-[10.5px] font-mono bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-2 max-h-20 overflow-hidden text-slate-600 dark:text-slate-300 text-left whitespace-pre-wrap break-all"
                    >
                      {item.code.slice(0, 180)}
                      {item.code.length > 180 ? '...' : ''}
                    </pre>

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopySavedSnippet(item.code)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{labels.copy}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleInsertSavedSnippet(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-extrabold cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{labels.insertCode}</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Smart Multiline Paste Fallback Modal */}
      {pasteModalOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center bg-slate-950/80 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setPasteModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-slate-700 bg-slate-900 text-slate-100 shadow-2xl flex flex-col overflow-hidden"
          >
            <div className="px-4 py-3.5 border-b border-slate-800 flex items-center justify-between gap-2 bg-slate-950/70">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <ClipboardPaste className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold text-white truncate">
                    {labels.paste} (Ln {savedSelRef.current.line})
                  </h3>
                  <p className="text-[11px] text-slate-400 truncate">
                    <bdi>إدراج في موضع المؤشر، سطر محدد، أو استبدال كامل</bdi>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPasteModalOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-xl border border-slate-700 bg-slate-800 text-slate-400 hover:text-rose-400 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setPasteMode('cursor')}
                  className={`py-2 px-2 rounded-lg transition-colors cursor-pointer ${
                    pasteMode === 'cursor'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  المؤشر (Ln {savedSelRef.current.line})
                </button>
                <button
                  type="button"
                  onClick={() => setPasteMode('line')}
                  className={`py-2 px-2 rounded-lg transition-colors cursor-pointer ${
                    pasteMode === 'line'
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  سطر محدد
                </button>
                <button
                  type="button"
                  onClick={() => setPasteMode('replace')}
                  className={`py-2 px-2 rounded-lg transition-colors cursor-pointer ${
                    pasteMode === 'replace'
                      ? 'bg-rose-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  استبدال كامل
                </button>
              </div>

              {pasteMode === 'line' && (
                <div className="flex items-center gap-2 text-xs">
                  <label className="text-slate-300 font-semibold shrink-0">
                    رقم السطر (Line #):
                  </label>
                  <input
                    type="number"
                    min={1}
                    dir="ltr"
                    value={pasteTargetLine}
                    onChange={(e) => setPasteTargetLine(e.target.value)}
                    style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                    className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-white font-mono text-xs outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <textarea
                rows={7}
                dir="ltr"
                value={pasteDraft}
                onChange={(e) => setPasteDraft(e.target.value)}
                placeholder="<div class='card'>...</div>"
                style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                className="w-full p-3 rounded-xl border border-slate-700 bg-slate-950 text-slate-100 font-mono text-xs outline-none focus:border-indigo-500 resize-y"
                autoFocus
              />

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPasteModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 text-xs font-bold cursor-pointer hover:bg-slate-700"
                >
                  إلغاء / Cancel
                </button>
                <button
                  type="button"
                  onClick={applyPasteModal}
                  disabled={!pasteDraft}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-extrabold cursor-pointer"
                >
                  {pasteMode === 'replace'
                    ? 'استبدال الكود'
                    : pasteMode === 'line'
                      ? `إدراج في السطر ${pasteTargetLine || '1'}`
                      : `إدراج عند المؤشر (Ln ${savedSelRef.current.line})`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isOpen && (
        <div
          dir="ltr"
          className={
            fullscreen
              ? 'fixed inset-0 z-50 flex flex-col bg-slate-950 text-slate-100'
              : 'mt-2.5 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-950'
          }
        >
          {/* Main IDE Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-2 bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-tour-no-auto="true"
                onClick={() => setShowFind((s) => !s)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors shrink-0 cursor-pointer ${
                  showFind
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-500'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>{labels.find}</span>
              </button>
              <button
                type="button"
                data-tour-no-auto="true"
                onClick={() => setShowSnippets((s) => !s)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors shrink-0 cursor-pointer ${
                  showSnippets
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-500'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{labels.snippet}</span>
              </button>
              <button
                type="button"
                data-tour-file-trigger="true"
                onClick={() => assetInputRef.current?.click()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 border-slate-200 dark:border-slate-700 hover:border-emerald-500 transition-colors shrink-0 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" />
                <span>{labels.embedAsset}</span>
              </button>
              <button
                type="button"
                onClick={handleBeautify}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition-colors shrink-0 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>{labels.beautify}</span>
              </button>
              <button
                type="button"
                onClick={() => setWrap((w) => !w)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors shrink-0 cursor-pointer ${
                  wrap
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-500'
                }`}
              >
                <WrapText className="w-3.5 h-3.5" />
                <span>{labels.wrap}</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition-colors shrink-0 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{labels.copy}</span>
              </button>
              <button
                type="button"
                onClick={handlePaste}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition-colors shrink-0 cursor-pointer"
              >
                <ClipboardPaste className="w-3.5 h-3.5" />
                <span>{labels.paste}</span>
              </button>
              <button
                type="button"
                onClick={() => onChange('')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 border-slate-200 dark:border-slate-700 hover:border-rose-500 transition-colors shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{labels.clear}</span>
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleQuickSaveCurrentCode}
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold transition-colors shrink-0 cursor-pointer ${
                  saveButtonState === 'saved'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                }`}
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saveButtonState === 'saved' ? '✓ تم الحفظ' : 'حفظ الكود'}</span>
              </button>
              <button
                type="button"
                onClick={onRunPreview}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-colors shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{labels.run}</span>
              </button>
              <button
                type="button"
                onClick={() => setFullscreen((f) => !f)}
                className="inline-flex items-center justify-center p-1.5 rounded-lg border bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-indigo-500 transition-colors cursor-pointer"
                aria-label="Toggle editor fullscreen"
              >
                {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Mobile Quick-Symbol Touch Bar */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-50 dark:bg-slate-900/75 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
            {QUICK_SYMBOLS.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => insertAtCursor(sym)}
                className="h-7 min-w-[30px] px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-indigo-500 shrink-0 cursor-pointer"
              >
                {sym}
              </button>
            ))}
            <button
              type="button"
              onClick={() => viewRef.current && cmApiRef.current?.undo(viewRef.current)}
              aria-label="Undo"
              className="h-7 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500 shrink-0 cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold"
            >
              <Undo2 className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => viewRef.current && cmApiRef.current?.redo(viewRef.current)}
              aria-label="Redo"
              className="h-7 px-2 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500 shrink-0 cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold"
            >
              <Redo2 className="w-3 h-3" />
            </button>
          </div>

          {/* Smart Android Bridge Snippets Drawer */}
          {showSnippets && (
            <div className="flex flex-wrap gap-1.5 px-2.5 py-2 bg-indigo-50/70 dark:bg-indigo-950/35 border-b border-indigo-200 dark:border-indigo-900/60">
              {CODE_SNIPPETS.map((sn) => (
                <button
                  key={sn.key}
                  type="button"
                  onClick={() => {
                    insertAtCursor(sn.code);
                    setShowSnippets(false);
                    onToast(`${sn.label} inserted`);
                  }}
                  className="px-2.5 py-1 rounded-lg border border-indigo-300/60 dark:border-indigo-700/60 bg-white dark:bg-slate-900 text-[11.5px] font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white transition-colors cursor-pointer"
                >
                  + {sn.label}
                </button>
              ))}
            </div>
          )}

          {/* Find & Replace */}
          {showFind && (
            <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800">
              <input
                type="text"
                value={findQuery}
                onChange={(e) => setFindQuery(e.target.value)}
                placeholder={labels.findPh}
                className="flex-1 min-w-[120px] px-2.5 py-1 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={replaceQuery}
                onChange={(e) => setReplaceQuery(e.target.value)}
                placeholder={labels.replacePh}
                className="flex-1 min-w-[120px] px-2.5 py-1 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="button"
                onClick={() => handleFindNext(false)}
                className="px-2 py-1 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Prev
              </button>
              <button
                type="button"
                onClick={() => handleFindNext(true)}
                className="px-2 py-1 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Next
              </button>
              <button
                type="button"
                onClick={handleReplaceOne}
                className="px-2 py-1 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={handleReplaceAll}
                className="px-2 py-1 text-xs font-medium rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setShowFind(false)}
                className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                aria-label="Close find bar"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Smart Range & Code Replacer Toolbar (Collapsed by default into a 34px compact bar) */}
          <div
            dir="rtl"
            className="bg-slate-900 text-slate-100 border-b border-slate-800 px-3 h-[34px] flex items-center justify-between gap-2 overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setSmartBarOpen((v) => !v)}
              className="flex-1 min-w-0 flex items-center justify-between gap-2 text-start cursor-pointer hover:opacity-90 select-none"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Replace className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="text-xs font-extrabold text-indigo-300 truncate">
                  أداة التحرير والاستبدال الذكي
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[10.5px] font-bold text-emerald-300 tabular-nums shrink-0">
                  <ListOrdered className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>{lineCount} سطر</span>
                </span>
              </div>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
                  smartBarOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {smartBarOpen && (
            <div
              dir="rtl"
              className="bg-slate-900 text-slate-100 border-b border-slate-800 px-3 py-2.5 space-y-2 animate-fadeIn"
            >
              <div className="flex flex-wrap items-center justify-end gap-2">
                <div className="inline-flex p-0.5 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setSmartMode('lines')}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      smartMode === 'lines'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    نطاق الأسطر (من - إلى)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSmartMode('snippet')}
                    className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                      smartMode === 'snippet'
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    استبدال/حذف كود محدد
                  </button>
                </div>
              </div>

              <div className="space-y-2 pt-0.5">
                {smartMode === 'lines' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        من سطر
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        lang="en"
                        dir="ltr"
                        value={rangeFromLine}
                        onChange={(e) =>
                          setRangeFromLine(toWesternDigits(e.target.value).replace(/[^0-9]/g, ''))
                        }
                        placeholder="1"
                        style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-white font-mono text-xs tabular-nums focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-400 mb-1">
                        إلى سطر
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        lang="en"
                        dir="ltr"
                        value={rangeToLine}
                        onChange={(e) =>
                          setRangeToLine(toWesternDigits(e.target.value).replace(/[^0-9]/g, ''))
                        }
                        placeholder={String(Math.max(1, lineCount))}
                        style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-white font-mono text-xs tabular-nums focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                    <div className="sm:col-span-8">
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-slate-400">
                          الكود البديل
                        </label>
                        {replacementCode && (
                          <button
                            type="button"
                            onClick={() => setReplacementCode('')}
                            className="text-[10.5px] font-semibold text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            مسح
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        dir="ltr"
                        value={replacementCode}
                        onChange={(e) => setReplacementCode(e.target.value)}
                        placeholder="<div>الكود الجديد هنا...</div>"
                        style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-slate-100 font-mono text-xs focus:outline-none focus:border-indigo-500 resize-y"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-slate-400">
                          الكود / النص القديم
                        </label>
                        {targetSnippet && (
                          <span
                            className={`text-[10.5px] font-bold tabular-nums ${
                              snippetMatchCount > 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {snippetMatchCount > 0 ? `التطابقات: ${snippetMatchCount}` : 'غير موجود'}
                          </span>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        dir="ltr"
                        value={targetSnippet}
                        onChange={(e) => setTargetSnippet(e.target.value)}
                        placeholder="الصق أو اكتب الكود المراد استبداله أو حذفه..."
                        style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-slate-100 font-mono text-xs focus:outline-none focus:border-indigo-500 resize-y"
                      />
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-slate-400">
                          الكود البديل
                        </label>
                        {replacementCode && (
                          <button
                            type="button"
                            onClick={() => setReplacementCode('')}
                            className="text-[10.5px] font-semibold text-slate-400 hover:text-rose-400 cursor-pointer"
                          >
                            مسح
                          </button>
                        )}
                      </div>
                      <textarea
                        rows={2}
                        dir="ltr"
                        value={replacementCode}
                        onChange={(e) => setReplacementCode(e.target.value)}
                        placeholder="الكود البديل (يُستخدم مع زر الاستبدال)..."
                        style={{ pointerEvents: 'auto', userSelect: 'text', touchAction: 'manipulation' }}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-950 text-slate-100 font-mono text-xs focus:outline-none focus:border-indigo-500 resize-y"
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSmartReplace}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer transition-colors"
                    >
                      <Replace className="w-3.5 h-3.5 shrink-0" />
                      <span>استبدال المحدد</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSmartDelete}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-all ${
                        deleteConfirmArmed
                          ? 'bg-rose-600 hover:bg-rose-700 text-white ring-2 ring-rose-400/60 animate-pulse'
                          : 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/40'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{deleteConfirmArmed ? 'تأكيد الحذف؟' : 'حذف المحدد'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleSmartUndo}
                      disabled={smartUndoStack.length === 0}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 text-xs font-bold cursor-pointer transition-colors"
                    >
                      <Undo2 className="w-3.5 h-3.5 shrink-0" />
                      <span>تراجع (Undo)</span>
                    </button>
                  </div>

                  {smartMode === 'lines' && (
                    <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
                      النطاق المحدد: من {rangeFromLine || '—'} إلى {rangeToLine || '—'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CodeMirror Host */}
          <div className={fullscreen ? 'relative flex-1 overflow-hidden flex flex-col' : 'relative h-[300px] overflow-hidden flex flex-col'}>
            {cmLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-50/90 dark:bg-slate-950/90 text-xs font-semibold text-slate-500 dark:text-slate-400">
                Loading editor...
              </div>
            )}
            <div
              ref={hostRef}
              className="flex-1 overflow-auto overscroll-contain text-left"
            />
          </div>

          {/* Status Bar */}
          <div className="flex items-center justify-between px-3 py-1.5 text-[11px] font-mono tabular-nums bg-slate-100 dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
            <span>
              Ln {cursorInfo.line}, Col {cursorInfo.col}
            </span>
            <span>
              {lineCount} lines · {value.length} chars
            </span>
          </div>
        </div>
      )}

      {/* Console Output */}
      <div
        dir="ltr"
        className="mt-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-200 overflow-hidden text-left"
      >
        <div
          role="button"
          tabIndex={0}
          onClick={() => setConsoleOpen((o) => !o)}
          onKeyDown={(e) => e.key === 'Enter' && setConsoleOpen((o) => !o)}
          className="flex items-center justify-between px-3 py-2 bg-slate-900 border-b border-slate-800 text-xs font-medium cursor-pointer"
        >
          <span className="tabular-nums">
            {labels.consoleTitle} ({logs.length})
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClearLogs();
              }}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-300 cursor-pointer"
            >
              {labels.clear}
            </button>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${consoleOpen ? 'rotate-180' : ''}`}
            />
          </div>
        </div>
        {consoleOpen && (
          <div className="max-h-36 overflow-y-auto overscroll-contain p-2.5 font-mono text-[11.5px] space-y-1">
            {logs.length === 0 ? (
              <div className="text-slate-500">No console messages yet.</div>
            ) : (
              logs.map((entry) => (
                <div
                  key={entry.id}
                  className={`border-b border-slate-800/60 pb-1 break-words whitespace-pre-wrap ${
                    entry.level === 'error'
                      ? 'text-rose-400'
                      : entry.level === 'warn'
                        ? 'text-amber-300'
                        : 'text-slate-300'
                  }`}
                >
                  <span className="text-slate-500 mr-1.5 tabular-nums">[{entry.time}]</span>
                  <span className="font-semibold mr-1.5">{entry.level.toUpperCase()}:</span>
                  <span>{entry.text}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
