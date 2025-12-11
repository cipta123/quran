export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: 'Meccan' | 'Medinan';
}

export interface Ayat {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean;
}

export interface Translation {
  text: string;
  language: string;
  name: string;
}

export interface Tafsir {
  text: string;
  source: string;
}

export interface AyatWithTranslation extends Ayat {
  surahNumber: number;
  translations: Translation[];
  tafsir?: Tafsir;
  audio?: string;
}

export interface Bookmark {
  id: string;
  surahNumber: number;
  ayatNumber: number;
  createdAt: number;
  note?: string;
}

export interface SearchResult {
  surahNumber: number;
  ayatNumber: number;
  text: string;
  translation: string;
  highlightedText?: string;
}

export interface AudioReciter {
  id: number;
  name: string;
  recitationStyle: string;
  audioUrl: string;
}

