export const PHARMACY_CONFIG = {
  name: 'صيدلية البسمة المركزية',
  whatsappNumber: '2180921702647',
  appsScriptExecUrl: 'https://script.google.com/macros/s/AKfycbzOkYjntDIQ7m29fvT_ZMwayQcMeITLMbCwYythbS-fZyUpPE1bBwlf9aUPsuhP0uQWbA/exec',
  logoUrl: './logo.png',
  theme: {
    primary: '#0B7A9E',
    accent: '#2EA44F',
    surface: '#F4F7F9',
  },
  categories: [
    'الكل',
    'الأدوية',
    'المعدات الطبية',
    'مستلزمات الام و الطفل',
    'الحفاظات',
    'الحليب',
    'منتجات العناية بالبشرة و الشعر',
    'الفيتامينات',
  ],
} as const;
export const CATEGORY_ICONS: Record<string, string> = {
  'الكل': '✨',
  'الأدوية': '💊',
  'المعدات الطبية': '🩺',
  'مستلزمات الام و الطفل': '👶',
  'الحفاظات': '🧷',
  'الحليب': '🍼',
  'منتجات العناية بالبشرة و الشعر': '🧴',
  'الفيتامينات': '🍊',
};
