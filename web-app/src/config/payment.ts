
export const PAYMENT_CONFIG = {
    tokens: {
        USDC: {
            address: '0x064D92070D7C94828f09C762E484F2e2265400', // Etherlink Shadownet USDC
            decimals: 6,
            symbol: 'USDC',
            name: 'USD Coin',
        },
        XTZ: {
            address: '0x0000000000000000000000000000000000000000', // Native Token
            decimals: 18,
            symbol: 'XTZ',
            name: 'Tezos',
        },
    },
    agentReceiver: '0x5F2C5F40316335EC4743C3A270f80e9aE0d908C5', // Replace with your wallet or generate one
    defaultAmount: '0.1',
};
