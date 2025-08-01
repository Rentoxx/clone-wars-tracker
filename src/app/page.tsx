import fs from 'fs/promises';
import path from 'path';
import EpisodeTracker from '@/components/EpisodeTracker';

// Typdefinitionen müssen hier wiederholt oder importiert werden
type Episode = {
  chronoId: number | string;
  season: number;
  episode: number;
  title: string;
  videoId: string;
  watched: boolean;
};

type Arc = {
  arcTitle: string;
  isMovie?: boolean;
  isSeason?: boolean;
  warning?: string;
  episodes: Episode[];
};

async function getEpisodeData(): Promise<Arc[]> {
  const filePath = path.join(process.cwd(), 'src/data/episodes.json');
  try {
    const fileContents = await fs.readFile(filePath, 'utf8');
    return JSON.parse(fileContents);
  } catch (error) {
    console.error("Could not read episodes.json:", error);
    return []; // Im Fehlerfall ein leeres Array zurückgeben
  }
}

export default async function Home() {
  const initialData = await getEpisodeData();

  return (
    <main className="min-h-screen bg-background font-sans antialiased">
      <EpisodeTracker initialData={initialData} />
    </main>
  );
}