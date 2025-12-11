import { useState, useEffect } from 'react';
import { Bookmark } from 'lucide-react';
import { motion } from 'framer-motion';
import { isBookmarked, addBookmark, removeBookmark } from '../../services/storageService';
import { vibrate } from '../../utils/helpers';

interface BookmarkButtonProps {
  surahNumber: number;
  ayatNumber: number;
}

export default function BookmarkButton({ surahNumber, ayatNumber }: BookmarkButtonProps) {
  const [bookmarked, setBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkBookmark();
  }, [surahNumber, ayatNumber]);

  const checkBookmark = async () => {
    const isMarked = await isBookmarked(surahNumber, ayatNumber);
    setBookmarked(isMarked);
    setLoading(false);
  };

  const handleToggle = async () => {
    vibrate(10);
    const id = `${surahNumber}-${ayatNumber}`;
    
    if (bookmarked) {
      await removeBookmark(id);
      setBookmarked(false);
    } else {
      await addBookmark({
        id,
        surahNumber,
        ayatNumber,
        createdAt: Date.now(),
      });
      setBookmarked(true);
    }
  };

  if (loading) {
    return (
      <div className="w-10 h-10 rounded-lg bg-muted animate-pulse" />
    );
  }

  return (
    <motion.button
      onClick={handleToggle}
      whileTap={{ scale: 0.95 }}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors touch-target ${
        bookmarked
          ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400'
          : 'bg-muted hover:bg-muted/80'
      }`}
    >
      <Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} />
      <span className="text-sm">{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
    </motion.button>
  );
}

