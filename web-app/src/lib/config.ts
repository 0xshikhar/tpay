
import { etherlinkTestnet } from './customChain';
import { PAYMENT_CONFIG } from '../config/payment';

// Network Configuration
export const ETHERLINK_CHAIN_ID = etherlinkTestnet.id;
export const ETHERLINK_RPC_URL = etherlinkTestnet.rpcUrls.default.http[0];

// Legacy Exports for Compatibility
export const CRONOS_TESTNET_CHAIN_ID = etherlinkTestnet.id;
export const AGENT1_URL = 'https://unwallet-agent1.vercel.app'; // Keep as is or redirect? 

// Contracts & Addresses
export const USDC_ADDRESS = PAYMENT_CONFIG.tokens.USDC.address;
export const AGENT_RECEIVER = PAYMENT_CONFIG.agentReceiver;

// x402 Services
export const AGENT_API_URL = '/api/agent'; // Internal API route

// Constants
export const DEFAULT_PAYMENT_AMOUNT = parseFloat(PAYMENT_CONFIG.defaultAmount);
export const PAYMENT_MEMO_PREFIX = "tpay-";

// Re-export chain for Wagmi
export { etherlinkTestnet as activeChain } from './customChain';
