import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Calendar, ChevronDown, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppStore, Message, Contact, GroupChat } from '@/store/useAppStore';
import { format, isAfter, isBefore, startOfDay, endOfDay, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';

interface MessageSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectMessage?: (chatId: string, messageId: string) => void;
}

interface SearchResult {
  chatId: string;
  chatName: string;
  chatAvatar?: string;
  isGroup: boolean;
  message: Message;
}

export const MessageSearchModal = ({ isOpen, onClose, onSelectMessage }: MessageSearchModalProps) => {
  const { contacts, groups, messages } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState<Date | undefined>();
  const [dateTo, setDateTo] = useState<Date | undefined>();
  const [showDateFilters, setShowDateFilters] = useState(false);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim() && !dateFrom && !dateTo) return [];

    const results: SearchResult[] = [];

    // Search in contacts
    contacts.forEach((contact) => {
      const chatMessages = messages[contact.id] || [];
      chatMessages.forEach((message) => {
        const matchesQuery = !searchQuery.trim() || 
          message.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (message.transcript && message.transcript.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const messageDate = new Date(message.timestamp);
        const matchesDateFrom = !dateFrom || isAfter(messageDate, startOfDay(dateFrom));
        const matchesDateTo = !dateTo || isBefore(messageDate, endOfDay(dateTo));

        if (matchesQuery && matchesDateFrom && matchesDateTo) {
          results.push({
            chatId: contact.id,
            chatName: contact.name,
            chatAvatar: contact.avatar,
            isGroup: false,
            message,
          });
        }
      });
    });

    // Search in groups
    groups.forEach((group) => {
      const chatMessages = messages[group.id] || [];
      chatMessages.forEach((message) => {
        const matchesQuery = !searchQuery.trim() || 
          message.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (message.transcript && message.transcript.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const messageDate = new Date(message.timestamp);
        const matchesDateFrom = !dateFrom || isAfter(messageDate, startOfDay(dateFrom));
        const matchesDateTo = !dateTo || isBefore(messageDate, endOfDay(dateTo));

        if (matchesQuery && matchesDateFrom && matchesDateTo) {
          results.push({
            chatId: group.id,
            chatName: group.name,
            chatAvatar: group.avatar,
            isGroup: true,
            message,
          });
        }
      });
    });

    // Sort by timestamp descending
    return results.sort((a, b) => 
      new Date(b.message.timestamp).getTime() - new Date(a.message.timestamp).getTime()
    );
  }, [searchQuery, dateFrom, dateTo, contacts, groups, messages]);

  const clearFilters = () => {
    setSearchQuery('');
    setDateFrom(undefined);
    setDateTo(undefined);
  };

  const handleSelectResult = (result: SearchResult) => {
    onSelectMessage?.(result.chatId, result.message.id);
    onClose();
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <span key={i} className="bg-primary/30 text-primary font-medium">{part}</span>
      ) : (
        part
      )
    );
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '-100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className="absolute top-0 left-0 right-0 bg-card rounded-b-3xl max-h-[85vh] overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h3 className="text-lg font-semibold">Search Messages</h3>
            <Button variant="ghost" size="icon-sm" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Search input */}
          <div className="p-4 space-y-3 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search messages..."
                className="pl-9 rounded-xl bg-muted/50 border-none"
                autoFocus
              />
            </div>

            {/* Date filter toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowDateFilters(!showDateFilters)}
              className="w-full justify-between"
            >
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                {dateFrom || dateTo ? (
                  <span className="text-primary">
                    {dateFrom ? format(dateFrom, 'MMM d') : 'Any'} - {dateTo ? format(dateTo, 'MMM d') : 'Any'}
                  </span>
                ) : (
                  'Filter by date'
                )}
              </span>
              <ChevronDown className={cn('w-4 h-4 transition-transform', showDateFilters && 'rotate-180')} />
            </Button>

            {/* Date filters */}
            <AnimatePresence>
              {showDateFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="flex gap-2 overflow-hidden"
                >
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="flex-1">
                        {dateFrom ? format(dateFrom, 'MMM d, yyyy') : 'From date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={dateFrom}
                        onSelect={setDateFrom}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>

                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className="flex-1">
                        {dateTo ? format(dateTo, 'MMM d, yyyy') : 'To date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                      <CalendarComponent
                        mode="single"
                        selected={dateTo}
                        onSelect={setDateTo}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>

                  {(dateFrom || dateTo) && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      Clear
                    </Button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Results */}
          <div className="flex-1 overflow-y-auto">
            {searchResults.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center px-4">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                  <MessageSquare className="w-8 h-8 text-muted-foreground" />
                </div>
                <h4 className="font-medium mb-1">
                  {searchQuery || dateFrom || dateTo ? 'No messages found' : 'Start searching'}
                </h4>
                <p className="text-sm text-muted-foreground">
                  {searchQuery || dateFrom || dateTo
                    ? 'Try different keywords or adjust date filters'
                    : 'Enter text to search across all your chats'}
                </p>
              </div>
            ) : (
              <div className="p-4 space-y-2">
                <p className="text-xs text-muted-foreground mb-3">
                  {searchResults.length} {searchResults.length === 1 ? 'result' : 'results'} found
                </p>
                {searchResults.map((result, index) => (
                  <motion.div
                    key={`${result.chatId}-${result.message.id}-${index}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    onClick={() => handleSelectResult(result)}
                    className="p-3 rounded-xl bg-muted/30 hover:bg-muted/50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      {result.chatAvatar ? (
                        <img
                          src={result.chatAvatar}
                          alt={result.chatName}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center">
                          <span className="text-xs font-medium text-primary">
                            {result.chatName.charAt(0)}
                          </span>
                        </div>
                      )}
                      <span className="text-sm font-medium">{result.chatName}</span>
                      {result.isGroup && (
                        <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">
                          Group
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground ml-auto">
                        {format(new Date(result.message.timestamp), 'MMM d, HH:mm')}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/80 line-clamp-2">
                      {result.message.sender === 'me' && (
                        <span className="text-muted-foreground">You: </span>
                      )}
                      {highlightMatch(
                        result.message.transcript || result.message.content,
                        searchQuery
                      )}
                    </p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};