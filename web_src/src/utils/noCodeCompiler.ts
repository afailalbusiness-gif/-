import {
  NoCodeButtonActionType,
  NoCodeButtonAnimation,
  NoCodeButtonStyle,
  NoCodeConfig,
  NoCodeCornerRadius,
  NoCodeCustomButton,
  NoCodeCustomIcon,
  NoCodeFontStyle,
  NoCodePageBtnStyle,
  NoCodeThemeMode,
  NoCodeWebNavStyle,
  UiLang,
} from '../types';

export interface AppColorPalette {
  id: string;
  hex: string;
  nameAr: string;
  nameEn: string;
  isOled?: boolean;
}

export const APP_COLOR_PALETTES: AppColorPalette[] = [
  { id: 'royal', hex: '#2563EB', nameAr: 'أزرق ملكي', nameEn: 'Royal Blue' },
  { id: 'emerald', hex: '#10B981', nameAr: 'أخضر زمردي', nameEn: 'Emerald Green' },
  { id: 'violet', hex: '#7C3AED', nameAr: 'بنفسجي تقني', nameEn: 'Tech Violet' },
  { id: 'sunset', hex: '#F97316', nameAr: 'برتقالي غروب', nameEn: 'Sunset Orange' },
  { id: 'oled', hex: '#09090B', nameAr: 'أسود فاحم OLED', nameEn: 'OLED Black', isOled: true },
  { id: 'gold', hex: '#D97706', nameAr: 'ذهبي فاخر', nameEn: 'Luxury Gold' },
  { id: 'teal', hex: '#0D9488', nameAr: 'تركوازي هادئ', nameEn: 'Calm Teal' },
  { id: 'rose', hex: '#EC4899', nameAr: 'وردي عصري', nameEn: 'Modern Rose' },
];

function escHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface NoCodeLocaleStrings {
  cardName: string;
  cardRole: string;
  cardBio: string;
  cardLocation: string;
  callNow: string;
  whatsapp: string;
  openMap: string;
  website: string;
  shareCard: string;
  copiedToast: string;
  pageHome: string;
  page2: string;
  pageN: string;
  pageHomeBody: string;
  pageOtherBody: string;
  directOpen: string;
  openWebsite: string;
  refresh: string;
  share: string;
  callDirect: string;
  sendEmail: string;
  goToPage: string;
  shareApp: string;
  copyText: string;
  openLink: string;
}

export const NO_CODE_I18N: Record<UiLang, NoCodeLocaleStrings> = {
  ar: {
    cardName: 'استوديو الإبداع الرقمي',
    cardRole: 'تصميم وتطوير حلول الأعمال الذكية',
    cardBio: 'نقدم حلولاً متكاملة لبناء المتاجر والمواقع وتطبيقات الأندرويد بجودة عالية وسرعة تنفيذ فائقة.',
    cardLocation: 'الرياض، المملكة العربية السعودية',
    callNow: 'اتصال الآن',
    whatsapp: 'واتساب',
    openMap: 'الموقع على الخريطة',
    website: 'الموقع / التواصل',
    shareCard: 'مشاركة البطاقة',
    copiedToast: 'تم النسخ إلى الحافظة',
    pageHome: 'الرئيسية',
    page2: 'صفحة 2',
    pageN: 'صفحة',
    pageHomeBody: 'مرحباً بك في تطبيقك الجديد!\nيمكنك تعديل هذا النص، إضافة صور من جهازك، وإنشاء صفحات متعددة تعمل 100% بدون إنترنت.',
    pageOtherBody: 'أضف محتوى هذه الصفحة من المحرر المرئي.',
    directOpen: 'فتح مباشر',
    openWebsite: 'فتح الموقع',
    refresh: 'تحديث',
    share: 'مشاركة',
    callDirect: 'اتصال مباشر',
    sendEmail: 'إرسال بريد',
    goToPage: 'انتقال للصفحة',
    shareApp: 'مشاركة التطبيق',
    copyText: 'نسخ النص',
    openLink: 'فتح الرابط',
  },
  en: {
    cardName: 'Digital Creative Studio',
    cardRole: 'Smart Digital & Business Solutions',
    cardBio: 'We deliver high-impact storefronts, websites, and native Android applications with stellar speed and offline support.',
    cardLocation: 'Silicon Valley, California',
    callNow: 'Call Now',
    whatsapp: 'WhatsApp',
    openMap: 'View Location',
    website: 'Website / Social',
    shareCard: 'Share Card',
    copiedToast: 'Copied to clipboard',
    pageHome: 'Home',
    page2: 'Features',
    pageN: 'Page',
    pageHomeBody: 'Welcome to your new app!\nEdit this text, attach custom images, and build responsive multi-page apps that run 100% offline.',
    pageOtherBody: 'Add your custom page content here from the visual builder.',
    directOpen: 'Direct Open',
    openWebsite: 'Open Website',
    refresh: 'Refresh',
    share: 'Share',
    callDirect: 'Call Now',
    sendEmail: 'Send Email',
    goToPage: 'Go to Page',
    shareApp: 'Share App',
    copyText: 'Copy Text',
    openLink: 'Open Link',
  },
  fr: {
    cardName: 'Studio Créatif Digital',
    cardRole: 'Solutions Digitales & Développement',
    cardBio: 'Conception d’applications mobiles et de sites web performants, fonctionnant 100% hors-ligne avec une finition soignée.',
    cardLocation: 'Paris, France',
    callNow: 'Appeler',
    whatsapp: 'WhatsApp',
    openMap: 'Voir la carte',
    website: 'Site Web / Contact',
    shareCard: 'Partager la carte',
    copiedToast: 'Copié dans le presse-papier',
    pageHome: 'Accueil',
    page2: 'Services',
    pageN: 'Page',
    pageHomeBody: 'Bienvenue sur votre nouvelle application !\nPersonnalisez ces textes, ajoutez des images et créez des pages indépendantes du réseau.',
    pageOtherBody: 'Ajoutez le contenu personnalisé de cette page via l’éditeur visuel.',
    directOpen: 'Ouvrir',
    openWebsite: 'Ouvrir le site',
    refresh: 'Actualiser',
    share: 'Partager',
    callDirect: 'Appeler',
    sendEmail: 'Envoyer un email',
    goToPage: 'Aller à la page',
    shareApp: 'Partager l’application',
    copyText: 'Copier le texte',
    openLink: 'Ouvrir le lien',
  },
  es: {
    cardName: 'Estudio Creativo Digital',
    cardRole: 'Soluciones Digitales y Desarrollo',
    cardBio: 'Diseño y desarrollo de sitios web y aplicaciones Android de alto rendimiento que funcionan 100% sin conexión.',
    cardLocation: 'Madrid, España',
    callNow: 'Llamar ahora',
    whatsapp: 'WhatsApp',
    openMap: 'Ver ubicación',
    website: 'Sitio Web / Contacto',
    shareCard: 'Compartir tarjeta',
    copiedToast: 'Copiado al portapapeles',
    pageHome: 'Inicio',
    page2: 'Servicios',
    pageN: 'Página',
    pageHomeBody: '¡Bienvenido a tu nueva aplicación!\nEdita este texto, sube tus imágenes y crea páginas interactivas que funcionan sin internet.',
    pageOtherBody: 'Añade el contenido de esta página desde el editor visual.',
    directOpen: 'Abrir directo',
    openWebsite: 'Abrir sitio web',
    refresh: 'Actualizar',
    share: 'Compartir',
    callDirect: 'Llamar directo',
    sendEmail: 'Enviar correo',
    goToPage: 'Ir a página',
    shareApp: 'Compartir app',
    copyText: 'Copiar texto',
    openLink: 'Abrir enlace',
  },
  tr: {
    cardName: 'Dijital Yaratıcı Stüdyo',
    cardRole: 'Akıllı İş ve Mobil Çözümleri',
    cardBio: 'İnternetsiz de kusursuz çalışan, yüksek kaliteli web ve Android uygulamaları geliştiriyoruz.',
    cardLocation: 'İstanbul, Türkiye',
    callNow: 'Şimdi Ara',
    whatsapp: 'WhatsApp',
    openMap: 'Haritada Gör',
    website: 'Web Sitesi / İletişim',
    shareCard: 'Kartı Paylaş',
    copiedToast: 'Panoya kopyalandı',
    pageHome: 'Ana Sayfa',
    page2: 'Hizmetler',
    pageN: 'Sayfa',
    pageHomeBody: 'Yeni uygulamanıza hoş geldiniz!\nBu metni düzenleyebilir, görseller ekleyebilir ve çevrimdışı çalışan sayfalar oluşturabilirsiniz.',
    pageOtherBody: 'Görsel düzenleyiciden bu sayfanın içeriğini ekleyin.',
    directOpen: 'Doğrudan Aç',
    openWebsite: 'Siteyi Aç',
    refresh: 'Yenile',
    share: 'Paylaş',
    callDirect: 'Doğrudan Ara',
    sendEmail: 'E-posta Gönder',
    goToPage: 'Sayfaya Git',
    shareApp: 'Uygulamayı Paylaş',
    copyText: 'Metni Kopyala',
    openLink: 'Bağlantıyı Aç',
  },
  id: {
    cardName: 'Studio Kreatif Digital',
    cardRole: 'Solusi Digital & Pengembangan Bisnis',
    cardBio: 'Kami menghadirkan aplikasi Android dan website interaktif berkecepatan tinggi yang dapat beroperasi 100% offline.',
    cardLocation: 'Jakarta, Indonesia',
    callNow: 'Hubungi Sekarang',
    whatsapp: 'WhatsApp',
    openMap: 'Lihat Lokasi',
    website: 'Situs Web / Kontak',
    shareCard: 'Bagikan Kartu',
    copiedToast: 'Tersalin ke papan klip',
    pageHome: 'Beranda',
    page2: 'Layanan',
    pageN: 'Halaman',
    pageHomeBody: 'Selamat datang di aplikasi baru Anda!\nUbah teks ini, tambahkan gambar, dan buat aplikasi multi-halaman yang bekerja tanpa internet.',
    pageOtherBody: 'Tambahkan konten halaman Anda melalui editor visual.',
    directOpen: 'Buka Langsung',
    openWebsite: 'Buka Situs Web',
    refresh: 'Segarkan',
    share: 'Bagikan',
    callDirect: 'Panggil Langsung',
    sendEmail: 'Kirim Email',
    goToPage: 'Buka Halaman',
    shareApp: 'Bagikan Aplikasi',
    copyText: 'Salin Teks',
    openLink: 'Buka Tautan',
  },
  ur: {
    cardName: 'ڈیجیٹل تخلیقی اسٹوڈیو',
    cardRole: 'اسمارٹ بزنس اور ڈیجیٹل حل',
    cardBio: 'ہم تیز رفتار اور بغیر انٹرنیٹ چلنے والی جدید ویب سائٹس اور اینڈرائیڈ ایپس بناتے ہیں۔',
    cardLocation: 'اسلام آباد، پاکستان',
    callNow: 'ابھی کال کریں',
    whatsapp: 'واٹس ایپ',
    openMap: 'نقشہ دیکھیں',
    website: 'ویب سائٹ / رابطہ',
    shareCard: 'کارڈ شیئر کریں',
    copiedToast: 'کلپ بورڈ پر کاپی ہو گیا',
    pageHome: 'مرکزی صفحہ',
    page2: 'صفحہ 2',
    pageN: 'صفحہ',
    pageHomeBody: 'آپ کی نئی ایپ میں خوش آمدید!\nاس متن کو تبدیل کریں، تصاویر لگائیں اور بغیر انٹرنیٹ چلنے والے صفحات بنائیں۔',
    pageOtherBody: 'بصری ایڈیٹر سے اس صفحے کا مواد شامل کریں۔',
    directOpen: 'براہ راست کھولیں',
    openWebsite: 'ویب سائٹ کھولیں',
    refresh: 'تازہ کریں',
    share: 'شیئر کریں',
    callDirect: 'براہ راست کال',
    sendEmail: 'ای میل بھیجیں',
    goToPage: 'صفحے پر جائیں',
    shareApp: 'ایپ شیئر کریں',
    copyText: 'متن کاپی کریں',
    openLink: 'لنک کھولیں',
  },
};

export function getNoCodeLocale(lang: UiLang = 'ar'): NoCodeLocaleStrings {
  return NO_CODE_I18N[lang] || NO_CODE_I18N.en;
}

export const DEFAULT_CARD_NAMES = new Set([
  'استوديو الإبداع الرقمي',
  'Digital Creative Studio',
  'Studio Créatif Digital',
  'Estudio Creativo Digital',
  'Dijital Yaratıcı Stüdyo',
  'Studio Kreatif Digital',
  'ڈیجیٹل تخلیقی اسٹوڈیو',
  'مثال: استوديو الإبداع الرقمي',
]);

export const DEFAULT_CARD_ROLES = new Set([
  'تصميم وتطوير حلول الأعمال الذكية',
  'Smart Digital & Business Solutions',
  'Smart Business & Digital Solutions',
  'Solutions Digitales & Développement',
  'Soluciones Digitales y Desarrollo',
  'Akıllı İş ve Mobil Çözümleri',
  'Solusi Digital & Pengembangan Bisnis',
  'اسمارٹ بزنس اور ڈیجیٹل حل',
]);

export const DEFAULT_CARD_BIOS = new Set([
  'نقدم حلولاً متكاملة لبناء المتاجر والمواقع وتطبيقات الأندرويد بجودة عالية وسرعة تنفيذ فائقة.',
  'Building modern storefronts, websites, and mobile applications tailored to elevate your brand.',
  'We deliver high-impact storefronts, websites, and native Android applications with stellar speed and offline support.',
  'Conception d’applications mobiles et de sites web performants, fonctionnant 100% hors-ligne avec une finition soignée.',
  'Diseño y desarrollo de sitios web y aplicaciones Android de alto rendimiento que funcionan 100% sin conexión.',
  'İnternetsiz de kusursuz çalışan, yüksek kaliteli web ve Android uygulamaları geliştiriyoruz.',
  'Kami menghadirkan aplikasi Android dan website interaktif berkecepatan tinggi yang dapat beroperasi 100% offline.',
  'ہم تیز رفتار اور بغیر انٹرنیٹ چلنے والی جدید ویب سائٹس اور اینڈرائیڈ ایپس بناتے ہیں۔',
]);

export const DEFAULT_CARD_LOCATIONS = new Set([
  'الرياض، المملكة العربية السعودية',
  'Riyadh, Saudi Arabia',
  'Silicon Valley, California',
  'Paris, France',
  'Madrid, España',
  'İstanbul, Türkiye',
  'Jakarta, Indonesia',
  'اسلام آباد، پاکستان',
]);

export const DEFAULT_PAGE_TITLES = new Set([
  'الرئيسية',
  'Home',
  'Accueil',
  'Inicio',
  'Ana Sayfa',
  'Beranda',
  'مرکزی صفحہ',
  'صفحة 2',
  'Page 2',
  'Features',
  'Services',
  'Servicios',
  'Hizmetler',
  'Layanan',
  'خدماتنا',
]);

export const DEFAULT_PAGE_BODIES = new Set([
  'مرحباً بك في تطبيقك الجديد!\nيمكنك تعديل هذا النص، إضافة صور من جهازك، وإنشاء صفحات متعددة تعمل 100% بدون إنترنت.',
  'Welcome to your new app!\nEdit this text, attach custom images, and build responsive multi-page apps that run 100% offline.',
  'Welcome to your new offline app!\nEdit this text, attach images from your device, and build multi-page apps.',
  'Bienvenue sur votre nouvelle application !\nPersonnalisez ces textes, ajoutez des images et créez des pages indépendantes du réseau.',
  '¡Bienvenido a tu nueva aplicación!\nEdita este texto, sube tus imágenes y crea páginas interactivas que funcionan sin internet.',
  'Yeni uygulamanıza hoş geldiniz!\nBu metni düzenleyebilir, görseller ekleyebilir ve çevrimdışı çalışan sayfalar oluşturabilirsiniz.',
  'Selamat datang di aplikasi baru Anda!\nUbah teks ini, tambahkan gambar, dan buat aplikasi multi-halaman yang bekerja tanpa internet.',
  'آپ کی نئی ایپ میں خوش آمدید!\nاس متن کو تبدیل کریں، تصاویر لگائیں اور بغیر انٹرنیٹ چلنے والے صفحات بنائیں۔',
  'أضف محتوى هذه الصفحة من المحرر المرئي.',
  'Add your custom page content here from the visual builder.',
  'Add your custom page content from the builder.',
  'Ajoutez le contenu personnalisé de cette page via l’éditeur visuel.',
  'Añade el contenido de esta página desde el editor visual.',
  'Görsel düzenleyiciden bu sayfanın içeriğini ekleyin.',
  'Tambahkan konten halaman Anda melalui editor visual.',
  'بصری ایڈیٹر سے اس صفحے کا مواد شامل کریں۔',
  '• تصميم وتنفيذ احترافي سريع\n• دعم فني وتواصل مباشر مع العملاء\n• تجربة سلسة تعمل دون اتصال بالشبكة',
]);

const LEGACY_CARD_DEFAULTS = {
  cardName: 'استوديو الإبداع الرقمي',
  cardRole: 'تصميم وتطوير حلول الأعمال الذكية',
  cardBio: 'نقدم حلولاً متكاملة لبناء المتاجر والمواقع وتطبيقات الأندرويد بجودة عالية وسرعة تنفيذ فائقة.',
  cardPhone: '+966500000000',
  cardWhatsapp: '966500000000',
  cardLocation: 'الرياض، المملكة العربية السعودية',
  cardSocialUrl: 'https://example.com',
};

const LEGACY_PAGE_DEFAULTS = [
  {
    title: 'الرئيسية',
    body: 'مرحباً بك في تطبيقك الجديد!\nيمكنك تعديل هذا النص، إضافة صور من جهازك، وإنشاء صفحات متعددة تعمل 100% بدون إنترنت.',
  },
  {
    title: 'خدماتنا',
    body: '• تصميم وتنفيذ احترافي سريع\n• دعم فني وتواصل مباشر مع العملاء\n• تجربة سلسة تعمل دون اتصال بالشبكة',
  },
];

export function createDefaultNoCodeConfig(): NoCodeConfig {
  return {
    type: 'pages',
    navStyle: 'pills',
    pagesButtonStyle: 'pill',
    showBottomNav: true,
    themeMode: 'dark',
    cornerRadius: 'soft',
    fontStyle: 'modern',
    buttonAnimation: 'static',
    pages: [
      {
        id: 'pg_1',
        title: '',
        body: '',
        imageDataUrl: null,
        linkLabel: '',
        linkUrl: '',
        actionType: 'url',
        actionExtra: '',
      },
      {
        id: 'pg_2',
        title: '',
        body: '',
        imageDataUrl: null,
        linkLabel: '',
        linkUrl: '',
        actionType: 'url',
        actionExtra: '',
      },
    ],
    websiteUrl: '',
    websiteDirectNative: true,
    websiteNavStyle: 'bar',
    websiteNavHome: true,
    websiteNavShare: true,
    websiteNavWhatsapp: true,
    websiteNavRefresh: true,
    websiteWhatsapp: '',
    websiteCustomButtons: [],
    cardName: '',
    cardRole: '',
    cardBio: '',
    cardLogoDataUrl: null,
    cardPhone: '',
    cardWhatsapp: '',
    cardLocation: '',
    cardSocialUrl: '',
    cardButtonStyle: 'pill',
    cardShowPhone: true,
    cardShowWhatsapp: true,
    cardShowLocation: true,
    cardShowSocial: true,
    cardShowShare: true,
    cardCustomButtons: [],
  };
}

export function normalizeNoCodeConfig(raw?: Partial<NoCodeConfig> | null): NoCodeConfig {
  const merged: NoCodeConfig = {
    ...createDefaultNoCodeConfig(),
    ...(raw || {}),
  };
  if (merged.cardName === LEGACY_CARD_DEFAULTS.cardName) merged.cardName = '';
  if (merged.cardRole === LEGACY_CARD_DEFAULTS.cardRole) merged.cardRole = '';
  if (merged.cardBio === LEGACY_CARD_DEFAULTS.cardBio) merged.cardBio = '';
  if (merged.cardPhone === LEGACY_CARD_DEFAULTS.cardPhone) merged.cardPhone = '';
  if (merged.cardWhatsapp === LEGACY_CARD_DEFAULTS.cardWhatsapp) merged.cardWhatsapp = '';
  if (merged.cardLocation === LEGACY_CARD_DEFAULTS.cardLocation) merged.cardLocation = '';
  if (merged.cardSocialUrl === LEGACY_CARD_DEFAULTS.cardSocialUrl) merged.cardSocialUrl = '';
  if (merged.websiteUrl === 'https://example.com') merged.websiteUrl = '';
  if (Array.isArray(merged.pages)) {
    merged.pages = merged.pages.map((p, idx) => {
      const legacy = LEGACY_PAGE_DEFAULTS[idx];
      const cleanTitle = (p.title || '').trim();
      const cleanBody = (p.body || '').trim();
      const cleanLinkLbl = (p.linkLabel || '').trim();
      return {
        ...p,
        actionType: p.actionType || 'url',
        actionExtra: p.actionExtra || '',
        title:
          (legacy && cleanTitle === legacy.title) ||
          cleanTitle === 'بلاك فريبي' ||
          (idx === 1 && (cleanTitle === 'خدماتنا' || cleanTitle === 'Services'))
            ? ''
            : p.title,
        body:
          (legacy && cleanBody === legacy.body) || cleanBody === 'بلاك فريبي'
            ? ''
            : p.body,
        linkLabel: idx === 0 && cleanLinkLbl === 'نعم' ? '' : p.linkLabel,
      };
    });
  }
  if (!Array.isArray(merged.cardCustomButtons)) merged.cardCustomButtons = [];
  if (!Array.isArray(merged.websiteCustomButtons)) merged.websiteCustomButtons = [];
  merged.cardCustomButtons = merged.cardCustomButtons.map((cb) => ({
    ...cb,
    actionType: cb.actionType || 'url',
    actionExtra: cb.actionExtra || '',
  }));
  merged.websiteCustomButtons = merged.websiteCustomButtons.map((wb) => ({
    ...wb,
    actionType: wb.actionType || 'url',
    actionExtra: wb.actionExtra || '',
  }));
  if (!merged.cardButtonStyle) merged.cardButtonStyle = 'pill';
  if (!merged.pagesButtonStyle) merged.pagesButtonStyle = 'pill';
  if (!merged.websiteNavStyle) merged.websiteNavStyle = 'bar';
  if (!merged.themeMode) merged.themeMode = 'dark';
  if (!merged.cornerRadius) merged.cornerRadius = 'soft';
  if (!merged.fontStyle) merged.fontStyle = 'modern';
  if (!merged.buttonAnimation) merged.buttonAnimation = 'static';
  return merged;
}

export function bumpPatchVersion(verName: string): string {
  const clean = String(verName || '1.0.0').trim();
  const match = clean.match(/^(\d+)\.(\d+)\.(\d+)(.*)$/);
  if (match) {
    const major = Number(match[1]);
    const minor = Number(match[2]);
    const patch = Number(match[3]) + 1;
    return `${major}.${minor}.${patch}${match[4] || ''}`;
  }
  const nums = clean.match(/^(\d+)\.(\d+)$/);
  if (nums) {
    return `${nums[1]}.${Number(nums[2]) + 1}.0`;
  }
  if (/^\d+$/.test(clean)) {
    return `${clean}.0.1`;
  }
  return '1.0.1';
}

export async function compressImageAssetToDataUrl(file: File, maxDim = 900, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed reading image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result || ''));
      img.onload = () => {
        try {
          const ratio = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round((img.width || maxDim) * ratio));
          const h = Math.max(1, Math.round((img.height || maxDim) * ratio));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(String(reader.result || ''));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
          resolve(canvas.toDataURL(mime, quality));
        } catch {
          resolve(String(reader.result || ''));
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

function isOledAccentColor(hex: string): boolean {
  const lower = String(hex || '').trim().toLowerCase();
  return lower === '#09090b' || lower === '#000000' || lower === '#0a0a0a' || lower === '#111827';
}

function getFontConfig(fontStyle: NoCodeFontStyle): { family: string; linkTag: string } {
  if (fontStyle === 'formal') {
    return {
      family: "'IBM Plex Sans Arabic', 'IBM Plex Sans', system-ui, -apple-system, sans-serif",
      linkTag:
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap" />',
    };
  }
  if (fontStyle === 'rounded') {
    return {
      family: "'Readex Pro', ui-rounded, 'SF Pro Rounded', system-ui, -apple-system, sans-serif",
      linkTag:
        '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;600;700&display=swap" />',
    };
  }
  return {
    family: "'Cairo', 'Tajawal', system-ui, -apple-system, sans-serif",
    linkTag:
      '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&family=Tajawal:wght@500;700;800&display=swap" />',
  };
}

function getRadiusTokens(radius: NoCodeCornerRadius): { card: string; btn: string; img: string; nav: string; navBtn: string } {
  if (radius === 'sharp') {
    return { card: '8px', btn: '6px', img: '6px', nav: '8px', navBtn: '6px' };
  }
  if (radius === 'pill') {
    return { card: '26px', btn: '999px', img: '18px', nav: '28px', navBtn: '999px' };
  }
  return { card: '18px', btn: '12px', img: '14px', nav: '18px', navBtn: '12px' };
}

function getThemeVarsCss(themeMode: NoCodeThemeMode, accent: string): string {
  const oled = isOledAccentColor(accent);
  const darkVars = oled
    ? `--bg:#000000;--surface:#09090b;--card:#0a0a0d;--text:#fafafa;--muted:#a1a1aa;--border:rgba(255,255,255,0.2);--nav-bg:rgba(9,9,11,0.96);--nav-text:#a1a1aa;--bio-bg:rgba(24,24,27,0.72);--card-shadow:0 12px 28px rgba(0,0,0,0.7);--accent-border:1px solid rgba(255,255,255,0.28);`
    : `--bg:#060a14;--surface:#0f172a;--card:#111827;--text:#f8fafc;--muted:#cbd5e1;--border:rgba(148,163,184,0.18);--nav-bg:rgba(15,23,42,0.94);--nav-text:#94a3b8;--bio-bg:rgba(2,6,23,0.42);--card-shadow:0 12px 28px rgba(0,0,0,0.34);--accent-border:0;`;

  const lightVars = `--bg:#f8fafc;--surface:#ffffff;--card:#ffffff;--text:#0f172a;--muted:#475569;--border:rgba(15,23,42,0.1);--nav-bg:rgba(255,255,255,0.95);--nav-text:#64748b;--bio-bg:#f1f5f9;--card-shadow:0 10px 26px rgba(15,23,42,0.08);--accent-border:0;`;

  if (themeMode === 'light') {
    return `:root{--accent:${accent};${lightVars}}`;
  }
  if (themeMode === 'auto') {
    return `:root{--accent:${accent};${lightVars}}@media (prefers-color-scheme:dark){:root{${darkVars}}}`;
  }
  return `:root{--accent:${accent};${darkVars}}`;
}

function getButtonAnimationCss(anim: NoCodeButtonAnimation, selector: string): string {
  if (anim === 'pulse') {
    return `
  @keyframes ctaPulse{0%,100%{transform:scale(1);box-shadow:0 6px 18px color-mix(in srgb,var(--accent) 34%,transparent);}50%{transform:scale(1.022);box-shadow:0 10px 26px color-mix(in srgb,var(--accent) 52%,transparent);}}
  ${selector}{animation:ctaPulse 2.1s ease-in-out infinite;}
  @media (prefers-reduced-motion:reduce){${selector}{animation:none;}}`;
  }
  if (anim === 'gradient') {
    return `
  @keyframes ctaGradMove{0%{background-position:0% 50%;}50%{background-position:100% 50%;}100%{background-position:0% 50%;}}
  ${selector}{background:linear-gradient(120deg,var(--accent),color-mix(in srgb,var(--accent) 58%,#ffffff),var(--accent))!important;background-size:210% 210%!important;animation:ctaGradMove 3.2s ease infinite;}
  @media (prefers-reduced-motion:reduce){${selector}{animation:none;}}`;
  }
  return '';
}

function buildSmartToastScript(lang: UiLang): string {
  const loc = getNoCodeLocale(lang);
  const copiedText = loc.copiedToast;
  return `
  function showAppToast(msg){
    var el = document.getElementById('appToast');
    if(!el){
      el = document.createElement('div');
      el.id = 'appToast';
      el.style.cssText = 'position:fixed;bottom:86px;left:50%;transform:translateX(-50%) translateY(10px);z-index:9999;background:rgba(15,23,42,0.95);color:#fff;padding:10px 18px;border-radius:999px;font-size:12.5px;font-weight:800;border:1px solid rgba(255,255,255,0.16);box-shadow:0 12px 28px rgba(0,0,0,0.35);opacity:0;pointer-events:none;transition:all .24s ease;white-space:nowrap;max-width:90vw;overflow:hidden;text-overflow:ellipsis;';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    el.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(window.__toastTmr);
    window.__toastTmr = setTimeout(function(){
      el.style.opacity = '0';
      el.style.transform = 'translateX(-50%) translateY(10px)';
    }, 2200);
  }
  function copyTextSmart(txt){
    if(!txt) return;
    if(window.AndroidBridge && AndroidBridge.copyToClipboard){
      AndroidBridge.copyToClipboard(txt);
      showAppToast(${JSON.stringify(copiedText)});
      return;
    }
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(txt).then(function(){
        showAppToast(${JSON.stringify(copiedText)});
      }).catch(function(){
        fallbackCopy(txt);
      });
      return;
    }
    fallbackCopy(txt);
  }
  function fallbackCopy(txt){
    try{
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showAppToast(${JSON.stringify(copiedText)});
    }catch(e){}
  }
  function shareAppSmart(customTxt, appTitle){
    var msg = (customTxt || '').trim() || appTitle || document.title;
    if(window.AndroidBridge && AndroidBridge.shareText){
      AndroidBridge.shareText(appTitle || document.title, msg);
      return;
    }
    if(navigator.share){
      navigator.share({ title: appTitle || document.title, text: msg }).catch(function(){});
      return;
    }
    copyTextSmart(msg);
  }`;
}

function buildSmartButtonMarkup(params: {
  actionType?: NoCodeButtonActionType;
  value: string;
  extra?: string;
  label: string;
  className: string;
  innerHtml: string;
  appTitle: string;
  totalPages?: number;
  allowEmpty?: boolean;
}): string | null {
  const type = params.actionType || 'url';
  const rawVal = (params.value || '').trim();
  const extra = (params.extra || '').trim();

  if (type === 'share') {
    const sharePayload = JSON.stringify(rawVal || params.appTitle);
    const titlePayload = JSON.stringify(params.appTitle);
    return `<button type="button" class="${params.className}" onclick="shareAppSmart(${escHtml(sharePayload)}, ${escHtml(titlePayload)})">${params.innerHtml}</button>`;
  }

  if (type === 'copy') {
    if (!rawVal && !params.allowEmpty) return null;
    const copyVal = rawVal || params.label;
    return `<button type="button" class="${params.className}" onclick="copyTextSmart(${escHtml(JSON.stringify(copyVal))})">${params.innerHtml}</button>`;
  }

  if (type === 'page') {
    const idx = Math.max(0, Math.min((params.totalPages || 1) - 1, Number.parseInt(rawVal || '0', 10) || 0));
    return `<button type="button" class="${params.className}" onclick="if(typeof switchPage==='function'){switchPage(${idx});}">${params.innerHtml}</button>`;
  }

  if (!rawVal && !params.allowEmpty) return null;

  if (type === 'phone') {
    const digits = rawVal.replace(/[^\d+]/g, '');
    if (!digits && !params.allowEmpty) return null;
    return `<a class="${params.className}" href="tel:${escHtml(digits || '+966500000000')}">${params.innerHtml}</a>`;
  }

  if (type === 'whatsapp') {
    const digits = rawVal.replace(/[^\d]/g, '') || '966500000000';
    const waHref = extra
      ? `https://wa.me/${digits}?text=${encodeURIComponent(extra)}`
      : `https://wa.me/${digits}`;
    return `<a class="${params.className}" href="${escHtml(waHref)}">${params.innerHtml}</a>`;
  }

  if (type === 'map') {
    const mapHref = /^https?:\/\//i.test(rawVal)
      ? rawVal
      : `https://maps.google.com/?q=${encodeURIComponent(rawVal || '24.7136,46.6753')}`;
    return `<a class="${params.className}" href="${escHtml(mapHref)}">${params.innerHtml}</a>`;
  }

  if (type === 'email') {
    const mailHref = `mailto:${rawVal || 'info@example.com'}`;
    return `<a class="${params.className}" href="${escHtml(mailHref)}">${params.innerHtml}</a>`;
  }

  const href = rawVal
    ? /^https?:\/\/|^(tel:|mailto:|whatsapp:)/i.test(rawVal)
      ? rawVal
      : `https://${rawVal}`
    : '#';
  return `<a class="${params.className}" href="${escHtml(href)}">${params.innerHtml}</a>`;
}

export function getDefaultActionLabel(type: NoCodeButtonActionType, lang: UiLang): string {
  const loc = getNoCodeLocale(lang);
  if (type === 'phone') return loc.callDirect;
  if (type === 'whatsapp') return loc.whatsapp;
  if (type === 'map') return loc.openMap;
  if (type === 'email') return loc.sendEmail;
  if (type === 'page') return loc.goToPage;
  if (type === 'share') return loc.shareApp;
  if (type === 'copy') return loc.copyText;
  return loc.openLink;
}

export function compileNoCodeToHtml(
  nc: NoCodeConfig,
  brandColor: string,
  appName: string,
  lang: UiLang = 'ar'
): string {
  const color = /^#[0-9a-fA-F]{3,8}$/.test(brandColor) ? brandColor : '#6366f1';
  const loc = getNoCodeLocale(lang);
  const rawCardNameTrimmed = nc.cardName.trim();
  const rawAppNameTrimmed = appName.trim();
  const hasCustomTitle =
    (rawAppNameTrimmed && !DEFAULT_CARD_NAMES.has(rawAppNameTrimmed)) ||
    (rawCardNameTrimmed && !DEFAULT_CARD_NAMES.has(rawCardNameTrimmed));
  const effectiveTitle = hasCustomTitle ? (rawAppNameTrimmed || rawCardNameTrimmed) : loc.cardName;
  const title = escHtml(effectiveTitle);
  const rawTitle = effectiveTitle;
  const dir = lang === 'ar' || lang === 'ur' ? 'rtl' : 'ltr';
  const isArOrUr = lang === 'ar' || lang === 'ur';

  const themeMode: NoCodeThemeMode = nc.themeMode || 'dark';
  const cornerRadius: NoCodeCornerRadius = nc.cornerRadius || 'soft';
  const fontStyle: NoCodeFontStyle = nc.fontStyle || 'modern';
  const buttonAnimation: NoCodeButtonAnimation = nc.buttonAnimation || 'static';

  const fontCfg = getFontConfig(fontStyle);
  const rad = getRadiusTokens(cornerRadius);
  const themeVars = getThemeVarsCss(themeMode, color);

  const svgIcon = (name: NoCodeCustomIcon): string => {
    const icons: Record<NoCodeCustomIcon, string> = {
      phone: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
      message: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
      globe: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>',
      map: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>',
      share: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
      bag: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>',
      mail: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
      star: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
      calendar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
      link: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    };
    return icons[name] || icons.link;
  };

  if (nc.type === 'website') {
    let rawUrl = (nc.websiteUrl || 'https://example.com').trim();
    if (rawUrl && !/^https?:\/\//i.test(rawUrl)) rawUrl = `https://${rawUrl}`;
    const safeUrl = escHtml(rawUrl);
    const waDigits = ((nc.websiteWhatsapp || '').trim() || '966500000000').replace(/[^\d]/g, '');
    const waHref = `https://wa.me/${waDigits}`;
    const webNavStyle: NoCodeWebNavStyle = nc.websiteNavStyle || 'bar';
    const customWebBtns = (nc.websiteCustomButtons || []).filter((b) => b.enabled !== false);
    const hasNav =
      nc.showBottomNav !== false &&
      (nc.websiteNavHome ||
        nc.websiteNavShare ||
        nc.websiteNavWhatsapp ||
        nc.websiteNavRefresh ||
        customWebBtns.length > 0);

    const homeSvg = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>';
    const refreshSvg = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>';

    const navWrapCss =
      webNavStyle === 'floating'
        ? `margin:8px 12px calc(10px + env(safe-area-inset-bottom));border-radius:${rad.nav};border:1px solid var(--border);box-shadow:var(--card-shadow);`
        : 'border-top:1px solid var(--border);padding-bottom:calc(8px + env(safe-area-inset-bottom));';

    const navBtnRadius = webNavStyle === 'pills' ? '999px' : rad.navBtn;
    const animCss = getButtonAnimationCss(buttonAnimation, '.open-btn');

    return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<title>${title}</title>
${fontCfg.linkTag}
<style>
  ${themeVars}
  *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
  html,body{height:100%;font-family:${fontCfg.family};background:var(--bg);color:var(--text);display:flex;flex-direction:column;overflow:hidden;}
  .top{padding:12px 16px;background:var(--surface);border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;gap:10px;}
  .brand{display:flex;align-items:center;gap:10px;font-weight:800;font-size:15px;}
  .dot{width:10px;height:10px;border-radius:50%;background:var(--accent);box-shadow:0 0 10px var(--accent);}
  .frame-wrap{flex:1;position:relative;background:#fff;overflow:hidden;}
  iframe{width:100%;height:100%;border:0;display:block;}
  .fallback-note{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;background:var(--bg);color:var(--text);gap:12px;z-index:1;pointer-events:none;opacity:0;transition:opacity .25s;}
  .open-btn{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:${rad.btn};background:var(--accent);border:var(--accent-border);color:#fff;text-decoration:none;font-weight:700;font-size:14px;pointer-events:auto;transition:transform .16s ease;}
  .open-btn:active{transform:scale(0.95);}
  .bnav{position:relative;display:flex;align-items:center;justify-content:space-around;gap:6px;padding:8px 10px;background:var(--nav-bg);backdrop-filter:blur(14px);${navWrapCss}}
  .nav-indicator{position:absolute;left:0;border-radius:${navBtnRadius};background:var(--accent);border:var(--accent-border);box-shadow:0 4px 16px color-mix(in srgb,var(--accent) 40%,transparent);transition:transform .3s cubic-bezier(0.22,1,0.36,1),width .3s cubic-bezier(0.22,1,0.36,1),height .3s ease,opacity .2s;z-index:0;pointer-events:none;}
  .bnav button{position:relative;z-index:1;flex:1;min-width:0;padding:8px 6px;border-radius:${navBtnRadius};border:0;background:transparent;color:var(--nav-text);font-family:inherit;font-size:11px;font-weight:700;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;transition:color .22s ease,transform .15s ease;}
  .bnav button:active{transform:scale(0.95);}
  .bnav button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
  .bnav button.active{color:#fff;}
  ${animCss}
</style>
</head>
<body>
  <div class="top">
    <div class="brand"><span class="dot"></span><span>${title}</span></div>
    <a href="${safeUrl}" style="font-size:12px;color:var(--muted);text-decoration:none;font-weight:600;display:inline-flex;align-items:center;gap:4px;">${isArOrUr ? 'فتح مباشر' : 'Direct'}<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg></a>
  </div>
  <div class="frame-wrap">
    <iframe id="siteFrame" src="${safeUrl}" allow="camera;microphone;geolocation;autoplay;clipboard-write"></iframe>
    <div class="fallback-note" id="fbBox">
      <div style="font-weight:800;font-size:16px;">${title}</div>
      <div style="font-size:13px;color:var(--muted);">${safeUrl}</div>
      <a class="open-btn" href="${safeUrl}">${isArOrUr ? 'فتح الموقع' : 'Open Website'}</a>
    </div>
  </div>
  ${
    hasNav
      ? `<nav class="bnav" id="webNav">
      <span class="nav-indicator" id="webNavInd" aria-hidden="true"></span>
      ${nc.websiteNavHome ? `<button type="button" class="active" onclick="setActiveNav(this);goHome()">${homeSvg}<span>${isArOrUr ? 'الرئيسية' : 'Home'}</span></button>` : ''}
      ${nc.websiteNavRefresh ? `<button type="button" onclick="setActiveNav(this);reloadSite()">${refreshSvg}<span>${isArOrUr ? 'تحديث' : 'Refresh'}</span></button>` : ''}
      ${nc.websiteNavShare ? `<button type="button" onclick="setActiveNav(this);shareApp()">${svgIcon('share')}<span>${isArOrUr ? 'مشاركة' : 'Share'}</span></button>` : ''}
      ${nc.websiteNavWhatsapp ? `<button type="button" onclick="setActiveNav(this);openWa()">${svgIcon('message')}<span>${isArOrUr ? 'واتساب' : 'WhatsApp'}</span></button>` : ''}
      ${customWebBtns
        .map((cb) => {
          const actionType = cb.actionType || 'url';
          const lbl = escHtml((cb.label || '').trim() || getDefaultActionLabel(actionType, lang));
          const inner = `${svgIcon(cb.icon || 'link')}<span>${lbl}</span>`;
          if (actionType === 'share') {
            return `<button type="button" onclick="setActiveNav(this);shareAppSmart(${escHtml(JSON.stringify(cb.url || rawTitle))},${escHtml(JSON.stringify(rawTitle))})">${inner}</button>`;
          }
          if (actionType === 'copy') {
            return `<button type="button" onclick="setActiveNav(this);copyTextSmart(${escHtml(JSON.stringify(cb.url || lbl))})">${inner}</button>`;
          }
          const rawCbUrl = (cb.url || '').trim();
          let cbHref = rawUrl;
          if (actionType === 'phone') {
            cbHref = `tel:${rawCbUrl.replace(/[^\d+]/g, '') || '+966500000000'}`;
          } else if (actionType === 'whatsapp') {
            const d = rawCbUrl.replace(/[^\d]/g, '') || '966500000000';
            cbHref = cb.actionExtra?.trim()
              ? `https://wa.me/${d}?text=${encodeURIComponent(cb.actionExtra.trim())}`
              : `https://wa.me/${d}`;
          } else if (actionType === 'map') {
            cbHref = /^https?:\/\//i.test(rawCbUrl)
              ? rawCbUrl
              : `https://maps.google.com/?q=${encodeURIComponent(rawCbUrl || '24.7136,46.6753')}`;
          } else if (actionType === 'email') {
            cbHref = `mailto:${rawCbUrl || 'info@example.com'}`;
          } else if (rawCbUrl) {
            cbHref = /^https?:\/\/|^(tel:|mailto:|whatsapp:)/i.test(rawCbUrl) ? rawCbUrl : `https://${rawCbUrl}`;
          }
          return `<button type="button" onclick="setActiveNav(this);openCustom(${escHtml(JSON.stringify(cbHref))})">${inner}</button>`;
        })
        .join('\n      ')}
    </nav>`
      : ''
  }
<script>
  var HOME_URL = ${JSON.stringify(rawUrl)};
  var WA_URL = ${JSON.stringify(waHref)};
  var frame = document.getElementById('siteFrame');
  ${buildSmartToastScript(lang)}
  function syncWebNavInd(){
    var nav = document.getElementById('webNav');
    var ind = document.getElementById('webNavInd');
    if(!nav || !ind) return;
    var activeBtn = nav.querySelector('button.active') || nav.querySelector('button');
    if(!activeBtn){ ind.style.opacity = '0'; return; }
    var nr = nav.getBoundingClientRect();
    var br = activeBtn.getBoundingClientRect();
    ind.style.opacity = '1';
    ind.style.top = (br.top - nr.top) + 'px';
    ind.style.width = br.width + 'px';
    ind.style.height = br.height + 'px';
    ind.style.transform = 'translate3d(' + (br.left - nr.left + nav.scrollLeft) + 'px, 0, 0)';
  }
  function setActiveNav(btn){
    var nav = document.getElementById('webNav');
    if(!nav) return;
    nav.querySelectorAll('button').forEach(function(b){ b.classList.remove('active'); });
    if(btn) btn.classList.add('active');
    syncWebNavInd();
  }
  function goHome(){ frame.src = HOME_URL; }
  function reloadSite(){ frame.src = frame.src; }
  function openCustom(url){
    if(!url) return;
    if(/^(tel:|mailto:|whatsapp:|https:\\/\\/wa\\.me|https:\\/\\/maps\\.google)/i.test(url)){ window.location.href = url; return; }
    frame.src = url;
  }
  function shareApp(){ shareAppSmart(HOME_URL, ${JSON.stringify(rawTitle)}); }
  function openWa(){ window.location.href = WA_URL; }
  window.addEventListener('resize', syncWebNavInd);
  setTimeout(syncWebNavInd, 20);
</script>
</body>
</html>`;
  }

  if (nc.type === 'card') {
    const rawName = (nc.cardName || '').trim() || appName.trim() || (isArOrUr ? 'استوديو الإبداع الرقمي' : 'Digital Creative Studio');
    const rawRole = (nc.cardRole || '').trim() || (isArOrUr ? 'تصميم وتطوير حلول الأعمال الذكية' : 'Smart Business & Digital Solutions');
    const rawBio = (nc.cardBio || '').trim() || (isArOrUr
      ? 'نقدم حلولاً متكاملة لبناء المتاجر والمواقع وتطبيقات الأندرويد بجودة عالية وسرعة تنفيذ فائقة.'
      : 'Building modern storefronts, websites, and mobile applications tailored to elevate your brand.');
    const rawLocation = (nc.cardLocation || '').trim() || (isArOrUr ? 'الرياض، المملكة العربية السعودية' : 'Riyadh, Saudi Arabia');
    const rawPhone = (nc.cardPhone || '').trim() || '+966500000000';
    const rawWhatsapp = (nc.cardWhatsapp || '').trim() || '966500000000';
    const rawSocial = (nc.cardSocialUrl || '').trim() || 'https://example.com';

    const cName = escHtml(rawName);
    const cRole = escHtml(rawRole);
    const cBio = escHtml(rawBio).replace(/\n/g, '<br/>');
    const cLoc = escHtml(rawLocation);
    const phoneDigits = rawPhone.replace(/[^\d+]/g, '');
    const waDigits = rawWhatsapp.replace(/[^\d]/g, '');
    const socialHref = /^https?:\/\//i.test(rawSocial) ? escHtml(rawSocial) : escHtml(`https://${rawSocial}`);
    const mapHref = /^https?:\/\//i.test(rawLocation)
      ? escHtml(rawLocation)
      : `https://maps.google.com/?q=${encodeURIComponent(rawLocation)}`;

    const showPhone = nc.cardShowPhone !== false;
    const showWhatsapp = nc.cardShowWhatsapp !== false;
    const showLocation = nc.cardShowLocation !== false;
    const showSocial = nc.cardShowSocial !== false;
    const showShare = nc.cardShowShare !== false;
    const btnStyle: NoCodeButtonStyle = nc.cardButtonStyle || 'pill';

    const chevronSvg = dir === 'rtl'
      ? '<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>'
      : '<svg class="chev" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';

    const renderedButtons: string[] = [];

    if (showPhone && phoneDigits) {
      renderedButtons.push(
        `<a class="btn primary" href="tel:${escHtml(phoneDigits)}"><span class="ic">${svgIcon('phone')}</span><span class="lbl">${isArOrUr ? 'اتصال الآن' : 'Call Now'}</span>${btnStyle === 'list' ? chevronSvg : ''}</a>`
      );
    }
    if (showWhatsapp && waDigits) {
      renderedButtons.push(
        `<a class="btn wa" href="https://wa.me/${escHtml(waDigits)}"><span class="ic">${svgIcon('message')}</span><span class="lbl">${isArOrUr ? 'واتساب' : 'WhatsApp'}</span>${btnStyle === 'list' ? chevronSvg : ''}</a>`
      );
    }
    if (showLocation && rawLocation) {
      renderedButtons.push(
        `<a class="btn" href="${mapHref}"><span class="ic">${svgIcon('map')}</span><span class="lbl">${isArOrUr ? 'الموقع على الخريطة' : 'Open Map'}</span>${btnStyle === 'list' ? chevronSvg : ''}</a>`
      );
    }
    if (showSocial && socialHref) {
      renderedButtons.push(
        `<a class="btn" href="${socialHref}"><span class="ic">${svgIcon('globe')}</span><span class="lbl">${isArOrUr ? 'الموقع / التواصل' : 'Website / Social'}</span>${btnStyle === 'list' ? chevronSvg : ''}</a>`
      );
    }
    for (const cb of nc.cardCustomButtons || []) {
      if (cb.enabled === false) continue;
      const actionType = cb.actionType || 'url';
      const lbl = escHtml((cb.label || '').trim() || getDefaultActionLabel(actionType, lang));
      const inner = `<span class="ic">${svgIcon(cb.icon || 'link')}</span><span class="lbl">${lbl}</span>${btnStyle === 'list' ? chevronSvg : ''}`;
      const markup = buildSmartButtonMarkup({
        actionType,
        value: cb.url || '',
        extra: cb.actionExtra || '',
        label: lbl,
        className: 'btn primary',
        innerHtml: inner,
        appTitle: rawName,
        totalPages: nc.pages.length || 1,
        allowEmpty: true,
      });
      if (markup) renderedButtons.push(markup);
    }
    if (showShare) {
      renderedButtons.push(
        `<button type="button" class="btn" onclick="shareCard()"><span class="ic">${svgIcon('share')}</span><span class="lbl">${isArOrUr ? 'مشاركة البطاقة' : 'Share Card'}</span>${btnStyle === 'list' ? chevronSvg : ''}</button>`
      );
    }

    const actionsHtml = renderedButtons.join('\n      ');

    const btnBorderRadius = btnStyle === 'pill' ? '999px' : rad.btn;
    const styleCssMap: Record<NoCodeButtonStyle, string> = {
      pill: `
        .actions{display:flex;flex-direction:column;gap:10px;}
        .btn{display:flex;align-items:center;justify-content:center;gap:10px;padding:13px 18px;border-radius:${cornerRadius === 'sharp' ? rad.btn : '999px'};text-decoration:none;font-family:inherit;font-weight:800;font-size:13.5px;border:1px solid var(--border);color:var(--text);background:var(--card);cursor:pointer;transition:transform .15s ease,box-shadow .2s ease;}
        .btn.primary{background:var(--accent);border:var(--accent-border);color:#fff;box-shadow:0 8px 20px color-mix(in srgb,var(--accent) 36%,transparent);}
        .btn.wa{background:#10b981;border-color:transparent;color:#fff;box-shadow:0 8px 20px rgba(16,185,129,0.28);}
        .ic{display:inline-flex;align-items:center;justify-content:center;}`,
      grid: `
        .actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
        .btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:16px 12px;border-radius:${rad.card};text-decoration:none;font-family:inherit;font-weight:800;font-size:12.5px;border:1px solid var(--border);color:var(--text);background:var(--card);cursor:pointer;text-align:center;transition:transform .15s ease;}
        .btn.primary{background:var(--accent);border:var(--accent-border);color:#fff;}
        .btn.wa{background:#10b981;border-color:transparent;color:#fff;}
        .ic{width:36px;height:36px;border-radius:${rad.btn};background:rgba(148,163,184,0.16);display:inline-flex;align-items:center;justify-content:center;}`,
      glass: `
        .actions{display:flex;flex-direction:column;gap:10px;}
        .btn{display:flex;align-items:center;justify-content:center;gap:10px;padding:13px 16px;border-radius:${btnBorderRadius};text-decoration:none;font-family:inherit;font-weight:800;font-size:13.5px;border:1px solid var(--border);color:var(--text);background:color-mix(in srgb,var(--card) 68%,transparent);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:var(--card-shadow);cursor:pointer;transition:transform .15s ease;}
        .btn.primary{background:color-mix(in srgb,var(--accent) 82%,transparent);border-color:color-mix(in srgb,var(--accent) 60%,rgba(255,255,255,0.2));color:#fff;}
        .btn.wa{background:rgba(16,185,129,0.85);border-color:rgba(16,185,129,0.55);color:#fff;}
        .ic{display:inline-flex;align-items:center;justify-content:center;}`,
      outlined: `
        .actions{display:flex;flex-direction:column;gap:10px;}
        .btn{display:flex;align-items:center;justify-content:center;gap:10px;padding:13px 16px;border-radius:${btnBorderRadius};text-decoration:none;font-family:inherit;font-weight:800;font-size:13.5px;border:1.5px solid var(--border);color:var(--text);background:transparent;cursor:pointer;transition:transform .15s ease;}
        .btn.primary{border-color:var(--accent);color:var(--text);background:color-mix(in srgb,var(--accent) 14%,transparent);}
        .btn.wa{border-color:#10b981;color:#10b981;background:rgba(16,185,129,0.08);}
        .ic{display:inline-flex;align-items:center;justify-content:center;}`,
      circular: `
        .actions{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 12px;padding:6px 0;}
        .btn{display:flex;flex-direction:column;align-items:center;gap:7px;width:74px;padding:0;border:0;background:transparent;color:var(--text);font-family:inherit;text-decoration:none;font-weight:700;font-size:11px;cursor:pointer;text-align:center;transition:transform .15s ease;}
        .ic{width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--card);border:1px solid var(--border);color:var(--text);box-shadow:var(--card-shadow);}
        .btn.primary .ic{background:var(--accent);border:var(--accent-border);color:#fff;}
        .btn.wa .ic{background:#10b981;border-color:transparent;color:#fff;}
        .lbl{line-height:1.25;max-width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}`,
      list: `
        .actions{display:flex;flex-direction:column;gap:8px;}
        .btn{display:flex;align-items:center;gap:12px;padding:11px 14px;border-radius:${btnBorderRadius};text-decoration:none;font-family:inherit;font-weight:700;font-size:13.5px;border:1px solid var(--border);color:var(--text);background:var(--card);cursor:pointer;box-shadow:var(--card-shadow);transition:transform .15s ease;}
        .ic{width:36px;height:36px;border-radius:${rad.btn};display:inline-flex;align-items:center;justify-content:center;background:rgba(148,163,184,0.14);color:var(--text);flex-shrink:0;}
        .btn.primary .ic{background:var(--accent);color:#fff;}
        .btn.wa .ic{background:#10b981;color:#fff;}
        .lbl{flex:1;text-align:start;}
        .chev{opacity:0.55;flex-shrink:0;}`,
    };

    const animSelector = btnStyle === 'circular' ? '.btn.primary .ic' : '.btn.primary';
    const animCss = getButtonAnimationCss(buttonAnimation, animSelector);

    return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<title>${cName}</title>
${fontCfg.linkTag}
<style>
  ${themeVars}
  *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
  body{font-family:${fontCfg.family};background:radial-gradient(circle at top,color-mix(in srgb,var(--accent) 16%,var(--bg)),var(--bg) 58%);color:var(--text);min-height:100vh;padding:18px 16px 32px;}
  .wrap{max-width:480px;margin:0 auto;display:flex;flex-direction:column;gap:14px;}
  .hero{background:linear-gradient(145deg,color-mix(in srgb,var(--accent) 22%,var(--surface)),var(--surface));border:1px solid var(--border);border-radius:${rad.card};padding:22px 18px;text-align:center;box-shadow:var(--card-shadow);}
  .avatar{width:82px;height:82px;border-radius:${rad.card};margin:0 auto 12px;background:var(--accent);border:var(--accent-border);display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:900;color:#fff;overflow:hidden;box-shadow:0 10px 26px rgba(0,0,0,0.28);}
  .avatar img{width:100%;height:100%;object-fit:cover;}
  h1{font-size:21px;font-weight:900;margin-bottom:5px;}
  .role{font-size:13px;font-weight:700;color:var(--accent);margin-bottom:12px;}
  .bio{font-size:13px;line-height:1.68;color:var(--muted);text-align:start;background:var(--bio-bg);padding:12px 14px;border-radius:${rad.btn};border:1px solid var(--border);}
  ${styleCssMap[btnStyle]}
  .btn:active{transform:scale(0.95);}
  .info-card{background:var(--card);border:1px solid var(--border);border-radius:${rad.btn};padding:12px 14px;font-size:12.5px;color:var(--muted);display:flex;align-items:center;gap:10px;box-shadow:var(--card-shadow);}
  .info-card svg{color:var(--accent);flex-shrink:0;}
  ${animCss}
</style>
</head>
<body>
  <div class="wrap">
    <div class="hero">
      <div class="avatar">
        ${nc.cardLogoDataUrl ? `<img src="${nc.cardLogoDataUrl}" alt="${cName}"/>` : escHtml(rawName.slice(0, 2).toUpperCase())}
      </div>
      <h1>${cName}</h1>
      ${cRole ? `<div class="role">${cRole}</div>` : ''}
      ${cBio ? `<div class="bio">${cBio}</div>` : ''}
    </div>

    ${actionItemsHtml(actionsHtml)}

    ${showLocation && cLoc ? `<div class="info-card">${svgIcon('map')}<span>${cLoc}</span></div>` : ''}
  </div>
<script>
  ${buildSmartToastScript(lang)}
  function shareCard(){
    var txt = ${JSON.stringify(`${rawName} — ${rawRole}\n${showPhone ? rawPhone : ''}\n${showSocial ? rawSocial : ''}`.trim())};
    shareAppSmart(txt, ${JSON.stringify(rawName)});
  }
</script>
</body>
</html>`;
  }

  // Default: Offline Multi-Page / Content App Builder
  const pages = nc.pages.length
    ? nc.pages
    : [
        {
          id: 'default',
          title: '',
          body: '',
          imageDataUrl: null,
          linkLabel: '',
          linkUrl: '',
          actionType: 'url' as const,
          actionExtra: '',
        },
      ];

  const resolvePageTitle = (pTitle: string, idx: number): string => {
    const trimmed = (pTitle || '').trim();
    if (trimmed && !DEFAULT_PAGE_TITLES.has(trimmed)) return trimmed;
    if (idx === 0) return loc.pageHome;
    if (idx === 1) return loc.page2;
    return `${loc.pageN} ${idx + 1}`;
  };

  const resolvePageBody = (pBody: string, idx: number): string => {
    const trimmed = (pBody || '').trim();
    if (trimmed && !DEFAULT_PAGE_BODIES.has(trimmed)) return trimmed;
    if (idx === 0) {
      return loc.pageHomeBody;
    }
    return loc.pageOtherBody;
  };

  const isTopTabs = nc.navStyle === 'tabs';
  const showBottomNav = nc.showBottomNav !== false;
  const isPills = nc.navStyle === 'pills';
  const pageBtnStyle: NoCodePageBtnStyle = nc.pagesButtonStyle || 'pill';

  const effectiveBtnRadius =
    pageBtnStyle === 'pill' && cornerRadius !== 'sharp' ? '999px' : rad.btn;

  const ctaStyleCss: Record<NoCodePageBtnStyle, string> = {
    pill: `border-radius:${effectiveBtnRadius};background:var(--accent);color:#fff;border:var(--accent-border);box-shadow:0 8px 20px color-mix(in srgb,var(--accent) 35%,transparent);`,
    rounded: `border-radius:${rad.btn};background:var(--accent);color:#fff;border:var(--accent-border);`,
    glass: `border-radius:${rad.btn};background:color-mix(in srgb,var(--accent) 76%,rgba(255,255,255,0.14));color:#fff;border:1px solid rgba(255,255,255,0.24);backdrop-filter:blur(12px);`,
    outlined: `border-radius:${rad.btn};background:transparent;color:var(--accent);border:1.5px solid var(--accent);`,
  };

  const navButtonsHtml = pages
    .map(
      (p, idx) =>
        `<button type="button" class="nav-btn ${idx === 0 ? 'active' : ''}" onclick="switchPage(${idx})">${escHtml(
          resolvePageTitle(p.title || '', idx)
        )}</button>`
    )
    .join('');

  const pagesHtml = pages
    .map((p, idx) => {
      const resolvedTitle = resolvePageTitle(p.title || '', idx);
      const safeBody = escHtml(resolvePageBody(p.body || '', idx)).replace(/\n/g, '<br/>');
      const actionType = p.actionType || 'url';
      const lbl = escHtml(p.linkLabel.trim() || getDefaultActionLabel(actionType, lang));
      const ctaMarkup = buildSmartButtonMarkup({
        actionType,
        value: p.linkUrl || '',
        extra: p.actionExtra || '',
        label: lbl,
        className: 'cta',
        innerHtml: `${lbl}${actionType === 'url' ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:middle;margin-inline-start:6px;"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>' : ''}`,
        appTitle: rawTitle,
        totalPages: pages.length,
        allowEmpty: actionType === 'share' || actionType === 'page' || Boolean(p.linkLabel.trim()),
      });

      return `<section class="page ${idx === 0 ? 'active' : ''}" data-idx="${idx}">
        <div class="card">
          ${p.imageDataUrl ? `<img class="hero-img" src="${p.imageDataUrl}" alt="${escHtml(resolvedTitle)}"/>` : ''}
          <h2>${escHtml(resolvedTitle)}</h2>
          <div class="body-txt">${safeBody}</div>
          ${ctaMarkup || ''}
        </div>
      </section>`;
    })
    .join('');

  const navBtnRad = isPills ? (cornerRadius === 'sharp' ? rad.navBtn : '999px') : rad.navBtn;
  const animCss = getButtonAnimationCss(buttonAnimation, '.cta');

  return `<!DOCTYPE html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"/>
<title>${title}</title>
${fontCfg.linkTag}
<style>
  ${themeVars}
  *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}
  body{font-family:${fontCfg.family};background:var(--bg);color:var(--text);min-height:100vh;padding-bottom:${
    isTopTabs || !showBottomNav ? '28px' : '84px'
  };}
  header{position:sticky;top:0;z-index:20;background:var(--nav-bg);backdrop-filter:blur(12px);border-bottom:1px solid var(--border);padding:14px 16px;display:flex;align-items:center;justify-content:space-between;gap:10px;}
  .hdr-title{font-weight:900;font-size:17px;display:flex;align-items:center;gap:8px;}
  .hdr-dot{width:10px;height:10px;border-radius:50%;background:var(--accent);box-shadow:0 0 10px color-mix(in srgb,var(--accent) 60%,transparent);}
  main{max-width:640px;margin:0 auto;padding:16px;}
  .page{display:none;animation:fadeIn .24s cubic-bezier(0.22,1,0.36,1);}
  .page.active{display:block;}
  @keyframes fadeIn{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:none;}}
  .card{background:var(--card);border:1px solid var(--border);border-radius:${rad.card};padding:18px;box-shadow:var(--card-shadow);display:flex;flex-direction:column;gap:12px;}
  .hero-img{width:100%;max-height:240px;object-fit:cover;border-radius:${rad.img};border:1px solid var(--border);}
  h2{font-size:19px;font-weight:900;color:var(--text);}
  .body-txt{font-size:14.5px;line-height:1.75;color:var(--muted);}
  .cta{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:12px 16px;font-family:inherit;font-weight:800;font-size:13.5px;text-decoration:none;margin-top:4px;cursor:pointer;transition:transform .16s ease,opacity .2s ease;${ctaStyleCss[pageBtnStyle]}}
  .cta:active{transform:scale(0.95);}
  .nav-wrap{${
    isTopTabs
      ? 'display:flex;gap:8px;overflow-x:auto;padding:8px 14px;background:var(--nav-bg);backdrop-filter:blur(12px);border-bottom:1px solid var(--border);position:sticky;top:52px;z-index:19;'
      : isPills
        ? `position:fixed;bottom:12px;left:12px;right:12px;z-index:30;background:var(--nav-bg);backdrop-filter:blur(14px);border:1px solid var(--border);border-radius:${rad.nav};padding:6px;display:flex;gap:6px;overflow-x:auto;box-shadow:0 12px 30px rgba(0,0,0,0.35);`
        : 'position:fixed;bottom:0;left:0;right:0;z-index:30;background:var(--nav-bg);backdrop-filter:blur(12px);border-top:1px solid var(--border);padding:8px 10px calc(8px + env(safe-area-inset-bottom));display:flex;gap:6px;overflow-x:auto;'
  }}
  .nav-indicator{position:absolute;left:0;border-radius:${navBtnRad};background:var(--accent);border:var(--accent-border);box-shadow:0 4px 16px color-mix(in srgb,var(--accent) 42%,transparent);transition:transform .3s cubic-bezier(0.22,1,0.36,1),width .3s cubic-bezier(0.22,1,0.36,1),height .3s ease,opacity .2s;z-index:0;pointer-events:none;}
  .nav-btn{position:relative;z-index:1;flex:1;min-width:86px;padding:10px 12px;border-radius:${navBtnRad};border:0;background:transparent;color:var(--nav-text);font-family:inherit;font-weight:800;font-size:12.5px;cursor:pointer;white-space:nowrap;transition:color .22s ease,transform .15s ease;}
  .nav-btn:active{transform:scale(0.95);}
  .nav-btn.active{color:#fff;}
  ${animCss}
</style>
</head>
<body>
  <header>
    <div class="hdr-title"><span class="hdr-dot"></span><span>${title}</span></div>
  </header>
  ${isTopTabs ? `<nav class="nav-wrap" id="pageNav"><span class="nav-indicator" id="pageNavInd" aria-hidden="true"></span>${navButtonsHtml}</nav>` : ''}
  <main>${pagesHtml}</main>
  ${!isTopTabs && showBottomNav ? `<nav class="nav-wrap" id="pageNav"><span class="nav-indicator" id="pageNavInd" aria-hidden="true"></span>${navButtonsHtml}</nav>` : ''}
<script>
  ${buildSmartToastScript(lang)}
  function syncNavIndicator(){
    var nav = document.getElementById('pageNav');
    var ind = document.getElementById('pageNavInd');
    if(!nav || !ind) return;
    var activeBtn = nav.querySelector('.nav-btn.active') || nav.querySelector('.nav-btn');
    if(!activeBtn){ ind.style.opacity = '0'; return; }
    var nr = nav.getBoundingClientRect();
    var br = activeBtn.getBoundingClientRect();
    ind.style.opacity = '1';
    ind.style.top = (br.top - nr.top) + 'px';
    ind.style.width = br.width + 'px';
    ind.style.height = br.height + 'px';
    ind.style.transform = 'translate3d(' + (br.left - nr.left + nav.scrollLeft) + 'px, 0, 0)';
  }
  function switchPage(idx){
    document.querySelectorAll('.page').forEach(function(el){ el.classList.toggle('active', Number(el.dataset.idx) === idx); });
    document.querySelectorAll('.nav-btn').forEach(function(el, i){ el.classList.toggle('active', i === idx); });
    syncNavIndicator();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  window.addEventListener('resize', syncNavIndicator);
  setTimeout(syncNavIndicator, 20);
</script>
</body>
</html>`;
}

function actionItemsHtml(actionsHtml: string): string {
  return actionsHtml.trim() ? `<div class="actions">\n      ${actionsHtml}\n    </div>` : '';
}
