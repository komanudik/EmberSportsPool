import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { formatUnits } from 'viem';
import { TESTUSD_ADDRESS, TESTUSD_ABI, ERC20_ABI } from '@/constants/contracts';
import { toast } from 'sonner';
import { useEffect } from 'react';

/**
 * Hook to check TestUSD balance
 */
export function useTestUSDBalance() {
  const { address } = useAccount();

  const { data: balance, isLoading, error, refetch } = useReadContract({
    address: TESTUSD_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!address,
    },
  });

  const formattedBalance = balance ? formatUnits(balance as bigint, 6) : '0';

  return {
    balance: balance as bigint | undefined,
    formattedBalance,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Hook to claim 1000 tUSD from faucet
 */
export function useClaimTestUSD() {
  const { address } = useAccount();
  const { writeContract, data: hash, isPending, error: writeError } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  const claim = () => {
    if (!address) {
      toast.error('Please connect your wallet');
      return;
    }

    writeContract({
      address: TESTUSD_ADDRESS,
      abi: TESTUSD_ABI,
      functionName: 'claim',
    });
  };

  useEffect(() => {
    if (isSuccess && hash) {
      toast.success('Successfully claimed 1000 tUSD!', {
        description: `View transaction: https://sepolia.etherscan.io/tx/${hash}`,
        duration: 5000,
      });
    }
  }, [isSuccess, hash]);

  useEffect(() => {
    if (writeError) {
      const errorMessage = writeError.message.toLowerCase();
      if (errorMessage.includes('user rejected')) {
        toast.error('Transaction cancelled');
      } else if (errorMessage.includes('already claimed')) {
        toast.error('You have already claimed your tUSD faucet');
      } else {
        toast.error(`Failed to claim: ${writeError.message.split('\n')[0]}`);
      }
    }
  }, [writeError]);

  return {
    claim,
    isPending,
    isConfirming,
    isSuccess,
    hash,
  };
}
