"use client";

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { PlayCircle, AlertTriangle } from "lucide-react";

// Typdefinitionen für unsere Daten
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

// Debounce-Funktion, um API-Aufrufe zu limitieren
function useDebounce(callback: (...args: any[]) => void, delay: number) {
    const [timeoutId, setTimeoutId] = useState<NodeJS.Timeout | null>(null);

    return (...args: any[]) => {
        if (timeoutId) {
            clearTimeout(timeoutId);
        }
        const newTimeoutId = setTimeout(() => {
            callback(...args);
        }, delay);
        setTimeoutId(newTimeoutId);
    };
}

export default function EpisodeTracker({ initialData }: { initialData: Arc[] }) {
  const [arcs, setArcs] = useState<Arc[]>(initialData);
  
  // Funktion zum Speichern der Daten auf dem Server
  const saveData = async (data: Arc[]) => {
    try {
      await fetch('/api/episodes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      console.log("Progress saved!");
    } catch (error) {
      console.error("Failed to save progress:", error);
    }
  };
  
  // Debounced Version der Speicherfunktion (wartet 1s nach der letzten Änderung)
  const debouncedSave = useDebounce(saveData, 1000);

  // Handler für das Ändern des "watched"-Status einer einzelnen Folge
  const handleEpisodeToggle = (arcIndex: number, episodeIndex: number) => {
    const newArcs = [...arcs];
    const episode = newArcs[arcIndex].episodes[episodeIndex];
    episode.watched = !episode.watched;
    setArcs(newArcs);
    debouncedSave(newArcs);
  };

  // Handler für das Ändern des "watched"-Status eines ganzen Arcs
  const handleArcToggle = (arcIndex: number, watched: boolean) => {
    const newArcs = [...arcs];
    newArcs[arcIndex].episodes.forEach(ep => ep.watched = watched);
    setArcs(newArcs);
    debouncedSave(newArcs);
  };

  // Handler für den Klick auf den Play-Button
  const handlePlayClick = (videoId: string, arcIndex: number, episodeIndex: number) => {
    // Markiert die Folge als gesehen, wenn man auf Play klickt
    const newArcs = [...arcs];
    const episode = newArcs[arcIndex].episodes[episodeIndex];
    if (!episode.watched) {
      episode.watched = true;
      setArcs(newArcs);
      debouncedSave(newArcs);
    }
    // Öffnet den Disney+ Link
    window.open(`https://www.disneyplus.com/video/${videoId}`, '_blank');
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center mb-8"
      >
        <h1 className="text-4xl md:text-5xl font-bold tracking-tighter">Star Wars: The Clone Wars</h1>
        <p className="text-lg text-muted-foreground mt-2">Chronological Watch Order</p>
      </motion.div>

      <Accordion type="single" collapsible className="w-full">
        {arcs.map((arc, arcIndex) => {
          const allWatchedInArc = arc.episodes.every(ep => ep.watched);
          const someWatchedInArc = arc.episodes.some(ep => ep.watched) && !allWatchedInArc;

          return (
            <motion.div
              key={arc.arcTitle}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: arcIndex * 0.05 }}
            >
              <AccordionItem value={`item-${arcIndex}`} className="bg-card/50 border rounded-lg mb-4 px-4">
                <AccordionTrigger>
                  <div className="flex items-center gap-4 w-full">
                    <Checkbox
                      id={`arc-checkbox-${arcIndex}`}
                      checked={allWatchedInArc ? true : someWatchedInArc ? "indeterminate" : false}
                      onCheckedChange={(checked) => handleArcToggle(arcIndex, checked === true)}
                      onClick={(e) => e.stopPropagation()} // Verhindert das Öffnen/Schließen des Accordions
                    />
                    <div className="text-left">
                        <h3 className="text-lg font-semibold">{arc.arcTitle}</h3>
                        <p className="text-sm text-muted-foreground">
                            {arc.isSeason ? `${arc.episodes.length} Episoden` : `${arc.episodes.length} ${arc.episodes.length > 1 ? 'Episoden' : 'Episode'}`}
                        </p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 pl-2 border-l-2 ml-5">
                    {arc.warning && (
                      <Alert variant="destructive" className="my-4 bg-orange-500/10 border-orange-500/50 text-orange-700 dark:text-orange-300">
                        <AlertTriangle className="h-4 w-4 !text-orange-500" />
                        <AlertTitle>Reihenfolge-Hinweis</AlertTitle>
                        <AlertDescription>{arc.warning}</AlertDescription>
                      </Alert>
                    )}
                    {arc.episodes.map((episode, episodeIndex) => (
                      <div key={episode.chronoId} className="flex items-center justify-between p-2 rounded-md hover:bg-accent">
                        <div className="flex items-center gap-4">
                          <Checkbox
                            id={`ep-checkbox-${episode.chronoId}`}
                            checked={episode.watched}
                            onCheckedChange={() => handleEpisodeToggle(arcIndex, episodeIndex)}
                          />
                          <label htmlFor={`ep-checkbox-${episode.chronoId}`} className="flex-grow">
                            <span className="font-medium">{episode.title}</span>
                            <span className="text-xs text-muted-foreground ml-2">
                              (S{String(episode.season).padStart(2, '0')}E{String(episode.episode).padStart(2, '0')})
                            </span>
                          </label>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => handlePlayClick(episode.videoId, arcIndex, episodeIndex)}
                        >
                          <PlayCircle className="h-5 w-5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            </motion.div>
          );
        })}
      </Accordion>
    </div>
  );
}