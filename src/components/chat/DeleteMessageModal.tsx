import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Users, User, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useHapticFeedback } from '@/hooks/useHapticFeedback';

interface DeleteMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeleteForMe: () => void;
  onDeleteForEveryone: () => void;
  isSentByMe: boolean;
}

export const DeleteMessageModal = ({
  isOpen,
  onClose,
  onDeleteForMe,
  onDeleteForEveryone,
  isSentByMe,
}: DeleteMessageModalProps) => {
  const haptic = useHapticFeedback();

  const handleDeleteForMe = () => {
    haptic.notificationWarning();
    onDeleteForMe();
    onClose();
  };

  const handleDeleteForEveryone = () => {
    haptic.notificationWarning();
    onDeleteForEveryone();
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-card rounded-2xl shadow-2xl border border-border overflow-hidden"
          >
            {/* Header */}
            <div className="p-6 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 400 }}
                className="w-16 h-16 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center"
              >
                <Trash2 className="w-8 h-8 text-destructive" />
              </motion.div>
              <h2 className="text-lg font-semibold mb-2">Delete Message?</h2>
              <p className="text-sm text-muted-foreground">
                {isSentByMe 
                  ? "You can delete this message for everyone or just for yourself."
                  : "This message will be removed from your chat."}
              </p>
            </div>

            {/* Options */}
            <div className="px-4 pb-4 space-y-2">
              {isSentByMe && (
                <motion.button
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.15 }}
                  onClick={handleDeleteForEveryone}
                  className="w-full flex items-center gap-3 p-4 rounded-xl bg-destructive/10 hover:bg-destructive/20 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center group-hover:bg-destructive/30 transition-colors">
                    <Users className="w-5 h-5 text-destructive" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-destructive">Delete for Everyone</p>
                    <p className="text-xs text-muted-foreground">
                      This message will be deleted for all participants
                    </p>
                  </div>
                </motion.button>
              )}

              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                onClick={handleDeleteForMe}
                className="w-full flex items-center gap-3 p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors group"
              >
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center group-hover:bg-muted-foreground/20 transition-colors">
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium">Delete for Me</p>
                  <p className="text-xs text-muted-foreground">
                    This message will only be deleted from your view
                  </p>
                </div>
              </motion.button>

              {isSentByMe && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  className="flex items-start gap-2 px-3 py-2 text-xs text-muted-foreground"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    If you delete for everyone, others will see "This message was deleted"
                  </span>
                </motion.div>
              )}
            </div>

            {/* Cancel button */}
            <div className="px-4 pb-4">
              <Button
                variant="ghost"
                onClick={onClose}
                className="w-full"
              >
                Cancel
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
