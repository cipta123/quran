export const QURAN_API_BASE = 'https://api.alquran.cloud/v1';

export const QURAN_COM_API = 'https://api.quran.com/api/v4';

export const LANGUAGES = {
  id: 'Indonesian',
  en: 'English',
  ar: 'Arabic',
} as const;

export const NAVIGATION_TABS = [
  { id: 'home', label: 'Home', icon: 'Home' },
  { id: 'search', label: 'Search', icon: 'Search' },
  { id: 'bookmarks', label: 'Bookmarks', icon: 'Bookmark' },
  { id: 'settings', label: 'Settings', icon: 'Settings' },
] as const;

export const STORAGE_KEYS = {
  BOOKMARKS: 'quran_bookmarks',
  NOTES: 'quran_notes',
  SETTINGS: 'quran_settings',
  LAST_READ: 'quran_last_read',
  THEME: 'quran_theme',
} as const;

export const RECITERS = [
  { id: 7, name: "Mishary Rashid Alafasy" },
  { id: 1, name: "Abdul Basit (Murattal)" },
  { id: 3, name: "Saud Al-Shuraim" },
  { id: 4, name: "Abdurrahman As-Sudais" },
] as const;

export const DEFAULT_SETTINGS = {
  language: 'id' as keyof typeof LANGUAGES,
  fontSize: 16,
  lineHeight: 1.8,
  theme: 'system' as 'light' | 'dark' | 'system',
  audioReciter: 7, // Default to Mishary Rashid Alafasy
  autoPlay: false,
} as const;

export const ANIMATION_DURATION = {
  fast: 150,
  normal: 300,
  slow: 500,
} as const;

