import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, MessageCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ChatListItem } from '@/components/chat/ChatListItem';
import { BottomNav } from '@/components/navigation/BottomNav';
import { useAppStore } from '@/store/useAppStore';
import { useState } from 'react';

const ChatsPage = () => {
  const navigate = useNavigate();
  const { contacts } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredContacts = contacts.filter((contact) =>
    contact.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-40 glass border-b border-border/50 px-4 py-4"
      >
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Chats</h1>
          <Button
            variant="soft"
            size="icon"
            onClick={() => navigate('/qr')}
            className="rounded-full"
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats..."
            className="pl-12"
          />
        </div>
      </motion.header>

      {/* Chat List */}
      <div className="px-2 py-4">
        {filteredContacts.length > 0 ? (
          <motion.div
            initial="hidden"
            animate="show"
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.05 } },
            }}
          >
            {filteredContacts.map((contact, i) => (
              <motion.div
                key={contact.id}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  show: { opacity: 1, y: 0 },
                }}
              >
                <ChatListItem
                  contact={contact}
                  onClick={() => navigate(`/chat/${contact.id}`)}
                />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
              <MessageCircle className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No chats yet</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              Add friends by scanning their QR code or sharing yours
            </p>
            <Button onClick={() => navigate('/qr')} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Contact
            </Button>
          </motion.div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default ChatsPage;
