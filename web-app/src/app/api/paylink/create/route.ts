import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { title, description, amount, token, slug, walletAddress } = body;

        if (!walletAddress || !slug) {
            return NextResponse.json({ error: 'Wallet address and slug required' }, { status: 400 });
        }

        const user = await prisma.user.upsert({
            where: { walletAddress },
            update: {},
            create: { walletAddress },
        });

        // Check if slug exists
        const existing = await prisma.paymentLink.findUnique({ where: { slug } });
        if (existing) {
            return NextResponse.json({ error: 'Link slug already taken' }, { status: 409 });
        }

        const link = await prisma.paymentLink.create({
            data: {
                title,
                description,
                amount: amount?.toString(),
                token: token || 'USDC',
                slug,
                userId: user.id,
                active: true
            }
        });

        await prisma.activity.create({
            data: {
                userId: user.id,
                type: 'payment_link_created',
                status: 'created',
                referenceId: link.id,
                amount: link.amount ?? null,
                metadata: {
                    slug: link.slug,
                    title: link.title,
                    token: link.token,
                },
            },
        });

        return NextResponse.json({ success: true, link });
    } catch (error) {
        console.error('Create link error:', error);
        return NextResponse.json({ error: 'Failed to create link' }, { status: 500 });
    }
}
