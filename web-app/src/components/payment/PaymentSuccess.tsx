import { CheckCircle, X } from '@phosphor-icons/react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { etherlinkTestnet } from '@/lib/customChain';

interface PaymentSuccessProps {
    isOpen: boolean;
    onClose: () => void;
    amount: string;
    recipient: string;
    recipientName?: string;
    txHash?: string;
}

export function PaymentSuccess({
    isOpen,
    onClose,
    amount,
    recipient,
    recipientName,
    txHash,
}: PaymentSuccessProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted || !isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative w-full max-w-md bg-white rounded-2xl shadow-xl p-6 transform transition-all scale-100 animate-in zoom-in-95 duration-200">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                >
                    <X size={20} />
                </button>

                <div className="flex flex-col items-center text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-2">
                        <CheckCircle size={32} weight="fill" />
                    </div>

                    <h3 className="text-2xl font-bold text-gray-900">Payment Sent!</h3>

                    <div className="space-y-1">
                        <p className="text-muted-foreground">You successfully sent</p>
                        <p className="text-3xl font-bold text-blue-600">{amount} USDC</p>
                        <p className="text-sm text-muted-foreground">
                            to <span className="font-medium text-gray-900">{recipientName || `${recipient.slice(0, 6)}...${recipient.slice(-4)}`}</span>
                        </p>
                    </div>

                    <div className="w-full p-4 bg-gray-50 rounded-xl space-y-2 text-sm mt-4">
                        <div className="flex justify-between text-gray-500">
                            <span>Status</span>
                            <span className="font-medium text-green-600">Completed</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                            <span>Network</span>
                            <span className="font-medium text-gray-900">Etherlink Shadownet</span>
                        </div>
                        {txHash && (
                            <div className="pt-2 border-t border-gray-200 mt-2">
                                <a
                                    href={`${etherlinkTestnet.blockExplorers.default.url}/tx/${txHash}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:underline block text-center"
                                >
                                    View Transaction
                                </a>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={onClose}
                        className="w-full py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition-colors mt-2"
                    >
                        Done
                    </button>
                </div>
            </div>
        </div>,
        document.body
    );
}
