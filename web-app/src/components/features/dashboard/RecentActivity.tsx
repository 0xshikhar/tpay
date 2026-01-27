'use client';

import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';
import Link from 'next/link';

const recentTxs = [
    {
        id: 1,
        type: 'Received',
        amount: '+25.5 USDC',
        status: 'completed',
        time: '2 min ago',
        hash: '0x1234...5678',
    },
    {
        id: 2,
        type: 'Agent Payment',
        amount: '-0.01 CRO',
        status: 'completed',
        time: '1 hour ago',
        hash: '0xabcd...efgh',
    },
    {
        id: 3,
        type: 'Sent',
        amount: '-10.0 USDC',
        status: 'pending',
        time: '3 hours ago',
        hash: '0x9876...4321',
    },
];

export function RecentActivity() {
    return (
        <div className="glass rounded-2xl p-6 col-span-12 md:col-span-6 row-span-2">
            <div className="flex items-center justify-between mb-6">
                <p className="text-sm text-muted-foreground font-mono">RECENT ACTIVITY</p>
                <Link
                    href="/transactions"
                    className="text-xs text-cyan-500 hover:text-cyan-400 transition-colors font-mono"
                >
                    View All
                </Link>
            </div>

            <div className="space-y-3">
                {recentTxs.map((tx) => (
                    <div
                        key={tx.id}
                        className="glass rounded-lg p-4 glass-hover cursor-pointer"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium">{tx.type}</span>
                                    <Badge
                                        variant={tx.status === 'completed' ? 'secondary' : 'outline'}
                                        className={tx.status === 'completed' ? 'bg-green-500/20 text-green-500' : ''}
                                    >
                                        {tx.status}
                                    </Badge>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-muted-foreground font-mono">{tx.time}</span>
                                    <a
                                        href={`https://explorer.cronos.org/tx/${tx.hash}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-muted-foreground hover:text-white font-mono flex items-center gap-1"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        {tx.hash}
                                        <ExternalLink className="h-3 w-3" />
                                    </a>
                                </div>
                            </div>
                            <span
                                className={`font-bold ${tx.amount.startsWith('+') ? 'text-green-500' : 'text-white'
                                    }`}
                            >
                                {tx.amount}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
