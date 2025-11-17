import { useReadContract, useReadContracts } from 'wagmi';
import { EMBER_SPORTS_POOL_ADDRESS, EMBER_SPORTS_POOL_ABI } from '@/constants/contracts';
import { Market, MarketStatus, Outcome, MarketWithOutcomes } from '@/types';

/**
 * Hook to fetch list of all market IDs
 */
export function useMarketList() {
  const { data, isLoading, error, refetch } = useReadContract({
    address: EMBER_SPORTS_POOL_ADDRESS,
    abi: EMBER_SPORTS_POOL_ABI,
    functionName: 'listMarkets',
  });

  return {
    marketIds: (data as string[]) || [],
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook to fetch detailed market information
 */
export function useMarketInfo(marketId: string | undefined) {
  const { data, isLoading, error, refetch } = useReadContract({
    address: EMBER_SPORTS_POOL_ADDRESS,
    abi: EMBER_SPORTS_POOL_ABI,
    functionName: 'getMarket',
    args: marketId ? [marketId] : undefined,
    query: {
      enabled: !!marketId,
    },
  });

  let market: Market | null = null;
  if (data && marketId) {
    const [
      lineType,
      description,
      league,
      resolver,
      sharePrice,
      lockTime,
      status,
      winningOutcome,
      pushAll,
      prizePool,
      totalShares,
      outcomeNames,
    ] = data as any[];

    market = {
      marketId,
      lineType,
      description,
      league,
      resolver,
      sharePrice: BigInt(sharePrice),
      lockTime: BigInt(lockTime),
      status: status as MarketStatus,
      winningOutcome,
      pushAll,
      prizePool: BigInt(prizePool),
      totalShares: BigInt(totalShares),
      outcomeNames: outcomeNames as string[],
    };
  }

  return {
    market,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook to fetch market outcomes
 */
export function useMarketOutcomes(marketId: string | undefined) {
  const { data, isLoading, error, refetch } = useReadContract({
    address: EMBER_SPORTS_POOL_ADDRESS,
    abi: EMBER_SPORTS_POOL_ABI,
    functionName: 'getOutcomeSnapshot',
    args: marketId ? [marketId] : undefined,
    query: {
      enabled: !!marketId,
    },
  });

  const outcomes: Outcome[] = data
    ? (data as any[]).map((outcome) => ({
        name: outcome.name,
        publicVolume: BigInt(outcome.publicVolume),
        revealedShares: BigInt(outcome.revealedShares),
        decryptable: outcome.decryptable,
        decryptHandle: outcome.decryptHandle?.toString(),
      }))
    : [];

  return {
    outcomes,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook to fetch complete market data with outcomes
 */
export function useMarketDetail(marketId: string | undefined) {
  const { market, isLoading: marketLoading, error: marketError, refetch: refetchMarket } = useMarketInfo(marketId);
  const { outcomes, isLoading: outcomesLoading, error: outcomesError, refetch: refetchOutcomes } = useMarketOutcomes(marketId);

  const marketWithOutcomes: MarketWithOutcomes | null = market
    ? {
        ...market,
        outcomes,
      }
    : null;

  const refetch = () => {
    refetchMarket();
    refetchOutcomes();
  };

  return {
    market: marketWithOutcomes,
    outcomes,
    isLoading: marketLoading || outcomesLoading,
    error: marketError || outcomesError,
    refetch,
  };
}

/**
 * Hook to fetch all markets with their details
 */
export function useAllMarkets() {
  const { marketIds, isLoading: idsLoading } = useMarketList();

  const { data, isLoading: marketsLoading, error, refetch } = useReadContracts({
    contracts: marketIds.map((id) => ({
      address: EMBER_SPORTS_POOL_ADDRESS,
      abi: EMBER_SPORTS_POOL_ABI,
      functionName: 'getMarket',
      args: [id],
    })),
    query: {
      enabled: marketIds.length > 0,
    },
  });

  const markets: Market[] = [];
  if (data && marketIds.length > 0) {
    data.forEach((result, index) => {
      if (result.status === 'success' && result.result) {
        const [
          lineType,
          description,
          league,
          resolver,
          sharePrice,
          lockTime,
          status,
          winningOutcome,
          pushAll,
          prizePool,
          totalShares,
          outcomeNames,
        ] = result.result as any[];

        markets.push({
          marketId: marketIds[index],
          lineType,
          description,
          league,
          resolver,
          sharePrice: BigInt(sharePrice),
          lockTime: BigInt(lockTime),
          status: status as MarketStatus,
          winningOutcome,
          pushAll,
          prizePool: BigInt(prizePool),
          totalShares: BigInt(totalShares),
          outcomeNames: outcomeNames as string[],
        });
      }
    });
  }

  return {
    markets,
    isLoading: idsLoading || marketsLoading,
    error,
    refetch,
  };
}
