import { useState, useEffect, useRef } from 'react';
import { Compass, MapPin, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface Coordinates {
  latitude: number;
  longitude: number;
}

// Koordinat Ka'bah di Mekkah
const KAABA_COORDS: Coordinates = {
  latitude: 21.4225,
  longitude: 39.8262,
};

export default function Qiblat() {
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [qiblatAngle, setQiblatAngle] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const compassRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  useEffect(() => {
    if (userLocation) {
      const angle = calculateQiblatAngle(userLocation, KAABA_COORDS);
      setQiblatAngle(angle);
    }
  }, [userLocation]);

  const getCurrentLocation = () => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError('Geolocation tidak didukung oleh browser Anda');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
      setUserLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });
      setLoading(false);
    },
      (err) => {
        setError('Gagal mendapatkan lokasi. Pastikan izin lokasi diaktifkan.');
        setLoading(false);
        console.error('Geolocation error:', err);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const calculateQiblatAngle = (user: Coordinates, kaaba: Coordinates): number => {
    const lat1 = (user.latitude * Math.PI) / 180;
    const lat2 = (kaaba.latitude * Math.PI) / 180;
    const deltaLon = ((kaaba.longitude - user.longitude) * Math.PI) / 180;

    const x = Math.sin(deltaLon) * Math.cos(lat2);
    const y =
      Math.cos(lat1) * Math.sin(lat2) -
      Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLon);

    let angle = Math.atan2(x, y);
    angle = (angle * 180) / Math.PI;
    angle = (angle + 360) % 360;

    return angle;
  };

  return (
    <div className="pb-20 safe-top min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="flex items-center gap-3 px-3 py-2">
          <Link to="/" className="touch-target">
            <ArrowLeft size={20} className="text-foreground" />
          </Link>
          <div className="flex-1">
            <h1 className="text-lg font-bold">Arah Qiblat</h1>
            <p className="text-xs text-muted-foreground">Temukan arah kiblat</p>
          </div>
        </div>
      </div>

      <div className="px-3 py-2">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Compass size={64} className="text-primary-600 dark:text-primary-400" />
            </motion.div>
            <p className="text-muted-foreground mt-4">Mendapatkan lokasi...</p>
          </div>
        ) : error ? (
          <div className="bg-card rounded-xl elevation-1 p-6 text-center">
            <MapPin size={48} className="text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">{error}</p>
            <button
              onClick={getCurrentLocation}
              className="px-6 py-3 bg-primary-600 text-white rounded-xl font-medium touch-target"
            >
              Coba Lagi
            </button>
          </div>
        ) : userLocation && qiblatAngle !== null ? (
          <>
            {/* Compass */}
            <div className="bg-card rounded-lg elevation-2 p-4 mb-3">
              <div className="relative w-56 h-56 mx-auto">
                <div
                  ref={compassRef}
                  className="relative w-full h-full"
                  style={{
                    transform: `rotate(${qiblatAngle}deg)`,
                    transition: 'transform 0.5s ease-out',
                  }}
                >
                  {/* Compass Circle */}
                  <div className="absolute inset-0 rounded-full border-4 border-muted" />
                  
                  {/* Qiblat Arrow */}
                  <div className="absolute top-0 left-1/2 transform -translate-x-1/2">
                    <motion.div
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Navigation
                        size={48}
                        className="text-primary-600 dark:text-primary-400 drop-shadow-lg"
                      />
                    </motion.div>
                  </div>

                  {/* Center Point */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="w-4 h-4 rounded-full bg-primary-600 dark:bg-primary-400" />
                  </div>

                  {/* Direction Labels */}
                  <div className="absolute top-2 left-1/2 transform -translate-x-1/2 text-xs font-semibold text-primary-600 dark:text-primary-400">
                    N
                  </div>
                  <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-xs font-semibold text-muted-foreground">
                    S
                  </div>
                  <div className="absolute left-2 top-1/2 transform -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                    W
                  </div>
                  <div className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                    E
                  </div>
                </div>
              </div>
            </div>

            {/* Info Cards */}
            <div className="space-y-2">
              <div className="bg-card rounded-lg elevation-1 p-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center flex-shrink-0">
                    <Compass className="text-primary-600 dark:text-primary-400" size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">Arah Qiblat</p>
                    <p className="text-sm font-semibold">{qiblatAngle.toFixed(1)}°</p>
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-lg elevation-1 p-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center flex-shrink-0">
                    <MapPin className="text-blue-600 dark:text-blue-400" size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">Lokasi Anda</p>
                    <p className="text-xs font-medium truncate">
                      {userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-card rounded-lg elevation-1 p-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center flex-shrink-0">
                    <MapPin className="text-green-600 dark:text-green-400" size={16} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">Ka'bah, Mekkah</p>
                    <p className="text-xs font-medium truncate">
                      {KAABA_COORDS.latitude.toFixed(4)}, {KAABA_COORDS.longitude.toFixed(4)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="mt-3 bg-primary-50 dark:bg-primary-900/20 rounded-lg p-2.5">
              <p className="text-xs text-primary-900 dark:text-primary-100 leading-relaxed">
                <strong>Cara menggunakan:</strong> Arahkan panah merah ke arah yang ditunjukkan oleh kompas. 
                Pastikan Anda menghadap ke arah yang sama dengan panah merah untuk menghadap kiblat.
              </p>
            </div>

            <button
              onClick={getCurrentLocation}
              className="w-full mt-3 py-2.5 bg-primary-600 text-white rounded-lg text-sm font-medium touch-target hover:bg-primary-700 transition-colors"
            >
              Refresh Lokasi
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}

