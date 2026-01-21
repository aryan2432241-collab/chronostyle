import React, { useState, useEffect } from 'react';
import { Plus, Search, Trash2, X, Ticket } from 'lucide-react';
import { Coupon } from '../../types';
import { getAdminCoupons, createCoupon, deleteCoupon } from '../../services/adminService';
import { Button } from '../Button';

export const AdminCoupons: React.FC = () => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState<Partial<Coupon>>({
    code: '',
    type: 'fixed',
    value: 0,
    minOrderValue: 0,
    maxDiscount: 0,
    maxUsage: 0,
    expiresAt: ''
  });

  const fetchCoupons = async () => {
    setLoading(true);
    const data = await getAdminCoupons();
    setCoupons(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleOpenModal = () => {
    setFormData({
      code: '',
      type: 'fixed',
      value: 0,
      minOrderValue: 0,
      maxDiscount: 0,
      maxUsage: 0,
      expiresAt: ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.value) return;

    try {
      await createCoupon(formData);
      await fetchCoupons();
      setIsModalOpen(false);
    } catch (error) {
      console.error("Failed to save coupon", error);
      alert("Failed to save coupon");
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this coupon?')) {
      await deleteCoupon(id);
      await fetchCoupons();
    }
  };

  const filteredCoupons = coupons.filter(c => 
    c.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Coupons</h2>
          <p className="text-slate-400">Manage discount codes and promotions</p>
        </div>
        <Button onClick={handleOpenModal} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Coupon
        </Button>
      </div>

      <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search coupons..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-brand-500 outline-none transition-colors"
          />
        </div>
      </div>

      <div className="bg-slate-800/50 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[800px]">
            <thead>
              <tr className="bg-slate-800 border-b border-slate-700">
                <th className="p-4 font-semibold text-slate-300">Code</th>
                <th className="p-4 font-semibold text-slate-300">Discount</th>
                <th className="p-4 font-semibold text-slate-300">Min Order</th>
                <th className="p-4 font-semibold text-slate-300">Limits</th>
                <th className="p-4 font-semibold text-slate-300">Status</th>
                <th className="p-4 font-semibold text-slate-300 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">Loading coupons...</td>
                </tr>
              ) : filteredCoupons.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">No coupons found</td>
                </tr>
              ) : (
                filteredCoupons.map((coupon) => (
                  <tr key={coupon.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-brand-500/10 flex items-center justify-center text-brand-400">
                          <Ticket className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-200">{coupon.code}</p>
                          <p className="text-xs text-slate-500">
                            {coupon.expiresAt ? `Expires: ${new Date(coupon.expiresAt).toLocaleDateString()}` : 'No Expiry'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-300">
                      {coupon.type === 'fixed' ? `₹${coupon.value}` : `${coupon.value}%`} OFF
                      {coupon.type === 'percentage' && coupon.maxDiscount && (
                         <span className="block text-xs text-slate-500">Up to ₹{coupon.maxDiscount}</span>
                      )}
                    </td>
                    <td className="p-4 text-slate-300">₹{coupon.minOrderValue}</td>
                    <td className="p-4 text-slate-300">
                      {coupon.maxUsage ? `${coupon.usageCount} / ${coupon.maxUsage}` : `${coupon.usageCount} used`}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        coupon.isActive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {coupon.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => handleDelete(coupon.id)}
                        className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-slate-700 shadow-xl">
            <div className="sticky top-0 bg-slate-900 p-6 border-b border-slate-700 flex justify-between items-center z-10">
              <h3 className="text-xl font-bold text-slate-100">Add New Coupon</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Coupon Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SUMMER50"
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-brand-500 outline-none uppercase"
                    value={formData.code}
                    onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-400 mb-2">Discount Type</label>
                   <select
                     className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-brand-500 outline-none"
                     value={formData.type}
                     onChange={e => setFormData({...formData, type: e.target.value as 'fixed' | 'percentage'})}
                   >
                     <option value="fixed">Fixed Amount (₹)</option>
                     <option value="percentage">Percentage (%)</option>
                   </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">
                    {formData.type === 'fixed' ? 'Discount Amount (₹)' : 'Discount Percentage (%)'}
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-brand-500 outline-none"
                    value={formData.value}
                    onChange={e => setFormData({...formData, value: Number(e.target.value)})}
                  />
                </div>
                
                {formData.type === 'percentage' && (
                  <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">Max Discount Amount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="Optional"
                      className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-brand-500 outline-none"
                      value={formData.maxDiscount || ''}
                      onChange={e => setFormData({...formData, maxDiscount: Number(e.target.value)})}
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Min Order Value (₹)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-brand-500 outline-none"
                    value={formData.minOrderValue}
                    onChange={e => setFormData({...formData, minOrderValue: Number(e.target.value)})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Max Usage Limit</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Optional (0 for unlimited)"
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-brand-500 outline-none"
                    value={formData.maxUsage || ''}
                    onChange={e => setFormData({...formData, maxUsage: Number(e.target.value)})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">Expiry Date</label>
                  <input
                    type="date"
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:border-brand-500 outline-none"
                    value={formData.expiresAt ? formData.expiresAt.split('T')[0] : ''}
                    onChange={e => setFormData({...formData, expiresAt: e.target.value ? new Date(e.target.value).toISOString() : ''})}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-slate-700">
                <Button variant="outline" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit">Create Coupon</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
