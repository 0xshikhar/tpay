'use client';

import { PaymentQR } from "@/components/payment/PaymentQR";
import { useAccount } from "wagmi";

export default function ReceivePage() {
    const { address } = useAccount();

    return (
        <div className="mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">Receive Money</h1>
                <p className="text-muted-foreground">
                    Share your QR code or address to receive payments.
                </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 items-start">
                <div className="space-y-6">
                    <div className="p-6 bg-white rounded-xl border shadow-sm">
                        {address ? (
                            <PaymentQR address={address} />
                        ) : (
                            <div className="text-center py-10">
                                <p>Please connect your wallet to view your QR code.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="p-6 bg-orange-50 rounded-xl border border-orange-100">
                        <h3 className="font-semibold text-orange-900 mb-2">Tips</h3>
                        <ul className="space-y-2 text-sm text-orange-800">
                            <li>• Ensure sender is on Cronos testnet Testnet</li>
                            <li>• You can receive USDC or TCRO</li>
                            <li>• Transactions are usually confirmed in seconds</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
