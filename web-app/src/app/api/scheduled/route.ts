import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET: List scheduled payments for a user
export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const walletAddress = searchParams.get('walletAddress');

    if (!walletAddress) {
        return NextResponse.json({ error: 'Wallet address required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { walletAddress }, include: { scheduledPayments: true } });

    if (!user) {
        return NextResponse.json({ payments: [] });
    }

    return NextResponse.json({ payments: user.scheduledPayments });
}

// POST: Create a scheduled payment
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { label, recipient, amount, frequency, nextDue, walletAddress } = body;

        if (!walletAddress || !recipient || !amount) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const user = await prisma.user.upsert({
            where: { walletAddress },
            update: {},
            create: { walletAddress },
        });

        const payment = await prisma.scheduledPayment.create({
            data: {
                label,
                recipient,
                amount,
                frequency,
                nextRunAt: new Date(nextDue),
                userId: user.id,
                status: 'active'
            }
        });

        await prisma.activity.create({
            data: {
                userId: user.id,
                type: 'scheduled_created',
                status: payment.status,
                amount: payment.amount,
                referenceId: payment.id,
                metadata: {
                    label: payment.label,
                    recipient: payment.recipient,
                    frequency: payment.frequency,
                    nextRunAt: payment.nextRunAt,
                    token: payment.token,
                },
            },
        });

        return NextResponse.json({ success: true, payment });
    } catch (error) {
        console.error('Create schedule error:', error);
        return NextResponse.json({ error: 'Failed to create schedule' }, { status: 500 });
    }
}

export async function PATCH(req: NextRequest) {
    try {
        const body = await req.json();
        const { id, status, walletAddress } = body;

        if (!id || !status || !walletAddress) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({ where: { walletAddress }, select: { id: true } });
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const existing = await prisma.scheduledPayment.findFirst({
            where: { id, userId: user.id },
        });

        if (!existing) {
            return NextResponse.json({ error: 'Scheduled payment not found' }, { status: 404 });
        }

        const updated = await prisma.scheduledPayment.update({
            where: { id },
            data: { status },
        });

        const activityType = status === 'active' ? 'scheduled_resumed' : status === 'paused' ? 'scheduled_paused' : 'scheduled_updated';
        await prisma.activity.create({
            data: {
                userId: user.id,
                type: activityType,
                status,
                amount: updated.amount,
                referenceId: updated.id,
                metadata: {
                    label: updated.label,
                    recipient: updated.recipient,
                    frequency: updated.frequency,
                    nextRunAt: updated.nextRunAt,
                    token: updated.token,
                },
            },
        });

        return NextResponse.json({ success: true, payment: updated });
    } catch (error) {
        console.error('Update schedule error:', error);
        return NextResponse.json({ error: 'Failed to update schedule' }, { status: 500 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get('id');
        const walletAddress = searchParams.get('walletAddress');

        if (!id || !walletAddress) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({ where: { walletAddress }, select: { id: true } });
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        const existing = await prisma.scheduledPayment.findFirst({
            where: { id, userId: user.id },
        });

        if (!existing) {
            return NextResponse.json({ error: 'Scheduled payment not found' }, { status: 404 });
        }

        await prisma.scheduledPayment.delete({ where: { id } });

        await prisma.activity.create({
            data: {
                userId: user.id,
                type: 'scheduled_deleted',
                status: 'deleted',
                amount: existing.amount,
                referenceId: existing.id,
                metadata: {
                    label: existing.label,
                    recipient: existing.recipient,
                    frequency: existing.frequency,
                    nextRunAt: existing.nextRunAt,
                    token: existing.token,
                },
            },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Delete schedule error:', error);
        return NextResponse.json({ error: 'Failed to delete schedule' }, { status: 500 });
    }
}
