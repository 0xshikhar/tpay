import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// Mock execution function
async function executeStep(step: any, executionId: string) {
    console.log(`Executing step ${step.id}: ${step.type}`);

    // In a real system, this would:
    // 1. Load the wallet (Custodial or Safe)
    // 2. Build the transaction
    // 3. Submit to blockchain
    // 4. Wait for receipt

    // For Hackathon Demo:
    // We simulate the delay and success
    await new Promise(resolve => setTimeout(resolve, 1000));

    return {
        success: true,
        output: {
            txHash: "0x" + Math.random().toString(16).slice(2) + "...",
            message: `Executed ${step.type} successfully`
        }
    };
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { workflowId } = body;

        if (!workflowId) {
            return NextResponse.json({ error: 'Workflow ID required' }, { status: 400 });
        }

        const workflow = await prisma.workflow.findUnique({
            where: { id: workflowId },
            include: { steps: { orderBy: { order: 'asc' } } }
        });

        if (!workflow) {
            return NextResponse.json({ error: 'Workflow not found' }, { status: 404 });
        }

        // Create Execution Record
        const execution = await prisma.workflowExecution.create({
            data: {
                workflowId,
                status: 'running',
                logs: []
            }
        });

        // Run steps (Background processing in a real app, strict await here)
        const logs: any[] = [];
        let status = 'completed';

        for (const step of workflow.steps) {
            try {
                // Update current step
                await prisma.workflowExecution.update({
                    where: { id: execution.id },
                    data: { currentStepId: step.id }
                });

                const result = await executeStep(step, execution.id);
                logs.push({ stepId: step.id, type: step.type, status: 'success', output: result.output, timestamp: new Date() });

            } catch (err: any) {
                console.error(`Step ${step.id} failed:`, err);
                logs.push({ stepId: step.id, type: step.type, status: 'failed', error: err.message, timestamp: new Date() });
                status = 'failed';
                break; // Stop on failure
            }
        }

        // Finalize
        const finalExecution = await prisma.workflowExecution.update({
            where: { id: execution.id },
            data: {
                status,
                completedAt: new Date(),
                logs: logs as any // Cast for JSON compatibility
            }
        });

        return NextResponse.json({ success: true, execution: finalExecution });

    } catch (error) {
        console.error('Run workflow error:', error);
        return NextResponse.json({ error: 'Failed to run workflow' }, { status: 500 });
    }
}
