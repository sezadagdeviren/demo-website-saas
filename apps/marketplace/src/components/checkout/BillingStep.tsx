'use client';

import { User, Building2, CreditCard } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface BillingInfo {
    userType: string;
    fullName: string;
    email: string;
    phone: string;
    companyName: string;
    taxOffice: string;
    taxNumber: string;
    address: string;
    city: string;
    district: string;
    zip: string;
    country: string;
}

interface BillingStepProps {
    billingInfo: BillingInfo;
    setBillingInfo: (info: BillingInfo) => void;
}

export function BillingStep({ billingInfo, setBillingInfo }: BillingStepProps) {
    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
            {/* User Type Toggle */}
            <div className="flex bg-zinc-50 p-1.5 rounded-2xl w-fit border border-zinc-100 mb-8">
                <button
                    onClick={() => setBillingInfo({ ...billingInfo, userType: 'INDIVIDUAL' })}
                    className={cn(
                        "flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold transition-all",
                        billingInfo.userType === 'INDIVIDUAL' ? "bg-white text-zinc-900 shadow-sm border border-zinc-100" : "text-zinc-400 hover:text-zinc-600"
                    )}
                >
                    <User className="h-4 w-4" /> Bireysel
                </button>
                <button
                    onClick={() => setBillingInfo({ ...billingInfo, userType: 'CORPORATE' })}
                    className={cn(
                        "flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold transition-all",
                        billingInfo.userType === 'CORPORATE' ? "bg-white text-zinc-900 shadow-sm border border-zinc-100" : "text-zinc-400 hover:text-zinc-600"
                    )}
                >
                    <Building2 className="h-4 w-4" /> Kurumsal
                </button>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Tam Ad / Ünvan</Label>
                    <Input
                        className="h-14 rounded-2xl bg-zinc-50 border-transparent px-6 focus:bg-white focus:border-zinc-200 transition-all"
                        value={billingInfo.fullName}
                        onChange={e => setBillingInfo({ ...billingInfo, fullName: e.target.value })}
                    />
                </div>
                <div className="space-y-4">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">E-Posta</Label>
                    <Input
                        className="h-14 rounded-2xl bg-zinc-50 border-transparent px-6 focus:bg-white focus:border-zinc-200 transition-all opacity-70"
                        value={billingInfo.email}
                        readOnly
                    />
                </div>
            </div>

            {billingInfo.userType === 'CORPORATE' && (
                <div className="grid md:grid-cols-2 gap-8 animate-in fade-in slide-in-from-top-4">
                    <div className="space-y-4">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Vergi Dairesi</Label>
                        <Input
                            className="h-14 rounded-2xl bg-zinc-50 border-transparent px-6 focus:bg-white focus:border-zinc-200 transition-all"
                            value={billingInfo.taxOffice}
                            onChange={e => setBillingInfo({ ...billingInfo, taxOffice: e.target.value })}
                        />
                    </div>
                    <div className="space-y-4">
                        <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Vergi Numarası</Label>
                        <Input
                            className="h-14 rounded-2xl bg-zinc-50 border-transparent px-6 focus:bg-white focus:border-zinc-200 transition-all"
                            value={billingInfo.taxNumber}
                            onChange={e => setBillingInfo({ ...billingInfo, taxNumber: e.target.value })}
                        />
                    </div>
                </div>
            )}

            <div className="grid md:grid-cols-3 gap-8">
                <div className="space-y-4">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Şehir</Label>
                    <Input
                        className="h-14 rounded-2xl bg-zinc-50 border-transparent px-6 focus:bg-white focus:border-zinc-200 transition-all"
                        value={billingInfo.city}
                        onChange={e => setBillingInfo({ ...billingInfo, city: e.target.value })}
                    />
                </div>
                <div className="space-y-4">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">İlçe</Label>
                    <Input
                        className="h-14 rounded-2xl bg-zinc-50 border-transparent px-6 focus:bg-white focus:border-zinc-200 transition-all"
                        value={billingInfo.district}
                        onChange={e => setBillingInfo({ ...billingInfo, district: e.target.value })}
                    />
                </div>
                <div className="space-y-4">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Posta Kodu</Label>
                    <Input
                        className="h-14 rounded-2xl bg-zinc-50 border-transparent px-6 focus:bg-white focus:border-zinc-200 transition-all"
                        value={billingInfo.zip}
                        onChange={e => setBillingInfo({ ...billingInfo, zip: e.target.value })}
                    />
                </div>
            </div>

            <div className="space-y-4">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Adres Detayı</Label>
                <Input
                    className="h-14 rounded-2xl bg-zinc-50 border-transparent px-6 focus:bg-white focus:border-zinc-200 transition-all"
                    value={billingInfo.address}
                    onChange={e => setBillingInfo({ ...billingInfo, address: e.target.value })}
                />
            </div>

            <Separator className="my-12 opacity-40" />

            <div>
                <h3 className="font-serif text-2xl mb-8">Ödeme Yöntemi</h3>
                <div className="p-8 lg:p-12 border-2 border-zinc-900 rounded-[2.5rem] bg-zinc-50 flex items-center justify-between group cursor-pointer hover:bg-zinc-100 transition-all">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-10 bg-white rounded-lg border border-zinc-100 flex items-center justify-center p-2 shadow-sm">
                            <CreditCard className="h-6 w-6 text-zinc-900" />
                        </div>
                        <div>
                            <p className="font-bold text-lg mb-1">PayTR Kart ile Ödeme</p>
                            <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">256-Bit SSL Korumalı Güvenli Ödeme</p>
                        </div>
                    </div>
                    <div className="w-6 h-6 rounded-full border-2 border-zinc-900 flex items-center justify-center">
                        <div className="w-3 h-3 rounded-full bg-zinc-900"></div>
                    </div>
                </div>
            </div>
        </div>
    );
}
