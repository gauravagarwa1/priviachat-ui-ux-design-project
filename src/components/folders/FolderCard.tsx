import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Folder, useAppStore } from '@/store/useAppStore';
import { ChevronRight } from 'lucide-react';

interface FolderCardProps {
  folder: Folder;
  onClick: () => void;
}

export const FolderCard = ({ folder, onClick }: FolderCardProps) => {
  const { contacts } = useAppStore();
  const folderContacts = contacts.filter((c) => folder.chatIds.includes(c.id));
  const unreadTotal = folderContacts.reduce((sum, c) => sum + c.unreadCount, 0);

  return (
    <motion.button
      onClick={onClick}
      className="w-full text-left"
      whileTap={{ scale: 0.98 }}
    >
      <div className="flex items-center gap-4 p-4 rounded-2xl bg-card shadow-neumorphic-sm hover:shadow-neumorphic transition-all">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shadow-soft"
          style={{ backgroundColor: `${folder.color}20` }}
        >
          {folder.icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold truncate">{folder.name}</h3>
            {unreadTotal > 0 && (
              <span className="px-2 py-0.5 text-xs font-bold rounded-full gradient-primary text-primary-foreground">
                {unreadTotal}
              </span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {folder.chatIds.length} {folder.chatIds.length === 1 ? 'chat' : 'chats'}
          </p>
        </div>

        <ChevronRight className="w-5 h-5 text-muted-foreground" />
      </div>
    </motion.button>
  );
};
