import type { SearchResult, AyatWithTranslation } from '../types/quran';
import { getAyat, getTranslation } from './quranApi';

// Simple search index
const searchIndex = new Map<string, SearchResult[]>();

export async function searchWords(query: string): Promise<SearchResult[]> {
  if (!query || query.length < 2) return [];

  const normalizedQuery = query.toLowerCase().trim();
  
  // Check cache first
  if (searchIndex.has(`words_${normalizedQuery}`)) {
    return searchIndex.get(`words_${normalizedQuery}`)!;
  }

  const results: SearchResult[] = [];
  const MAX_RESULTS = 100; // Limit results for performance
  const MAX_SURAH = 114; // Search all surahs but limit results

  // Search in batches for better performance
  const batchSize = 10;
  for (let batchStart = 1; batchStart <= MAX_SURAH && results.length < MAX_RESULTS; batchStart += batchSize) {
    const batchEnd = Math.min(batchStart + batchSize - 1, MAX_SURAH);
    
    // Process batch in parallel
    const batchPromises = [];
    for (let surah = batchStart; surah <= batchEnd && results.length < MAX_RESULTS; surah++) {
      batchPromises.push(
        (async () => {
          try {
            const [ayats, translations] = await Promise.all([
              getAyat(surah),
              getTranslation(surah, 'id'),
            ]);

            ayats.forEach((ayat, index) => {
              if (results.length >= MAX_RESULTS) return;
              
              const translation = translations[index];
              const searchText = `${ayat.text} ${translation?.text || ''}`.toLowerCase();
              
              if (searchText.includes(normalizedQuery)) {
                // Highlight matching text
                const highlightedText = highlightMatch(ayat.text, query);
                
                results.push({
                  surahNumber: surah,
                  ayatNumber: ayat.numberInSurah,
                  text: ayat.text,
                  translation: translation?.text || '',
                  highlightedText,
                });
              }
            });
          } catch (error) {
            console.error(`Error searching in surah ${surah}:`, error);
          }
        })()
      );
    }
    
    await Promise.all(batchPromises);
    
    // Stop if we have enough results
    if (results.length >= MAX_RESULTS) break;
  }

  // Cache results
  searchIndex.set(`words_${normalizedQuery}`, results);
  
  return results;
}

export async function searchByMeaning(query: string): Promise<SearchResult[]> {
  if (!query || query.length < 2) return [];

  const normalizedQuery = query.toLowerCase().trim();
  
  // Check cache first
  if (searchIndex.has(`meaning_${normalizedQuery}`)) {
    return searchIndex.get(`meaning_${normalizedQuery}`)!;
  }

  const results: SearchResult[] = [];
  const MAX_RESULTS = 100; // Limit results for performance
  const MAX_SURAH = 114; // Search all surahs but limit results

  // Search in translations - process in batches for better performance
  const batchSize = 10;
  for (let batchStart = 1; batchStart <= MAX_SURAH && results.length < MAX_RESULTS; batchStart += batchSize) {
    const batchEnd = Math.min(batchStart + batchSize - 1, MAX_SURAH);
    
    // Process batch in parallel
    const batchPromises = [];
    for (let surah = batchStart; surah <= batchEnd && results.length < MAX_RESULTS; surah++) {
      batchPromises.push(
        (async () => {
          try {
            const [ayats, translations] = await Promise.all([
              getAyat(surah),
              getTranslation(surah, 'id'),
            ]);

            translations.forEach((translation, index) => {
              if (results.length >= MAX_RESULTS) return;
              
              if (translation.text.toLowerCase().includes(normalizedQuery)) {
                const ayat = ayats[index];
                results.push({
                  surahNumber: surah,
                  ayatNumber: ayat.numberInSurah,
                  text: ayat.text,
                  translation: translation.text,
                  highlightedText: highlightMatch(translation.text, query),
                });
              }
            });
          } catch (error) {
            console.error(`Error searching meaning in surah ${surah}:`, error);
          }
        })()
      );
    }
    
    await Promise.all(batchPromises);
    
    // Stop if we have enough results
    if (results.length >= MAX_RESULTS) break;
  }

  // Cache results
  searchIndex.set(`meaning_${normalizedQuery}`, results);
  
  return results;
}

function highlightMatch(text: string, query: string): string {
  const regex = new RegExp(`(${query})`, 'gi');
  return text.replace(regex, '<mark class="bg-yellow-200 dark:bg-yellow-900">$1</mark>');
}

export function clearSearchCache(): void {
  searchIndex.clear();
}

