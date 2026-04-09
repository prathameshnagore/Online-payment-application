import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from './store';
import { AppLayout } from './components/layout/AppLayout';

import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { PinSetup } from './pages/PinSetup';
import { Home } from './pages/dashboard/Home';
import { Explore } from './pages/dashboard/Explore';
import { History } from './pages/dashboard/History';
import { Profile } from './pages/dashboard/Profile';
import { AddMoney } from './pages/features/AddMoney';
import { WithdrawMoney } from './pages/features/WithdrawMoney';
import { SendMoney } from './pages/features/SendMoney';
import { RequestMoney } from './pages/features/RequestMoney';
import { LinkBank } from './pages/features/LinkBank';
import { KycVerification } from './pages/features/KycVerification';
import { Scanner } from './pages/features/Scanner';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
    if (!isAuthenticated) return <Navigate to="/login" replace />;
    return <>{children}</>;
};

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/pin-setup" element={<PinSetup />} />

                {/* Protected Routes with App Layout */}
                <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                    <Route index element={<Home />} />
                    <Route path="explore" element={<Explore />} />
                    <Route path="history" element={<History />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="add-money" element={<AddMoney />} />
                    <Route path="withdraw-money" element={<WithdrawMoney />} />
                    <Route path="send-money" element={<SendMoney />} />
                    <Route path="request-money" element={<RequestMoney />} />
                    <Route path="link-bank" element={<LinkBank />} />
                    <Route path="kyc-verification" element={<KycVerification />} />
                    <Route path="scanner" element={<Scanner />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
