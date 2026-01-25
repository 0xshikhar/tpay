'use client';

import { usePrivy } from '@privy-io/react-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
    const { login, ready, authenticated } = usePrivy();
    const router = useRouter();

    useEffect(() => {
        if (ready && authenticated) {
            router.push('/dashboard');
        }
    }, [ready, authenticated, router]);

    return (
        <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
            <h1 className="mb-8 text-3xl sm:text-4xl font-bold text-center">Welcome to cPay</h1>
            <Button
                onClick={login}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded"
            >
                Login with Privy
            </Button>
        </div>
    );
}
