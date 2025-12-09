import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Folder as FolderIcon, ArrowLeft, Trash2, Pencil, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { FolderCard } from '@/components/folders/FolderCard';
import { ChatListItem } from '@/components/chat/ChatListItem';
import { BottomNav } from '@/components/navigation/BottomNav';
import { useAppStore, Folder } from '@/store/useAppStore';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const emojis = ['💼', '🎉', '🏠', '🎓', '💪', '🎮', '🌟', '❤️', '🚀', '📚'];
const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#84CC16'];

const FoldersPage = () => {
  const navigate = useNavigate();
  const { folders, contacts, addFolder, updateFolder, deleteFolder, addChatToFolder, removeChatFromFolder } = useAppStore();
  
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddChatsOpen, setIsAddChatsOpen] = useState(false);
  
  const [newName, setNewName] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('💼');
  const [selectedColor, setSelectedColor] = useState('#3B82F6');

  const handleCreateFolder = () => {
    if (!newName.trim()) {
      toast.error('Please enter a folder name');
      return;
    }
    addFolder({
      id: Date.now().toString(),
      name: newName,
      icon: selectedEmoji,
      color: selectedColor,
      chatIds: [],
    });
    setIsCreateOpen(false);
    setNewName('');
    toast.success('Folder created!');
  };

  const handleUpdateFolder = () => {
    if (!selectedFolder || !newName.trim()) return;
    updateFolder(selectedFolder.id, {
      name: newName,
      icon: selectedEmoji,
      color: selectedColor,
    });
    setIsEditOpen(false);
    setSelectedFolder(null);
    toast.success('Folder updated!');
  };

  const handleDeleteFolder = () => {
    if (!selectedFolder) return;
    deleteFolder(selectedFolder.id);
    setIsEditOpen(false);
    setSelectedFolder(null);
    toast.success('Folder deleted');
  };

  const openEditFolder = (folder: Folder) => {
    setSelectedFolder(folder);
    setNewName(folder.name);
    setSelectedEmoji(folder.icon);
    setSelectedColor(folder.color);
    setIsEditOpen(true);
  };

  const openAddChats = (folder: Folder) => {
    setSelectedFolder(folder);
    setIsAddChatsOpen(true);
  };

  const toggleChatInFolder = (chatId: string) => {
    if (!selectedFolder) return;
    if (selectedFolder.chatIds.includes(chatId)) {
      removeChatFromFolder(selectedFolder.id, chatId);
    } else {
      addChatToFolder(selectedFolder.id, chatId);
    }
    // Update local state
    setSelectedFolder({
      ...selectedFolder,
      chatIds: selectedFolder.chatIds.includes(chatId)
        ? selectedFolder.chatIds.filter(id => id !== chatId)
        : [...selectedFolder.chatIds, chatId],
    });
  };

  if (selectedFolder && !isEditOpen && !isAddChatsOpen) {
    const folderContacts = contacts.filter((c) => selectedFolder.chatIds.includes(c.id));
    
    return (
      <div className="min-h-screen bg-background pb-20">
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="sticky top-0 z-40 glass border-b border-border/50 px-4 py-4"
        >
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setSelectedFolder(null)}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3 flex-1">
              <span className="text-2xl">{selectedFolder.icon}</span>
              <h1 className="text-xl font-bold">{selectedFolder.name}</h1>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => openEditFolder(selectedFolder)}
            >
              <Pencil className="w-5 h-5" />
            </Button>
            <Button
              variant="soft"
              size="icon-sm"
              onClick={() => openAddChats(selectedFolder)}
            >
              <Plus className="w-5 h-5" />
            </Button>
          </div>
        </motion.header>

        <div className="px-2 py-4">
          {folderContacts.length > 0 ? (
            folderContacts.map((contact) => (
              <ChatListItem
                key={contact.id}
                contact={contact}
                onClick={() => navigate(`/chat/${contact.id}`)}
              />
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4 text-4xl">
                {selectedFolder.icon}
              </div>
              <h3 className="text-lg font-semibold mb-2">No chats in this folder</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Add chats to organize your conversations
              </p>
              <Button onClick={() => openAddChats(selectedFolder)} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Chats
              </Button>
            </div>
          )}
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-40 glass border-b border-border/50 px-4 py-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Folders</h1>
            <p className="text-sm text-muted-foreground">
              Organize your chats
            </p>
          </div>
          <Button
            variant="soft"
            size="icon"
            onClick={() => {
              setNewName('');
              setSelectedEmoji('💼');
              setSelectedColor('#3B82F6');
              setIsCreateOpen(true);
            }}
            className="rounded-full"
          >
            <Plus className="w-5 h-5" />
          </Button>
        </div>
      </motion.header>

      {/* Folder List */}
      <div className="px-4 py-4 space-y-3">
        {folders.length > 0 ? (
          folders.map((folder, i) => (
            <motion.div
              key={folder.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <FolderCard
                folder={folder}
                onClick={() => setSelectedFolder(folder)}
              />
            </motion.div>
          ))
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center mb-4">
              <FolderIcon className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No folders yet</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs">
              Create folders to organize your chats by topic
            </p>
            <Button
              onClick={() => setIsCreateOpen(true)}
              className="gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Folder
            </Button>
          </motion.div>
        )}
      </div>

      {/* Create Folder Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Folder</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Folder name"
            />
            <div>
              <p className="text-sm font-medium mb-2">Icon</p>
              <div className="flex flex-wrap gap-2">
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setSelectedEmoji(emoji)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all ${
                      selectedEmoji === emoji
                        ? 'bg-primary-soft ring-2 ring-primary'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-2">Color</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full transition-all ${
                      selectedColor === color
                        ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110'
                        : ''
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
            <Button onClick={handleCreateFolder} className="w-full">
              Create Folder
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Folder Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Folder</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Folder name"
            />
            <div>
              <p className="text-sm font-medium mb-2">Icon</p>
              <div className="flex flex-wrap gap-2">
                {emojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => setSelectedEmoji(emoji)}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all ${
                      selectedEmoji === emoji
                        ? 'bg-primary-soft ring-2 ring-primary'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-2">Color</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full transition-all ${
                      selectedColor === color
                        ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110'
                        : ''
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleUpdateFolder} className="flex-1">
                Save Changes
              </Button>
              <Button variant="destructive" size="icon" onClick={handleDeleteFolder}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Chats Dialog */}
      <Dialog open={isAddChatsOpen} onOpenChange={setIsAddChatsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Chats to {selectedFolder?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {contacts.map((contact) => (
              <button
                key={contact.id}
                onClick={() => toggleChatInFolder(contact.id)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted/50 transition-colors"
              >
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  className="w-10 h-10 rounded-full"
                />
                <span className="flex-1 font-medium text-left">{contact.name}</span>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                  selectedFolder?.chatIds.includes(contact.id)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted'
                }`}>
                  {selectedFolder?.chatIds.includes(contact.id) && (
                    <Check className="w-4 h-4" />
                  )}
                </div>
              </button>
            ))}
          </div>
          <Button onClick={() => setIsAddChatsOpen(false)} className="w-full">
            Done
          </Button>
        </DialogContent>
      </Dialog>

      <BottomNav />
    </div>
  );
};

export default FoldersPage;
