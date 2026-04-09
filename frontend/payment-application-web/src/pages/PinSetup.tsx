import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { setTransactionPIN } from '../utils/security';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';

export const PinSetup = () => {
    const [pin, setPin] = useState('');
    const [confirmPin, setConfirmPin] = useState('');
    const navigate = useNavigate();

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        if (pin.length !== 4) {
            window.alert('PIN must be exactly 4 digits');
            return;
        }
        if (pin !== confirmPin) {
            window.alert('PINs do not match');
            return;
        }

        await setTransactionPIN(pin);
        window.alert('Transaction PIN has been set securely');
        navigate('/');
    };

    return (
        <div className="max-w-md mx-auto mt-10">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl text-center text-blue-600">Set Transaction PIN</CardTitle>
                    <p className="text-center text-sm text-gray-300 mt-2">Enter a 4-digit PIN to secure your transfers.</p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSave} className="space-y-4">
                        <Input
                            type="password"
                            placeholder="Enter 4-digit PIN"
                            value={pin}
                            onChange={(e) => setPin(e.target.value)}
                            maxLength={4}
                            required
                            className="text-center tracking-[0.5em] text-xl font-bold"
                        />
                        <Input
                            type="password"
                            placeholder="Confirm 4-digit PIN"
                            value={confirmPin}
                            onChange={(e) => setConfirmPin(e.target.value)}
                            maxLength={4}
                            required
                            className="text-center tracking-[0.5em] text-xl font-bold"
                        />
                        <Button type="submit" fullWidth>
                            Save PIN
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};
