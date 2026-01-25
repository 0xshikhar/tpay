import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;
    const username = searchParams.get('username');

    if (!username) {
        return NextResponse.json({ error: 'Username required' }, { status: 400 });
    }

    // Validate format
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    if (!usernameRegex.test(username)) {
        return NextResponse.json({ error: 'Invalid format', available: false }, { status: 400 });
    }

    try {
        // Check if handle exists
        const existingHandle = await prisma.handle.findUnique({
            where: { name: username },
        });

        if (existingHandle) {
            return NextResponse.json({ available: false });
        }

        return NextResponse.json({ available: true });
    } catch (error) {
        console.error('Username check error:', error);
        return NextResponse.json({ error: 'Failed to check username' }, { status: 500 });
    }
}
