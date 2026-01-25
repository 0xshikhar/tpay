import { NextRequest, NextResponse } from 'next/server';
import { verifyJwtToken } from '@/lib/auth';

const protectedPaths = [
    '/api/protected',
    '/api/auth/validate',
];

const publicPaths = [
    '/api/auth/login',
    '/api/username/check',
    '/api/user',
];

function matchesPathSegment(pathname: string, basePath: string) {
    return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

export default async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    console.log(`Middleware processing: ${pathname}`);

    if (publicPaths.some(path => matchesPathSegment(pathname, path))) {
        console.log(`Skipping middleware for public path: ${pathname}`);
        return NextResponse.next();
    }

    if (protectedPaths.some(path => matchesPathSegment(pathname, path))) {
        const token = request.headers.get('authorization')?.replace('Bearer ', '') ?? '';

        if (!token) {
            console.log(`No token provided for protected path: ${pathname}`);
            return NextResponse.json(
                { error: 'No token provided' },
                { status: 401 }
            );
        }
        try {
            const decoded = await verifyJwtToken(token);
            console.log(`Token verified for user: ${decoded.userId}`);

            const requestHeaders = new Headers(request.headers);
            requestHeaders.set('x-user-id', decoded.userId);
            requestHeaders.set('x-user-address', decoded.address);

            return NextResponse.next({
                request: {
                    headers: requestHeaders,
                },
            });
        } catch (error) {
            console.error(`Token verification failed for path ${pathname}:`, error);
            return NextResponse.json(
                { error: 'Invalid token' },
                { status: 401 }
            );
        }
    }

    return NextResponse.next();
}

// Configure middleware to run only on API routes
export const config = {
    matcher: '/api/:path*',
}; 
