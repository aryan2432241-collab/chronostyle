import React, { useEffect, useState } from 'react';
import { getAdminUsers, updateUser, deleteUser } from '../../services/adminService';
import { User } from '../../types';
import { Search, Mail, Shield, Edit2, Trash2, X, Check, User as UserIcon } from 'lucide-react';
import { Button } from '../Button';

export const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<Partial<User>>({});

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      setFilteredUsers(users.filter(u => 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
      ));
    } else {
      setFilteredUsers(users);
    }
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    setLoading(true);
    const data = await getAdminUsers();
    setUsers(data);
    setFilteredUsers(data);
    setLoading(false);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      role: user.role,
      // email is usually not editable for security, but name and role are
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
      await deleteUser(id);
      // Optimistic update
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      await updateUser(editingUser.id, formData);
      // Optimistic update
      setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...formData } : u));
      setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input 
            className="w-full pl-10 pr-4 py-2 border border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500/50 outline-none text-sm bg-slate-800 text-slate-200 placeholder-slate-500 transition-all focus:border-brand-500"
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="px-4 py-2 bg-slate-800 rounded-lg border border-slate-700 text-slate-300 text-sm font-medium">
            Total Users: <span className="text-white font-bold ml-1">{users.length}</span>
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[800px]">
           <thead className="bg-slate-950/50 border-b border-slate-800 text-slate-400">
              <tr>
                 <th className="p-4 font-medium">User Profile</th>
                 <th className="p-4 font-medium">Contact</th>
                 <th className="p-4 font-medium">Role</th>
                 <th className="p-4 font-medium">Status</th>
                 <th className="p-4 text-right font-medium">Actions</th>
              </tr>
           </thead>
           <tbody className="divide-y divide-slate-800">
              {loading ? (
                 <tr><td colSpan={5} className="p-8 text-center text-slate-500">Loading user directory...</td></tr>
              ) : filteredUsers.length === 0 ? (
                 <tr><td colSpan={5} className="p-8 text-center text-slate-500">No users found.</td></tr>
              ) : (
                 filteredUsers.map(user => (
                    <tr key={user.id} className="hover:bg-slate-800/50 group transition-colors">
                       <td className="p-4 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-700 to-slate-600 flex items-center justify-center text-white font-bold shadow-sm">
                             {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="font-semibold text-slate-200">{user.name}</span>
                       </td>
                       <td className="p-4 text-slate-400">
                          <div className="flex items-center gap-2">
                             <Mail className="w-3.5 h-3.5" />
                             {user.email}
                          </div>
                       </td>
                       <td className="p-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                             user.role === 'admin' 
                               ? 'bg-purple-950/30 border-purple-900 text-purple-400' 
                               : 'bg-slate-800 border-slate-700 text-slate-400'
                          }`}>
                             {user.role === 'admin' ? <Shield className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
                             {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                          </span>
                       </td>
                       <td className="p-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-950/30 border border-emerald-900 text-emerald-400">
                             <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                             Active
                          </span>
                       </td>
                       <td className="p-4 text-right">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button onClick={() => handleEdit(user)} className="p-1.5 text-blue-400 hover:bg-blue-900/20 rounded-md transition-all" title="Edit User">
                                <Edit2 className="w-4 h-4" />
                             </button>
                             <button onClick={() => handleDelete(user.id)} className="p-1.5 text-red-400 hover:bg-red-900/20 rounded-md transition-all" title="Delete User">
                                <Trash2 className="w-4 h-4" />
                             </button>
                          </div>
                       </td>
                    </tr>
                 ))
              )}
           </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-slate-900 rounded-xl shadow-xl border border-slate-800 w-full max-w-md overflow-hidden flex flex-col">
              <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/30">
                 <h3 className="font-semibold text-lg text-slate-100">Edit User Details</h3>
                 <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSave} className="p-6 space-y-4">
                 <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Full Name</label>
                    <input 
                        required 
                        className="w-full p-2.5 border border-slate-700 rounded-lg bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all placeholder-slate-500" 
                        value={formData.name || ''} 
                        onChange={e => setFormData({...formData, name: e.target.value})} 
                    />
                 </div>
                 
                 <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Role Permission</label>
                    <select 
                        className="w-full p-2.5 border border-slate-700 rounded-lg bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all"
                        value={formData.role}
                        onChange={e => setFormData({...formData, role: e.target.value as 'user' | 'admin'})}
                    >
                        <option value="user">Customer (User)</option>
                        <option value="admin">Administrator (Full Access)</option>
                    </select>
                    <p className="text-xs text-slate-500 mt-2">
                        <span className="text-amber-500 font-medium">Warning:</span> Administrators have full access to dashboard, products, and orders.
                    </p>
                 </div>
                 
                 <div className="pt-4 flex gap-3">
                    <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="flex-1 justify-center border-slate-700 text-slate-300 hover:bg-slate-800">Cancel</Button>
                    <Button type="submit" className="flex-1 justify-center">Save Changes</Button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};
