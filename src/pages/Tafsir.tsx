import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, FileText, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';
import Loading from '../components/common/Loading';
import { getSurahList, getSurah, getTafsir, getAyat } from '../services/quranApi';
import type { Surah, TafsirData } from '../services/quranApi';
import type { Ayat } from '../types/quran';

export default function Tafsir() {
  const { surah: surahParam, ayat: ayatParam } = useParams<{ surah?: string; ayat?: string }>();
  const navigate = useNavigate();
  
  const [surahList, setSurahList] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
  const [tafsirData, setTafsirData] = useState<TafsirData | null>(null);
  const [ayats, setAyats] = useState<Ayat[]>([]);
  const [selectedAyat, setSelectedAyat] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingTafsir, setLoadingTafsir] = useState(false);

  useEffect(() => {
    loadSurahList();
  }, []);

  useEffect(() => {
    if (surahParam) {
      const surahNum = parseInt(surahParam);
      if (!isNaN(surahNum)) {
        loadSurahAndTafsir(surahNum);
        if (ayatParam) {
          const ayatNum = parseInt(ayatParam);
          if (!isNaN(ayatNum)) {
            setSelectedAyat(ayatNum);
          }
        }
      }
    }
  }, [surahParam, ayatParam]);

  const loadSurahList = async () => {
    try {
      const list = await getSurahList();
      setSurahList(list);
    } catch (error) {
      console.error('Error loading surah list:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSurahAndTafsir = async (surahNumber: number) => {
    setLoadingTafsir(true);
    try {
      const [surah, tafsir, ayatsData] = await Promise.all([
        getSurah(surahNumber),
        getTafsir(surahNumber),
        getAyat(surahNumber),
      ]);
      
      setSelectedSurah(surah);
      setTafsirData(tafsir);
      setAyats(ayatsData);
    } catch (error) {
      console.error('Error loading tafsir:', error);
    } finally {
      setLoadingTafsir(false);
    }
  };

  const handleSurahSelect = (surahNumber: number) => {
    navigate(`/tafsir/${surahNumber}`);
  };

  const handleAyatClick = (ayatNumber: number) => {
    setSelectedAyat(selectedAyat === ayatNumber ? null : ayatNumber);
    navigate(`/tafsir/${selectedSurah?.number}/${ayatNumber}`);
  };

  // Show surah list if no surah selected
  if (!selectedSurah && !surahParam) {
    return (
      <div className="pb-20 safe-top p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-6">
            <FileText size={28} className="text-primary-600 dark:text-primary-400" />
            <h1 className="text-2xl font-bold">Tafsir Al-Quran</h1>
          </div>
          
          <p className="text-muted-foreground mb-6">
            Pilih surah untuk melihat tafsir lengkap
          </p>

          {loading ? (
            <Loading />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {surahList.map((surah) => (
                <motion.button
                  key={surah.number}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleSurahSelect(surah.number)}
                  className="bg-card rounded-xl elevation-1 p-4 text-left hover:bg-muted transition-colors touch-target"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-muted-foreground">#{surah.number}</span>
                    <span className="text-xs text-primary-600 dark:text-primary-400">
                      {surah.numberOfAyahs} ayat
                    </span>
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{surah.englishName}</h3>
                  <p className="text-xs text-muted-foreground">{surah.name}</p>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Show tafsir for selected surah
  return (
    <div className="pb-20 safe-top">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border safe-top">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => navigate('/tafsir')}
            className="touch-target p-2 rounded-lg hover:bg-muted transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold truncate">
              {selectedSurah?.englishName || 'Loading...'}
            </h1>
            <p className="text-xs text-muted-foreground">
              {selectedSurah?.name} • {selectedSurah?.numberOfAyahs} ayat
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4">
        {loadingTafsir ? (
          <Loading />
        ) : tafsirData && ayats.length > 0 ? (
          <div className="space-y-6">
            {ayats.map((ayat, index) => {
              const tafsir = tafsirData.tafsir.find(t => t.ayat === ayat.numberInSurah);
              const isExpanded = selectedAyat === ayat.numberInSurah;
              
              return (
                <motion.div
                  key={ayat.number}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-card rounded-xl elevation-1 p-4 border border-border"
                >
                  <div className="flex items-start gap-3 mb-3">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                      <span className="text-primary-600 dark:text-primary-400 text-sm font-semibold">
                        {ayat.numberInSurah}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-2xl arabic text-right leading-loose mb-3">
                        {ayat.text}
                      </p>
                      
                      {tafsir && (
                        <div className="mt-4">
                          <button
                            onClick={() => handleAyatClick(ayat.numberInSurah)}
                            className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors mb-2"
                          >
                            <FileText size={16} />
                            <span>Tafsir Ayat {ayat.numberInSurah}</span>
                          </button>
                          
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="mt-3 p-4 bg-muted rounded-lg border border-border"
                            >
                              <div className="flex items-center gap-2 mb-2">
                                <BookOpen size={16} className="text-primary-600 dark:text-primary-400" />
                                <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">
                                  Tafsir Kemenag RI
                                </span>
                              </div>
                              <p className="text-sm leading-relaxed text-foreground whitespace-pre-line">
                                {tafsir.teks}
                              </p>
                            </motion.div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12">
            <FileText size={48} className="text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">Tafsir tidak tersedia untuk surah ini</p>
          </div>
        )}
      </div>
    </div>
  );
}

