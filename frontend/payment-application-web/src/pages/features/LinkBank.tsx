import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { BuildingLibraryIcon as BankIcon, CheckCircleIcon, XCircleIcon, ClockIcon, PlusIcon } from '@heroicons/react/24/outline'; // Or adapt to lucide

interface BankAccount {
    id: number;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    isVerified: boolean;
    status?: string;
    rejectionReason?: string;
}

export const LinkBank = () => {
    const [accounts, setAccounts] = useState<BankAccount[]>([]);
    const [loading, setLoading] = useState(true);
    const [accountNumber, setAccountNumber] = useState('');
    const [ifscCode, setIfscCode] = useState('');
    const [bankName, setBankName] = useState('');
    const [linking, setLinking] = useState(false);
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const response = await api.get('/bank/accounts');
            if (response.data.success) {
                setAccounts(response.data.data);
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

    const handleLinkBank = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!accountNumber || !ifscCode || !bankName) {
            window.alert('Please fill in all details');
            return;
        }

        setLinking(true);
        try {
            const response = await api.post('/bank/link', { accountNumber, ifscCode, bankName });
            if (response.data.success) {
                window.alert('Bank account linked successfully!');
                setShowForm(false);
                setAccountNumber('');
                setIfscCode('');
                setBankName('');
                fetchAccounts();
            } else {
                window.alert(response.data.message || 'Failed to link bank account');
            }
        } catch (error: any) {
            console.error('Link bank error:', error);
            window.alert(error.response?.data?.message || 'Failed to link bank account');
        } finally {
            setLinking(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading accounts...</div>;

    const renderAccount = (item: BankAccount) => {
        return (
            <div key={item.id} className="bg-white rounded-xl p-5 mb-4 border border-gray-200 shadow-sm flex flex-col gap-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                            <span className="text-xl">🏦</span>
                        </div>
                        <div>
                            <p className="font-bold text-gray-900">{item.bankName}</p>
                            <p className="text-sm text-gray-500">****{item.accountNumber.slice(-4)}</p>
                        </div>
                    </div>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-gray-500">IFSC: {item.ifscCode}</p>
                        {item.status === 'REJECTED' && item.rejectionReason && (
                            <p className="text-xs text-red-500 mt-1">Reason: {item.rejectionReason}</p>
                        )}
                    </div>
                    <div>
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${item.isVerified ? 'bg-green-100 text-green-700' :
                                item.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                                    'bg-yellow-100 text-yellow-700'
                            }`}>
                            {item.isVerified ? 'Verified' : item.status === 'REJECTED' ? 'Rejected' : 'Pending'}
                        </span>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-2xl mx-auto mt-6 space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Bank Accounts</h1>
                {!showForm && accounts.length > 0 && (
                    <Button size="sm" onClick={() => setShowForm(true)}>+ Add New</Button>
                )}
            </div>

            {!showForm ? (
                accounts.length > 0 ? (
                    <div className="space-y-4">
                        {accounts.map(renderAccount)}
                    </div>
                ) : (
                    <Card>
                        <CardContent className="pt-10 pb-10 flex flex-col items-center justify-center text-center">
                            <span className="text-5xl mb-4">🏦</span>
                            <h3 className="text-lg font-bold text-gray-900">No bank accounts linked</h3>
                            <p className="text-sm text-gray-500 mb-6">Link a bank account to start withdrawing money.</p>
                            <Button onClick={() => setShowForm(true)}>Add Bank Account</Button>
                        </CardContent>
                    </Card>
                )
            ) : (
                <Card>
                    <CardHeader>
                        <CardTitle>Link New Account</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleLinkBank} className="space-y-4">
                            <Input
                                label="Bank Name"
                                value={bankName}
                                onChange={(e) => setBankName(e.target.value)}
                                placeholder="e.g. State Bank of India"
                                required
                            />
                            <Input
                                label="Account Number"
                                type="number"
                                value={accountNumber}
                                onChange={(e) => setAccountNumber(e.target.value)}
                                placeholder="Enter Account Number"
                                required
                            />
                            <Input
                                label="IFSC Code"
                                value={ifscCode}
                                onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                                placeholder="Enter IFSC Code"
                                required
                                className="uppercase"
                            />

                            <div className="flex gap-4 pt-4">
                                <Button type="button" variant="ghost" onClick={() => setShowForm(false)} className="flex-1">
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={linking} className="flex-1">
                                    {linking ? 'Linking...' : 'Link Bank'}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};
