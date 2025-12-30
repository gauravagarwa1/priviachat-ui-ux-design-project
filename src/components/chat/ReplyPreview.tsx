import { motion } from 'framer-motion';
import { X, Reply } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Message } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

interface ReplyPreviewProps {
  replyTo: Message;
  senderName?: string;
  onCancel: () => void;
  className?: string;
}

export const ReplyPreview = ({ replyTo, senderName, onCancel, className }: ReplyPreviewProps) => {
  const displayName = replyTo.sender === 'me' ? 'You' : senderName || 'Unknown';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className={cn(
        "flex items-center gap-2 px-4 py-2 bg-muted/30 border-l-2 border-primary",
        className
      )}
    >
      <Reply className="w-4 h-4 text-primary shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-primary truncate">{displayName}</p>
        <p className="text-xs text-muted-foreground truncate">
          {replyTo.type === 'image' ? '📷 Photo' : 
           replyTo.type === 'voice' ? '🎤 Voice message' : 
           replyTo.type === 'drawing' ? '🎨 Drawing' : 
           replyTo.content}
        </p>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onCancel}
        className="shrink-0 text-muted-foreground hover:text-foreground"
      >
        <X className="w-4 h-4" />
      </Button>
    </motion.div>
  );
};
