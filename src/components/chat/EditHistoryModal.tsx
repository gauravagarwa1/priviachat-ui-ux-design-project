import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, History } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';

export interface EditHistoryEntry {
  content: string;
  editedAt: Date;
}

interface EditHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentContent: string;
  editHistory: EditHistoryEntry[];
}

export const EditHistoryModal = ({
  isOpen,
  onClose,
  currentContent,
  editHistory,
}: EditHistoryModalProps) => {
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
            className="w-full max-w-md bg-card rounded-2xl shadow-2xl border border-border overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">Edit History</h2>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="rounded-full"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <ScrollArea className="max-h-[60vh]">
              <div className="p-4 space-y-4">
                {/* Current version */}
                <div className="relative">
                  <div className="absolute left-3 top-8 bottom-0 w-0.5 bg-border" />
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="relative pl-8"
                  >
                    <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                      <Clock className="w-3 h-3 text-primary-foreground" />
                    </div>
                    <div className="bg-primary/10 rounded-xl p-3 border border-primary/20">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-medium text-primary">
                          Current Version
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Now
                        </span>
                      </div>
                      <p className="text-sm">{currentContent}</p>
                    </div>
                  </motion.div>
                </div>

                {/* Edit history entries */}
                {editHistory.map((entry, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: (index + 1) * 0.1 }}
                    className="relative pl-8"
                  >
                    <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                      <span className="text-xs font-medium text-muted-foreground">
                        {editHistory.length - index}
                      </span>
                    </div>
                    {index < editHistory.length - 1 && (
                      <div className="absolute left-3 top-8 bottom-0 w-0.5 bg-border" />
                    )}
                    <div className="bg-muted/50 rounded-xl p-3 border border-border">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs text-muted-foreground">
                          Edited {format(entry.editedAt, 'MMM d, yyyy')}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          at {format(entry.editedAt, 'HH:mm')}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground line-through decoration-muted-foreground/50">
                        {entry.content}
                      </p>
                    </div>
                  </motion.div>
                ))}

                {editHistory.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No previous edits</p>
                  </div>
                )}
              </div>
            </ScrollArea>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
