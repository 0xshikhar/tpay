'use client';

import Link from 'next/link';
import { usePrivy } from '@privy-io/react-auth';
import { Button } from '@/components/ui/button';
import { PaperPlaneTilt, QrCode, Info, Wallet, List, X } from '@phosphor-icons/react';
import { useState } from 'react';

export function Header() {
    const { login, authenticated } = usePrivy();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const navLinks = [
        { href: '/send', label: 'Send', icon: PaperPlaneTilt },
        { href: '/receive', label: 'Receive', icon: QrCode },
        { href: '/about', label: 'About', icon: Info },
    ];

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-b border-border">
            <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white">
                        <Wallet weight="fill" size={20} />
                    </div>
                    <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-500 to-red-600">
                        cPay
                    </span>
                </Link>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-1">
                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-orange-50 transition-all font-medium"
                            >
                                <Icon size={18} />
                                <span>{link.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Wallet Connection & Mobile Toggle */}
                <div className="flex items-center gap-4">
                    {authenticated ? (
                        <Link href="/dashboard" className="hidden md:block">
                            <Button className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg shadow-orange-500/20 font-semibold px-6">
                                Dashboard
                            </Button>
                        </Link>
                    ) : (
                        <Button
                            onClick={login}
                            className="hidden md:flex bg-orange-500 hover:bg-orange-600 text-white rounded-xl shadow-lg shadow-orange-500/20 font-semibold px-6 items-center gap-2"
                        >
                            <Wallet size={20} weight="fill" />
                            Connect Wallet
                        </Button>
                    )}

                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="md:hidden p-2 text-foreground"
                    >
                        {mobileMenuOpen ? <X size={24} /> : <List size={24} />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="md:hidden bg-white border-t border-border absolute w-full left-0 top-16 shadow-lg py-4 px-4 flex flex-col gap-4">
                    {navLinks.map((link) => {
                        const Icon = link.icon;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 text-foreground font-medium"
                            >
                                <Icon size={20} />
                                <span>{link.label}</span>
                            </Link>
                        );
                    })}
                    <div className="border-t border-gray-100 pt-4">
                        {authenticated ? (
                            <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)}>
                                <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold">
                                    Go to Dashboard
                                </Button>
                            </Link>
                        ) : (
                            <Button
                                onClick={() => { login(); setMobileMenuOpen(false); }}
                                className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold flex items-center justify-center gap-2"
                            >
                                <Wallet size={20} weight="fill" />
                                Connect Wallet
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
