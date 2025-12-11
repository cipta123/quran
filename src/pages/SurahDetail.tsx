import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';
import Loading from '../components/common/Loading';
import AyatCard from '../components/quran/AyatCard';
import BottomSheet from '../components/ui/BottomSheet';
import AudioPlayer from '../components/quran/AudioPlayer';
import { getSurah, getAyat, getTranslation, getAudioUrl } from '../services/quranApi';
import type { Surah, AyatWithTranslation } from '../types/quran';

export default function SurahDetail() {
  const { number } = useParams<{ number: string }>();
  const surahNumber = parseInt(number || '1');
  
  const [surah, setSurah] = useState<Surah | null>(null);
  const [ayats, setAyats] = useState<AyatWithTranslation[]>([]);
  const [loading, setLoading] = useState(true);
  const [audioSheetOpen, setAudioSheetOpen] = useState(false);
  const [currentAudioUrl, setCurrentAudioUrl] = useState('');

  useEffect(() => {
    loadSurahData();
  }, [surahNumber]);

  const loadSurahData = async () => {
    setLoading(true);
    try {
      const [surahData, ayatsData, translationsData] = await Promise.all([
        getSurah(surahNumber),
        getAyat(surahNumber),
        getTranslation(surahNumber, 'id'),
      ]);
      
      setSurah(surahData);
      
      // Combine ayats with translations
      const ayatsWithTranslation: AyatWithTranslation[] = ayatsData.map((ayat, index) => ({
        ...ayat,
        surahNumber,
        translations: translationsData[index] ? [translationsData[index]] : [],
      }));
      
      setAyats(ayatsWithTranslation);
      
      // Load audio URL
      const audioUrl = await getAudioUrl(surahNumber);
      setCurrentAudioUrl(audioUrl);
    } catch (error) {
      console.error('Error loading surah data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlayAudio = () => {
    setAudioSheetOpen(true);
  };

  if (loading) {
    return <Loading />;
  }

  if (!surah) {
    return (
      <div className="pb-20 safe-top p-4">
        <p className="text-center text-muted-foreground">Surah tidak ditemukan</p>
      </div>
    );
  }

  return (
    <>
      <div className="pb-20 safe-top">
        <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
          <div className="flex items-center gap-4 p-4">
            <Link to="/" className="touch-target">
              <ArrowLeft size={24} className="text-foreground" />
            </Link>
            <div className="flex-1">
              <h1 className="text-xl font-bold">{surah.name}</h1>
              <p className="text-sm text-muted-foreground">{surah.englishNameTranslation}</p>
            </div>
            {currentAudioUrl && (
              <button
                onClick={handlePlayAudio}
                className="touch-target p-2 rounded-full bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400"
              >
                <Volume2 size={20} />
              </button>
            )}
          </div>
        </div>

        <div className="p-4 space-y-4">
          {ayats.map((ayat, index) => (
            <AyatCard
              key={ayat.number}
              ayat={ayat}
              surahNumber={surahNumber}
              translations={ayat.translations}
              onPlayAudio={handlePlayAudio}
            />
          ))}
        </div>
      </div>

      <BottomSheet
        isOpen={audioSheetOpen}
        onClose={() => setAudioSheetOpen(false)}
        title="Audio Recitation"
      >
        {currentAudioUrl && <AudioPlayer audioUrl={currentAudioUrl} />}
      </BottomSheet>
    </>
  );
}

