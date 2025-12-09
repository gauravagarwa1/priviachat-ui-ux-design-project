import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Message } from '@/store/useAppStore';
import { Check, CheckCheck } from 'lucide-react';
import { format } from 'date-fns';

interface ChatBubbleProps {
  message: Message;
}

export const ChatBubble = ({ message }: ChatBubbleProps) => {
  const isSent = message.sender === 'me';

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

        <p className="text-sm leading-relaxed">{message.content}</p>
        
        <div className={cn('flex items-center gap-1 mt-1', isSent ? 'justify-end' : 'justify-start')}>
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
