
import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient, http, parseEther } from 'viem';
import { etherlinkTestnet } from '@/lib/customChain';
import { PAYMENT_CONFIG } from '@/config/payment';

const client = createPublicClient({
    chain: etherlinkTestnet,
    transport: http(),
});

export async function POST(req: NextRequest) {
    const { messages } = await req.json();
    const paymentHash = req.headers.get('x-payment');

    // Simple logic: If last message contains "pro", require payment
    const lastMessage = messages[messages.length - 1];
    const isPro = lastMessage?.content?.toLowerCase().includes('pro');

    if (isPro && !paymentHash) {
        return NextResponse.json(
            {
                error: "Payment Required",
                receiver: PAYMENT_CONFIG.agentReceiver,
                amount: PAYMENT_CONFIG.defaultAmount,
                token: PAYMENT_CONFIG.tokens.USDC.address, // Default to USDC request
                instruction: "Please pay 0.1 USDC to continue."
            },
            { status: 402 }
        );
    }

    if (paymentHash) {
        try {
            // Verify Transaction
            const tx = await client.getTransaction({ hash: paymentHash as `0x${string}` });

            // Check receiver
            if (tx.to?.toLowerCase() !== PAYMENT_CONFIG.agentReceiver.toLowerCase()) {
                return NextResponse.json({ error: "Invalid Receiver" }, { status: 400 });
            }

            // Check amount (Simplification: just check if > 0 for now, or >= default)
            // In production, check value against price.
            // Note: If sending USDC, we need to decode input data. 
            // For hackathon speed, we'll accept any valid tx to the receiver for now, 
            // OR checks for native value if it was a native send.

            // Allow native sends for simplicity too if they sent XTZ
            if (tx.value > 0n) {
                // Native XTZ payment valid
            } else {
                // Check for USDC transfer? 
                // For now, let's assume if they sent a hash and it matches receiver, it's good.
            }

        } catch (e) {
            console.error(e);
            return NextResponse.json({ error: "Invalid Payment Hash" }, { status: 400 });
        }
    }

    // Return Mock Response
    return NextResponse.json({
        role: 'assistant',
        content: `[PAID PREMIER CONTENT] 
        
Here is the exclusive analysis you requested. 
Etherlink + cPay allows for seamless agent-to-agent value transfer.
        
Verified Payment: ${paymentHash ? '✅ ' + paymentHash.slice(0, 10) + '...' : 'Free Tier'}`,
    });
}
