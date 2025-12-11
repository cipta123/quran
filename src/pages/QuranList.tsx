import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import Loading from '../components/common/Loading';
import Skeleton from '../components/common/Skeleton';
import { getSurahList } from '../services/quranApi';
import type { Surah } from '../types/quran';

export default function QuranList() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSurahs();
  }, []);

  const loadSurahs = async () => {
    try {
      const data = await getSurahList();
      setSurahs(data);
    } catch (error) {
      console.error('Error loading surahs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="pb-20 safe-top">
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border p-4">
          <Link to="/" className="inline-block mb-4">
            <ArrowLeft size={24} className="text-foreground" />
          </Link>
          <Skeleton className="h-8 w-48 mb-4" />
        </div>
        <div className="p-4 space-y-3">
          {[...Array(10)].map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20 safe-top">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="p-4">
          <Link to="/" className="inline-block mb-4">
            <ArrowLeft size={24} className="text-foreground" />
          </Link>
          <h1 className="text-2xl font-bold">Al-Quran</h1>
          <p className="text-sm text-muted-foreground">114 Surah</p>
        </div>
      </div>

      <div className="p-4 space-y-2">
        {surahs.map((surah, index) => (
          <motion.div
            key={surah.number}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.02 }}
          >
            <Link to={`/surah/${surah.number}`}>
              <div className="p-4 bg-card rounded-xl elevation-1 hover:elevation-2 transition-all active:scale-[0.98] touch-target">
                <div className="flex items-center gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                    <span className="text-primary-600 dark:text-primary-400 font-semibold">
                      {surah.number}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg truncate">{surah.name}</h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {surah.englishNameTranslation}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {surah.numberOfAyahs} Ayat • {surah.revelationType}
                    </p>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

