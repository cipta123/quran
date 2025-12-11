import { useState, useEffect } from 'react';
import { Search as SearchIcon, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { debounce } from '../utils/helpers';
import { searchByMeaning, searchWords } from '../services/searchService';
import type { SearchResult } from '../types/quran';
import Skeleton from '../components/common/Skeleton';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchType, setSearchType] = useState<'words' | 'meaning'>('meaning');

  const performSearch = async (searchQuery: string) => {
    if (!searchQuery || searchQuery.length < 2) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const searchResults = searchType === 'words'
        ? await searchWords(searchQuery)
        : await searchByMeaning(searchQuery);
      setResults(searchResults);
    } catch (error) {
      console.error('Search error:', error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = debounce(performSearch, 200);

  useEffect(() => {
    debouncedSearch(query);
  }, [query, searchType]);

  return (
    <div className="pb-20 safe-top">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border p-4">
        <h1 className="text-2xl font-bold mb-4">Pencarian</h1>
        <div className="relative mb-3">
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Cari kata atau makna..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          {loading && (
            <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 animate-spin text-muted-foreground" size={20} />
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setSearchType('meaning')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              searchType === 'meaning'
                ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            Makna
          </button>
          <button
            onClick={() => setSearchType('words')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
              searchType === 'words'
                ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400'
                : 'bg-muted text-muted-foreground'
            }`}
          >
            Kata
          </button>
        </div>
      </div>

      <div className="p-4">
        {loading && query ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : results.length > 0 ? (
          <div className="space-y-3">
            <div className="mb-4 px-2">
              <p className="text-sm text-muted-foreground">
                Ditemukan <span className="font-semibold text-primary-600 dark:text-primary-400">{results.length}</span> hasil
              </p>
            </div>
            {results.map((result) => (
              <motion.div
                key={`${result.surahNumber}-${result.ayatNumber}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
              >
                <Link to={`/surah/${result.surahNumber}`}>
                  <div className="bg-card rounded-xl elevation-1 p-4 hover:elevation-2 transition-all active:scale-[0.98]">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                        <span className="text-primary-600 dark:text-primary-400 text-xs font-semibold">
                          {result.ayatNumber}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-muted-foreground mb-2">
                          Surah {result.surahNumber}
                        </p>
                        <p
                          className="text-sm leading-relaxed"
                          dangerouslySetInnerHTML={{
                            __html: result.highlightedText || result.translation,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : query ? (
          <div className="text-center text-muted-foreground py-8">
            <p>Tidak ada hasil ditemukan</p>
          </div>
        ) : (
          <div className="text-center text-muted-foreground py-8">
            <p>Mulai mengetik untuk mencari...</p>
          </div>
        )}
      </div>
    </div>
  );
}

