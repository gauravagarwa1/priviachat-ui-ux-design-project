import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { RefreshCw, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/useAppStore';
import { useState } from 'react';
import { toast } from 'sonner';

export const QRCodeDisplay = () => {
  const { myCode, refreshCode } = useAppStore();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(myCode);
    setCopied(true);
    toast.success('Code copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRefresh = () => {
    refreshCode();
    toast.success('Code refreshed!');
  };

  return (
    <div className="flex flex-col items-center">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-card p-6 rounded-3xl shadow-neumorphic"
      >
        <QRCodeSVG
          value={myCode}
          size={200}
          level="H"
          includeMargin
          bgColor="transparent"
          fgColor="hsl(175, 60%, 45%)"
        />
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-6 text-center"
      >
        <p className="text-sm text-muted-foreground mb-2">Your temporary code</p>
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold tracking-widest text-gradient">
            {myCode}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleCopy}
            className="text-muted-foreground"
          >
            {copied ? <Check className="w-4 h-4 text-status-online" /> : <Copy className="w-4 h-4" />}
          </Button>
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mt-6"
      >
        <Button
          variant="soft"
          onClick={handleRefresh}
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Code
        </Button>
      </motion.div>
    </div>
  );
};
