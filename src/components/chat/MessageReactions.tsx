import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface Reaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

interface MessageReactionsProps {
  reactions: Reaction[];
  onReactionClick: (emoji: string) => void;
  isSent: boolean;
}

export const MessageReactions = ({ reactions, onReactionClick, isSent }: MessageReactionsProps) => {
  if (reactions.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex flex-wrap gap-1 mt-1",
        isSent ? "justify-end" : "justify-start"
      )}
    >
      {reactions.map((reaction) => (
        <button
          key={reaction.emoji}
          onClick={() => onReactionClick(reaction.emoji)}
          className={cn(
            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-all",
            reaction.reacted
              ? "bg-primary/20 border border-primary/30"
              : "bg-muted/80 border border-transparent hover:border-border"
          )}
        >
          <span>{reaction.emoji}</span>
          <span className={cn(
            "font-medium",
            reaction.reacted ? "text-primary" : "text-muted-foreground"
          )}>
            {reaction.count}
          </span>
        </button>
      ))}
    </motion.div>
  );
};
