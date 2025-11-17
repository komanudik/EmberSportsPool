import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useReadContract } from 'wagmi';
import { EMBER_SPORTS_POOL_ADDRESS, EMBER_SPORTS_POOL_ABI, ERC20_ABI } from '@/constants/contracts';
import { encryptValue } from '@/lib/fhe';
import { toast } from 'sonner';

/**
 * Hook to place encrypted wager on a market outcome
 */
export function usePlaceWager() {
  const { address } = useAccount();
  const [isEncrypting, setIsEncrypting] = useState(false);
  const { writeContractAsync, data: hash, isPending, error } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (isSuccess && hash) {
      toast.success('Bet placed successfully!', {
        description: `View on Etherscan: https://sepolia.etherscan.io/tx/${hash}`,
        duration: 5000,
      });
    }
  }, [isSuccess, hash]);

  const placeWager = async (
    marketId: string,
    outcomeId: number,
    paymentAmount: bigint,
    shareCount: bigint
  ) => {
    if (!address) {
      toast.error("Please connect your wallet");
      return;
    }
    if (paymentAmount <= 0n || shareCount <= 0n) {
      toast.error("Invalid wager amount");
      return;
    }

    try {
      setIsEncrypting(true);
      toast.info("Encrypting your bet...");

      const { ciphertext, proof } = await encryptValue({
        value: shareCount,
        userAddress: address,
        contractAddress: EMBER_SPORTS_POOL_ADDRESS,
      });

      setIsEncrypting(false);
      toast.success("Encryption complete!");

      await writeContractAsync({
        address: EMBER_SPORTS_POOL_ADDRESS,
        abi: EMBER_SPORTS_POOL_ABI,
        functionName: 'placeWager',
        args: [marketId, outcomeId, paymentAmount, ciphertext, proof],
      });

      toast.info("Submitting bet transaction...");
    } catch (err) {
      setIsEncrypting(false);
      toast.error(`Encryption failed: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
  };

  return {
    placeWager,
    isEncrypting,
    isPending,
    isConfirming,
    isSuccess,
    error,
    hash,
  };
}

/**
 * Hook to approve stake token spending
 */
export function useApproveToken(tokenAddress: string | undefined) {
  const { writeContractAsync, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (isSuccess && hash) {
      toast.success('Approval successful!', {
        description: `View on Etherscan: https://sepolia.etherscan.io/tx/${hash}`,
        duration: 5000,
      });
    }
  }, [isSuccess, hash]);

  const approve = async (amount: bigint) => {
    if (!tokenAddress) throw new Error('token address missing');
    toast.info("Submitting approval transaction...");
    return writeContractAsync({
      address: tokenAddress as `0x${string}`,
      abi: ERC20_ABI,
      functionName: 'approve',
      args: [EMBER_SPORTS_POOL_ADDRESS, amount],
    });
  };

  return {
    approve,
    isPending,
    isConfirming,
    isSuccess,
    hash,
  };
}

/**
 * Hook to check token allowance
 */
export function useTokenAllowance(tokenAddress: string | undefined, owner: string | undefined) {
  const { data, refetch } = useReadContract({
    address: tokenAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: owner ? [owner as `0x${string}`, EMBER_SPORTS_POOL_ADDRESS] : undefined,
    query: {
      enabled: !!tokenAddress && !!owner,
    },
  });

  return {
    allowance: data ? BigInt(data as bigint) : 0n,
    refetch,
  };
}

/**
 * Hook to claim reward from winning bet
 */
export function useClaimReward() {
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const claimReward = (marketId: string, outcomeId: number) => {
    writeContract({
      address: EMBER_SPORTS_POOL_ADDRESS,
      abi: EMBER_SPORTS_POOL_ABI,
      functionName: 'claimWinnings',
      args: [marketId, outcomeId],
    });

    toast.info("Claiming reward...");
  };

  return {
    claimReward,
    isPending,
    isConfirming,
    isSuccess,
    hash,
  };
}

/**
 * Hook to claim refund from cancelled/push market
 */
export function useClaimRefund() {
  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  const claimRefund = (marketId: string, outcomeId: number) => {
    writeContract({
      address: EMBER_SPORTS_POOL_ADDRESS,
      abi: EMBER_SPORTS_POOL_ABI,
      functionName: 'claimRefund',
      args: [marketId, outcomeId],
    });

    toast.info("Claiming refund...");
  };

  return {
    claimRefund,
    isPending,
    isConfirming,
    isSuccess,
    hash,
  };
}
