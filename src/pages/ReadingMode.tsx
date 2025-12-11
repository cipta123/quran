import { useParams } from 'react-router-dom';

export default function ReadingMode() {
  const { surah, ayat } = useParams<{ surah: string; ayat: string }>();

  return (
    <div className="pb-20 safe-top p-4">
      <h1 className="text-2xl font-bold mb-4">Reading Mode</h1>
      <p className="text-muted-foreground">
        Surah: {surah}, Ayat: {ayat}
      </p>
    </div>
  );
}

