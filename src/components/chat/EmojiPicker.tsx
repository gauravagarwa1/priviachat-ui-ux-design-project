import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface EmojiPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (emoji: string) => void;
  position?: 'top' | 'bottom';
}

const EMOJI_CATEGORIES = {
  'Reactions': ['👍', '❤️', '😂', '😮', '😢', '😡', '🎉', '🔥'],
  'Smileys': ['😀', '😊', '🥰', '😎', '🤔', '😴', '🤯', '🥳'],
  'Gestures': ['👋', '👏', '🙏', '💪', '🤝', '✌️', '🤞', '👀'],
  'Hearts': ['💖', '💕', '💗', '💓', '💝', '💘', '🖤', '💜'],
};

export const EmojiPicker = ({ isOpen, onClose, onSelect, position = 'top' }: EmojiPickerProps) => {
  const [activeCategory, setActiveCategory] = useState<string>('Reactions');

  const handleEmojiClick = (emoji: string) => {
    onSelect(emoji);
    onClose();
  };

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
            className={cn(
              "absolute z-50 bg-card border border-border rounded-xl shadow-lg p-3 min-w-[280px]",
              position === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
            )}
          >
            {/* Quick reactions bar */}
            <div className="flex gap-1 pb-2 border-b border-border mb-2">
              {EMOJI_CATEGORIES['Reactions'].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleEmojiClick(emoji)}
                  className="text-xl p-1.5 hover:bg-muted rounded-lg transition-colors"
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Category tabs */}
            <div className="flex gap-1 mb-2 overflow-x-auto pb-1">
              {Object.keys(EMOJI_CATEGORIES).map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={cn(
                    "px-2 py-1 text-xs rounded-md transition-colors whitespace-nowrap",
                    activeCategory === category
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Emoji grid */}
            <div className="grid grid-cols-8 gap-1">
              {EMOJI_CATEGORIES[activeCategory as keyof typeof EMOJI_CATEGORIES].map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleEmojiClick(emoji)}
                  className="text-xl p-1.5 hover:bg-muted rounded-lg transition-colors"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
