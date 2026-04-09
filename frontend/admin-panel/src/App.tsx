import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, FileCheck, AlertCircle, CheckCircle, XCircle, Eye, Landmark, Download } from 'lucide-react';

const API_KYC_URL = 'http://localhost:8057/api/admin/kyc';
const API_BANK_URL = 'http://localhost:8057/api/admin/bank';
const API_USERS_URL = 'http://localhost:8057/api/admin/users';
const API_TRANSACTIONS_URL = 'http://localhost:8057/api/admin/transactions';

interface UserDetail {
    id: number;
    name: string;
    email: string;
    phone: string;
    uniqueUserId: string;
    balance: number;
    kycStatus: string;
    isBlocked: boolean;
}

interface KycDetail {
    id: string;
    aadhaarNumber: string;
    panNumber: string;
    documentUrl: string;
    selfieUrl: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    rejectionReason?: string;
    submittedAt: string;
    user: {
        name: string;
        email: string;
    };
}

interface BankDetail {
    id: number;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    isVerified: boolean;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    rejectionReason?: string;
    user: {
        name: string;
        email: string;
    };
}

interface TransactionDetail {
    id: number;
    amount: number;
    type: 'ADD' | 'SEND' | 'WITHDRAW';
    status: 'SUCCESS' | 'FAILED' | 'PENDING';
    description: string;
    timestamp: string;
    sender: {
        name: string;
        email: string;
        uniqueUserId: string;
    } | null;
    receiver: {
        name: string;
        email: string;
        uniqueUserId: string;
    } | null;
}

type Tab = 'kyc' | 'bank' | 'users' | 'transactions';

function App() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [activeTab, setActiveTab] = useState<Tab>('kyc');
    const [bankViewType, setBankViewType] = useState<'pending' | 'all'>('pending');
    const [kycRequests, setKycRequests] = useState<KycDetail[]>([]);
    const [bankRequests, setBankRequests] = useState<BankDetail[]>([]);
    const [usersList, setUsersList] = useState<UserDetail[]>([]);
    const [transactionsList, setTransactionsList] = useState<TransactionDetail[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedKyc, setSelectedKyc] = useState<KycDetail | null>(null);
    const [selectedBank, setSelectedBank] = useState<BankDetail | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (token) {
            setIsLoggedIn(true);
            fetchAllData(token);
        }
    }, [activeTab]);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:8057/api/auth/login', {
                email: loginEmail,
                password: loginPassword
            });

            if (response.data.success) {
                const token = response.data.data.token;
                localStorage.setItem('adminToken', token);
                setIsLoggedIn(true);
                fetchAllData(token);
            } else {
                alert('Login failed: ' + response.data.message);
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Invalid credentials');
        }
    };

    const fetchAllData = (token: string) => {
        if (activeTab === 'kyc') fetchPendingKyc(token);
        else if (activeTab === 'bank') fetchPendingBanks(token, bankViewType);
        else if (activeTab === 'users') fetchUsers(token);
        else if (activeTab === 'transactions') fetchTransactions(token);
    };

    const fetchPendingKyc = async (token: string) => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_KYC_URL}/pending`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setKycRequests(response.data.data);
        } catch (error) {
            console.error('Error fetching KYC:', error);
            if (axios.isAxiosError(error) && error.response?.status === 403) {
                handleLogout();
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchPendingBanks = async (token: string, type: 'pending' | 'all' = 'pending') => {
        setLoading(true);
        try {
            const endpoint = type === 'pending' ? 'pending' : 'all';
            const response = await axios.get(`${API_BANK_URL}/${endpoint}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBankRequests(response.data.data);
        } catch (error) {
            console.error('Error fetching Banks:', error);
            if (axios.isAxiosError(error) && error.response?.status === 403) {
                handleLogout();
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async (token: string) => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_USERS_URL}/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsersList(response.data.data || []);
        } catch (error) {
            console.error('Error fetching Users:', error);
            if (axios.isAxiosError(error) && error.response?.status === 403) {
                handleLogout();
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchTransactions = async (token: string) => {
        setLoading(true);
        try {
            const response = await axios.get(`${API_TRANSACTIONS_URL}/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTransactionsList(response.data.data || []);
        } catch (error) {
            console.error('Error fetching Transactions:', error);
            if (axios.isAxiosError(error) && error.response?.status === 403) {
                handleLogout();
            }
        } finally {
            setLoading(false);
        }
    };

    const handleExportData = async () => {
        try {
            let url = '';
            let filename = '';
            if (activeTab === 'kyc') {
                url = `${API_KYC_URL}/export`;
                filename = 'kyc_data.csv';
            } else if (activeTab === 'transactions') {
                url = `${API_TRANSACTIONS_URL}/export`;
                filename = 'transactions_data.csv';
            } else if (activeTab === 'users') {
                url = `${API_USERS_URL}/export`;
                filename = 'users_data.csv';
            }

            if (!url) return;

            const response = await axios.get(url, {
                headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
                responseType: 'blob', // Important for file download
            });

            // Create a blob link to download
            const blobUrl = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = blobUrl;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Error exporting data:', error);
            alert(`Failed to export ${activeTab} data`);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        setIsLoggedIn(false);
        setKycRequests([]);
        setBankRequests([]);
        setUsersList([]);
        setTransactionsList([]);
    };

    const handleApprove = async (id: string | number) => {
        const token = localStorage.getItem('adminToken');
        const url = activeTab === 'kyc' ? `${API_KYC_URL}/approve/${id}` : `${API_BANK_URL}/approve/${id}`;
        try {
            await axios.post(url, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (activeTab === 'kyc') {
                setKycRequests(kycRequests.filter(r => r.id !== id));
                setSelectedKyc(null);
            } else {
                setBankRequests(bankRequests.filter(r => r.id !== id));
                setSelectedBank(null);
            }
            alert(`${activeTab === 'kyc' ? 'KYC' : 'Bank Account'} Approved`);
        } catch (error) {
            alert(`Error approving ${activeTab === 'kyc' ? 'KYC' : 'Bank Account'}`);
        }
    };

    const handleReject = async (id: string | number) => {
        if (!rejectionReason) {
            alert('Please provide a rejection reason');
            return;
        }
        const token = localStorage.getItem('adminToken');
        const url = activeTab === 'kyc' ? `${API_KYC_URL}/reject/${id}` : `${API_BANK_URL}/reject/${id}`;
        try {
            await axios.post(url, { rejectionReason }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (activeTab === 'kyc') {
                setKycRequests(kycRequests.filter(r => r.id !== id));
                setSelectedKyc(null);
            } else {
                setBankRequests(bankRequests.filter(r => r.id !== id));
                setSelectedBank(null);
            }
            setRejectionReason('');
            alert(`${activeTab === 'kyc' ? 'KYC' : 'Bank Account'} Rejected`);
        } catch (error) {
            alert(`Error rejecting ${activeTab === 'kyc' ? 'KYC' : 'Bank Account'}`);
        }
    };

    const handleToggleBlockUser = async (user: UserDetail) => {
        const token = localStorage.getItem('adminToken');
        const url = `${API_USERS_URL}/${user.id}/${user.isBlocked ? 'unblock' : 'block'}`;
        try {
            const response = await axios.post(url, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setUsersList(usersList.map(u => u.id === user.id ? { ...u, isBlocked: !user.isBlocked } : u));
                alert(`User successfully ${user.isBlocked ? 'unblocked' : 'blocked'}.`);
            } else {
                alert(`Error: ${response.data.message}`);
            }
        } catch (error: any) {
            alert(`Error: ${error.response?.data?.message || 'Failed to update user status.'}`);
        }
    };

    if (!isLoggedIn) {
        return (
            <div className="login-container" style={{
                display: 'flex',
                height: '100vh',
                width: '100vw',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: '#f4f7f6'
            }}>
                <div style={{
                    background: 'white',
                    padding: '40px',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                    width: '100%',
                    maxWidth: '400px'
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                        <h2 style={{ color: '#2c3e50', margin: '0 0 10px 0' }}>Admin Login</h2>
                        <p style={{ color: '#7f8c8d', margin: 0 }}>Enter your credentials to manage Wallet</p>
                    </div>
                    <form onSubmit={handleLogin}>
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#4a5568', fontWeight: 600 }}>Email Address</label>
                            <input
                                type="email"
                                value={loginEmail}
                                onChange={(e) => setLoginEmail(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }}
                                placeholder="admin@example.com"
                                required
                            />
                        </div>
                        <div style={{ marginBottom: '30px' }}>
                            <label style={{ display: 'block', marginBottom: '8px', color: '#4a5568', fontWeight: 600 }}>Password</label>
                            <input
                                type="password"
                                value={loginPassword}
                                onChange={(e) => setLoginPassword(e.target.value)}
                                style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }}
                                placeholder="••••••••"
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', fontSize: '16px' }}>
                            Sign In
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-container">
            <nav className="navbar" style={{
                background: '#2c3e50',
                padding: '0 40px',
                height: '60px',
                display: 'flex',
                alignItems: 'center',
                color: 'white'
            }}>
                <div style={{ fontSize: '20px', fontWeight: 'bold', marginRight: '40px' }}>Admin Dashboard</div>
                <div style={{ display: 'flex', gap: '30px', flex: 1 }}>
                    <div
                        onClick={() => setActiveTab('kyc')}
                        style={{
                            cursor: 'pointer',
                            padding: '18px 0',
                            borderBottom: activeTab === 'kyc' ? '3px solid #3498db' : 'none',
                            color: activeTab === 'kyc' ? '#3498db' : '#ecf0f1',
                            fontWeight: activeTab === 'kyc' ? 'bold' : 'normal'
                        }}
                    >
                        KYC Verification
                    </div>
                    <div
                        onClick={() => setActiveTab('bank')}
                        style={{
                            cursor: 'pointer',
                            padding: '18px 0',
                            borderBottom: activeTab === 'bank' ? '3px solid #3498db' : 'none',
                            color: activeTab === 'bank' ? '#3498db' : '#ecf0f1',
                            fontWeight: activeTab === 'bank' ? 'bold' : 'normal'
                        }}
                    >
                        Bank Accounts
                    </div>
                    <div
                        onClick={() => setActiveTab('users')}
                        style={{
                            cursor: 'pointer',
                            padding: '18px 0',
                            borderBottom: activeTab === 'users' ? '3px solid #3498db' : 'none',
                            color: activeTab === 'users' ? '#3498db' : '#ecf0f1',
                            fontWeight: activeTab === 'users' ? 'bold' : 'normal'
                        }}
                    >
                        Users
                    </div>
                    <div
                        onClick={() => setActiveTab('transactions')}
                        style={{
                            cursor: 'pointer',
                            padding: '18px 0',
                            borderBottom: activeTab === 'transactions' ? '3px solid #3498db' : 'none',
                            color: activeTab === 'transactions' ? '#3498db' : '#ecf0f1',
                            fontWeight: activeTab === 'transactions' ? 'bold' : 'normal'
                        }}
                    >
                        Transactions
                    </div>
                </div>
                <button className="btn btn-danger" onClick={handleLogout} style={{ padding: '6px 15px', fontSize: '14px' }}>
                    Logout
                </button>
            </nav>

            <div className="main-content">
                <header className="header">
                    <div>
                        <h1>{activeTab === 'kyc' ? 'KYC Verification' : activeTab === 'bank' ? 'Bank Account Verification' : activeTab === 'users' ? 'User Management' : 'Transaction History'}</h1>
                        <p>{activeTab === 'users' ? 'View and manage user accounts and system access' : activeTab === 'transactions' ? 'View all system transactions and money flows' : `Review and manage user ${activeTab === 'kyc' ? 'identity' : 'bank account'} verification requests`}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '20px' }}>
                        {activeTab === 'bank' && (
                            <div className="view-selector" style={{ display: 'flex', background: '#e2e8f0', padding: '4px', borderRadius: '8px', height: 'fit-content' }}>
                                <button
                                    onClick={() => { setBankViewType('pending'); fetchPendingBanks(localStorage.getItem('adminToken')!, 'pending'); }}
                                    style={{
                                        padding: '6px 12px', borderRadius: '6px', border: 'none',
                                        background: bankViewType === 'pending' ? 'white' : 'transparent',
                                        boxShadow: bankViewType === 'pending' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none',
                                        cursor: 'pointer', fontWeight: 600
                                    }}
                                >Pending</button>
                                <button
                                    onClick={() => { setBankViewType('all'); fetchPendingBanks(localStorage.getItem('adminToken')!, 'all'); }}
                                    style={{
                                        padding: '6px 12px', borderRadius: '6px', border: 'none',
                                        background: bankViewType === 'all' ? 'white' : 'transparent',
                                        boxShadow: bankViewType === 'all' ? '0 2px 4px rgba(0,0,0,0.1)' : 'none',
                                        cursor: 'pointer', fontWeight: 600
                                    }}
                                >All Accounts</button>
                            </div>
                        )}
                        {(activeTab === 'kyc' || activeTab === 'transactions' || activeTab === 'users') && (
                            <button
                                onClick={handleExportData}
                                className="btn btn-primary"
                                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: '#38a169', borderColor: '#38a169' }}
                            >
                                <Download size={18} />
                                Export CSV
                            </button>
                        )}
                        <div className="stat-card">
                            <span className="stat-label">{activeTab === 'users' ? 'Total Users' : activeTab === 'transactions' ? 'Total Transactions' : bankViewType === 'pending' ? 'Pending Requests' : 'Total Requests'}</span>
                            <span className="stat-value">{activeTab === 'kyc' ? kycRequests.length : activeTab === 'bank' ? bankRequests.length : activeTab === 'users' ? usersList.length : transactionsList.length}</span>
                        </div>
                    </div>
                </header>

                {loading ? (
                    <p>Loading data...</p>
                ) : activeTab === 'users' ? (
                    <table className="kyc-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Contact details</th>
                                <th>KYC / Balance</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usersList.map(u => (
                                <tr key={u.id}>
                                    <td>
                                        <div><strong>{u.name}</strong></div>
                                        <div style={{ fontSize: '12px', color: '#666' }}>ID: {u.uniqueUserId}</div>
                                    </td>
                                    <td>
                                        <div>{u.email}</div>
                                        <div style={{ fontSize: '12px', color: '#666' }}>{u.phone}</div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 600, color: u.kycStatus === 'VERIFIED' ? '#22543d' : '#822727' }}>{u.kycStatus}</div>
                                        <div style={{ fontSize: '13px', color: '#666' }}>₹ {u.balance}</div>
                                    </td>
                                    <td>
                                        <span style={{
                                            padding: '4px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
                                            background: u.isBlocked ? '#fed7d7' : '#c6f6d5',
                                            color: u.isBlocked ? '#822727' : '#22543d'
                                        }}>
                                            {u.isBlocked ? 'BLOCKED' : 'ACTIVE'}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className={`btn ${u.isBlocked ? 'btn-success' : 'btn-danger'}`}
                                            onClick={() => handleToggleBlockUser(u)}
                                            style={{ minWidth: '100px' }}
                                        >
                                            {u.isBlocked ? 'Unblock User' : 'Block User'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {usersList.length === 0 && (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px' }}>
                                        <Users size={40} color="#48bb78" style={{ display: 'block', margin: '0 auto 10px' }} />
                                        No users found in the system!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                ) : activeTab === 'transactions' ? (
                    <table className="kyc-table">
                        <thead>
                            <tr>
                                <th>Txn ID</th>
                                <th>Type & Amount</th>
                                <th>Sender</th>
                                <th>Receiver</th>
                                <th>Status / Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactionsList.map(t => (
                                <tr key={t.id}>
                                    <td style={{ fontSize: '12px', color: '#666', fontFamily: 'monospace' }}>#{t.id}</td>
                                    <td>
                                        <div style={{ fontWeight: 600, color: t.type === 'ADD' ? '#22543d' : t.type === 'SEND' ? '#2b6cb0' : '#822727' }}>
                                            {t.type}
                                        </div>
                                        <div style={{ fontWeight: 'bold' }}>₹ {t.amount}</div>
                                        <div style={{ fontSize: '11px', color: '#718096' }}>{t.description}</div>
                                    </td>
                                    <td>
                                        {t.sender ? (
                                            <>
                                                <div><strong>{t.sender.name}</strong></div>
                                                <div style={{ fontSize: '11px', color: '#666' }}>{t.sender.uniqueUserId}</div>
                                            </>
                                        ) : <span style={{ color: '#a0aec0' }}>System / Bank</span>}
                                    </td>
                                    <td>
                                        {t.receiver ? (
                                            <>
                                                <div><strong>{t.receiver.name}</strong></div>
                                                <div style={{ fontSize: '11px', color: '#666' }}>{t.receiver.uniqueUserId}</div>
                                            </>
                                        ) : <span style={{ color: '#a0aec0' }}>Bank Account</span>}
                                    </td>
                                    <td>
                                        <span style={{
                                            padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600, display: 'inline-block', marginBottom: '8px',
                                            background: t.status === 'SUCCESS' ? '#c6f6d5' : t.status === 'FAILED' ? '#fed7d7' : '#feebc8',
                                            color: t.status === 'SUCCESS' ? '#22543d' : t.status === 'FAILED' ? '#822727' : '#744210'
                                        }}>
                                            {t.status}
                                        </span>
                                        <div style={{ fontSize: '12px', color: '#718096' }}>{new Date(t.timestamp).toLocaleString()}</div>
                                    </td>
                                </tr>
                            ))}
                            {transactionsList.length === 0 && (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px' }}>
                                        <AlertCircle size={40} color="#48bb78" style={{ display: 'block', margin: '0 auto 10px' }} />
                                        No transactions recorded yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                ) : activeTab === 'kyc' ? (
                    <table className="kyc-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Aadhaar</th>
                                <th>PAN</th>
                                <th>Submitted At</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {kycRequests.map(req => (
                                <tr key={req.id}>
                                    <td>
                                        <div><strong>{req.user.name}</strong></div>
                                        <div style={{ fontSize: '12px', color: '#666' }}>{req.user.email}</div>
                                    </td>
                                    <td>{req.aadhaarNumber}</td>
                                    <td>{req.panNumber}</td>
                                    <td>{new Date(req.submittedAt).toLocaleDateString()}</td>
                                    <td>
                                        <button className="btn btn-primary" onClick={() => setSelectedKyc(req)}>
                                            <Eye size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                            Review
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {kycRequests.length === 0 && (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px' }}>
                                        <CheckCircle size={40} color="#48bb78" style={{ display: 'block', margin: '0 auto 10px' }} />
                                        No pending KYC requests!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                ) : activeTab === 'bank' ? (
                    <table className="kyc-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Bank Name</th>
                                <th>Account Details</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bankRequests.map(req => (
                                <tr key={req.id}>
                                    <td>
                                        <div><strong>{req.user.name}</strong></div>
                                        <div style={{ fontSize: '12px', color: '#666' }}>{req.user.email}</div>
                                    </td>
                                    <td>{req.bankName}</td>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{req.accountNumber}</div>
                                        <div style={{ fontSize: '12px', color: '#718096' }}>IFSC: {req.ifscCode}</div>
                                    </td>
                                    <td>
                                        <span style={{
                                            padding: '4px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 600,
                                            background: req.status === 'APPROVED' ? '#c6f6d5' : req.status === 'REJECTED' ? '#fed7d7' : '#feebc8',
                                            color: req.status === 'APPROVED' ? '#22543d' : req.status === 'REJECTED' ? '#822727' : '#744210'
                                        }}>
                                            {req.status}
                                        </span>
                                    </td>
                                    <td>
                                        <button className="btn btn-primary" onClick={() => setSelectedBank(req)}>
                                            <Eye size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                            {req.status === 'PENDING' ? 'Review' : 'View'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {bankRequests.length === 0 && (
                                <tr>
                                    <td colSpan={5} style={{ textAlign: 'center', padding: '40px' }}>
                                        <Landmark size={40} color="#48bb78" style={{ display: 'block', margin: '0 auto 10px' }} />
                                        No pending Bank Account requests!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                ) : activeTab === 'users' ? (
                    <table className="kyc-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>KYC Status</th>
                                <th>Account Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usersList.map((user: UserDetail) => (
                                <tr key={user.id}>
                                    <td>
                                        <div><strong>{user.name}</strong></div>
                                        <div style={{ fontSize: '12px', color: '#666' }}>ID: {user.id}</div>
                                    </td>
                                    <td>{user.email}</td>
                                    <td>{user.phone}</td>
                                    <td>
                                        <span style={{
                                            padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600,
                                            background: user.kycStatus === 'VERIFIED' ? '#c6f6d5' : user.kycStatus === 'REJECTED' ? '#fed7d7' : '#feebc8',
                                            color: user.kycStatus === 'VERIFIED' ? '#22543d' : user.kycStatus === 'REJECTED' ? '#822727' : '#744210'
                                        }}>
                                            {user.kycStatus || 'PENDING'}
                                        </span>
                                    </td>
                                    <td>
                                        <span style={{
                                            padding: '4px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600,
                                            background: user.isBlocked ? '#fed7d7' : '#c6f6d5',
                                            color: user.isBlocked ? '#822727' : '#22543d'
                                        }}>
                                            {user.isBlocked ? 'BLOCKED' : 'ACTIVE'}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            className="btn btn-primary"
                                            onClick={() => handleToggleBlockUser(user)}
                                            style={{
                                                background: user.isBlocked ? '#48bb78' : '#e53e3e',
                                                borderColor: user.isBlocked ? '#48bb78' : '#e53e3e',
                                                padding: '6px 12px',
                                                fontSize: '13px'
                                            }}
                                        >
                                            {user.isBlocked ? 'Unblock User' : 'Block User'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {usersList.length === 0 && (
                                <tr>
                                    <td colSpan={6} style={{ textAlign: 'center', padding: '40px' }}>
                                        <div style={{ color: '#a0aec0', marginBottom: '10px' }}>No users found!</div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                ) : (
                    <div style={{ textAlign: 'center', padding: '40px', color: '#718096' }}>
                        Select a tab to view data.
                    </div>
                )}
            </div>

            {selectedKyc && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2>Review KYC: {selectedKyc.user.name}</h2>
                            <button onClick={() => setSelectedKyc(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <XCircle size={24} color="#666" />
                            </button>
                        </div>

                        <div style={{ margin: '20px 0' }}>
                            <p><strong>Aadhaar:</strong> {selectedKyc.aadhaarNumber}</p>
                            <p><strong>PAN:</strong> {selectedKyc.panNumber}</p>
                        </div>

                        <div className="document-preview">
                            <div>
                                <p><strong>Identity Document</strong></p>
                                <img
                                    src={selectedKyc.documentUrl?.startsWith('http') || selectedKyc.documentUrl?.startsWith('data:image') ? selectedKyc.documentUrl : `data:image/jpeg;base64,${selectedKyc.documentUrl}`}
                                    alt="Document"
                                    className="doc-img"
                                />
                            </div>
                            <div>
                                <p><strong>Selfie Verification</strong></p>
                                <img
                                    src={selectedKyc.selfieUrl?.startsWith('http') || selectedKyc.selfieUrl?.startsWith('data:image') ? selectedKyc.selfieUrl : `data:image/jpeg;base64,${selectedKyc.selfieUrl}`}
                                    alt="Selfie"
                                    className="doc-img"
                                />
                            </div>
                        </div>

                        <div style={{ marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
                            <h3>Actions</h3>
                            <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                                <button className="btn btn-success" onClick={() => handleApprove(selectedKyc.id)}>
                                    Approve Verification
                                </button>
                                <div style={{ flex: 1, display: 'flex', gap: '10px' }}>
                                    <input
                                        type="text"
                                        placeholder="Reason for rejection..."
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                        style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #ddd' }}
                                    />
                                    <button className="btn btn-danger" onClick={() => handleReject(selectedKyc.id)}>
                                        Reject
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {selectedBank && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2>Review Bank Account: {selectedBank.user.name}</h2>
                            <button onClick={() => setSelectedBank(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                                <XCircle size={24} color="#666" />
                            </button>
                        </div>

                        <div style={{ margin: '20px 0', background: '#f8fafc', padding: '20px', borderRadius: '12px' }}>
                            <p style={{ color: '#64748b', fontSize: '12px', margin: '0 0 4px 0' }}>USER EMAIL</p>
                            <p style={{ margin: '0 0 20px 0', fontWeight: 600 }}>{selectedBank.user.email}</p>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div>
                                    <p style={{ color: '#64748b', fontSize: '12px', margin: '0 0 4px 0' }}>BANK NAME</p>
                                    <p style={{ margin: 0, fontWeight: 600 }}>{selectedBank.bankName}</p>
                                </div>
                                <div>
                                    <p style={{ color: '#64748b', fontSize: '12px', margin: '0 0 4px 0' }}>IFSC CODE</p>
                                    <p style={{ margin: 0, fontWeight: 600 }}>{selectedBank.ifscCode}</p>
                                </div>
                                <div style={{ gridColumn: 'span 2' }}>
                                    <p style={{ color: '#64748b', fontSize: '12px', margin: '0 0 4px 0' }}>ACCOUNT NUMBER</p>
                                    <p style={{ margin: 0, fontWeight: 600, fontSize: '18px', letterSpacing: '1px' }}>{selectedBank.accountNumber}</p>
                                </div>
                            </div>
                        </div>

                        {selectedBank.status === 'PENDING' ? (
                            <div style={{ marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
                                <h3>Actions</h3>
                                <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                                    <button className="btn btn-success" onClick={() => handleApprove(selectedBank.id)}>
                                        Approve Bank Account
                                    </button>
                                    <div style={{ flex: 1, display: 'flex', gap: '10px' }}>
                                        <input
                                            type="text"
                                            placeholder="Reason for rejection..."
                                            value={rejectionReason}
                                            onChange={(e) => setRejectionReason(e.target.value)}
                                            style={{ flex: 1, padding: '8px', borderRadius: '8px', border: '1px solid #ddd' }}
                                        />
                                        <button className="btn btn-danger" onClick={() => handleReject(selectedBank.id)}>
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div style={{ marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px' }}>
                                <h3 style={{ color: selectedBank.status === 'APPROVED' ? '#22543d' : '#822727' }}>
                                    Verification Result: {selectedBank.status}
                                </h3>
                                {selectedBank.rejectionReason && (
                                    <div style={{ background: '#fff5f5', padding: '15px', borderRadius: '8px', borderLeft: '4px solid #f56565' }}>
                                        <p style={{ margin: 0 }}><strong>Rejection Reason:</strong> {selectedBank.rejectionReason}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default App;
