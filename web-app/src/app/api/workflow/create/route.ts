import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { name, triggerType, steps, walletAddress } = body;

        if (!name || !walletAddress || !steps || !Array.isArray(steps)) {
            return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
        }

        const user = await prisma.user.findUnique({ where: { walletAddress } });
        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }

        // Transaction to create workflow and steps
        const workflow = await prisma.$transaction(async (tx) => {
            const wf = await tx.workflow.create({
                data: {
                    name,
                    triggerType: triggerType || 'manual',
                    userId: user.id
                }
            });

            for (let i = 0; i < steps.length; i++) {
                const step = steps[i];
                await tx.workflowStep.create({
                    data: {
                        workflowId: wf.id,
                        type: step.type,
                        params: step.params,
                        order: i
                    }
                });
            }

            return wf;
        });

        return NextResponse.json({ success: true, workflow });

    } catch (error) {
        console.error('Create workflow error:', error);
        return NextResponse.json({ error: 'Failed to create workflow' }, { status: 500 });
    }
}
