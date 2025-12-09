import { useState } from 'react';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowRight, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

interface EnterCodeFormProps {
  onSubmit: (code: string) => void;
}

export const EnterCodeForm = ({ onSubmit }: EnterCodeFormProps) => {
  const [code, setCode] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length === 8) {
      onSubmit(code);
      toast.success('Contact request sent!');
      setCode('');
    } else {
      toast.error('Please enter a valid 8-character code');
    }
  };

  return (
    <motion.form
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <div className="space-y-2">
        <label className="text-sm font-medium text-muted-foreground">
          Enter friend's code
        </label>
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase().slice(0, 8))}
          placeholder="XXXXXXXX"
          className="text-center text-xl tracking-widest font-bold uppercase"
          maxLength={8}
        />
      </div>

      <Button
        type="submit"
        className="w-full gap-2"
        disabled={code.length !== 8}
      >
        <UserPlus className="w-4 h-4" />
        Send Request
        <ArrowRight className="w-4 h-4" />
      </Button>
    </motion.form>
  );
};
