'use client';

import { ChatInterface } from '@/components/features/chat/ChatInterface';
import { usePrivy } from '@privy-io/react-auth';
import { Copy } from '@phosphor-icons/react';

export default function DashboardPage() {
    const { user } = usePrivy();
    const address = user?.wallet?.address;

    return (
        <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl sm:text-3xl font-bold">Welcome back</h1>
                    <p className="text-muted-foreground text-sm sm:text-base">
                        Manage your payments and interact with your assistant.
                    </p>
                </div>

                {address && (
                    <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-white border border-border rounded-full shadow-sm">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-xs font-mono text-muted-foreground">
                            {address.slice(0, 6)}...{address.slice(-4)}
                        </span>
                        <button className="text-gray-400 hover:text-foreground">
                            <Copy size={14} />
                        </button>
                    </div>
                )}
            </div>

            <div className="grid gap-5 sm:gap-6 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-8 min-w-0">
                    <ChatInterface />
                </div>

                <div className="lg:col-span-4 min-w-0 space-y-5 sm:space-y-6">
                    <div className="rounded-2xl border border-border bg-white p-5 sm:p-6 shadow-sm">
                        <h3 className="font-semibold mb-4 text-sm uppercase tracking-wide text-muted-foreground">Wallet Balance</h3>
                        <div className="mb-2">
                            <span className="text-2xl sm:text-3xl font-bold">$1,234.56</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
                            <span>+2.5%</span>
                            <span className="text-muted-foreground font-normal">vs last week</span>
                        </div>

                        <div className="mt-5 sm:mt-6 space-y-3">
                            <div className="flex justify-between items-center p-2.5 sm:p-3 bg-gray-50 rounded-xl">
                                <span className="font-medium text-xs sm:text-sm">CRO</span>
                                <span className="font-bold text-xs sm:text-sm">450.00</span>
                            </div>
                            <div className="flex justify-between items-center p-2.5 sm:p-3 bg-gray-50 rounded-xl">
                                <span className="font-medium text-xs sm:text-sm">USDC</span>
                                <span className="font-bold text-xs sm:text-sm">784.56</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-orange-500 to-red-500 p-5 sm:p-6 rounded-2xl text-white shadow-lg shadow-orange-500/20">
                        <h3 className="font-bold text-base sm:text-lg mb-2">Upgrade to Pro</h3>
                        <p className="text-orange-100 text-xs sm:text-sm mb-4">Get unlimited AI analysis and priority transaction processing.</p>
                        <button className="w-full py-2.5 sm:py-2 bg-white text-orange-600 font-bold rounded-xl text-sm hover:bg-orange-50 transition-colors">
                            View Plans
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
