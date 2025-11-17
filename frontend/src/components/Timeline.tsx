import { Check, Clock, Eye, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export type TimelineStatus = 'trading' | 'closed' | 'revealing' | 'settled';

interface TimelineProps {
  currentStatus: TimelineStatus;
}

const stages = [
  { id: 'trading', label: 'Trading', icon: TrendingUp, color: 'text-neon-green' },
  { id: 'closed', label: 'Closed', icon: Clock, color: 'text-muted-foreground' },
  { id: 'revealing', label: 'Revealing', icon: Eye, color: 'text-neon-blue' },
  { id: 'settled', label: 'Settled', icon: Check, color: 'text-neon-purple' },
] as const;

export const Timeline = ({ currentStatus }: TimelineProps) => {
  const currentIndex = stages.findIndex((s) => s.id === currentStatus);

  return (
    <div className="w-full">
      <div className="relative flex items-center justify-between">
        {/* Progress line */}
        <div className="absolute left-0 right-0 top-1/2 h-0.5 bg-border -translate-y-1/2 z-0" />
        <div
          className="absolute left-0 top-1/2 h-0.5 bg-primary -translate-y-1/2 z-0 transition-all duration-500"
          style={{ width: `${(currentIndex / (stages.length - 1)) * 100}%` }}
        />

        {/* Stage markers */}
        {stages.map((stage, index) => {
          const Icon = stage.icon;
          const isActive = index === currentIndex;
          const isPassed = index < currentIndex;

          return (
            <div key={stage.id} className="relative z-10 flex flex-col items-center gap-2">
              <div
                className={cn(
                  'flex items-center justify-center w-12 h-12 rounded-full border-2 transition-all duration-300',
                  isActive && 'bg-card border-primary shadow-[0_0_20px_rgba(0,217,255,0.5)]',
                  isPassed && 'bg-primary border-primary',
                  !isActive && !isPassed && 'bg-card border-border'
                )}
              >
                <Icon
                  className={cn(
                    'h-5 w-5 transition-colors',
                    isActive && stage.color,
                    isPassed && 'text-primary-foreground',
                    !isActive && !isPassed && 'text-muted-foreground'
                  )}
                />
              </div>
              <span
                className={cn(
                  'text-xs font-medium transition-colors whitespace-nowrap',
                  isActive && stage.color,
                  isPassed && 'text-foreground',
                  !isActive && !isPassed && 'text-muted-foreground'
                )}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
