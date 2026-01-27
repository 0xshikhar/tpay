'use client';

import { TrendingUp } from 'lucide-react';

export function BalanceCard() {
    return (
        <div className="glass rounded-2xl p-6 col-span-12 md:col-span-8 row-span-2 relative overflow-hidden group">
            {/* Background gradient animation */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative z-10">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <p className="text-sm text-muted-foreground font-mono mb-2">TOTAL BALANCE</p>
                        <h2 className="text-5xl font-bold gradient-text">$1,234.56</h2>
                    </div>
                    <div className="glass rounded-xl p-3">
                        <TrendingUp className="h-6 w-6 text-green-500" />
                    </div>
                </div>

                {/* Mini chart placeholder */}
                <div className="mt-8 h-32 glass rounded-xl p-4 flex items-end gap-2">
                    {[40, 65, 45, 80, 55, 90, 70].map((height, i) => (
                        <div
                            key={i}
                            className="flex-1 bg-gradient-to-t from-cyan-500 to-purple-500 rounded-t opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                            style={{ height: `${height}%` }}
                        />
                    ))}
                </div>

                <div className="mt-6 grid grid-cols-3 gap-4">
                    <div className="glass rounded-lg p-3">
                        <p className="text-xs text-muted-foreground font-mono">CRO</p>
                        <p className="text-lg font-bold">456.78</p>
                    </div>
                    <div className="glass rounded-lg p-3">
                        <p className="text-xs text-muted-foreground font-mono">USDC</p>
                        <p className="text-lg font-bold">777.88</p>
                    </div>
                    <div className="glass rounded-lg p-3">
                        <p className="text-xs text-muted-foreground font-mono">24H</p>
                        <p className="text-lg font-bold text-green-500">+12.5%</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
