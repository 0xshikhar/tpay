'use client';

import { usePrivy } from '@privy-io/react-auth';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { User, LogOut, Copy, CheckCircle } from 'lucide-react';
import { useState } from 'react';

export function TopBar() {
    const { user, logout } = usePrivy();
    const [copied, setCopied] = useState(false);

    const address = user?.wallet?.address || '';
    const shortAddress = address ? `${address.slice(0, 6)}...${address.slice(-4)}` : '';

    const handleCopy = () => {
        navigator.clipboard.writeText(address);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <header className="glass sticky top-0 z-30 h-16 border-b border-white/10">
            <div className="flex h-full items-center justify-between px-6">
                {/* Search or breadcrumb could go here */}
                <div />

                {/* Right side */}
                <div className="flex items-center gap-4">
                    {/* Wallet Address */}
                    {address && (
                        <div className="glass rounded-lg px-4 py-2 flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                            <code className="text-sm font-mono">{shortAddress}</code>
                            <button
                                onClick={handleCopy}
                                className="p-1 hover:bg-white/10 rounded transition-colors"
                            >
                                {copied ? (
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                ) : (
                                    <Copy className="h-4 w-4 text-muted-foreground" />
                                )}
                            </button>
                        </div>
                    )}

                    {/* User Menu */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="glass-hover h-10 w-10 rounded-full p-0">
                                <User className="h-5 w-5" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="glass w-56">
                            <DropdownMenuLabel>
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium">Account</p>
                                    <p className="text-xs text-muted-foreground font-mono">{shortAddress}</p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => logout()}
                                className="text-destructive focus:text-destructive cursor-pointer"
                            >
                                <LogOut className="mr-2 h-4 w-4" />
                                Disconnect
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </header>
    );
}
