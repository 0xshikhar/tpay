'use client';

import { ChatInterface } from '@/components/features/chat/ChatInterface';

export default function AgentPage() {
    return (
        <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
            <div>
                <h1 className="text-2xl font-bold">Payment Assistant</h1>
                <p className="text-muted-foreground">Chat with x402 AI to manage your finances.</p>
            </div>
            <ChatInterface />
        </div>
    );
}
