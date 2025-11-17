import { useEffect, useRef, useMemo } from 'react';
import { TrendingUp, DollarSign } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useAllMarkets } from '@/hooks/useMarkets';
import { formatUnits } from 'viem';
import { MarketStatus } from '@/types';

export const FeaturedMarkets = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { markets, isLoading } = useAllMarkets();

  // Get top markets by prize pool
  const featuredMarkets = useMemo(() => {
    return markets
      .filter(m => m.status === MarketStatus.Trading)
      .sort((a, b) => Number(b.prizePool) - Number(a.prizePool))
      .slice(0, 8);
  }, [markets]);

  const formatVolume = (prizePool: bigint): string => {
    const value = Number(formatUnits(prizePool, 6));
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toFixed(0);
  };

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer || featuredMarkets.length === 0) return;

    let scrollPosition = 0;
    const scrollSpeed = 0.5;
    let animationId: number;

    const scroll = () => {
      scrollPosition += scrollSpeed;

      if (scrollPosition >= scrollContainer.scrollWidth / 2) {
        scrollPosition = 0;
      }

      scrollContainer.scrollLeft = scrollPosition;
      animationId = requestAnimationFrame(scroll);
    };

    animationId = requestAnimationFrame(scroll);

    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [featuredMarkets.length]);

  if (isLoading || featuredMarkets.length === 0) {
    return null;
  }

  return (
    <div className="relative overflow-hidden border-y border-border bg-card/50 backdrop-blur-sm">
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-background to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent z-10" />

      <div
        ref={scrollRef}
        className="flex gap-4 py-4 overflow-x-hidden"
        style={{ scrollBehavior: 'auto' }}
      >
        {/* Duplicate items for seamless loop */}
        {[...featuredMarkets, ...featuredMarkets].map((market, index) => {
          const volume = formatVolume(market.prizePool);
          const isHot = Number(market.prizePool) > 1000000; // > 1 tUSD

          return (
            <div
              key={`${market.marketId}-${index}`}
              className="flex-shrink-0 w-80 bg-card border border-border rounded-lg p-4 hover:border-primary/50 transition-all duration-300 group"
            >
              <div className="flex items-start justify-between mb-3">
                <Badge
                  variant="outline"
                  className={
                    isHot
                      ? 'bg-neon-red/20 text-neon-red border-neon-red/50'
                      : 'bg-neon-blue/20 text-neon-blue border-neon-blue/50'
                  }
                >
                  {isHot ? 'Hot' : 'Active'}
                </Badge>
                <div className="flex items-center gap-1 text-neon-green text-sm">
                  <TrendingUp className="h-3 w-3" />
                  <span className="text-xs">{market.league}</span>
                </div>
              </div>

              <h3 className="text-sm font-semibold text-foreground mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                {market.description}
              </h3>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1 text-muted-foreground">
                  <DollarSign className="h-3 w-3" />
                  <span>{volume} tUSD</span>
                </div>
                <div className="text-muted-foreground">
                  {market.lineType}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
