import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, Image as ImageIcon } from 'lucide-react';
import { Product } from '../../types';
import { getAdminProducts, addProduct, updateProduct, deleteProduct } from '../../services/adminService';
import { Button } from '../Button';
import { Image } from '../Image';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<Product>>({
     name: '',
     price: 0,
     category: 'unisex',
     type: 'analog-watches',
     shape: 'round',
     description: '',
     image: '',
     images: [],
     stock: 0
  });

  const TABS = [
    { id: 'all', label: 'All Watches' },
    { id: 'luxury-watches', label: 'Luxury Watches' },
    { id: 'analog-watches', label: 'Analog Watches' },
    { id: 'digital-watches', label: 'Digital Watches' }
  ];

  const fetchProducts = async () => {
    setLoading(true);
    const data = await getAdminProducts();
    setProducts(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        ...product,
        images: product.images || []
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        price: 3499,
        category: 'unisex',
        type: 'analog-watches',
        shape: 'round',
        description: '',
        image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&auto=format&fit=crop',
        images: [],
        stock: 10
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
       await updateProduct(editingProduct.id, formData);
    } else {
       // @ts-ignore
       await addProduct({ ...formData, rating: 5, colors: ['Black'] });
    }
    setIsModalOpen(false);
    fetchProducts();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      await deleteProduct(id);
      fetchProducts();
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.category.includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'all' || p.type === activeTab;
    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              className="w-full pl-10 pr-4 py-2 border border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500/50 outline-none text-sm bg-slate-800 text-slate-200 placeholder-slate-500 transition-all focus:border-brand-500"
              placeholder="Search products..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <Button onClick={() => handleOpenModal()} className="flex items-center gap-2">
             <Plus className="w-4 h-4" /> Add Product
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-800 pb-1 overflow-x-auto">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-brand-600 text-white' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl shadow-sm border border-slate-800 overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[800px]">
           <thead className="bg-slate-950/50 border-b border-slate-800 text-slate-400">
              <tr>
                 <th className="p-4 w-12 text-center font-medium">#</th>
                 <th className="p-4 font-medium">Product Details</th>
                 <th className="p-4 font-medium">Category</th>
                 <th className="p-4 font-medium">Price</th>
                 <th className="p-4 font-medium">Stock</th>
                 <th className="p-4 font-medium">Case Shape</th>
                 <th className="p-4 text-right font-medium">Actions</th>
              </tr>
           </thead>
           <tbody className="divide-y divide-slate-800">
              {loading ? (
                 <tr><td colSpan={7} className="p-8 text-center text-slate-500">Loading products...</td></tr>
              ) : filteredProducts.length === 0 ? (
                 <tr><td colSpan={7} className="p-8 text-center text-slate-500">No products found.</td></tr>
              ) : (
                 filteredProducts.map((p, index) => (
                    <tr key={p.id} className="hover:bg-slate-800/50 group transition-colors">
                       <td className="p-4 text-center text-slate-500 text-xs">
                          {index + 1}
                       </td>
                       <td className="p-4 flex items-center gap-3">
                          <img src={(p.images && p.images[0]) || p.image} className="w-10 h-10 rounded object-cover bg-slate-800 border border-slate-700" alt="" />
                          <span className="font-medium text-slate-200">{p.name}</span>
                       </td>
                       <td className="p-4 capitalize text-slate-400 text-xs">{p.category}</td>
                       <td className="p-4 font-semibold text-slate-200">₹{p.price}</td>
                       <td className={`p-4 font-medium ${p.stock < 5 ? 'text-red-400' : 'text-slate-400'}`}>
                          {p.stock ?? 0}
                       </td>
                       <td className="p-4 capitalize text-slate-400 text-xs">{p.shape}</td>
                       <td className="p-4 text-right">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                             <button onClick={() => handleOpenModal(p)} className="p-1.5 text-blue-400 hover:bg-blue-900/20 rounded-md transition-all"><Edit2 className="w-4 h-4" /></button>
                             <button onClick={() => handleDelete(p.id)} className="p-1.5 text-red-400 hover:bg-red-900/20 rounded-md transition-all"><Trash2 className="w-4 h-4" /></button>
                          </div>
                       </td>
                    </tr>
                 ))
              )}
           </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-slate-900 rounded-xl shadow-xl border border-slate-800 w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-950/30">
                 <h3 className="font-semibold text-lg text-slate-100">{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                 <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white transition-colors"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-4">
                 <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Product Name</label>
                    <input required className="w-full p-2.5 border border-slate-700 rounded-lg bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all placeholder-slate-500" placeholder="e.g. Aurelius Chronograph" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Price (₹)</label>
                        <input type="number" required className="w-full p-2.5 border border-slate-700 rounded-lg bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all" value={formData.price} onChange={e => setFormData({...formData, price: Number(e.target.value)})} />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Stock</label>
                        <input type="number" required className="w-full p-2.5 border border-slate-700 rounded-lg bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all" value={formData.stock} onChange={e => setFormData({...formData, stock: Number(e.target.value)})} />
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Case Shape</label>
                        <select className="w-full p-2.5 border border-slate-700 rounded-lg bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all" value={formData.shape} onChange={e => setFormData({...formData, shape: e.target.value as any})}>
                            <option value="round">Round</option>
                            <option value="square">Square</option>
                            <option value="rectangle">Rectangle</option>
                            <option value="tonneau">Tonneau</option>
                            <option value="cushion">Cushion</option>
                            <option value="octagonal">Octagonal</option>
                            <option value="oval">Oval</option>
                            <option value="none">Other</option>
                        </select>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Category</label>
                        <select className="w-full p-2.5 border border-slate-700 rounded-lg bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value as any})}>
                            <option value="men">Men</option>
                            <option value="women">Women</option>
                            <option value="unisex">Unisex</option>
                            <option value="kids">Kids</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Watch Type</label>
                        <select className="w-full p-2.5 border border-slate-700 rounded-lg bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}>
                            <option value="luxury-watches">Luxury Watches</option>
                            <option value="analog-watches">Analog Watches</option>
                            <option value="digital-watches">Digital Watches</option>
                        </select>
                    </div>
                 </div>
                 <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Primary Image URL</label>
                    <div className="flex gap-2">
                        <input
                          required
                          className="w-full p-2.5 border border-slate-700 rounded-lg bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all placeholder-slate-500"
                          placeholder="https://..."
                          value={formData.image || ''}
                          onChange={e => setFormData({...formData, image: e.target.value})}
                        />
                        <div className="w-11 h-11 bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                           {formData.image ? <Image src={formData.image} className="w-full h-full object-cover" /> : <ImageIcon className="w-5 h-5 text-slate-500" />}
                        </div>
                    </div>
                 </div>
                 <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Gallery Image URLs</label>
                    <textarea
                      className="w-full p-2.5 border border-slate-700 rounded-lg h-20 text-xs bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all placeholder-slate-500"
                      value={(formData.images || []).join('\n')}
                      onChange={e =>
                        setFormData({
                          ...formData,
                          images: e.target.value
                            .split('\n')
                            .map(url => url.trim())
                            .filter(Boolean)
                        })
                      }
                      placeholder="One image URL per line"
                    />
                 </div>
                 <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Description</label>
                    <textarea required className="w-full p-2.5 border border-slate-700 rounded-lg h-24 text-sm bg-slate-800 text-slate-100 focus:border-brand-500 outline-none focus:ring-1 focus:ring-brand-500 transition-all placeholder-slate-500" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                 </div>
                 
                 <div className="pt-4">
                    <Button type="submit" className="w-full justify-center">Save Product</Button>
                 </div>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};
