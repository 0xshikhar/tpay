'use client';

import { usePrivy } from '@privy-io/react-auth';
import { useQuery } from '@tanstack/react-query';
import { Clock, CheckCircle, XCircle } from '@phosphor-icons/react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

export default function HistoryPage() {
    const { user, authenticated } = usePrivy();
    const walletAddress = user?.wallet?.address;

    const { data: history, isLoading } = useQuery({
        queryKey: ['history', walletAddress],
        queryFn: async () => {
            if (!walletAddress) return [];
            try {
                const res = await fetch(`/api/history?walletAddress=${encodeURIComponent(walletAddress)}`);
                if (!res.ok) {
                    console.error('History API error:', res.status);
                    toast.error('Failed to fetch history');
                    return [];
                }
                return res.json();
            } catch (err) {
                console.error('History API error:', err);
                toast.error('Failed to fetch history');
                return [];
            }
        },
        enabled: !!walletAddress && authenticated,
    });

    if (!authenticated) {
        return (
            <div className="flex min-h-screen items-center justify-center px-4">
                <div className="text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                        <Clock size={32} className="text-gray-400" />
                    </div>
                    <h2 className="text-xl font-semibold mb-2">Please connect your wallet</h2>
                    <p className="text-muted-foreground">Sign in to view your transaction history</p>
                </div>
            </div>
        );
    }

    const getLabel = (item: any) => {
        switch (item.type) {
            case 'send':
                return `Sent to ${item.metadata?.recipient || 'Unknown'}`;
            case 'receive':
                return `Received from ${item.metadata?.sender || 'Unknown'}`;
            case 'payment_link_created':
                return 'Payment link created';
            case 'scheduled_created':
                return 'Scheduled payment created';
            case 'scheduled_paused':
                return 'Scheduled payment paused';
            case 'scheduled_resumed':
                return 'Scheduled payment resumed';
            case 'scheduled_deleted':
                return 'Scheduled payment deleted';
            default:
                return 'Activity';
        }
    };

    const getAmountLabel = (item: any) => {
        if (!item.amount) return '—';
        const tokenSymbol = item.metadata?.tokenSymbol || item.metadata?.token || '';
        return `${item.amount}${tokenSymbol ? ` ${tokenSymbol}` : ''}`;
    };

    const getStatusStyles = (status?: string) => {
        if (status === 'completed' || status === 'active' || status === 'created') {
            return 'bg-green-100 text-green-600';
        }
        if (status === 'failed') {
            return 'bg-red-100 text-red-600';
        }
        if (status === 'paused') {
            return 'bg-amber-100 text-amber-600';
        }
        return 'bg-gray-100 text-gray-600';
    };

    const getStatusIcon = (status?: string) => {
        if (status === 'completed' || status === 'active' || status === 'created') {
            return <CheckCircle size={20} weight="fill" />;
        }
        if (status === 'failed') {
            return <XCircle size={20} weight="fill" />;
        }
        return <Clock size={20} />;
    };

    return (
        <div className="mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">Activity History</h1>
                <p className="text-muted-foreground">
                    View your recent sends, receives, links, and schedules.
                </p>
            </div>

            <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
                {isLoading ? (
                    <div className="p-8 text-center text-gray-500">Loading history...</div>
                ) : history && history.length > 0 ? (
                    <div className="divide-y">
                        {history.map((item: any) => (
                            <div key={item.id} className="p-4 hover:bg-gray-50 flex items-center justify-between transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getStatusStyles(item.status)}`}>
                                        {getStatusIcon(item.status)}
                                    </div>
                                    <div>
                                        <p className="font-medium">{getLabel(item)}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold">{getAmountLabel(item)}</p>
                                    <p className="text-xs text-muted-foreground capitalize">{item.status || 'recorded'}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="p-12 text-center text-muted-foreground">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                            <Clock size={32} className="text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900">No history yet</h3>
                        <p>Transactions will appear here once you start using cPay.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
