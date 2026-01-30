import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { User as UserIcon, Package, LogOut, MapPin, Heart, ChevronRight, ChevronLeft, ShieldCheck } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { api, getWishlist } from '../services/api';
import { Order, Product } from '../types';
import { SavedAddressList } from '../components/SavedAddressList';
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { saveUserAddress } from '../services/addressService';
import { SEO } from '../components/SEO';
import { PageTransition } from '../components/PageTransition';

export const Profile: React.FC = () => {
  const { user, uid, logout } = useAuth();
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [showAccountDetails, setShowAccountDetails] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    age: user?.age || '',
    gender: user?.gender || '',
    dob: user?.dob || ''
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [addressFormVisible, setAddressFormVisible] = useState(false);
  const [addressSaving, setAddressSaving] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [addressSuccess, setAddressSuccess] = useState<string | null>(null);
  const [addressRefreshKey, setAddressRefreshKey] = useState(0);
  const [addressForm, setAddressForm] = useState({
    name: user?.name || '',
    phone: '',
    street: '',
    city: '',
    state: '',
    zip: '',
    isDefault: false as boolean
  });
  const location = useLocation();
  const fromSignup = (location.state as any)?.fromSignup;

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then(res => {
        const orders = res.data as Order[];
        setRecentOrders(orders.slice(0, 3));
      })
      .catch(() => {
        setRecentOrders([]);
      })
      .finally(() => {
        setLoadingOrders(false);
      });
  }, []);

  useEffect(() => {
    if (!user) {
      setWishlistItems([]);
      return;
    }
    let active = true;
    const loadWishlist = async () => {
      setWishlistLoading(true);
      try {
        const items = await getWishlist();
        if (!active) return;
        setWishlistItems(items);
      } catch {
        if (active) {
          setWishlistItems([]);
        }
      } finally {
        if (active) {
          setWishlistLoading(false);
        }
      }
    };
    loadWishlist();
    return () => {
      active = false;
    };
  }, [user]);

  if (!user) return <Navigate to="/login" />;

  const handleProfileChange = (field: 'age' | 'gender' | 'dob', value: string) => {
    setProfileForm(prev => ({ ...prev, [field]: value }));
  };

  const handleAddressFieldChange = (field: 'name' | 'phone' | 'street' | 'city' | 'state' | 'zip', value: string) => {
    setAddressForm(prev => ({ ...prev, [field]: value }));
    setAddressError(null);
    setAddressSuccess(null);
  };

  const openNewAddressForm = () => {
    setAddressForm({
      name: user?.name || '',
      phone: '',
      street: '',
      city: '',
      state: '',
      zip: '',
      isDefault: false
    });
    setAddressError(null);
    setAddressSuccess(null);
    setAddressFormVisible(true);
  };

  const handleAddressSave = async () => {
    if (!uid) {
      setAddressError('You need to be logged in to add an address.');
      return;
    }

    if (
      !addressForm.name.trim() ||
      !addressForm.phone.trim() ||
      !addressForm.street.trim() ||
      !addressForm.city.trim() ||
      !addressForm.state.trim() ||
      !addressForm.zip.trim()
    ) {
      setAddressError('Please fill in all address fields.');
      return;
    }

    if (addressForm.phone.replace(/\D/g, '').length < 10) {
      setAddressError('Please enter a valid 10-digit phone number.');
      return;
    }

    if (addressForm.zip.replace(/\D/g, '').length !== 6) {
      setAddressError('Please enter a valid 6-digit PIN code.');
      return;
    }

    setAddressSaving(true);
    setAddressError(null);
    setAddressSuccess(null);
    try {
      await saveUserAddress(uid, {
        name: addressForm.name.trim(),
        phone: addressForm.phone.replace(/\D/g, '').slice(0, 10),
        street: addressForm.street.trim(),
        city: addressForm.city.trim(),
        state: addressForm.state.trim(),
        zip: addressForm.zip.replace(/\D/g, '').slice(0, 6),
        isDefault: addressForm.isDefault
      });
      setAddressSuccess('New address added.');
      setAddressFormVisible(false);
      setAddressRefreshKey(k => k + 1);
    } catch (e) {
      setAddressError('Could not save address. Please try again.');
    } finally {
      setAddressSaving(false);
    }
  };

  const handleProfileSave = async () => {
    if (!user) return;

    setSavingProfile(true);
    setProfileError(null);
    setProfileMessage(null);
    try {
      await import('../services/api').then(m => m.updateProfile({
        age: profileForm.age || undefined,
        gender: profileForm.gender || undefined,
        dob: profileForm.dob || undefined
      }));
      setProfileMessage('Account details updated.');
      setEditingProfile(false);
    } catch (e) {
      setProfileError('Could not update account details. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <PageTransition className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <SEO title="My Account" noIndex={true} />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-serif font-bold text-slate-900 dark:text-white">My Account</h1>
          <Button variant="outline" onClick={logout} className="flex gap-2 dark:text-white dark:border-slate-600 dark:hover:bg-slate-700">
            <LogOut className="w-4 h-4" /> Sign Out
          </Button>
        </div>

        {/* Mobile-First Simplified Layout */}
        <div className="max-w-xl mx-auto space-y-4">

          {/* 1. Profile Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400 flex-shrink-0 overflow-hidden">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-xl font-bold">{user.name.charAt(0)}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="font-bold text-lg text-slate-900 dark:text-white truncate">{user.name}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            </div>
            <Button size="sm" variant="ghost" className="shrink-0" onClick={() => setEditingProfile(true)}>
              <div className="sr-only">Edit</div>
              <UserIcon className="w-5 h-5 text-slate-400" />
            </Button>
          </div>

          {/* 2. Menu List */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
            <Link to="/orders" className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 active:bg-slate-100 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                  <Package className="w-5 h-5" />
                </div>
                <span className="font-medium text-slate-900 dark:text-white">My Orders</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </Link>

            <button onClick={() => setShowWishlist(true)} className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 active:bg-slate-100 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg text-rose-600 dark:text-rose-400">
                  <Heart className="w-5 h-5" />
                </div>
                <span className="font-medium text-slate-900 dark:text-white">My Wishlist</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>

            <button onClick={() => { setAddressFormVisible(false); setShowAccountDetails(true); }} className="w-full flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 active:bg-slate-100 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-purple-600 dark:text-purple-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="font-medium text-slate-900 dark:text-white">Saved Addresses</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>

            {user.role === 'admin' && (
              <Link to="/admin" className="flex items-center justify-between p-4 hover:bg-slate-50 dark:hover:bg-slate-700/50 active:bg-slate-100 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg text-amber-600 dark:text-amber-400">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="font-medium text-slate-900 dark:text-white">Admin Dashboard</span>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </Link>
            )}
          </div>

          {/* 3. Sign Out */}
          <Button
            variant="outline"
            onClick={logout}
            className="w-full justify-center text-red-600 border-red-200 hover:bg-red-50 dark:border-slate-700 dark:text-red-400 dark:hover:bg-red-900/20"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Sign Out
          </Button>

          {/* Overlays/Modals for Details */}
          {(showWishlist || showAccountDetails || editingProfile) && (
            <div className="fixed inset-0 z-50 bg-white dark:bg-slate-950 flex flex-col animate-in slide-in-from-bottom-5 duration-300">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-4">
                <button
                  onClick={() => { setShowWishlist(false); setShowAccountDetails(false); setEditingProfile(false); }}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full"
                >
                  <ChevronLeft className="w-6 h-6 text-slate-700 dark:text-slate-300" />
                </button>
                <h2 className="text-lg font-bold">
                  {showWishlist ? 'My Wishlist' : editingProfile ? 'Edit Profile' : 'Saved Addresses'}
                </h2>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {showWishlist && (
                  <div className="grid grid-cols-1 gap-3">
                    {wishlistLoading ? <p>Loading...</p> : wishlistItems.length === 0 ? <p>No items.</p> :
                      wishlistItems.map(item => (
                        <Link key={item.id} to={`/product/${item.id}`} className="flex gap-3 border p-2 rounded-lg">
                          <img src={item.image} className="w-16 h-16 rounded object-cover" />
                          <div>
                            <p className="font-bold">{item.name}</p>
                            <p>₹{item.price}</p>
                          </div>
                        </Link>
                      ))
                    }
                  </div>
                )}
                {showAccountDetails && (
                  <div className="space-y-4">
                    <Button onClick={openNewAddressForm} className="w-full">+ Add New Address</Button>
                    <SavedAddressList userId={user.id} selectedId={undefined} onSelect={() => { }} onAddNew={openNewAddressForm} />
                    {addressFormVisible && (
                      <div className="mt-4 p-4 border rounded-xl">
                        {/* Reusing existing form logic but simplified */}
                        <div className="space-y-3">
                          <input placeholder="Name" className="w-full border p-2 rounded" value={addressForm.name} onChange={e => handleAddressFieldChange('name', e.target.value)} />
                          <input placeholder="Phone" className="w-full border p-2 rounded" value={addressForm.phone} onChange={e => handleAddressFieldChange('phone', e.target.value)} />
                          <input placeholder="Street" className="w-full border p-2 rounded" value={addressForm.street} onChange={e => handleAddressFieldChange('street', e.target.value)} />
                          <div className="grid grid-cols-2 gap-2">
                            <input placeholder="City" className="w-full border p-2 rounded" value={addressForm.city} onChange={e => handleAddressFieldChange('city', e.target.value)} />
                            <input placeholder="PIN" className="w-full border p-2 rounded" value={addressForm.zip} onChange={e => handleAddressFieldChange('zip', e.target.value)} />
                          </div>
                          <input placeholder="State" className="w-full border p-2 rounded" value={addressForm.state} onChange={e => handleAddressFieldChange('state', e.target.value)} />
                          <div className="flex gap-2 pt-2">
                            <Button onClick={handleAddressSave} loading={addressSaving}>Save Address</Button>
                            <Button variant="ghost" onClick={() => setAddressFormVisible(false)}>Cancel</Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                {editingProfile && (
                  <div className="space-y-4">
                    <label className="block">Gender
                      <select className="w-full border p-2 rounded mt-1 dark:bg-slate-800" value={profileForm.gender} onChange={e => handleProfileChange('gender', e.target.value)}>
                        <option value="">Select</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </label>
                    <label className="block">Date of Birth
                      <input type="date" className="w-full border p-2 rounded mt-1 dark:bg-slate-800" value={profileForm.dob} onChange={e => handleProfileChange('dob', e.target.value)} />
                    </label>
                    <Button onClick={handleProfileSave} loading={savingProfile} className="w-full">Save Details</Button>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </PageTransition>
  );
};
