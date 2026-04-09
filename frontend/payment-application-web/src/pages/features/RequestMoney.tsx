import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import api from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

export const RequestMoney = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [receiverId, setReceiverId] = useState('');
    const [amount, setAmount] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!receiverId || !amount) {
            window.alert("Please fill in all fields");
            return;
        }

        if (user?.kycStatus !== 'APPROVED') {
            window.alert("Please complete your KYC verification to request money.");
            navigate('/kyc-verification');
            return;
        }

        setLoading(true);
        try {
            const res = await api.post('/requests/send', {
                receiverUserId: receiverId.toUpperCase(),
                amount: parseFloat(amount)
            });

            if (res.data.success) {
                window.alert("Money request sent successfully!");
                navigate('/');
            } else {
                window.alert(res.data.message || "Something went wrong");
            }
        } catch (error: any) {
            console.error(error);
            window.alert(error.response?.data?.message || "Recipent user not found or server error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-gray-900">Request Money</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRequest} className="space-y-4">
                        <Input
                            label="Recipient ID"
                            value={receiverId}
                            onChange={(e) => setReceiverId(e.target.value.toUpperCase())}
                            placeholder="Enter Recipient ID"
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
                        <div className="pt-2">
                            <Button type="submit" fullWidth disabled={loading}>
                                {loading ? 'Sending Request...' : 'Send Request'}
                            </Button>
                        </div>
                    </form>

                    <div className="mt-6 p-4 bg-blue-50 text-blue-800 rounded-xl text-sm leading-relaxed border border-blue-100">
                        <strong>Info:</strong> The recipient will receive a notification and can choose to accept or reject your request.
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
