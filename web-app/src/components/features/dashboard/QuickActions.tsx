'use client';

import { Button } from '@/components/ui/button';
import { ArrowUpRight, ArrowDownLeft, Bot } from 'lucide-react';
import Link from 'next/link';

export function QuickActions() {
    return (
        <div className="glass rounded-2xl p-6 col-span-12 md:col-span-4 row-span-2">
            <p className="text-sm text-muted-foreground font-mono mb-6">QUICK ACTIONS</p>

            <div className="space-y-3">
                <Button
                    className="w-full justify-start gap-3 h-14 glass-hover bg-gradient-to-r from-cyan-500/20 to-purple-500/20 border-0"
                    variant="outline"
                >
                    <div className="p-2 rounded-lg bg-gradient-to-br from-cyan-500 to-cyan-600">
                        <ArrowUpRight className="h-5 w-5" />
                    </div>
                    <span className="font-semibold">Send</span>
                </Button>

                <Button
                    className="w-full justify-start gap-3 h-14 glass-hover"
                    variant="outline"
                >
                    <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600">
                        <ArrowDownLeft className="h-5 w-5" />
                    </div>
                    <span className="font-semibold">Receive</span>
                </Button>

                <Link href="/agents">
                    <Button
                        className="w-full justify-start gap-3 h-14 glass-hover"
                        variant="outline"
                    >
                        <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600">
                            <Bot className="h-5 w-5" />
                        </div>
                        <span className="font-semibold">Pay Agent</span>
                    </Button>
                </Link>
            </div>

            {/* Network Status */}
            <div className="mt-6 glass rounded-lg p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-sm font-medium">Cronos Mainnet</span>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono">25ms</span>
                </div>
            </div>
        </div>
    );
}
