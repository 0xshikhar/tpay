'use client';

import { useState, useEffect } from 'react';
import { useAccount, useSendTransaction, useWaitForTransactionReceipt, useSwitchChain } from 'wagmi';
import { parseEther, parseUnits, encodeFunctionData } from 'viem';
import { toast } from 'sonner';
import {
    PaperPlaneTilt,
    CircleNotch,
    Warning,
    CheckCircle,
    Coffee,
    Lightning,
    Heart,
    Hamburger,
    ForkKnife,
    Gift
} from '@phosphor-icons/react';
import { CRONOS_TESTNET_CHAIN_ID, USDC_ADDRESS } from '@/lib/config';
import { PaymentSuccess } from './PaymentSuccess';
import { usePrivy } from '@privy-io/react-auth';
// Simple ERC20 Transfer ABI
const ERC20_ABI = [
    {
        name: 'transfer',
        type: 'function',
        stateMutability: 'nonpayable',
        inputs: [
            { name: 'to', type: 'address' },
            { name: 'amount', type: 'uint256' }
        ],
        outputs: [{ type: 'bool' }]
    }
];

// Presets
const DEFAULT_PAYMENT_AMOUNTS = [
    { label: 'Coffee', value: '1' }, // 1 USDC/TCRO
    { label: 'Lunch', value: '5' },
    { label: 'Dinner', value: '10' },
    { label: 'Premium', value: '25' },
    { label: 'Generous', value: '50' },
    { label: 'Supporter', value: '100' },
];

export const TX_STATUS = {
    IDLE: 'idle',
    CONFIRMING: 'confirming',
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    FAILED: 'failed',
};

interface PaymentFormProps {
    recipientAddress?: string;
    recipientName?: string;
    defaultAmount?: string;
    showRecipientInput?: boolean;
}

export function PaymentForm({
    recipientAddress = '',
    recipientName,
    defaultAmount,
    showRecipientInput = true,
}: PaymentFormProps) {
    const { address, chain } = useAccount();
    const { switchChain } = useSwitchChain();

    const [recipient, setRecipient] = useState(recipientAddress);
    const [amount, setAmount] = useState(defaultAmount || '1');
    const [customAmount, setCustomAmount] = useState('');
    const [message, setMessage] = useState('');
    const [txStatus, setTxStatus] = useState<string>(TX_STATUS.IDLE);
    const [mounted, setMounted] = useState(false);
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [useUSDC, setUseUSDC] = useState(true); // Default to USDC on Cronos
    const { user } = usePrivy();
    const walletAddress = user?.wallet?.address ?? address ?? null;

    const {
        sendTransaction,
        data: hash,
        isPending: isSending,
        error: sendError,
    } = useSendTransaction();

    const {
        isLoading: isConfirming,
        isSuccess: isConfirmed,
    } = useWaitForTransactionReceipt({
        hash,
    });

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (recipientAddress) {
            setRecipient(recipientAddress);
        }
    }, [recipientAddress]);

    useEffect(() => {
        if (isConfirmed && hash) {
            setTxStatus(TX_STATUS.CONFIRMED);
            setShowSuccessModal(true);

            const paymentAmount = customAmount || amount;

            if (walletAddress) {
                try {
                    fetch('/api/history', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            walletAddress,
                            type: 'send',
                            status: 'completed',
                            amount: paymentAmount,
                            tokenAddress: useUSDC ? USDC_ADDRESS : null,
                            chainId: chain?.id ?? CRONOS_TESTNET_CHAIN_ID,
                            recipient,
                            referenceId: hash,
                            metadata: {
                                tokenSymbol: useUSDC ? 'USDC' : 'TCRO',
                            },
                        }),
                    }).catch((err) => {
                        console.error('Failed to record history:', err);
                        toast.error('Failed to record payment history');
                    });
                } catch (err) {
                    console.error('Failed to record history:', err);
                    toast.error('Failed to record payment history');
                }
            }

            setTimeout(() => {
                setCustomAmount('');
                setMessage('');
                setTxStatus(TX_STATUS.IDLE);
            }, 5000);
        }
    }, [amount, chain?.id, customAmount, isConfirmed, hash, recipient, useUSDC, walletAddress]);

    useEffect(() => {
        if (sendError) {
            setTxStatus(TX_STATUS.FAILED);
            toast.error('Transaction failed. Please try again.');
            console.error(sendError);
        }
    }, [sendError]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!mounted || !address) {
            toast.error('Please connect your wallet');
            return;
        }

        if (!recipient.startsWith('0x')) {
            toast.error('Please enter a valid address');
            return;
        }

        const paymentAmount = customAmount || amount;
        if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
            toast.error('Please enter a valid amount');
            return;
        }

        // Check if on correct network
        if (chain?.id !== CRONOS_TESTNET_CHAIN_ID) {
            try {
                switchChain({ chainId: CRONOS_TESTNET_CHAIN_ID });
                toast.info(`Switching to Cronos Testnet...`);
                // Let the user switch manually if auto fails or just wait
            } catch {
                toast.error(`Please switch to Cronos Testnet to send payments`);
                return;
            }
        }

        // Tiny delay to ensure chain switch if it happened instantly
        setTimeout(() => handleSend(), 500);
    };

    const handleSend = async () => {
        const paymentAmount = customAmount || amount;

        setTxStatus(TX_STATUS.CONFIRMING);

        try {
            if (useUSDC) {
                // Send USDC
                const amountWei = parseUnits(paymentAmount, 6); // USDC 6 decimals usually, check contract
                const data = encodeFunctionData({
                    abi: ERC20_ABI,
                    functionName: 'transfer',
                    args: [recipient as `0x${string}`, amountWei]
                });

                sendTransaction({
                    to: USDC_ADDRESS as `0x${string}`,
                    data: data,
                });

            } else {
                // Send Native Token
                sendTransaction({
                    to: recipient as `0x${string}`,
                    value: parseEther(paymentAmount),
                });
            }

            setTxStatus(TX_STATUS.PENDING);
        } catch (e) {
            console.error(e);
            setTxStatus(TX_STATUS.FAILED);
        }
    };

    const isLoading = isSending || isConfirming;
    const isSuccess = txStatus === TX_STATUS.CONFIRMED;

    // Render utils
    const cn = (...classes: string[]) => classes.filter(Boolean).join(' ');

    return (
        <div className="w-full max-w-md mx-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Header */}
                <div className="text-center space-y-2">
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-orange-500 bg-clip-text text-transparent">
                        Send Payment
                    </h2>
                    {recipientName && (
                        <p className="text-muted-foreground">
                            to <span className="text-foreground font-medium">{recipientName}</span>
                        </p>
                    )}
                </div>

                {/* Recipient Input */}
                {showRecipientInput && (
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-muted-foreground">
                            Recipient Address
                        </label>
                        <input
                            type="text"
                            placeholder="0x..."
                            value={recipient}
                            onChange={(e) => setRecipient(e.target.value)}
                            className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:outline-none focus:border-orange-500 transition-colors"
                            required
                        />
                    </div>
                )}

                {/* Asset Selection Toggles */}
                <div className="flex gap-4 justify-center">
                    <button
                        type='button'
                        onClick={() => setUseUSDC(true)}
                        className={cn('px-4 py-2 rounded-full border text-sm font-medium transition-colors', useUSDC ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50')}
                    >
                        USDC
                    </button>
                    <button
                        type='button'
                        onClick={() => setUseUSDC(false)}
                        className={cn('px-4 py-2 rounded-full border text-sm font-medium transition-colors', !useUSDC ? 'bg-orange-600 text-white border-orange-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50')}
                    >
                        TCRO (Native)
                    </button>
                </div>

                {/* Amount Selection */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                        Amount ({useUSDC ? 'USDC' : 'TCRO'})
                    </label>

                    {/* Preset Amounts */}
                    <div className="grid grid-cols-3 gap-2">
                        {DEFAULT_PAYMENT_AMOUNTS.slice(0, 6).map((preset) => (
                            <button
                                key={preset.value}
                                type="button"
                                onClick={() => {
                                    setAmount(preset.value);
                                    setCustomAmount('');
                                }}
                                className={cn(
                                    "p-3 rounded-lg border transition-all",
                                    "hover:border-orange-500 hover:shadow-md",
                                    amount === preset.value && !customAmount
                                        ? "border-orange-500 bg-orange-50 shadow-md"
                                        : "border-gray-200 bg-white"
                                )}
                            >
                                <div className="flex items-center justify-center mb-1">
                                    {preset.label.includes('Coffee') && <Coffee weight="duotone" size={24} className="text-orange-500" />}
                                    {preset.label.includes('Lunch') && <Hamburger weight="duotone" size={24} className="text-orange-500" />}
                                    {preset.label.includes('Dinner') && <ForkKnife weight="duotone" size={24} className="text-orange-500" />}
                                    {preset.label.includes('Premium') && <Lightning weight="duotone" size={24} className="text-orange-500" />}
                                    {preset.label.includes('Generous') && <Gift weight="duotone" size={24} className="text-orange-500" />}
                                    {preset.label.includes('Supporter') && <Heart weight="duotone" size={24} className="text-orange-500" />}
                                </div>
                                <div className="text-sm font-semibold text-gray-900">{preset.value}</div>
                            </button>
                        ))}
                    </div>

                    {/* Custom Amount */}
                    <input
                        type="number"
                        placeholder="Custom amount"
                        value={customAmount}
                        onChange={(e) => setCustomAmount(e.target.value)}
                        step="0.0001"
                        min="0.0001"
                        className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:outline-none focus:border-orange-500 transition-colors"
                    />
                </div>

                {/* Optional Message */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">
                        Message (Optional)
                    </label>
                    <textarea
                        placeholder="Add a note..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={2}
                        className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:outline-none focus:border-orange-500 transition-colors resize-none"
                    />
                </div>

                {/* Transaction Status */}
                {txStatus !== TX_STATUS.IDLE && (
                    <div className={cn(
                        "p-4 rounded-lg flex items-start gap-3",
                        isSuccess ? "bg-green-50 text-green-600" :
                            txStatus === TX_STATUS.FAILED ? "bg-red-50 text-red-600" :
                                "bg-orange-50 text-orange-600"
                    )}>
                        {txStatus === TX_STATUS.CONFIRMING && <CircleNotch weight="regular" size={20} className="animate-spin mt-0.5" />}
                        {txStatus === TX_STATUS.PENDING && <CircleNotch weight="regular" size={20} className="animate-spin mt-0.5" />}
                        {isSuccess && <CheckCircle weight="fill" size={20} className="mt-0.5" />}
                        {txStatus === TX_STATUS.FAILED && <Warning weight="fill" size={20} className="mt-0.5" />}

                        <div className="flex-1">
                            <div className="font-medium">
                                {txStatus === TX_STATUS.CONFIRMING && 'Confirming...'}
                                {txStatus === TX_STATUS.PENDING && 'Transaction pending...'}
                                {isSuccess && 'Payment sent!'}
                                {txStatus === TX_STATUS.FAILED && 'Transaction failed'}
                            </div>
                            {hash && (
                                <a
                                    href={`https://explorer.testnet.cronos.org/testnet/tx/${hash}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm underline hover:no-underline mt-1 block"
                                >
                                    View on Explorer →
                                </a>
                            )}
                        </div>
                    </div>
                )}

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={!mounted || isLoading || !address || isSuccess}
                    className={cn(
                        "w-full py-3 px-4 rounded-lg font-medium transition-all",
                        "flex items-center justify-center gap-2",
                        "bg-gradient-to-r from-orange-600 to-orange-500",
                        "text-white",
                        "hover:shadow-lg hover:scale-[1.02]",
                        "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                    )}
                >
                    {isLoading ? (
                        <>
                            <CircleNotch weight="regular" size={20} className="animate-spin" />
                            <span>Processing...</span>
                        </>
                    ) : isSuccess ? (
                        <>
                            <CheckCircle weight="fill" size={20} />
                            <span>Sent!</span>
                        </>
                    ) : (
                        <>
                            <PaperPlaneTilt weight="regular" size={20} />
                            <span>Send Payment</span>
                        </>
                    )}
                </button>
            </form>

            {/* Payment Success Modal */}
            <PaymentSuccess
                isOpen={showSuccessModal}
                onClose={() => setShowSuccessModal(false)}
                amount={customAmount || amount}
                recipient={recipient}
                recipientName={recipientName}
                txHash={hash}
            />
        </div>
    );
}
