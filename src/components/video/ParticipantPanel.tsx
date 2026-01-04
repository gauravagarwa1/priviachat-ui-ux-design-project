import { motion } from 'framer-motion';
import { X, MicOff, UserMinus, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Participant } from './VideoMeetingScreen';

interface ParticipantPanelProps {
  participants: Participant[];
  onMute: (id: string) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}

export const ParticipantPanel = ({ participants, onMute, onRemove, onClose }: ParticipantPanelProps) => {
  const isHost = participants.find(p => p.id === 'me')?.isHost || false;

  return (
    <motion.div
      initial={{ x: 300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 300, opacity: 0 }}
      className="w-80 border-l border-border/50 bg-card flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
        <h3 className="font-semibold">Participants ({participants.length})</h3>
        <Button variant="ghost" size="icon-sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      {/* Participant list */}
      <div className="flex-1 overflow-y-auto p-2">
        {participants.map((participant) => (
          <div
            key={participant.id}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors group"
          >
            <div className="relative">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-muted">
                {participant.avatar ? (
                  <img 
                    src={participant.avatar} 
                    alt={participant.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lg font-bold text-muted-foreground">
                    {participant.name[0]}
                  </div>
                )}
              </div>
              {participant.isSpeaking && (
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-status-online rounded-full border-2 border-card" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium truncate">
                  {participant.id === 'me' ? 'You' : participant.name}
                </span>
                {participant.isHost && (
                  <Crown className="w-3 h-3 text-amber-500" />
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {participant.isMuted && <span>Muted</span>}
                {participant.isVideoOff && <span>Camera off</span>}
              </div>
            </div>

            {/* Host controls */}
            {isHost && participant.id !== 'me' && (
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {!participant.isMuted && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onMute(participant.id)}
                    className="hover:bg-destructive/10 hover:text-destructive"
                  >
                    <MicOff className="w-4 h-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onRemove(participant.id)}
                  className="hover:bg-destructive/10 hover:text-destructive"
                >
                  <UserMinus className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Actions */}
      {isHost && (
        <div className="p-3 border-t border-border/50">
          <Button variant="outline" className="w-full" size="sm">
            Mute All
          </Button>
        </div>
      )}
    </motion.div>
  );
};
