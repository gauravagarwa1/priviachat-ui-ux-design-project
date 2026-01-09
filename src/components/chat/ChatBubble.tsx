import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Message, Reaction } from '@/store/useAppStore';
import { Check, CheckCheck, Play, Pause, Timer, Languages, Smile, Shield, Reply, Forward, Pin, Heart, Copy, Trash2, Pencil, MoreHorizontal, History } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { EmojiPicker } from './EmojiPicker';
import { MessageReactions } from './MessageReactions';
import { ReadReceipts } from './ReadReceipts';
import { QuotedMessage } from './QuotedMessage';
import { VoiceMessagePlayer } from './VoiceMessagePlayer';
import { FileAttachment } from './FileAttachment';
import { EditHistoryModal } from './EditHistoryModal';
import { DeleteMessageModal } from './DeleteMessageModal';
import { useHapticFeedback } from '@/hooks/useHapticFeedback';
import { toast } from 'sonner';

// Quick reaction emojis for long-press picker
const QUICK_REACTIONS = ['❤️', '👍', '😂', '😮', '😢', '🙏'];

interface ChatBubbleProps {
  message: Message;
  onReaction?: (messageId: string, emoji: string) => void;
  onReply?: (message: Message) => void;
  onForward?: (message: Message) => void;
  onPin?: (message: Message) => void;
  onDeleteForMe?: (messageId: string) => void;
  onDeleteForEveryone?: (messageId: string) => void;
  onEdit?: (message: Message) => void;
  senderName?: string;
  isGroup?: boolean;
}

export const ChatBubble = ({ message, onReaction, onReply, onForward, onPin, onDeleteForMe, onDeleteForEveryone, onEdit, senderName, isGroup }: ChatBubbleProps) => {
  const isSent = message.sender === 'me';
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);
  const [showLongPressMenu, setShowLongPressMenu] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [showEditHistory, setShowEditHistory] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastTapRef = useRef<number>(0);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const haptic = useHapticFeedback();

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (bubbleRef.current && !bubbleRef.current.contains(e.target as Node)) {
        setShowLongPressMenu(false);
        setShowContextMenu(false);
      }
    };
    
    if (showLongPressMenu || showContextMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showLongPressMenu, showContextMenu]);

  const handleLongPressStart = useCallback(() => {
    longPressTimerRef.current = setTimeout(() => {
      haptic.impactMedium();
      setShowLongPressMenu(true);
    }, 500);
  }, [haptic]);

  const handleLongPressEnd = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const handleQuickReaction = useCallback((emoji: string) => {
    haptic.impactLight();
    onReaction?.(message.id, emoji);
    setShowLongPressMenu(false);
    setShowHeartAnimation(emoji === '❤️');
    if (emoji === '❤️') {
      setTimeout(() => setShowHeartAnimation(false), 1000);
    }
  }, [message.id, onReaction, haptic]);

  const handleDoubleTap = useCallback(() => {
    if (showLongPressMenu || showContextMenu) return;
    
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;
    
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      haptic.notificationSuccess();
      onReaction?.(message.id, '❤️');
      setShowHeartAnimation(true);
      setTimeout(() => setShowHeartAnimation(false), 1000);
    }
    lastTapRef.current = now;
  }, [message.id, onReaction, showLongPressMenu, showContextMenu, haptic]);

  const handleCopy = useCallback(() => {
    haptic.selectionChanged();
    const textToCopy = message.type === 'voice' && message.transcript 
      ? message.transcript 
      : message.content;
    navigator.clipboard.writeText(textToCopy);
    toast.success('Message copied to clipboard');
    setShowContextMenu(false);
    setShowLongPressMenu(false);
  }, [message, haptic]);

  const handleDelete = useCallback(() => {
    haptic.selectionChanged();
    setShowDeleteModal(true);
    setShowContextMenu(false);
    setShowLongPressMenu(false);
  }, [haptic]);

  const handleDeleteForMe = useCallback(() => {
    onDeleteForMe?.(message.id);
  }, [message.id, onDeleteForMe]);

  const handleDeleteForEveryone = useCallback(() => {
    onDeleteForEveryone?.(message.id);
  }, [message.id, onDeleteForEveryone]);

  const handleEdit = useCallback(() => {
    haptic.selectionChanged();
    onEdit?.(message);
    setShowContextMenu(false);
    setShowLongPressMenu(false);
  }, [message, onEdit, haptic]);

  const handleReply = () => {
    onReply?.(message);
    setShowContextMenu(false);
    setShowLongPressMenu(false);
  };

  const handleForward = () => {
    onForward?.(message);
    setShowContextMenu(false);
    setShowLongPressMenu(false);
  };

  const handlePin = () => {
    onPin?.(message);
    setShowContextMenu(false);
    setShowLongPressMenu(false);
  };

  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleReactionClick = (emoji: string) => {
    onReaction?.(message.id, emoji);
  };

  const handleEmojiSelect = (emoji: string) => {
    onReaction?.(message.id, emoji);
    setShowEmojiPicker(false);
  };

  const handleMoreOptions = () => {
    setShowContextMenu(true);
    setShowLongPressMenu(false);
  };

  // Render deleted message
  if (message.isDeleted) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className={cn('flex group', isSent ? 'justify-end' : 'justify-start')}
      >
        <div className={cn(
          'px-4 py-2.5 rounded-2xl bg-muted/30 border border-dashed border-border',
          isSent ? 'rounded-br-md' : 'rounded-bl-md'
        )}>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Trash2 className="w-4 h-4" />
            <p className="text-sm italic">This message was deleted</p>
          </div>
          <span className="text-[10px] text-muted-foreground block mt-1">
            {format(message.timestamp, 'HH:mm')}
          </span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={cn('flex group', isSent ? 'justify-end' : 'justify-start')}
    >
      <div ref={bubbleRef} className="relative max-w-[75%]">
        {/* Long-press reaction picker */}
        <AnimatePresence>
          {showLongPressMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className={cn(
                "absolute -top-14 z-50 flex items-center gap-1 p-2 rounded-full bg-background/95 backdrop-blur-sm shadow-lg border border-border",
                isSent ? "right-0" : "left-0"
              )}
            >
              {QUICK_REACTIONS.map((emoji, index) => (
                <motion.button
                  key={emoji}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: index * 0.05, type: 'spring', stiffness: 500 }}
                  whileHover={{ scale: 1.3 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleQuickReaction(emoji)}
                  className="w-9 h-9 flex items-center justify-center text-xl hover:bg-muted rounded-full transition-colors"
                >
                  {emoji}
                </motion.button>
              ))}
              <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.3 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleMoreOptions}
                className="w-9 h-9 flex items-center justify-center hover:bg-muted rounded-full transition-colors"
              >
                <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Context menu */}
        <AnimatePresence>
          {showContextMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
              className={cn(
                "absolute -top-2 z-50 min-w-[160px] p-1.5 rounded-xl bg-background/95 backdrop-blur-sm shadow-lg border border-border transform -translate-y-full",
                isSent ? "right-0" : "left-0"
              )}
            >
              <ContextMenuItem icon={Reply} label="Reply" onClick={handleReply} />
              <ContextMenuItem icon={Copy} label="Copy" onClick={handleCopy} />
              <ContextMenuItem icon={Forward} label="Forward" onClick={handleForward} />
              <ContextMenuItem icon={Pin} label={message.isPinned ? "Unpin" : "Pin"} onClick={handlePin} />
              {isSent && (
                <>
                  <ContextMenuItem icon={Pencil} label="Edit" onClick={handleEdit} />
                  <div className="my-1 h-px bg-border" />
                  <ContextMenuItem icon={Trash2} label="Delete" onClick={handleDelete} danger />
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pinned indicator */}
        {message.isPinned && (
          <div className={cn(
            "absolute -top-2 flex items-center gap-1 text-xs text-primary",
            isSent ? "right-2" : "left-2"
          )}>
            <Pin className="w-3 h-3" />
            <span>Pinned</span>
          </div>
        )}

        {/* Action buttons */}
        <motion.div 
          initial={{ opacity: 0, x: isSent ? 10 : -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={cn(
            "absolute top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity",
            isSent ? "-left-28" : "-right-28"
          )}
        >
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleReply}
            className="w-7 h-7 rounded-full bg-muted/80 flex items-center justify-center hover:bg-muted shadow-sm"
          >
            <Reply className="w-4 h-4 text-muted-foreground" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleForward}
            className="w-7 h-7 rounded-full bg-muted/80 flex items-center justify-center hover:bg-muted shadow-sm"
          >
            <Forward className="w-4 h-4 text-muted-foreground" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handlePin}
            className={cn(
              "w-7 h-7 rounded-full flex items-center justify-center hover:bg-muted shadow-sm",
              message.isPinned ? "bg-primary/20" : "bg-muted/80"
            )}
          >
            <Pin className={cn("w-4 h-4", message.isPinned ? "text-primary" : "text-muted-foreground")} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.15, rotate: [0, -10, 10, 0] }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowEmojiPicker(true)}
            className="w-7 h-7 rounded-full bg-muted/80 flex items-center justify-center hover:bg-muted shadow-sm"
          >
            <Smile className="w-4 h-4 text-muted-foreground" />
          </motion.button>
        </motion.div>

        {/* Emoji picker */}
        <EmojiPicker
          isOpen={showEmojiPicker}
          onClose={() => setShowEmojiPicker(false)}
          onSelect={handleEmojiSelect}
          position="top"
        />

        <div
          onClick={handleDoubleTap}
          onMouseDown={handleLongPressStart}
          onMouseUp={handleLongPressEnd}
          onMouseLeave={handleLongPressEnd}
          onTouchStart={handleLongPressStart}
          onTouchEnd={handleLongPressEnd}
          onContextMenu={(e) => {
            e.preventDefault();
            setShowContextMenu(true);
          }}
          className={cn(
            'px-4 py-2.5 rounded-2xl relative cursor-pointer select-none',
            isSent
              ? 'bg-chat-sent text-chat-sent-foreground rounded-br-md shadow-neumorphic-sm'
              : 'bg-chat-received text-chat-received-foreground rounded-bl-md shadow-soft'
          )}
        >
          {/* Double-tap heart animation */}
          <AnimatePresence>
            {showHeartAnimation && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.5, 1], opacity: [0, 1, 1] }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none z-50"
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.2, 1],
                  }}
                  transition={{ 
                    duration: 0.3,
                    repeat: 2,
                    ease: 'easeInOut'
                  }}
                >
                  <Heart className="w-12 h-12 text-red-500 fill-red-500 drop-shadow-lg" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Sender name for group chats */}
          {isGroup && message.sender === 'other' && senderName && (
            <p className="text-xs font-medium text-primary mb-1">{senderName}</p>
          )}

          {/* Quoted/Reply message */}
          {message.replyTo && (
            <QuotedMessage
              message={message.replyTo}
              senderName={message.replyTo.sender === 'me' ? 'You' : senderName}
              isSent={isSent}
            />
          )}
          {message.type === 'image' && message.imageUrl && (
            <img
              src={message.imageUrl}
              alt="Sent image"
              className="rounded-lg mb-2 max-w-full"
            />
          )}
          
          {message.type === 'drawing' && message.imageUrl && (
            <div className="bg-background/50 rounded-lg p-2 mb-2">
              <img
                src={message.imageUrl}
                alt="Drawing"
                className="rounded-lg max-w-full"
              />
            </div>
          )}

          {/* File attachment */}
          {message.type === 'file' && message.fileData && (
            <div className="mb-2">
              <FileAttachment file={message.fileData} isSent={isSent} />
            </div>
          )}

          {message.type === 'voice' && message.audioUrl && (
            <div className="mb-2">
              {message.waveformData ? (
                <VoiceMessagePlayer 
                  audioUrl={message.audioUrl} 
                  waveformData={message.waveformData}
                />
              ) : (
                <div className="flex items-center gap-3">
                  <audio
                    ref={audioRef}
                    src={message.audioUrl}
                    onEnded={() => setIsPlaying(false)}
                    className="hidden"
                  />
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={handlePlayPause}
                    className="rounded-full bg-primary/20"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 text-primary" />
                    ) : (
                      <Play className="w-4 h-4 text-primary" />
                    )}
                  </Button>
                  <div className="flex-1 h-8 bg-muted/50 rounded-lg flex items-center px-2">
                    {[...Array(15)].map((_, i) => (
                      <div
                        key={i}
                        className="w-1 bg-primary/50 rounded-full mx-0.5"
                        style={{ height: `${8 + Math.random() * 12}px` }}
                      />
                    ))}
                  </div>
                  {message.translation && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => setShowTranslation(!showTranslation)}
                      className={cn("rounded-full", showTranslation && "bg-primary/20")}
                    >
                      <Languages className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}

          {message.type === 'voice' && showTranslation && message.translation && (
            <div className="text-sm bg-primary/10 rounded-lg p-2 mb-2">
              <p className="text-xs font-medium text-primary mb-1">Translation:</p>
              <p>{message.translation}</p>
            </div>
          )}

          <p className="text-sm leading-relaxed">
            {message.type === 'voice' && message.transcript 
              ? message.transcript 
              : message.content}
          </p>
          
          <div className={cn('flex items-center gap-1 mt-1', isSent ? 'justify-end' : 'justify-start')}>
            {/* Encryption indicator */}
            <Shield className="w-3 h-3 text-emerald-500/70" />
            {message.disappearsAt && (
              <Timer className="w-3 h-3 text-muted-foreground" />
            )}
            {/* Edited indicator */}
            {message.isEdited && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={(e) => {
                  e.stopPropagation();
                  haptic.selectionChanged();
                  setShowEditHistory(true);
                }}
                className="flex items-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Pencil className="w-2.5 h-2.5" />
                <span className="text-[10px]">edited</span>
              </motion.button>
            )}
            <span className="text-[10px] text-muted-foreground">
              {format(message.timestamp, 'HH:mm')}
            </span>
            {isSent && (
              <span className="text-muted-foreground">
                {message.status === 'read' ? (
                  <CheckCheck className="w-3.5 h-3.5 text-status-read" />
                ) : message.status === 'delivered' ? (
                  <CheckCheck className="w-3.5 h-3.5" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
              </span>
            )}
          </div>

          {/* Read receipts for group messages */}
          {isGroup && isSent && message.seenBy && message.seenBy.length > 0 && (
            <ReadReceipts seenByIds={message.seenBy} className="justify-end" />
          )}
        </div>

        {/* Reactions */}
        {message.reactions && message.reactions.length > 0 && (
          <MessageReactions
            reactions={message.reactions}
            onReactionClick={handleReactionClick}
            isSent={isSent}
          />
        )}

        {/* Edit History Modal */}
        <EditHistoryModal
          isOpen={showEditHistory}
          onClose={() => setShowEditHistory(false)}
          currentContent={message.content}
          editHistory={message.editHistory || []}
        />

        {/* Delete Confirmation Modal */}
        <DeleteMessageModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          onDeleteForMe={handleDeleteForMe}
          onDeleteForEveryone={handleDeleteForEveryone}
          isSentByMe={isSent}
        />
      </div>
    </motion.div>
  );
};

// Context menu item component
interface ContextMenuItemProps {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  danger?: boolean;
}

const ContextMenuItem = ({ icon: Icon, label, onClick, danger }: ContextMenuItemProps) => (
  <motion.button
    whileHover={{ x: 2 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
      danger 
        ? "text-destructive hover:bg-destructive/10" 
        : "text-foreground hover:bg-muted"
    )}
  >
    <Icon className="w-4 h-4" />
    <span>{label}</span>
  </motion.button>
);
