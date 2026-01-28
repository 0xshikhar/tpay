import { generateNonce, SiweMessage } from 'siwe';
import { SignJWT, jwtVerify } from 'jose';

export async function createAuthMessage(address: string, chainId: number) {
    const nonce = generateNonce();
    const message = new SiweMessage({
        domain: window.location.host,
        address,
        statement: 'Sign in to Next Demo application',
        uri: window.location.origin,
        version: '1',
        chainId,
        nonce
    });

    return message.prepareMessage();
}

export async function verifySignature(message: string, signature: string) {
    const siweMessage = new SiweMessage(message);
    const fields = await siweMessage.verify({ signature });
    return fields.data;
}

// Define the user type for the JWT payload
export interface JwtPayload {
    userId: string;
    address: string;
    iat?: number;
    exp?: number;
}

// Generate a JWT token
export async function generateJwtToken(payload: Omit<JwtPayload, 'iat' | 'exp'>) {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not defined');

    const secretKey = new TextEncoder().encode(secret);

    return new SignJWT({ ...payload })
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime('1d')
        .sign(secretKey);
}

// Verify a JWT token
export async function verifyJwtToken(token: string): Promise<JwtPayload> {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not defined');

    const secretKey = new TextEncoder().encode(secret);

    const { payload } = await jwtVerify(token, secretKey);
    return payload as unknown as JwtPayload;
}

// Debug function to check token validity
export async function debugJwtToken(token: string): Promise<{ valid: boolean; payload?: JwtPayload; error?: string }> {
    try {
        const payload = await verifyJwtToken(token);
        return { valid: true, payload };
    } catch (error) {
        return {
            valid: false,
            error: error instanceof Error ? error.message : 'Unknown error'
        };
    }
}

