import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, MicOff, Video, VideoOff, PhoneOff, 
  Monitor, MonitorOff, Users, MessageSquare, 
  Maximize2, Minimize2, MoreVertical, PenTool, Circle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ParticipantPanel } from './ParticipantPanel';
import { MeetingChat } from './MeetingChat';
import { MeetingWhiteboard } from './MeetingWhiteboard';
import { ScreenRecorder } from './ScreenRecorder';

export interface Participant {
  id: string;
  name: string;
  avatar: string;
  isMuted: boolean;
  isVideoOff: boolean;
  isSpeaking: boolean;
  isHost: boolean;
}

interface VideoMeetingScreenProps {
  isOpen: boolean;
  meetingId: string;
  onEnd: () => void;
}

export const VideoMeetingScreen = ({ isOpen, meetingId, onEnd }: VideoMeetingScreenProps) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showWhiteboard, setShowWhiteboard] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [pinnedParticipant, setPinnedParticipant] = useState<string | null>(null);

  // Mock participants
  const [participants, setParticipants] = useState<Participant[]>([
    { id: 'me', name: 'You', avatar: '', isMuted: false, isVideoOff: false, isSpeaking: false, isHost: true },
    { id: '1', name: 'Alice Chen', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice', isMuted: false, isVideoOff: false, isSpeaking: true, isHost: false },
    { id: '2', name: 'Bob Smith', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob', isMuted: true, isVideoOff: false, isSpeaking: false, isHost: false },
    { id: '3', name: 'Carol White', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Carol', isMuted: false, isVideoOff: true, isSpeaking: false, isHost: false },
  ]);

  const handleMuteParticipant = (participantId: string) => {
    setParticipants(prev => prev.map(p => 
      p.id === participantId ? { ...p, isMuted: true } : p
    ));
  };

  const handleRemoveParticipant = (participantId: string) => {
    setParticipants(prev => prev.filter(p => p.id !== participantId));
  };

  const handleToggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Filter for display
  const displayParticipants = pinnedParticipant 
    ? [participants.find(p => p.id === pinnedParticipant)!, ...participants.filter(p => p.id !== pinnedParticipant)]
    : participants;

  if (!isOpen) return null;

  // Grid layout based on participant count
  const getGridLayout = () => {
    const count = displayParticipants.length;
    if (pinnedParticipant) return 'grid-cols-1';
    if (count <= 1) return 'grid-cols-1';
    if (count <= 2) return 'grid-cols-2';
    if (count <= 4) return 'grid-cols-2 grid-rows-2';
    if (count <= 6) return 'grid-cols-3 grid-rows-2';
    return 'grid-cols-4 grid-rows-2';
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-background"
    >
      <div className="flex h-full">
        {/* Main content area */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
            <div className="flex items-center gap-3">
              <h2 className="font-semibold">Meeting</h2>
              <span className="text-sm text-muted-foreground">#{meetingId}</span>
              {isRecording && (
                <div className="flex items-center gap-1.5 text-destructive">
                  <Circle className="w-3 h-3 fill-current animate-pulse" />
                  <span className="text-xs font-medium">Recording</span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon-sm" onClick={handleToggleFullscreen}>
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          {/* Video grid or whiteboard */}
          <div className="flex-1 p-4 overflow-hidden">
            {showWhiteboard ? (
              <MeetingWhiteboard onClose={() => setShowWhiteboard(false)} />
            ) : (
              <div className={cn('grid gap-3 h-full', getGridLayout())}>
                {displayParticipants.map((participant, index) => (
                  <motion.div
                    key={participant.id}
                    layout
                    className={cn(
                      'relative rounded-2xl overflow-hidden bg-muted',
                      participant.isSpeaking && 'ring-2 ring-primary',
                      pinnedParticipant === participant.id && 'col-span-full row-span-full'
                    )}
                    onClick={() => setPinnedParticipant(
                      pinnedParticipant === participant.id ? null : participant.id
                    )}
                  >
                    {participant.isVideoOff ? (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center">
                          {participant.avatar ? (
                            <img 
                              src={participant.avatar} 
                              alt={participant.name} 
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <span className="text-2xl font-bold text-primary">
                              {participant.name[0]}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/30">
                        {/* Mock video placeholder */}
                        <div className="w-full h-full bg-muted flex items-center justify-center">
                          <img 
                            src={participant.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${participant.id}`} 
                            alt={participant.name}
                            className="w-1/2 h-1/2 object-contain opacity-50"
                          />
                        </div>
                      </div>
                    )}

                    {/* Participant info overlay */}
                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 bg-black/50 px-2 py-1 rounded-lg">
                        <span className="text-sm text-white font-medium">
                          {participant.id === 'me' ? 'You' : participant.name}
                        </span>
                        {participant.isHost && (
                          <span className="text-xs text-primary-foreground bg-primary px-1.5 py-0.5 rounded">
                            Host
                          </span>
                        )}
                      </div>
                      {participant.isMuted && (
                        <div className="bg-destructive p-1.5 rounded-full">
                          <MicOff className="w-3 h-3 text-white" />
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex items-center justify-center gap-3 px-4 py-4 border-t border-border/50">
            <Button
              variant={isMuted ? 'destructive' : 'neumorphic'}
              size="icon"
              className="w-12 h-12 rounded-full"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </Button>

            <Button
              variant={isVideoOff ? 'destructive' : 'neumorphic'}
              size="icon"
              className="w-12 h-12 rounded-full"
              onClick={() => setIsVideoOff(!isVideoOff)}
            >
              {isVideoOff ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5" />}
            </Button>

            <Button
              variant={isScreenSharing ? 'default' : 'neumorphic'}
              size="icon"
              className="w-12 h-12 rounded-full"
              onClick={() => setIsScreenSharing(!isScreenSharing)}
            >
              {isScreenSharing ? <MonitorOff className="w-5 h-5" /> : <Monitor className="w-5 h-5" />}
            </Button>

            <Button
              variant={showWhiteboard ? 'default' : 'neumorphic'}
              size="icon"
              className="w-12 h-12 rounded-full"
              onClick={() => setShowWhiteboard(!showWhiteboard)}
            >
              <PenTool className="w-5 h-5" />
            </Button>

            <ScreenRecorder 
              isRecording={isRecording}
              onToggle={() => setIsRecording(!isRecording)}
            />

            <Button
              variant={showParticipants ? 'default' : 'neumorphic'}
              size="icon"
              className="w-12 h-12 rounded-full relative"
              onClick={() => {
                setShowParticipants(!showParticipants);
                if (showChat) setShowChat(false);
              }}
            >
              <Users className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                {participants.length}
              </span>
            </Button>

            <Button
              variant={showChat ? 'default' : 'neumorphic'}
              size="icon"
              className="w-12 h-12 rounded-full"
              onClick={() => {
                setShowChat(!showChat);
                if (showParticipants) setShowParticipants(false);
              }}
            >
              <MessageSquare className="w-5 h-5" />
            </Button>

            <Button
              variant="destructive"
              size="icon"
              className="w-14 h-14 rounded-full shadow-lg"
              onClick={onEnd}
            >
              <PhoneOff className="w-6 h-6" />
            </Button>
          </div>
        </div>

        {/* Side panels */}
        <AnimatePresence>
          {showParticipants && (
            <ParticipantPanel
              participants={participants}
              onMute={handleMuteParticipant}
              onRemove={handleRemoveParticipant}
              onClose={() => setShowParticipants(false)}
            />
          )}
          {showChat && (
            <MeetingChat onClose={() => setShowChat(false)} />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};
