'use client';

import React, { useState, useEffect } from "react";
import { X, Check, CircleNotch, Warning } from "@phosphor-icons/react";
import { toast } from "sonner";

interface SetupUsernameModalProps {
    isOpen: boolean;
    onClose: () => void;
    userWalletAddress: string;
    onSuccess?: (username: string) => void;
}

export function SetupUsernameModal({
    isOpen,
    onClose,
    userWalletAddress,
    onSuccess,
}: SetupUsernameModalProps) {
    const [username, setUsername] = useState("");
    const [isChecking, setIsChecking] = useState(false);
    const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Check username availability as user types
    useEffect(() => {
        const checkAvailability = async () => {
            if (username.length < 3) {
                setIsAvailable(null);
                setError(null);
                return;
            }

            // Validate format
            const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
            if (!usernameRegex.test(username)) {
                setIsAvailable(false);
                setError("Username must be 3-20 characters (letters, numbers, underscore only)");
                return;
            }

            setIsChecking(true);
            setError(null);

            try {
                const response = await fetch(`/api/username/check?username=${encodeURIComponent(username)}`);
                const data = await response.json();

                if (response.ok) {
                    setIsAvailable(data.available);
                    if (!data.available) {
                        setError("Username already taken");
                    }
                } else {
                    setError(data.error || "Failed to check username");
                    setIsAvailable(false);
                }
            } catch (error) {
                console.error("Error checking username:", error);
                setError("Failed to check username");
                setIsAvailable(false);
            } finally {
                setIsChecking(false);
            }
        };

        const debounce = setTimeout(checkAvailability, 500);
        return () => clearTimeout(debounce);
    }, [username]);

    const handleSave = async () => {
        if (!isAvailable || !username) {
            toast.error("Please enter a valid, available username");
            return;
        }

        setIsSaving(true);

        try {
            const response = await fetch("/api/username/update", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    walletAddress: userWalletAddress,
                    username: username,
                }),
            });

            const data = await response.json();

            if (response.ok) {
                toast.success("Username saved!");
                onSuccess?.(username);
                onClose();
            } else {
                toast.error(data.error || "Failed to save username");
            }
        } catch (error) {
            console.error("Error saving username:", error);
            toast.error("Failed to save username");
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden flex flex-col shadow-xl transform transition-all scale-100 animate-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900">Claim Your Handle</h2>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                        disabled={isSaving}
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">
                    <div>
                        <p className="text-gray-500 mb-4">
                            Choose a unique @handle to receive payments easily on cPay.
                        </p>

                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-medium">@</span>
                            <input
                                type="text"
                                placeholder="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                                className="w-full pl-8 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium transition-all"
                                disabled={isSaving}
                                autoFocus
                            />

                            {/* Status Indicator */}
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                {isChecking && <CircleNotch className="animate-spin text-gray-400" size={20} />}
                                {!isChecking && isAvailable === true && (
                                    <Check className="text-green-500" size={20} weight="bold" />
                                )}
                                {!isChecking && isAvailable === false && error && (
                                    <Warning className="text-red-500" size={20} weight="fill" />
                                )}
                            </div>
                        </div>

                        {/* Error/Success Message */}
                        {error && (
                            <p className="text-sm text-red-600 mt-2 flex items-center gap-1">
                                {error}
                            </p>
                        )}
                        {isAvailable === true && !error && (
                            <p className="text-sm text-green-600 mt-2">Username is available!</p>
                        )}

                        {/* Requirements */}
                        <div className="mt-4 text-xs text-gray-400 space-y-1">
                            <p>• 3-20 characters</p>
                            <p>• Letters, numbers, and underscore only</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-4 py-3 bg-white border border-gray-200 hover:bg-gray-50 rounded-xl font-medium text-gray-700 transition-colors"
                            disabled={isSaving}
                        >
                            Skip
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            disabled={!isAvailable || isSaving || isChecking}
                        >
                            {isSaving ? (
                                <>
                                    <CircleNotch className="animate-spin" size={18} />
                                    Saving...
                                </>
                            ) : "Claim Handle"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
