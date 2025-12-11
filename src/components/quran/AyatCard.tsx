import { motion } from 'framer-motion';
import { Bookmark, Volume2, FileText } from 'lucide-react';
import type { Ayat, Translation } from '../../types/quran';
import BookmarkButton from '../features/BookmarkButton';

interface AyatCardProps {
  ayat: Ayat;
  surahNumber: number;
  translations?: Translation[];
  onPlayAudio?: () => void;
  onShowTafsir?: () => void;
}

export default function AyatCard({ ayat, surahNumber, translations, onPlayAudio, onShowTafsir }: AyatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl elevation-1 p-4 mb-4"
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
          {translations && translations.length > 0 && (
            <div className="space-y-2">
              {translations.map((translation, index) => (
                <p key={index} className="text-sm text-muted-foreground leading-relaxed">
                  {translation.text}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-3 border-t border-border">
        <BookmarkButton surahNumber={surahNumber} ayatNumber={ayat.numberInSurah} />
        
        {onPlayAudio && (
          <button
            onClick={onPlayAudio}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors touch-target"
          >
            <Volume2 size={18} />
            <span className="text-sm">Audio</span>
          </button>
        )}

        {onShowTafsir && (
          <button
            onClick={onShowTafsir}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors touch-target"
          >
            <FileText size={18} />
            <span className="text-sm">Tafsir</span>
          </button>
        )}
      </div>
    </motion.div>
  );
}

