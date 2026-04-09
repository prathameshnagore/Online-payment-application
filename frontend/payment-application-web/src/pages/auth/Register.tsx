import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setAuth } from '../../store/authSlice';
import api from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

export const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !password) {
            window.alert('Please fill all fields');
            return;
        }

        try {
            setLoading(true);
            const res = await api.post('/auth/register', { name, email, password });
            if (res.data.success) {
                const { user, token } = res.data.data;
                localStorage.setItem('userToken', token);
                dispatch(setAuth({ user, token }));
                navigate('/');
            } else {
                window.alert(res.data.message || 'Registration failed');
            }
        } catch (e: any) {
            window.alert(e.response?.data?.message || 'Failed to register');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-2xl text-center text-blue-600">Create Account</CardTitle>
                    <p className="text-center text-sm text-gray-500 mt-2">Sign up to get started</p>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleRegister} className="space-y-4">
                        <Input
                            type="text"
                            placeholder="Full Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />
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
                            {loading ? 'Registering...' : 'Register'}
                        </Button>
                        <div className="text-center mt-4">
                            <Link to="/login" className="text-sm text-blue-600 hover:underline">
                                Already have an account? Login
                            </Link>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};
