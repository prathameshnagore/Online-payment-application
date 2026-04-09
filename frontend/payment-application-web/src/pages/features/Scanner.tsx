import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent } from '../../components/ui/Card';

export const Scanner = () => {
    const [userId, setUserId] = useState('');
    const navigate = useNavigate();

    const handleProceed = (e: React.FormEvent) => {
        e.preventDefault();
        if (userId.trim()) {
            navigate('/send-money', { state: { receiverUserId: userId.trim() } });
        }
    };

    return (
        <div className="max-w-md mx-auto mt-6 space-y-6">
            <div className="text-center">
                <h1 className="text-2xl font-bold text-gray-900">Scan & Pay</h1>
                <p className="text-gray-500 mt-2 text-sm">Use your camera to scan a wallet QR code</p>
            </div>

            <Card>
                <CardContent className="pt-6">
                    <div className="bg-gray-900 rounded-2xl aspect-square flex flex-col items-center justify-center relative overflow-hidden mb-6">
                        <div className="w-48 h-48 border-2 border-green-400 rounded-xl absolute">
                            <div className="w-full h-1 bg-green-400 opacity-50 absolute animate-[scan_2s_ease-in-out_infinite]" />
                        </div>
                        <p className="text-gray-400 text-sm mt-64 z-10">Camera preview not supported in web browser</p>
                    </div>

                    <div className="text-center">
                        <p className="text-sm font-semibold text-gray-500 uppercase tracking-widest mb-4">OR</p>

                        <form onSubmit={handleProceed} className="space-y-4">
                            <Input
                                placeholder="Enter User ID manually"
                                value={userId}
                                onChange={(e) => setUserId(e.target.value.toUpperCase())}
                                className="text-center font-mono tracking-widest uppercase"
                            />
                            <Button type="submit" fullWidth disabled={!userId.trim()}>
                                Proceed to Pay
                            </Button>
                        </form>
                    </div>
                </CardContent>
            </Card>

            <style>{`
                @keyframes scan {
                    0% { top: 0; }
                    50% { top: 100%; }
                    100% { top: 0; }
                }
            `}</style>
        </div>
    );
};
