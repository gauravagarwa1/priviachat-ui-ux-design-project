import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Message } from '@/store/useAppStore';
import { Check, CheckCheck, Play, Pause, Timer, Languages } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';

interface ChatBubbleProps {
  message: Message;
}

export const ChatBubble = ({ message }: ChatBubbleProps) => {
  const isSent = message.sender === 'me';
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn('flex', isSent ? 'justify-end' : 'justify-start')}
    >
      <div
        className={cn(
          'max-w-[75%] px-4 py-2.5 rounded-2xl relative',
          isSent
            ? 'bg-chat-sent text-chat-sent-foreground rounded-br-md shadow-neumorphic-sm'
            : 'bg-chat-received text-chat-received-foreground rounded-bl-md shadow-soft'
        )}
      >
        {message.type === 'image' && message.imageUrl && (
          <img
            src={message.imageUrl}
            alt="Sent image"
            className="rounded-lg mb-2 max-w-full"
          />
        )}
        
        {message.type === 'drawing' && message.imageUrl && (
          <div className="bg-background/50 rounded-lg p-2 mb-2">
            <img
              src={message.imageUrl}
              alt="Drawing"
              className="rounded-lg max-w-full"
            />
          </div>
        )}

        {message.type === 'voice' && message.audioUrl && (
          <div className="flex items-center gap-3 mb-2">
            <audio
              ref={audioRef}
              src={message.audioUrl}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handlePlayPause}
              className="rounded-full bg-primary/20"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-primary" />
              ) : (
                <Play className="w-4 h-4 text-primary" />
              )}
            </Button>
            <div className="flex-1 h-8 bg-muted/50 rounded-lg flex items-center px-2">
              {[...Array(15)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-primary/50 rounded-full mx-0.5"
                  style={{ height: `${8 + Math.random() * 12}px` }}
                />
              ))}
            </div>
            {message.translation && (
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => setShowTranslation(!showTranslation)}
                className={cn("rounded-full", showTranslation && "bg-primary/20")}
              >
                <Languages className="w-4 h-4" />
              </Button>
            )}
          </div>
        )}

        {message.type === 'voice' && showTranslation && message.translation && (
          <div className="text-sm bg-primary/10 rounded-lg p-2 mb-2">
            <p className="text-xs font-medium text-primary mb-1">Translation:</p>
            <p>{message.translation}</p>
          </div>
        )}

        <p className="text-sm leading-relaxed">
          {message.type === 'voice' && message.transcript 
            ? message.transcript 
            : message.content}
        </p>
        
        <div className={cn('flex items-center gap-1 mt-1', isSent ? 'justify-end' : 'justify-start')}>
          {message.disappearsAt && (
            <Timer className="w-3 h-3 text-muted-foreground" />
          )}
          <span className="text-[10px] text-muted-foreground">
            {format(message.timestamp, 'HH:mm')}
          </span>
          {isSent && (
            <span className="text-muted-foreground">
              {message.status === 'read' ? (
                <CheckCheck className="w-3.5 h-3.5 text-status-read" />
              ) : message.status === 'delivered' ? (
                <CheckCheck className="w-3.5 h-3.5" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
};
