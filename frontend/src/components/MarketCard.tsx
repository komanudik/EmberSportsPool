import { Link } from 'react-router-dom';
import { Clock, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Market, MarketStatus } from '@/types';
import { formatUnits } from 'viem';

interface MarketCardProps {
  market: Market;
}

const statusConfig = {
  [MarketStatus.Trading]: { label: 'Live', class: 'bg-neon-green/20 text-neon-green border-neon-green/50' },
  [MarketStatus.Locked]: { label: 'Locked', class: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50' },
  [MarketStatus.Exposing]: { label: 'Revealing', class: 'bg-neon-blue/20 text-neon-blue border-neon-blue/50' },
  [MarketStatus.Resolved]: { label: 'Settled', class: 'bg-neon-purple/20 text-neon-purple border-neon-purple/50' },
  [MarketStatus.Cancelled]: { label: 'Cancelled', class: 'bg-muted text-muted-foreground border-border' },
};

const formatDeadline = (lockTime: bigint): string => {
  const date = new Date(Number(lockTime) * 1000);
  const now = new Date();
  const diff = date.getTime() - now.getTime();

  if (diff < 0) return 'Ended';

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ${hours % 24}h`;
  if (hours > 0) return `${hours}h`;
  return 'Ending soon';
};

const formatVolume = (prizePool: bigint, decimals: number = 6): string => {
  const value = Number(formatUnits(prizePool, decimals));
  if (value >= 1000000) return `${(value / 1000000).toFixed(2)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return value.toFixed(2);
};

export const MarketCard = ({ market }: MarketCardProps) => {
  const status = statusConfig[market.status];

  return (
    <Link to={`/market/${market.marketId}`}>
      <Card className="relative overflow-hidden border-border bg-card hover:border-primary/50 transition-all duration-300 group">
        <div className="p-6 space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                {market.league}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">{market.lineType}</p>
            </div>
            <Badge variant="outline" className={status.class}>
              {status.label}
            </Badge>
          </div>

          {market.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {market.description}
            </p>
          )}

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{formatDeadline(market.lockTime)}</span>
            </div>
            <div className="flex items-center gap-2 text-primary">
              <TrendingUp className="h-4 w-4" />
              <span className="font-medium">{formatVolume(market.prizePool)} USDC</span>
            </div>
          </div>
        </div>

        <div className="absolute inset-0 border border-primary/0 group-hover:border-primary/20 rounded-lg transition-all duration-300 pointer-events-none" />
      </Card>
    </Link>
  );
};
