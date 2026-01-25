import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { walletAddress, username } = body;

        if (!walletAddress || !username) {
            return NextResponse.json({ error: 'Wallet address and username required' }, { status: 400 });
        }

        // Validate format
        const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
        if (!usernameRegex.test(username)) {
            return NextResponse.json({ error: 'Invalid username format' }, { status: 400 });
        }

        // Create or update user
        const user = await prisma.user.upsert({
            where: { walletAddress },
            update: {},
            create: { walletAddress }
        });

        // Check availability again
        const existingHandle = await prisma.handle.findUnique({
            where: { name: username },
        });

        if (existingHandle && existingHandle.userId !== user.id) {
            return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
        }

        const handle = await prisma.handle.upsert({
            where: { userId: user.id },
            update: { name: username },
            create: { name: username, userId: user.id },
        });

        await prisma.user.update({
            where: { id: user.id },
            data: { username },
        });

        return NextResponse.json({ success: true, handle });

    } catch (error) {
        console.error('Username update error:', error);
        return NextResponse.json({ error: 'Failed to update username' }, { status: 500 });
    }
}
