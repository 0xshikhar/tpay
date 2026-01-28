// Network Configuration for Cronos testnet Testnet
export const CRONOS_TESTNET_CHAIN_ID = 240;
export const CRONOS_RPC_URL = "https://testnet.cronos.testnet.cronos.org";

// Contracts
export const USDC_ADDRESS = "0x8E8FADb932F23Aa3bb6815340645607063d91E32"; // Mock/Testnet USDC

// x402 Services
export const FACILITATOR_URL = "https://facilitator.x402.org"; // Example URL, replace with actual if known
export const AGENT1_URL = "https://unwallet-agent1.vercel.app";

// Constants
export const DEFAULT_PAYMENT_AMOUNT = 0.01; // USDC
export const PAYMENT_MEMO_PREFIX = "cpay-";

// Network definition for Wagmi/Viem
import { defineChain } from 'viem';

export const cronostestnetTestnet = defineChain({
    id: CRONOS_TESTNET_CHAIN_ID,
    name: 'Cronos testnet Testnet',
    nativeCurrency: {
        decimals: 18,
        name: 'Cronos',
        symbol: 'TCRO',
    },
    rpcUrls: {
        default: { http: [CRONOS_RPC_URL] },
    },
    blockExplorers: {
        default: { name: 'Explorer', url: 'https://explorer.testnet.cronos.org/testnet' },
    },
    testnet: true,
});
