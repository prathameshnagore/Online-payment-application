import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { LogOut, ChevronRight } from 'lucide-react';
import { logout } from '../../store/authSlice';
import api from '../../services/api';
import { isBiometricSupported, isBiometricLoginEnabled, enableBiometricLogin, hasTransactionPIN } from '../../utils/security';

export const Profile = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [bioSupported, setBioSupported] = useState(false);
    const [bioEnabled, setBioEnabled] = useState(false);
    const [pinSet, setPinSet] = useState(false);
    const [kycStatus, setKycStatus] = useState('UNVERIFIED');

    useEffect(() => {
        const checkData = async () => {
            setBioSupported(await isBiometricSupported());
            setBioEnabled(await isBiometricLoginEnabled());
            setPinSet(await hasTransactionPIN());

            try {
                const response = await api.get('/kyc/status');
                setKycStatus(response.data.status);
            } catch (e) {
                // Ignore error
            }
        };
        checkData();
    }, []);

    const toggleBiometric = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.checked;
        setBioEnabled(value);
        await enableBiometricLogin(value);
    };

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            localStorage.removeItem('userToken');
            dispatch(logout());
            navigate('/login');
        }
    };

    const getKycBadge = () => {
        switch (kycStatus) {
            case 'APPROVED': return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Verified</span>;
            case 'PENDING': return <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">Pending</span>;
            case 'REJECTED': return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">Rejected</span>;
            default: return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">Unverified</span>;
        }
    };

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="flex flex-col items-center py-6 text-center">
                <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center text-3xl font-bold mb-4">
                    {user?.name?.charAt(0).toUpperCase()}
                </div>
                <h2 className="text-2xl font-bold text-gray-900">{user?.name}</h2>
                <p className="text-gray-500">{user?.email}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center text-center">
                <h3 className="font-semibold text-gray-900 mb-4">My QR Code (ID: {user?.uniqueUserId})</h3>
                <div className="p-4 bg-white border border-gray-200 rounded-xl">
                    <QRCodeSVG value={user?.uniqueUserId || 'INVALID'} size={180} />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden text-left">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 font-semibold text-gray-700 text-sm uppercase tracking-wider">
                    Account
                </div>
                <div className="divide-y divide-gray-100">
                    <SettingRow onClick={() => navigate('/kyc-verification')} label="KYC Verification" rightElement={getKycBadge()} />
                    <SettingRow onClick={() => navigate('/link-bank')} label="Linked Bank Accounts" />
                    <SettingRow onClick={() => navigate('/withdraw-money')} label="Withdraw to Bank" />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden text-left">
                <div className="px-4 py-3 bg-gray-50 border-b border-gray-100 font-semibold text-gray-700 text-sm uppercase tracking-wider">
                    Security Settings
                </div>
                <div className="divide-y divide-gray-100">
                    {bioSupported && (
                        <div className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                            <span className="text-gray-700 font-medium">Enable Biometric Login</span>
                            <input type="checkbox" checked={bioEnabled} onChange={toggleBiometric} className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500" />
                        </div>
                    )}
                    <SettingRow onClick={() => navigate('/pin-setup')} label={pinSet ? 'Change Transaction PIN' : 'Set Transaction PIN'} />
                </div>
            </div>

            <button onClick={handleLogout} className="flex items-center justify-center w-full py-4 bg-white rounded-xl shadow-sm border border-red-100 text-red-600 hover:bg-red-50 transition-colors font-medium">
                <LogOut className="w-5 h-5 mr-2" />
                Logout
            </button>
        </div>
    );
};

const SettingRow = ({ onClick, label, rightElement }: { onClick: () => void, label: string, rightElement?: React.ReactNode }) => (
    <div onClick={onClick} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors cursor-pointer">
        <div className="flex items-center space-x-3">
            <span className="text-gray-700 font-medium">{label}</span>
            {rightElement}
        </div>
        <ChevronRight className="w-5 h-5 text-gray-400" />
    </div>
);
