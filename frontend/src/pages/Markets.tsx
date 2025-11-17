import { DotMatrix } from '@/components/DotMatrix';
import { MarketCard } from '@/components/MarketCard';
import { FeaturedMarkets } from '@/components/FeaturedMarkets';
import { StatsBar } from '@/components/StatsBar';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Search, Filter, Zap, Loader2, Coins } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState, useMemo } from 'react';
import { useAllMarkets } from '@/hooks/useMarkets';
import { MarketStatus } from '@/types';
import { useTestUSDBalance, useClaimTestUSD } from '@/hooks/useTestUSD';
import { useAccount } from 'wagmi';

const categories = ['All', 'Sports', 'Politics', 'Crypto', 'Entertainment'];

const Markets = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const { markets, isLoading, error } = useAllMarkets();
  const { isConnected } = useAccount();
  const { formattedBalance } = useTestUSDBalance();
  const { claim, isPending, isConfirming } = useClaimTestUSD();

  const filteredMarkets = useMemo(() => {
    return markets.filter((market) => {
      const searchMatch =
        market.league.toLowerCase().includes(searchQuery.toLowerCase()) ||
        market.lineType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        market.description.toLowerCase().includes(searchQuery.toLowerCase());

      // For now, show all in "All" category
      // You can add category logic later based on market metadata
      const categoryMatch = activeCategory === 'All' ||
        market.league.toLowerCase().includes(activeCategory.toLowerCase());

      return searchMatch && categoryMatch;
    });
  }, [markets, searchQuery, activeCategory]);

  return (
    <div className="min-h-screen relative">
      <DotMatrix />

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-20">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/20 border border-primary/50">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-primary text-glow-blue">
                    PREDICTION MARKET
                  </h1>
                  <p className="text-xs text-muted-foreground">
                    Unified Multi-Market Platform
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {isConnected && (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted border border-border">
                      <Coins className="h-4 w-4 text-primary" />
                      <span className="text-sm font-semibold text-foreground">
                        {formattedBalance} tUSD
                      </span>
                    </div>
                    <Button
                      onClick={claim}
                      disabled={isPending || isConfirming}
                      variant="outline"
                      size="sm"
                      className="border-primary/50 hover:bg-primary/10"
                    >
                      {isPending || isConfirming ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Claiming...
                        </>
                      ) : (
                        'Claim 1000 tUSD'
                      )}
                    </Button>
                  </div>
                )}
                <ConnectButton />
              </div>
            </div>
          </div>
        </header>

        {/* Featured Markets Carousel */}
        <FeaturedMarkets />

        {/* Stats Bar */}
        <section className="container mx-auto px-6 py-8">
          <StatsBar />
        </section>

        {/* Market Filters */}
        <section className="container mx-auto px-6 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-1">
                Active Markets
              </h2>
              <p className="text-sm text-muted-foreground">
                Browse and trade on live prediction markets
              </p>
            </div>
            <Button variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {categories.map((category) => (
              <Badge
                key={category}
                variant={activeCategory === category ? "default" : "outline"}
                className={`cursor-pointer px-4 py-2 ${
                  activeCategory === category
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-muted'
                }`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </Badge>
            ))}
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search markets, events, or outcomes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-card border-border"
            />
          </div>
        </section>

        {/* Markets Grid */}
        <main className="container mx-auto px-6 pb-12">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <div className="text-center">
                <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto mb-4" />
                <p className="text-muted-foreground">Loading markets...</p>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-destructive mb-2">Failed to load markets</p>
              <p className="text-sm text-muted-foreground">{error.message}</p>
            </div>
          ) : filteredMarkets.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">
                {markets.length === 0
                  ? 'No markets available yet'
                  : 'No markets found matching your criteria'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMarkets.map((market) => (
                <MarketCard key={market.marketId} market={market} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Markets;
