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
import { Trash2, ArrowRight, ArrowLeft, Check, CreditCard, Wallet, Shield } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api-client';

const EXTRA_SERVICES = [
    { id: 'backup', name: 'Günlük Yedekleme', price: 20 },
    { id: 'support', name: '7/24 Yönetilen Destek', price: 50 },
    { id: 'seo', name: 'Temel SEO Paketi', price: 100 },
];

export default function CheckoutPage() {
    const { items, removeFromCart, updateItem, clearCart } = useCart();
    const [currentStep, setCurrentStep] = useState(1);
    const router = useRouter();

    // State for hosting plans
    const [hostingPlans, setHostingPlans] = useState<any[]>([]);
    const [isLoadingPlans, setIsLoadingPlans] = useState(true);

    const [billingInfo, setBillingInfo] = useState({
        fullName: '',
        email: '',
        password: '',
        address: '',
        city: '',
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

    // Calculate Total
    const calculateTotal = () => {
        let total = 0;
        items.forEach(item => {
            // Hosting
            const plan = hostingPlans.find(p => p.id === item.hostingPlan);
            if (plan) total += plan.price;

            // Extras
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
            // Validate Domain
            for (const item of items) {
                if (!item.domain || item.domain.trim().length < 3) {
                    alert('Lütfen tüm siteler için geçerli bir domain adı giriniz (en az 3 karakter).');
                    return false;
                }
            }
        }

        if (step === 3) {
            // Validate Hosting Plan selection
            for (const item of items) {
                if (!item.hostingPlan) {
                    // Auto-select first plan if none selected? Or force user?
                    // Let's force user or set default if not set.
                    // Actually usually we set a default when adding to cart, but let's check
                    if (hostingPlans.length > 0 && !item.hostingPlan) {
                        alert('Lütfen tüm siteler için bir hosting planı seçiniz.');
                        return false;
                    }
                }
            }
        }

        if (step === 5) {
            // Validate Billing Info
            const { fullName, email, password, address, city, zip } = billingInfo;
            if (!fullName || !email || !password || !address || !city || !zip) {
                alert('Lütfen tüm fatura ve üyelik bilgilerini eksiksiz doldurunuz.');
                return false;
            }
            if (password.length < 6) {
                alert('Şifreniz en az 6 karakter olmalıdır.');
                return false;
            }
        }

        return true;
    };

    const nextStep = () => {
        if (currentStep === 1 && items.length === 0) return;

        if (!validateStep(currentStep)) return;

        if (currentStep < 5) {
            setCurrentStep(curr => curr + 1);
        }
    };

    const prevStep = () => {
        if (currentStep > 1) {
            setCurrentStep(curr => curr - 1);
        }
    };

    const handleCompleteOrder = async () => {
        if (!validateStep(5)) return;

        setIsProcessing(true);
        try {
            // 1. Register User
            // Note: If user is already logged in, we should skip this or handle differently.
            // For now, assuming new user flow as per requirement "forms mandatory"
            let token = localStorage.getItem('auth_token');
            let userId = null;

            if (!token) {
                try {
                    const registerRes = await api.auth.register(
                        billingInfo.fullName,
                        billingInfo.email,
                        billingInfo.password
                    );
                    token = registerRes.data.data.token;
                    userId = registerRes.data.data.userId;
                    localStorage.setItem('auth_token', token!);

                } catch (regError: any) {
                    const errorMessage = regError.response?.data?.message || regError.message;

                    // If user already exists, try to login
                    if (errorMessage.includes('User with this email already exists') || errorMessage.includes('already exists')) {
                        try {
                            console.log('User exists, attempting login...');
                            const loginRes = await api.auth.login(billingInfo.email, billingInfo.password);
                            token = loginRes.data.data.token;
                            userId = loginRes.data.data.userId;
                            localStorage.setItem('auth_token', token!);
                            // Optionally refresh user state here
                        } catch (loginError) {
                            throw new Error('Bu e-posta adresi zaten kayıtlı ancak girdiğiniz şifre hatalı. Lütfen doğru şifreyle tekrar deneyin veya farklı bir e-posta adresi kullanın.');
                        }
                    } else {
                        throw new Error('Kayıt başarısız: ' + errorMessage);
                    }
                }
            }

            // 2. Get Organization
            let organizationId = null;
            const orgRes = await api.organizations.getAll();
            if (orgRes.data.data && orgRes.data.data.length > 0) {
                organizationId = orgRes.data.data[0].id;
            } else {
                throw new Error('Organizasyon bulunamadı.');
            }

            // 3. Create Sites
            // Note: organizationId is automatically detected from authenticated user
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

                // 4. Create Payment Record (So it shows up in dashboard)
                const plan = hostingPlans.find(p => p.id === item.hostingPlan);
                await api.payments.paytr.create({
                    organizationId,
                    siteId,
                    amount: plan?.price || 0,
                    currency: plan?.currency || 'TL',
                    description: `${item.template.name} - ${plan?.name || 'Hosting'} Planı`,
                    userEmail: billingInfo.email,
                    userName: billingInfo.fullName,
                    userAddress: `${billingInfo.address}, ${billingInfo.city}`
                });
            }

            // 5. Cleanup
            clearCart();
            alert('Siparişiniz ve üyeliğiniz başarıyla oluşturuldu! Yönetim paneline yönlendiriliyorsunuz.');

            // Redirect to admin panel (production domain)
            const adminUrl = window.location.hostname === 'localhost'
                ? 'http://admin.demosaas.local'
                : 'https://admin.digitalcrossmarketing.com';

            router.push(adminUrl);

        } catch (error: any) {
            console.error('Order failed', error);
            alert('İşlem başarısız: ' + (error.message || 'Bir hata oluştu'));
        } finally {
            setIsProcessing(false);
        }
    };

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
            {/* Steps Indicator - SAME AS BEFORE */}
            <div className="mb-12">
                <div className="flex items-center justify-between relative">
                    <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full h-1 bg-gray-200 -z-10"></div>
                    {[1, 2, 3, 4, 5].map((step) => (
                        <div key={step} className={`flex flex-col items-center bg-white px-2`}>
                            <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 transition-colors
                  ${step === currentStep ? 'bg-indigo-600 border-indigo-600 text-white' :
                                        step < currentStep ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-300 text-gray-500'}
                `}
                            >
                                {step < currentStep ? <Check className="h-6 w-6" /> : step}
                            </div>
                            <span className={`text-xs mt-2 font-medium ${step === currentStep ? 'text-indigo-600' : 'text-gray-500'}`}>
                                {step === 1 && 'Sepet'}
                                {step === 2 && 'Domain'}
                                {step === 3 && 'Hosting'}
                                {step === 4 && 'Hizmetler'}
                                {step === 5 && 'Ödeme'}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Step 1: Cart Summary */}
                    {currentStep === 1 && (
                        <div className="space-y-4">
                            <h2 className="text-2xl font-bold">Seçilen Ürünler</h2>
                            {items.map((item) => (
                                <Card key={item.id} className="flex flex-col sm:flex-row items-center p-4 gap-4">
                                    <div className="w-full sm:w-24 h-24 bg-gray-100 rounded-md flex items-center justify-center text-4xl">
                                        🎨
                                    </div>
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

                    {/* Step 2: Domain Configuration */}
                    {currentStep === 2 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold">Domain Ayarları</h2>
                            <p className="text-gray-600">Her web sitesi için bir domain (subdomain) belirleyin.</p>

                            {items.map((item, index) => (
                                <Card key={item.id}>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Site {index + 1}: {item.template.name}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid w-full items-center gap-1.5">
                                            <Label htmlFor={`domain-${item.id}`}>Site Adı / Subdomain <span className="text-red-500">*</span></Label>
                                            <div className="flex items-center space-x-2">
                                                <Input
                                                    id={`domain-${item.id}`}
                                                    placeholder="ornek-proje"
                                                    value={item.domain || ''}
                                                    onChange={(e) => updateItem(item.id, { domain: e.target.value })}
                                                />
                                                <span className="text-gray-500 font-medium">.demosaas.local</span>
                                            </div>
                                            <p className="text-xs text-gray-400">Ücretsiz subdomain. Özel domain eklemek için Pro pakete geçin.</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Step 3: Hosting Selection */}
                    {currentStep === 3 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold">Hosting Planı Seçimi</h2>
                            <p className="text-gray-600">Projeleriniz için uygun hosting planını seçin.</p>

                            {isLoadingPlans ? (
                                <div className="p-8 text-center text-gray-500">Planlar yükleniyor...</div>
                            ) : (
                                items.map((item, index) => (
                                    <Card key={item.id}>
                                        <CardHeader>
                                            <CardTitle className="text-lg">Site {index + 1}: {item.template.name}</CardTitle>
                                        </CardHeader>
                                        <CardContent>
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
                                                            className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary h-full cursor-pointer"
                                                        >
                                                            <span className="mb-2 font-bold text-center">{plan.name}</span>
                                                            <span className="text-xl font-bold mb-2">{plan.price} {plan.currency}<span className="text-sm font-normal">/ay</span></span>
                                                            <ul className="text-xs space-y-1 text-center text-gray-500">
                                                                {plan.features?.diskSpace && <li>{plan.features.diskSpace} Disk</li>}
                                                                {plan.features?.bandwidth && <li>{plan.features.bandwidth} Trafik</li>}
                                                                {plan.features?.ssl && <li>SSL Sertifikası</li>}
                                                            </ul>
                                                        </Label>
                                                    </div>
                                                ))}
                                            </RadioGroup>
                                        </CardContent>
                                    </Card>
                                ))
                            )}
                        </div>
                    )}

                    {/* Step 4: Extra Services */}
                    {currentStep === 4 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold">Ek Hizmetler</h2>
                            <p className="text-gray-600">Sitenizi güçlendirmek için ek hizmetler seçin.</p>

                            {items.map((item, index) => (
                                <Card key={item.id}>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Site {index + 1}: {item.template.name}</CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="space-y-4">
                                            {EXTRA_SERVICES.map((service) => (
                                                <div key={service.id} className="flex items-start space-x-3 space-y-0 rounded-md border p-4">
                                                    <Checkbox
                                                        id={`${item.id}-${service.id}`}
                                                        checked={item.extraServices?.includes(service.id) || false}
                                                        onCheckedChange={(checked) => {
                                                            const currentExtras = item.extraServices || [];
                                                            if (checked) {
                                                                updateItem(item.id, { extraServices: [...currentExtras, service.id] });
                                                            } else {
                                                                updateItem(item.id, { extraServices: currentExtras.filter(id => id !== service.id) });
                                                            }
                                                        }}
                                                    />
                                                    <div className="space-y-1 leading-none">
                                                        <Label
                                                            htmlFor={`${item.id}-${service.id}`}
                                                            className="text-sm font-medium leading-none cursor-pointer"
                                                        >
                                                            {service.name}
                                                        </Label>
                                                        <p className="text-sm text-muted-foreground">
                                                            {service.price} TL / ay
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}

                    {/* Step 5: Billing & Payment */}
                    {currentStep === 5 && (
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold">Fatura ve Üyelik</h2>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Hesap ve Fatura Bilgileri</CardTitle>
                                    <CardDescription>Siparişiniz için bir hesap oluşturulacaktır. Tüm alanlar zorunludur.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Ad Soyad <span className="text-red-500">*</span></Label>
                                            <Input
                                                value={billingInfo.fullName}
                                                onChange={e => setBillingInfo({ ...billingInfo, fullName: e.target.value })}
                                                placeholder="Ad Soyad"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>E-posta <span className="text-red-500">*</span></Label>
                                            <Input
                                                value={billingInfo.email}
                                                onChange={e => setBillingInfo({ ...billingInfo, email: e.target.value })}
                                                placeholder="ornek@email.com"
                                                type="email"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Şifre (Hesap Güvenliği İçin) <span className="text-red-500">*</span></Label>
                                        <Input
                                            value={billingInfo.password}
                                            onChange={e => setBillingInfo({ ...billingInfo, password: e.target.value })}
                                            placeholder="••••••••"
                                            type="password"
                                            required
                                            minLength={6}
                                        />
                                        <p className="text-xs text-gray-500">En az 6 karakter.</p>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Adres <span className="text-red-500">*</span></Label>
                                        <Input
                                            value={billingInfo.address}
                                            onChange={e => setBillingInfo({ ...billingInfo, address: e.target.value })}
                                            placeholder="Sokak, Mahalle, No"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label>Şehir <span className="text-red-500">*</span></Label>
                                            <Input
                                                value={billingInfo.city}
                                                onChange={e => setBillingInfo({ ...billingInfo, city: e.target.value })}
                                                placeholder="İstanbul"
                                                required
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Posta Kodu <span className="text-red-500">*</span></Label>
                                            <Input
                                                value={billingInfo.zip}
                                                onChange={e => setBillingInfo({ ...billingInfo, zip: e.target.value })}
                                                placeholder="34000"
                                                required
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Ödeme Yöntemi</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                                        <div className="flex items-center space-x-2 rounded-md border p-4">
                                            <RadioGroupItem value="credit_card" id="cc" />
                                            <Label htmlFor="cc" className="flex items-center gap-2 cursor-pointer flex-grow">
                                                <CreditCard className="h-5 w-5 text-indigo-600" />
                                                <span>Kredi Kartı / Banka Kartı</span>
                                            </Label>
                                        </div>
                                    </RadioGroup>
                                </CardContent>
                            </Card>

                            {paymentMethod === 'credit_card' && (
                                <Card className="bg-blue-50 border-blue-200">
                                    <CardContent className="p-4 flex items-center gap-4">
                                        <div className="bg-blue-100 p-2 rounded-full">
                                            <Shield className="h-6 w-6 text-blue-600" />
                                        </div>
                                        <div>
                                            <p className="font-medium text-blue-900">Güvenli Ödeme</p>
                                            <p className="text-sm text-blue-700">Ödemeniz PayTR güvencesiyle işlenecektir.</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    )}
                </div>

                {/* Sidebar Summary */}
                <div className="lg:col-span-1">
                    <Card className="sticky top-24">
                        <CardHeader className="bg-gray-50 border-b">
                            <CardTitle>Sipariş Özeti</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            {items.map((item, i) => {
                                let itemTotal = 0;
                                const plan = hostingPlans.find(p => p.id === item.hostingPlan); // Look up in API plans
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
                                        <div className="text-gray-500 text-xs mb-2">Site {i + 1}</div>

                                        {/* Plan Line */}
                                        {plan ? (
                                            <div className="flex justify-between text-gray-600">
                                                <span>Hosting ({plan.name})</span>
                                                <span>{plan.price} {plan.currency}</span>
                                            </div>
                                        ) : (
                                            <div className="flex justify-between text-gray-400">
                                                <span>Hosting (Seçilmedi)</span>
                                                <span>--</span>
                                            </div>
                                        )}

                                        {/* Extras Line */}
                                        {item.extraServices && item.extraServices.length > 0 && (
                                            <div className="mt-1 space-y-1">
                                                {item.extraServices.map(eid => {
                                                    const e = EXTRA_SERVICES.find(ex => ex.id === eid);
                                                    return e ? (
                                                        <div key={eid} className="flex justify-between text-gray-500 text-xs">
                                                            <span>+ {e.name}</span>
                                                            <span>{e.price} TL</span>
                                                        </div>
                                                    ) : null;
                                                })}
                                            </div>
                                        )}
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
                            {currentStep < 5 ? (
                                <Button className="w-full h-12 text-lg gap-2" onClick={nextStep}>
                                    Devam Et <ArrowRight className="h-4 w-4" />
                                </Button>
                            ) : (
                                <Button className="w-full h-12 text-lg gap-2 bg-green-600 hover:bg-green-700" onClick={handleCompleteOrder} disabled={isProcessing}>
                                    {isProcessing ? 'İşleniyor...' : (
                                        <>
                                            <Check className="h-5 w-5" />
                                            Siparişi Tamamla
                                        </>
                                    )}
                                </Button>
                            )}

                            {currentStep > 1 && (
                                <Button variant="outline" className="w-full" onClick={prevStep}>
                                    <ArrowLeft className="h-4 w-4 mr-2" />
                                    Geri Dön
                                </Button>
                            )}
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    );
}

