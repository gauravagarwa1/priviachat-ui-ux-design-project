import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

interface EmojiPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (emoji: string) => void;
  position?: 'top' | 'bottom';
}

const EMOJI_CATEGORIES = {
  'Reactions': ['👍', '❤️', '😂', '😮', '😢', '😡', '🎉', '🔥', '💯', '🙌'],
  'Smileys': ['😀', '😊', '🥰', '😎', '🤔', '😴', '🤯', '🥳', '😇', '🤩', '😋', '🤭'],
  'Gestures': ['👋', '👏', '🙏', '💪', '🤝', '✌️', '🤞', '👀', '🫡', '🤙', '👊', '✊'],
  'Hearts': ['💖', '💕', '💗', '💓', '💝', '💘', '🖤', '💜', '💙', '💚', '🧡', '🤍'],
  'Objects': ['⭐', '✨', '💡', '🎯', '🏆', '🎁', '🎨', '🎵', '📌', '💎', '🔮', '🎪'],
};

export const EmojiPicker = ({ isOpen, onClose, onSelect, position = 'top' }: EmojiPickerProps) => {
  const [activeCategory, setActiveCategory] = useState<string>('Reactions');
  const [searchQuery, setSearchQuery] = useState('');
  const [recentEmojis, setRecentEmojis] = useState<string[]>([]);

  const handleEmojiClick = (emoji: string) => {
    // Add to recent emojis
    setRecentEmojis(prev => {
      const filtered = prev.filter(e => e !== emoji);
      return [emoji, ...filtered].slice(0, 8);
    });
    onSelect(emoji);
    onClose();
  };

  const allEmojis = Object.values(EMOJI_CATEGORIES).flat();
  const filteredEmojis = searchQuery 
    ? allEmojis.filter(emoji => emoji.includes(searchQuery))
    : EMOJI_CATEGORIES[activeCategory as keyof typeof EMOJI_CATEGORIES];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: position === 'top' ? 10 : -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: position === 'top' ? 10 : -10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 400 }}
            className={cn(
              "absolute z-50 bg-card border border-border rounded-xl shadow-xl p-3 min-w-[300px]",
              position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
            )}
          >
            {/* Search bar */}
            <div className="relative mb-2">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search emoji..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-muted/50 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            {/* Quick reactions bar */}
            <div className="flex gap-0.5 pb-2 border-b border-border mb-2">
              {EMOJI_CATEGORIES['Reactions'].slice(0, 8).map((emoji, index) => (
                <motion.button
                  key={emoji}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.03, type: 'spring', stiffness: 500 }}
                  whileHover={{ scale: 1.3, rotate: [0, -10, 10, 0] }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleEmojiClick(emoji)}
                  className="text-xl p-1.5 hover:bg-muted rounded-lg transition-colors"
                >
                  {emoji}
                </motion.button>
              ))}
            </div>

            {/* Recent emojis */}
            {recentEmojis.length > 0 && !searchQuery && (
              <div className="mb-2">
                <p className="text-xs text-muted-foreground mb-1">Recent</p>
                <div className="flex gap-0.5">
                  {recentEmojis.map((emoji) => (
                    <motion.button
                      key={`recent-${emoji}`}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleEmojiClick(emoji)}
                      className="text-lg p-1 hover:bg-muted rounded-lg transition-colors"
                    >
                      {emoji}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* Category tabs */}
            {!searchQuery && (
              <div className="flex gap-1 mb-2 overflow-x-auto pb-1 scrollbar-hide">
                {Object.keys(EMOJI_CATEGORIES).map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={cn(
                      "px-2 py-1 text-xs rounded-md transition-all whitespace-nowrap",
                      activeCategory === category
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}

            {/* Emoji grid */}
            <motion.div 
              className="grid grid-cols-8 gap-0.5 max-h-[200px] overflow-y-auto"
              layout
            >
              {filteredEmojis.map((emoji, index) => (
                <motion.button
                  key={emoji}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.01, type: 'spring', stiffness: 400 }}
                  whileHover={{ scale: 1.3, rotate: [0, -10, 10, 0] }}
                  whileTap={{ scale: 0.8 }}
                  onClick={() => handleEmojiClick(emoji)}
                  className="text-xl p-1.5 hover:bg-muted rounded-lg transition-colors"
                >
                  {emoji}
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
