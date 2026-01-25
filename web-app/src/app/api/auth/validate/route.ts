import { NextRequest, NextResponse } from 'next/server';
import { debugJwtToken } from '@/lib/auth';

export async function GET(req: NextRequest) {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');

    if (!token) {
        return NextResponse.json({ valid: false, error: 'No token provided' });
    }

    // Await the async debugJwtToken function
    const result = await debugJwtToken(token);

    return NextResponse.json(result);
}
