'use client';

import { PaymentForm } from "@/components/payment/PaymentForm";

export default function SendPage() {
    return (
        <div className="mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">Send Money</h1>
                <p className="text-muted-foreground">
                    Send USDC or Cronos tokens instantly to anyone.
                </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 items-start">
                <div className="space-y-6">
                    <div className="p-6 bg-white rounded-xl border shadow-sm">
                        <PaymentForm />
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="p-6 bg-orange-50 rounded-xl border border-orange-100">
                        <h3 className="font-semibold text-orange-900 mb-2">Why use cPay?</h3>
                        <ul className="space-y-2 text-sm text-orange-800">
                            <li>• Instant transactions on Cronos testnet</li>
                            <li>• Pay with USDC or TCRO</li>
                            <li>• Powered by AA (Account Abstraction) compatibility</li>
                            <li>• Secure and non-custodial</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
