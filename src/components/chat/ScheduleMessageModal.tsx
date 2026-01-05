import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock, Calendar as CalendarIcon, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format, addHours, addMinutes, setHours, setMinutes, isBefore, startOfDay } from 'date-fns';
import { cn } from '@/lib/utils';

interface ScheduleMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSchedule: (scheduledTime: Date, message: string) => void;
  initialMessage?: string;
}

const quickOptions = [
  { label: 'In 1 hour', getTime: () => addHours(new Date(), 1) },
  { label: 'In 2 hours', getTime: () => addHours(new Date(), 2) },
  { label: 'Tomorrow 9 AM', getTime: () => setHours(setMinutes(addHours(startOfDay(new Date()), 24), 0), 9) },
  { label: 'Tomorrow 6 PM', getTime: () => setHours(setMinutes(addHours(startOfDay(new Date()), 24), 0), 18) },
];

export const ScheduleMessageModal = ({ isOpen, onClose, onSchedule, initialMessage = '' }: ScheduleMessageModalProps) => {
  const [message, setMessage] = useState(initialMessage);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedHour, setSelectedHour] = useState<number>(12);
  const [selectedMinute, setSelectedMinute] = useState<number>(0);

  const handleQuickOption = (getTime: () => Date) => {
    const time = getTime();
    setSelectedDate(time);
    setSelectedHour(time.getHours());
    setSelectedMinute(time.getMinutes());
  };

  const handleSchedule = () => {
    if (!selectedDate || !message.trim()) return;
    
    const scheduledTime = setMinutes(setHours(selectedDate, selectedHour), selectedMinute);
    
    if (isBefore(scheduledTime, new Date())) {
      return; // Don't schedule in the past
    }
    
    onSchedule(scheduledTime, message.trim());
    onClose();
    setMessage('');
    setSelectedDate(undefined);
  };

  const isValidSchedule = selectedDate && message.trim() && !isBefore(
    setMinutes(setHours(selectedDate, selectedHour), selectedMinute),
    new Date()
  );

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
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-0 left-0 right-0 bg-card rounded-t-3xl shadow-2xl max-h-[85vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Schedule Message
              </h2>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Message Input */}
            <div className="mb-6">
              <label className="text-sm font-medium mb-2 block">Message</label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your scheduled message..."
                className="w-full px-4 py-3 rounded-xl bg-muted/50 border-2 border-transparent focus:border-primary/30 focus:outline-none resize-none"
                rows={3}
              />
            </div>

            {/* Quick Options */}
            <div className="mb-6">
              <label className="text-sm font-medium mb-2 block">Quick Schedule</label>
              <div className="flex flex-wrap gap-2">
                {quickOptions.map((option) => (
                  <Button
                    key={option.label}
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickOption(option.getTime)}
                    className="rounded-full"
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Custom Date/Time */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <label className="text-sm font-medium mb-2 block">Date</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !selectedDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) => isBefore(date, startOfDay(new Date()))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Time</label>
                <div className="flex gap-2">
                  <select
                    value={selectedHour}
                    onChange={(e) => setSelectedHour(Number(e.target.value))}
                    className="flex-1 px-3 py-2 rounded-lg bg-muted/50 border border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {Array.from({ length: 24 }, (_, i) => (
                      <option key={i} value={i}>
                        {i.toString().padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                  <span className="flex items-center text-muted-foreground">:</span>
                  <select
                    value={selectedMinute}
                    onChange={(e) => setSelectedMinute(Number(e.target.value))}
                    className="flex-1 px-3 py-2 rounded-lg bg-muted/50 border border-border focus:outline-none focus:ring-2 focus:ring-primary/30"
                  >
                    {Array.from({ length: 12 }, (_, i) => i * 5).map((minute) => (
                      <option key={minute} value={minute}>
                        {minute.toString().padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Selected Time Preview */}
            {selectedDate && (
              <div className="mb-6 p-4 rounded-xl bg-primary/10 border border-primary/20">
                <p className="text-sm text-muted-foreground">Scheduled for:</p>
                <p className="text-lg font-semibold text-primary">
                  {format(
                    setMinutes(setHours(selectedDate, selectedHour), selectedMinute),
                    "EEEE, MMMM d, yyyy 'at' h:mm a"
                  )}
                </p>
              </div>
            )}

            {/* Schedule Button */}
            <Button
              onClick={handleSchedule}
              disabled={!isValidSchedule}
              className="w-full gradient-primary"
            >
              <Send className="w-4 h-4 mr-2" />
              Schedule Message
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
