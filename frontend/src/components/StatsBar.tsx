import { TrendingUp, Users, Activity, DollarSign } from 'lucide-react';

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend?: string;
}

const StatItem = ({ icon, label, value, trend }: StatItemProps) => (
  <div className="flex items-center gap-3 px-4 py-3 bg-card/50 border border-border rounded-lg">
    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 text-primary">
      {icon}
    </div>
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="flex items-center gap-2">
        <p className="text-lg font-bold text-foreground">{value}</p>
        {trend && (
          <span className="text-xs text-neon-green">+{trend}%</span>
        )}
      </div>
    </div>
  </div>
);

export const StatsBar = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatItem
        icon={<DollarSign className="h-5 w-5" />}
        label="Total Volume"
        value="$10.9M"
        trend="12.5"
      />
      <StatItem
        icon={<Users className="h-5 w-5" />}
        label="Active Users"
        value="42.3K"
        trend="8.2"
      />
      <StatItem
        icon={<Activity className="h-5 w-5" />}
        label="Active Markets"
        value="156"
      />
      <StatItem
        icon={<TrendingUp className="h-5 w-5" />}
        label="24h Trades"
        value="8.7K"
        trend="15.3"
      />
    </div>
  );
};
