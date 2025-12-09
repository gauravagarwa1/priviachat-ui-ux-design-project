import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Contact } from '@/store/useAppStore';
import { format } from 'date-fns';

interface ChatListItemProps {
  contact: Contact;
  onClick: () => void;
}

export const ChatListItem = ({ contact, onClick }: ChatListItemProps) => {
  const formatTime = (date?: Date) => {
    if (!date) return '';
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return format(date, 'HH:mm');
    if (days === 1) return 'Yesterday';
    if (days < 7) return format(date, 'EEEE');
    return format(date, 'dd/MM/yy');
  };

  return (
    <motion.button
      onClick={onClick}
      className="w-full flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors rounded-2xl"
      whileTap={{ scale: 0.98 }}
    >
      <div className="relative">
        <div className="w-14 h-14 rounded-full overflow-hidden shadow-neumorphic-sm bg-card">
          <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
        </div>
        <div
          className={cn(
            'absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-background',
            contact.status === 'online' && 'bg-status-online',
            contact.status === 'typing' && 'bg-status-typing animate-pulse',
            contact.status === 'offline' && 'bg-muted-foreground/50'
          )}
        />
      </div>

      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-foreground truncate">{contact.name}</h3>
          <span className="text-xs text-muted-foreground">
            {formatTime(contact.lastMessageTime)}
          </span>
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <p className={cn(
            'text-sm truncate',
            contact.status === 'typing' ? 'text-primary italic' : 'text-muted-foreground'
          )}>
            {contact.status === 'typing' ? 'typing...' : contact.lastMessage}
          </p>
          {contact.unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="min-w-[20px] h-5 px-1.5 flex items-center justify-center text-xs font-bold text-primary-foreground gradient-primary rounded-full"
            >
              {contact.unreadCount}
            </motion.span>
          )}
        </div>
      </div>
    </motion.button>
  );
};
