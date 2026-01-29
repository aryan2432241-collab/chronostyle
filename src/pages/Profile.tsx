import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { User as UserIcon, Package, LogOut, CreditCard, MapPin, Heart } from 'lucide-react';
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

        {fromSignup && (
          <div className="mb-6 rounded-xl border border-blue-100 dark:border-blue-900/30 bg-blue-50 dark:bg-blue-900/20 px-4 py-3 text-sm text-slate-700 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-white">Welcome to OptiStyle!</p>
            <p className="mt-1">
              We&apos;ve emailed you a welcome message. If you don&apos;t see it in your inbox,
              please check your Spam or Promotions folder and mark it as <span className="font-semibold">Not spam</span>.
              Adding <span className="font-mono text-xs align-middle">optistyle.india@gmail.com</span> to your contacts
              helps you never miss order updates.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="col-span-1 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full overflow-hidden bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-400">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold">
                    {user.name.charAt(0)}
                  </span>
                )}
              </div>
              <div>
                <h2 className="font-bold text-lg text-slate-900 dark:text-white">{user.name}</h2>
                <p className="text-slate-500 dark:text-slate-400 text-sm">{user.email}</p>
              </div>
            </div>
            <div className="space-y-2">
              <Link to="/orders" className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300">
                <Package className="w-5 h-5" /> My Orders
              </Link>
              <button
                type="button"
                onClick={() => {
                  setShowWishlist(true);
                  setShowAccountDetails(false);
                }}
                className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300"
              >
                <Heart className="w-5 h-5 text-rose-500" /> My Wishlist
              </button>
              <button
                type="button"
                onClick={() => setShowAccountDetails(!showAccountDetails)}
                className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300"
              >
                <UserIcon className="w-5 h-5" /> Account details
              </button>
              {user.role === 'admin' && (
                <Link to="/admin" className="flex items-center gap-3 p-3 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg text-brand-600 dark:text-brand-400 font-medium">
                  Admin Dashboard
                </Link>
              )}
            </div>
          </div>

          <div className="col-span-2 space-y-6">
            {showWishlist && (
              <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-rose-500" />
                    <h3 className="font-bold text-lg text-slate-900 dark:text-white">My Wishlist</h3>
                  </div>
                </div>
                {wishlistLoading ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400">Loading wishlist...</p>
                ) : wishlistItems.length === 0 ? (
                  <>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      You have not added any products to your wishlist yet.
                    </p>
                    <div className="mt-4">
                      <Link to="/shop">
                        <Button size="sm">Browse products</Button>
                      </Link>
                    </div>
                  </>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {wishlistItems.map(item => (
                      <Link
                        key={item.id}
                        to={`/product/${item.id}`}
                        className="group border border-slate-100 dark:border-slate-700 rounded-lg p-3 flex gap-3 hover:border-brand-200 dark:hover:border-brand-800 transition-colors"
                      >
                        <div className="w-20 h-20 rounded-lg bg-slate-50 dark:bg-slate-700 overflow-hidden flex-shrink-0">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                        <div className="flex-1 flex flex-col">
                          <p className="text-sm font-semibold text-slate-900 dark:text-white mb-1">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 capitalize">
                            {item.shape} · {item.category}
                          </p>
                          <p className="text-sm font-semibold text-brand-900 dark:text-brand-300 mt-auto">
                            ₹{item.price}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {showAccountDetails && (
              <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-900 dark:text-white">
                  <UserIcon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                  Account details
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                        <MapPin className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                        Saved addresses
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={openNewAddressForm}
                        className="dark:text-slate-300 dark:border-slate-600 dark:hover:bg-slate-700"
                      >
                        Add new
                      </Button>
                    </div>
                    <SavedAddressList
                      key={addressRefreshKey}
                      userId={user.id}
                      selectedId={undefined}
                      onSelect={() => { }}
                      onAddNew={openNewAddressForm}
                    />
                    {addressError && (
                      <p className="text-xs text-red-600 dark:text-red-400 mt-1">{addressError}</p>
                    )}
                    {addressSuccess && (
                      <p className="text-xs text-green-600 dark:text-green-400 mt-1">{addressSuccess}</p>
                    )}
                    {addressFormVisible && (
                      <div className="mt-4 space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                              Full Name
                            </label>
                            <input
                              type="text"
                              value={addressForm.name}
                              onChange={e => handleAddressFieldChange('name', e.target.value)}
                              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                              Phone
                            </label>
                            <input
                              type="tel"
                              value={addressForm.phone}
                              onChange={e =>
                                handleAddressFieldChange(
                                  'phone',
                                  e.target.value.replace(/\D/g, '').slice(0, 10)
                                )
                              }
                              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                            Street address
                          </label>
                          <input
                            type="text"
                            value={addressForm.street}
                            onChange={e => handleAddressFieldChange('street', e.target.value)}
                            className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                          />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                              City
                            </label>
                            <input
                              type="text"
                              value={addressForm.city}
                              onChange={e => handleAddressFieldChange('city', e.target.value)}
                              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                              State
                            </label>
                            <input
                              type="text"
                              value={addressForm.state}
                              onChange={e => handleAddressFieldChange('state', e.target.value)}
                              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                              PIN code
                            </label>
                            <input
                              type="tel"
                              value={addressForm.zip}
                              onChange={e =>
                                handleAddressFieldChange(
                                  'zip',
                                  e.target.value.replace(/\D/g, '').slice(0, 6)
                                )
                              }
                              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                            <input
                              type="checkbox"
                              checked={addressForm.isDefault}
                              onChange={e =>
                                setAddressForm(prev => ({
                                  ...prev,
                                  isDefault: e.target.checked
                                }))
                              }
                              className="h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-500 bg-white dark:bg-slate-700"
                            />
                            Set as default address
                          </label>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setAddressFormVisible(false);
                                setAddressError(null);
                                setAddressSuccess(null);
                              }}
                              className="dark:text-slate-300 dark:hover:bg-slate-700"
                            >
                              Cancel
                            </Button>
                            <Button
                              size="sm"
                              onClick={handleAddressSave}
                              loading={addressSaving}
                            >
                              Save address
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                    {!addressFormVisible && (
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                        Addresses added here or during checkout will appear in your saved list.
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 bg-white dark:bg-slate-800">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <UserIcon className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                          <div className="font-semibold text-slate-800 dark:text-white text-sm uppercase tracking-wide">
                            Profile info
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            if (editingProfile) {
                              setProfileForm({
                                age: user.age || '',
                                gender: user.gender || '',
                                dob: user.dob || ''
                              });
                            }
                            setEditingProfile(!editingProfile);
                            setProfileError(null);
                            setProfileMessage(null);
                          }}
                          className="dark:text-slate-300 dark:border-slate-600 dark:hover:bg-slate-700"
                        >
                          {editingProfile ? 'Cancel' : 'Edit'}
                        </Button>
                      </div>
                      {profileError && (
                        <p className="text-xs text-red-600 dark:text-red-400 mb-2">{profileError}</p>
                      )}
                      {profileMessage && (
                        <p className="text-xs text-green-600 dark:text-green-400 mb-2">{profileMessage}</p>
                      )}
                      {editingProfile ? (
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                              Date of Birth
                            </label>
                            <input
                              type="date"
                              value={profileForm.dob}
                              onChange={e => {
                                const newDob = e.target.value;
                                let newAge = '';
                                if (newDob) {
                                  const birthDate = new Date(newDob);
                                  const today = new Date();
                                  let age = today.getFullYear() - birthDate.getFullYear();
                                  const m = today.getMonth() - birthDate.getMonth();
                                  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                                    age--;
                                  }
                                  newAge = age.toString();
                                }
                                setProfileForm(prev => ({ ...prev, dob: newDob, age: newAge }));
                              }}
                              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                              Calculated Age
                            </label>
                            <input
                              type="text"
                              value={profileForm.age}
                              readOnly
                              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase mb-1">
                              Gender
                            </label>
                            <select
                              value={profileForm.gender}
                              onChange={e => handleProfileChange('gender', e.target.value)}
                              className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                            >
                              <option value="">Select</option>
                              <option value="Male">Male</option>
                              <option value="Female">Female</option>
                              <option value="Other">Other</option>
                            </select>
                          </div>
                          <div className="flex justify-end">
                            <Button
                              size="sm"
                              onClick={handleProfileSave}
                              loading={savingProfile}
                              className="px-5"
                            >
                              Save changes
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <dl className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                          <div className="flex justify-between">
                            <dt className="text-slate-500 dark:text-slate-400">Age</dt>
                            <dd className="font-medium">{profileForm.age || 'Not set'}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-slate-500 dark:text-slate-400">Gender</dt>
                            <dd className="font-medium">{profileForm.gender || 'Not set'}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-slate-500 dark:text-slate-400">Date of Birth</dt>
                            <dd className="font-medium">{profileForm.dob || 'Not set'}</dd>
                          </div>
                        </dl>
                      )}
                    </div>

                    <div className="border border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 flex flex-col justify-between bg-slate-50 dark:bg-slate-700/50">
                      <div className="flex items-center gap-2 mb-2">
                        <CreditCard className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                        <div className="font-semibold text-slate-800 dark:text-white text-sm uppercase tracking-wide">
                          Payment methods
                        </div>
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        Your payments are securely processed via Razorpay. We do not store full card details in your OptiStyle account yet.
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-3">
                        Saved payment methods and UPI IDs will be available in a future update.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700">
              <h3 className="font-bold text-lg mb-4 text-slate-900 dark:text-white">Recent Activity</h3>
              {loadingOrders ? (
                <p className="text-slate-500 dark:text-slate-400">Loading recent orders...</p>
              ) : recentOrders.length === 0 ? (
                <>
                  <p className="text-slate-500 dark:text-slate-400">No recent orders found.</p>
                  <div className="mt-6">
                    <Link to="/shop">
                      <Button>Start Shopping</Button>
                    </Link>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  {recentOrders.map(order => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between border border-slate-100 dark:border-slate-700 rounded-lg p-4 bg-white dark:bg-slate-800"
                    >
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 dark:bg-slate-700 rounded-full">
                          <Package className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 dark:text-white">
                            Order #{order.id}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Placed on {new Date(order.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          ₹{order.total}
                        </p>
                        <Link to={`/orders#order-${order.id}`} className="text-xs text-brand-600 dark:text-brand-400 mt-1 hover:underline block">View details</Link>
                      </div>
                    </div>
                  ))}
                  <div className="pt-2">
                    <Link to="/orders">
                      <Button variant="outline" size="sm" className="dark:text-slate-300 dark:border-slate-600 dark:hover:bg-slate-700">
                        View all orders
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
};
