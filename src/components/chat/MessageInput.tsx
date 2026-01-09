import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Image, Smile, Mic, Paintbrush, Paperclip, Clock, X, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VoiceRecorder } from './VoiceRecorder';
import { ReplyPreview } from './ReplyPreview';
import { ScheduleMessageModal } from './ScheduleMessageModal';
import { Message, FileData } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

interface MessageInputProps {
  onSend: (message: string) => void;
  onOpenDrawing: () => void;
  onImageSelect: (file: File) => void;
  onVoiceSend: (audioBlob: Blob, transcript?: string, translation?: string) => void;
  onFileSend?: (file: File) => void;
  onScheduleMessage?: (scheduledTime: Date, message: string) => void;
  replyTo?: Message | null;
  onCancelReply?: () => void;
  replySenderName?: string;
  editingMessage?: Message | null;
  onCancelEdit?: () => void;
}

export const MessageInput = ({ 
  onSend, 
  onOpenDrawing, 
  onImageSelect, 
  onVoiceSend,
  onFileSend,
  onScheduleMessage,
  replyTo,
  onCancelReply,
  replySenderName,
  editingMessage,
  onCancelEdit,
}: MessageInputProps) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Handle editing mode - populate textarea with message content
  useEffect(() => {
    if (editingMessage) {
      setMessage(editingMessage.content);
      textareaRef.current?.focus();
    }
  }, [editingMessage]);

  const handleSend = () => {
    if (message.trim()) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleCancelEdit = () => {
    setMessage('');
    onCancelEdit?.();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelect(file);
    }
  };

  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onFileSend) {
      onFileSend(file);
    }
  };

  const handleSchedule = (scheduledTime: Date, scheduledMessage: string) => {
    onScheduleMessage?.(scheduledTime, scheduledMessage);
    setIsScheduleOpen(false);
  };

  const handleVoiceSend = (audioBlob: Blob, transcript?: string, translation?: string) => {
    onVoiceSend(audioBlob, transcript, translation);
    setIsRecording(false);
  };

  return (
    <div className="bg-card border-t border-border/50">
      {/* Editing preview */}
      <AnimatePresence>
        {editingMessage && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-4 pt-3 pb-0 flex items-center gap-2 border-b border-border/30"
          >
            <div className="w-1 h-8 rounded-full bg-primary" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1 text-primary">
                <Pencil className="w-3 h-3" />
                <span className="text-xs font-medium">Editing message</span>
              </div>
              <p className="text-sm text-muted-foreground truncate">
                {editingMessage.content}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleCancelEdit}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reply preview */}
      <AnimatePresence>
        {replyTo && onCancelReply && (
          <ReplyPreview 
            replyTo={replyTo} 
            senderName={replySenderName}
            onCancel={onCancelReply} 
          />
        )}
      </AnimatePresence>

      <motion.div
        className={cn(
          'relative flex items-end gap-2 p-4 transition-all',
          isFocused && 'shadow-soft'
        )}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />
        <input
          type="file"
          ref={documentInputRef}
          onChange={handleDocumentChange}
          accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.zip,.rar"
          className="hidden"
        />

        <AnimatePresence>
        {isRecording && (
          <VoiceRecorder
            onSend={handleVoiceSend}
            onCancel={() => setIsRecording(false)}
          />
        )}
      </AnimatePresence>

      <div className="flex gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => fileInputRef.current?.click()}
          className="text-muted-foreground hover:text-primary"
        >
          <Image className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => documentInputRef.current?.click()}
          className="text-muted-foreground hover:text-primary"
        >
          <Paperclip className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onOpenDrawing}
          className="text-muted-foreground hover:text-primary"
        >
          <Paintbrush className="w-5 h-5" />
        </Button>
        {onScheduleMessage && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setIsScheduleOpen(true)}
            className="text-muted-foreground hover:text-primary"
          >
            <Clock className="w-5 h-5" />
          </Button>
        )}
      </div>

      <div className="flex-1 relative">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyPress}
          placeholder={editingMessage ? "Edit your message..." : "Type a message..."}
          rows={1}
          className={cn(
            'w-full px-4 py-2.5 rounded-2xl bg-muted/50 border-2 border-transparent resize-none transition-all',
            'placeholder:text-muted-foreground/60 focus:outline-none focus:border-primary/30',
            'max-h-32',
            editingMessage && 'border-primary/30 bg-primary/5'
          )}
          style={{ minHeight: '44px' }}
        />
        <Button
          variant="ghost"
          size="icon-sm"
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
        >
          <Smile className="w-5 h-5" />
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {message.trim() ? (
          <motion.div
            key="send"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <Button
              onClick={handleSend}
              size="icon"
              className="rounded-full gradient-primary shadow-glow"
            >
              <Send className="w-5 h-5" />
            </Button>
          </motion.div>
        ) : (
          <motion.div
            key="mic"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
          >
            <Button
              variant="neumorphic"
              size="icon"
              className="rounded-full"
              onClick={() => setIsRecording(true)}
            >
              <Mic className="w-5 h-5 text-primary" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      </motion.div>

      {/* Schedule Message Modal */}
      <ScheduleMessageModal
        isOpen={isScheduleOpen}
        onClose={() => setIsScheduleOpen(false)}
        onSchedule={handleSchedule}
        initialMessage={message}
      />
    </div>
  );
};
