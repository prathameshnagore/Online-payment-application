import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { Card, CardContent } from '../../components/ui/Card';

export const History = () => {
    const [transactions, setTransactions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { user } = useSelector((state: RootState) => state.auth);

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                const res = await api.get('/wallet/transactions');
                if (res.data.success) {
                    setTransactions(res.data.data);
                }
            } catch (e) {
                console.log('Error fetching history', e);
            } finally {
                setLoading(false);
            }
        };
        fetchTransactions();
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-500">Loading history...</div>;

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Transaction History</h1>

            {transactions.length === 0 ? (
                <div className="text-center text-gray-500 mt-10">No transactions found</div>
            ) : (
                <div className="space-y-3">
                    {transactions.map(item => {
                        const isSender = item?.sender?.id === user?.id;
                        const isAddMoney = item?.type === 'ADD_MONEY';

                        let amountColor = 'text-gray-900';
                        let prefix = '';
                        let title = '';

                        if (isAddMoney) {
                            amountColor = 'text-green-600';
                            prefix = '+';
                            title = 'Added to Wallet';
                        } else if (isSender) {
                            amountColor = 'text-red-500';
                            prefix = '-';
                            title = `Paid to ${item?.receiver?.name}`;
                        } else {
                            amountColor = 'text-green-600';
                            prefix = '+';
                            title = `Received from ${item?.sender?.name}`;
                        }

                        const date = new Date(item.timestamp).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        });

                        return (
                            <Card key={item.id}>
                                <CardContent className="flex items-center justify-between p-4 pb-4">
                                    <div>
                                        <p className="font-bold text-gray-900">{title}</p>
                                        <p className="text-xs text-gray-500 my-1">{date}</p>
                                        <p className="text-sm text-gray-600">{item.description}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className={`font-bold text-lg ${amountColor}`}>
                                            {prefix}₹{item.amount.toFixed(2)}
                                        </p>
                                        <span className="inline-block mt-1 px-2 py-0.5 bg-gray-100 text-gray-700 text-xs rounded uppercase tracking-wider font-semibold">
                                            {item.status}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
