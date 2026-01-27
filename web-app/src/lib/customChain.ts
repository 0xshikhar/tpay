import { Chain } from 'wagmi/chains';

// etherlink 
// Parameter	Value
// Network Name	Etherlink Shadownet Testnet
// EVM version	Osaka
// RPC Endpoint	https://node.shadownet.etherlink.comcopy icon
// Block Explorer URL	https://shadownet.explorer.etherlink.com
// Faucet	https://shadownet.faucet.etherlink.com/
// Websocket Endpoint	Not yet publicly available; see Getting updates with WebSockets
// Relay Endpoint	https://relay.shadownet.etherlink.comcopy icon
// Tezos Smart Rollup address	sr19fM...dzvgcopy icon
// Chain ID	127823
// Currency Symbol (native token)	XTZ
// Native token decimals	18
// Etherlink smart rollup snapshots	https://snapshots.tzinit.org/etherlink-shadownet
// Etherlink EVM node snapshots	https://snapshotter-sandbox.nomadic-labs.eu
// Pre-images	https://snapshots.tzinit.org/etherlink-shadownet/wasm_2_0_0
// Genesis date	28 August 2025
// Wallet Derivation Path	m/44'/60'/0'/0

export const etherlinkTestnet = {
    id: 127823,
    name: 'Etherlink Shadownet Testnet',
    nativeCurrency: {
        decimals: 18,
        name: 'XTZ',
        symbol: 'XTZ',
    },
    rpcUrls: {
        default: { http: ['https://node.shadownet.etherlink.com'] },
        public: { http: ['https://node.shadownet.etherlink.com'] },
    },
    blockExplorers: {
        default: {
            name: 'Etherlink Shadownet Explorer',
            url: 'https://shadownet.explorer.etherlink.com',
            apiUrl: 'https://shadownet.explorer.etherlink.com/api',
        },
    },
    testnet: true,
} as const satisfies Chain;

