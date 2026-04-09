import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setAuth } from '../../store/authSlice';
import api from '../../services/api';
import { isBiometricSupported, enableBiometricLogin } from '../../utils/security';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

export const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            window.alert('Please enter email and password');
            return;
        }

        try {
            setLoading(true);
            const res = await api.post('/auth/login', { email, password });
            if (res.data.success) {
                const { user, token } = res.data.data;
                localStorage.setItem('userToken', token);
                dispatch(setAuth({ user, token }));

                const supported = await isBiometricSupported();
                if (supported) {
                    if (window.confirm('Would you like to use fingerprint/face recognition to login faster next time?')) {
                        await enableBiometricLogin(true);
                    }
                }
                navigate('/');
            } else {
                window.alert(res.data.message || 'Login failed');
            }
        } catch (e: any) {
            window.alert(e.response?.data?.message || 'Failed to login');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-2xl text-center text-blue-600">Welcome Back</CardTitle>
                    <p className="text-center text-sm text-gray-500 mt-2">Login to access your wallet</p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        <Input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                        <Input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                        <Button type="submit" fullWidth disabled={loading}>
                            {loading ? 'Logging in...' : 'Login'}
                        </Button>
                        <div className="text-center mt-4">
                            <Link to="/register" className="text-sm text-blue-600 hover:underline">
                                Don't have an account? Register
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};
