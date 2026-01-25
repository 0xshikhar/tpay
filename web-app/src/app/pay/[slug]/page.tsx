'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PaymentForm } from '@/components/payment/PaymentForm';

type Paylink = {
  id: string;
  slug: string;
  title?: string | null;
  description?: string | null;
  amount?: string | null;
  token?: string | null;
  user: {
    walletAddress: string;
    username?: string | null;
  };
};

export default function PayLinkPage() {
  const params = useParams();
  const slug = params?.slug as string | undefined;
  const [link, setLink] = useState<Paylink | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    const fetchLink = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/paylink/${encodeURIComponent(slug)}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Link not found');
        }
        setLink(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load link');
      } finally {
        setLoading(false);
      }
    };
    fetchLink();
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="p-8 bg-white rounded-xl border border-gray-200 text-center text-muted-foreground">
          Loading payment link...
        </div>
      </div>
    );
  }

  if (error || !link) {
    return (
      <div className="mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="p-8 bg-white rounded-xl border border-gray-200 text-center">
          <p className="font-semibold text-foreground">Link unavailable</p>
          <p className="text-sm text-muted-foreground mt-2">{error || 'This payment link is not active.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          {link.title || 'Payment Request'}
        </h1>
        <p className="text-muted-foreground">{link.description || 'Send a payment on Cronos testnet.'}</p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 items-start">
        <div className="p-6 bg-white rounded-xl border shadow-sm">
          <PaymentForm
            recipientAddress={link.user.walletAddress}
            recipientName={link.user.username ? `@${link.user.username}` : undefined}
            defaultAmount={link.amount || undefined}
            showRecipientInput={false}
          />
        </div>
        <div className="p-6 bg-orange-50 rounded-xl border border-orange-100 space-y-3 text-sm text-orange-900">
          <div className="flex justify-between">
            <span className="font-medium">Recipient</span>
            <span>{link.user.username ? `@${link.user.username}` : `${link.user.walletAddress.slice(0, 6)}...${link.user.walletAddress.slice(-4)}`}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium">Requested</span>
            <span>{link.amount ? `${link.amount} ${link.token || 'USDC'}` : 'Any amount'}</span>
          </div>
          <p className="text-xs text-orange-700">
            Payments settle on Cronos testnet. Confirm details in your wallet before sending.
          </p>
        </div>
      </div>
    </div>
  );
}
