import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Search, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppStore, Message, Contact, GroupChat } from '@/store/useAppStore';
import { cn } from '@/lib/utils';
import { GroupAvatar } from '../groups/GroupAvatar';

interface ForwardMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  message: Message;
}

export const ForwardMessageModal = ({ isOpen, onClose, message }: ForwardMessageModalProps) => {
  const { contacts, groups, addMessage } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleSelection = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleForward = () => {
    selectedIds.forEach(chatId => {
      const forwardedMessage: Message = {
        id: `${Date.now()}-${chatId}`,
        content: message.content,
        type: message.type,
        sender: 'me',
        timestamp: new Date(),
        status: 'sent',
        imageUrl: message.imageUrl,
        audioUrl: message.audioUrl,
        transcript: message.transcript,
        translation: message.translation,
      };
      addMessage(chatId, forwardedMessage);
    });
    onClose();
    setSelectedIds([]);
  };

  const getGroupMemberAvatars = (group: GroupChat) => {
    return group.memberIds
      .map(id => contacts.find(c => c.id === id)?.avatar)
      .filter(Boolean) as string[];
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="absolute bottom-0 left-0 right-0 bg-card rounded-t-3xl max-h-[80vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="text-lg font-semibold">Forward to</h3>
            <Button variant="ghost" size="icon-sm" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Search */}
          <div className="p-4 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search contacts and groups..."
                className="pl-9 rounded-xl bg-muted/50 border-none"
              />
            </div>
          </div>

          {/* Message preview */}
          <div className="px-4 py-3 bg-muted/30 border-b border-border">
            <p className="text-xs text-muted-foreground mb-1">Forwarding:</p>
            <p className="text-sm truncate">{message.content}</p>
          </div>

          {/* Contact/Group list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {filteredGroups.length > 0 && (
              <div className="mb-4">
                <h4 className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                  <Users className="w-3 h-3" /> Groups
                </h4>
                {filteredGroups.map((group) => (
                  <motion.div
                    key={group.id}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => toggleSelection(group.id)}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors',
                      selectedIds.includes(group.id)
                        ? 'bg-primary/10 border border-primary'
                        : 'bg-muted/30 hover:bg-muted/50'
                    )}
                  >
                    <GroupAvatar avatars={getGroupMemberAvatars(group)} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{group.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {group.memberIds.length} members
                      </p>
                    </div>
                    {selectedIds.includes(group.id) && (
                      <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                        <Check className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}

            {filteredContacts.map((contact) => (
              <motion.div
                key={contact.id}
                whileTap={{ scale: 0.98 }}
                onClick={() => toggleSelection(contact.id)}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors',
                  selectedIds.includes(contact.id)
                    ? 'bg-primary/10 border border-primary'
                    : 'bg-muted/30 hover:bg-muted/50'
                )}
              >
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{contact.name}</p>
                  <p className="text-xs text-muted-foreground">{contact.status}</p>
                </div>
                {selectedIds.includes(contact.id) && (
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                    <Check className="w-4 h-4 text-primary-foreground" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>

          {/* Forward button */}
          {selectedIds.length > 0 && (
            <div className="p-4 border-t border-border">
              <Button onClick={handleForward} className="w-full rounded-xl">
                Forward to {selectedIds.length} {selectedIds.length === 1 ? 'chat' : 'chats'}
              </Button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};