'use client';

import {
    TrendUp,
    Receipt,
    Users,
    Download,
    Plus
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';

// Mock data generator for business analytics
const generateAnalytics = () => [
    { label: 'Total Revenue', value: '$12,450.00', change: '+12%', icon: TrendUp, color: 'text-green-600 bg-green-50' },
    { label: 'Active Invoices', value: '8', change: '3 pending', icon: Receipt, color: 'text-blue-600 bg-blue-50' },
    { label: 'Customers', value: '142', change: '+24 this month', icon: Users, color: 'text-purple-600 bg-purple-50' },
];

export default function BusinessPage() {
    return (
        <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Business Dashboard</h1>
                    <p className="text-muted-foreground">Manage invoices, payments, and analytics.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2">
                        <Download size={16} />
                        Export
                    </Button>
                    <Link href="/links">
                        <Button className="gap-2 bg-gradient-to-r from-orange-600 to-orange-500 hover:from-orange-700 hover:to-orange-600 text-white border-0">
                            <Plus size={16} />
                            Create Invoice
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Analytics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {generateAnalytics().map((stat, i) => (
                    <div key={i} className="p-6 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-lg ${stat.color}`}>
                                <stat.icon size={24} weight="duotone" />
                            </div>
                            <span className="text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                                {stat.change}
                            </span>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">{stat.label}</p>
                            <h3 className="text-2xl font-bold text-foreground mt-1">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Recent Transactions / Invoices Table placeholder */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                    <h3 className="font-semibold text-lg">Recent Invoices</h3>
                </div>
                <div className="p-12 text-center text-muted-foreground">
                    <Receipt size={48} className="mx-auto mb-4 text-gray-300" weight="duotone" />
                    <p>No invoices generated yet.</p>
                    <Link href="/links" className="text-orange-600 hover:underline mt-2 inline-block">
                        Create your first payment link →
                    </Link>
                </div>
            </div>
        </div>
    );
}
