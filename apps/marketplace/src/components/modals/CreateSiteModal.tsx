'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api-client';
import { Loader2 } from 'lucide-react';

interface CreateSiteModalProps {
    isOpen: boolean;
    onClose: () => void;
    templateId: string;
    templateName: string;
}

export function CreateSiteModal({
    isOpen,
    onClose,
    templateId,
    templateName,
}: CreateSiteModalProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        slug: '',
    });

    const handleNameChange = (name: string) => {
        setFormData({
            name,
            // Auto-generate slug from name
            slug: name
                .toLowerCase()
                .replace(/[^a-z0-9\s-]/g, '')
                .replace(/\s+/g, '-')
                .substring(0, 30),
        });
        setError('');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await api.sites.create({
                templateId,
                name: formData.name,
                slug: formData.slug,
                environment: 'DEMO',
            });

            if (response.data.status === 'success') {
                // Success! Redirect to dashboard
                router.push('/dashboard');
                router.refresh();
                onClose();
            } else {
                setError(response.data.message || 'Site oluşturulamadı');
            }
        } catch (err: any) {
            console.error('Error creating site:', err);

            if (err.response?.data?.message) {
                setError(err.response.data.message);
            } else if (err.response?.data?.errors) {
                const firstError = err.response.data.errors[0];
                setError(firstError.message || 'Hatalı bilgi girdiniz');
            } else {
                setError('Site oluşturulurken bir hata oluştu');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            setFormData({ name: '', slug: '' });
            setError('');
            onClose();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-[500px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Yeni Site Oluştur</DialogTitle>
                        <DialogDescription>
                            <strong>{templateName}</strong> şablonunu kullanarak yeni bir site oluşturun.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 py-4">
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md text-sm">
                                {error}
                            </div>
                        )}

                        <div className="grid gap-2">
                            <Label htmlFor="name">
                                Site Adı <span className="text-red-500">*</span>
                            </Label>
                            <Input
                                id="name"
                                value={formData.name}
                                onChange={(e) => handleNameChange(e.target.value)}
                                placeholder="Örn: Benim Portfolyom"
                                required
                                minLength={3}
                                maxLength={50}
                                disabled={loading}
                            />
                            <p className="text-xs text-gray-500">
                                Site için görünen isim
                            </p>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="slug">
                                Site URL&apos;i <span className="text-red-500">*</span>
                            </Label>
                            <div className="flex items-center gap-2">
                                <Input
                                    id="slug"
                                    value={formData.slug}
                                    onChange={(e) =>
                                        setFormData({ ...formData, slug: e.target.value })
                                    }
                                    placeholder="ornek-site"
                                    required
                                    pattern="[a-z0-9-]+"
                                    minLength={3}
                                    maxLength={30}
                                    disabled={loading}
                                />
                                <span className="text-sm text-gray-500 whitespace-nowrap">
                                    .{process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'digitalcrossmarketing.com'}
                                </span>
                            </div>
                            <p className="text-xs text-gray-500">
                                Sadece küçük harf, rakam ve tire (-) kullanılabilir
                            </p>
                        </div>

                        <div className="bg-blue-50 border border-blue-200 text-blue-800 px-4 py-3 rounded-md text-sm">
                            <p className="font-medium mb-1">📍 Site URL&apos;iniz:</p>
                            <p className="font-mono">
                                http://{formData.slug || 'site-adiniz'}.{process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'digitalcrossmarketing.com'}
                            </p>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleClose}
                            disabled={loading}
                        >
                            İptal
                        </Button>
                        <Button type="submit" disabled={loading || !formData.name || !formData.slug}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {loading ? 'Oluşturuluyor...' : 'Site Oluştur'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
