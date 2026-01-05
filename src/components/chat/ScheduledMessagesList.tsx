import { motion, AnimatePresence } from 'framer-motion';
import { Clock, X, Edit, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { format, isToday, isTomorrow } from 'date-fns';
import { useState } from 'react';
import { cn } from '@/lib/utils';

export interface ScheduledMessage {
  id: string;
  content: string;
  scheduledFor: Date;
  chatId: string;
  chatName?: string;
}

interface ScheduledMessagesListProps {
  messages: ScheduledMessage[];
  onCancel: (id: string) => void;
  onEdit?: (message: ScheduledMessage) => void;
  className?: string;
}

const formatScheduledTime = (date: Date): string => {
  if (isToday(date)) {
    return `Today at ${format(date, 'h:mm a')}`;
  }
  if (isTomorrow(date)) {
    return `Tomorrow at ${format(date, 'h:mm a')}`;
  }
  return format(date, "MMM d 'at' h:mm a");
};

export const ScheduledMessagesList = ({ 
  messages, 
  onCancel, 
  onEdit,
  className 
}: ScheduledMessagesListProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (messages.length === 0) return null;

  return (
    <div className={cn("border-b border-border/50", className)}>
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-2 flex items-center justify-between text-sm hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-2 text-primary">
          <Clock className="w-4 h-4" />
          <span className="font-medium">{messages.length} Scheduled Message{messages.length > 1 ? 's' : ''}</span>
        </div>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-3 space-y-2">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex items-start gap-3 p-3 rounded-xl bg-muted/30"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{msg.content}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatScheduledTime(msg.scheduledFor)}
                      {msg.chatName && ` • ${msg.chatName}`}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {onEdit && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onEdit(msg)}
                        className="text-muted-foreground hover:text-primary"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onCancel(msg.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
