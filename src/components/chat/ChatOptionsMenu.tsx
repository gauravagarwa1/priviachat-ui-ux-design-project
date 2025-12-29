import { motion } from 'framer-motion';
import { Timer, Trash2, UserMinus, Bell, BellOff, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ChatOptionsMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onDisappearingMessages: () => void;
  onRemoveContact: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  disappearingTime: number | null;
}

const formatDisappearingTime = (seconds: number | null) => {
  if (!seconds) return 'Off';
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86400)}d`;
};

export const ChatOptionsMenu = ({
  isOpen,
  onClose,
  onDisappearingMessages,
  onRemoveContact,
  isMuted,
  onToggleMute,
  disappearingTime,
}: ChatOptionsMenuProps) => {
  if (!isOpen) return null;

  const menuItems = [
    {
      icon: Timer,
      label: 'Disappearing messages',
      sublabel: formatDisappearingTime(disappearingTime),
      onClick: onDisappearingMessages,
    },
    {
      icon: isMuted ? Bell : BellOff,
      label: isMuted ? 'Unmute notifications' : 'Mute notifications',
      onClick: onToggleMute,
    },
    {
      icon: UserMinus,
      label: 'Remove contact',
      onClick: onRemoveContact,
      danger: true,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: -10 }}
        onClick={(e) => e.stopPropagation()}
        className="absolute top-16 right-4 w-64 bg-card rounded-2xl shadow-neumorphic overflow-hidden border border-border/50"
      >
        {menuItems.map((item, index) => (
          <button
            key={item.label}
            onClick={() => {
              item.onClick();
              if (item.label !== 'Disappearing messages') {
                onClose();
              }
            }}
            className={`w-full flex items-center gap-3 p-4 transition-colors ${
              item.danger 
                ? 'hover:bg-destructive/10 text-destructive' 
                : 'hover:bg-muted/50'
            } ${index !== menuItems.length - 1 ? 'border-b border-border/50' : ''}`}
          >
            <item.icon className="w-5 h-5" />
            <div className="flex-1 text-left">
              <span className="text-sm font-medium">{item.label}</span>
              {item.sublabel && (
                <span className="ml-2 text-xs text-muted-foreground">{item.sublabel}</span>
              )}
            </div>
          </button>
        ))}
      </motion.div>
    </motion.div>
  );
};
