import { useState } from 'react';
import { PaymentForm } from '../payment/PaymentForm';
import { PAYMENT_CONFIG } from '@/config/payment';
import { toast } from 'sonner';

export function ChatInterface() {
    const [messages, setMessages] = useState<{ role: string, content: string }[]>([
        { role: 'system', content: 'Welcome to tpay Agent. Ask me anything! Type "pro" for premium analysis.' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [paymentRequired, setPaymentRequired] = useState(false);
    const [pendingPrompt, setPendingPrompt] = useState('');

    const handleSubmit = async (e?: React.FormEvent, paymentHash?: string) => {
        if (e) e.preventDefault();

        const prompt = pendingPrompt || input;
        if (!prompt && !paymentHash) return;

        // Add user message if coming from input
        if (!paymentHash && input) {
            setMessages(prev => [...prev, { role: 'user', content: input }]);
            setInput('');
        }

        setIsLoading(true);
        setPaymentRequired(false);

        try {
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (paymentHash) {
                headers['x-payment'] = paymentHash;
            }

            const res = await fetch('/api/agent', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    messages: [...messages, { role: 'user', content: prompt }]
                }),
            });

            if (res.status === 402) {
                setPaymentRequired(true);
                setPendingPrompt(prompt);
                toast.error("Payment Required to access Pro Agent");
                return;
            }

            const data = await res.json();
            setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
            setPendingPrompt('');
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch response");
        } finally {
            setIsLoading(false);
        }
    };

    const handlePaymentSuccess = (hash: string) => {
        toast.success("Payment Received! Unlocking Agent...");
        // Retry the request with the hash
        handleSubmit(undefined, hash);
    };

    return (
        <div className="flex flex-col h-[600px] border rounded-xl overflow-hidden bg-gray-50">
            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((m, i) => (
                    <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-lg ${m.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border text-gray-800'
                            }`}>
                            <p className="whitespace-pre-wrap">{m.content}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Payment Modal / Overlay */}
            {paymentRequired && (
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-10">
                    <div className="bg-white p-6 rounded-xl w-full max-w-md m-4 relative">
                        <button
                            onClick={() => setPaymentRequired(false)}
                            className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                        >
                            ✕
                        </button>
                        <h3 className="text-xl font-bold mb-4 text-center">Unlock Pro Agent</h3>
                        <p className="text-center text-gray-600 mb-4">
                            This query requires a micropayment of {PAYMENT_CONFIG.defaultAmount} USDC/XTZ.
                        </p>
                        <PaymentForm
                            recipientAddress={PAYMENT_CONFIG.agentReceiver}
                            recipientName="tpay Agent"
                            defaultAmount={PAYMENT_CONFIG.defaultAmount}
                            showRecipientInput={false}
                            onTxSuccess={handlePaymentSuccess}
                        />
                    </div>
                </div>
            )}

            {/* Input Area */}
            <form onSubmit={handleSubmit} className="p-4 bg-white border-t flex gap-2">
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask something... (Type 'pro' for paid demo)"
                    className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={isLoading}
                />
                <button
                    type="submit"
                    disabled={isLoading || !input}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {isLoading ? '...' : 'Send'}
                </button>
            </form>
        </div>
    );
}
