import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { getTheme, setTheme } from './utils/helpers';
import BottomNav from './components/common/BottomNav';
import Home from './pages/Home';
import Search from './pages/Search';
import Bookmarks from './pages/Bookmarks';
import Settings from './pages/Settings';
import Qiblat from './pages/Qiblat';
import SurahDetail from './pages/SurahDetail';
import ReadingMode from './pages/ReadingMode';
import QuranList from './pages/QuranList';
import Tafsir from './pages/Tafsir';
import './App.css';

function App() {
  useEffect(() => {
    // Initialize theme
    const theme = getTheme();
    setTheme(theme);
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      const stored = localStorage.getItem('quran_theme');
      if (stored === 'system') {
        setTheme('system');
      }
    };
    
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return (
    <Router>
      <div className="min-h-screen bg-background">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/qiblat" element={<Qiblat />} />
          <Route path="/quran" element={<QuranList />} />
          <Route path="/tafsir" element={<Tafsir />} />
          <Route path="/tafsir/:surah" element={<Tafsir />} />
          <Route path="/tafsir/:surah/:ayat" element={<Tafsir />} />
          <Route path="/surah/:number" element={<SurahDetail />} />
          <Route path="/reading/:surah/:ayat" element={<ReadingMode />} />
        </Routes>
        <BottomNav />
      </div>
    </Router>
  );
}

export default App;
