"use client";

import { useState } from 'react';
import { login } from '../actions';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        try {
            await login(formData);
            router.push('/admin');
            router.refresh();
        } catch (err: any) {
            setError(err.message || 'Giriş başarısız');
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-serif font-medium tracking-tight">Admin Girişi</h1>
                    <p className="text-muted-foreground mt-2 text-sm uppercase tracking-widest font-bold">Yazıhane Paneli</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6 bg-secondary/20 p-8 border border-border">
                    {error && (
                        <div className="p-4 bg-destructive/10 border border-destructive/20 text-destructive text-sm font-bold">
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Kullanıcı Adı</label>
                        <input
                            name="username"
                            type="text"
                            required
                            className="w-full bg-background border border-border px-4 py-3 focus:outline-none focus:border-foreground transition-colors"
                            placeholder="admin"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Şifre</label>
                        <input
                            name="password"
                            type="password"
                            required
                            className="w-full bg-background border border-border px-4 py-3 focus:outline-none focus:border-foreground transition-colors"
                            placeholder="••••••"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-4 bg-foreground text-background font-black uppercase tracking-widest hover:opacity-90 transition-all disabled:opacity-50"
                    >
                        {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
                    </button>

                    <div className="text-center pt-4">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-tighter">İpucu: admin / 123456</p>
                    </div>
                </form>
            </div>
        </div>
    );
}
