'use client';

import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/button';
import {
  Lightning,
  ShieldCheck,
  Globe,
  Wallet,
  ArrowRight,
  CheckCircle
} from '@phosphor-icons/react';

export default function Home() {
  const features = [
    {
      icon: Lightning,
      title: 'Success Rate 99.9%',
      description: 'Lightning-fast transactions with near-instant confirmation on Cronos.',
    },
    {
      icon: ShieldCheck,
      title: 'Secure & Reliable',
      description: 'Built on battle-tested infrastructure with non-custodial security.',
    },
    {
      icon: Globe,
      title: 'Global Payments',
      description: 'Send money anywhere in the world, 24/7, with zero borders.',
    },
    {
      icon: Wallet,
      title: 'Multi-Wallet Support',
      description: 'Works seamlessly with MetaMask, Rabby, and other EVM wallets.',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-foreground font-sans">
      <Header />

      <main>
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 z-0">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-orange-100/50 rounded-full blur-[100px] opacity-60" />
          </div>

          <div className="container mx-auto px-4 relative z-10 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-50 border border-orange-100 mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              <span className="text-sm font-medium text-orange-900">Live on Cronos testnet</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
              Send Money <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-red-600">
                Instantly
              </span>
            </h1>

            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10">
              The fastest way to send and receive payments on Cronos.
              No banks, no delays, purely peer-to-peer.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/send">
                <Button className="h-14 px-8 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-lg shadow-xl shadow-orange-500/20 transition-all hover:-translate-y-1">
                  Start Sending
                  <ArrowRight weight="bold" className="ml-2" />
                </Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" className="h-14 px-8 rounded-2xl border-2 border-gray-200 text-lg font-semibold hover:bg-gray-50">
                  How it works
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-20 bg-gray-50/50 border-t border-gray-100">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold mb-4">Why choose cPay?</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Experience the next generation of payments with features designed for speed and security.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, i) => {
                const Icon = feature.icon;
                return (
                  <div key={i} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-14 h-14 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500 mb-6">
                      <Icon size={32} weight="duotone" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Benefits / Comparison */}
        <section className="py-24 bg-white relative overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-4xl font-bold mb-8 leading-tight">
                  The future of payments is here.
                </h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Say goodbye to waiting days for wire transfers. cPay moves at the speed of the internet.
                </p>

                <ul className="space-y-6">
                  {[
                    "No international fees",
                    "24/7 availability",
                    "Instant settlement",
                    "AI-powered assistance"
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-4">
                      <CheckCircle size={28} weight="fill" className="text-green-500 flex-shrink-0" />
                      <span className="text-xl font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative">
                {/* Decorative card visual */}
                <div className="relative z-10 bg-white rounded-3xl shadow-2xl border border-gray-100 p-8">
                  <div className="space-y-6">
                    <div className="flex justify-between items-center p-4 rounded-2xl bg-gray-50 border border-gray-100">
                      <span className="text-gray-500 font-medium">Traditional Band</span>
                      <span className="text-red-500 font-bold">3-5 Days</span>
                    </div>
                    <div className="flex justify-between items-center p-4 rounded-2xl bg-gray-50 border border-gray-100">
                      <span className="text-gray-500 font-medium">Wire Transfer</span>
                      <span className="text-orange-500 font-bold">1-2 Days</span>
                    </div>
                    <div className="flex justify-between items-center p-6 rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/20 transform scale-105">
                      <div className="flex items-center gap-3">
                        <div className="bg-white/20 p-2 rounded-lg">
                          <Lightning size={24} weight="fill" />
                        </div>
                        <span className="font-bold text-lg">cPay</span>
                      </div>
                      <span className="font-bold text-lg">&lt; 1 Second</span>
                    </div>
                  </div>
                </div>
                {/* Blobs */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-orange-200 blur-3xl opacity-20 -z-10 rounded-full" />
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-12 bg-gray-50 border-t border-gray-200">
          <div className="container mx-auto px-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Wallet weight="fill" size={24} className="text-orange-500" />
              <span className="text-xl font-bold">cPay</span>
            </div>
            <p className="text-muted-foreground">
              © 2026 cPay. Built for Cronos x402 Hackathon.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
