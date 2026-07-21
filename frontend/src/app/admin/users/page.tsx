"use client";
import React, { useEffect, useState } from "react";
import { UserCog, Loader2, Trash2, Search, Key, X, AlertTriangle, Check, Save, Crown } from "lucide-react";
import toast, { Toaster } from "react-hot-toast"; 
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation"; 

export default function AdminUsersPage() {
 
  const { data: session, status } = useSession(); 
  const router = useRouter(); 
  const currentUserRole = (session?.user as any)?.role || "admin"; 
  const currentUserId = (session?.user as any)?.id;

  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [passwordModal, setPasswordModal] = useState({ isOpen: false, userId: "", userName: "", newPass: "" });
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, userId: "", userName: "" });
  const [superAdminModal, setSuperAdminModal] = useState({ isOpen: false, userId: "", userName: "" });

  useEffect(() => {
    const syncLogout = (e: StorageEvent) => {
      if (e.key === "force-logout") window.location.reload();
    };
    window.addEventListener("storage", syncLogout);
    return () => window.removeEventListener("storage", syncLogout);
  }, []);

  const fetchUsers = async () => {
  
    if (status !== "authenticated") return;

    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      
      if (res.status === 401) {
        console.error("⛔ Session expired or Unauthorized");
        return;
      }

      if (!res.ok) throw new Error("Server Error");
      const data = await res.json();
      if (data.success) setUsers(data.users);
    } catch (err) { 
        console.error("Fetch Error:", err); 
    } 
    finally { setLoading(false); }
  };

  
  useEffect(() => { 
    if (status === "authenticated") {
        fetchUsers(); 
    } else if (status === "unauthenticated") {
        setLoading(false);
    }
  }, [status]);

  const filteredUsers = users.filter((u) => {
    const term = searchTerm.toLowerCase();
   
    const fullName = `${u.firstName || ""} ${u.lastName || ""}`.toLowerCase();
    const email = (u.email || "").toLowerCase(); 
    return fullName.includes(term) || email.includes(term);
  });

  const handleAction = async (method: string, body: object) => {
    const id = (body as any).userId;
    setUpdatingId(id);
    const toastId = toast.loading("Processing...");

    try {
      const res = await fetch("/api/admin/users", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success(data.message || "Operation successful!", { id: toastId }); 
        fetchUsers();
        closeModals(); 
      } else {
        toast.error(data.message || "Something went wrong", { id: toastId }); 
      }
    } catch (err) { 
        toast.error("Action Failed", { id: toastId });
    } finally { 
        setUpdatingId(null); 
    }
  };

  const openPasswordModal = (user: any) => {
    setPasswordModal({ isOpen: true, userId: user._id, userName: user.firstName, newPass: "" });
  };

  const openDeleteModal = (user: any) => {
    setDeleteModal({ isOpen: true, userId: user._id, userName: user.firstName });
  };

  const openSuperAdminModal = (user: any) => {
    setSuperAdminModal({ isOpen: true, userId: user._id, userName: user.firstName });
  };

  const closeModals = () => {
    setPasswordModal({ ...passwordModal, isOpen: false });
    setDeleteModal({ ...deleteModal, isOpen: false });
    setSuperAdminModal({ ...superAdminModal, isOpen: false }); 
  };

  const submitPasswordChange = () => {
    if (passwordModal.newPass.length < 6) return toast.error("Password must be at least 6 chars");
    handleAction('PATCH', { userId: passwordModal.userId, newPassword: passwordModal.newPass });
  };

  const submitDelete = () => {
    handleAction('DELETE', { userId: deleteModal.userId });
  };

  const submitSuperAdmin = () => {
    handleAction('PATCH', { userId: superAdminModal.userId, newRole: 'primary_admin' });
  };

  
  if (status === "loading" || (loading && status === "authenticated")) return (
    <div className="flex flex-col items-center justify-center h-screen bg-[#020617] text-blue-500 animate-pulse">
        <Loader2 className="animate-spin" size={48} />
    </div>
  );

  return (
   
    <div className="h-screen bg-[#020617] text-white font-sans flex flex-col p-6 md:p-10 overflow-hidden relative">
      
      
      <style dangerouslySetInnerHTML={{ __html: `
        body, html { background-color: #020617 !important; }
      ` }} />

      <Toaster position="top-right" toastOptions={{ style: { background: '#1e293b', color: '#fff' } }} />

      
      <div className="shrink-0 space-y-8 mb-8">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <h1 className="text-4xl font-black text-white italic tracking-tighter uppercase">Team Management</h1>
          <div className="relative w-full md:w-96 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-500 transition-colors" size={20} />
              <input 
                  type="text" 
                  placeholder="Search Users..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:ring-2 ring-blue-600 outline-none transition-all placeholder:text-slate-600 font-medium"
              />
          </div>
        </div>
      </div>

     
      <div className="flex-1 min-h-0 overflow-y-auto bg-slate-900 border border-slate-800 rounded-[2.5rem] shadow-2xl">
        <table className="w-full text-left border-collapse relative">
          <thead className="sticky top-0 z-20 bg-slate-800 text-slate-500 uppercase text-[10px] font-black tracking-[0.2em] shadow-md">
            <tr>
              <th className="p-6">User Details</th>
              <th className="p-6">Access Level</th>
              <th className="p-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                    <tr key={user._id} className="hover:bg-slate-800/20 transition-all group">
                        <td className="p-6">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black border ${
                                  user.role === 'primary_admin' ? 'bg-yellow-500 text-slate-900 border-yellow-400' : 
                                  user.role === 'admin' ? 'bg-blue-600 text-white border-blue-400' : 
                                  'bg-slate-800 text-slate-500 border-slate-700'
                                }`}>
                                    {user.role === 'primary_admin' ? <Crown size={20} /> : (user.firstName ? user.firstName[0] : 'U')}
                                </div>
                                <div>
                                    <p className="font-bold text-white uppercase leading-tight">
                                      {user.firstName} {user.lastName} {user._id === currentUserId && "(You)"}
                                    </p>
                                    <p className="text-xs text-slate-500 font-mono mt-0.5">{user.email}</p>
                                </div>
                            </div>
                        </td>
                        <td className="p-6">
                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                              user.role === 'primary_admin' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 
                              user.role === 'admin' ? 'bg-blue-600/10 text-blue-500 border border-blue-500/20' : 
                              'bg-slate-800 text-slate-500'
                            }`}>
                                {user.role === 'primary_admin' ? 'Super Admin' : user.role}
                            </span>
                        </td>
                        <td className="p-6 text-right space-x-2">
                            {(user.role !== 'primary_admin' || currentUserRole === 'primary_admin') && (
                                <>
                                    {(currentUserRole === 'primary_admin' || user.role === 'user') && (
                                      <button 
                                          onClick={() => {
                                              const nextRole = user.role === 'primary_admin' ? 'admin' : (user.role === 'admin' ? 'user' : 'admin');
                                              handleAction('PATCH', { userId: user._id, newRole: nextRole });
                                          }}
                                          disabled={updatingId === user._id || (currentUserRole !== 'primary_admin' && user.role === 'user')} 
                                          className={`p-3 rounded-xl text-white transition-all shadow-md inline-flex border ${
                                            currentUserRole !== 'primary_admin' && user.role === 'user' 
                                            ? 'bg-slate-800 border-slate-700 opacity-50 cursor-not-allowed' 
                                            : 'bg-slate-800 border-slate-700 hover:bg-blue-600 hover:border-blue-500'
                                          }`}
                                      >
                                          <UserCog size={18} />
                                      </button>
                                    )}

                                    <button 
                                        onClick={() => openPasswordModal(user)}
                                        disabled={updatingId === user._id}
                                        className="p-3 bg-slate-800 rounded-xl hover:bg-yellow-500 text-yellow-500 hover:text-white transition-all shadow-md inline-flex border border-slate-700 hover:border-yellow-400"
                                    >
                                        <Key size={18} />
                                    </button>

                                    <button 
                                        onClick={() => openDeleteModal(user)}
                                        disabled={updatingId === user._id}
                                        className="p-3 bg-red-900/10 rounded-xl hover:bg-red-600 text-red-500 hover:text-white transition-all border border-red-900/20 inline-flex"
                                    >
                                        {updatingId === user._id ? <Loader2 className="animate-spin" size={18} /> : <Trash2 size={18} />}
                                    </button>
                                </>
                            )}

                            {currentUserRole === 'primary_admin' && user.role === 'admin' && (
                                <button 
                                    onClick={() => openSuperAdminModal(user)}
                                    disabled={updatingId === user._id}
                                    className="px-4 py-3 bg-yellow-600/20 text-yellow-500 hover:bg-yellow-500 hover:text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all border border-yellow-500/30 shadow-md"
                                >
                                    Make Super Admin
                                </button>
                            )}
                        </td>
                    </tr>
                ))
            ) : (
                <tr><td colSpan={3} className="p-20 text-center text-slate-600 italic">No users found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      
      
      {passwordModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-slate-700 w-full max-w-md p-6 rounded-3xl shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <div className="p-2 bg-yellow-500/10 rounded-lg"><Key className="text-yellow-500" size={20} /></div>
                        Reset Password
                    </h3>
                    <button onClick={closeModals} className="text-slate-500 hover:text-white"><X size={20} /></button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase ml-1">User</label>
                        <div className="p-3 bg-slate-800 rounded-xl text-slate-300 border border-slate-700">{passwordModal.userName}</div>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-400 uppercase ml-1">New Password</label>
                        <input 
                            type="text" 
                            placeholder="Enter new password..." 
                            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-white focus:border-yellow-500 outline-none transition-colors"
                            value={passwordModal.newPass}
                            onChange={(e) => setPasswordModal({...passwordModal, newPass: e.target.value})}
                        />
                    </div>
                </div>
                <div className="flex gap-3 mt-8">
                    <button onClick={closeModals} className="flex-1 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition">Cancel</button>
                    <button onClick={submitPasswordChange} disabled={updatingId !== null} className="flex-1 py-3 bg-yellow-600 text-white rounded-xl font-bold hover:bg-yellow-500 transition flex items-center justify-center gap-2">
                        {updatingId ? <Loader2 className="animate-spin" /> : <Save size={18} />} Update
                    </button>
                </div>
            </div>
        </div>
      )}

      {deleteModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-red-900/30 w-full max-w-md p-6 rounded-3xl shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="w-16 h-16 bg-red-900/20 rounded-full flex items-center justify-center mb-4">
                        <AlertTriangle className="text-red-500" size={32} />
                    </div>
                    <h3 className="text-2xl font-bold text-white">Are you sure?</h3>
                    <p className="text-slate-400 mt-2">You are about to delete <span className="text-white font-bold">{deleteModal.userName}</span>.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={closeModals} className="flex-1 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition">Cancel</button>
                    <button onClick={submitDelete} disabled={updatingId !== null} className="flex-1 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-500 transition flex items-center justify-center gap-2">
                        {updatingId ? <Loader2 className="animate-spin" /> : <Trash2 size={18} />} Delete User
                    </button>
                </div>
            </div>
        </div>
      )}

      {superAdminModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-slate-900 border border-yellow-500/30 w-full max-w-md p-6 rounded-3xl shadow-2xl scale-100 animate-in zoom-in-95 duration-200">
                <div className="flex flex-col items-center text-center mb-6">
                    <div className="w-16 h-16 bg-yellow-500/10 rounded-full flex items-center justify-center mb-4 border border-yellow-500/20">
                        <Crown className="text-yellow-500" size={32} />
                    </div>
                    <h3 className="text-2xl font-bold text-white">Grant Super Access?</h3>
                    <p className="text-slate-400 mt-2">Promote <span className="text-white font-bold">{superAdminModal.userName}</span> to <span className="text-yellow-500 font-bold">Super Admin</span>?</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={closeModals} className="flex-1 py-3 bg-slate-800 text-white rounded-xl font-bold hover:bg-slate-700 transition">Cancel</button>
                    <button onClick={submitSuperAdmin} disabled={updatingId !== null} className="flex-1 py-3 bg-yellow-600 text-slate-900 rounded-xl font-black hover:bg-yellow-500 transition flex items-center justify-center gap-2">
                        {updatingId ? <Loader2 className="animate-spin" /> : <Check size={18} />} Confirm
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
}