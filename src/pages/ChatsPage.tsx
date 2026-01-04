import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ChatListItem } from '@/components/chat/ChatListItem';
import { BottomNav } from '@/components/navigation/BottomNav';
import { CreateGroupModal } from '@/components/groups/CreateGroupModal';
import { EncryptionBadge } from '@/components/chat/EncryptionBadge';
import { MessageSearchModal } from '@/components/chat/MessageSearchModal';
import { useAppStore, GroupChat } from '@/store/useAppStore';

const ChatsPage = () => {
  const navigate = useNavigate();
  const { contacts, groups, addGroup } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showMessageSearch, setShowMessageSearch] = useState(false);

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredGroups = groups.filter((group) =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateGroup = (name: string, memberIds: string[], avatar?: string) => {
    const newGroup: GroupChat = {
      id: `g${Date.now()}`,
      name,
      memberIds,
      avatar,
      createdAt: new Date(),
      unreadCount: 0,
      isEncrypted: true,
    };
    addGroup(newGroup);
  };

  const getGroupMemberAvatars = (group: GroupChat) => {
    return group.memberIds
      .map(id => contacts.find(c => c.id === id)?.avatar)
      .filter(Boolean) as string[];
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-40 glass border-b border-border/50"
      >
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">Chats</h1>
              <EncryptionBadge variant="header" />
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="icon" onClick={() => setShowCreateGroup(true)} className="rounded-full">
                <Users className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => navigate('/qr')} className="rounded-full">
                <Plus className="w-5 h-5" />
              </Button>
            </div>
          </div>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              placeholder="Search chats..." 
              className="pl-10 rounded-xl bg-muted/50 border-none" 
            />
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setShowMessageSearch(true)}
            className="rounded-xl text-xs"
          >
            Search Messages
          </Button>
        </div>
      </motion.header>

      <div className="px-4 pt-4">
        {filteredGroups.map((group) => (
          <ChatListItem key={group.id} group={group} memberAvatars={getGroupMemberAvatars(group)} onClick={() => navigate(`/chat/${group.id}`)} />
        ))}
        {filteredContacts.map((contact) => (
          <ChatListItem key={contact.id} contact={{ ...contact, isEncrypted: true }} onClick={() => navigate(`/chat/${contact.id}`)} />
        ))}
        {filteredContacts.length === 0 && filteredGroups.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4"><Plus className="w-8 h-8 text-muted-foreground" /></div>
            <h3 className="text-lg font-semibold mb-2">No chats yet</h3>
            <Button onClick={() => navigate('/qr')} className="rounded-full">Add Contact</Button>
          </div>
        )}
      </div>

      <CreateGroupModal isOpen={showCreateGroup} onClose={() => setShowCreateGroup(false)} onCreateGroup={handleCreateGroup} />
      <MessageSearchModal 
        isOpen={showMessageSearch} 
        onClose={() => setShowMessageSearch(false)}
        onSelectMessage={(chatId) => navigate(`/chat/${chatId}`)}
      />
      <BottomNav />
    </div>
  );
};

export default ChatsPage;
