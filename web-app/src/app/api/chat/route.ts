import { AGENT1_URL } from '@/lib/config';

export const maxDuration = 30;

const extractAnswer = (data: any) => {
    if (!data) return '';
    if (typeof data === 'string') return data;
    if (data.answer) return data.answer;
    if (data.summary) return data.summary;
    if (data.responses?.agent2?.answer) return data.responses.agent2.answer;
    if (data.responses?.agent1?.answer) return data.responses.agent1.answer;
    return JSON.stringify(data);
};

const safeJson = (text: string) => {
    try {
        return text ? JSON.parse(text) : null;
    } catch {
        return null;
    }
};

const fetchAgent = async (question: string, mode: 'free' | 'pro', paymentHeader?: string | null) => {
    const endpoint = mode === 'pro' ? 'chat/pro' : 'chat';
    const url = `${AGENT1_URL}/${endpoint}?question=${encodeURIComponent(question)}`;
    const headers: Record<string, string> = {};
    if (paymentHeader) {
        headers['X-PAYMENT'] = paymentHeader;
    }
    const response = await fetch(url, { headers });
    return response;
};

export async function GET(req: Request) {
    const url = new URL(req.url);
    const question = url.searchParams.get('question');
    const pro = url.searchParams.get('pro') === 'true';
    const paymentHeader = req.headers.get('x-payment');

    if (!question) {
        return Response.json({ error: 'Question required' }, { status: 400 });
    }

    try {
        const response = await fetchAgent(question, pro ? 'pro' : 'free', paymentHeader);
        const payloadText = await response.text();

        if (response.status === 402) {
            const json = safeJson(payloadText) ?? {};
            return Response.json(json, { status: 402 });
        }

        if (!response.ok) {
            return Response.json({ error: payloadText || 'Chat service unavailable' }, { status: response.status });
        }

        const json = safeJson(payloadText);
        return Response.json({ answer: extractAnswer(json ?? payloadText), raw: json });
    } catch (error) {
        console.error(error);
        return Response.json({ error: 'Chat service unavailable' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const { messages, mode } = await req.json();
    const paymentHeader = req.headers.get('x-payment');

    const question = Array.isArray(messages)
        ? messages.slice().reverse().find((message) => message.role === 'user')?.content
        : null;

    if (!question) {
        return Response.json({ error: 'Question required' }, { status: 400 });
    }

    try {
        const response = await fetchAgent(question, mode === 'pro' ? 'pro' : 'free', paymentHeader);
        const payloadText = await response.text();

        if (response.status === 402) {
            const json = safeJson(payloadText) ?? {};
            return Response.json(json, { status: 402 });
        }

        if (!response.ok) {
            return Response.json({ error: payloadText || 'Chat service unavailable' }, { status: response.status });
        }

        const json = safeJson(payloadText);
        return Response.json({ answer: extractAnswer(json ?? payloadText), raw: json });
    } catch (error) {
        console.error(error);
        return new Response('Chat service unavailable', { status: 500 });
    }
}
