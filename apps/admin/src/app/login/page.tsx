'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Loader2 } from 'lucide-react';
import { adminApi } from '@/lib/api-client';

export default function AdminLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await adminApi.login(email, password);

            if (response.data.status === 'success') {
                // Store admin session
                sessionStorage.setItem('adminAuth', 'true');
                sessionStorage.setItem('adminEmail', email);
                sessionStorage.setItem('adminToken', response.data.data.token);
                sessionStorage.setItem('adminUser', JSON.stringify(response.data.data.user));

                // Redirect to dashboard
                router.push('/dashboard');
            } else {
                setError(response.data.message || 'Login failed');
            }
        } catch (err: any) {
            console.error('Login error:', err);

            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else if (err.response?.status === 403) {
                setError('Access denied. Admin access required.');
            } else if (err.response?.status === 401) {
                setError('Invalid credentials');
            } else {
                setError('Login failed. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-20"></div>

            <div className="relative z-10 w-full max-w-md px-4">
                <Card className="border-2 border-purple-500/20 shadow-2xl bg-white/95 backdrop-blur">
                    <CardHeader className="space-y-4 text-center pb-8">
                        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                            <Shield className="h-10 w-10 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                                Admin Panel
                            </CardTitle>
                            <CardDescription className="text-base mt-2">
                                DemoSaaS Platform Administration
                            </CardDescription>
                        </div>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {error && (
                                <div className="bg-red-50 border-2 border-red-500 text-red-800 px-4 py-3 rounded-lg text-sm font-medium flex items-center gap-2">
                                    <span className="text-xl">⚠️</span>
                                    {error}
                                </div>
                            )}

                            <div className="space-y-2">
                                <Label htmlFor="email" className="text-sm font-semibold">
                                    Email Address
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="admin@demosaas.local"
                                    required
                                    className="h-12"
                                    disabled={loading}
                                />
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label htmlFor="password" className="text-sm font-semibold">
                                        Password
                                    </Label>
                                    <button
                                        type="button"
                                        onClick={() => router.push('/forgot-password')}
                                        className="text-sm text-purple-600 hover:text-purple-700 font-medium"
                                    >
                                        Forgot password?
                                    </button>
                                </div>
                                <Input
                                    id="password"
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    required
                                    className="h-12"
                                    disabled={loading}
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-12 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold text-base shadow-lg"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        Authenticating...
                                    </>
                                ) : (
                                    <>
                                        <Shield className="mr-2 h-5 w-5" />
                                        Sign In
                                    </>
                                )}
                            </Button>

                            {/* Demo credentials hint */}
                            <div className="pt-4 border-t border-gray-200">
                                <p className="text-xs text-center text-gray-500">
                                    🔐 Demo Credentials
                                </p>
                                <div className="mt-2 p-3 bg-gray-50 rounded-md font-mono text-xs space-y-1">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Email:</span>
                                        <span className="text-gray-900 font-semibold">admin@demosaas.local</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Pass:</span>
                                        <span className="text-gray-900 font-semibold">SuperAdmin123!</span>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                <p className="text-center text-white/60 text-sm mt-6">
                    © 2024 DemoSaaS Platform. All rights reserved.
                </p>
            </div>
        </div>
    );
}
