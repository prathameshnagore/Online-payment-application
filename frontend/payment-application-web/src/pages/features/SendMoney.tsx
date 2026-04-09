import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';
import { hasTransactionPIN, verifyTransactionPIN } from '../../utils/security';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

export const SendMoney = () => {
    const [receiverUserId, setReceiverUserId] = useState('');
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const [verifyPinVisible, setVerifyPinVisible] = useState(false);
    const [enteredPin, setEnteredPin] = useState('');
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (location.state?.receiverUserId) {
            setReceiverUserId(location.state.receiverUserId);
        }
    }, [location.state]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!receiverUserId || !amount) {
            window.alert('Please enter Receiver ID and Amount');
            return;
        }

        const hasPin = await hasTransactionPIN();
        if (!hasPin) {
            window.alert('Please set up a Transaction PIN in your Profile first before sending money.');
            navigate('/pin-setup');
            return;
        }

        setVerifyPinVisible(true);
    };

    const processTransfer = async () => {
        if (enteredPin.length !== 4) {
            window.alert('PIN must be 4 digits');
            return;
        }

        const isValid = await verifyTransactionPIN(enteredPin);
        if (!isValid) {
            window.alert('Invalid PIN');
            setEnteredPin('');
            return;
        }

        setVerifyPinVisible(false);
        setEnteredPin('');

        try {
            setLoading(true);
            const res = await api.post('/wallet/transfer', {
                receiverUserId,
                amount: parseFloat(amount),
                description: description || 'Transfer via Wallet'
            });

            if (res.data.success) {
                window.alert('Money sent successfully');
                navigate('/');
            } else {
                window.alert(res.data.message);
            }
        } catch (e: any) {
            window.alert(e.response?.data?.message || 'Transaction failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-gray-900">Send Money</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSend} className="space-y-4">
                        <Input
                            label="Send To (User ID)"
                            value={receiverUserId}
                            onChange={(e) => setReceiverUserId(e.target.value)}
                            placeholder="e.g. A1B2C3D4"
                            required
                        />
                        <Input
                            label="Amount (₹)"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="0.00"
                            min="1"
                            step="0.01"
                            required
                        />
                        <Input
                            label="Description (Optional)"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What's this for?"
                        />
                        <div className="pt-2">
                            <Button type="submit" fullWidth disabled={loading}>
                                {loading ? 'Processing...' : 'Send Money'}
                            </Button>
                        </div>
                    </form>

                    <div className="mt-8 pt-6 border-t border-gray-100">
                        <h4 className="text-sm font-semibold text-gray-900 mb-2">Friends on App</h4>
                        <p className="text-sm text-gray-500 bg-gray-50 px-3 py-2 rounded-md">
                            Contact syncing is not available on the Web version. Please enter the Recipient's User ID directly.
                        </p>
                    </div>
                </CardContent>
            </Card>

            <Modal
                isOpen={verifyPinVisible}
                onClose={() => { setVerifyPinVisible(false); setEnteredPin(''); }}
                title="Enter Transaction PIN"
            >
                <div className="space-y-4 flex flex-col items-center">
                    <p className="text-sm text-gray-600 text-center">Please confirm your identity to complete this transfer.</p>
                    <Input
                        type="password"
                        placeholder="****"
                        value={enteredPin}
                        onChange={(e) => setEnteredPin(e.target.value)}
                        maxLength={4}
                        className="text-center tracking-[0.5em] text-2xl"
                    />
                    <Button onClick={processTransfer} fullWidth disabled={enteredPin.length !== 4}>
                        Confirm Transfer
                    </Button>
                </div>
            </Modal>
        </div>
    );
};
