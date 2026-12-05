# APK Studio Pro — Comprehensive Engineering Overhaul Plan

This plan unifies the full-stack architectural, UX, template-engine, and Android 15 (SDK 35) upgrades required across **APK Studio Pro** and its 25 built-in offline mini-apps. The overhaul eliminates runtime crashes and frozen inputs, introduces clean three-tier export workflows and an interactive Code Editor paste modal, upgrades all 25 offline templates to self-contained production quality, and brings Android compilation into full Google Play SDK 35 compliance.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The prompt specification provides detailed technical requirements across all 7 areas. Before code execution begins, confirm the following architectural defaults (or request adjustments):

- **Three-Tier Export Mapping**:
  - **Primary Instant Button (`تنزيل التطبيق (APK)`)**: When offline or without cloud credentials, saves the self-contained offline app package locally via `navigator.share` file sharing (with automatic Blob download/clipboard fallback in Android WebView); when online with configured cloud credentials, dispatches the signed `.apk` cloud build/download directly.
  - **Offline Web App Button (`حفظ نسخة ويب (بدون إنترنت)`)**: Exports the standalone, single-file offline `.html` bundle for immediate local testing with the clear subtitle `"تعمل فوراً على هاتفك بدون إنترنت (للتجربة فقط، لا تُرفع للمتجر)."`
  - **Official Store Button (`إنشاء تطبيق المتجر (APK / AAB)`)**: Opens/triggers the cloud Gradle release build pipeline (`APK / AAB`) with the subtitle `"يحتاج إلى الإنترنت أثناء البناء لإنتاج تطبيق رسمي قابل للنشر والبيع في Google Play."`
- **Batched Execution Order**: Because the codebase spans core UI components, localization dictionaries, Android native templates, and 25 standalone HTML/JS app generators, implementation will execute cleanly across verified batches with zero truncated templates or placeholder stubs, culminating in full TypeScript and production build verification.

---

## 1. Overview & Core Concept

- **What It Does**: APK Studio Pro enables users on desktop and mobile Android WebView to design, preview, customize, and export interactive web/mobile apps—either from scratch via visual/no-code builders, from 25 ready-made offline templates, or via live code editing—and compile them into Google Play–ready Android 15 (SDK 35) APK/AAB packages.
- **Target Audience & Context**: Mobile creators, indie developers, and educators building Arabic RTL and multi-language apps directly from phones or desktops, often under intermittent connectivity or inside embedded Android WebView containers.
- **Key Value**: Zero-crash reliability, effortless touch and keyboard ergonomics, 100% self-contained offline mini-apps with hybrid audio/speech capabilities, and authentic Store Readiness verification.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **First-Launch Legal Charter**: Users read a strictly non-editable, read-only charter card with complete RTL text, clear typographic hierarchy, and a persistent bottom acceptance action.
2. **Studio Input & Customization Flow**: All configuration inputs start cleanly with true placeholders (never pre-filled dummy values that block typing), support one-tap `×` clearing, normalize Eastern Arabic/Persian numerals (`٠-٩` / `۰-۹`) to ASCII `0-9` automatically, protect secrets with Show/Hide eye toggles, and validate strictly on blur or submit.
3. **Floating Customizer Ergonomics**: The floating `اقتراحات وتخصيص` trigger stays clear of bottom actions and automatically hides or docks whenever an input field/soft keyboard is active or when the Code Editor is open.
4. **Live Mobile Preview & Quick Ideas**: The preview bezel omits the redundant fake status bar (`5G • 100%` / `12:00`), presents all 25 interactive templates with crisp inline SVG icons and live ticking data (e.g., Prayer Times countdown), and adapts cleanly across viewport widths with zero horizontal overflow.
5. **Code Editor Smart Paste & Vault**: Tapping `"لصق"` preserves the exact cursor line (`Ln X`), reads from the system clipboard when permitted, and opens a sleek dark multiline modal for cursor/line insertion or full replacement if clipboard access is blocked.
6. **Three-Tier Export & Store Readiness**: Users export locally or trigger cloud APK/AAB compilation via three clearly labeled actions, inspect real dynamic Google Play readiness checks (Custom Name, Valid Package ID, App Icon, Target SDK 35), and edit `<bdi>`-protected Store Listing copy bound directly to their real app name.

### Visual Identity & Theme
- **Aesthetic Direction**: Refined utilitarian studio dashboard paired with crisp thumb-zone–ergonomic mobile app previews, following dual Light/Dark surface pairing (`--accent` primary highlight, slate neutral canvas `60%` / structural surfaces `30%` / high-intent action accent `10%`).
- **Typography & Numeric Precision**: `Plus Jakarta Sans` + `IBM Plex Sans Arabic` for UI copy and `JetBrains Mono` with `tabular-nums` for code lines, timers, package IDs, and readiness metrics; `<bdi>` isolation on mixed Arabic/English Store Listing strings.
- **Uniform Vector Iconography**: Complete elimination of Unicode emojis and fallback missing glyphs (`□`) across studio controls, the 25 Ready Ideas sheet, customizers, and every generated template—replaced uniformly by crisp `24x24` `stroke-width="2"` vector `<svg>` icons with explicit dimensions (`width`/`height`) to prevent SVG blow-ups.
- **Responsive Touch & Scroll Feedback**: Explicit `pointer-events: auto`, `user-select: text`, and `touch-action: manipulation` on all form controls; smooth vertical scrolling with tab-position preservation and strict modal-only scroll locking.

---

## 3. Key Product Decisions & Trade-Offs

- **Resilient State Parsing & Safe Empty States over Fragile Hydration**
  - *Chosen Approach*: Wrap every `localStorage` JSON read and remote GitHub/GitLab API payload consumer in defensive `try/catch` blocks with strict shape checks and optional chaining (`?.`), paired with a dark-themed vector SVG Empty State in Cloud Apps.
  - *Why*: Eliminates fatal render-phase crashes when storage contains stale/corrupt schemas or empty release lists.
- **Hybrid Real Audio Engine over Synthetic Oscillators**
  - *Chosen Approach*: Stream real MP3 Quran recitations over HTTPS when `navigator.onLine` is true, and seamlessly switch to `window.speechSynthesis` (`ar-SA`) reading surah verses when offline, synchronized to a seek slider and `1x / 1.5x / 2x` speed selector.
  - *Why*: Removes jarring synthetic `OscillatorNode` beeps while guaranteeing 100% offline functionality without external JS/audio dependencies.
- **In-App Dark Modals & Toasts over Native Browser Dialogs**
  - *Chosen Approach*: Replace all `alert()`, `confirm()`, and `prompt()` calls—both in the studio Code Editor paste flow and inside all 25 generated templates—with non-blocking dark overlays and toast feedback.
  - *Why*: Native dialogs frequently fail, freeze, or look broken inside embedded Android WebView frames.
- **Android 15 (SDK 35) Compliance & Hardware Back Dispatch**
  - *Chosen Approach*: Upgrade generated Gradle templates and CI build pipelines to `compileSdk = 35` / `targetSdk = 35`, declare `RECORD_AUDIO` with WebView `onPermissionRequest` approval, and chain Android's hardware back dispatcher through React overlays and WebView history before confirming exit.
  - *Why*: Satisfies current Google Play Store SDK mandates and restores native-feeling microphone and back-navigation ergonomics.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System Architecture & Component Flow
```
┌─────────────────────────────────────────────────────────────────────────┐
│                          APK Studio Pro Shell                           │
│  [Header & Localization]  [Banner w/ Dismiss]  [Read-Only Legal Charter]│
└───────────────────────────────┬─────────────────────────────────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
┌───────────────┐       ┌───────────────┐       ┌───────────────┐
│ Studio Mode   │       │ Live Preview  │       │ Cloud & Store │
│ • Visual / AI │──────▶│ • Phone Frame │       │ • Safe Sync   │
│ • URL -> APK  │       │ • No Fake Bar │       │ • Readiness   │
│ • Code Editor │       │ • Customizer  │       │   (SDK 35)    │
│   + PasteBox  │       │   (Dock/Hide) │       │ • <bdi> Store │
└───────┬───────┘       └───────┬───────┘       └───────┬───────┘
        │                       │                       │
        ▼                       ▼                       ▼
┌───────────────────────────────────────────────────────────────┐
│                Template & Build Output Engines                │
│  • 25 Isolated Offline App Generators (Pure JS + Native APIs) │
│  • Hybrid Audio Engine (MP3 CDN Online -> SpeechSynthesis AR) │
│  • 3-Tier Exporter (APK Share/Download | Offline HTML | Cloud)│
│  • Android 15 (SDK 35) Gradle + Manifest + WebView Bridge     │
└───────────────────────────────────────────────────────────────┘
```

### Interactive Component & State Mapping
- **Input & Validation Pipeline**: Controlled inputs clear starter hints on focus (`onFocus`), provide inline `×` reset triggers, normalize Arabic/Persian digits (`٠-٩`, `۰-۹` -> `0-9`) inside numeric/package fields, toggle secret visibility (`password` <-> `text`), and track touched/submitted flags so required errors surface solely on blur or submit.
- **Scroll & Overlay Lock Lifecycle**: A reference-counted body scroll lock engages strictly while a modal, sheet, or fullscreen overlay is mounted, restores prior scroll offset cleanly on close/unmount, and preserves active tab scroll positions.
- **Microphone & Toast Deduplication**: Permission prompts and error toasts fire once per explicit microphone button tap and suppress stacked duplicates inside a central toast queue.
- **Template Isolation (1–25)**: Every offline template encapsulates its state in an IIFE, uses unique DOM IDs and `localStorage` namespaces, avoids all external CDNs/remote scripts, embeds vector `<svg>` artwork with fixed dimensions, and initializes populated sample defaults so calculators, timers, search filters, carts, and bookings work out of the box.
- **Native WebView & CI Synchronization**: The Android project generator and GitHub Actions workflow synchronize `compileSdk`/`targetSdk = 35`, `RECORD_AUDIO` permission handling, `onPermissionRequest`, and two-way hardware back-button callbacks (`OnBackPressedCallback`) into the React modal/fullscreen stack.
