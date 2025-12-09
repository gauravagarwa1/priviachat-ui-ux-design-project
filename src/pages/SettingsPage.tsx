import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Bell, Lock, Moon, ChevronRight, Shield, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useAppStore } from '@/store/useAppStore';

const SettingsPage = () => {
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useAppStore();

  const settingsGroups = [
    {
      title: 'Notifications',
      items: [
        { icon: Bell, label: 'Push Notifications', type: 'toggle', value: true },
        { icon: Bell, label: 'Sound', type: 'toggle', value: true },
        { icon: Bell, label: 'Vibration', type: 'toggle', value: true },
      ],
    },
    {
      title: 'Privacy',
      items: [
        { icon: Lock, label: 'Read Receipts', type: 'toggle', value: true },
        { icon: Lock, label: 'Last Seen', type: 'toggle', value: false },
        { icon: Shield, label: 'Blocked Contacts', type: 'link' },
      ],
    },
    {
      title: 'Appearance',
      items: [
        { icon: Moon, label: 'Dark Mode', type: 'theme' },
      ],
    },
    {
      title: 'About',
      items: [
        { icon: Info, label: 'Version', type: 'info', value: '1.0.0' },
        { icon: Shield, label: 'Privacy Policy', type: 'link' },
        { icon: Info, label: 'Terms of Service', type: 'link' },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-40 glass border-b border-border/50 px-4 py-4"
      >
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">Settings</h1>
        </div>
      </motion.header>

      <div className="px-4 py-6 space-y-6">
        {settingsGroups.map((group, groupIndex) => (
          <motion.div
            key={group.title}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: groupIndex * 0.1 }}
          >
            <h2 className="text-sm font-semibold text-muted-foreground mb-3 px-2">
              {group.title}
            </h2>
            <Card variant="neumorphic" className="divide-y divide-border/50">
              {group.items.map((item, itemIndex) => (
                <div
                  key={item.label}
                  className="flex items-center gap-4 p-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary-soft flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{item.label}</p>
                  </div>
                  {item.type === 'toggle' && (
                    <Switch defaultChecked={item.value as boolean} />
                  )}
                  {item.type === 'theme' && (
                    <Switch checked={isDark} onCheckedChange={toggleTheme} />
                  )}
                  {item.type === 'link' && (
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  )}
                  {item.type === 'info' && (
                    <span className="text-sm text-muted-foreground">{item.value}</span>
                  )}
                </div>
              ))}
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default SettingsPage;
