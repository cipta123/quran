import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Search, 
  Bookmark, 
  Compass, 
  Volume2, 
  Settings,
  BookMarked,
  FileText,
  Globe,
  Sparkles
} from 'lucide-react';
import { getSurah, getAyat, getTranslation } from '../services/quranApi';
import type { Ayat, Translation } from '../types/quran';

const menuItems = [
  {
    id: 'quran',
    title: 'Al-Quran',
    icon: BookOpen,
    color: 'bg-gradient-to-br from-green-500 to-emerald-600',
    link: '/quran',
    description: 'Baca Al-Quran',
  },
  {
    id: 'search',
    title: 'Pencarian',
    icon: Search,
    color: 'bg-gradient-to-br from-blue-500 to-cyan-600',
    link: '/search',
    description: 'Cari ayat & makna',
  },
  {
    id: 'qiblat',
    title: 'Arah Qiblat',
    icon: Compass,
    color: 'bg-gradient-to-br from-orange-500 to-red-600',
    link: '/qiblat',
    description: 'Temukan arah kiblat',
  },
  {
    id: 'bookmarks',
    title: 'Bookmarks',
    icon: Bookmark,
    color: 'bg-gradient-to-br from-purple-500 to-pink-600',
    link: '/bookmarks',
    description: 'Ayat favorit',
  },
  {
    id: 'audio',
    title: 'Audio',
    icon: Volume2,
    color: 'bg-gradient-to-br from-indigo-500 to-blue-600',
    link: '/audio',
    description: 'Dengarkan tilawah',
  },
  {
    id: 'tafsir',
    title: 'Tafsir',
    icon: FileText,
    color: 'bg-gradient-to-br from-teal-500 to-green-600',
    link: '/tafsir',
    description: 'Penjelasan ayat',
  },
  {
    id: 'juz',
    title: 'Juz & Hizb',
    icon: BookMarked,
    color: 'bg-gradient-to-br from-amber-500 to-orange-600',
    link: '/juz',
    description: 'Baca per juz',
  },
  {
    id: 'settings',
    title: 'Pengaturan',
    icon: Settings,
    color: 'bg-gradient-to-br from-gray-500 to-slate-600',
    link: '/settings',
    description: 'Pengaturan app',
  },
];

export default function Home() {
  const [ayatHariIni, setAyatHariIni] = useState<{ ayat: Ayat; translation: Translation; surahNumber: number; surahName: string } | null>(null);
  const [loadingAyat, setLoadingAyat] = useState(true);

  useEffect(() => {
    loadAyatHariIni();
  }, []);

  const loadAyatHariIni = async () => {
    try {
      // Generate random surah (1-114) and ayat number
      const randomSurah = Math.floor(Math.random() * 114) + 1;
      const [surahData, ayats, translations] = await Promise.all([
        getSurah(randomSurah),
        getAyat(randomSurah),
        getTranslation(randomSurah, 'id'),
      ]);
      
      if (ayats.length > 0 && translations.length > 0) {
        // Get random ayat from the surah
        const randomIndex = Math.floor(Math.random() * ayats.length);
        setAyatHariIni({
          ayat: ayats[randomIndex],
          translation: translations[randomIndex],
          surahNumber: randomSurah,
          surahName: surahData.name || surahData.englishNameTranslation || `Surah ${randomSurah}`,
        });
      }
    } catch (error) {
      console.error('Error loading ayat hari ini:', error);
    } finally {
      setLoadingAyat(false);
    }
  };

  return (
    <div className="pb-20 safe-top min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="px-3 py-2">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold">Assalamu'alaikum</h1>
              <p className="text-xs text-muted-foreground">Selamat datang</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
              <Globe className="text-primary-600 dark:text-primary-400" size={18} />
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div>
        {/* Ayat Hari Ini */}
        {loadingAyat ? (
          <div className="px-3 py-2 mb-2">
            <div className="bg-card rounded-lg elevation-1 p-3 animate-pulse">
              <div className="h-4 bg-muted rounded w-24 mb-2"></div>
              <div className="h-16 bg-muted rounded"></div>
            </div>
          </div>
        ) : ayatHariIni ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="px-3 py-2 mb-2"
          >
            <Link to={`/surah/${ayatHariIni.surahNumber}`}>
              <div className="bg-gradient-to-br from-primary-600/20 via-primary-500/10 to-emerald-600/20 dark:from-primary-900/40 dark:via-primary-800/30 dark:to-emerald-900/40 border border-primary-500/20 dark:border-primary-700/30 rounded-lg elevation-2 p-3 relative overflow-hidden">
                <div className="absolute top-2 right-2">
                  <Sparkles className="text-primary-400 dark:text-primary-500" size={16} />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full bg-primary-500/20 dark:bg-primary-600/30 flex items-center justify-center">
                    <BookOpen className="text-primary-600 dark:text-primary-400" size={12} />
                  </div>
                  <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">
                    Ayat Hari Ini
                  </span>
                </div>
                <p className="text-lg arabic text-right leading-relaxed mb-2 text-foreground">
                  {ayatHariIni.ayat.text}
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                  {ayatHariIni.translation.text}
                </p>
                <div className="mt-2 pt-2 border-t border-primary-500/20 dark:border-primary-700/30">
                  <p className="text-[10px] text-primary-600/80 dark:text-primary-400/80">
                    {ayatHariIni.surahName} • Ayat {ayatHariIni.ayat.numberInSurah}
                  </p>
                </div>
              </div>
            </Link>
          </motion.div>
        ) : null}

        {/* Quick Stats */}
        <div className="px-3 py-2">
          <div className="grid grid-cols-3 gap-2 mb-3">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-lg elevation-1 p-2 text-center"
          >
            <p className="text-lg font-bold text-primary-600 dark:text-primary-400">114</p>
            <p className="text-[10px] text-muted-foreground">Surah</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card rounded-lg elevation-1 p-2 text-center"
          >
            <p className="text-lg font-bold text-primary-600 dark:text-primary-400">30</p>
            <p className="text-[10px] text-muted-foreground">Juz</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-lg elevation-1 p-2 text-center"
          >
            <p className="text-lg font-bold text-primary-600 dark:text-primary-400">6236</p>
            <p className="text-[10px] text-muted-foreground">Ayat</p>
          </motion.div>
        </div>

        {/* Menu Grid */}
        <div>
          <h2 className="text-sm font-semibold mb-2 px-1">Menu</h2>
          <div className="grid grid-cols-2 gap-2">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.03 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link to={item.link}>
                    <div className="bg-card rounded-lg elevation-1 hover:elevation-2 active:scale-[0.98] transition-all p-2.5 h-full">
                      <div className={`${item.color} w-10 h-10 rounded-lg flex items-center justify-center mb-2 shadow-md`}>
                        <Icon className="text-white" size={20} />
                      </div>
                      <h3 className="font-semibold text-sm mb-0.5">{item.title}</h3>
                      <p className="text-[10px] text-muted-foreground leading-tight">{item.description}</p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Last Read Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-3"
        >
          <h2 className="text-sm font-semibold mb-2 px-1">Terakhir Dibaca</h2>
          <Link to="/surah/1">
            <div className="bg-gradient-to-r from-primary-500 to-emerald-600 rounded-lg elevation-2 p-2.5 text-white">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <BookOpen size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">Al-Fatihah</h3>
                  <p className="text-xs opacity-90">Ayat 1</p>
                </div>
              </div>
            </div>
          </Link>
        </motion.div>
        </div>
      </div>
    </div>
  );
}
