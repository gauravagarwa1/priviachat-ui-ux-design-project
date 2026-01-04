import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: Date;
}

interface MeetingChatProps {
  onClose: () => void;
}

export const MeetingChat = ({ onClose }: MeetingChatProps) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', senderId: '1', senderName: 'Alice Chen', content: 'Hey everyone!', timestamp: new Date(Date.now() - 1000 * 60 * 5) },
    { id: '2', senderId: 'me', senderName: 'You', content: 'Hi Alice!', timestamp: new Date(Date.now() - 1000 * 60 * 4) },
    { id: '3', senderId: '2', senderName: 'Bob Smith', content: 'Can everyone see my screen?', timestamp: new Date(Date.now() - 1000 * 60 * 2) },
  ]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!newMessage.trim()) return;

    const message: ChatMessage = {
      id: Date.now().toString(),
      senderId: 'me',
      senderName: 'You',
      content: newMessage,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <motion.div
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 300, opacity: 0 }}
      className="w-80 border-l border-border/50 bg-card flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
        <h3 className="font-semibold">Meeting Chat</h3>
        <Button variant="ghost" size="icon-sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((message) => {
          const isMe = message.senderId === 'me';
          return (
            <div key={message.id} className={cn('flex flex-col', isMe && 'items-end')}>
              <div className="flex items-center gap-2 mb-1">
                <span className={cn(
                  'text-xs font-medium',
                  isMe ? 'text-primary' : 'text-muted-foreground'
                )}>
                  {message.senderName}
                </span>
                <span className="text-xs text-muted-foreground">
                  {format(message.timestamp, 'HH:mm')}
                </span>
              </div>
              <div className={cn(
                'max-w-[85%] px-3 py-2 rounded-xl text-sm',
                isMe 
                  ? 'bg-primary text-primary-foreground rounded-br-md' 
                  : 'bg-muted rounded-bl-md'
              )}>
                {message.content}
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-border/50">
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1"
          />
          <Button size="icon" onClick={handleSend} disabled={!newMessage.trim()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
};
