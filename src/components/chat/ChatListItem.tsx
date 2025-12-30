import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Contact, GroupChat, useAppStore } from '@/store/useAppStore';
import { format } from 'date-fns';
import { ShieldCheck, Users } from 'lucide-react';
import { GroupAvatar } from '@/components/groups/GroupAvatar';

interface ChatListItemProps {
  contact?: Contact;
  group?: GroupChat;
  memberAvatars?: string[];
  onClick: () => void;
}

export const ChatListItem = ({ contact, group, memberAvatars = [], onClick }: ChatListItemProps) => {
  const { contacts } = useAppStore();
  const isGroup = !!group;
  const name = isGroup ? group.name : contact?.name || '';
  const lastMessage = isGroup ? group.lastMessage : contact?.lastMessage;
  const lastMessageTime = isGroup ? group.lastMessageTime : contact?.lastMessageTime;
  const unreadCount = isGroup ? group.unreadCount : contact?.unreadCount || 0;
  const isEncrypted = isGroup ? group.isEncrypted : contact?.isEncrypted;
  
  // Get typing users for group
  const typingUsers = isGroup && group.typingUserIds 
    ? contacts.filter(c => group.typingUserIds?.includes(c.id))
    : [];
  
  const getTypingText = () => {
    if (typingUsers.length === 0) return null;
    if (typingUsers.length === 1) return `${typingUsers[0].name} is typing...`;
    if (typingUsers.length === 2) return `${typingUsers[0].name} and ${typingUsers[1].name} are typing...`;
    return `${typingUsers[0].name} and ${typingUsers.length - 1} others are typing...`;
  };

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
        {isGroup ? (
          <GroupAvatar 
            avatars={memberAvatars} 
            groupAvatar={group.avatar}
            size="md"
          />
        ) : (
          <>
            <div className="w-14 h-14 rounded-full overflow-hidden shadow-neumorphic-sm bg-card">
              <img src={contact?.avatar} alt={name} className="w-full h-full object-cover" />
            </div>
            <div
              className={cn(
                'absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-background',
                contact?.status === 'online' && 'bg-status-online',
                contact?.status === 'typing' && 'bg-status-typing animate-pulse',
                contact?.status === 'offline' && 'bg-muted-foreground/50'
              )}
            />
          </>
        )}
      </div>

      <div className="flex-1 min-w-0 text-left">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-foreground truncate">{name}</h3>
            {isEncrypted && (
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
            )}
            {isGroup && (
              <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                <Users className="w-3 h-3" />
                {group.memberIds.length}
              </span>
            )}
          </div>
          <span className="text-xs text-muted-foreground">
            {formatTime(lastMessageTime)}
          </span>
        </div>
        <div className="flex items-center justify-between mt-0.5">
          <p className={cn(
            'text-sm truncate',
            (!isGroup && contact?.status === 'typing') || (isGroup && typingUsers.length > 0)
              ? 'text-primary italic' 
              : 'text-muted-foreground'
          )}>
            {!isGroup && contact?.status === 'typing' 
              ? 'typing...' 
              : isGroup && typingUsers.length > 0 
                ? getTypingText()
                : lastMessage}
          </p>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="min-w-[20px] h-5 px-1.5 flex items-center justify-center text-xs font-bold text-primary-foreground gradient-primary rounded-full"
            >
              {unreadCount}
            </motion.span>
          )}
        </div>
      </div>
    </motion.button>
  );
};
