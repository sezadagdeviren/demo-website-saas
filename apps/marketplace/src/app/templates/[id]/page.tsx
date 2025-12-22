'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ExternalLink, Globe, Zap, Shield, Code, ShoppingBag } from 'lucide-react';
import { api } from '@/lib/api-client';
import { CreateSiteModal } from '@/components/modals/CreateSiteModal';
import { useCart } from '@/components/providers/CartProvider';

interface Template {
    id: string;
    name: string;
    description: string;
    type: string;
    thumbnailUrl?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// Template type'a göre subdomain mapping
const TEMPLATE_SUBDOMAINS: Record<string, string> = {
    'template_portfolio': 'my-portfolio',
    'template_blog': 'my-blog',
    'template_ecommerce': 'my-store',
    'template_landing': 'my-landing',
};

// Template type'a göre özellikler
const TEMPLATE_FEATURES: Record<string, string[]> = {
    'template_portfolio': [
        'Mobil Uyumlu Tasarım',
        'Proje Galerisi',
        'İletişim Formu',
        'Sosyal Medya Entegrasyonu',
        'SEO Optimizasyonu',
        'Kolay Yönetilebilir Panel',
    ],
    'template_blog': [
        'Mobil Uyumlu',
        'Gelişmiş Yönetim Paneli',
        'Kategori Yönetimi',
        'Yorum Sistemi',
        'SEO Optimizasyonu',
        'Sosyal Medya Paylaşım',
    ],
    'template_ecommerce': [
        'Mobil Uyumlu',
        'Gelişmiş Yönetim Paneli',
        'Ürün Yönetimi',
        'Ödeme Entegrasyonu',
        'Kargo Yönetimi',
        'Stok Takibi',
        'Promosyon Kodu',
        'Üye Sistemi',
    ],
    'template_landing': [
        'Mobil Uyumlu',
        'Hızlı Yükleme',
        'İletişim Formu',
        'Call-to-Action Butonlar',
        'SEO Optimizasyonu',
        'Analytics Entegrasyonu',
    ],
};

export default function TemplateDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { addToCart } = useCart();
    const [template, setTemplate] = useState<Template | null>(null);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);

    useEffect(() => {
        if (params.id) {
            fetchTemplate(params.id as string);
        }
    }, [params.id]);

    const fetchTemplate = async (id: string) => {
        try {
            setLoading(true);
            const response = await api.templates.getById(id);

            console.log('Template response:', response.data);

            // Handle both { success: true, data: {...} } and { data: {...} } formats
            if (response.data) {
                const templateData = response.data.success === true
                    ? response.data.data
                    : response.data;

                if (templateData) {
                    setTemplate(templateData);
                } else {
                    console.error('No template data found');
                    router.push('/templates');
                }
            } else {
                console.error('Invalid response format');
                router.push('/templates');
            }
        } catch (error) {
            console.error('Error fetching template:', error);
            router.push('/templates');
        } finally {
            setLoading(false);
        }
    };

    const getDemoUrl = () => {
        if (!template) return '#';
        const subdomain = TEMPLATE_SUBDOMAINS[template.id];
        const mainDomain = process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'demosaas.local';
        return subdomain ? `http://${subdomain}.${mainDomain}` : '#';
    };

    const getFeatures = () => {
        if (!template) return [];
        return TEMPLATE_FEATURES[template.id] || [];
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Yükleniyor...</p>
                </div>
            </div>
        );
    }

    if (!template) {
        return null;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Back Button */}
                <Link href="/templates" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Şablonlara Dön
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        {/* Header */}
                        <div className="bg-white rounded-lg shadow-sm p-8 mb-8">
                            <h1 className="text-3xl font-bold text-gray-900 mb-4">{template.name}</h1>
                            <p className="text-lg text-gray-600 mb-6">{template.description}</p>

                            <div className="flex flex-wrap gap-4">
                                <a
                                    href={getDemoUrl()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex"
                                >
                                    <Button size="lg" className="gap-2">
                                        <Globe className="h-5 w-5" />
                                        Demo Site
                                    </Button>
                                </a>
                                <a
                                    href={`${getDemoUrl()}/admin`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex"
                                >
                                    <Button size="lg" variant="outline" className="gap-2 border-2">
                                        <Shield className="h-5 w-5" />
                                        Demo Admin
                                    </Button>
                                </a>
                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="gap-2"
                                    onClick={() => template && addToCart(template)}
                                >
                                    <ShoppingBag className="h-5 w-5" />
                                    Sepete Ekle
                                </Button>
                            </div>
                        </div>

                        {/* Features */}
                        <Card className="mb-8">
                            <CardHeader>
                                <CardTitle>Özellikler</CardTitle>
                                <CardDescription>Bu şablonun sunduğu özellikler</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {getFeatures().map((feature, index) => (
                                        <div key={index} className="flex items-start gap-3">
                                            <div className="mt-1">
                                                <div className="h-5 w-5 rounded-full bg-green-100 flex items-center justify-center">
                                                    <span className="text-green-600 text-xs">✓</span>
                                                </div>
                                            </div>
                                            <span className="text-gray-700">{feature}</span>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Technologies */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Code className="h-5 w-5" />
                                    Teknolojiler
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-2">
                                    <Badge variant="secondary">Next.js 14</Badge>
                                    <Badge variant="secondary">React 18</Badge>
                                    <Badge variant="secondary">TypeScript</Badge>
                                    <Badge variant="secondary">Tailwind CSS</Badge>
                                    <Badge variant="secondary">Responsive Design</Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        {/* Preview Image */}
                        <Card className="mb-6">
                            <CardContent className="p-0">
                                <div className="relative aspect-video bg-gradient-to-br from-indigo-500 to-purple-600 rounded-t-lg">
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="text-white text-6xl opacity-50">🎨</div>
                                    </div>
                                </div>
                                <div className="p-6">
                                    <Badge className="mb-4">{template.type}</Badge>
                                    <p className="text-sm text-gray-600">
                                        Son Güncelleme: {new Date(template.updatedAt).toLocaleDateString('tr-TR')}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Benefits */}
                        <Card className="mb-6">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Shield className="h-5 w-5" />
                                    Avantajlar
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <Zap className="h-5 w-5 text-indigo-600 mt-0.5" />
                                    <div>
                                        <p className="font-medium">Hızlı Kurulum</p>
                                        <p className="text-sm text-gray-600">Dakikalar içinde yayına alın</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Shield className="h-5 w-5 text-indigo-600 mt-0.5" />
                                    <div>
                                        <p className="font-medium">Güvenli</p>
                                        <p className="text-sm text-gray-600">Modern güvenlik standartları</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <Globe className="h-5 w-5 text-indigo-600 mt-0.5" />
                                    <div>
                                        <p className="font-medium">SEO Uyumlu</p>
                                        <p className="text-sm text-gray-600">Arama motorlarında görünün</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* CTA */}
                        <Card className="bg-indigo-50 border-indigo-200">
                            <CardContent className="p-6 text-center">
                                <h3 className="font-bold text-lg mb-2">Hemen Başlayın</h3>
                                <p className="text-sm text-gray-600 mb-4">
                                    Bu şablonu kullanarak kendi sitenizi oluşturun
                                </p>
                                <Button
                                    className="w-full gap-2"
                                    size="lg"
                                    onClick={() => template && addToCart(template)}
                                >
                                    <ShoppingBag className="h-4 w-4" />
                                    Sepete Ekle
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Create Site Modal */}
            <CreateSiteModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                templateId={template.id}
                templateName={template.name}
            />
        </div>
    );
}
