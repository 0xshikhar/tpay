'use client';

import { PaymentForm } from '@/components/payment/PaymentForm';
import { PaymentQR } from '@/components/payment/PaymentQR';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { useAccount } from 'wagmi';
import { usePrivy } from '@privy-io/react-auth';
import { PAYMENT_CONFIG } from '@/config/payment';

export default function Home() {
  const { isConnected } = useAccount();
  const { login, user, authenticated } = usePrivy();

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-4 md:p-24 bg-gray-50">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm lg:flex">
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl lg:static lg:w-auto  lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 text-gray-900">
          tpay: Etherlink Agent Payments
        </p>
        <div className="fixed bottom-0 left-0 flex h-48 w-full items-end justify-center bg-gradient-to-t from-white via-white lg:static lg:h-auto lg:w-auto lg:bg-none">
          {authenticated ? (
            <div className="flex items-center gap-2">
              <span className="text-green-600">● Connected</span>
              <span className="text-xs text-gray-500">{user?.wallet?.address?.slice(0, 6)}...</span>
            </div>
          ) : (
            <button
              onClick={login}
              className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
            >
              Connect Wallet
            </button>
          )}
        </div>
      </div>

      <div className="w-full max-w-5xl mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Payments */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Send Payment</h2>
            <PaymentForm showRecipientInput={true} />
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <h2 className="text-xl font-bold mb-4 text-gray-900">Receive Payment</h2>
            <PaymentQR address={user?.wallet?.address || '0x...'} />
          </div>
        </div>

        {/* Right Column: x402 Agent */}
        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border">
            <h2 className="text-xl font-bold mb-4 text-gray-900">x402 Agent Chat</h2>
            <p className="text-sm text-gray-500 mb-4">
              Ask the agent a question. Premium queries require a payment on Etherlink.
            </p>
            <div className="border bg-yellow-50 p-2 rounded mb-4 text-xs text-yellow-800">
              Try typing &apos;pro&apos; to trigger the payment flow.
            </div>
            <ChatInterface />
          </div>
        </div>
      </div>
    </main>
  );
}
