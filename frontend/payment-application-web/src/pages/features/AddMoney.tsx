import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

export const AddMoney = () => {
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount || parseFloat(amount) <= 0) {
            window.alert('Please enter a valid amount');
            return;
        }

        try {
            setLoading(true);
            const orderRes = await api.post(`/wallet/create-order?amount=${amount}`);

            if (orderRes.data.success) {
                const orderData = orderRes.data.data;
                // Simulating immediate success for this demo
                setTimeout(async () => {
                    try {
                        const verifyRes = await api.post('/wallet/verify-payment', {
                            amount: parseFloat(amount),
                            razorpayPaymentId: `sim_pay_${Date.now()}`,
                            razorpayOrderId: orderData.orderId,
                            razorpaySignature: 'sim_signature'
                        });

                        if (verifyRes.data.success) {
                            window.alert('Money added to wallet');
                            navigate('/');
                        }
                    } catch (e: any) {
                        window.alert(e.response?.data?.message || 'Verification Failed');
                    } finally {
                        setLoading(false);
                    }
                }, 1500);

            } else {
                window.alert('Failed to create order');
                setLoading(false);
            }
        } catch (e: any) {
            window.alert(e.response?.data?.message || 'Transaction failed');
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-gray-900">Add Money to Wallet</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleAdd} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Amount (₹)</label>
                            <Input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                                required
                                min="1"
                                step="0.01"
                                className="text-2xl font-bold py-6 text-center"
                            />
                        </div>
                        <Button type="submit" fullWidth disabled={loading}>
                            {loading ? 'Processing...' : 'Proceed to Pay'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};
