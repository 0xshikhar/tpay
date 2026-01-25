import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const walletAddress = searchParams.get('walletAddress');

    if (!userId && !walletAddress) {
        return NextResponse.json({ error: 'User ID or Wallet Address required' }, { status: 400 });
    }

    try {
        let user;
        if (userId) {
            user = await prisma.user.findUnique({
                where: { id: userId },
                include: { handle: true }
            });
        }

        if (!user && walletAddress) {
            user = await prisma.user.upsert({
                where: { walletAddress },
                update: {},
                create: { walletAddress },
                include: { handle: true }
            });
        }

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        return NextResponse.json(user);
    } catch (error) {
        console.error('User fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
    }
}
