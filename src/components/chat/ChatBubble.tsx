import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Message, Reaction } from '@/store/useAppStore';
import { Check, CheckCheck, Play, Pause, Timer, Languages, Smile, Shield, Reply, Forward, Pin, Clock, Heart } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { EmojiPicker } from './EmojiPicker';
import { MessageReactions } from './MessageReactions';
import { ReadReceipts } from './ReadReceipts';
import { QuotedMessage } from './QuotedMessage';
import { VoiceMessagePlayer } from './VoiceMessagePlayer';
import { FileAttachment } from './FileAttachment';

interface ChatBubbleProps {
  message: Message;
  onReaction?: (messageId: string, emoji: string) => void;
  onReply?: (message: Message) => void;
  onForward?: (message: Message) => void;
  onPin?: (message: Message) => void;
  senderName?: string;
  isGroup?: boolean;
}

export const ChatBubble = ({ message, onReaction, onReply, onForward, onPin, senderName, isGroup }: ChatBubbleProps) => {
  const isSent = message.sender === 'me';
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastTapRef = useRef<number>(0);

  const handleDoubleTap = useCallback(() => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      // Double tap detected - react with heart
      onReaction?.(message.id, '❤️');
      setShowHeartAnimation(true);
      setTimeout(() => setShowHeartAnimation(false), 1000);
    }
    lastTapRef.current = now;
  }, [message.id, onReaction]);

  const handleReply = () => {
    onReply?.(message);
  };

  const handleForward = () => {
    onForward?.(message);
  };

  const handlePin = () => {
    onPin?.(message);
  };

  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleReactionClick = (emoji: string) => {
    onReaction?.(message.id, emoji);
  };

  const handleEmojiSelect = (emoji: string) => {
    onReaction?.(message.id, emoji);
    setShowEmojiPicker(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn('flex group', isSent ? 'justify-end' : 'justify-start')}
    >
      <div className="relative max-w-[75%]">
        {/* Pinned indicator */}
        {message.isPinned && (
          <div className={cn(
            "absolute -top-2 flex items-center gap-1 text-xs text-primary",
            isSent ? "right-2" : "left-2"
          )}>
            <Pin className="w-3 h-3" />
            <span>Pinned</span>
          </div>
        )}

        {/* Action buttons */}
        <motion.div 
          initial={{ opacity: 0, x: isSent ? 10 : -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            "absolute top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity",
            isSent ? "-left-28" : "-right-28"
          )}
        >
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleReply}
            className="w-7 h-7 rounded-full bg-muted/80 flex items-center justify-center hover:bg-muted shadow-sm"
          >
            <Reply className="w-4 h-4 text-muted-foreground" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleForward}
            className="w-7 h-7 rounded-full bg-muted/80 flex items-center justify-center hover:bg-muted shadow-sm"
          >
            <Forward className="w-4 h-4 text-muted-foreground" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePin}
            className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center hover:bg-muted shadow-sm",
              message.isPinned ? "bg-primary/20" : "bg-muted/80"
            )}
          >
            <Pin className={cn("w-4 h-4", message.isPinned ? "text-primary" : "text-muted-foreground")} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.15, rotate: [0, -10, 10, 0] }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowEmojiPicker(true)}
            className="w-7 h-7 rounded-full bg-muted/80 flex items-center justify-center hover:bg-muted shadow-sm"
          >
            <Smile className="w-4 h-4 text-muted-foreground" />
          </motion.button>
        </motion.div>

        {/* Emoji picker */}
        <EmojiPicker
          isOpen={showEmojiPicker}
          onClose={() => setShowEmojiPicker(false)}
          onSelect={handleEmojiSelect}
          position="top"
        />

        <div
          onClick={handleDoubleTap}
          className={cn(
            'px-4 py-2.5 rounded-2xl relative cursor-pointer select-none',
            isSent
              ? 'bg-chat-sent text-chat-sent-foreground rounded-br-md shadow-neumorphic-sm'
              : 'bg-chat-received text-chat-received-foreground rounded-bl-md shadow-soft'
          )}
        >
          {/* Double-tap heart animation */}
          <AnimatePresence>
            {showHeartAnimation && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.5, 1], opacity: [0, 1, 1] }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none z-50"
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                  }}
                  transition={{ 
                    duration: 0.3,
                    repeat: 2,
                    ease: 'easeInOut'
                  }}
                >
                  <Heart className="w-12 h-12 text-red-500 fill-red-500 drop-shadow-lg" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Sender name for group chats */}
          {isGroup && message.sender === 'other' && senderName && (
            <p className="text-xs font-medium text-primary mb-1">{senderName}</p>
          )}

          {/* Quoted/Reply message */}
          {message.replyTo && (
            <QuotedMessage
              message={message.replyTo}
              senderName={message.replyTo.sender === 'me' ? 'You' : senderName}
              isSent={isSent}
            />
          )}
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

          {/* File attachment */}
          {message.type === 'file' && message.fileData && (
            <div className="mb-2">
              <FileAttachment file={message.fileData} isSent={isSent} />
            </div>
          )}

          {message.type === 'voice' && message.audioUrl && (
            <div className="mb-2">
              {message.waveformData ? (
                <VoiceMessagePlayer 
                  audioUrl={message.audioUrl} 
                  waveformData={message.waveformData}
                />
              ) : (
                <div className="flex items-center gap-3">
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
            {/* Encryption indicator */}
            <Shield className="w-3 h-3 text-emerald-500/70" />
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

          {/* Read receipts for group messages */}
          {isGroup && isSent && message.seenBy && message.seenBy.length > 0 && (
            <ReadReceipts seenByIds={message.seenBy} className="justify-end" />
          )}
        </div>

        {/* Reactions */}
        {message.reactions && message.reactions.length > 0 && (
          <MessageReactions
            reactions={message.reactions}
            onReactionClick={handleReactionClick}
            isSent={isSent}
          />
        )}
      </div>
    </motion.div>
  );
};
