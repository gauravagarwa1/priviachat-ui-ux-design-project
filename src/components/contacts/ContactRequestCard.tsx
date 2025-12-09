import { motion } from 'framer-motion';
import { Check, X, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ContactRequest, useAppStore } from '@/store/useAppStore';
import { format } from 'date-fns';
import { toast } from 'sonner';

interface ContactRequestCardProps {
  request: ContactRequest;
}

export const ContactRequestCard = ({ request }: ContactRequestCardProps) => {
  const { updateContactRequest, addContact } = useAppStore();

  const handleAccept = () => {
    updateContactRequest(request.id, 'accepted');
    addContact({
      id: request.id,
      name: request.fromName,
      avatar: request.fromAvatar,
      status: 'offline',
      unreadCount: 0,
    });
    toast.success(`${request.fromName} added to contacts!`);
  };

  const handleDecline = () => {
    updateContactRequest(request.id, 'declined');
    toast.info('Request declined');
  };

  if (request.status !== 'pending') {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
    >
      <Card variant="neumorphic" className="p-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full overflow-hidden shadow-soft">
            <img
              src={request.fromAvatar}
              alt={request.fromName}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold truncate">{request.fromName}</h3>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{format(request.timestamp, 'HH:mm')}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              variant="soft"
              size="icon"
              onClick={handleAccept}
              className="rounded-full"
            >
              <Check className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDecline}
              className="rounded-full text-destructive hover:bg-destructive/10"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};
