import { motion } from 'framer-motion';
import { Timer, X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DisappearingMessagesModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentSetting: number | null;
  onSelect: (seconds: number | null) => void;
}

const OPTIONS = [
  { label: 'Off', value: null, description: 'Messages won\'t disappear' },
  { label: '30 seconds', value: 30, description: 'For quick exchanges' },
  { label: '5 minutes', value: 300, description: 'Short conversations' },
  { label: '1 hour', value: 3600, description: 'Standard privacy' },
  { label: '24 hours', value: 86400, description: 'Daily cleanup' },
  { label: '7 days', value: 604800, description: 'Weekly cleanup' },
];

export const DisappearingMessagesModal = ({ 
  isOpen, 
  onClose, 
  currentSetting, 
  onSelect 
}: DisappearingMessagesModalProps) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background/80 backdrop-blur-lg flex items-end sm:items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-card rounded-2xl shadow-neumorphic overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Timer className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold">Disappearing Messages</h2>
              <p className="text-xs text-muted-foreground">Auto-delete after set time</p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Options */}
        <div className="p-2 max-h-[60vh] overflow-y-auto">
          {OPTIONS.map((option) => (
            <button
              key={option.label}
              onClick={() => {
                onSelect(option.value);
                onClose();
              }}
              className={cn(
                "w-full flex items-center justify-between p-4 rounded-xl transition-colors",
                currentSetting === option.value 
                  ? "bg-primary/10" 
                  : "hover:bg-muted/50"
              )}
            >
              <div className="text-left">
                <p className={cn(
                  "font-medium",
                  currentSetting === option.value && "text-primary"
                )}>
                  {option.label}
                </p>
                <p className="text-sm text-muted-foreground">{option.description}</p>
              </div>
              {currentSetting === option.value && (
                <Check className="w-5 h-5 text-primary" />
              )}
            </button>
          ))}
        </div>

        {/* Info */}
        <div className="p-4 border-t border-border/50 bg-muted/30">
          <p className="text-xs text-muted-foreground text-center">
            When enabled, new messages will disappear after the selected time.
            This applies to all participants in the chat.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};
