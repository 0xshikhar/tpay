'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    SquaresFour,
    ChatCircleText,
    ClockCounterClockwise,
    Gear,
    Wallet,
    SignOut,
    List,
    X,
    UserCircle,
    LinkSimple,
    Briefcase,
    CalendarCheck,
    Storefront,
    PaperPlaneTilt,
    QrCode
} from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { usePrivy } from '@privy-io/react-auth';
import { useState } from 'react';
import { SetupUsernameModal } from '@/components/features/username/SetupUsernameModal';
import { useCpayUser } from '@/hooks/useCpayUser';
import { useQueryClient } from '@tanstack/react-query';

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: SquaresFour },
    { name: 'Send', href: '/send', icon: PaperPlaneTilt },
    { name: 'Receive', href: '/receive', icon: QrCode },
    { name: 'Business', href: '/business', icon: Briefcase },
    { name: 'Scheduled', href: '/scheduled', icon: CalendarCheck },
    { name: 'Marketplace', href: '/marketplace', icon: Storefront },
    { name: 'Assistant', href: '/dashboard/agent', icon: ChatCircleText },
    { name: 'Payment Links', href: '/links', icon: LinkSimple },
    { name: 'Activity', href: '/activity', icon: ClockCounterClockwise },
    { name: 'Settings', href: '/settings', icon: Gear },
];

export function Sidebar() {
    const pathname = usePathname();
    const { logout, login, authenticated, ready } = usePrivy();
    const [isOpen, setIsOpen] = useState(false);
    const [showUsernameModal, setShowUsernameModal] = useState(false);
    const queryClient = useQueryClient();
    const { walletAddress, handle } = useCpayUser();

    return (
        <>
            {/* Mobile Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md md:hidden text-foreground"
            >
                {isOpen ? <X size={24} /> : <List size={24} />}
            </button>

            {/* Sidebar Overlay for Mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-30 md:hidden backdrop-blur-sm"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={cn(
                "fixed left-0 top-0 z-40 h-screen w-64 bg-white border-r border-border flex flex-col transition-transform duration-300 ease-in-out md:translate-x-0",
                isOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                {/* Logo Area */}
                <div className="h-16 flex items-center px-6 border-b border-border/50">
                    <Link href="/" className="flex items-center gap-2" onClick={() => setIsOpen(false)}>
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white">
                            <Wallet weight="fill" size={20} />
                        </div>
                        <span className="text-lg font-bold text-foreground">
                            cPay
                        </span>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-6 space-y-1">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all group',
                                    isActive
                                        ? 'bg-orange-50 text-orange-600'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-gray-50'
                                )}
                            >
                                <Icon
                                    size={22}
                                    weight={isActive ? "fill" : "regular"}
                                    className={cn(
                                        "transition-colors",
                                        isActive ? "text-orange-500" : "text-muted-foreground group-hover:text-foreground"
                                    )}
                                />
                                <span>{item.name}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User / Auth Controls */}
                <div className="p-4 border-t border-border/50 space-y-2">
                    {authenticated && walletAddress && (
                        <button
                            onClick={() => setShowUsernameModal(true)}
                            className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 w-full transition-colors"
                        >
                            <UserCircle size={22} weight="duotone" />
                            <span>{handle ? `@${handle}` : 'Set @handle'}</span>
                        </button>
                    )}

                    {!authenticated ? (
                        <button
                            onClick={() => login()}
                            disabled={!ready}
                            className="flex items-center justify-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 w-full transition-colors disabled:opacity-60"
                        >
                            <UserCircle size={22} weight="duotone" />
                            <span>{ready ? 'Connect Wallet' : 'Loading...'}</span>
                        </button>
                    ) : (
                        <button
                            onClick={logout}
                            className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 w-full transition-colors"
                        >
                            <SignOut size={22} />
                            <span>Disconnect</span>
                        </button>
                    )}
                </div>
            </aside>

            <SetupUsernameModal
                isOpen={showUsernameModal}
                onClose={() => setShowUsernameModal(false)}
                userWalletAddress={walletAddress || ''}
                onSuccess={() => {
                    if (walletAddress) {
                        queryClient.invalidateQueries({ queryKey: ['cpay-user', walletAddress] });
                    } else {
                        queryClient.invalidateQueries({ queryKey: ['cpay-user'] });
                    }
                }}
            />
        </>
    );
}
