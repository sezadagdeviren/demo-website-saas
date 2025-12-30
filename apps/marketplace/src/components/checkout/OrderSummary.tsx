'use client';

import { Globe, Trash2, Check } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { CartItem } from '@/components/providers/CartProvider';

interface OrderSummaryProps {
    items: CartItem[];
    removeFromCart: (itemId: string) => void;
    calculateTotal: () => number;
}

export function OrderSummary({ items, removeFromCart, calculateTotal }: OrderSummaryProps) {
    const total = calculateTotal();
    const vat = Math.round(total * 0.2);
    const totalWithVat = total + vat;

    return (
        <aside className="w-full lg:w-[400px]">
            <div className="sticky top-12 p-10 bg-zinc-50 rounded-[3rem] border border-zinc-100">
                <h3 className="font-serif text-2xl mb-8">Sipariş Özeti</h3>

                <div className="space-y-8 mb-12">
                    {items.map((item) => (
                        <div key={item.id} className="relative group flex justify-between items-start gap-4">
                            <div className="flex-grow">
                                <div className="flex items-center gap-3 mb-1">
                                    <p className="font-bold text-zinc-900 text-sm">{item.template.name}</p>
                                    <button
                                        onClick={() => removeFromCart(item.id)}
                                        className="p-1.5 text-zinc-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                                        title="Sepetten Çıkar"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                                <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">Ömür Boyu Lisans</p>
                                {item.domain && (
                                    <div className="mt-2 flex items-center gap-2 text-[10px] text-zinc-400 italic">
                                        <Globe className="h-3 w-3" /> {item.domain}
                                    </div>
                                )}
                            </div>
                            <span className="font-serif text-lg whitespace-nowrap">
                                {item.template.price || 0} <span className="text-xs">{(item.template.currency || 'TRY').toUpperCase()}</span>
                            </span>
                        </div>
                    ))}
                </div>

                <Separator className="bg-zinc-200 mb-8 opacity-40" />

                <div className="space-y-4 mb-10">
                    <div className="flex justify-between text-xs font-medium">
                        <span className="text-zinc-500">Ara Toplam</span>
                        <span className="text-zinc-900">{total} {(items[0]?.template?.currency || 'TRY').toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between text-xs font-medium">
                        <span className="text-zinc-500">KDV (%20)</span>
                        <span className="text-zinc-900">{vat} {(items[0]?.template?.currency || 'TRY').toUpperCase()}</span>
                    </div>
                </div>

                <div className="flex justify-between items-end mb-10">
                    <span className="font-serif text-xl">Toplam</span>
                    <span className="font-serif text-5xl leading-none text-zinc-900">
                        {totalWithVat} <span className="text-sm">{(items[0]?.template?.currency || 'TRY').toUpperCase()}</span>
                    </span>
                </div>

                <div className="p-6 bg-white rounded-3xl border border-zinc-100 flex items-center gap-4">
                    <div className="p-3 bg-zinc-50 rounded-xl">
                        <Check className="h-4 w-4 text-emerald-500" />
                    </div>
                    <div className="text-[10px] leading-relaxed text-zinc-400">
                        <p className="font-bold text-zinc-900 uppercase tracking-widest mb-1">Hemen Teslimat</p>
                        Ödeme sonrası domain ayarlarınız otomatik başlar.
                    </div>
                </div>
            </div>
        </aside>
    );
}
