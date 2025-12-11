import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface AudioPlayerProps {
  audioUrl: string;
  onNext?: () => void;
  onPrevious?: () => void;
}

export default function AudioPlayer({ audioUrl, onNext, onPrevious }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => {
      if (audio.duration && !isNaN(audio.duration)) {
        setDuration(audio.duration);
        setLoading(false);
      }
    };
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };
    const handleError = (e: Event) => {
      const audioElement = e.target as HTMLAudioElement;
      const error = audioElement.error;
      let errorMessage = 'Gagal memuat audio.';
      
      if (error) {
        switch (error.code) {
          case error.MEDIA_ERR_ABORTED:
            errorMessage = 'Audio dibatalkan.';
            break;
          case error.MEDIA_ERR_NETWORK:
            errorMessage = 'Error jaringan saat memuat audio.';
            break;
          case error.MEDIA_ERR_DECODE:
            errorMessage = 'Error decoding audio.';
            break;
          case error.MEDIA_ERR_SRC_NOT_SUPPORTED:
            errorMessage = 'Format audio tidak didukung.';
            break;
        }
      }
      
      setError(errorMessage);
      setLoading(false);
      setIsPlaying(false);
      console.error('Audio error:', error);
    };
    const handleCanPlay = () => {
      setLoading(false);
      setError(null);
    };
    const handleLoadedMetadata = () => {
      updateDuration();
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('durationchange', updateDuration);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);
    audio.addEventListener('canplay', handleCanPlay);
    audio.addEventListener('canplaythrough', handleCanPlay);

    // Load the audio
    try {
      audio.load();
    } catch (err) {
      console.error('Error loading audio:', err);
      setError('Gagal memuat audio. Silakan coba lagi.');
      setLoading(false);
    }

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('durationchange', updateDuration);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('canplay', handleCanPlay);
      audio.removeEventListener('canplaythrough', handleCanPlay);
    };
  }, [audioUrl]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        await audio.play();
        setIsPlaying(true);
      }
    } catch (err) {
      console.error('Error playing audio:', err);
      setError('Gagal memutar audio. Silakan coba lagi.');
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;

    const newTime = parseFloat(e.target.value);
    audio.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (!audioUrl) {
    return (
      <div className="bg-card rounded-xl elevation-2 p-4 text-center">
        <Volume2 size={48} className="text-muted-foreground mx-auto mb-3" />
        <p className="text-muted-foreground mb-2">Audio tidak tersedia</p>
        <p className="text-xs text-muted-foreground">
          Fitur audio sedang dalam pengembangan
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl elevation-2 p-4">
      <audio ref={audioRef} src={audioUrl} preload="metadata" />
      
      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        </div>
      )}

      {loading && !error && (
        <div className="mb-4 text-center">
          <p className="text-sm text-muted-foreground">Memuat audio...</p>
        </div>
      )}
      
      <div className="mb-4">
        <input
          type="range"
          min="0"
          max={duration || 0}
          value={currentTime}
          onChange={handleSeek}
          disabled={loading || !!error}
          className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary-600 disabled:opacity-50"
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-1">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4">
        {onPrevious && (
          <button
            onClick={onPrevious}
            className="touch-target p-2 rounded-full hover:bg-muted transition-colors"
          >
            <SkipBack size={24} />
          </button>
        )}
        
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={togglePlay}
          disabled={loading || !!error}
          className="touch-target w-14 h-14 rounded-full bg-primary-600 dark:bg-primary-500 text-white flex items-center justify-center shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : isPlaying ? (
            <Pause size={24} />
          ) : (
            <Play size={24} className="ml-1" />
          )}
        </motion.button>

        {onNext && (
          <button
            onClick={onNext}
            className="touch-target p-2 rounded-full hover:bg-muted transition-colors"
          >
            <SkipForward size={24} />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 mt-4">
        <Volume2 size={18} className="text-muted-foreground" />
        <input
          type="range"
          min="0"
          max="1"
          step="0.1"
          value={volume}
          onChange={(e) => setVolume(parseFloat(e.target.value))}
          className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer accent-primary-600"
        />
      </div>
    </div>
  );
}

