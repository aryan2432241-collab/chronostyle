import React, { useEffect, useState } from 'react';
import { Address } from '../types';
import { getUserAddresses, deleteUserAddress } from '../services/addressService';
import { MapPin, Trash2, Plus, CheckCircle, Loader } from 'lucide-react';
import { Button } from './Button';

interface SavedAddressListProps {
    userId: string;
    onSelect: (address: Address) => void;
    onAddNew: () => void;
    selectedId?: string;
}

export const SavedAddressList: React.FC<SavedAddressListProps> = ({ userId, onSelect, onAddNew, selectedId }) => {
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(true);

    const refresh = async () => {
        setLoading(true);
        const data = await getUserAddresses(userId);
        setAddresses(data);
        
        // Auto-select default if none selected
        if (!selectedId) {
            const def = data.find(a => a.isDefault);
            if (def) onSelect(def);
        }
        setLoading(false);
    };

    useEffect(() => {
        refresh();
    }, [userId]);

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if(window.confirm("Delete this address?")) {
            await deleteUserAddress(userId, id);
            refresh();
        }
    };

    if (loading) return <div className="p-4 text-center text-slate-500 dark:text-slate-400"><Loader className="w-5 h-5 animate-spin mx-auto" /> Loading addresses...</div>;

    if (addresses.length === 0) return null;

    return (
        <div className="space-y-3 mb-6 animate-in fade-in slide-in-from-top-2">
            <h3 className="font-bold text-slate-700 dark:text-slate-300 text-sm uppercase tracking-wide flex items-center justify-between">
                Saved Addresses
                <button onClick={onAddNew} className="text-brand-600 dark:text-brand-400 text-xs flex items-center gap-1 hover:underline lowercase font-medium normal-case">
                    <Plus className="w-3 h-3" /> Add new
                </button>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {addresses.map(addr => (
                    <div 
                        key={addr.id}
                        onClick={() => onSelect(addr)}
                        className={`p-3 rounded-xl border-2 cursor-pointer transition-all relative group h-full flex flex-col ${
                            selectedId === addr.id 
                            ? 'border-brand-600 dark:border-brand-500 bg-brand-50 dark:bg-brand-900/20 shadow-sm' 
                            : 'border-slate-200 dark:border-slate-700 hover:border-brand-200 dark:hover:border-brand-800 bg-white dark:bg-slate-800'
                        }`}
                    >
                        <div className="flex items-start gap-3 mb-2">
                            <MapPin className={`w-4 h-4 mt-0.5 ${selectedId === addr.id ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 dark:text-slate-500'}`} />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                                    <span className="font-bold text-slate-900 dark:text-white text-sm truncate">{addr.name}</span>
                                    {addr.isDefault && <span className="bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 text-[10px] px-1.5 py-0.5 rounded-full font-bold whitespace-nowrap">DEFAULT</span>}
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug line-clamp-2">{addr.street}</p>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{addr.city}, {addr.state} - {addr.zip}</p>
                            </div>
                            {selectedId === addr.id && <CheckCircle className="w-4 h-4 text-brand-600 dark:text-brand-400 shrink-0" />}
                        </div>
                        <div className="mt-auto pt-2 border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
                            <p className="text-xs text-slate-500 dark:text-slate-400">Ph: {addr.phone}</p>
                            <button 
                                onClick={(e) => handleDelete(e, addr.id)}
                                className="p-1 text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Delete Address"
                            >
                                <Trash2 className="w-3 h-3" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
            
            <div className="flex items-center gap-2 my-4">
                <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">OR</span>
                <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
            </div>
        </div>
    );
};
