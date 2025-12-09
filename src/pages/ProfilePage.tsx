import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Camera, QrCode, Settings, LogOut, Edit2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { QRCodeSVG } from 'qrcode.react';
import { BottomNav } from '@/components/navigation/BottomNav';
import { useAppStore } from '@/store/useAppStore';
import { toast } from 'sonner';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { userName, userAvatar, userStatus, myCode, updateProfile, logout } = useAppStore();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(userName);
  const [editStatus, setEditStatus] = useState(userStatus);

  const handleSaveProfile = () => {
    updateProfile(editName, userAvatar, editStatus);
    setIsEditing(false);
    toast.success('Profile updated!');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const defaultAvatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${userName}`;

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-40 glass border-b border-border/50 px-4 py-4"
      >
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Profile</h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/settings')}
          >
            <Settings className="w-5 h-5" />
          </Button>
        </div>
      </motion.header>

      <div className="px-4 py-6 space-y-6">
        {/* Avatar Section */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center"
        >
          <div className="relative">
            <div className="w-28 h-28 rounded-full overflow-hidden shadow-neumorphic">
              <img
                src={userAvatar || defaultAvatar}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <button className="absolute bottom-0 right-0 w-10 h-10 rounded-full gradient-primary flex items-center justify-center shadow-soft">
              <Camera className="w-5 h-5 text-primary-foreground" />
            </button>
          </div>

          {isEditing ? (
            <div className="mt-4 w-full max-w-xs space-y-3">
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Your name"
                className="text-center"
              />
              <Input
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                placeholder="Your status"
                className="text-center"
              />
              <Button onClick={handleSaveProfile} className="w-full gap-2">
                <Check className="w-4 h-4" />
                Save
              </Button>
            </div>
          ) : (
            <div className="mt-4 text-center">
              <div className="flex items-center justify-center gap-2">
                <h2 className="text-xl font-bold">{userName}</h2>
                <button
                  onClick={() => {
                    setEditName(userName);
                    setEditStatus(userStatus);
                    setIsEditing(true);
                  }}
                  className="p-1 hover:bg-muted rounded-lg transition-colors"
                >
                  <Edit2 className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
              <p className="text-muted-foreground">{userStatus}</p>
            </div>
          )}
        </motion.div>

        {/* QR Code Card */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          <Card variant="neumorphic" className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <QrCode className="w-5 h-5 text-primary" />
              <h3 className="font-semibold">My QR Code</h3>
            </div>
            <div className="flex justify-center">
              <div className="bg-card p-4 rounded-2xl shadow-soft">
                <QRCodeSVG
                  value={myCode}
                  size={150}
                  level="H"
                  includeMargin
                  bgColor="transparent"
                  fgColor="hsl(175, 60%, 45%)"
                />
              </div>
            </div>
            <p className="text-center text-lg font-bold tracking-widest mt-4 text-gradient">
              {myCode}
            </p>
            <p className="text-center text-xs text-muted-foreground mt-2">
              Share this code with friends to connect
            </p>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="space-y-3"
        >
          <Button
            variant="neumorphic"
            className="w-full justify-start gap-3 h-14"
            onClick={() => navigate('/settings')}
          >
            <Settings className="w-5 h-5" />
            Settings
          </Button>

          <Button
            variant="neumorphic"
            className="w-full justify-start gap-3 h-14 text-destructive hover:bg-destructive/10"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5" />
            Log Out
          </Button>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
};

export default ProfilePage;
