import { motion } from 'framer-motion';
import { Message } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

interface QuotedMessageProps {
  message: Message;
  senderName?: string;
  isSent: boolean;
  onClick?: () => void;
}

export const QuotedMessage = ({ message, senderName, isSent, onClick }: QuotedMessageProps) => {
  const displayName = message.sender === 'me' ? 'You' : senderName || 'Unknown';
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "mb-2 p-2 rounded-lg border-l-2 cursor-pointer transition-colors",
        isSent 
          ? "bg-background/20 border-primary/50 hover:bg-background/30" 
          : "bg-muted/30 border-primary hover:bg-muted/50"
      )}
      onClick={onClick}
    >
      <p className={cn(
        "text-xs font-medium mb-0.5",
        isSent ? "text-primary/80" : "text-primary"
      )}>
        {displayName}
      </p>
      <p className={cn(
        "text-xs truncate",
        isSent ? "text-chat-sent-foreground/70" : "text-muted-foreground"
      )}>
        {message.type === 'image' ? '📷 Photo' : 
         message.type === 'voice' ? '🎤 Voice message' : 
         message.type === 'drawing' ? '🎨 Drawing' : 
         message.content}
      </p>
    </motion.div>
  );
};
