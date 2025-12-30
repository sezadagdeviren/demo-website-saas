import Link from 'next/link';
import { Activity } from 'lucide-react';

interface EcosystemActivity {
    id: string;
    action: string;
    resource: string;
    resourceId?: string;
    user: string;
    timestamp: string;
    metadata?: any;
}

interface ActivityLogProps {
    activities: EcosystemActivity[];
}

export function ActivityLog({ activities }: ActivityLogProps) {
    const renderActivityAction = (item: EcosystemActivity) => {
        const action = item.action.replace(/_/g, ' ').toLowerCase();
        const siteName = item.metadata?.name || item.metadata?.siteName;

        return (
            <span>
                {action.charAt(0).toUpperCase() + action.slice(1)}
                {siteName && <span className="font-semibold text-purple-600"> {siteName}</span>}
                {item.resource && !siteName && <span className="text-gray-500"> on {item.resource}</span>}
            </span>
        );
    };

    return (
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-8 py-6 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                        <Activity className="h-5 w-5 text-purple-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Ecosystem Events</h2>
                </div>
                <Link href="/dashboard/audit-logs" className="text-sm font-bold text-purple-600 hover:text-purple-700 transition-colors uppercase tracking-widest">
                    Full Spectrum →
                </Link>
            </div>

            <div className="p-4">
                <div className="space-y-1">
                    {activities.length > 0 ? (
                        activities.slice(0, 8).map((item) => (
                            <div key={item.id} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-gray-50 transition-all group">
                                <div className="relative">
                                    <div className={`w-12 h-12 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white font-bold text-xs bg-gradient-to-br from-purple-500 to-indigo-600`}>
                                        {item.user.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center">
                                        <Activity className="h-3 w-3 text-white" />
                                    </div>
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-sm font-bold text-gray-900 truncate">{item.user}</p>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    <p className="text-sm text-gray-500 truncate group-hover:text-gray-900 transition-colors">
                                        {renderActivityAction(item)}
                                    </p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-20">
                            <Activity className="h-12 w-12 text-gray-200 mx-auto mb-4" />
                            <p className="text-gray-400 font-medium">No system events captured yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
