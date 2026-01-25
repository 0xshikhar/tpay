'use client';

import * as React from 'react';
import { PrivyProvider } from '@privy-io/react-auth';
import { WagmiProvider } from '@privy-io/wagmi';
import {
    QueryClientProvider,
    QueryClient,
} from "@tanstack/react-query";
import 'dotenv/config';

import {
    mainnet,
    sepolia
} from 'wagmi/chains';
import { cronostestnetTestnet } from '@/lib/config';
import { createConfig, http } from 'wagmi';

// Configure wagmi client with Privy connector
const config = createConfig({
    chains: [mainnet, sepolia, cronostestnetTestnet],
    transports: {
        [mainnet.id]: http(),
        [sepolia.id]: http(),
        [cronostestnetTestnet.id]: http(),
    },
});

const queryClient = new QueryClient();

// Your Privy App ID - replace with your actual app ID
const PRIVY_APP_ID = process.env.NEXT_PUBLIC_PRIVY_APP_ID || 'your-privy-app-id';

export function Providers({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = React.useState(false);
    React.useEffect(() => setMounted(true), []);

    return (
        <PrivyProvider
            appId={PRIVY_APP_ID}
            config={{
                loginMethods: ['wallet', 'email', 'google'],
                defaultChain: cronostestnetTestnet,
                supportedChains: [cronostestnetTestnet, mainnet, sepolia],
                appearance: {
                    theme: 'light',
                    accentColor: '#3B82F6',
                },
                embeddedWallets: {
                    createOnLogin: 'users-without-wallets',
                },
            }}
        >
            <QueryClientProvider client={queryClient}>
                <WagmiProvider config={config}>
                    {mounted ? (
                        children
                    ) : (
                        <div style={{ visibility: "hidden" }}>
                            {children}
                        </div>
                    )}
                </WagmiProvider>
            </QueryClientProvider>
        </PrivyProvider>
    );
}
