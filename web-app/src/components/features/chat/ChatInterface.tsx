'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PaperPlaneRight, Robot, User, Sparkle, CurrencyCircleDollar } from '@phosphor-icons/react';
import { usePrivy } from '@privy-io/react-auth';
import { toast } from 'sonner';
import { useAccount, useSignTypedData } from 'wagmi';
import { CRONOS_TESTNET_CHAIN_ID } from '@/lib/config';

type ChatRole = 'user' | 'assistant';
type ChatMode = 'free' | 'pro';

type PaymentRequired = {
    accepts: Array<{
        asset: string;
        maxAmountRequired: string;
        payTo: string;
    }>;
    error?: string;
};

export function ChatInterface() {
    const { authenticated, user } = usePrivy();
    const { address } = useAccount();
    const { signTypedDataAsync } = useSignTypedData();
    const [messages, setMessages] = useState<Array<{ id: string; role: ChatRole; content: string }>>([
        {
            id: 'welcome',
            role: 'assistant',
            content: "Welcome! I'm your AI payment assistant. Ask me anything about Cronos and payments.",
        },
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [paymentRequired, setPaymentRequired] = useState<PaymentRequired | null>(null);
    const [pendingRequest, setPendingRequest] = useState<{ messages: Array<{ role: ChatRole; content: string }>; mode: ChatMode } | null>(null);
    const [isPaying, setIsPaying] = useState(false);
    const walletAddress = user?.wallet?.address ?? address ?? null;

    const quickActions = [
        { label: "What's the weather?", mode: 'free' as const },
        { label: 'Tell me about Cronos', mode: 'free' as const },
        { label: 'Explain x402 payments', mode: 'free' as const },
        { label: 'Pro Analysis (Paid)', mode: 'pro' as const },
    ];

    const formattedAmount = useMemo(() => {
        const value = paymentRequired?.accepts?.[0]?.maxAmountRequired;
        if (!value) return null;
        const numeric = Number(value);
        if (!Number.isFinite(numeric)) return value;
        const amount = numeric / 1_000_000;
        return amount.toFixed(4).replace(/\.?0+$/, '');
    }, [paymentRequired]);

    const requestChat = async (
        payload: { messages: Array<{ role: ChatRole; content: string }>; mode: ChatMode },
        paymentHeader?: string
    ) => {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(paymentHeader ? { 'X-PAYMENT': paymentHeader } : {}),
            },
            body: JSON.stringify(payload),
        });

        if (res.status === 402) {
            const data = await res.json();
            setPaymentRequired(data);
            toast.info('Payment required to continue');
            return;
        }

        if (!res.ok) {
            const errorText = await res.text();
            toast.error(errorText || 'Chat request failed');
            return;
        }

        const data = await res.json();
        const assistantMessage = {
            id: crypto.randomUUID(),
            role: 'assistant' as const,
            content: data.answer || 'No response available.',
        };
        setMessages(prev => [...prev, assistantMessage]);
    };

    const send = async (text: string, mode: ChatMode = 'free') => {
        const trimmed = text.trim();
        if (!trimmed) return;

        const userMessage = { id: crypto.randomUUID(), role: 'user' as const, content: trimmed };
        const nextMessages = [...messages, userMessage];
        setMessages(nextMessages);
        setIsLoading(true);
        setPaymentRequired(null);

        try {
            const payload = {
                messages: nextMessages.map(m => ({ role: m.role, content: m.content })),
                mode,
            };
            setPendingRequest(payload);
            await requestChat(payload);
        } catch (error) {
            console.error(error);
            toast.error('Failed to get response');
        } finally {
            setIsLoading(false);
        }
    };

    const handlePayment = async () => {
        if (!paymentRequired || !pendingRequest) return;
        if (!walletAddress) {
            toast.error('Please connect your wallet');
            return;
        }

        const paymentInfo = paymentRequired.accepts?.[0];
        if (!paymentInfo) {
            toast.error('Payment details missing');
            return;
        }

        setIsPaying(true);
        try {
            const nonce = '0x' + Array.from(crypto.getRandomValues(new Uint8Array(32)))
                .map(byte => byte.toString(16).padStart(2, '0')).join('');
            const validAfter = '0';
            const validBefore = Math.floor(Date.now() / 1000 + 3600).toString();

            const authorization = {
                from: walletAddress,
                to: paymentInfo.payTo,
                value: paymentInfo.maxAmountRequired,
                validAfter,
                validBefore,
                nonce,
            };

            const domain = {
                name: 'USDC',
                version: '2',
                chainId: CRONOS_TESTNET_CHAIN_ID,
                verifyingContract: paymentInfo.asset as `0x${string}`,
            };

            const types = {
                TransferWithAuthorization: [
                    { name: 'from', type: 'address' },
                    { name: 'to', type: 'address' },
                    { name: 'value', type: 'uint256' },
                    { name: 'validAfter', type: 'uint256' },
                    { name: 'validBefore', type: 'uint256' },
                    { name: 'nonce', type: 'bytes32' },
                ],
            };

            const signature = await signTypedDataAsync({
                domain,
                types,
                primaryType: 'TransferWithAuthorization',
                message: {
                    from: authorization.from as `0x${string}`,
                    to: authorization.to as `0x${string}`,
                    value: BigInt(authorization.value),
                    validAfter: BigInt(authorization.validAfter),
                    validBefore: BigInt(authorization.validBefore),
                    nonce: authorization.nonce as `0x${string}`,
                },
            });

            const paymentPayload = {
                x402Version: 1,
                scheme: 'exact',
                network: 'cronos-testnet',
                payload: {
                    signature,
                    authorization,
                },
            };

            const paymentHeader = btoa(JSON.stringify(paymentPayload));
            await requestChat(pendingRequest, paymentHeader);
            setPaymentRequired(null);
        } catch (error) {
            console.error(error);
            toast.error('Payment failed. Please try again.');
        } finally {
            setIsPaying(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const text = input;
        setInput('');
        await send(text, 'free');
    };

    return (
        <div className="flex flex-col bg-white rounded-2xl border border-border shadow-sm overflow-hidden min-h-[360px] sm:min-h-[420px] lg:h-[calc(100vh-140px)]">
            <div className="flex items-center gap-3 px-4 py-3 sm:p-4 border-b border-border bg-gray-50/50">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                    <Robot size={24} weight="duotone" />
                </div>
                <div>
                    <h3 className="font-semibold text-foreground">Payment Assistant</h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        Online • Powered by x402
                    </p>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6">
                {messages.map((m) => (
                    <div key={m.id} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                        <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center flex-shrink-0 ${m.role === 'user' ? 'bg-gray-200' :
                            'bg-orange-100 text-orange-600'
                            }`}>
                            {m.role === 'user' ? <User size={16} /> : <Sparkle size={16} weight="fill" />}
                        </div>
                        <div className={`p-4 rounded-2xl max-w-[92%] sm:max-w-[80%] text-sm leading-relaxed ${m.role === 'user'
                            ? 'bg-gray-900 text-white rounded-tr-none'
                            : 'bg-gray-100 text-foreground rounded-tl-none border border-gray-200'
                            }`}>
                            {m.content}
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex gap-4">
                        <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                            <Sparkle size={16} weight="fill" />
                        </div>
                        <div className="flex gap-1 items-center p-4 bg-gray-50 rounded-2xl rounded-tl-none border border-gray-100">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                        </div>
                    </div>
                )}
            </div>

            <div className="px-4 py-3 sm:p-4 border-t border-border bg-white">
                <div className="flex flex-wrap gap-2 mb-3 sm:mb-4 sm:flex-nowrap sm:overflow-x-auto sm:pb-2 sm:scrollbar-hide">
                    {quickActions.map((action) => (
                        <button
                            key={action.label}
                            onClick={() => send(action.label, action.mode)}
                            className="px-2.5 sm:px-3 py-1 rounded-full bg-gray-50 border border-gray-200 text-[11px] sm:text-xs font-medium text-gray-600 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 transition-colors whitespace-nowrap"
                            disabled={isLoading || isPaying}
                        >
                            {action.label}
                        </button>
                    ))}
                </div>
                {paymentRequired && (
                    <div className="mb-3 sm:mb-4 rounded-xl border border-orange-200 bg-orange-50 p-4">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <CurrencyCircleDollar size={22} className="text-orange-600" weight="duotone" />
                                <div>
                                    <p className="text-sm font-semibold text-orange-900">Payment required</p>
                                    <p className="text-xs text-orange-700">
                                        {formattedAmount ? `${formattedAmount} USDC` : 'A small USDC payment'} to unlock this response
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPaymentRequired(null)}
                                    disabled={isPaying}
                                    className="border-orange-300 text-orange-700 hover:bg-orange-100"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={handlePayment}
                                    disabled={isPaying}
                                    className="bg-orange-600 hover:bg-orange-700 text-white"
                                >
                                    {isPaying ? 'Processing...' : 'Pay & Continue'}
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
                <form onSubmit={handleSubmit} className="relative">
                    <Input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask anything about payments..."
                        className="pr-12 py-4 sm:py-6 rounded-xl bg-gray-50 border-gray-200 focus:bg-white transition-all shadow-sm"
                        disabled={isLoading || isPaying || !authenticated}
                    />
                    <Button
                        type="submit"
                        disabled={isLoading || isPaying || !authenticated || !input.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0 rounded-lg bg-orange-500 hover:bg-orange-600 text-white"
                    >
                        <PaperPlaneRight weight="fill" size={16} />
                    </Button>
                </form>
                <p className="text-center text-xs text-muted-foreground mt-3">
                    AI can make mistakes. Double check transaction details.
                </p>
            </div>
        </div>
    );
}
