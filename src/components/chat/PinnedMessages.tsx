import { motion, AnimatePresence } from 'framer-motion';
import { Pin, X, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Message } from '@/store/useAppStore';
import { format } from 'date-fns';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface PinnedMessagesProps {
  messages: Message[];
  onUnpin: (messageId: string) => void;
  onJumpTo: (messageId: string) => void;
}

export const PinnedMessages = ({ messages, onUnpin, onJumpTo }: PinnedMessagesProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (messages.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-4 mb-2"
    >
      <div className="bg-primary/10 border border-primary/20 rounded-xl overflow-hidden">
        {/* Header */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center gap-2 px-3 py-2 hover:bg-primary/5 transition-colors"
        >
          <Pin className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-primary flex-1 text-left">
            {messages.length} Pinned Message{messages.length > 1 ? 's' : ''}
          </span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-primary" />
          ) : (
            <ChevronDown className="w-4 h-4 text-primary" />
          )}
        </button>

        {/* Expanded content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-primary/20"
            >
              <div className="max-h-48 overflow-y-auto">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className="flex items-start gap-2 px-3 py-2 hover:bg-primary/5 transition-colors group"
                  >
                    <button
                      onClick={() => onJumpTo(message.id)}
                      className="flex-1 text-left"
                    >
                      <p className="text-sm line-clamp-2">
                        {message.type === 'voice' ? '🎤 Voice message' : 
                         message.type === 'image' ? '📷 Image' :
                         message.type === 'drawing' ? '🎨 Drawing' :
                         message.content}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {format(message.timestamp, 'MMM d, HH:mm')}
                      </p>
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => onUnpin(message.id)}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Single pinned message preview when collapsed */}
        {!isExpanded && messages.length > 0 && (
          <button
            onClick={() => onJumpTo(messages[0].id)}
            className="w-full px-3 pb-2 text-left"
          >
            <p className="text-xs text-muted-foreground line-clamp-1">
              {messages[0].type === 'voice' ? '🎤 Voice message' : 
               messages[0].type === 'image' ? '📷 Image' :
               messages[0].type === 'drawing' ? '🎨 Drawing' :
               messages[0].content}
            </p>
          </button>
        )}
      </div>
    </motion.div>
  );
};
