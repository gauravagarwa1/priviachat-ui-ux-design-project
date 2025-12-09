import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Phone, Video, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatBubble } from '@/components/chat/ChatBubble';
import { MessageInput } from '@/components/chat/MessageInput';
import { DrawingCanvas } from '@/components/drawing/DrawingCanvas';
import { useAppStore, Message } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

const ChatPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contacts, messages, addMessage } = useAppStore();
  const [isDrawingOpen, setIsDrawingOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const contact = contacts.find((c) => c.id === id);
  const chatMessages = messages[id || ''] || [];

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
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      type: 'text',
      sender: 'me',
      timestamp: new Date(),
      status: 'sent',
    };
    addMessage(id!, newMessage);
  };

  const handleSendDrawing = (imageData: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content: 'Sent a drawing',
      type: 'drawing',
      sender: 'me',
      timestamp: new Date(),
      status: 'sent',
      imageUrl: imageData,
    };
    addMessage(id!, newMessage);
  };

  const handleImageSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const newMessage: Message = {
        id: Date.now().toString(),
        content: 'Sent an image',
        type: 'image',
        sender: 'me',
        timestamp: new Date(),
        status: 'sent',
        imageUrl: e.target?.result as string,
      };
      addMessage(id!, newMessage);
    };
    reader.readAsDataURL(file);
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
            <Button variant="ghost" size="icon-sm">
              <Phone className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon-sm">
              <Video className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon-sm">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </motion.header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        <AnimatePresence>
          {chatMessages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <MessageInput
        onSend={handleSendMessage}
        onOpenDrawing={() => setIsDrawingOpen(true)}
        onImageSelect={handleImageSelect}
      />

      {/* Drawing Canvas */}
      <DrawingCanvas
        isOpen={isDrawingOpen}
        onClose={() => setIsDrawingOpen(false)}
        onSend={handleSendDrawing}
      />
    </div>
  );
};

export default ChatPage;
