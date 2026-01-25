import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateJwtToken, verifySignature } from '@/lib/auth';

export async function POST(req: NextRequest) {
    try {
        const { address, chainId, signature, message } = await req.json();

        if (!address || !signature || !message) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Verify the signature
        const isValid = await verifySignature(message, signature);

        if (!isValid) {
            return NextResponse.json(
                { error: 'Invalid signature' },
                { status: 401 }
            );
        }

        // Find or create user
        let user = await prisma.user.findUnique({
            where: { walletAddress: address },
        });

        if (!user) {
            user = await prisma.user.create({
                data: {
                    walletAddress: address,
                },
            });
        }

        // Generate JWT token (awaiting async function)
        const token = await generateJwtToken({
            userId: user.id,
            address: user.walletAddress,
        });

        return NextResponse.json({
            token,
            user: {
                id: user.id,
                address: user.walletAddress,
                username: user.username,
            }
        });

    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}
