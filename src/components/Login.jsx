import React, { useState } from 'react';
import { LayoutGrid, ArrowRight, AlertCircle } from 'lucide-react';
import { users } from '../data/users';
import { authApi } from '../api/api';

const Login = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            // 1. Try Backend Login
            // 1) Try Backend Login
            const response = await authApi.login({ username, password });

            const { token, user } = response.data;

            // ✅ save token first
            localStorage.setItem('token', token);

            // ✅ optional: store user too
            localStorage.setItem('user', JSON.stringify(user));

            // ✅ then notify app
            onLogin(user);
        } catch (apiError) {
            console.warn("Backend login failed, trying mock...", apiError);

            // 2. Fallback to Mock Data (for offline or local dev without DB)
            // Normalize input: remove spaces, lowercase
            const normalizedUsername = username.toLowerCase().replace(/\s+/g, '');

            const user = users.find(u => {
                const uName = u.username.toLowerCase().replace(/\s+/g, '');
                return (uName === normalizedUsername || u.name.toLowerCase() === username.toLowerCase()) && u.password === password;
            });

            if (user) {
                // mock token (so protected calls won’t instantly fail in UI)
                localStorage.setItem('token', 'mock-token');
                localStorage.setItem('user', JSON.stringify(user));
                onLogin(user);
            } else {
                setError('Invalid username or password');
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-surface">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden p-8 border border-slate-100">
                <div className="flex flex-col items-center mb-8">
                    <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center mb-4 text-white shadow-lg shadow-primary/30">
                        <LayoutGrid size={24} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800">Welcome Back</h2>
                    <p className="text-slate-500 text-sm mt-1">Sign in to your Expronix account</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm animate-shake">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="input-field"
                            placeholder="e.g. admin or cashier1"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="input-field"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <label className="flex items-center">
                            <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary" />
                            <span className="ml-2 text-sm text-slate-600">Remember me</span>
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-2.5 rounded-lg transition-all duration-200 flex items-center justify-center shadow-lg shadow-primary/25 hover:shadow-primary/40 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Signing in...' : (
                            <>Sign In <ArrowRight size={18} className="ml-2" /></>
                        )}
                    </button>
                </form>

                <div className="mt-8 text-center text-xs text-slate-400">
                    © 2024 Expronix Systems. All rights reserved.
                </div>
            </div>
        </div>
    );
};

export default Login;
