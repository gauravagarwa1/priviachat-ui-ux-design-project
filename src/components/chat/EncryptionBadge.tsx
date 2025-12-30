import { Shield, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EncryptionBadgeProps {
  variant?: 'inline' | 'header';
  className?: string;
}

export const EncryptionBadge = ({ variant = 'inline', className }: EncryptionBadgeProps) => {
  if (variant === 'header') {
    return (
      <div className={cn(
        "flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20",
        className
      )}>
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span className="text-[10px] font-medium text-emerald-500">E2E Encrypted</span>
      </div>
    );
  }

  return (
    <div className={cn(
      "inline-flex items-center gap-1 text-muted-foreground",
      className
    )}>
      <Shield className="w-3 h-3 text-emerald-500/70" />
    </div>
  );
};
