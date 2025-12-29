import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Phone, Video, Mic, MicOff, VideoOff, PhoneOff, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CallScreenProps {
  isOpen: boolean;
  isVideo: boolean;
  contact: {
    name: string;
    avatar: string;
  };
  onEnd: () => void;
}

export const CallScreen = ({ isOpen, isVideo, contact, onEnd }: CallScreenProps) => {
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);
  const [callState, setCallState] = useState<'calling' | 'connected'>('calling');

  useEffect(() => {
    if (!isOpen) return;

    // Simulate call connection
    const connectTimer = setTimeout(() => {
      setCallState('connected');
    }, 3000);

    return () => {
      clearTimeout(connectTimer);
      setCallDuration(0);
      setCallState('calling');
    };
  }, [isOpen]);

  useEffect(() => {
    if (callState !== 'connected') return;

    const timer = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [callState]);

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-gradient-to-b from-background to-card"
    >
      <div className="flex flex-col h-full items-center justify-between p-8 pt-16 pb-12">
        {/* Contact Info */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center"
        >
          <motion.div
            className={cn(
              "w-32 h-32 rounded-full mx-auto mb-6 shadow-neumorphic overflow-hidden",
              callState === 'calling' && "ring-4 ring-primary/50 animate-pulse"
            )}
          >
            <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
          </motion.div>
          <h2 className="text-2xl font-bold mb-2">{contact.name}</h2>
          <p className="text-muted-foreground">
            {callState === 'calling' ? (
              <span className="flex items-center justify-center gap-2">
                {isVideo ? 'Video calling' : 'Calling'}
                <span className="flex gap-1">
                  <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>.</motion.span>
                  <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}>.</motion.span>
                  <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}>.</motion.span>
                </span>
              </span>
            ) : (
              formatDuration(callDuration)
            )}
          </p>
        </motion.div>

        {/* Video Preview (mockup) */}
        {isVideo && callState === 'connected' && (
          <div className="flex-1 w-full max-w-md my-8 relative">
            <div className="w-full aspect-video rounded-2xl bg-muted shadow-neumorphic flex items-center justify-center">
              {isVideoOff ? (
                <VideoOff className="w-16 h-16 text-muted-foreground" />
              ) : (
                <img src={contact.avatar} alt="" className="w-full h-full object-cover rounded-2xl opacity-50" />
              )}
            </div>
            {/* Self preview */}
            <div className="absolute bottom-4 right-4 w-24 h-32 rounded-xl bg-card shadow-soft overflow-hidden">
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <span className="text-xs text-muted-foreground">You</span>
              </div>
            </div>
          </div>
        )}

        {/* Controls */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center gap-4"
        >
          <Button
            variant={isMuted ? "destructive" : "neumorphic"}
            size="icon"
            className="w-14 h-14 rounded-full"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </Button>

          {isVideo && (
            <Button
              variant={isVideoOff ? "destructive" : "neumorphic"}
              size="icon"
              className="w-14 h-14 rounded-full"
              onClick={() => setIsVideoOff(!isVideoOff)}
            >
              {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
            </Button>
          )}

          <Button
            variant={isSpeakerOn ? "soft" : "neumorphic"}
            size="icon"
            className="w-14 h-14 rounded-full"
            onClick={() => setIsSpeakerOn(!isSpeakerOn)}
          >
            <Volume2 className="w-6 h-6" />
          </Button>

          <Button
            variant="destructive"
            size="icon"
            className="w-16 h-16 rounded-full shadow-lg"
            onClick={onEnd}
          >
            <PhoneOff className="w-7 h-7" />
          </Button>
        </motion.div>
      </div>
    </motion.div>
  );
};
