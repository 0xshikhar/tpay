import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
    const searchParams = req.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const walletAddress = searchParams.get('walletAddress');

    try {
        let resolvedUserId = userId;

        if (!resolvedUserId && walletAddress) {
            const user = await prisma.user.findUnique({
                where: { walletAddress },
                select: { id: true },
            });
            resolvedUserId = user?.id ?? null;
        }

        if (!resolvedUserId) {
            return NextResponse.json([]);
        }

        const activities = await prisma.activity.findMany({
            where: { userId: resolvedUserId },
            orderBy: { createdAt: 'desc' },
            take: 50,
        });

        return NextResponse.json(activities);
    } catch (error) {
        console.error('History fetch error:', error);
        return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { userId, walletAddress, type, status, amount, tokenAddress, chainId, referenceId, metadata, recipient } = body;

        if ((!userId && !walletAddress) || !type) {
            return NextResponse.json({ error: 'userId or walletAddress and type are required' }, { status: 400 });
        }

        let resolvedUserId = userId;
        if (!resolvedUserId && walletAddress) {
            const user = await prisma.user.upsert({
                where: { walletAddress },
                update: {},
                create: { walletAddress },
                select: { id: true },
            });
            resolvedUserId = user.id;
        }

        const activityMetadata = {
            ...(metadata && typeof metadata === 'object' ? metadata : {}),
            ...(recipient ? { recipient } : {}),
        };

        const activity = await prisma.activity.create({
            data: {
                userId: resolvedUserId,
                type,
                status,
                amount,
                tokenAddress,
                chainId,
                referenceId,
                metadata: activityMetadata,
            },
        });

        if (type === 'send' && recipient && walletAddress && recipient.toLowerCase() !== walletAddress.toLowerCase()) {
            const recipientUser = await prisma.user.upsert({
                where: { walletAddress: recipient },
                update: {},
                create: { walletAddress: recipient },
                select: { id: true },
            });

            await prisma.activity.create({
                data: {
                    userId: recipientUser.id,
                    type: 'receive',
                    status,
                    amount,
                    tokenAddress,
                    chainId,
                    referenceId,
                    metadata: {
                        sender: walletAddress,
                        ...(metadata && typeof metadata === 'object' ? metadata : {}),
                    },
                },
            });
        }

        return NextResponse.json(activity, { status: 201 });
    } catch (error) {
        console.error('History create error:', error);
        return NextResponse.json({ error: 'Failed to create history entry' }, { status: 500 });
    }
}
