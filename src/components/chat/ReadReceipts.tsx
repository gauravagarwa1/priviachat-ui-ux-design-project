import { motion } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ReadReceiptsProps {
  seenByIds: string[];
  maxDisplay?: number;
  className?: string;
}

export const ReadReceipts = ({ seenByIds, maxDisplay = 5, className }: ReadReceiptsProps) => {
  const { contacts } = useAppStore();
  
  if (seenByIds.length === 0) return null;

  const seenByUsers = contacts.filter(c => seenByIds.includes(c.id));
  const displayUsers = seenByUsers.slice(0, maxDisplay);
  const remainingCount = seenByUsers.length - maxDisplay;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn("flex items-center gap-1 mt-1", className)}
          >
            <Eye className="w-3 h-3 text-muted-foreground/70" />
            <div className="flex -space-x-1.5">
              {displayUsers.map((user, index) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="w-4 h-4 rounded-full border border-background overflow-hidden"
                >
                  <img 
                    src={user.avatar} 
                    alt={user.name} 
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              ))}
              {remainingCount > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-4 h-4 rounded-full bg-muted border border-background flex items-center justify-center"
                >
                  <span className="text-[8px] text-muted-foreground font-medium">
                    +{remainingCount}
                  </span>
                </motion.div>
              )}
            </div>
          </motion.div>
        </TooltipTrigger>
        <TooltipContent side="top" className="bg-popover text-popover-foreground">
          <p className="text-xs font-medium mb-1">Seen by</p>
          <div className="space-y-0.5">
            {seenByUsers.map(user => (
              <p key={user.id} className="text-xs text-muted-foreground">{user.name}</p>
            ))}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
