import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getBookmarks } from '../services/storageService';
import type { Bookmark as BookmarkType } from '../types/quran';
import Loading from '../components/common/Loading';

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState<BookmarkType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBookmarks();
  }, []);

  const loadBookmarks = async () => {
    try {
      const data = await getBookmarks();
      setBookmarks(data.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="pb-20 safe-top">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border p-4">
        <h1 className="text-2xl font-bold">Bookmarks</h1>
        {bookmarks.length > 0 && (
          <p className="text-sm text-muted-foreground mt-1">
            {bookmarks.length} bookmark{bookmarks.length > 1 ? 's' : ''}
          </p>
        )}
      </div>

      <div className="p-4">
        {bookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <Bookmark size={64} className="text-muted-foreground mb-4" />
            </motion.div>
            <p className="text-muted-foreground">Belum ada bookmark</p>
            <p className="text-sm text-muted-foreground mt-2">
              Bookmark ayat favorit Anda untuk akses cepat
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookmarks.map((bookmark, index) => (
              <motion.div
                key={bookmark.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link to={`/surah/${bookmark.surahNumber}`}>
                  <div className="bg-card rounded-xl elevation-1 p-4 hover:elevation-2 transition-all active:scale-[0.98]">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center">
                        <span className="text-primary-600 dark:text-primary-400 text-sm font-semibold">
                          {bookmark.ayatNumber}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold">Surah {bookmark.surahNumber}</h3>
                        <p className="text-sm text-muted-foreground">
                          Ayat {bookmark.ayatNumber}
                        </p>
                        {bookmark.note && (
                          <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                            {bookmark.note}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

