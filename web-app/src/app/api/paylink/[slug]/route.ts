import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
    req: NextRequest,
    { params }: { params: { slug: string } }
) {
    const { slug } = params;

    if (!slug) {
        return NextResponse.json({ error: 'Slug required' }, { status: 400 });
    }

    try {
        const link = await prisma.paymentLink.findUnique({
            where: { slug },
            include: {
                user: {
                    select: {
                        walletAddress: true,
                        username: true,
                        avatar: true,
                    },
                },
            },
        });

        if (!link) {
            return NextResponse.json({ error: 'Payment link not found' }, { status: 404 });
        }

        if (!link.active) {
            return NextResponse.json({ error: 'Payment link is inactive' }, { status: 410 });
        }

        return NextResponse.json(link);
    } catch (error) {
        console.error('Fetch link error:', error);
        return NextResponse.json({ error: 'Failed to fetch payment link' }, { status: 500 });
    }
}
