import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

interface TypingIndicatorProps {
  groupId?: string;
  contactId?: string;
  typingUserIds?: string[];
}

export const TypingIndicator = ({ groupId, contactId, typingUserIds = [] }: TypingIndicatorProps) => {
  const { contacts } = useAppStore();

  // For single contact
  if (contactId) {
    const contact = contacts.find(c => c.id === contactId);
    if (!contact || contact.status !== 'typing') return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="flex items-center gap-2 px-4 py-2"
      >
        <div className="flex items-center gap-1.5 bg-muted/50 rounded-2xl px-4 py-2.5">
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-2 h-2 bg-muted-foreground/60 rounded-full"
                animate={{ y: [0, -4, 0] }}
                transition={{
                  duration: 0.6,
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground ml-1">typing</span>
        </div>
      </motion.div>
    );
  }

  // For group chat - show multiple people typing
  if (groupId && typingUserIds.length > 0) {
    const typingUsers = contacts.filter(c => typingUserIds.includes(c.id));
    
    if (typingUsers.length === 0) return null;

    const typingText = typingUsers.length === 1
      ? `${typingUsers[0].name} is typing`
      : typingUsers.length === 2
        ? `${typingUsers[0].name} and ${typingUsers[1].name} are typing`
        : typingUsers.length === 3
          ? `${typingUsers[0].name}, ${typingUsers[1].name} and ${typingUsers[2].name} are typing`
          : `${typingUsers[0].name} and ${typingUsers.length - 1} others are typing`;

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        className="flex items-center gap-2 px-4 py-2"
      >
        <div className="flex -space-x-2">
          {typingUsers.slice(0, 3).map((user) => (
            <motion.div
              key={user.id}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="w-6 h-6 rounded-full border-2 border-background overflow-hidden"
            >
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            </motion.div>
          ))}
        </div>
        <div className="flex items-center gap-1.5 bg-muted/50 rounded-2xl px-3 py-2">
          <div className="flex gap-0.5">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="w-1.5 h-1.5 bg-muted-foreground/60 rounded-full"
                animate={{ y: [0, -3, 0] }}
                transition={{
                  duration: 0.5,
                  repeat: Infinity,
                  delay: i * 0.12,
                }}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">{typingText}</span>
        </div>
      </motion.div>
    );
  }

  return null;
};
