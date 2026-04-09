import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { verifyTransactionPIN } from '../../utils/security';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

interface BankAccount {
    id: number;
    accountNumber: string;
    bankName: string;
    isVerified: boolean;
}

export const WithdrawMoney = () => {
    const [accounts, setAccounts] = useState<BankAccount[]>([]);
    const [loading, setLoading] = useState(true);
    const [amount, setAmount] = useState('');
    const [selectedAccount, setSelectedAccount] = useState<number | null>(null);
    const [withdrawing, setWithdrawing] = useState(false);

    const [showPinModal, setShowPinModal] = useState(false);
    const [pin, setPin] = useState('');
    const [pinError, setPinError] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        const fetchAccounts = async () => {
            try {
                const response = await api.get('/bank/accounts');
                if (response.data.success) {
                    const verifiedAccounts = response.data.data.filter((acc: BankAccount) => acc.isVerified);
                    setAccounts(verifiedAccounts);
                    if (verifiedAccounts.length > 0) {
                        setSelectedAccount(verifiedAccounts[0].id);
                    }
                } else {
                    window.alert(response.data.message || 'Failed to fetch bank accounts');
                }
            } catch (error: any) {
                console.error('Fetch accounts error:', error);
                window.alert(error.response?.data?.message || 'Failed to fetch bank accounts');
            } finally {
                setLoading(false);
            }
        };
        fetchAccounts();
    }, []);

    const handleInitiateWithdrawal = (e: React.FormEvent) => {
        e.preventDefault();
        const amt = parseFloat(amount);
        if (isNaN(amt) || amt <= 0) {
            window.alert('Please enter a valid positive amount.');
            return;
        }
        if (!selectedAccount) {
            window.alert('Please select a linked bank account.');
            return;
        }

        setPin('');
        setPinError('');
        setShowPinModal(true);
    };

    const confirmWithdrawalWithPin = async () => {
        if (!pin || pin.length < 4) {
            setPinError('Please enter your full PIN');
            return;
        }

        const isPinValid = await verifyTransactionPIN(pin);
        if (!isPinValid) {
            setPinError('Incorrect PIN');
            return;
        }

        setShowPinModal(false);
        setWithdrawing(true);

        try {
            const response = await api.post('/bank/withdraw', {
                amount: parseFloat(amount),
                bankAccountId: selectedAccount
            });

            if (response.data.success) {
                window.alert(response.data.message || 'Withdrawal successful! The money will be transferred to your bank account soon.');
                navigate('/');
            } else {
                window.alert(response.data.message || 'Failed to process withdrawal');
            }
        } catch (error: any) {
            window.alert(error.response?.data?.message || 'Failed to process withdrawal');
        } finally {
            setWithdrawing(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading accounts...</div>;

    if (accounts.length === 0) {
        return (
            <div className="max-w-md mx-auto mt-10 text-center">
                <Card>
                    <CardContent className="pt-8 pb-8 space-y-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2 border border-gray-200 shadow-sm">
                            <span className="text-3xl">🏦</span>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900">No Verified Bank Accounts</h3>
                        <p className="text-gray-500 text-sm">Please link and verify a bank account before withdrawing.</p>
                        <div className="pt-4">
                            <Button onClick={() => navigate('/link-bank')} fullWidth>Link a Bank Account</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="max-w-md mx-auto mt-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Withdraw Money</h1>

            <div className="mb-6 space-y-3">
                <label className="block text-sm font-semibold text-gray-700">Select Bank Account</label>
                {accounts.map((acc) => (
                    <div
                        key={acc.id}
                        onClick={() => setSelectedAccount(acc.id)}
                        className={`p-4 border rounded-xl cursor-pointer transition-colors flex items-center justify-between ${selectedAccount === acc.id
                                ? 'border-blue-600 bg-blue-50'
                                : 'border-gray-200 bg-white hover:border-blue-300'
                            }`}
                    >
                        <div>
                            <p className={`font-bold ${selectedAccount === acc.id ? 'text-blue-900' : 'text-gray-900'}`}>{acc.bankName}</p>
                            <p className={`text-sm ${selectedAccount === acc.id ? 'text-blue-700' : 'text-gray-500'}`}>****{acc.accountNumber.slice(-4)}</p>
                        </div>
                        {selectedAccount === acc.id && (
                            <span className="text-blue-600 font-bold text-xl">✓</span>
                        )}
                    </div>
                ))}
            </div>

            <Card>
                <CardContent className="pt-6">
                    <form onSubmit={handleInitiateWithdrawal} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Amount to Withdraw (₹)</label>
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
                        <Button type="submit" fullWidth disabled={withdrawing || !amount}>
                            {withdrawing ? 'Processing...' : 'Withdraw Money'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <Modal
                isOpen={showPinModal}
                onClose={() => { setShowPinModal(false); setPin(''); setPinError(''); }}
                title="Confirm Withdrawal"
            >
                <div className="space-y-4 flex flex-col items-center">
                    <p className="text-sm text-gray-600 text-center">Enter your transaction PIN to confirm the withdrawal of ₹{amount}.</p>
                    <Input
                        type="password"
                        placeholder="****"
                        value={pin}
                        onChange={(e) => {
                            setPin(e.target.value);
                            setPinError('');
                        }}
                        maxLength={4}
                        className="text-center tracking-[0.5em] text-2xl"
                    />
                    {pinError && <p className="text-red-500 text-sm font-medium">{pinError}</p>}
                    <Button onClick={confirmWithdrawalWithPin} fullWidth disabled={pin.length < 4 || withdrawing}>
                        Confirm
                    </Button>
                </div>
            </Modal>
        </div>
    );
};
