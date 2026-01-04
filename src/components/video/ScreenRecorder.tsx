import { useState, useRef } from 'react';
import { Circle, Square, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ScreenRecorderProps {
  isRecording: boolean;
  onToggle: () => void;
}

export const ScreenRecorder = ({ isRecording, onToggle }: ScreenRecorderProps) => {
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [duration, setDuration] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  const startRecording = async () => {
    try {
      // Get screen stream
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { cursor: 'always' } as MediaTrackConstraints,
        audio: true,
      });

      // Try to get audio stream
      let audioStream: MediaStream | null = null;
      try {
        audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {
        console.log('No microphone access, recording without mic audio');
      }

      // Combine streams
      const tracks = [
        ...screenStream.getVideoTracks(),
        ...screenStream.getAudioTracks(),
        ...(audioStream?.getAudioTracks() || []),
      ];
      const combinedStream = new MediaStream(tracks);

      // Setup recorder
      mediaRecorderRef.current = new MediaRecorder(combinedStream, {
        mimeType: 'video/webm;codecs=vp9',
      });
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        setRecordedBlob(blob);
        combinedStream.getTracks().forEach(track => track.stop());
        
        toast({
          title: 'Recording Saved',
          description: 'Click the download button to save your recording.',
        });
      };

      // Handle screen share stop
      screenStream.getVideoTracks()[0].onended = () => {
        if (mediaRecorderRef.current?.state === 'recording') {
          stopRecording();
        }
      };

      mediaRecorderRef.current.start(1000);
      setDuration(0);
      
      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);

      onToggle();
    } catch (err) {
      console.error('Error starting recording:', err);
      toast({
        variant: 'destructive',
        title: 'Recording Failed',
        description: 'Could not start screen recording. Please check permissions.',
      });
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }

    onToggle();
  };

  const downloadRecording = () => {
    if (!recordedBlob) return;

    const url = URL.createObjectURL(recordedBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `meeting-recording-${Date.now()}.webm`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex items-center gap-2">
      {recordedBlob && !isRecording && (
        <Button
          variant="outline"
          size="icon"
          className="w-10 h-10 rounded-full"
          onClick={downloadRecording}
        >
          <Download className="w-4 h-4" />
        </Button>
      )}
      
      <Button
        variant={isRecording ? 'destructive' : 'neumorphic'}
        size="icon"
        className={cn('w-12 h-12 rounded-full', isRecording && 'animate-pulse')}
        onClick={isRecording ? stopRecording : startRecording}
      >
        {isRecording ? (
          <Square className="w-4 h-4" />
        ) : (
          <Circle className="w-5 h-5" />
        )}
      </Button>

      {isRecording && (
        <span className="text-sm font-mono text-destructive">
          {formatDuration(duration)}
        </span>
      )}
    </div>
  );
};
