import Link from 'next/link';
import { Users, Building, Activity, Server, Globe, Calendar } from 'lucide-react';

interface ControlHubProps {
    health: any;
}

export function ControlHub({ health }: ControlHubProps) {
    const healthSystems = [
        { name: 'API Services', status: health?.api, icon: Activity },
        { name: 'Data Nodes', status: health?.database, icon: Calendar },
        { name: 'Object Storage', status: health?.storage, icon: Globe },
    ];

    const protocols = [
        {
            name: 'Users',
            path: '/dashboard/users',
            desc: 'Entity management',
            icon: Users
        },
        {
            name: 'Architect',
            path: '/dashboard/templates',
            desc: 'Template factory',
            icon: Building
        },
        {
            name: 'System',
            path: '/dashboard/settings',
            desc: 'Kernel config',
            icon: Activity
        }
    ];

    return (
        <div className="space-y-8">
            <div className="bg-gradient-to-br from-purple-800 to-blue-900 rounded-[2.5rem] p-8 text-white shadow-2xl overflow-hidden relative group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>

                <h2 className="text-2xl font-black mb-6 relative">Protocol Hub</h2>
                <div className="space-y-4 relative">
                    {protocols.map((protocol) => (
                        <Link key={protocol.name} href={protocol.path} className="flex items-center justify-between p-4 bg-white/10 hover:bg-white/20 rounded-2xl transition-all border border-white/10 backdrop-blur-xl group/btn">
                            <div className="flex items-center gap-4">
                                <div className="p-2 bg-white/10 rounded-xl">
                                    <protocol.icon className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="font-bold">{protocol.name}</p>
                                    <p className="text-xs text-white/60">{protocol.desc}</p>
                                </div>
                            </div>
                            <Activity className="h-4 w-4 opacity-0 group-hover/btn:opacity-100 transition-all translate-x-2 group-hover/btn:translate-x-0" />
                        </Link>
                    ))}
                </div>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-50 rounded-lg">
                        <Server className="h-5 w-5 text-emerald-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Health Core</h2>
                </div>

                <div className="space-y-6">
                    {healthSystems.map((sys) => (
                        <div key={sys.name} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <sys.icon className="h-4 w-4 text-gray-400" />
                                <span className="text-sm font-bold text-gray-600">{sys.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`text-[10px] font-black uppercase tracking-widest ${sys.status === 'operational' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                    {sys.status || 'OFFLINE'}
                                </span>
                                <div className={`w-2 h-2 rounded-full ${sys.status === 'operational' ? 'bg-emerald-500' : 'bg-rose-500'} ${sys.status === 'operational' ? 'animate-pulse' : ''}`}></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
