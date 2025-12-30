import { Mail, Calendar, Edit, Trash2, Ban, PlayCircle, XCircle, MapPin, Phone, ShieldCheck, Fingerprint } from 'lucide-react';

interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    status: string;
    createdAt: string;
    companyName?: string;
    tcNo?: string;
    phone?: string;
    address?: string;
    city?: string;
    district?: string;
    zip?: string;
    isEmailVerified?: boolean;
}

interface UserTableProps {
    users: User[];
    onEdit: (user: User) => void;
    onDelete: (id: string, name: string) => void;
    onBan: (id: string, name: string) => void;
    onSuspend: (id: string, name: string) => void;
    onActivate: (id: string, name: string) => void;
}

export function UserTable({ users, onEdit, onDelete, onBan, onSuspend, onActivate }: UserTableProps) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-gray-50/50 border-b border-gray-100">
                    <tr className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">
                        <th className="px-6 py-4 text-left">Identity Profile</th>
                        <th className="px-6 py-4 text-left">Contact & Node</th>
                        <th className="px-6 py-4 text-left">Verification (KYC)</th>
                        <th className="px-6 py-4 text-left">Security State</th>
                        <th className="px-6 py-4 text-left">Chronology</th>
                        <th className="px-6 py-4 text-right">Management</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                    {users.map((user) => (
                        <tr key={user.id} className="hover:bg-purple-50/30 transition-all group">
                            <td className="px-6 py-5">
                                <div className="flex items-center">
                                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shrink-0 shadow-lg border-2 border-white group-hover:scale-110 transition-transform">
                                        <span className="text-white font-black text-sm uppercase">{(user.name || 'U').charAt(0)}</span>
                                    </div>
                                    <div className="ml-4">
                                        <div className="text-sm font-black text-gray-900 group-hover:text-purple-600 transition-colors">{user.name}</div>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            <Mail className="h-3 w-3 text-gray-400" />
                                            <span className="text-xs text-gray-500 font-medium">{user.email}</span>
                                        </div>
                                        <div className="mt-1.5 flex items-center gap-2">
                                            <span className={`text-[8px] px-2 py-0.5 rounded-full font-black uppercase tracking-widest ${user.role === 'SUPER_ADMIN' ? 'bg-red-50 text-red-600 border border-red-100' :
                                                user.role === 'ADMIN' ? 'bg-blue-50 text-blue-600 border border-blue-100' :
                                                    'bg-gray-50 text-gray-500 border border-gray-200'
                                                }`}>
                                                {user.role}
                                            </span>
                                            <span className="text-[8px] font-mono text-gray-300 select-all">UID: {user.id}</span>
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-5">
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
                                        <Phone className="h-3.5 w-3.5 text-purple-400" />
                                        {user.phone || 'No direct dial'}
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase">
                                        <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                                        {user.city ? `${user.city}, ${user.district || 'Region'}` : 'Location unknown'}
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-5">
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-2">
                                        <Fingerprint className="h-3.5 w-3.5 text-gray-400" />
                                        <span className="text-xs font-mono text-gray-600">{user.tcNo || 'Unvalidated'}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {user.isEmailVerified ? (
                                            <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter">
                                                <ShieldCheck className="h-3 w-3" />
                                                Verified Pulse
                                            </div>
                                        ) : (
                                            <div className="bg-amber-50 text-amber-600 px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-tighter">
                                                Pending Check
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-5">
                                <span className={`px-3 py-1.5 text-[9px] rounded-xl font-black uppercase tracking-widest shadow-sm border ${user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                    user.status === 'SUSPENDED' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                                        user.status === 'BANNED' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                            'bg-gray-50 text-gray-700 border-gray-100'
                                    }`}>
                                    {user.status || 'ACTIVE'}
                                </span>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                                        <Calendar className="h-3.5 w-3.5 text-gray-400" />
                                        {new Date(user.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                                    </div>
                                    <span className="text-[9px] font-black text-gray-400 uppercase mt-0.5 ml-5">Registered</span>
                                </div>
                            </td>
                            <td className="px-6 py-5 text-right">
                                <div className="flex items-center justify-end gap-1">
                                    <button
                                        onClick={() => onEdit(user)}
                                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all active:scale-95"
                                        title="Modify Pulse"
                                    >
                                        <Edit className="h-4 w-4" />
                                    </button>
                                    {user.status !== 'ACTIVE' && (
                                        <button
                                            onClick={() => onActivate(user.id, user.name)}
                                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-xl transition-all active:scale-95"
                                            title="Restore Access"
                                        >
                                            <PlayCircle className="h-4 w-4" />
                                        </button>
                                    )}
                                    {user.status === 'ACTIVE' && (
                                        <>
                                            <button
                                                onClick={() => onSuspend(user.id, user.name)}
                                                className="p-2 text-amber-600 hover:bg-amber-50 rounded-xl transition-all active:scale-95"
                                                title="Suspend Link"
                                            >
                                                <XCircle className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => onBan(user.id, user.name)}
                                                className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl transition-all active:scale-95"
                                                title="Terminate Presence"
                                            >
                                                <Ban className="h-4 w-4" />
                                            </button>
                                        </>
                                    )}
                                    <button
                                        onClick={() => onDelete(user.id, user.name)}
                                        className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all active:scale-95"
                                        title="Purge Record"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
