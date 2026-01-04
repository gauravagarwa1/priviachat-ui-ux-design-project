import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface VoiceMessagePlayerProps {
  audioUrl: string;
  duration?: number;
  waveformData?: number[];
}

export const VoiceMessagePlayer = ({ audioUrl, duration: initialDuration, waveformData }: VoiceMessagePlayerProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(initialDuration || 0);
  const [waveform, setWaveform] = useState<number[]>(waveformData || []);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  // Generate waveform data from audio
  const generateWaveform = useCallback(async () => {
    if (waveformData) return;

    try {
      const response = await fetch(audioUrl);
      const arrayBuffer = await response.arrayBuffer();
      
      audioContextRef.current = new AudioContext();
      const audioBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
      
      const rawData = audioBuffer.getChannelData(0);
      const samples = 40;
      const blockSize = Math.floor(rawData.length / samples);
      const filteredData: number[] = [];
      
      for (let i = 0; i < samples; i++) {
        let sum = 0;
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(rawData[i * blockSize + j]);
        }
        filteredData.push(sum / blockSize);
      }

      // Normalize
      const maxVal = Math.max(...filteredData);
      const normalized = filteredData.map(val => (val / maxVal) * 100);
      setWaveform(normalized);
    } catch (err) {
      console.error('Error generating waveform:', err);
      // Fallback to random waveform
      setWaveform(Array.from({ length: 40 }, () => 20 + Math.random() * 60));
    }
  }, [audioUrl, waveformData]);

  useEffect(() => {
    generateWaveform();
    return () => {
      audioContextRef.current?.close();
    };
  }, [generateWaveform]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  const handlePlayPause = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleWaveformClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !duration) return;
    
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = x / rect.width;
    audioRef.current.currentTime = percentage * duration;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;
  const playedBars = Math.floor((progress / 100) * waveform.length);

  return (
    <div className="flex items-center gap-3">
      <audio ref={audioRef} src={audioUrl} className="hidden" />
      
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={handlePlayPause}
        className="rounded-full bg-primary/20 shrink-0"
      >
        {isPlaying ? (
          <Pause className="w-4 h-4 text-primary" />
        ) : (
          <Play className="w-4 h-4 text-primary" />
        )}
      </Button>

      {/* Waveform visualization */}
      <div 
        className="flex-1 h-10 flex items-center gap-0.5 cursor-pointer"
        onClick={handleWaveformClick}
      >
        {waveform.map((height, i) => (
          <div
            key={i}
            className={cn(
              'w-1 rounded-full transition-all',
              i < playedBars ? 'bg-primary' : 'bg-primary/30'
            )}
            style={{ 
              height: `${Math.max(height * 0.8, 4)}%`,
              minHeight: '4px',
            }}
          />
        ))}
      </div>

      <span className="text-xs text-muted-foreground tabular-nums shrink-0">
        {formatTime(currentTime)} / {formatTime(duration)}
      </span>
    </div>
  );
};
