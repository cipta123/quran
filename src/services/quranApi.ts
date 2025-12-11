import axios from 'axios';
import type { Surah, Ayat, Translation, Tafsir } from '../types/quran';

const API_BASE = 'https://api.alquran.cloud/v1';

// Cache untuk mengurangi API calls
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

// Helper to get language from settings
function getLanguageFromSettings(): string {
  if (typeof window === 'undefined') return 'id';
  const settings = localStorage.getItem('quran_settings');
  if (settings) {
    try {
      const parsed = JSON.parse(settings);
      return parsed.language || 'id';
    } catch {
      return 'id';
    }
  }
  return 'id';
}

async function getCached<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const cached = cache.get(key);
  const now = Date.now();

  if (cached && now - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }

  const data = await fetcher();
  cache.set(key, { data, timestamp: now });
  return data;
}

export async function getSurahList(): Promise<Surah[]> {
  return getCached('surah-list', async () => {
    try {
      const response = await axios.get(`${API_BASE}/surah`);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching surah list:', error);
      // Fallback to local data if API fails
      return getLocalSurahList();
    }
  });
}

export async function getSurah(number: number): Promise<Surah> {
  return getCached(`surah-${number}`, async () => {
    try {
      const response = await axios.get(`${API_BASE}/surah/${number}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error fetching surah ${number}:`, error);
      throw error;
    }
  });
}

export async function getAyat(surahNumber: number): Promise<Ayat[]> {
  return getCached(`ayat-${surahNumber}`, async () => {
    try {
      const response = await axios.get(`${API_BASE}/surah/${surahNumber}`);
      return response.data.data.ayahs;
    } catch (error) {
      console.error(`Error fetching ayat for surah ${surahNumber}:`, error);
      throw error;
    }
  });
}

export async function getTranslation(
  surahNumber: number,
  language?: string
): Promise<Translation[]> {
  // Use language from settings if not provided
  if (!language) {
    language = getLanguageFromSettings();
  }
  const cacheKey = `translation-${surahNumber}-${language}`;
  return getCached(cacheKey, async () => {
    try {
      // Al-Quran Cloud API - Try multiple endpoint formats
      // Format 1: /surah/{surahNumber}/editions/{editionIdentifier}
      // Format 2: /surah/{surahNumber}/{editionIdentifier}
      // Indonesian translations: id.indonesian, id.muntakhab, id.jalalayn
      // English translations: en.ahmedali, en.sahih, en.pickthall
      
      const translationIds = language === 'id' 
        ? ['id.indonesian', 'id.muntakhab', '33'] 
        : ['en.ahmedali', 'en.sahih', '131'];
      
      // Try each translation ID
      for (const translationId of translationIds) {
        try {
          // Try editions endpoint first
          const response = await axios.get(
            `${API_BASE}/surah/${surahNumber}/editions/${translationId}`
          );
          
          if (response.data && response.data.data && response.data.data.length > 0) {
            const editionData = response.data.data[0];
            if (editionData.ayahs && editionData.ayahs.length > 0) {
              const translations = editionData.ayahs.map((ayah: any) => {
                let translationText = ayah.text || '';
                // Remove HTML tags and clean up
                translationText = translationText.replace(/<[^>]*>/g, '').trim();
                // Check if it's actually Indonesian (not Arabic)
                // Arabic text usually contains specific Unicode ranges
                const isArabic = /[\u0600-\u06FF]/.test(translationText);
                
                if (language === 'id' && isArabic) {
                  // Skip if it's Arabic when we want Indonesian
                  return null;
                }
                
                return {
                  text: translationText,
                  language,
                  name: language === 'id' ? 'Terjemahan Bahasa Indonesia' : 'English Translation',
                };
              }).filter((t: any) => t !== null);
              
              if (translations.length > 0) {
                return translations;
              }
            }
          }
          
          // Try direct endpoint
          const directResponse = await axios.get(
            `${API_BASE}/surah/${surahNumber}/${translationId}`
          );
          
          if (directResponse.data && directResponse.data.data && directResponse.data.data.ayahs) {
            const translations = directResponse.data.data.ayahs.map((ayah: any) => {
              let translationText = ayah.text || '';
              translationText = translationText.replace(/<[^>]*>/g, '').trim();
              const isArabic = /[\u0600-\u06FF]/.test(translationText);
              
              if (language === 'id' && isArabic) {
                return null;
              }
              
              return {
                text: translationText,
                language,
                name: language === 'id' ? 'Terjemahan Bahasa Indonesia' : 'English Translation',
              };
            }).filter((t: any) => t !== null);
            
            if (translations.length > 0) {
              return translations;
            }
          }
        } catch (err) {
          // Continue to next translation ID
          continue;
        }
      }
      
      return [];
    } catch (error) {
      console.error(`Error fetching translation for surah ${surahNumber}:`, error);
      
      // Fallback: Try Quran.com API
      try {
        const quranComResponse = await axios.get(
          `https://api.quran.com/api/v4/quran/translations/${language === 'id' ? '33' : '131'}?chapter_number=${surahNumber}`
        );
        
        if (quranComResponse.data && quranComResponse.data.translations) {
          return quranComResponse.data.translations.map((trans: any) => {
            let text = trans.text || '';
            text = text.replace(/<[^>]*>/g, '').trim();
            return {
              text,
              language,
              name: 'Translation',
            };
          });
        }
      } catch (fallbackError) {
        console.error('Fallback API also failed:', fallbackError);
      }
      
      return [];
    }
  });
}

export async function getAudioUrl(surahNumber: number, reciterId: number = 7): Promise<string> {
  // Quran.com CDN - reliable audio source with CORS support
  // List quran.com reciter identifiers
  const reciters: Record<number, string> = {
    7: "ar.alafasy",           // Mishary Rashid Alafasy (default)
    1: "ar.abdulbasitmurattal", // Abdul Basit Murattal
    3: "ar.saoodshuraym",       // Saud Al-Shuraim
    4: "ar.abdurrahmaansudais", // Abdurrahman As-Sudais
  };

  const reciter = reciters[reciterId] || reciters[7];
  const surah = String(surahNumber);

  // Quran.com CDN - works with CORS, no auth needed
  // Format: /quran/audio-surah/{bitrate}/{reciter}/{surah}.mp3
  return `https://cdn.islamic.network/quran/audio-surah/128/${reciter}/${surah}.mp3`;
}

// Tafsir API using EQuran.id
export interface TafsirData {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tafsir: {
    ayat: number;
    teks: string;
  }[];
}

export async function getTafsir(surahNumber: number): Promise<TafsirData | null> {
  const cacheKey = `tafsir_${surahNumber}`;
  
  return getCached(cacheKey, async () => {
    try {
      const response = await axios.get(`https://equran.id/api/v2/tafsir/${surahNumber}`);
      
      if (response.data && response.data.data) {
        return response.data.data as TafsirData;
      }
      
      return null;
    } catch (error) {
      console.error(`Error fetching tafsir for surah ${surahNumber}:`, error);
      return null;
    }
  });
}

export async function getTafsirByAyat(surahNumber: number, ayatNumber: number): Promise<Tafsir | null> {
  try {
    const tafsirData = await getTafsir(surahNumber);
    
    if (!tafsirData || !tafsirData.tafsir) {
      return null;
    }
    
    const ayatTafsir = tafsirData.tafsir.find(t => t.ayat === ayatNumber);
    
    if (!ayatTafsir) {
      return null;
    }
    
    return {
      text: ayatTafsir.teks,
      source: 'Kementerian Agama RI',
    };
  } catch (error) {
    console.error(`Error getting tafsir for ayat ${surahNumber}:${ayatNumber}:`, error);
    return null;
  }
}

// Fallback local data
function getLocalSurahList(): Surah[] {
  // Basic surah list - will be expanded
  return Array.from({ length: 114 }, (_, i) => ({
    number: i + 1,
    name: `Surah ${i + 1}`,
    englishName: `Surah ${i + 1}`,
    englishNameTranslation: `Surah ${i + 1}`,
    numberOfAyahs: 0,
    revelationType: 'Meccan' as const,
  }));
}

