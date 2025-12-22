'use client';

import { useState, useEffect } from 'react';
import { useCart } from '@/components/providers/CartProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Trash2, ArrowRight, ArrowLeft, Check, CreditCard, Wallet, Shield, Search, Globe, Server, HelpCircle, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';

const EXTRA_SERVICES = [
    { id: 'backup', name: 'Günlük Yedekleme', price: 20 },
    { id: 'support', name: '7/24 Yönetilen Destek', price: 50 },
    { id: 'seo', name: 'Temel SEO Paketi', price: 100 },
];

import { useSession } from 'next-auth/react';

const TURKEY_CITIES = [
    { name: 'İstanbul', districts: ['Kadıköy', 'Beşiktaş', 'Şişli', 'Üsküdar', 'Ataşehir', 'Beylikdüzü', 'Bakırköy', 'Fatih', 'Maltepe', 'Sarıyer'] },
    { name: 'Ankara', districts: ['Çankaya', 'Keçiören', 'Yenimahalle', 'Mamak', 'Etimesgut', 'Sincan', 'Altındağ', 'Gölbaşı'] },
    { name: 'İzmir', districts: ['Konak', 'Bornova', 'Karşıyaka', 'Buca', 'Çiğli', 'Gaziemir', 'Balçova', 'Narlıdere'] },
    { name: 'Bursa', districts: ['Nilüfer', 'Osmangazi', 'Yıldırım', 'İnegöl', 'Gürsu'] },
    { name: 'Antalya', districts: ['Muratpaşa', 'Kepez', 'Konyaaltı', 'Alanya', 'Manavgat'] },
    { name: 'Adana', districts: ['Seyhan', 'Çukurova', 'Sarıçam', 'Yüreğir'] },
    { name: 'Konya', districts: ['Selçuklu', 'Meram', 'Karatay'] },
    { name: 'Gaziantep', districts: ['Şahinbey', 'Şehitkamil'] },
];

const getPasswordStrength = (password: string) => {
    if (!password) return { label: '', color: 'bg-gray-200', score: 0 };
    if (password.length < 6) return { label: 'Zayıf', color: 'bg-red-500', score: 1 };
    if (password.length < 10) return { label: 'Orta', color: 'bg-yellow-500', score: 2 };
    const hasCapital = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);
    if (hasCapital && hasNumber && hasSpecial) return { label: 'Çok Güçlü', color: 'bg-green-600', score: 4 };
    return { label: 'Güçlü', color: 'bg-green-500', score: 3 };
};

export default function CheckoutPage() {
    const { items, removeFromCart, updateItem, clearCart } = useCart();
    const { data: session } = useSession();
    const [currentStep, setCurrentStep] = useState(1);
    const [isCheckingDomain, setIsCheckingDomain] = useState<string | null>(null);
    const router = useRouter();

    const checkDomain = async (itemId: string, domain: string) => {
        if (!domain || domain.length < 3) {
            alert('Lütfen geçerli bir domain adı giriniz.');
            return;
        }
        setIsCheckingDomain(itemId);
        try {
            const res = await api.domains.check(domain);
            const available = res.data.data.available;
            updateItem(itemId, {
                domainStatus: available ? 'available' : 'taken',
                // If available, default to registering it. If taken, default to "I own it" or "hosting only"
                domainScenario: available ? 'DOMAIN_AND_HOSTING' : 'HOSTING_ONLY'
            });
        } catch (error) {
            console.error('Domain check failed', error);
            alert('Domain kontrolü yapılamadı.');
        } finally {
            setIsCheckingDomain(itemId === isCheckingDomain ? null : isCheckingDomain); // Fix: need better state handle
            setIsCheckingDomain(null);
        }
    };

    // State for hosting plans
    const [hostingPlans, setHostingPlans] = useState<any[]>([]);
    const [isLoadingPlans, setIsLoadingPlans] = useState(true);

    const [billingInfo, setBillingInfo] = useState({
        userType: 'INDIVIDUAL', // INDIVIDUAL or CORPORATE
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
    const [paymentMethod, setPaymentMethod] = useState('credit_card');
    const [isProcessing, setIsProcessing] = useState(false);

    // Fetch plans on mount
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

    // Session pre-fill
    useEffect(() => {
        if (session?.user) {
            setBillingInfo(prev => ({
                ...prev,
                fullName: session.user.name || prev.fullName,
                email: session.user.email || prev.email,
            }));
            // Optionally fetch full profile if backend allows
        }
    }, [session]);

    // Calculate Total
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

    const validateStep = (step: number) => {
        if (step === 2) {
            for (const item of items) {
                if (!item.domain || item.domain.trim().length < 3) {
                    alert('Lütfen tüm siteler için geçerli bir domain adı giriniz (en az 3 karakter).');
                    return false;
                }
                if (!item.domainStatus) {
                    alert(`Lütfen ${item.domain} için "Sorgula" butonuna basarak müsaitlik kontrolü yapınız.`);
                    return false;
                }
                if (!item.domainScenario) {
                    alert('Lütfen devan etmek için bir seçenek belirleyin.');
                    return false;
                }
            }
        }

        if (step === 3) {
            for (const item of items) {
                const needsHosting = item.domainScenario !== 'DOMAIN_ONLY' && item.domainScenario !== 'SOFTWARE_ONLY';
                if (needsHosting && !item.hostingPlan) {
                    if (hostingPlans.length > 0) {
                        alert('Lütfen tüm siteler için bir hosting planı seçiniz.');
                        return false;
                    }
                }
            }
        }

        if (step === 5) {
            // İletişim Bilgileri
            if (!billingInfo.fullName || !billingInfo.email || !billingInfo.phone) {
                alert('Lütfen iletişim bilgilerini eksiksiz doldurunuz.');
                return false;
            }
            if (!session && !billingInfo.password) {
                alert('Lütfen hesap güvenliğiniz için bir şifre belirleyin.');
                return false;
            }
        }

        if (step === 6) {
            // Adres & Fatura Bilgileri
            if (!billingInfo.address || !billingInfo.city || !billingInfo.district || !billingInfo.zip) {
                alert('Lütfen adres bilgilerini eksiksiz doldurunuz.');
                return false;
            }
            if (billingInfo.userType === 'CORPORATE') {
                if (!billingInfo.companyName || !billingInfo.taxOffice || !billingInfo.taxNumber) {
                    alert('Kurumsal fatura için firma bilgilerini eksiksiz doldurunuz.');
                    return false;
                }
            }
        }

        return true;
    };

    const nextStep = () => {
        if (currentStep === 1 && items.length === 0) return;
        if (!validateStep(currentStep)) return;
        if (currentStep < 7) {
            setCurrentStep(curr => curr + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(curr => curr - 1);
        }
    };

    const handleCompleteOrder = async () => {
        if (!validateStep(6)) return;

        setIsProcessing(true);
        try {
            let token = localStorage.getItem('auth_token');
            let userId = null;

            if (!token && !session) {
                try {
                    const registerRes = await api.auth.register({
                        name: billingInfo.fullName,
                        email: billingInfo.email,
                        password: billingInfo.password,
                        userType: billingInfo.userType,
                        companyName: billingInfo.companyName,
                        taxOffice: billingInfo.taxOffice,
                        taxNumber: billingInfo.taxNumber,
                        phone: billingInfo.phone,
                        address: billingInfo.address,
                        city: billingInfo.city,
                        district: billingInfo.district,
                        zip: billingInfo.zip
                    });
                    token = registerRes.data.data.token;
                    userId = registerRes.data.data.userId;
                    localStorage.setItem('auth_token', token!);
                } catch (regError: any) {
                    const errorMessage = regError.response?.data?.message || regError.message;
                    if (errorMessage.includes('User with this email already exists')) {
                        try {
                            const loginRes = await api.auth.login(billingInfo.email, billingInfo.password);
                            token = loginRes.data.data.token;
                            userId = loginRes.data.data.userId;
                            localStorage.setItem('auth_token', token!);
                        } catch (loginError) {
                            throw new Error('Bu e-posta adresi zaten kayıtlı ancak girdiğiniz şifre hatalı.');
                        }
                    } else {
                        throw new Error('Kayıt başarısız: ' + errorMessage);
                    }
                }
            }


            for (const item of items) {
                const domain = item.domain || `site-${Math.random().toString(36).substring(7)}`;
                const cleanSlug = domain.toLowerCase()
                    .replace(/[^a-z0-9-]/g, '-')
                    .replace(/-+/g, '-')
                    .replace(/^-|-$/g, '');

                const siteRes = await api.sites.create({
                    templateId: item.template.id,
                    name: item.template.name,
                    slug: cleanSlug,
                    environment: 'PRODUCTION'
                });

                const siteId = siteRes.data.data.id;
                const plan = hostingPlans.find(p => p.id === item.hostingPlan);

                await api.payments.paytr.create({
                    siteId,
                    amount: plan?.price || 0,
                    currency: plan?.currency || 'TL',
                    description: `${item.template.name} - ${plan?.name || 'Hosting'} Planı`,
                    userEmail: billingInfo.email,
                    userName: billingInfo.fullName,
                    userAddress: `${billingInfo.address}, ${billingInfo.district} / ${billingInfo.city}`,
                    metadata: {
                        purchaseScenario: item.domainScenario,
                        domain: item.domain,
                        hostingPlanId: item.hostingPlan
                    }
                });
            }

            clearCart();
            alert('Siparişiniz başarıyla oluşturuldu! Yönetim paneline yönlendiriliyorsunuz.');
            const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '192.168.64.2';
            const adminUrl = isLocal
                ? `http://${window.location.hostname}:3001`
                : `https://admin.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'demosaas.local'}`;
            router.push(adminUrl);

        } catch (error: any) {
            console.error('Order failed', error);
            alert('İşlem başarısız: ' + (error.message || 'Bir hata oluştu'));
        } finally {
            setIsProcessing(false);
        }
    };

    const selectedCityData = TURKEY_CITIES.find(c => c.name === billingInfo.city);

    if (items.length === 0 && currentStep === 1) {
        return (
            <div className="container mx-auto py-24 px-4 text-center">
                <h1 className="text-3xl font-bold mb-4">Sepetiniz Boş</h1>
                <p className="text-gray-600 mb-8">Henüz bir şablon eklemediniz.</p>
                <Button onClick={() => router.push('/templates')}>Şablonlara Göz At</Button>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-12 px-4 max-w-5xl">
            <div className="mb-12">
                <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 -z-10"></div>
                    {[1, 2, 3, 4, 5, 6, 7].map((step) => (
                        <div key={step} className="flex flex-col items-center bg-white px-2">
                            <div
                                className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center font-bold border-2 transition-colors
                                ${step === currentStep ? 'bg-indigo-600 border-indigo-600 text-white' :
                                        step < currentStep ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-300 text-gray-500'}
                                `}
                            >
                                {step < currentStep ? <Check className="h-5 w-5 md:h-6 md:w-6" /> : step}
                            </div>
                            <span className={`text-[10px] md:text-xs mt-2 font-medium hidden sm:block ${step === currentStep ? 'text-indigo-600' : 'text-gray-500'}`}>
                                {step === 1 && 'Sepet'}
                                {step === 2 && 'Domain'}
                                {step === 3 && 'Hosting'}
                                {step === 4 && 'Ekstra'}
                                {step === 5 && 'İletişim'}
                                {step === 6 && 'Adres'}
                                {step === 7 && 'Ödeme'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {/* Step 1: Cart Summary */}
                    {currentStep === 1 && (
                        <div className="space-y-4">
                            <h2 className="text-2xl font-bold">Seçilen Ürünler</h2>
                            {items.map((item) => (
                                <Card key={item.id} className="flex flex-col sm:flex-row items-center p-4 gap-4">
                                    <div className="w-full sm:w-24 h-24 bg-gray-100 rounded-md flex items-center justify-center text-4xl">🎨</div>
                                    <div className="flex-grow text-center sm:text-left">
                                        <h3 className="font-bold text-lg">{item.template.name}</h3>
                                        <p className="text-sm text-gray-500">{item.template.description}</p>
                                        <Badge className="mt-2">{item.template.type}</Badge>
                                    </div>
                                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => removeFromCart(item.id)}>
                                        <Trash2 className="h-5 w-5" />
                                    </Button>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Step 2: Domain */}
                    {currentStep === 2 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold">Domain Ayarları</h2>
                            <p className="text-gray-500">Web sitenizin internetteki adresini belirleyin.</p>
                            {items.map((item, index) => (
                                <Card key={item.id} className="overflow-hidden">
                                    <div className="bg-indigo-600 h-1 w-full" />
                                    <CardHeader>
                                        <CardTitle className="text-lg flex items-center gap-2">
                                            <Globe className="h-5 w-5 text-indigo-600" />
                                            Site {index + 1}: {item.template.name}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        <div className="grid w-full items-center gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor={`domain-${item.id}`}>Domain Adı Sorgulama</Label>
                                                <div className="flex space-x-2">
                                                    <div className="relative flex-grow">
                                                        <Input
                                                            id={`domain-${item.id}`}
                                                            placeholder="ornek-proje.com"
                                                            value={item.domain || ''}
                                                            onChange={(e) => updateItem(item.id, { domain: e.target.value, domainStatus: null })}
                                                            className="pr-10"
                                                        />
                                                        {isCheckingDomain === item.id && (
                                                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-indigo-600"></div>
                                                            </div>
                                                        )}
                                                    </div>
                                                    <Button
                                                        variant="default"
                                                        className="bg-indigo-600 hover:bg-indigo-700 text-white"
                                                        onClick={() => checkDomain(item.id, item.domain || '')}
                                                        disabled={isCheckingDomain === item.id}
                                                    >
                                                        <Search className="h-4 w-4 mr-2" />
                                                        Sorgula
                                                    </Button>
                                                </div>
                                            </div>

                                            {item.domainStatus && (
                                                <div className={`p-4 rounded-lg flex items-start gap-3 border ${item.domainStatus === 'available'
                                                    ? 'bg-green-50 border-green-100 text-green-800'
                                                    : 'bg-yellow-50 border-yellow-100 text-yellow-800'
                                                    }`}>
                                                    {item.domainStatus === 'available' ? (
                                                        <Check className="h-5 w-5 text-green-600 mt-0.5" />
                                                    ) : (
                                                        <Info className="h-5 w-5 text-yellow-600 mt-0.5" />
                                                    )}
                                                    <div>
                                                        <p className="font-bold">
                                                            {item.domainStatus === 'available'
                                                                ? 'Tebrikler! Bu domain satın alınabilir.'
                                                                : 'Bu domain zaten kayıtlı.'}
                                                        </p>
                                                        <p className="text-sm opacity-90">
                                                            {item.domainStatus === 'available'
                                                                ? 'Sizin için bu domaini tescil edip kurulumu tamamlayabiliriz.'
                                                                : 'Bu domain size mi ait? Eğer öyleyse Nameserver (NS) yönlendirmesi yaparak kullanabilirsiniz.'}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}

                                            {item.domainStatus && (
                                                <div className="space-y-3 pt-2">
                                                    <Label>Nasıl devam etmek istersiniz?</Label>
                                                    <RadioGroup
                                                        value={item.domainScenario}
                                                        onValueChange={(val: any) => updateItem(item.id, { domainScenario: val })}
                                                        className="grid grid-cols-1 md:grid-cols-2 gap-3"
                                                    >
                                                        {item.domainStatus === 'available' ? (
                                                            <>
                                                                <div className="flex items-center space-x-2 border p-3 rounded-md hover:bg-gray-50 cursor-pointer">
                                                                    <RadioGroupItem value="DOMAIN_AND_HOSTING" id={`scen-a-${item.id}`} />
                                                                    <Label htmlFor={`scen-a-${item.id}`} className="flex-grow cursor-pointer text-sm font-medium">Domain + Hosting Almak İstiyorum</Label>
                                                                </div>
                                                                <div className="flex items-center space-x-2 border p-3 rounded-md hover:bg-gray-50 cursor-pointer">
                                                                    <RadioGroupItem value="DOMAIN_ONLY" id={`scen-c-${item.id}`} />
                                                                    <Label htmlFor={`scen-c-${item.id}`} className="flex-grow cursor-pointer text-sm font-medium">Sadece Domaini Kapatmak İstiyorum</Label>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className="flex items-center space-x-2 border p-3 rounded-md hover:bg-gray-50 cursor-pointer">
                                                                    <RadioGroupItem value="HOSTING_ONLY" id={`scen-b-${item.id}`} />
                                                                    <Label htmlFor={`scen-b-${item.id}`} className="flex-grow cursor-pointer text-sm font-medium">Domain Benim, Hosting İstiyorum</Label>
                                                                </div>
                                                                <div className="flex items-center space-x-2 border p-3 rounded-md hover:bg-gray-50 cursor-pointer">
                                                                    <RadioGroupItem value="SOFTWARE_ONLY" id={`scen-d-${item.id}`} />
                                                                    <Label htmlFor={`scen-d-${item.id}`} className="flex-grow cursor-pointer text-sm font-medium">Kendi Hostingim Var, Yazılım İstiyorum</Label>
                                                                </div>
                                                            </>
                                                        )}
                                                    </RadioGroup>
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Step 3: Hosting */}
                    {currentStep === 3 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold">Hosting Planı</h2>
                            {isLoadingPlans ? (
                                <div className="p-8 text-center text-gray-500">Planlar yükleniyor...</div>
                            ) : (
                                items.map((item, index) => (
                                    <Card key={item.id}>
                                        <CardHeader>
                                            <CardTitle className="text-lg flex justify-between items-center">
                                                <span>Site {index + 1}: {item.template.name}</span>
                                                {(item.domainScenario === 'DOMAIN_ONLY' || item.domainScenario === 'SOFTWARE_ONLY') && (
                                                    <Badge variant="secondary">Hosting Atlanacak</Badge>
                                                )}
                                            </CardTitle>
                                        </CardHeader>
                                        <CardContent>
                                            {item.domainScenario === 'DOMAIN_ONLY' || item.domainScenario === 'SOFTWARE_ONLY' ? (
                                                <div className="p-8 border-2 border-dashed rounded-lg text-center bg-gray-50">
                                                    <Server className="h-10 w-10 mx-auto mb-3 text-gray-400" />
                                                    <p className="font-semibold text-gray-700">Hosting Paketini Atlamayı Seçtiniz</p>
                                                    <p className="text-sm text-gray-500 mt-2">
                                                        {item.domainScenario === 'DOMAIN_ONLY'
                                                            ? 'Sistem sadece domain satın alma işlemini gerçekleştirecektir.'
                                                            : 'Kurulumu kendi hosting sunucunuzda manuel yapmanız gerekecektir.'}
                                                    </p>
                                                </div>
                                            ) : (
                                                <RadioGroup
                                                    value={item.hostingPlan || (hostingPlans[0]?.id)}
                                                    onValueChange={(val) => updateItem(item.id, { hostingPlan: val })}
                                                    className="grid grid-cols-1 md:grid-cols-3 gap-4"
                                                >
                                                    {hostingPlans.map((plan) => (
                                                        <div key={plan.id}>
                                                            <RadioGroupItem value={plan.id} id={`${item.id}-${plan.id}`} className="peer sr-only" />
                                                            <Label
                                                                htmlFor={`${item.id}-${plan.id}`}
                                                                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary h-full cursor-pointer"
                                                            >
                                                                <span className="mb-2 font-bold text-center">{plan.name}</span>
                                                                <span className="text-xl font-bold mb-2">{plan.price} {plan.currency}</span>
                                                                <ul className="text-xs space-y-1 text-center text-gray-500">
                                                                    <li>{plan.features?.diskSpace && plan.features.diskSpace} Disk</li>
                                                                    <li>{plan.features?.bandwidth && plan.features.bandwidth} Trafik</li>
                                                                </ul>
                                                            </Label>
                                                        </div>
                                                    ))}
                                                </RadioGroup>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </div>
                    )}

                    {/* Step 4: Extras */}
                    {currentStep === 4 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold">Ek Hizmetler</h2>
                            {items.map((item, index) => (
                                <Card key={item.id}>
                                    <CardHeader><CardTitle className="text-lg">Site {index + 1}: {item.template.name}</CardTitle></CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {EXTRA_SERVICES.map((service) => (
                                                <div key={service.id} className="flex items-start space-x-3 rounded-md border p-4">
                                                    <Checkbox
                                                        id={`${item.id}-${service.id}`}
                                                        checked={item.extraServices?.includes(service.id) || false}
                                                        onCheckedChange={(checked) => {
                                                            const currentExtras = item.extraServices || [];
                                                            if (checked) updateItem(item.id, { extraServices: [...currentExtras, service.id] });
                                                            else updateItem(item.id, { extraServices: currentExtras.filter(id => id !== service.id) });
                                                        }}
                                                    />
                                                    <div className="space-y-1 leading-none">
                                                        <Label htmlFor={`${item.id}-${service.id}`} className="text-sm font-medium cursor-pointer">{service.name}</Label>
                                                        <p className="text-sm text-muted-foreground">{service.price} TL / ay</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Step 5: Account & Contact */}
                    {currentStep === 5 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold">1. Adım: Hesap Seçimi ve İletişim</h2>
                            <Card>
                                <CardContent className="p-6 space-y-6">
                                    <div className="space-y-4">
                                        <Label>Hesap Tipi <span className="text-red-500">*</span></Label>
                                        <RadioGroup
                                            value={billingInfo.userType}
                                            onValueChange={(val) => setBillingInfo({ ...billingInfo, userType: val })}
                                            className="grid grid-cols-2 gap-4"
                                        >
                                            <div className="flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-gray-50">
                                                <RadioGroupItem value="INDIVIDUAL" id="type-ind" />
                                                <Label htmlFor="type-ind" className="flex-grow cursor-pointer font-medium">Bireysel</Label>
                                            </div>
                                            <div className="flex items-center space-x-2 border p-4 rounded-lg cursor-pointer hover:bg-gray-50">
                                                <RadioGroupItem value="CORPORATE" id="type-corp" />
                                                <Label htmlFor="type-corp" className="flex-grow cursor-pointer font-medium">Kurumsal</Label>
                                            </div>
                                        </RadioGroup>
                                    </div>

                                    <Separator />

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Ad Soyad <span className="text-red-500">*</span></Label>
                                            <Input
                                                value={billingInfo.fullName}
                                                onChange={e => setBillingInfo({ ...billingInfo, fullName: e.target.value })}
                                                placeholder="John Doe"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>E-posta <span className="text-red-500">*</span></Label>
                                            <Input
                                                value={billingInfo.email}
                                                onChange={e => setBillingInfo({ ...billingInfo, email: e.target.value })}
                                                placeholder="john@example.com"
                                                type="email"
                                                disabled={!!session}
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Telefon Numarası <span className="text-red-500">*</span></Label>
                                        <Input
                                            value={billingInfo.phone}
                                            onChange={e => setBillingInfo({ ...billingInfo, phone: e.target.value })}
                                            placeholder="05xx xxx xx xx"
                                            type="tel"
                                        />
                                    </div>

                                    {!session && (
                                        <div className="space-y-3">
                                            <Label>Şifre Oluştur <span className="text-red-500">*</span></Label>
                                            <Input
                                                value={billingInfo.password}
                                                onChange={e => setBillingInfo({ ...billingInfo, password: e.target.value })}
                                                placeholder="••••••••"
                                                type="password"
                                            />
                                            {billingInfo.password && (
                                                <div className="space-y-1">
                                                    <div className="flex justify-between text-xs font-medium">
                                                        <span>Şifre Gücü: {getPasswordStrength(billingInfo.password).label}</span>
                                                    </div>
                                                    <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full transition-all duration-300 ${getPasswordStrength(billingInfo.password).color}`}
                                                            style={{ width: `${(getPasswordStrength(billingInfo.password).score / 4) * 100}%` }}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Step 6: Address & Billing */}
                    {currentStep === 6 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold">2. Adım: Adres ve Fatura Bilgileri</h2>
                            <Card>
                                <CardContent className="p-6 space-y-6">
                                    {billingInfo.userType === 'CORPORATE' && (
                                        <>
                                            <div className="space-y-4">
                                                <h3 className="font-bold flex items-center gap-2"><Check className="h-4 w-4 text-indigo-600" /> Firma Bilgileri</h3>
                                                <div className="space-y-2">
                                                    <Label>Firma Ünvanı <span className="text-red-500">*</span></Label>
                                                    <Input
                                                        value={billingInfo.companyName}
                                                        onChange={e => setBillingInfo({ ...billingInfo, companyName: e.target.value })}
                                                        placeholder="Örn: Demo Yazılım LTD. ŞTİ."
                                                    />
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <Label>Vergi Dairesi <span className="text-red-500">*</span></Label>
                                                        <Input
                                                            value={billingInfo.taxOffice}
                                                            onChange={e => setBillingInfo({ ...billingInfo, taxOffice: e.target.value })}
                                                            placeholder="Örn: Beyoğlu"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Vergi No <span className="text-red-500">*</span></Label>
                                                        <Input
                                                            value={billingInfo.taxNumber}
                                                            onChange={e => setBillingInfo({ ...billingInfo, taxNumber: e.target.value })}
                                                            placeholder="10 Haneli Vergi No"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                            <Separator />
                                        </>
                                    )}

                                    <div className="space-y-4">
                                        <h3 className="font-bold flex items-center gap-2"><Check className="h-4 w-4 text-indigo-600" /> Adres Detayları</h3>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <Label>İl <span className="text-red-500">*</span></Label>
                                                <select
                                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                    value={billingInfo.city}
                                                    onChange={(e) => setBillingInfo({ ...billingInfo, city: e.target.value, district: '' })}
                                                >
                                                    <option value="">Şehir Seçin</option>
                                                    {TURKEY_CITIES.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label>İlçe <span className="text-red-500">*</span></Label>
                                                <select
                                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                                    value={billingInfo.district}
                                                    onChange={(e) => setBillingInfo({ ...billingInfo, district: e.target.value })}
                                                    disabled={!billingInfo.city}
                                                >
                                                    <option value="">İlçe Seçin</option>
                                                    {selectedCityData?.districts.map(d => <option key={d} value={d}>{d}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Açık Adres <span className="text-red-500">*</span></Label>
                                            <Input
                                                value={billingInfo.address}
                                                onChange={e => setBillingInfo({ ...billingInfo, address: e.target.value })}
                                                placeholder="Sokak, Mahalle, No/Daire"
                                            />
                                        </div>
                                        <div className="space-y-2 w-1/2">
                                            <Label>Posta Kodu <span className="text-red-500">*</span></Label>
                                            <Input
                                                value={billingInfo.zip}
                                                onChange={e => setBillingInfo({ ...billingInfo, zip: e.target.value })}
                                                placeholder="34xxx"
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Step 7: Payment & Confirm */}
                    {currentStep === 7 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold">3. Adım: Ödeme ve Onay</h2>
                            <Card>
                                <CardHeader><CardTitle>Ödeme Yöntemi</CardTitle></CardHeader>
                                <CardContent>
                                    <div className="flex items-center space-x-2 border p-4 rounded-lg bg-indigo-50 border-indigo-200">
                                        <CreditCard className="h-6 w-6 text-indigo-600" />
                                        <div className="flex-grow">
                                            <p className="font-bold">Kredi / Banka Kartı</p>
                                            <p className="text-xs text-indigo-700">PayTR altyapısı ile 256-bit SSL korumalı ödeme.</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <div className="space-y-4">
                                <div className="flex items-start space-x-2">
                                    <Checkbox id="terms" required />
                                    <Label htmlFor="terms" className="text-xs text-gray-600 leading-normal">
                                        <span className="text-indigo-600 cursor-pointer underline">Mesafeli Satış Sözleşmesi</span>'ni ve <span className="text-indigo-600 cursor-pointer underline">Kullanım Koşulları</span>'nı okudum, onaylıyorum.
                                    </Label>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar Summary */}
                <div className="lg:col-span-1">
                    <Card className="sticky top-24">
                        <CardHeader className="bg-gray-50 border-b"><CardTitle>Sipariş Özeti</CardTitle></CardHeader>
                        <CardContent className="p-6 space-y-4">
                            {items.map((item, i) => {
                                let itemTotal = 0;
                                const plan = hostingPlans.find(p => p.id === item.hostingPlan);
                                if (plan) itemTotal += plan.price;
                                if (item.extraServices) {
                                    item.extraServices.forEach(eid => {
                                        const e = EXTRA_SERVICES.find(ex => ex.id === eid);
                                        if (e) itemTotal += e.price;
                                    });
                                }
                                return (
                                    <div key={item.id} className="text-sm border-b pb-4 last:border-0 last:pb-0">
                                        <div className="font-medium">{item.template.name}</div>
                                        <div className="text-gray-500 text-xs mb-1">Site {i + 1}</div>
                                        {plan && <div className="flex justify-between text-gray-600 text-xs"><span>Hosting ({plan.name})</span><span>{plan.price} TL</span></div>}
                                        {item.extraServices?.map(eid => {
                                            const e = EXTRA_SERVICES.find(ex => ex.id === eid);
                                            return e && <div key={eid} className="flex justify-between text-gray-500 text-[10px]"><span>+ {e.name}</span><span>{e.price} TL</span></div>;
                                        })}
                                    </div>
                                );
                            })}
                            <Separator />
                            <div className="flex justify-between items-center text-lg font-bold">
                                <span>Toplam</span>
                                <span className="text-indigo-600">{calculateTotal().toLocaleString('tr-TR', { style: 'currency', currency: 'TRY' })}</span>
                            </div>
                        </CardContent>
                        <CardFooter className="p-6 bg-gray-50 border-t flex flex-col gap-3">
                            {currentStep < 7 ? (
                                <Button className="w-full h-12 text-lg gap-2" onClick={nextStep}>Devam Et <ArrowRight className="h-4 w-4" /></Button>
                            ) : (
                                <Button className="w-full h-12 text-lg gap-2 bg-green-600 hover:bg-green-700" onClick={handleCompleteOrder} disabled={isProcessing}>
                                    {isProcessing ? 'İşleniyor...' : <><Check className="h-5 w-5" /> Siparişi Tamamla</>}
                                </Button>
                            )}
                            {currentStep > 1 && <Button variant="outline" className="w-full" onClick={prevStep}><ArrowLeft className="h-4 w-4 mr-2" /> Geri Dön</Button>}
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}

