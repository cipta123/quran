import { openDB, type IDBPDatabase } from 'idb';
import type { Bookmark } from '../types/quran';

let db: IDBPDatabase | null = null;

export async function initDB(): Promise<IDBPDatabase> {
  if (db) return db;

  db = await openDB('quran-db', 1, {
    upgrade(database) {
      // Bookmarks store
      if (!database.objectStoreNames.contains('bookmarks')) {
        const bookmarkStore = database.createObjectStore('bookmarks', {
          keyPath: 'id',
        });
        bookmarkStore.createIndex('by-surah', 'surahNumber');
        bookmarkStore.createIndex('by-date', 'createdAt');
      }

      // Notes store
      if (!database.objectStoreNames.contains('notes')) {
        const noteStore = database.createObjectStore('notes', {
          keyPath: 'id',
        });
        noteStore.createIndex('by-surah', 'surahNumber');
      }

      // Cache store
      if (!database.objectStoreNames.contains('cache')) {
        database.createObjectStore('cache', {
          keyPath: 'key',
        });
      }
    },
  });

  return db;
}

// Bookmarks
export async function addBookmark(bookmark: Bookmark): Promise<void> {
  const database = await initDB();
  await database.put('bookmarks', bookmark);
}

export async function removeBookmark(id: string): Promise<void> {
  const database = await initDB();
  await database.delete('bookmarks', id);
}

export async function getBookmarks(): Promise<Bookmark[]> {
  const database = await initDB();
  return database.getAll('bookmarks');
}

export async function getBookmark(id: string): Promise<Bookmark | undefined> {
  const database = await initDB();
  return database.get('bookmarks', id);
}

export async function isBookmarked(surahNumber: number, ayatNumber: number): Promise<boolean> {
  const database = await initDB();
  const id = `${surahNumber}-${ayatNumber}`;
  const bookmark = await database.get('bookmarks', id);
  return !!bookmark;
}

// Notes
export async function saveNote(
  surahNumber: number,
  ayatNumber: number,
  note: string
): Promise<void> {
  const database = await initDB();
  const id = `${surahNumber}-${ayatNumber}`;
  await database.put('notes', {
    id,
    surahNumber,
    ayatNumber,
    note,
    updatedAt: Date.now(),
  });
}

export async function getNote(surahNumber: number, ayatNumber: number): Promise<string | null> {
  const database = await initDB();
  const id = `${surahNumber}-${ayatNumber}`;
  const note = await database.get('notes', id);
  return note?.note || null;
}

export async function deleteNote(surahNumber: number, ayatNumber: number): Promise<void> {
  const database = await initDB();
  const id = `${surahNumber}-${ayatNumber}`;
  await database.delete('notes', id);
}

// Cache
export async function cacheData(key: string, data: any, ttl: number = 3600000): Promise<void> {
  const database = await initDB();
  await database.put('cache', {
    key,
    data,
    timestamp: Date.now() + ttl,
  });
}

export async function getCachedData<T>(key: string): Promise<T | null> {
  const database = await initDB();
  const cached = await database.get('cache', key);
  
  if (!cached) return null;
  
  if (Date.now() > cached.timestamp) {
    await database.delete('cache', key);
    return null;
  }
  
  return cached.data as T;
}

