'use client';

import { Globe, Search, Check } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { CartItem } from '@/components/providers/CartProvider';

interface DomainStepProps {
    items: CartItem[];
    updateItem: (itemId: string, data: Partial<CartItem>) => void;
    checkDomainAvailability: (itemId: string, domain: string) => Promise<void>;
    isCheckingDomain: string | null;
    domainMessages: Record<string, { type: 'success' | 'error', text: string }>;
}

export function DomainStep({
    items,
    updateItem,
    checkDomainAvailability,
    isCheckingDomain,
    domainMessages
}: DomainStepProps) {
    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
            {items.map((item, idx) => (
                <div key={item.id} className="p-8 lg:p-12 bg-zinc-50 rounded-[2.5rem] border border-zinc-100 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none group-hover:scale-110 transition-transform duration-1000">
                        <Globe className="w-32 h-32" />
                    </div>

                    <div className="flex items-center gap-3 mb-10">
                        <div className="w-10 h-10 rounded-xl bg-white border border-zinc-100 flex items-center justify-center shadow-sm">
                            <span className="font-serif text-zinc-400">{idx + 1}</span>
                        </div>
                        <div>
                            <h3 className="font-serif text-2xl text-zinc-900">{item.template.name}</h3>
                            <p className="text-[10px] uppercase tracking-widest font-bold text-zinc-400">{item.template.type}</p>
                        </div>
                    </div>

                    <div className="flex bg-zinc-50 p-1.5 rounded-2xl w-fit border border-zinc-100 mb-8">
                        <button
                            onClick={() => updateItem(item.id, { domainScenario: 'DOMAIN_AND_HOSTING' })}
                            className={cn(
                                "flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold transition-all",
                                item.domainScenario !== 'HOSTING_ONLY' ? "bg-white text-zinc-900 shadow-sm border border-zinc-100" : "text-zinc-400 hover:text-zinc-600"
                            )}
                        >
                            Yeni Kayıt
                        </button>
                        <button
                            onClick={() => updateItem(item.id, { domainScenario: 'HOSTING_ONLY' })}
                            className={cn(
                                "flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-bold transition-all",
                                item.domainScenario === 'HOSTING_ONLY' ? "bg-white text-zinc-900 shadow-sm border border-zinc-100" : "text-zinc-400 hover:text-zinc-600"
                            )}
                        >
                            Mevcut Domain
                        </button>
                    </div>

                    <div className="relative group/input">
                        <Input
                            className="h-16 lg:h-20 rounded-2xl bg-white border-zinc-200 px-8 text-lg focus:ring-4 focus:ring-zinc-100 transition-all font-sans"
                            placeholder={item.domainScenario === 'HOSTING_ONLY' ? 'example.com' : 'sorgula.com'}
                            value={item.domain || ''}
                            onChange={(e) => updateItem(item.id, { domain: e.target.value })}
                        />
                        {item.domainScenario !== 'HOSTING_ONLY' && (
                            <Button
                                className="absolute right-3 top-3 lg:right-4 lg:top-4 h-10 lg:h-12 px-6 rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 flex items-center gap-2"
                                onClick={() => checkDomainAvailability(item.id, item.domain || '')}
                                disabled={isCheckingDomain === item.id}
                            >
                                {isCheckingDomain === item.id ? (
                                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                ) : (
                                    <Search className="h-4 w-4" />
                                )}
                                Sorgula
                            </Button>
                        )}
                    </div>

                    {domainMessages[item.id] && (
                        <p className={cn(
                            "mt-4 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-top-2",
                            domainMessages[item.id].type === 'success' ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                        )}>
                            {domainMessages[item.id].type === 'success' ? <Check className="h-3 w-3" /> : '×'}
                            {domainMessages[item.id].text}
                        </p>
                    )}
                </div>
            ))}
        </div>
    );
}
