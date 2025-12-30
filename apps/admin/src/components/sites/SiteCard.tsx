import { Globe, Package, Shield, Building, ExternalLink, Edit, Settings, PlayCircle, XCircle, Trash2 } from 'lucide-react';

interface Site {
    id: string;
    name: string;
    slug: string;
    environment: 'DEMO' | 'PRODUCTION';
    status?: 'ACTIVE' | 'SUSPENDED' | 'DELETED';
    createdAt: string;
    user: {
        name: string;
        email: string;
        companyName?: string;
    };
    template: {
        name: string;
        type: string;
    };
    domains?: Array<{
        domain: string;
        isPrimary: boolean;
        status: string;
    }>;
}

interface SiteCardProps {
    site: Site;
    onActivate: (id: string, name: string) => void;
    onSuspend: (id: string, name: string) => void;
    onDelete: (id: string, name: string) => void;
    onCustomize: (id: string) => void;
    onAdvanced: (id: string) => void;
}

export function SiteCard({ site, onActivate, onSuspend, onDelete, onCustomize, onAdvanced }: SiteCardProps) {
    const siteDomain = site.domains?.[0]?.domain || `${site.slug}.${process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'digitalcrossmarketing.com'}`;

    return (
        <div className="group relative bg-white rounded-[2rem] border border-gray-200 p-8 hover:border-blue-400/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 ease-out">
            {/* Status Float */}
            <div className="absolute top-6 right-6 flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full animate-pulse ${site.status === 'ACTIVE' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                <span className={`text-[10px] font-black uppercase tracking-tighter ${site.status === 'ACTIVE' ? 'text-green-600' : 'text-yellow-600'}`}>
                    {site.status || 'ACTIVE'}
                </span>
            </div>

            {/* Card Header */}
            <div className="flex items-center gap-5 mb-8">
                <div className={`relative w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 duration-500 ${site.status === 'ACTIVE' ? 'bg-gradient-to-br from-blue-600 to-indigo-700' : 'bg-gray-200'}`}>
                    <Globe className="h-8 w-8 text-white" />
                    <div className="absolute -bottom-1 -right-1 bg-white p-1 rounded-lg border-2 border-transparent shadow-sm">
                        <div className={`w-3 h-3 rounded-md ${site.status === 'ACTIVE' ? 'bg-green-500' : 'bg-gray-400'}`} />
                    </div>
                </div>
                <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-black text-gray-900 truncate leading-tight group-hover:text-blue-600 transition-colors">
                        {site.name}
                    </h3>
                    <p className="text-sm font-medium text-gray-400 font-mono truncate">
                        {siteDomain}
                    </p>
                </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-8">
                <div className="space-y-1">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <Package className="h-3 w-3" />
                        Template
                    </div>
                    <p className="text-sm font-bold text-gray-700 truncate">{site.template?.name || 'Simple'}</p>
                </div>
                <div className="space-y-1">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <Shield className="h-3 w-3" />
                        Environment
                    </div>
                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-black tracking-tighter ${site.environment === 'PRODUCTION' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>
                        {site.environment}
                    </span>
                </div>
                <div className="col-span-2 space-y-1">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <Building className="h-3 w-3" />
                        Account Owner
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center text-[10px] font-black text-blue-600 border border-blue-100">
                            {(site.user?.name || 'U')[0]}
                        </div>
                        <p className="text-sm font-semibold text-gray-700 truncate">{site.user?.name || 'Unknown'}</p>
                    </div>
                </div>
            </div>

            {/* Action Stack */}
            <div className="space-y-3 pt-6 border-t border-gray-100">
                <div className="flex gap-2">
                    <a
                        href={`http://${siteDomain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 px-4 py-3 bg-gray-900 text-white rounded-2xl hover:bg-black transition-all flex items-center justify-center gap-2 text-sm font-bold shadow-lg shadow-gray-200 active:scale-95"
                    >
                        <ExternalLink className="h-4 w-4" />
                        Live Site
                    </a>
                    <button
                        onClick={() => onCustomize(site.id)}
                        className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300 active:scale-95"
                        title="Customize"
                    >
                        <Edit className="h-5 w-5" />
                    </button>
                    <button
                        onClick={() => onAdvanced(site.id)}
                        className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center hover:bg-purple-600 hover:text-white transition-all duration-300 active:scale-95"
                        title="Advanced Settings"
                    >
                        <Settings className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex items-center gap-2">
                    {site.status !== 'ACTIVE' ? (
                        <button
                            onClick={() => onActivate(site.id, site.name)}
                            className="flex-1 px-4 py-2 bg-green-500/10 text-green-600 rounded-xl hover:bg-green-500 hover:text-white transition-all text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2"
                        >
                            <PlayCircle className="h-4 w-4" />
                            Activate Site
                        </button>
                    ) : (
                        <button
                            onClick={() => onSuspend(site.id, site.name)}
                            className="flex-1 px-4 py-2 bg-yellow-500/10 text-yellow-600 rounded-xl hover:bg-yellow-500 hover:text-white transition-all text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2"
                        >
                            <XCircle className="h-4 w-4" />
                            Suspend Site
                        </button>
                    )}
                    <button
                        onClick={() => onDelete(site.id, site.name)}
                        className="h-10 w-10 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all flex items-center justify-center"
                        title="Destroy Environment"
                    >
                        <Trash2 className="h-5 w-5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
