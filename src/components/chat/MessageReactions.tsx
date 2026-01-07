import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export interface Reaction {
  emoji: string;
  count: number;
  reacted: boolean;
  reactedBy?: { id: string; name: string; avatar?: string }[];
}

interface MessageReactionsProps {
  reactions: Reaction[];
  onReactionClick: (emoji: string) => void;
  isSent: boolean;
}

// Floating emoji animation component for burst effect
const FloatingEmoji = ({ emoji, index, onComplete }: { emoji: string; index: number; onComplete: () => void }) => {
  const angle = (index * 45) - 90;
  const distance = 40 + Math.random() * 20;
  const x = Math.cos(angle * Math.PI / 180) * distance;
  const y = Math.sin(angle * Math.PI / 180) * distance;

  return (
    <motion.div
      initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
      animate={{ 
        scale: [0, 1.5, 0.8],
        x: x,
        y: y - 20,
        opacity: [1, 1, 0]
      }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      onAnimationComplete={onComplete}
      className="absolute text-xl pointer-events-none z-50"
    >
      {emoji}
    </motion.div>
  );
};

// Reaction summary popover content
const ReactionSummary = ({ reaction }: { reaction: Reaction }) => {
  const reactors = reaction.reactedBy || [];
  
  return (
    <div className="min-w-[120px]">
      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-border">
        <span className="text-2xl">{reaction.emoji}</span>
        <span className="text-sm font-medium text-foreground">{reaction.count}</span>
      </div>
      <div className="space-y-1.5 max-h-[150px] overflow-y-auto">
        {reactors.length > 0 ? (
          reactors.map((reactor) => (
            <div key={reactor.id} className="flex items-center gap-2">
              {reactor.avatar ? (
                <img 
                  src={reactor.avatar} 
                  alt={reactor.name}
                  className="w-5 h-5 rounded-full object-cover"
                />
              ) : (
                <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-[10px] font-medium text-primary">
                    {reactor.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
              <span className="text-xs text-muted-foreground">{reactor.name}</span>
            </div>
          ))
        ) : (
          <p className="text-xs text-muted-foreground">
            {reaction.reacted ? 'You reacted' : 'Someone reacted'}
          </p>
        )}
      </div>
    </div>
  );
};

export const MessageReactions = ({ reactions, onReactionClick, isSent }: MessageReactionsProps) => {
  const [burstEmojis, setBurstEmojis] = useState<{ id: number; emoji: string; index: number }[]>([]);

  const handleClick = useCallback((emoji: string, isCurrentlyReacted: boolean) => {
    if (!isCurrentlyReacted) {
      const newBursts = Array.from({ length: 5 }, (_, i) => ({
        id: Date.now() + i,
        emoji,
        index: i
      }));
      setBurstEmojis(prev => [...prev, ...newBursts]);
    }
    onReactionClick(emoji);
  }, [onReactionClick]);

  const removeBurstEmoji = useCallback((id: number) => {
    setBurstEmojis(prev => prev.filter(e => e.id !== id));
  }, []);

  if (reactions.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex flex-wrap gap-1 mt-1 relative",
        isSent ? "justify-end" : "justify-start"
      )}
    >
      {/* Burst emojis */}
      <AnimatePresence>
        {burstEmojis.map(({ id, emoji, index }) => (
          <FloatingEmoji
            key={id}
            emoji={emoji}
            index={index}
            onComplete={() => removeBurstEmoji(id)}
          />
        ))}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {reactions.map((reaction) => (
          <Popover key={reaction.emoji}>
            <PopoverTrigger asChild>
              <motion.button
                layout
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleClick(reaction.emoji, reaction.reacted);
                }}
                className={cn(
                  "relative inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-all overflow-hidden",
                  reaction.reacted
                    ? "bg-primary/20 border border-primary/30 shadow-sm"
                    : "bg-muted/80 border border-transparent hover:border-border"
                )}
              >
                {/* Pulse effect when reacted */}
                {reaction.reacted && (
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0.6 }}
                    animate={{ scale: 2.5, opacity: 0 }}
                    transition={{ duration: 0.5, repeat: 0 }}
                    className="absolute inset-0 rounded-full bg-primary/40"
                  />
                )}
                
                <motion.span
                  key={`${reaction.emoji}-${reaction.count}`}
                  initial={{ scale: 1.5, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                >
                  {reaction.emoji}
                </motion.span>
                <motion.span 
                  key={`count-${reaction.emoji}-${reaction.count}`}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                  className={cn(
                    "font-medium relative z-10",
                    reaction.reacted ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {reaction.count}
                </motion.span>
              </motion.button>
            </PopoverTrigger>
            <PopoverContent 
              side={isSent ? "left" : "right"} 
              align="start"
              className="p-3 w-auto"
            >
              <ReactionSummary reaction={reaction} />
            </PopoverContent>
          </Popover>
        ))}
      </AnimatePresence>
    </motion.div>
  );
};
