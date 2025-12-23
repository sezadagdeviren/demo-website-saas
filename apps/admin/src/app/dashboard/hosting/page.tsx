'use client';

import { useState, useEffect } from 'react';
import { adminApi } from '@/lib/api-client';
import {
    Server,
    Plus,
    Edit,
    Trash2,
    Check,
    X,
    Save,
    Cpu,
    HardDrive,
    Database,
    Zap
} from 'lucide-react';

export default function HostingPlansPage() {
    const [plans, setPlans] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState<string | null>(null);
    const [isAdding, setIsAdding] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        price: 0,
        description: '',
        features: {
            cpu: '1 vCPU',
            ram: '2 GB',
            disk: '20 GB NVMe',
            bandwidth: '1 TB',
            databases: 'Sınırsız'
        }
    });

    useEffect(() => {
        fetchPlans();
    }, []);

    const fetchPlans = async () => {
        try {
            const res = await adminApi.getHostingPlans();
            setPlans(res.data.data);
        } catch (error) {
            console.error('Hosting planları yüklenemedi', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (id?: string) => {
        try {
            if (id) {
                await adminApi.updateHostingPlan(id, formData);
                alert('Paket güncellendi');
            } else {
                await adminApi.createHostingPlan(formData);
                alert('Yeni paket oluşturuldu');
            }
            setIsEditing(null);
            setIsAdding(false);
            fetchPlans();
        } catch (error) {
            alert('İşlem başarısız');
        }
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`${name} planını silmek (deaktive etmek) istediğinize emin misiniz?`)) return;
        try {
            await adminApi.deleteHostingPlan(id);
            alert('Plan deaktive edildi');
            fetchPlans();
        } catch (error) {
            alert('Silme işlemi başarısız');
        }
    };

    const startEdit = (plan: any) => {
        setIsEditing(plan.id);
        setFormData({
            name: plan.name,
            price: plan.price,
            description: plan.description || '',
            features: plan.features || { cpu: '', ram: '', disk: '', bandwidth: '', databases: '' }
        });
    };

    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Hosting Paketleri</h1>
                    <p className="text-gray-500">Müşterilerinize sunduğunuz hosting paketlerini buradan yönetin</p>
                </div>
                {!isAdding && (
                    <button
                        onClick={() => {
                            setIsAdding(true);
                            setFormData({ name: '', price: 0, description: '', features: { cpu: '1 vCPU', ram: '2 GB', disk: '20 GB NVMe', bandwidth: '1 TB', databases: 'Sınırsız' } });
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        <Plus className="h-5 w-5" />
                        Yeni Paket Ekle
                    </button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {isAdding && (
                    <CardEdit
                        formData={formData}
                        setFormData={setFormData}
                        onSave={() => handleSave()}
                        onCancel={() => setIsAdding(false)}
                    />
                )}

                {plans.map(plan => (
                    isEditing === plan.id ? (
                        <CardEdit
                            key={plan.id}
                            formData={formData}
                            setFormData={setFormData}
                            onSave={() => handleSave(plan.id)}
                            onCancel={() => setIsEditing(null)}
                        />
                    ) : (
                        <div key={plan.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                            <div className="p-6 bg-gray-50 border-b border-gray-100 flex justify-between items-start">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900">{plan.name}</h3>
                                    <p className="text-sm text-gray-500">{plan.description || 'Açıklama yok'}</p>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-black text-indigo-600">{plan.price} TL</div>
                                    <div className="text-xs text-gray-400">/ Aylık</div>
                                </div>
                            </div>
                            <div className="p-6 flex-1 space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <Feature icon={<Cpu className="h-4 w-4" />} label="CPU" value={plan.features?.cpu} />
                                    <Feature icon={<Zap className="h-4 w-4" />} label="RAM" value={plan.features?.ram} />
                                    <Feature icon={<HardDrive className="h-4 w-4" />} label="Disk" value={plan.features?.disk} />
                                    <Feature icon={<Database className="h-4 w-4" />} label="Database" value={plan.features?.databases} />
                                </div>
                            </div>
                            <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-2">
                                <button
                                    onClick={() => startEdit(plan)}
                                    className="flex-1 flex items-center justify-center gap-2 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
                                >
                                    <Edit className="h-4 w-4" /> Düzenle
                                </button>
                                <button
                                    onClick={() => handleDelete(plan.id, plan.name)}
                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 className="h-5 w-5" />
                                </button>
                            </div>
                        </div>
                    )
                ))}
            </div>

            {!loading && plans.length === 0 && !isAdding && (
                <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed">
                    <Server className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium">Henüz paket oluşturulmamış</h3>
                    <p className="text-gray-500">Müşterilerinize satış yapmak için paket oluşturun.</p>
                </div>
            )}
        </div>
    );
}

function Feature({ icon, label, value }: any) {
    return (
        <div className="flex flex-col gap-1 p-3 bg-gray-50 rounded-lg border border-gray-100">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-gray-400">
                {icon} {label}
            </div>
            <div className="text-sm font-bold text-gray-700">{value || '-'}</div>
        </div>
    );
}

function CardEdit({ formData, setFormData, onSave, onCancel }: any) {
    const updateFeature = (key: string, val: string) => {
        setFormData({
            ...formData,
            features: { ...formData.features, [key]: val }
        });
    };

    return (
        <div className="bg-white rounded-xl border-2 border-indigo-600 shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 space-y-4">
                <div className="flex gap-4">
                    <div className="flex-1 space-y-1">
                        <Label>Paket Adı</Label>
                        <Input value={formData.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, name: e.target.value })} />
                    </div>
                    <div className="w-32 space-y-1">
                        <Label>Fiyat (TL)</Label>
                        <Input type="number" value={formData.price} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, price: Number(e.target.value) })} />
                    </div>
                </div>
                <div className="space-y-1">
                    <Label>Açıklama</Label>
                    <Input placeholder="Kısa bir açıklama..." value={formData.description} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, description: e.target.value })} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                        <Label className="text-[10px]">CPU</Label>
                        <Input className="h-8 text-xs font-bold" value={formData.features.cpu} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFeature('cpu', e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-[10px]">RAM</Label>
                        <Input className="h-8 text-xs font-bold" value={formData.features.ram} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFeature('ram', e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-[10px]">Disk</Label>
                        <Input className="h-8 text-xs font-bold" value={formData.features.disk} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFeature('disk', e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-[10px]">Veritabanı</Label>
                        <Input className="h-8 text-xs font-bold" value={formData.features.databases} onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateFeature('databases', e.target.value)} />
                    </div>
                </div>

                <div className="flex gap-2 pt-4">
                    <button
                        onClick={onSave}
                        className="flex-1 flex items-center justify-center gap-2 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        <Save className="h-4 w-4" /> Kaydet
                    </button>
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg hover:bg-gray-50"
                    >
                        İptal
                    </button>
                </div>
            </div>
        </div>
    );
}

function Label({ children, className }: any) {
    return <label className={`block text-xs font-bold text-gray-500 uppercase ${className}`}>{children}</label>;
}

function Input(props: any) {
    return <input {...props} className={`w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${props.className}`} />;
}
