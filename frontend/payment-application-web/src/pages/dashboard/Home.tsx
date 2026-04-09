import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle, Send, QrCode, ArrowDownCircle } from 'lucide-react';
import api from '../../services/api';
import { updateUser } from '../../store/authSlice';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

export const Home = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const [pendingRequests, setPendingRequests] = useState<any[]>([]);
    const [requestLoading, setRequestLoading] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const fetchProfile = async () => {
        try {
            const res = await api.get('/wallet/profile');
            if (res.data.success) {
                dispatch(updateUser(res.data.data));
            }
        } catch (e) {
            console.log('Error fetching profile', e);
        }
    };

    const fetchPendingRequests = async () => {
        try {
            const res = await api.get('/requests/pending');
            if (res.data.success) {
                setPendingRequests(res.data.data);
            }
        } catch (e) {
            console.log('Error fetching pending requests', e);
        }
    };

    const handleRequestAction = async (requestId: number, action: 'accept' | 'reject') => {
        setRequestLoading(true);
        try {
            const res = await api.post(`/requests/${action}/${requestId}`);
            if (res.data.success) {
                window.alert(`Request ${action}ed!`);
                fetchPendingRequests();
                fetchProfile();
            } else {
                window.alert(res.data.message);
            }
        } catch (e: any) {
            window.alert(e.response?.data?.message || `Failed to ${action} request`);
        } finally {
            setRequestLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
        fetchPendingRequests();
    }, []);

    return (
        <div className="space-y-6">
            <header className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Hello, {user?.name}</h2>
                    <p className="text-sm text-gray-500">ID: {user?.uniqueUserId}</p>
                </div>
            </header>

            <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-lg">
                <p className="text-blue-100 text-sm font-medium mb-2">Wallet Balance</p>
                <h1 className="text-4xl font-bold">₹{user?.balance?.toFixed(2) || '0.00'}</h1>
            </div>

            <div className="grid grid-cols-4 gap-4 sm:gap-6">
                <ActionItem icon={<PlusCircle />} label="Add Money" onClick={() => navigate('/add-money')} />
                <ActionItem icon={<Send />} label="Send" onClick={() => navigate('/send-money')} />
                <ActionItem icon={<QrCode />} label="Scan & Pay" onClick={() => navigate('/scanner')} />
                <ActionItem icon={<ArrowDownCircle />} label="Request" onClick={() => navigate('/request-money')} />
            </div>

            {pendingRequests.length > 0 && (
                <div className="space-y-3">
                    <h3 className="text-lg font-bold text-gray-900">Pending Requests</h3>
                    {pendingRequests.map((req) => (
                        <Card key={req.id}>
                            <CardContent className="flex items-center justify-between pt-6">
                                <div>
                                    <p className="font-bold text-gray-900">{req.requestFrom.name}</p>
                                    <p className="text-sm text-gray-500">is requesting ₹{req.amount.toFixed(2)}</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button size="sm" onClick={() => handleRequestAction(req.id, 'accept')} disabled={requestLoading}>Accept</Button>
                                    <Button size="sm" variant="danger" onClick={() => handleRequestAction(req.id, 'reject')} disabled={requestLoading}>Reject</Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
                    <Link to="/history" className="text-sm font-medium text-blue-600 hover:text-blue-700">View All</Link>
                </div>
            </div>
        </div>
    );
};

const ActionItem = ({ icon, label, onClick }: { icon: React.ReactNode, label: string, onClick: () => void }) => (
    <button onClick={onClick} className="flex flex-col items-center group focus:outline-none w-full">
        <div className="flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-blue-50 text-blue-600 rounded-2xl mb-2 group-hover:bg-blue-100 transition-colors hover:shadow-sm ring-1 ring-blue-100">
            {React.cloneElement(icon as React.ReactElement, { className: 'w-6 h-6 sm:w-8 sm:h-8' })}
        </div>
        <span className="text-xs sm:text-sm font-medium text-gray-700">{label}</span>
    </button>
);
