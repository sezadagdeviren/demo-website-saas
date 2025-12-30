'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/components/providers/CartProvider';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Trash2, Check, ArrowRight, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';
import { useSession } from 'next-auth/react';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

// Yeni bileşenler
import { DomainStep } from '@/components/checkout/DomainStep';
import { BillingStep } from '@/components/checkout/BillingStep';
import { OrderSummary } from '@/components/checkout/OrderSummary';

export default function CheckoutPage() {
    const { items, removeFromCart, updateItem, clearCart } = useCart();
    const { data: session } = useSession();
    const [currentStep, setCurrentStep] = useState(1);
    const [isCheckingDomain, setIsCheckingDomain] = useState<string | null>(null);
    const [domainMessages, setDomainMessages] = useState<Record<string, { type: 'success' | 'error', text: string }>>({});
    const router = useRouter();

    const [billingInfo, setBillingInfo] = useState({
        userType: 'INDIVIDUAL',
        fullName: '',
        email: '',
        phone: '',
        companyName: '',
        taxOffice: '',
        taxNumber: '',
        address: '',
        city: '',
        district: '',
        zip: '',
        country: 'Türkiye',
    });
    const [isProcessing, setIsProcessing] = useState(false);
    const { requireAuth } = useAuth();

    useEffect(() => {
        requireAuth();
    }, [requireAuth]);

    useEffect(() => {
        if (session?.user) {
            setBillingInfo(prev => ({
                ...prev,
                fullName: session.user.name || prev.fullName,
                email: session.user.email || prev.email,
            }));
        }
    }, [session]);

    const calculateTotal = () => {
        return items.reduce((acc, item) => acc + (item.template.price || 0), 0);
    };

    const nextStep = () => {
        if (currentStep < 2) setCurrentStep(prev => prev + 1);
    };

    const prevStep = () => {
        if (currentStep > 1) setCurrentStep(prev => prev - 1);
    };

    const checkDomainAvailability = async (itemId: string, domain: string) => {
        if (!domain) return;
        setIsCheckingDomain(itemId);
        try {
            const res = await api.domains.check(domain);
            if (res.data.status === 'success' && res.data.data.available) {
                setDomainMessages(prev => ({ ...prev, [itemId]: { type: 'success', text: 'Bu domain müsait!' } }));
                updateItem(itemId, { domainStatus: 'available' });
            } else {
                setDomainMessages(prev => ({ ...prev, [itemId]: { type: 'error', text: res.data.data.message || 'Domain kullanımda.' } }));
                updateItem(itemId, { domainStatus: 'taken' });
            }
        } catch (error) {
            setDomainMessages(prev => ({ ...prev, [itemId]: { type: 'error', text: 'Sorgulama başarısız.' } }));
        } finally {
            setIsCheckingDomain(null);
        }
    };

    const handleCompleteOrder = async () => {
        setIsProcessing(true);
        try {
            for (const item of items) {
                // Alan adı girilmişse slug olarak kullan, yoksa random üret
                const cleanSlug = (item.domain || `site-${Math.random().toString(36).substring(7)}`)
                    .split('.')[0]
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, '-');

                // 1. Siteyi oluştur (Domain bilgisini de gönderiyoruz)
                const siteRes = await api.sites.create({
                    templateId: item.template.id,
                    name: item.template.name,
                    slug: cleanSlug,
                    domain: item.domain, // Kullanıcının girdiği tam domain
                    environment: 'PRODUCTION'
                });

                const siteId = siteRes.data.data.id;

                // 2. Ödeme kaydı (Dinamik fiyat ile)
                await api.payments.paytr.create({
                    siteId: siteId,
                    amount: item.template.price || 0,
                    currency: item.template.currency || 'TRY',
                    description: `${item.template.name} Satın Alımı`,
                    userEmail: billingInfo.email,
                    userName: billingInfo.fullName,
                    userAddress: billingInfo.address,
                    metadata: {
                        domain: item.domain,
                        billingType: billingInfo.userType
                    }
                });
            }

            clearCart();
            alert('Siparişiniz başarıyla alındı! Yönetim paneline yönlendiriliyorsunuz.');
            window.location.href = 'https://admin.digitalcrossmarketing.com';
        } catch (error) {
            console.error(error);
            alert('Sipariş işlenirken bir hata oluştu.');
        } finally {
            setIsProcessing(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-white px-6">
                <div className="w-24 h-24 bg-zinc-50 rounded-full flex items-center justify-center mb-8 border border-zinc-100">
                    <Trash2 className="h-10 w-10 text-zinc-200" />
                </div>
                <h1 className="font-serif text-4xl mb-6 tracking-tight">Sepetiniz Boş</h1>
                <p className="text-zinc-400 mb-10 max-w-sm mx-auto">Henüz bir tasarım seçmediniz. Harika şablonlarımızı incelemeye ne dersiniz?</p>
                <Link href="/templates">
                    <Button className="rounded-full px-10 h-14 bg-zinc-900 text-white hover:bg-zinc-800 shadow-2xl shadow-zinc-200">Şablonları İnceleyin</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-white min-h-screen pt-24 lg:pt-32 px-4 lg:px-6 pb-40">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col lg:flex-row gap-12 lg:gap-24">

                    {/* Main Content Area */}
                    <div className="flex-grow">
                        {/* Headers */}
                        <div className="mb-16">
                            <div className="flex items-center gap-4 mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                                <span className={cn(currentStep === 1 ? "text-zinc-900" : "text-zinc-200")}>01 Alan Adı</span>
                                <div className="w-8 h-[1px] bg-zinc-100"></div>
                                <span className={cn(currentStep === 2 ? "text-zinc-900" : "text-zinc-200")}>02 Bilgiler & Ödeme</span>
                            </div>
                            <h1 className="font-serif text-4xl lg:text-5xl tracking-tight text-zinc-900">
                                {currentStep === 1 ? 'Alan Adınızı Belirleyin' : 'Hesap ve Ödeme Detayları'}
                            </h1>
                        </div>

                        {/* Steps Content */}
                        {currentStep === 1 ? (
                            <DomainStep
                                items={items}
                                updateItem={updateItem}
                                checkDomainAvailability={checkDomainAvailability}
                                isCheckingDomain={isCheckingDomain}
                                domainMessages={domainMessages}
                            />
                        ) : (
                            <BillingStep
                                billingInfo={billingInfo}
                                setBillingInfo={setBillingInfo}
                            />
                        )}

                        {/* Navigation */}
                        <div className="mt-20 flex items-center justify-between">
                            {currentStep === 2 && (
                                <button
                                    onClick={prevStep}
                                    className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 transition-colors"
                                >
                                    <ArrowLeft className="h-4 w-4" /> Geri Dön
                                </button>
                            )}
                            <div className="flex-grow"></div>
                            {currentStep === 1 ? (
                                <Button
                                    onClick={nextStep}
                                    className="h-16 lg:h-20 px-12 lg:px-16 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 shadow-2xl shadow-zinc-200 font-bold group"
                                >
                                    Sonraki Adım
                                    <ArrowRight className="h-5 w-5 ml-3 transition-transform group-hover:translate-x-1" />
                                </Button>
                            ) : (
                                <Button
                                    onClick={handleCompleteOrder}
                                    disabled={isProcessing}
                                    className="h-16 lg:h-20 px-12 lg:px-16 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 shadow-2xl shadow-zinc-200 font-bold flex items-center gap-3"
                                >
                                    {isProcessing ? (
                                        <>
                                            <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                            İşleniyor...
                                        </>
                                    ) : (
                                        <>
                                            Ödemeyi Yap ve Bitir
                                            <Check className="h-5 w-5" />
                                        </>
                                    )}
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Summary Sidebar */}
                    <OrderSummary
                        items={items}
                        removeFromCart={removeFromCart}
                        calculateTotal={calculateTotal}
                    />

                </div>
            </div>
        </div>
    );
}
