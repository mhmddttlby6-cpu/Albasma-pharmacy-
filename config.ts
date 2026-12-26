export const PHARMACY_CONFIG = {
  name: 'صيدلية البسمة المركزية',
  whatsappNumber: '2180921702647',
  appScriptExecUrl: 'https://script.google.com/macros/s/AKfycbzOkYjntDIQ7m29fvT_ZMwayQcMelTLMbCwYythbS-fZyUpPE1bBwIf9aUPsuhP0uQWbA/exec', // <-- ضع رابط Google Apps Script الخاص بك هنا كما كان في القديم
  logoUrl: 'https://raw.githubusercontent.com/mhmddttlby6-cpu/Albasma-pharmacy-/main/logo.png',

  about: {
    tagline: 'رعايتك الصحية أقرب وأسهل — أصناف أصلية واستشارة صيدلانية موثوقة.',
    address: 'ليبيا (اكتب العنوان الدقيق للصيدلية هنا)',
    workingHours: 'يومياً من 9:00 صباحاً حتى 11:00 مساءً',
    phoneDisplay: '0921702647',
    deliveryNote: 'التوصيل متاح للأصناف التي تحمل شعار الدراجة.',
    safetyNote: 'الأدوية التي تتطلب وصفة طبية تتم مراجعتها مع الصيدلي قبل الصرف.',
  },

  theme: {
    primary: '#0B7A9E',
    accent: '#2EA44F',
    surface: '#F4F7F9',
    danger: '#D93025',
  },

  categories: [
    'الكل',
    'الأدوية',
    'الباقات',
    'المعدات الطبية',
    'مستلزمات الام و الطفل',
    'الحفاظات',
    'الحليب',
    'منتجات العناية بالبشرة و الشعر',
    'الفيتامينات',
  ],

  medicineSubcategories: [
    'الكل',
    'ضغط',
    'سكري',
    'مسكنات',
    'مضادات حيوية',
    'معدة وهضم',
    'حساسية وبرد',
    'أخرى',
  ],
} as const;

export const CATEGORY_ICONS: Record<string, string> = {
  'الكل': '✨',
  'الأدوية': '💊',
  'الباقات': '🎁',
  'المعدات الطبية': '🩺',
  'مستلزمات الام و الطفل': '👶',
  'الحفاظات': '🧷',
  'الحليب': '🍼',
  'منتجات العناية بالبشرة و الشعر': '🧴',
  'الفيتامينات': '🍊',
};
