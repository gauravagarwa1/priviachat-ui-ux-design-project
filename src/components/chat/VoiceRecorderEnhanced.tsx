import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Square, Send, X, Loader2, Languages, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionInstance {
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition: new () => SpeechRecognitionInstance;
  }
}

interface VoiceRecorderEnhancedProps {
  onSend: (audioBlob: Blob, waveformData: number[], transcript?: string, translation?: string) => void;
  onCancel: () => void;
}

export const VoiceRecorderEnhanced = ({ onSend, onCancel }: VoiceRecorderEnhancedProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [translation, setTranslation] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [waveformData, setWaveformData] = useState<number[]>([]);
  const [liveWaveform, setLiveWaveform] = useState<number[]>([]);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const { toast } = useToast();

  const cleanupRecording = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }, []);

  useEffect(() => {
    return cleanupRecording;
  }, [cleanupRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      // Setup audio context for waveform visualization
      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 128;
      source.connect(analyserRef.current);

      // Start waveform animation
      const updateWaveform = () => {
        if (!analyserRef.current) return;
        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
        analyserRef.current.getByteFrequencyData(dataArray);
        
        const normalized = Array.from(dataArray.slice(0, 40)).map(v => (v / 255) * 100);
        setLiveWaveform(normalized);
        
        animationRef.current = requestAnimationFrame(updateWaveform);
      };
      updateWaveform();

      // Setup media recorder
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
        
        // Generate final waveform from recorded audio
        await generateFinalWaveform(blob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);

      startSpeechRecognition();

    } catch (err) {
      console.error("Error starting recording:", err);
      toast({
        variant: "destructive",
        title: "Microphone Error",
        description: "Could not access microphone. Please check permissions.",
      });
    }
  };

  const generateFinalWaveform = async (blob: Blob) => {
    try {
      const arrayBuffer = await blob.arrayBuffer();
      const tempContext = new AudioContext();
      const audioBuffer = await tempContext.decodeAudioData(arrayBuffer);
      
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

      const maxVal = Math.max(...filteredData);
      const normalized = filteredData.map(val => (val / maxVal) * 100);
      setWaveformData(normalized);
      
      tempContext.close();
    } catch (err) {
      console.error('Error generating waveform:', err);
      setWaveformData(liveWaveform);
    }
  };

  const startSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setTranscript(prev => (prev || '') + finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error:", event);
      };

      recognitionRef.current.start();
    }
  };

  const stopRecording = () => {
    cleanupRecording();

    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleTranslate = async () => {
    if (!transcript) return;
    
    setIsTranslating(true);
    try {
      const { data, error } = await supabase.functions.invoke('translate-voice', {
        body: { text: transcript, targetLanguage: 'en' }
      });

      if (error) throw error;
      setTranslation(data.translatedText);
    } catch (err) {
      console.error("Translation error:", err);
      toast({
        variant: "destructive",
        title: "Translation Failed",
        description: "Could not translate the message.",
      });
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSend = () => {
    if (audioBlob) {
      onSend(audioBlob, waveformData, transcript || undefined, translation || undefined);
    }
  };

  const handleDiscard = () => {
    setAudioBlob(null);
    setTranscript(null);
    setTranslation(null);
    setWaveformData([]);
    setDuration(0);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const displayWaveform = isRecording ? liveWaveform : waveformData;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute bottom-full left-0 right-0 mb-2 mx-4 p-4 bg-card rounded-2xl shadow-neumorphic border border-border/50"
    >
      <div className="space-y-3">
        {/* Waveform visualization */}
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-3 h-3 rounded-full",
            isRecording ? "bg-destructive animate-pulse" : "bg-primary"
          )} />
          <span className="font-mono text-lg tabular-nums">{formatDuration(duration)}</span>
          
          <div className="flex-1 h-12 bg-muted rounded-lg flex items-center px-2 gap-0.5 overflow-hidden">
            {displayWaveform.length > 0 ? (
              displayWaveform.map((height, i) => (
                <motion.div
                  key={i}
                  className={cn(
                    "w-1 rounded-full",
                    isRecording ? "bg-destructive" : "bg-primary"
                  )}
                  initial={{ height: 4 }}
                  animate={{ height: Math.max(height * 0.4, 4) }}
                  transition={{ duration: 0.1 }}
                />
              ))
            ) : (
              // Placeholder bars
              Array.from({ length: 40 }).map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-muted-foreground/30 rounded-full"
                  style={{ height: 8 }}
                />
              ))
            )}
          </div>
        </div>

        {/* Transcript */}
        {transcript && (
          <div className="text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
            <p className="font-medium text-foreground mb-1">Transcript:</p>
            <p>{transcript}</p>
          </div>
        )}

        {/* Translation */}
        {translation && (
          <div className="text-sm text-primary-soft bg-primary/10 rounded-lg p-3">
            <p className="font-medium text-primary mb-1">Translation:</p>
            <p>{translation}</p>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="w-4 h-4 mr-1" />
            Cancel
          </Button>

          <div className="flex gap-2">
            {!isRecording && !audioBlob && (
              <Button
                variant="neumorphic"
                size="icon"
                className="rounded-full w-12 h-12"
                onClick={startRecording}
              >
                <Mic className="w-5 h-5 text-primary" />
              </Button>
            )}

            {isRecording && (
              <Button
                variant="destructive"
                size="icon"
                className="rounded-full w-12 h-12"
                onClick={stopRecording}
              >
                <Square className="w-4 h-4" />
              </Button>
            )}

            {audioBlob && !isRecording && (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-full"
                  onClick={handleDiscard}
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>

                {transcript && !translation && (
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full"
                    onClick={handleTranslate}
                    disabled={isTranslating}
                  >
                    {isTranslating ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Languages className="w-4 h-4" />
                    )}
                  </Button>
                )}

                <Button
                  size="icon"
                  className="rounded-full gradient-primary shadow-glow w-12 h-12"
                  onClick={handleSend}
                >
                  <Send className="w-5 h-5" />
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
