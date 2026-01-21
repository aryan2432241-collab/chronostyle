
import React, { useState, useEffect } from 'react';
import { Save, RefreshCw, AlertCircle, CheckCircle, ExternalLink } from 'lucide-react';
import { api, endpoints } from '../../services/api';
import { HomeCategory } from '../../types';
import { Loader } from '../Loader';

export const AdminContent: React.FC = () => {
  const [categories, setCategories] = useState<HomeCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoints.content.homeCategories);
      setCategories(res.data);
    } catch (error) {
      console.error("Failed to fetch categories", error);
      setMessage({ type: 'error', text: 'Failed to load categories' });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await api.post(endpoints.content.homeCategories, categories);
      setMessage({ type: 'success', text: 'Changes saved successfully!' });
      
      // Auto clear success message
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error("Failed to save categories", error);
      setMessage({ type: 'error', text: 'Failed to save changes' });
    } finally {
      setSaving(false);
    }
  };

  const updateCategory = (id: string, field: keyof HomeCategory, value: string | boolean) => {
    setCategories(prev => prev.map(c => c.id === id ? { ...c, [field]: value } : c));
  };

  if (loading) return <div className="p-12 flex justify-center"><Loader className="w-8 h-8 animate-spin text-brand-600" /></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in pb-12">
      
      <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm sticky top-0 z-10">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Home Page Content</h1>
          <p className="text-slate-500 dark:text-slate-400">Manage category banners and links on the home page.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={fetchCategories}
            className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          <button 
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Changes
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-lg flex items-center gap-2 ${
          message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        {categories.map((category) => (
          <div key={category.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
            <div className="p-6 flex flex-col md:flex-row gap-6">
              {/* Preview */}
              <div className="w-full md:w-1/3 aspect-[4/3] bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden relative group">
                {category.image ? (
                  <img src={category.image} alt={category.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    No Image
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-white text-xs font-medium">Preview</span>
                </div>
              </div>

              {/* Fields */}
              <div className="flex-1 space-y-4">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{category.id.replace(/_/g, ' ').toUpperCase()}</h3>
                        <a href={`/#${category.link}`} target="_blank" rel="noreferrer" className="text-xs text-brand-600 hover:underline flex items-center gap-1 mt-1">
                            {category.link} <ExternalLink className="w-3 h-3" />
                        </a>
                    </div>
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                            type="checkbox" 
                            checked={category.active} 
                            onChange={(e) => updateCategory(category.id, 'active', e.target.checked)}
                            className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                        />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Active</span>
                    </label>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Display Title</label>
                    <input 
                        type="text" 
                        value={category.title} 
                        onChange={(e) => updateCategory(category.id, 'title', e.target.value)}
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all dark:text-white"
                    />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Image URL</label>
                    <input 
                        type="text" 
                        value={category.image} 
                        onChange={(e) => updateCategory(category.id, 'image', e.target.value)}
                        placeholder="https://..."
                        className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all dark:text-white font-mono text-sm"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                        Use a high-quality image URL (approx 4:3 aspect ratio).
                    </p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
