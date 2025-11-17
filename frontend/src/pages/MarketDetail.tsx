import { useParams, Link } from 'react-router-dom';
import { DotMatrix } from '@/components/DotMatrix';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Unlock, DollarSign, Eye, TrendingUp } from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { useMarketDetail } from '@/hooks/useMarkets';
import { usePlaceWager, useApproveToken, useTokenAllowance } from '@/hooks/useBetting';
import { MarketStatus } from '@/types';
import { formatUnits, parseUnits } from 'viem';
import { useAccount } from 'wagmi';
import { toast } from 'sonner';

const statusConfig = {
  [MarketStatus.Trading]: { label: 'Live', class: 'bg-neon-green/20 text-neon-green border-neon-green/50' },
  [MarketStatus.Locked]: { label: 'Locked', class: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50' },
  [MarketStatus.Exposing]: { label: 'Revealing', class: 'bg-neon-blue/20 text-neon-blue border-neon-blue/50' },
  [MarketStatus.Resolved]: { label: 'Settled', class: 'bg-neon-purple/20 text-neon-purple border-neon-purple/50' },
  [MarketStatus.Cancelled]: { label: 'Cancelled', class: 'bg-muted text-muted-foreground border-border' },
};

const DECIMALS = 6n;

const MarketDetail = () => {
  const { id } = useParams();
  const { address } = useAccount();
  const { market, isLoading: marketLoading, outcomes, refetch } = useMarketDetail(id);
  const [betAmount, setBetAmount] = useState('');
  const [placing, setPlacing] = useState(false);
  const [selectedOutcome, setSelectedOutcome] = useState<number | null>(null);
  const { placeWager, isPending, isConfirming, isSuccess: betSuccess } = usePlaceWager();
  const stakeToken = (import.meta.env.VITE_STAKE_TOKEN || '0x0000000000000000000000000000000000000000') as `0x${string}`;
  const {
    approve,
    isPending: approving,
    isConfirming: approveConfirming,
    isSuccess: approveSuccess,
  } = useApproveToken(stakeToken);
  const { allowance, refetch: refetchAllowance } = useTokenAllowance(stakeToken, address);

  const statusInfo = market ? statusConfig[market.status] : null;
  const sharePrice = market?.sharePrice ?? 0n;
  const paymentAmount = betAmount ? parseUnits(betAmount || '0', Number(DECIMALS)) : 0n;
  const shareCount = sharePrice > 0n ? paymentAmount / sharePrice : 0n;
  const needsApproval = paymentAmount > 0n && allowance < paymentAmount;
  const canBet =
    !!market &&
    market.status === MarketStatus.Trading &&
    selectedOutcome !== null &&
    paymentAmount > 0n &&
    !placing &&
    !isPending &&
    !isConfirming;

  const formattedSharePrice = market ? formatUnits(market.sharePrice, Number(DECIMALS)) : '0';

  const handleBet = async () => {
    if (!market || selectedOutcome === null) return;
    if (needsApproval) {
      toast.error('Please approve tUSD first');
      return;
    }
    try {
      setPlacing(true);
      await placeWager(market.marketId, selectedOutcome, paymentAmount, shareCount);
    } finally {
      setPlacing(false);
    }
  };

  const handleApprove = async () => {
    if (paymentAmount <= 0n) {
      toast.error('Enter amount before approving');
      return;
    }
    try {
      await approve(paymentAmount);
    } catch (err) {
      console.error(err);
    }
  };

  // Monitor approve transaction success and refetch allowance
  useEffect(() => {
    if (approveSuccess) {
      refetchAllowance();
    }
  }, [approveSuccess, refetchAllowance]);

  // Monitor bet transaction success and reset form
  useEffect(() => {
    if (betSuccess) {
      setBetAmount('');
      setSelectedOutcome(null);
      refetch();
    }
  }, [betSuccess, refetch]);

  const deadlineText = useMemo(() => {
    if (!market) return '';
    return new Date(Number(market.lockTime) * 1000).toLocaleString();
  }, [market]);

  return (
    <div className="min-h-screen relative">
      <DotMatrix />
      <div className="relative z-10">
        <header className="border-b border-border bg-background/95 backdrop-blur-sm sticky top-0 z-20">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between mb-4">
              <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Markets</span>
              </Link>
              <ConnectButton />
            </div>

            {marketLoading ? (
              <div className="text-muted-foreground">Loading market...</div>
            ) : market ? (
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-2xl font-bold text-foreground mb-2">
                    {market.league} - {market.lineType}
                  </h1>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{market.description}</span>
                    <span>•</span>
                    <span>Closes: {deadlineText}</span>
                  </div>
                </div>
                {statusInfo && (
                  <Badge variant="outline" className={statusInfo.class}>
                    {statusInfo.label}
                  </Badge>
                )}
              </div>
            ) : (
              <div className="text-destructive">Market not found</div>
            )}
          </div>
        </header>

        <main className="container mx-auto px-6 py-8">
          {!market ? null : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <h2 className="text-lg font-semibold text-foreground">Outcomes</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {outcomes.map((outcome, idx) => {
                    const isSelected = selectedOutcome === idx;
                    const volume = formatUnits(outcome.publicVolume, Number(DECIMALS));
                    return (
                      <Card
                        key={`${market.marketId}-${idx}`}
                        className={`p-4 border ${isSelected ? 'border-primary shadow-primary/30 shadow-lg' : 'border-border'} cursor-pointer hover:border-primary/60 transition-all`}
                        onClick={() => setSelectedOutcome(idx)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <p className="font-semibold text-foreground">{outcome.name}</p>
                            <p className="text-xs text-muted-foreground">Public Vol: {volume} tUSD</p>
                          </div>
                          <Badge variant="outline" className="bg-muted text-xs">
                            {outcome.decryptable ? 'Decryptable' : 'Encrypted'}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Revealed Shares: {outcome.revealedShares.toString()}
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <Card className="p-6 border-border">
                  <h2 className="text-lg font-semibold text-foreground mb-4">Place Your Bet</h2>
                  <div className="space-y-3 mb-4">
                    <div>
                      <Label htmlFor="amount">Amount (tUSD)</Label>
                      <Input
                        id="amount"
                        type="number"
                        placeholder="Enter amount"
                        value={betAmount}
                        onChange={(e) => setBetAmount(e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Price: {formattedSharePrice} tUSD / share. Shares will be encrypted before submission.
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Estimated Shares</span>
                      <span className="font-semibold text-foreground">{shareCount.toString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <TrendingUp className="h-4 w-4" />
                      <span>Approve tUSD if allowance is insufficient, then confirm bet.</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {needsApproval && (
                      <Button
                        className="w-full"
                        variant="outline"
                        disabled={approving || approveConfirming}
                        onClick={handleApprove}
                      >
                        {approving || approveConfirming ? 'Approving...' : 'Approve tUSD'}
                      </Button>
                    )}
                    <Button
                      className="w-full"
                      size="lg"
                      disabled={!canBet || needsApproval}
                      onClick={handleBet}
                    >
                      {placing || isPending || isConfirming ? 'Submitting...' : 'Confirm Bet'}
                    </Button>
                  </div>
                </Card>

                <Card className="p-6 border-border">
                  <h2 className="text-lg font-semibold text-foreground mb-4">Market Actions</h2>
                  <div className="space-y-3">
                    <Button variant="outline" className="w-full justify-start" disabled>
                      <Eye className="h-4 w-4 mr-2" />
                      Request Exposure Reveal
                    </Button>
                    <Button variant="outline" className="w-full justify-start" disabled>
                      <Unlock className="h-4 w-4 mr-2" />
                      Reveal My Shares
                    </Button>
                    <Button variant="outline" className="w-full justify-start" disabled>
                      <DollarSign className="h-4 w-4 mr-2" />
                      Claim Winnings / Refund
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
                    Actions will be enabled based on market lifecycle state.
                  </p>
                </Card>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default MarketDetail;
