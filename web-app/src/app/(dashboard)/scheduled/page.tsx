'use client';

import {
    CalendarCheck,
    Plus,
    Trash,
    Play,
    Pause
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { usePrivy } from '@privy-io/react-auth';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

type ScheduledPayment = {
    id: string;
    label: string;
    recipient: string;
    amount: string;
    frequency: string;
    nextRunAt: string;
    status: string;
};

export default function ScheduledPage() {
    const { user, authenticated } = usePrivy();
    const queryClient = useQueryClient();
    const walletAddress = user?.wallet?.address;
    const [label, setLabel] = useState('');
    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState('');
    const [frequency, setFrequency] = useState('monthly');
    const [nextRunAt, setNextRunAt] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['scheduled', walletAddress],
        queryFn: async () => {
            if (!walletAddress) return { payments: [] };
            const res = await fetch(`/api/scheduled?walletAddress=${encodeURIComponent(walletAddress)}`);
            if (!res.ok) {
                throw new Error('Failed to fetch scheduled payments');
            }
            return res.json();
        },
        enabled: !!walletAddress && authenticated,
    });

    const payments: ScheduledPayment[] = data?.payments ?? [];

    const createMutation = useMutation({
        mutationFn: async () => {
            if (!walletAddress) throw new Error('Wallet address missing');
            if (!label || !recipient || !amount || !nextRunAt) {
                throw new Error('Please fill in all fields');
            }
            const res = await fetch('/api/scheduled', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    walletAddress,
                    label,
                    recipient,
                    amount,
                    frequency,
                    nextDue: new Date(nextRunAt).toISOString(),
                }),
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || 'Failed to create schedule');
            }

            return res.json();
        },
        onSuccess: () => {
            toast.success('Scheduled payment created');
            setLabel('');
            setRecipient('');
            setAmount('');
            setFrequency('monthly');
            setNextRunAt('');
            queryClient.invalidateQueries({ queryKey: ['scheduled', walletAddress] });
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    const toggleMutation = useMutation({
        mutationFn: async ({ id, status }: { id: string; status: string }) => {
            if (!walletAddress) throw new Error('Wallet address missing');
            const res = await fetch('/api/scheduled', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status, walletAddress }),
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || 'Failed to update schedule');
            }
            return res.json();
        },
        onSuccess: () => {
            toast.success('Status updated');
            queryClient.invalidateQueries({ queryKey: ['scheduled', walletAddress] });
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (id: string) => {
            if (!walletAddress) throw new Error('Wallet address missing');
            const res = await fetch(`/api/scheduled?id=${encodeURIComponent(id)}&walletAddress=${encodeURIComponent(walletAddress)}`, {
                method: 'DELETE',
            });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || 'Failed to delete schedule');
            }
            return res.json();
        },
        onSuccess: () => {
            toast.success('Scheduled payment deleted');
            queryClient.invalidateQueries({ queryKey: ['scheduled', walletAddress] });
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    const handleCreate = (event?: React.FormEvent) => {
        event?.preventDefault();
        if (!authenticated) {
            toast.error('Please connect your wallet');
            return;
        }
        createMutation.mutate();
    };

    const toggleStatus = (payment: ScheduledPayment) => {
        const nextStatus = payment.status === 'active' ? 'paused' : 'active';
        toggleMutation.mutate({ id: payment.id, status: nextStatus });
    };

    const handleDelete = (id: string) => {
        deleteMutation.mutate(id);
    };

    return (
        <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Scheduled Payments</h1>
                    <p className="text-muted-foreground">Automate recurring transfers for salaries, subscriptions, and more.</p>
                </div>
            </div>

            <div className="grid gap-6">
                <form onSubmit={handleCreate} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold">Create Schedule</h2>
                        <Button type="submit" className="gap-2 bg-orange-600 hover:bg-orange-700 text-white" disabled={createMutation.isPending}>
                            <Plus size={16} />
                            {createMutation.isPending ? 'Creating...' : 'Save Schedule'}
                        </Button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">Label</label>
                            <input
                                value={label}
                                onChange={(event) => setLabel(event.target.value)}
                                placeholder="Subscription"
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:outline-none focus:border-orange-500 transition-colors"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">Recipient</label>
                            <input
                                value={recipient}
                                onChange={(event) => setRecipient(event.target.value)}
                                placeholder="0x..."
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:outline-none focus:border-orange-500 transition-colors font-mono text-sm"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">Amount (USDC)</label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={amount}
                                onChange={(event) => setAmount(event.target.value)}
                                placeholder="10"
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:outline-none focus:border-orange-500 transition-colors"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">Frequency</label>
                            <select
                                value={frequency}
                                onChange={(event) => setFrequency(event.target.value)}
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:outline-none focus:border-orange-500 transition-colors"
                            >
                                <option value="weekly">Weekly</option>
                                <option value="biweekly">Biweekly</option>
                                <option value="monthly">Monthly</option>
                                <option value="quarterly">Quarterly</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">Next Run</label>
                            <input
                                type="date"
                                value={nextRunAt}
                                onChange={(event) => setNextRunAt(event.target.value)}
                                className="w-full px-4 py-3 rounded-lg bg-white border border-gray-200 focus:outline-none focus:border-orange-500 transition-colors"
                                required
                            />
                        </div>
                    </div>
                </form>

                <div className="grid gap-4">
                    {isLoading ? (
                        <div className="p-8 text-center text-gray-500 bg-white rounded-xl border border-gray-200 shadow-sm">
                            Loading schedules...
                        </div>
                    ) : payments.length > 0 ? (
                        payments.map((payment) => (
                            <div key={payment.id} className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                                <div className="flex items-center gap-4 w-full md:w-auto">
                                    <div className="p-3 bg-orange-50 rounded-lg text-orange-600">
                                        <CalendarCheck size={24} weight="duotone" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-foreground">{payment.label}</h3>
                                        <p className="text-sm text-muted-foreground">{payment.amount} USDC • {payment.frequency}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                                    <div className="text-right">
                                        <p className="text-xs text-muted-foreground uppercase tracking-wide">Next Due</p>
                                        <p className="font-medium text-foreground">
                                            {new Date(payment.nextRunAt).toLocaleDateString()}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="ghost"
                                            className={payment.status === 'active' ? "text-green-600 hover:text-green-700 hover:bg-green-50" : "text-amber-600 hover:text-amber-700 hover:bg-amber-50"}
                                            onClick={() => toggleStatus(payment)}
                                        >
                                            {payment.status === 'active' ? <Pause size={18} /> : <Play size={18} />}
                                            <span className="ml-1 md:hidden">{payment.status === 'active' ? 'Pause' : 'Resume'}</span>
                                        </Button>
                                        <Button size="sm" variant="ghost" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(payment.id)}>
                                            <Trash size={18} />
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="p-12 text-center text-muted-foreground bg-gray-50 rounded-xl border border-dashed border-gray-300">
                            <CalendarCheck size={48} className="mx-auto mb-4 text-gray-300" weight="duotone" />
                            <p>No active schedules.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
