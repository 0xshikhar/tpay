'use client';

import { useState } from 'react';
import { usePrivy } from '@privy-io/react-auth';
import { Plus, Link as LinkIcon, Copy, Check, ArrowSquareOut } from '@phosphor-icons/react';
import { toast } from 'sonner';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCpayUser } from '@/hooks/useCpayUser';

export default function PaymentLinksPage() {
    const { authenticated } = usePrivy();
    const { walletAddress } = useCpayUser();
    const queryClient = useQueryClient();
    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [slug, setSlug] = useState('');
    const [loading, setLoading] = useState(false);
    const [createdLink, setCreatedLink] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const { data: linkData, isLoading } = useQuery({
        queryKey: ['paylinks', walletAddress],
        queryFn: async () => {
            if (!walletAddress) return { links: [] };
            const res = await fetch(`/api/paylink?walletAddress=${encodeURIComponent(walletAddress)}`);
            if (!res.ok) {
                throw new Error('Failed to fetch links');
            }
            return res.json();
        },
        enabled: !!walletAddress && authenticated,
    });

    const links = linkData?.links ?? [];

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!authenticated || !walletAddress) {
            toast.error('Please connect your wallet');
            return;
        }

        const base = slug.trim() || title;
        const slugBase = base?.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || 'cpay-link';
        const slugSuffix = crypto.randomUUID().slice(0, 6);
        const finalSlug = slugBase.length < 3 ? `cpay-link-${slugSuffix}` : `${slugBase}-${slugSuffix}`;

        setLoading(true);
        try {
            const res = await fetch('/api/paylink/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    walletAddress,
                    slug: finalSlug,
                    title: title || undefined,
                    amount: amount || undefined,
                    description: description || undefined,
                    token: 'USDC' // Fixed for now
                })
            });

            const data = await res.json();
            if (res.ok) {
                const url = `${window.location.origin}/pay/${data.link.slug}`;
                setCreatedLink(url);
                toast.success('Payment link created!');
                setTitle('');
                setAmount('');
                setDescription('');
                setSlug('');
                queryClient.invalidateQueries({ queryKey: ['paylinks', walletAddress] });
            } else {
                toast.error(data.error || 'Failed to create link');
            }
        } catch (err) {
            console.error(err);
            toast.error('Failed to create link');
        } finally {
            setLoading(false);
        }
    };

    const copyLink = () => {
        if (createdLink) {
            navigator.clipboard.writeText(createdLink);
            setCopied(true);
            toast.success('Link copied!');
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
            <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tight">Payment Links</h1>
                <p className="text-muted-foreground">
                    Create shareable links to request payments.
                </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2">
                {/* Creation Form */}
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <Plus className="text-orange-500" />
                        Create New Link
                    </h2>

                    <form onSubmit={handleCreate} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Link Slug (Optional)</label>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-gray-500">/pay/</span>
                                <input
                                    type="text"
                                    placeholder="my-link"
                                    value={slug}
                                    onChange={e => setSlug(e.target.value.replace(/[^a-zA-Z0-9-_]/g, '').toLowerCase())}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Title</label>
                            <input
                                type="text"
                                placeholder="e.g. Dinner split"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Amount (USDC)</label>
                            <input
                                type="number"
                                placeholder="Optional"
                                step="0.01"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Description</label>
                            <textarea
                                placeholder="Optional details..."
                                value={description}
                                onChange={e => setDescription(e.target.value)}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none resize-none h-24"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 bg-orange-600 text-white rounded-lg font-medium hover:bg-orange-700 transition-colors disabled:opacity-50"
                        >
                            {loading ? 'Creating...' : 'Create Link'}
                        </button>
                    </form>
                </div>

                {/* Result / Info */}
                <div className="space-y-6">
                    {createdLink ? (
                        <div className="bg-green-50 p-6 rounded-xl border border-green-200 animate-in fade-in slide-in-from-bottom-4">
                            <h3 className="font-semibold text-green-800 mb-2">Link Created!</h3>
                            <p className="text-sm text-green-700 mb-4">Share this link to get paid.</p>

                            <div className="flex items-center gap-2 bg-white p-2 rounded-lg border border-green-200">
                                <input
                                    readOnly
                                    value={createdLink}
                                    className="flex-1 text-sm bg-transparent outline-none text-gray-500"
                                />
                                <button
                                    onClick={copyLink}
                                    className="p-2 hover:bg-green-50 rounded-md transition-colors"
                                >
                                    {copied ? <Check className="text-green-600" /> : <Copy className="text-gray-400" />}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-4">
                                <LinkIcon size={24} />
                            </div>
                            <h3 className="font-semibold text-blue-900 mb-2">How it works</h3>
                            <p className="text-sm text-blue-800 leading-relaxed">
                                Payment links allow you to request money from anyone, even if they don&apos;t have the app.
                                <br /><br />
                                1. Create a link with an optional set amount
                                <br />
                                2. Share via message or social media
                                <br />
                                3. Receive exact payments in USDC
                            </p>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="p-6 border-b border-gray-100">
                    <h2 className="text-lg font-semibold">Your Links</h2>
                    <p className="text-sm text-muted-foreground">Share these links to receive payments.</p>
                </div>
                {isLoading ? (
                    <div className="p-6 text-sm text-muted-foreground">Loading links...</div>
                ) : links.length > 0 ? (
                    <div className="divide-y">
                        {links.map((link: any) => {
                            const url = `${typeof window !== 'undefined' ? window.location.origin : ''}/pay/${link.slug}`;
                            return (
                                <div key={link.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <p className="font-semibold text-foreground">{link.title || 'Payment Request'}</p>
                                        <p className="text-xs text-muted-foreground">/{link.slug}</p>
                                        <p className="text-sm text-muted-foreground">
                                            {link.amount ? `${link.amount} ${link.token}` : 'Any amount'}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => {
                                                navigator.clipboard.writeText(url);
                                                toast.success('Link copied!');
                                            }}
                                            className="px-3 py-2 text-sm border rounded-lg hover:bg-gray-50"
                                        >
                                            <Copy size={16} />
                                        </button>
                                        <a
                                            href={`/pay/${link.slug}`}
                                            className="px-3 py-2 text-sm border rounded-lg hover:bg-gray-50"
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            <ArrowSquareOut size={16} />
                                        </a>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="p-6 text-sm text-muted-foreground">No links yet.</div>
                )}
            </div>
        </div>
    );
}
