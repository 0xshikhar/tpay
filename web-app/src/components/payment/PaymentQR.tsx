'use client';

import { useState } from 'react';
import QRCode from 'react-qr-code';
import { Share2, Download, Copy, CheckCircle, QrCode } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentQRProps {
    address: string;
    recipientName?: string;
    amount?: string;
}

export function PaymentQR({ address, recipientName = 'User', amount }: PaymentQRProps) {
    const [copied, setCopied] = useState(false);

    // Standard EVM payment link format? For now just address. 
    // Ideally: ethereum:0x..?value=... but plain address is safer for general compatibility
    const paymentUrl = address;

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(paymentUrl);
            setCopied(true);
            toast.success('Address copied!');
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            toast.error('Failed to copy');
        }
    };

    const handleDownloadQR = () => {
        const wrapper = document.getElementById('cpay-qr-code');
        const svg = wrapper?.querySelector('svg');
        if (!svg) return;

        const clonedSvg = svg.cloneNode(true) as SVGElement;
        clonedSvg.setAttribute('width', '512');
        clonedSvg.setAttribute('height', '512');

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const size = 512;
        canvas.width = size;
        canvas.height = size;

        const svgData = new XMLSerializer().serializeToString(clonedSvg);
        const img = new Image();

        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        img.onload = () => {
            // Dark background with gradient
            const gradient = ctx.createLinearGradient(0, 0, size, size);
            gradient.addColorStop(0, '#0f172a'); // slate-900
            gradient.addColorStop(1, '#1e1b4b'); // indigo-950
            ctx.fillStyle = gradient;
            ctx.fillRect(0, 0, size, size);

            // Add padding
            const padding = 40;
            const qrSize = size - (padding * 2);

            // White background for QR code
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(padding, padding, qrSize, qrSize);

            // Draw QR code
            ctx.drawImage(img, padding, padding, qrSize, qrSize);

            // Download
            const link = document.createElement('a');
            link.download = `cpay-qr-${address.slice(0, 8)}.png`;
            link.href = canvas.toDataURL('image/png', 1.0);
            link.click();

            URL.revokeObjectURL(url);
            toast.success('QR code downloaded!');
        };

        img.onerror = () => {
            toast.error('Failed to download QR code');
        };

        img.src = url;
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `Pay ${recipientName} on Cronos`,
                    text: `Send payments to ${recipientName} on Cronos testnet`,
                    url: paymentUrl,
                });
            } catch (error) {
                // User cancelled or error
                if ((error as Error).name !== 'AbortError') {
                    handleCopy();
                }
            }
        } else {
            handleCopy();
        }
    };

    return (
        <div className="w-full max-w-sm mx-auto space-y-4">
            {/* QR Code Card */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <QrCode className="w-5 h-5 text-orange-600" />
                        <h3 className="font-semibold text-gray-900">Payment QR</h3>
                    </div>
                    {amount && (
                        <span className="text-sm px-2 py-1 rounded bg-orange-50 text-orange-600 font-medium">
                            {amount} USDC
                        </span>
                    )}
                </div>

                <div className="bg-white p-4 rounded-lg flex justify-center">
                    <div id="cpay-qr-code" style={{ lineHeight: 0 }}>
                        <QRCode
                            value={paymentUrl}
                            size={200}
                            level="H"
                            fgColor="#ea580c" // orange-600
                            bgColor="#FFFFFF"
                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            viewBox="0 0 256 256"
                        />
                    </div>
                </div>
            </div>

            {/* Payment URL (Address) */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                    Wallet Address
                </label>
                <div className="flex items-center gap-2">
                    <input
                        type="text"
                        value={paymentUrl}
                        readOnly
                        className="flex-1 px-3 py-2 text-sm rounded-lg bg-gray-50 border border-gray-200 focus:outline-none focus:border-orange-500 text-gray-600"
                    />
                    <button
                        onClick={handleCopy}
                        className="p-2 rounded-lg bg-white border border-gray-200 hover:border-orange-500 transition-colors"
                        title="Copy address"
                    >
                        {copied ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                            <Copy className="h-4 w-4 text-orange-600" />
                        )}
                    </button>
                </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
                <button
                    onClick={handleShare}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-orange-600 text-white font-medium hover:bg-orange-700 transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                    <Share2 className="h-4 w-4" />
                    <span>Share</span>
                </button>
                <button
                    onClick={handleDownloadQR}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-white border border-gray-200 hover:border-orange-500 text-gray-700 transition-colors flex items-center justify-center gap-2"
                >
                    <Download className="h-4 w-4" />
                    <span>Download</span>
                </button>
            </div>

            {/* Info Text */}
            <p className="text-xs text-center text-muted-foreground mt-4">
                Scan to pay on Cronos testnet Testnet
            </p>
        </div>
    );
}
