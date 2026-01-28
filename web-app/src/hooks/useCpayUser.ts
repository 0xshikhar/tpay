import { usePrivy } from '@privy-io/react-auth';
import { useQuery } from '@tanstack/react-query';
import { useAccount } from 'wagmi';

type CpayUser = {
  id: string;
  walletAddress: string;
  username: string | null;
  handle: { name: string } | null;
  avatar: string | null;
  bio: string | null;
};

export function useCpayUser() {
  const { user } = usePrivy();
  const { address } = useAccount();
  const walletAddress = user?.wallet?.address ?? address ?? null;

  const query = useQuery({
    queryKey: ['cpay-user', walletAddress],
    queryFn: async (): Promise<CpayUser | null> => {
      if (!walletAddress) return null;
      const res = await fetch(
        `/api/user?walletAddress=${encodeURIComponent(walletAddress)}`,
      );
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!walletAddress,
    staleTime: 10_000,
  });

  const handle = query.data?.handle?.name ?? query.data?.username ?? null;

  return {
    walletAddress,
    cpayUser: query.data,
    handle,
    hasHandle: !!handle,
    ...query,
  };
}
