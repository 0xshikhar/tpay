'use client';

import {
    Robot,
    ChartLineUp,
    Code,
    Translate,
    MagnifyingGlass,
    Star
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const agents = [
    {
        id: 'finance-agent',
        name: 'Cronos Finance AI',
        description: 'Real-time market analysis and portfolio insights on Cronos zkEVM.',
        price: '0.01 USDC',
        category: 'Finance',
        rating: 4.9,
        reviews: 120,
        icon: ChartLineUp,
        color: 'bg-blue-50 text-blue-600'
    },
    {
        id: 'code-audit',
        name: 'Smart Auditor',
        description: 'Instant smart contract vulnerability scanning and gas optimization tips.',
        price: '0.05 USDC',
        category: 'Developer',
        rating: 4.7,
        reviews: 45,
        icon: Code,
        color: 'bg-purple-50 text-purple-600'
    },
    {
        id: 'translator',
        name: 'Polyglot Agent',
        description: 'Professional translation of documents and real-time chat translation.',
        price: '0.005 USDC',
        category: 'Utility',
        rating: 4.5,
        reviews: 89,
        icon: Translate,
        color: 'bg-green-50 text-green-600'
    }
];

export default function MarketplacePage() {
    return (
        <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
            <div className="space-y-4 text-center py-8">
                <h1 className="text-4xl font-bold tracking-tight text-foreground">Agent Marketplace</h1>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    Discover and hire autonomous AI agents for finance, code, and more.
                    Pay instantly per task with <span className="text-orange-600 font-semibold">x402</span>.
                </p>

                <div className="max-w-md mx-auto relative mt-6">
                    <MagnifyingGlass size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search agents..."
                        className="w-full pl-10 pr-4 py-3 rounded-full border border-gray-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {agents.map((agent) => (
                    <div key={agent.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all p-6 flex flex-col h-full group">
                        <div className="flex items-start justify-between mb-4">
                            <div className={`p-4 rounded-xl ${agent.color} group-hover:scale-110 transition-transform`}>
                                <agent.icon size={32} weight="duotone" />
                            </div>
                            <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg">
                                <Star size={14} weight="fill" className="text-yellow-400" />
                                <span className="text-xs font-bold text-gray-700">{agent.rating}</span>
                            </div>
                        </div>

                        <div className="flex-1 space-y-2 mb-6">
                            <h3 className="text-xl font-bold text-foreground">{agent.name}</h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">{agent.description}</p>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-gray-50">
                            <div className="text-sm font-semibold text-gray-900">
                                {agent.price} <span className="text-gray-400 font-normal">/ req</span>
                            </div>
                            <Link href="/dashboard/agent">
                                <Button size="sm" className="bg-orange-600 hover:bg-orange-700 text-white rounded-lg">
                                    Hire Agent
                                </Button>
                            </Link>
                        </div>
                    </div>
                ))}

                {/* Coming Soon Card */}
                <div className="bg-gray-50 rounded-2xl border border-dashed border-gray-200 p-6 flex flex-col items-center justify-center text-center space-y-3 min-h-[250px] opacity-70 hover:opacity-100 transition-opacity">
                    <Robot size={48} weight="duotone" className="text-gray-300" />
                    <h3 className="font-semibold text-gray-500">More Coming Soon</h3>
                    <p className="text-xs text-gray-400 max-w-[200px]">Developers are building new x402 agents on Cronos every day.</p>
                </div>
            </div>
        </div>
    );
}
