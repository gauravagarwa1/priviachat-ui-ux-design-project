import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Users, Check, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAppStore, Contact } from '@/store/useAppStore';
import { cn } from '@/lib/utils';

interface CreateGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateGroup: (name: string, memberIds: string[], avatar?: string) => void;
}

export const CreateGroupModal = ({ isOpen, onClose, onCreateGroup }: CreateGroupModalProps) => {
  const { contacts } = useAppStore();
  const [step, setStep] = useState<'select' | 'details'>('select');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [groupAvatar, setGroupAvatar] = useState('');

  const handleMemberToggle = (contactId: string) => {
    setSelectedMembers(prev => 
      prev.includes(contactId)
        ? prev.filter(id => id !== contactId)
        : [...prev, contactId]
    );
  };

  const handleNextStep = () => {
    if (selectedMembers.length >= 2) {
      setStep('details');
    }
  };

  const handleCreate = () => {
    if (groupName.trim() && selectedMembers.length >= 2) {
      onCreateGroup(groupName.trim(), selectedMembers, groupAvatar || undefined);
      handleClose();
    }
  };

  const handleClose = () => {
    setStep('select');
    setSelectedMembers([]);
    setGroupName('');
    setGroupAvatar('');
    onClose();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setGroupAvatar(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end sm:items-center justify-center"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full sm:max-w-md bg-card rounded-t-3xl sm:rounded-2xl shadow-lg max-h-[80vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-primary" />
                <h2 className="font-semibold">
                  {step === 'select' ? 'Select Members' : 'Group Details'}
                </h2>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={handleClose}>
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {step === 'select' ? (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground mb-3">
                    Select at least 2 contacts to create a group
                  </p>
                  {contacts.map((contact) => (
                    <button
                      key={contact.id}
                      onClick={() => handleMemberToggle(contact.id)}
                      className={cn(
                        "w-full flex items-center gap-3 p-3 rounded-xl transition-colors",
                        selectedMembers.includes(contact.id)
                          ? "bg-primary/10 border border-primary/20"
                          : "bg-muted/50 hover:bg-muted"
                      )}
                    >
                      <div className="relative">
                        <img
                          src={contact.avatar}
                          alt={contact.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                        {selectedMembers.includes(contact.id) && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center"
                          >
                            <Check className="w-3 h-3 text-primary-foreground" />
                          </motion.div>
                        )}
                      </div>
                      <div className="flex-1 text-left">
                        <p className="font-medium">{contact.name}</p>
                        <p className="text-xs text-muted-foreground">{contact.status}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Group Avatar */}
                  <div className="flex justify-center">
                    <label className="relative cursor-pointer group">
                      <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center overflow-hidden border-2 border-dashed border-border group-hover:border-primary transition-colors">
                        {groupAvatar ? (
                          <img src={groupAvatar} alt="Group" className="w-full h-full object-cover" />
                        ) : (
                          <Camera className="w-8 h-8 text-muted-foreground" />
                        )}
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Group Name */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Group Name</label>
                    <Input
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      placeholder="Enter group name..."
                      className="rounded-xl"
                    />
                  </div>

                  {/* Selected Members */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Members ({selectedMembers.length})
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {selectedMembers.map((memberId) => {
                        const member = contacts.find(c => c.id === memberId);
                        if (!member) return null;
                        return (
                          <div
                            key={memberId}
                            className="flex items-center gap-2 px-3 py-1.5 bg-muted rounded-full"
                          >
                            <img
                              src={member.avatar}
                              alt={member.name}
                              className="w-5 h-5 rounded-full"
                            />
                            <span className="text-sm">{member.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-border">
              {step === 'select' ? (
                <Button
                  onClick={handleNextStep}
                  disabled={selectedMembers.length < 2}
                  className="w-full rounded-xl"
                >
                  Next ({selectedMembers.length} selected)
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setStep('select')}
                    className="flex-1 rounded-xl"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleCreate}
                    disabled={!groupName.trim()}
                    className="flex-1 rounded-xl"
                  >
                    Create Group
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
