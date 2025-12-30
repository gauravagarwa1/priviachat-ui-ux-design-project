import { cn } from '@/lib/utils';
import { Users } from 'lucide-react';

interface GroupAvatarProps {
  avatars: string[];
  groupAvatar?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: { container: 'w-10 h-10', inner: 'w-5 h-5', icon: 'w-4 h-4' },
  md: { container: 'w-14 h-14', inner: 'w-7 h-7', icon: 'w-5 h-5' },
  lg: { container: 'w-20 h-20', inner: 'w-10 h-10', icon: 'w-8 h-8' },
};

export const GroupAvatar = ({ avatars, groupAvatar, size = 'md', className }: GroupAvatarProps) => {
  const classes = sizeClasses[size];

  // If group has a custom avatar, show it
  if (groupAvatar) {
    return (
      <div className={cn(classes.container, "rounded-full overflow-hidden shadow-soft relative", className)}>
        <img src={groupAvatar} alt="Group" className="w-full h-full object-cover" />
        <div className="absolute bottom-0 right-0 w-1/3 h-1/3 bg-primary rounded-full flex items-center justify-center border-2 border-background">
          <Users className={cn(classes.icon, "text-primary-foreground scale-50")} />
        </div>
      </div>
    );
  }

  // Show stacked avatars for groups
  const displayAvatars = avatars.slice(0, 4);
  
  if (displayAvatars.length <= 2) {
    return (
      <div className={cn(classes.container, "relative", className)}>
        {displayAvatars.map((avatar, index) => (
          <img
            key={index}
            src={avatar}
            alt=""
            className={cn(
              classes.inner,
              "rounded-full object-cover absolute border-2 border-background",
              index === 0 ? "top-0 left-0" : "bottom-0 right-0"
            )}
          />
        ))}
      </div>
    );
  }

  // 3-4 member grid layout
  return (
    <div className={cn(classes.container, "relative rounded-full overflow-hidden bg-muted", className)}>
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-0.5 p-0.5">
        {displayAvatars.map((avatar, index) => (
          <img
            key={index}
            src={avatar}
            alt=""
            className="w-full h-full object-cover"
          />
        ))}
      </div>
    </div>
  );
};
