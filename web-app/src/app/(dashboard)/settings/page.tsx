'use client';

import { Shield, CreditCard, Bell, CaretRight, At } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { toast } from 'sonner';
import { useCpayUser } from '@/hooks/useCpayUser';

export default function SettingsPage() {
    const queryClient = useQueryClient();
    const [isEditingHandle, setIsEditingHandle] = useState(false);
    const [newHandle, setNewHandle] = useState('');

    const { walletAddress, handle, hasHandle, isLoading } = useCpayUser();

    // Mutation to claim handle
    const claimHandleMutation = useMutation({
        mutationFn: async (handle: string) => {
            if (!walletAddress) throw new Error('Wallet not connected');
            const res = await fetch('/api/username/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    walletAddress,
                    username: handle
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to claim handle');
            return data;
        },
        onSuccess: () => {
            toast.success('Handle claimed successfully!');
            setIsEditingHandle(false);
            setNewHandle('');
            if (walletAddress) {
                queryClient.invalidateQueries({ queryKey: ['cpay-user', walletAddress] });
            } else {
                queryClient.invalidateQueries({ queryKey: ['cpay-user'] });
            }
        },
        onError: (err: Error) => {
            toast.error(err.message);
        }
    });

    const handleClaimSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newHandle) return;
        claimHandleMutation.mutate(newHandle);
    };

    const sections = [
        {
            title: 'Payment Preferences',
            items: [
                { icon: CreditCard, label: 'Connected Wallets', desc: 'Manage your crypto wallets' },
                { icon: Bell, label: 'Notifications', desc: 'Configure email and push alerts' },
            ]
        }
    ];

    return (
        <div className="container mx-auto p-4 md:p-8 max-w-4xl">
            <h1 className="text-2xl font-bold mb-8">Settings</h1>

            <div className="space-y-8">
                {/* Profile Section */}
                <div>
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4 pl-1">
                        Profile Settings
                    </h2>
                    <div className="bg-white rounded-2xl border border-border shadow-sm divide-y divide-gray-100 overflow-hidden">

                        {/* Username / Handle Section */}
                        <div className="p-4 hover:bg-gray-50 transition-colors">
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
                                        <At size={20} weight="duotone" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground">cPay Handle</p>
                                        <p className="text-sm text-muted-foreground">Your unique username for payments</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {hasHandle && handle && (
                                        <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-medium">
                                            @{handle}
                                        </span>
                                    )}
                                    {hasHandle && (
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                setNewHandle(handle || '');
                                                setIsEditingHandle(true);
                                            }}
                                        >
                                            Change
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {!hasHandle && !isLoading && !isEditingHandle && (
                                <div className="mt-2 pl-14">
                                    <Button size="sm" variant="outline" onClick={() => setIsEditingHandle(true)}>
                                        Claim @handle
                                    </Button>
                                </div>
                            )}

                            {isEditingHandle && (
                                <form onSubmit={handleClaimSubmit} className="mt-4 pl-14 flex gap-2 items-center">
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">@</span>
                                        <input
                                            value={newHandle}
                                            onChange={e => setNewHandle(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                                            className="pl-7 pr-4 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-orange-500 outline-none w-48"
                                            placeholder="username"
                                            autoFocus
                                        />
                                    </div>
                                    <Button type="submit" size="sm" disabled={claimHandleMutation.isPending}>
                                        {claimHandleMutation.isPending ? 'Claiming...' : 'Claim'}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            setIsEditingHandle(false);
                                            setNewHandle('');
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                </form>
                            )}
                        </div>

                        {/* Other Static Items */}
                        <button className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors text-left group">
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                                    <Shield size={20} weight="duotone" />
                                </div>
                                <div>
                                    <p className="font-semibold text-foreground">Security</p>
                                    <p className="text-sm text-muted-foreground">Manage password and 2FA</p>
                                </div>
                            </div>
                            <CaretRight size={18} className="text-gray-400 group-hover:text-foreground" />
                        </button>
                    </div>
                </div>

                {sections.map((section, i) => (
                    <div key={i}>
                        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4 pl-1">
                            {section.title}
                        </h2>
                        <div className="bg-white rounded-2xl border border-border shadow-sm divide-y divide-gray-100 overflow-hidden">
                            {section.items.map((item, j) => {
                                const Icon = item.icon;
                                return (
                                    <button key={j} className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors text-left group">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                                                <Icon size={20} weight="duotone" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-foreground">{item.label}</p>
                                                <p className="text-sm text-muted-foreground">{item.desc}</p>
                                            </div>
                                        </div>
                                        <CaretRight size={18} className="text-gray-400 group-hover:text-foreground" />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}

                <div className="pt-8">
                    <Button variant="destructive" className="w-full md:w-auto">
                        Delete Account
                    </Button>
                </div>
            </div>
        </div>
    );
}
