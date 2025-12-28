'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/components/providers/CartProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Trash2, Check, CreditCard, Globe, Server, Info, ArrowRight, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';
import { useSession } from 'next-auth/react';
import { cn } from '@/lib/utils';

const EXTRA_SERVICES = [
    { id: 'backup', name: 'Günlük Yedekleme', price: 20 },
    { id: 'support', name: '7/24 Yönetilen Destek', price: 50 },
    { id: 'seo', name: 'Temel SEO Paketi', price: 100 },
];

const TURKEY_CITIES = [
    { name: 'İstanbul', districts: ['Kadıköy', 'Beşiktaş', 'Şişli', 'Üsküdar', 'Ataşehir', 'Beylikdüzü', 'Bakırköy', 'Fatih', 'Maltepe', 'Sarıyer'] },
    { name: 'Ankara', districts: ['Çankaya', 'Keçiören', 'Yenimahalle', 'Mamak', 'Etimesgut', 'Sincan', 'Altındağ', 'Gölbaşı'] },
    { name: 'İzmir', districts: ['Konak', 'Bornova', 'Karşıyaka', 'Buca', 'Çiğli', 'Gaziemir', 'Balçova', 'Narlıdere'] },
    { name: 'Bursa', districts: ['Nilüfer', 'Osmangazi', 'Yıldırım', 'İnegöl', 'Gürsu'] },
    { name: 'Antalya', districts: ['Muratpaşa', 'Kepez', 'Konyaaltı', 'Alanya', 'Manavgat'] },
];

export default function CheckoutPage() {
    const { items, removeFromCart, updateItem, clearCart } = useCart();
    const { data: session } = useSession();
    const [currentStep, setCurrentStep] = useState(1);
    const [isCheckingDomain, setIsCheckingDomain] = useState<string | null>(null);
    const router = useRouter();

    const [hostingPlans, setHostingPlans] = useState<any[]>([]);
    const [isLoadingPlans, setIsLoadingPlans] = useState(true);

    const [billingInfo, setBillingInfo] = useState({
        userType: 'INDIVIDUAL',
        fullName: '',
        email: '',
        phone: '',
        password: '',
        companyName: '',
        taxOffice: '',
        taxNumber: '',
        address: '',
        city: '',
        district: '',
        zip: '',
        country: 'Turkey',
    });
    const [isProcessing, setIsProcessing] = useState(false);

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                const res = await api.hostingPlans.getAll();
                if (res.data.status === 'success') {
                    setHostingPlans(res.data.data);
                }
            } catch (error) {
                console.error('Failed to fetch hosting plans', error);
            } finally {
                setIsLoadingPlans(false);
            }
        };
        fetchPlans();
    }, []);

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
        let total = 0;
        items.forEach(item => {
            const plan = hostingPlans.find(p => p.id === item.hostingPlan);
            if (plan) total += plan.price;
            if (item.extraServices) {
                item.extraServices.forEach(extraId => {
                    const extra = EXTRA_SERVICES.find(e => e.id === extraId);
                    if (extra) total += extra.price;
                });
            }
        });
        return total;
    };

    const nextStep = () => {
        if (currentStep < 7) setCurrentStep(prev => prev + 1);
    };

    const prevStep = () => {
        if (currentStep > 1) setCurrentStep(prev => prev - 1);
    };

    const handleCompleteOrder = async () => {
        setIsProcessing(true);
        try {
            // Registration/Login logic (simplified for brevity, keeping existing functionality)
            let token = localStorage.getItem('auth_token');
            if (!token && !session) {
                const registerRes = await api.auth.register({
                    ...billingInfo,
                    name: billingInfo.fullName
                });
                token = registerRes.data.data.token;
                localStorage.setItem('auth_token', token!);
            }

            for (const item of items) {
                const cleanSlug = (item.domain || `site-${Math.random().toString(36).substring(7)}`)
                    .toLowerCase().replace(/[^a-z0-9-]/g, '-');

                const siteRes = await api.sites.create({
                    templateId: item.template.id,
                    name: item.template.name,
                    slug: cleanSlug,
                    environment: 'PRODUCTION'
                });

                const plan = hostingPlans.find(p => p.id === item.hostingPlan);
                await api.payments.paytr.create({
                    siteId: siteRes.data.data.id,
                    amount: plan?.price || 0,
                    currency: plan?.currency || 'TL',
                    description: `${item.template.name} Purchase`,
                    userEmail: billingInfo.email,
                    userName: billingInfo.fullName,
                    userAddress: billingInfo.address,
                    metadata: { domain: item.domain, hostingPlanId: item.hostingPlan }
                });
            }

            clearCart();
            alert('Siparişiniz başarıyla oluşturuldu!');
            router.push('https://admin.digitalcrossmarketing.com');
        } catch (error) {
            console.error(error);
            alert('Bir hata oluştu.');
        } finally {
            setIsProcessing(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="min-h-screen pt-40 px-6 text-center">
                <h1 className="font-serif text-4xl mb-6">Sepetiniz Boş</h1>
                <Link href="/templates">
                    <Button variant="outline" className="rounded-full px-8">Şablonları İnceleyin</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-white min-h-screen pt-32 lg:pt-40 px-6 pb-40">
            <div className="max-w-6xl mx-auto">
                {/* Step Indicator */}
                <div className="flex justify-between mb-24 max-w-2xl mx-auto overflow-x-auto pb-4 gap-8">
                    {[1, 2, 3, 4, 5, 6, 7].map((step) => (
                        <div key={step} className="flex flex-col items-center min-w-[60px]">
                            <div className={cn(
                                "w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold mb-3 border transition-all duration-500",
                                step === currentStep ? "bg-zinc-900 border-zinc-900 text-white scale-110 shadow-xl" :
                                    step < currentStep ? "bg-zinc-100 border-zinc-200 text-zinc-400" : "bg-white border-zinc-100 text-zinc-300"
                            )}>
                                {step < currentStep ? <Check className="h-4 w-4" /> : step}
                            </div>
                            <span className={cn(
                                "text-[10px] uppercase tracking-widest font-bold whitespace-nowrap",
                                step === currentStep ? "text-zinc-900" : "text-zinc-300"
                            )}>
                                {step === 1 && 'Sepet'}
                                {step === 2 && 'Domain'}
                                {step === 3 && 'Hosting'}
                                {step === 4 && 'Ekstra'}
                                {step === 5 && 'Hesap'}
                                {step === 6 && 'Adres'}
                                {step === 7 && 'Onay'}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="grid lg:grid-cols-[1fr_350px] gap-20">
                    {/* Main Content */}
                    <div className="space-y-12">
                        {currentStep === 1 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <h2 className="font-serif text-4xl mb-12">Seçilen Şablonlar</h2>
                                <div className="space-y-6">
                                    {items.map((item) => (
                                        <div key={item.id} className="flex items-center gap-8 p-8 bg-zinc-50 rounded-[2rem] border border-zinc-100 group">
                                            <div className="w-24 h-24 bg-white rounded-2xl flex items-center justify-center text-3xl font-serif text-zinc-200 border border-zinc-100 group-hover:scale-105 transition-transform duration-500">
                                                {item.template.name.charAt(0)}
                                            </div>
                                            <div className="flex-grow">
                                                <h3 className="font-serif text-2xl mb-1">{item.template.name}</h3>
                                                <p className="text-zinc-400 text-sm font-sans">{item.template.type}</p>
                                            </div>
                                            <button onClick={() => removeFromCart(item.id)} className="p-3 text-zinc-300 hover:text-red-500 transition-colors">
                                                <Trash2 className="h-5 w-5" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {currentStep === 2 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <h2 className="font-serif text-4xl mb-4">Domain Belirleyin</h2>
                                <p className="text-zinc-500 mb-12">Her web sitesi için bir internet adresi seçin.</p>
                                <div className="space-y-12">
                                    {items.map((item, idx) => (
                                        <div key={item.id} className="p-10 bg-zinc-50 rounded-[2.5rem] border border-zinc-100">
                                            <div className="flex items-center gap-3 mb-8">
                                                <Globe className="h-5 w-5 text-zinc-400" />
                                                <span className="font-sans text-xs uppercase tracking-widest font-bold text-zinc-400">Site {idx + 1}: {item.template.name}</span>
                                            </div>
                                            <div className="flex gap-4 mb-6">
                                                <Input
                                                    className="h-14 rounded-2xl bg-white border-zinc-200 px-6 text-lg focus:ring-zinc-900"
                                                    placeholder="ornek-siteniz.com"
                                                    value={item.domain || ''}
                                                    onChange={(e) => updateItem(item.id, { domain: e.target.value })}
                                                />
                                                <Button className="h-14 px-8 rounded-2xl bg-zinc-900 text-white hover:bg-zinc-800">Sorgula</Button>
                                            </div>
                                            {/* Domain Options (Simplified for design demonstration) */}
                                            <div className="grid grid-cols-2 gap-4 mt-8">
                                                <button className="p-6 bg-white border border-zinc-200 rounded-2xl text-left hover:border-zinc-900 transition-colors">
                                                    <p className="font-bold text-sm mb-1">Yeni Kayıt</p>
                                                    <p className="text-xs text-zinc-400">Sizin için biz tescil edelim.</p>
                                                </button>
                                                <button className="p-6 bg-white border border-zinc-200 rounded-2xl text-left hover:border-zinc-900 transition-colors">
                                                    <p className="font-bold text-sm mb-1">Mevcut Domain</p>
                                                    <p className="text-xs text-zinc-400">Zaten bir domainim var.</p>
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {currentStep === 3 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                                <h2 className="font-serif text-4xl mb-4">Hosting Seçimi</h2>
                                <p className="text-zinc-500 mb-12">Sunucu performansını vizyonunuza göre şekillendirin.</p>
                                <div className="space-y-12">
                                    {items.map((item, idx) => (
                                        <div key={item.id} className="p-10 bg-zinc-50 rounded-[2.5rem] border border-zinc-100">
                                            <div className="flex items-center gap-3 mb-8">
                                                <Server className="h-5 w-5 text-zinc-400" />
                                                <span className="font-sans text-xs uppercase tracking-widest font-bold text-zinc-400">Site {idx + 1}: {item.template.name}</span>
                                            </div>
                                            <div className="grid md:grid-cols-3 gap-6">
                                                {hostingPlans.map((plan) => (
                                                    <button
                                                        key={plan.id}
                                                        onClick={() => updateItem(item.id, { hostingPlan: plan.id })}
                                                        className={cn(
                                                            "p-8 rounded-3xl border text-center transition-all duration-500 group",
                                                            item.hostingPlan === plan.id ? "bg-zinc-900 border-zinc-900 text-white shadow-2xl" : "bg-white border-zinc-100 hover:border-zinc-200"
                                                        )}
                                                    >
                                                        <h4 className="font-serif text-xl mb-4">{plan.name}</h4>
                                                        <p className={cn("text-2xl font-bold mb-6", item.hostingPlan === plan.id ? "text-white" : "text-zinc-900")}>
                                                            {plan.price} {plan.currency}
                                                        </p>
                                                        <div className={cn("h-[1px] w-8 mx-auto mb-6", item.hostingPlan === plan.id ? "bg-zinc-700" : "bg-zinc-100")}></div>
                                                        <p className={cn("text-[10px] uppercase tracking-widest font-bold", item.hostingPlan === plan.id ? "text-zinc-400" : "text-zinc-300")}>Seç</p>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {currentStep === 5 && (
                            <section className="animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-2xl">
                                <h2 className="font-serif text-4xl mb-4">Hesap Bilgileri</h2>
                                <p className="text-zinc-500 mb-12">Yönetim paneliniz için kişisel detaylarınızı girin.</p>
                                <div className="space-y-8 p-10 bg-zinc-50 rounded-[2.5rem] border border-zinc-100">
                                    <div className="space-y-3">
                                        <Label className="text-xs uppercase tracking-widest font-bold text-zinc-400">Ad Soyad</Label>
                                        <Input
                                            className="h-14 rounded-2xl bg-white border-zinc-200 px-6 focus:ring-zinc-900"
                                            value={billingInfo.fullName}
                                            onChange={e => setBillingInfo({ ...billingInfo, fullName: e.target.value })}
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <Label className="text-xs uppercase tracking-widest font-bold text-zinc-400">E-Posta</Label>
                                            <Input className="h-14 rounded-2xl bg-white border-zinc-200 px-6" value={billingInfo.email} />
                                        </div>
                                        <div className="space-y-3">
                                            <Label className="text-xs uppercase tracking-widest font-bold text-zinc-400">Telefon</Label>
                                            <Input className="h-14 rounded-2xl bg-white border-zinc-200 px-6" />
                                        </div>
                                    </div>
                                    {!session && (
                                        <div className="space-y-3">
                                            <Label className="text-xs uppercase tracking-widest font-bold text-zinc-400">Şifre Belirleyin</Label>
                                            <Input className="h-14 rounded-2xl bg-white border-zinc-200 px-6" type="password" />
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}

                        {/* Navigation Buttons */}
                        <div className="flex justify-between pt-12">
                            {currentStep > 1 && (
                                <Button variant="ghost" onClick={prevStep} className="group text-zinc-400 hover:text-zinc-900">
                                    <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" />
                                    Geri
                                </Button>
                            )}
                            <div className="flex-grow"></div>
                            {currentStep < 7 ? (
                                <Button onClick={nextStep} className="h-14 px-10 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 shadow-xl group">
                                    Devam Et
                                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </Button>
                            ) : (
                                <Button
                                    onClick={handleCompleteOrder}
                                    disabled={isProcessing}
                                    className="h-14 px-12 rounded-full bg-zinc-900 text-white hover:bg-zinc-800 shadow-xl"
                                >
                                    {isProcessing ? 'İşleniyor...' : 'Siparişi Tamamla'}
                                </Button>
                            )}
                        </div>
                    </div>

                    {/* Sidebar: Order Summary */}
                    <aside className="lg:sticky lg:top-40 h-fit">
                        <div className="p-10 bg-zinc-50 rounded-[2.5rem] border border-zinc-100">
                            <h3 className="font-serif text-2xl mb-8">Özet</h3>

                            <div className="space-y-6 mb-10">
                                {items.map((item) => {
                                    const plan = hostingPlans.find(p => p.id === item.hostingPlan);
                                    return (
                                        <div key={item.id} className="flex justify-between items-start text-sm">
                                            <div>
                                                <p className="font-bold text-zinc-900">{item.template.name}</p>
                                                <p className="text-zinc-400 text-[10px] uppercase tracking-widest">{plan?.name || 'Hosting Seçilmedi'}</p>
                                            </div>
                                            <span className="font-bold">{plan?.price || 0} {plan?.currency || 'TL'}</span>
                                        </div>
                                    );
                                })}
                            </div>

                            <Separator className="bg-zinc-200 mb-8" />

                            <div className="space-y-4 mb-10">
                                <div className="flex justify-between text-sm">
                                    <span className="text-zinc-400">Ara Toplam</span>
                                    <span className="font-bold">{calculateTotal()} TL</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-zinc-400">KDV (%20)</span>
                                    <span className="font-bold">{Math.round(calculateTotal() * 0.2)} TL</span>
                                </div>
                            </div>

                            <Separator className="bg-zinc-200 mb-8" />

                            <div className="flex justify-between items-end mb-10">
                                <span className="font-serif text-xl">Toplam</span>
                                <span className="font-serif text-4xl leading-none">{Math.round(calculateTotal() * 1.2)} <span className="text-lg">TL</span></span>
                            </div>

                            <div className="p-6 bg-white rounded-3xl border border-zinc-100 flex items-center gap-4">
                                <CreditCard className="h-5 w-5 text-zinc-400" />
                                <div className="text-[10px] leading-relaxed text-zinc-400">
                                    <p className="font-bold text-zinc-900 uppercase tracking-widest mb-1">PayTR Güvenli Ödeme</p>
                                    256-bit SSL şifreleme ile verileriniz koruma altında.
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
