import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Globe, Volume2 } from 'lucide-react';
import { getTheme, setTheme } from '../utils/helpers';

export default function Settings() {
  const [currentTheme, setCurrentTheme] = useState<'light' | 'dark' | 'system'>('system');

  useEffect(() => {
    const stored = localStorage.getItem('quran_theme') || 'system';
    setCurrentTheme(stored as 'light' | 'dark' | 'system');
  }, []);

  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    setCurrentTheme(theme);
    setTheme(theme);
  };

  return (
    <div className="pb-20 safe-top">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border p-4">
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      <div className="p-4 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-xl elevation-1 p-4"
        >
          <div className="flex items-center gap-3 mb-4">
            <Moon className="text-primary-600 dark:text-primary-400" size={20} />
            <h3 className="font-semibold">Tema</h3>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleThemeChange('light')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                currentTheme === 'light'
                  ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              Light
            </button>
            <button
              onClick={() => handleThemeChange('dark')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                currentTheme === 'dark'
                  ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              Dark
            </button>
            <button
              onClick={() => handleThemeChange('system')}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                currentTheme === 'system'
                  ? 'bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400'
                  : 'bg-muted text-muted-foreground'
              }`}
            >
              System
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card rounded-xl elevation-1 p-4"
        >
          <div className="flex items-center gap-3 mb-4">
            <Globe className="text-primary-600 dark:text-primary-400" size={20} />
            <h3 className="font-semibold">Bahasa Terjemahan</h3>
          </div>
          <select className="w-full py-2 px-4 bg-muted rounded-lg border border-border">
            <option value="id">Bahasa Indonesia</option>
            <option value="en">English</option>
          </select>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card rounded-xl elevation-1 p-4"
        >
          <div className="flex items-center gap-3 mb-4">
            <Volume2 className="text-primary-600 dark:text-primary-400" size={20} />
            <h3 className="font-semibold">Audio Reciter</h3>
          </div>
          <select className="w-full py-2 px-4 bg-muted rounded-lg border border-border">
            <option value="1">Abdul Basit</option>
            <option value="2">Mishary Rashid</option>
            <option value="3">Saad Al-Ghamdi</option>
          </select>
        </motion.div>
      </div>
    </div>
  );
}

