import { Plus, Edit } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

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

interface UserModalsProps {
    showCreateModal: boolean;
    setShowCreateModal: (show: boolean) => void;
    showEditModal: boolean;
    setShowEditModal: (show: boolean) => void;
    editingUser: User | null;
    handleCreateUser: (e: React.FormEvent) => void;
    handleUpdateUser: (e: React.FormEvent) => void;
}

export function UserModals({
    showCreateModal,
    setShowCreateModal,
    showEditModal,
    setShowEditModal,
    editingUser,
    handleCreateUser,
    handleUpdateUser
}: UserModalsProps) {
    return (
        <>
            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2.5rem] p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-purple-100">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-purple-100 rounded-2xl flex items-center justify-center">
                                <Plus className="h-6 w-6 text-purple-600" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Provision Identity</h2>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Register new node in the ecosystem</p>
                            </div>
                        </div>

                        <form onSubmit={handleCreateUser} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="md:col-span-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Full Legal Name</Label>
                                <Input name="name" required className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Email Address</Label>
                                <Input name="email" type="email" required className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Access Token (Password)</Label>
                                <Input name="password" type="password" required className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" placeholder="••••••••" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Security Role</Label>
                                <select name="role" defaultValue="USER" className="w-full h-12 px-4 bg-gray-50 border-transparent rounded-xl text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-purple-200 transition-all">
                                    <option value="USER">Standard Operator</option>
                                    <option value="ADMIN">Administrator</option>
                                    <option value="SUPER_ADMIN">System Oracle (Super)</option>
                                </select>
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Contact Number</Label>
                                <Input name="phone" className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" placeholder="+90 ..." />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">National ID / TC No</Label>
                                <Input name="tcNo" className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Primary Node (City)</Label>
                                <Input name="city" className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-purple-200 transition-all rounded-xl" />
                            </div>
                            <div className="md:col-span-2 flex gap-4 pt-6 mt-4">
                                <button type="submit" className="flex-1 h-14 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-purple-100 transition-all active:scale-95">
                                    Finalize Provisioning
                                </button>
                                <button type="button" onClick={() => setShowCreateModal(false)} className="flex-1 h-14 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all">
                                    Abort
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {showEditModal && editingUser && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-[2.5rem] p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto shadow-2xl border border-indigo-100">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
                                <Edit className="h-6 w-6 text-indigo-600" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 tracking-tight">Modify Identity</h2>
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Adjusting parameters for {editingUser.name}</p>
                            </div>
                        </div>

                        <form onSubmit={handleUpdateUser} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Full Name</Label>
                                <Input name="name" defaultValue={editingUser.name} required className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-indigo-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Email Endpoint</Label>
                                <Input name="email" type="email" defaultValue={editingUser.email} required className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-indigo-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Security Role</Label>
                                <select name="role" defaultValue={editingUser.role} className="w-full h-12 px-4 bg-gray-50 border-transparent rounded-xl text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-indigo-200 transition-all">
                                    <option value="USER">Standard Operator</option>
                                    <option value="ADMIN">Administrator</option>
                                    <option value="SUPER_ADMIN">System Oracle (Super)</option>
                                </select>
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Status Level</Label>
                                <select name="status" defaultValue={editingUser.status} className="w-full h-12 px-4 bg-gray-50 border-transparent rounded-xl text-sm font-bold text-gray-700 outline-none focus:bg-white focus:border-indigo-200 transition-all">
                                    <option value="ACTIVE">Authorized (Active)</option>
                                    <option value="SUSPENDED">Restricted</option>
                                    <option value="BANNED">Terminated</option>
                                </select>
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Contact Number</Label>
                                <Input name="phone" defaultValue={editingUser.phone || ''} className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-indigo-200 transition-all rounded-xl" />
                            </div>
                            <div>
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">National ID / TC No</Label>
                                <Input name="tcNo" defaultValue={editingUser.tcNo || ''} className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-indigo-200 transition-all rounded-xl" />
                            </div>
                            <div className="md:col-span-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2 block ml-1">Geo-Location (City)</Label>
                                <Input name="city" defaultValue={editingUser.city || ''} className="h-12 bg-gray-50 border-transparent focus:bg-white focus:border-indigo-200 transition-all rounded-xl" />
                            </div>
                            <div className="md:col-span-2 flex gap-4 pt-6 mt-4">
                                <button type="submit" className="flex-1 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-lg shadow-indigo-100 transition-all active:scale-95">
                                    Commit Changes
                                </button>
                                <button type="button" onClick={() => setShowEditModal(false)} className="flex-1 h-14 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
