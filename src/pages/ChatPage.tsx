import { useState, useRef, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Phone, Video, MoreVertical, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatBubble } from '@/components/chat/ChatBubble';
import { MessageInput } from '@/components/chat/MessageInput';
import { DrawingCanvas } from '@/components/drawing/DrawingCanvas';
import { CallScreen } from '@/components/call/CallScreen';
import { ChatOptionsMenu } from '@/components/chat/ChatOptionsMenu';
import { DisappearingMessagesModal } from '@/components/chat/DisappearingMessagesModal';
import { EncryptionBadge } from '@/components/chat/EncryptionBadge';
import { TypingIndicator } from '@/components/chat/TypingIndicator';
import { ForwardMessageModal } from '@/components/chat/ForwardMessageModal';
import { MessageSearchModal } from '@/components/chat/MessageSearchModal';
import { PinnedMessages } from '@/components/chat/PinnedMessages';
import { ScheduledMessagesList } from '@/components/chat/ScheduledMessagesList';
import { VideoMeetingScreen } from '@/components/video/VideoMeetingScreen';
import { useAppStore, Message, FileData } from '@/store/useAppStore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const ChatPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contacts, messages, addMessage, addReaction, removeContact, updateContact, togglePinMessage, scheduledMessages, addScheduledMessage, removeScheduledMessage, editMessage, deleteMessageForMe, deleteMessageForEveryone } = useAppStore();
  const [isDrawingOpen, setIsDrawingOpen] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isVideoCall, setIsVideoCall] = useState(false);
  const [isVideoMeeting, setIsVideoMeeting] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDisappearingModalOpen, setIsDisappearingModalOpen] = useState(false);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [forwardMessage, setForwardMessage] = useState<Message | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const { toast } = useToast();

  const contact = contacts.find((c) => c.id === id);
  const chatMessages = messages[id || ''] || [];

  // Get pinned messages
  const pinnedMessages = useMemo(() => {
    return chatMessages.filter(m => m.isPinned);
  }, [chatMessages]);

  // Get scheduled messages for this chat
  const chatScheduledMessages = useMemo(() => {
    return scheduledMessages.filter(m => m.chatId === id);
  }, [scheduledMessages, id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  if (!contact) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Contact not found</p>
      </div>
    );
  }

  const handleSendMessage = (content: string) => {
    // If editing a message, update it instead of creating new
    if (editingMessage) {
      editMessage(id!, editingMessage.id, content);
      setEditingMessage(null);
      toast({
        title: "Message Edited",
        description: "Your message has been updated.",
      });
      return;
    }

    const disappearsAt = contact.disappearingMessages 
      ? new Date(Date.now() + contact.disappearingMessages * 1000) 
      : undefined;
    
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      type: 'text',
      sender: 'me',
      timestamp: new Date(),
      status: 'sent',
      disappearsAt,
      replyTo: replyTo || undefined,
    };
    addMessage(id!, newMessage);
    setReplyTo(null);
  };

  const handleEdit = (message: Message) => {
    setEditingMessage(message);
    // Focus will happen automatically through MessageInput
  };

  const handleReply = (message: Message) => {
    setReplyTo(message);
  };

  const handleForward = (message: Message) => {
    setForwardMessage(message);
  };

  const handlePin = (message: Message) => {
    togglePinMessage(id!, message.id);
    toast({
      title: message.isPinned ? "Message Unpinned" : "Message Pinned",
      description: message.isPinned 
        ? "The message has been unpinned." 
        : "The message has been pinned to the top.",
    });
  };

  const handleJumpToMessage = (messageId: string) => {
    const element = messageRefs.current[messageId];
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.add('ring-2', 'ring-primary');
      setTimeout(() => {
        element.classList.remove('ring-2', 'ring-primary');
      }, 2000);
    }
  };

  const handleSendDrawing = (imageData: string) => {
    const disappearsAt = contact.disappearingMessages 
      ? new Date(Date.now() + contact.disappearingMessages * 1000) 
      : undefined;

    const newMessage: Message = {
      id: Date.now().toString(),
      content: 'Sent a drawing',
      type: 'drawing',
      sender: 'me',
      timestamp: new Date(),
      status: 'sent',
      imageUrl: imageData,
      disappearsAt,
    };
    addMessage(id!, newMessage);
  };

  const handleImageSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const disappearsAt = contact.disappearingMessages 
        ? new Date(Date.now() + contact.disappearingMessages * 1000) 
        : undefined;

      const newMessage: Message = {
        id: Date.now().toString(),
        content: 'Sent an image',
        type: 'image',
        sender: 'me',
        timestamp: new Date(),
        status: 'sent',
        imageUrl: e.target?.result as string,
        disappearsAt,
      };
      addMessage(id!, newMessage);
    };
    reader.readAsDataURL(file);
  };

  const handleVoiceSend = (audioBlob: Blob, transcript?: string, translation?: string) => {
    const audioUrl = URL.createObjectURL(audioBlob);
    const disappearsAt = contact.disappearingMessages 
      ? new Date(Date.now() + contact.disappearingMessages * 1000) 
      : undefined;

    const newMessage: Message = {
      id: Date.now().toString(),
      content: transcript || 'Voice message',
      type: 'voice',
      sender: 'me',
      timestamp: new Date(),
      status: 'sent',
      audioUrl,
      transcript,
      translation,
      disappearsAt,
    };
    addMessage(id!, newMessage);
  };

  const handleFileSend = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const disappearsAt = contact.disappearingMessages 
        ? new Date(Date.now() + contact.disappearingMessages * 1000) 
        : undefined;

      const fileData: FileData = {
        name: file.name,
        size: file.size,
        type: file.type,
        url: e.target?.result as string,
      };

      const newMessage: Message = {
        id: Date.now().toString(),
        content: `Sent a file: ${file.name}`,
        type: 'file',
        sender: 'me',
        timestamp: new Date(),
        status: 'sent',
        fileData,
        disappearsAt,
      };
      addMessage(id!, newMessage);
    };
    reader.readAsDataURL(file);
  };

  const handleScheduleMessage = (scheduledTime: Date, message: string) => {
    addScheduledMessage({
      id: Date.now().toString(),
      content: message,
      scheduledFor: scheduledTime,
      chatId: id!,
      chatName: contact.name,
    });
    toast({
      title: "Message Scheduled",
      description: `Your message will be sent at ${scheduledTime.toLocaleString()}.`,
    });
  };

  const handleCall = (video: boolean) => {
    setIsVideoCall(video);
    if (video) {
      // For video calls, open the full meeting screen
      setIsVideoMeeting(true);
    } else {
      setIsCallActive(true);
    }
  };

  const handleRemoveContact = () => {
    removeContact(id!);
    toast({
      title: "Contact Removed",
      description: `${contact.name} has been removed from your contacts.`,
    });
    navigate('/chats');
  };

  const handleToggleMute = () => {
    updateContact(id!, { isMuted: !contact.isMuted });
    toast({
      title: contact.isMuted ? "Notifications Enabled" : "Notifications Muted",
      description: contact.isMuted 
        ? `You will receive notifications from ${contact.name}.`
        : `Notifications from ${contact.name} are now muted.`,
    });
  };

  const handleDisappearingChange = (seconds: number | null) => {
    updateContact(id!, { disappearingMessages: seconds });
    toast({
      title: "Disappearing Messages",
      description: seconds 
        ? `Messages will disappear after ${formatTime(seconds)}.`
        : "Disappearing messages turned off.",
    });
  };

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds} seconds`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours`;
    return `${Math.floor(seconds / 86400)} days`;
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-40 glass border-b border-border/50"
      >
        <div className="flex items-center gap-3 px-2 py-3">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => navigate('/chats')}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>

          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="relative">
              <div className="w-10 h-10 rounded-full overflow-hidden shadow-soft">
                <img
                  src={contact.avatar}
                  alt={contact.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div
                className={cn(
                  'absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-background',
                  contact.status === 'online' && 'bg-status-online',
                  contact.status === 'typing' && 'bg-status-typing animate-pulse',
                  contact.status === 'offline' && 'bg-muted-foreground/50'
                )}
              />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-semibold truncate">{contact.name}</h2>
              <p className={cn(
                'text-xs',
                contact.status === 'typing' ? 'text-primary' : 'text-muted-foreground'
              )}>
                {contact.status === 'typing' ? 'typing...' : contact.status}
              </p>
            </div>
          </div>

          <div className="flex gap-1">
            <Button variant="ghost" size="icon-sm" onClick={() => setIsSearchOpen(true)}>
              <Search className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => handleCall(false)}>
              <Phone className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => handleCall(true)}>
              <Video className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon-sm" onClick={() => setIsMenuOpen(true)}>
              <MoreVertical className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </motion.header>

      {/* Pinned Messages */}
      <PinnedMessages
        messages={pinnedMessages}
        onUnpin={(messageId) => togglePinMessage(id!, messageId)}
        onJumpTo={handleJumpToMessage}
      />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        <AnimatePresence>
          {chatMessages.map((message) => (
            <div
              key={message.id}
              ref={(el) => { messageRefs.current[message.id] = el; }}
              className="transition-all duration-300"
            >
              <ChatBubble 
                message={message} 
                onReaction={(messageId, emoji) => addReaction(id!, messageId, emoji)}
                onReply={handleReply}
                onForward={handleForward}
                onPin={handlePin}
                onEdit={handleEdit}
                onDeleteForMe={(messageId) => deleteMessageForMe(id!, messageId)}
                onDeleteForEveryone={(messageId) => deleteMessageForEveryone(id!, messageId)}
                senderName={contact.name}
              />
            </div>
          ))}
        </AnimatePresence>
        
        {/* Typing indicator */}
        <AnimatePresence>
          <TypingIndicator contactId={id} />
        </AnimatePresence>
        
        <div ref={messagesEndRef} />
      </div>

      {/* Scheduled Messages */}
      <ScheduledMessagesList
        messages={chatScheduledMessages}
        onCancel={(msgId) => {
          removeScheduledMessage(msgId);
          toast({
            title: "Scheduled Message Cancelled",
            description: "The scheduled message has been removed.",
          });
        }}
      />

      {/* Input */}
      <MessageInput
        onSend={handleSendMessage}
        onOpenDrawing={() => setIsDrawingOpen(true)}
        onImageSelect={handleImageSelect}
        onVoiceSend={handleVoiceSend}
        onFileSend={handleFileSend}
        onScheduleMessage={handleScheduleMessage}
        replyTo={replyTo}
        onCancelReply={() => setReplyTo(null)}
        replySenderName={contact.name}
        editingMessage={editingMessage}
        onCancelEdit={() => setEditingMessage(null)}
      />

      {/* Drawing Canvas */}
      <DrawingCanvas
        isOpen={isDrawingOpen}
        onClose={() => setIsDrawingOpen(false)}
        onSend={handleSendDrawing}
      />

      {/* Voice Call Screen */}
      <AnimatePresence>
        {isCallActive && (
          <CallScreen
            isOpen={isCallActive}
            isVideo={isVideoCall}
            contact={{ name: contact.name, avatar: contact.avatar }}
            onEnd={() => setIsCallActive(false)}
          />
        )}
      </AnimatePresence>

      {/* Video Meeting Screen */}
      <AnimatePresence>
        {isVideoMeeting && (
          <VideoMeetingScreen
            isOpen={isVideoMeeting}
            meetingId={`${id}-${Date.now()}`}
            onEnd={() => setIsVideoMeeting(false)}
          />
        )}
      </AnimatePresence>

      {/* Options Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <ChatOptionsMenu
            isOpen={isMenuOpen}
            onClose={() => setIsMenuOpen(false)}
            onDisappearingMessages={() => {
              setIsMenuOpen(false);
              setIsDisappearingModalOpen(true);
            }}
            onRemoveContact={handleRemoveContact}
            isMuted={contact.isMuted || false}
            onToggleMute={handleToggleMute}
            disappearingTime={contact.disappearingMessages || null}
          />
        )}
      </AnimatePresence>

      {/* Disappearing Messages Modal */}
      <AnimatePresence>
        {isDisappearingModalOpen && (
          <DisappearingMessagesModal
            isOpen={isDisappearingModalOpen}
            onClose={() => setIsDisappearingModalOpen(false)}
            currentSetting={contact.disappearingMessages || null}
            onSelect={handleDisappearingChange}
          />
        )}
      </AnimatePresence>

      {/* Forward Modal */}
      <AnimatePresence>
        {forwardMessage && (
          <ForwardMessageModal
            isOpen={!!forwardMessage}
            onClose={() => setForwardMessage(null)}
            message={forwardMessage}
          />
        )}
      </AnimatePresence>

      {/* Search Modal */}
      <MessageSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectMessage={(chatId, messageId) => {
          if (chatId !== id) {
            navigate(`/chat/${chatId}`);
          } else {
            handleJumpToMessage(messageId);
          }
          setIsSearchOpen(false);
        }}
      />
    </div>
  );
};

export default ChatPage;
