import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiUser,
  FiPackage,
  FiMapPin,
  FiLogOut,
  FiCheckCircle,
  FiMail,
  FiPhone,
  FiHome,
  FiShield,
  FiBell,
  FiCamera,
  FiTrash2,
  FiPlus,
  FiShoppingBag,
} from 'react-icons/fi';
import { useAuthStore } from '../store/useAuthStore';
import { useOrderStore } from '../store/useOrderStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useToastStore } from '../store/useToastStore';
import ProfileOrdersSkeleton from '../components/ProfileOrdersSkeleton';
import { fileToAvatar } from '../lib/image';

const Profile = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    user,
    updateProfile,
    logout,
    addresses,
    addAddress,
    setDefaultAddress,
    deleteAddress,
    changePassword,
    notifications,
    setNotifications,
  } = useAuthStore();
  const orders = useOrderStore((state) => state.orders);
  const favoriteItems = useFavoritesStore((state) => state.items);
  const addToast = useToastStore((state) => state.addToast);

  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    city: user?.city || 'Toshkent shahri',
    address: user?.address || '',
  });
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar || null);
  const [newAddress, setNewAddress] = useState({ title: '', city: 'Toshkent shahri', address: '' });
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });

  /** Serverga saqlaydi; true — muvaffaqiyatli */
  const save = async (action, message, type = 'success') => {
    setIsSaving(true);
    try {
      await action();
      if (message) addToast(message, type);
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        email: user.email || '',
        city: user.city || 'Toshkent shahri',
        address: user.address || '',
      });
      setAvatarUrl(user.avatar || null);
    }
  }, [user]);

  const getInitials = (name) => {
    if (!name) return 'SW';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    let avatar;
    try {
      avatar = await fileToAvatar(file);
    } catch {
      addToast(t('profile.invalidImage'), 'error');
      return;
    }
    save(() => updateProfile({ avatar }), 'Profil surati yangilandi');
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      addToast(t('auth.fillAll'), 'error');
      return;
    }
    save(() => updateProfile(formData), t('profile.saved'));
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddress.address.trim()) {
      addToast(t('auth.fillAll'), 'error');
      return;
    }
    if (!(await save(() => addAddress(newAddress), 'Yangi manzil qo‘shildi'))) return;
    setNewAddress({ title: '', city: 'Toshkent shahri', address: '' });
    setShowAddAddress(false);
  };

  const handleDefaultAddress = (id) => save(() => setDefaultAddress(id), 'Asosiy manzil belgilandi', 'info');
  const handleDeleteAddress = (id) => save(() => deleteAddress(id), 'Manzil o‘chirildi', 'info');

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwords.next || passwords.next.length < 6) {
      addToast(t('auth.passwordTooShort'), 'error');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      addToast(t('auth.passwordMismatch'), 'error');
      return;
    }
    if (await save(() => changePassword(passwords.current, passwords.next), 'Parol yangilandi')) {
      setPasswords({ current: '', next: '', confirm: '' });
    }
  };

  const handleLogout = () => {
    logout();
    addToast(t('auth.logoutSuccess'), 'info');
    navigate('/login');
  };

  return (
    <div className="bg-[#f8fafc] py-6 sm:py-10 font-sans min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Link to="/" className="hover:text-brand-500 transition-colors">
            {t('common.home')}
          </Link>
          <span>/</span>
          <span className="text-primary-900 font-semibold">{t('profile.title')}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-900 tracking-tight">
              {t('profile.title')}
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              Shaxsiy hisobingiz, yetkazib berish manzillari va xavfsizlik sozlamalari
            </p>
          </div>
          {['seller', 'customer'].includes(user?.role) && (
            <Link
              to="/seller"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary-900 hover:bg-primary-800 text-white text-xs font-bold rounded-xl transition self-start sm:self-auto"
            >
              <FiShoppingBag className="text-brand-400" />
              <span>{t(user.role === 'seller' ? 'nav.seller' : 'nav.becomeSeller')}</span>
            </Link>
          )}
        </div>

        {!user ? (
          <ProfileOrdersSkeleton type="profile" />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-card text-center space-y-4">
                <div className="relative inline-block mx-auto">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={user?.name}
                      className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-card mx-auto"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-primary-900 to-brand-500 text-white text-3xl font-black flex items-center justify-center mx-auto shadow-card">
                      {getInitials(user?.name)}
                    </div>
                  )}
                  <label className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-brand-500 hover:bg-brand-600 text-white flex items-center justify-center cursor-pointer shadow-md transition">
                    <FiCamera className="text-xs" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <h3 className="font-extrabold text-base text-primary-900">{user?.name || 'Mijoz'}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{user?.phone || user?.email}</p>
                  <div className="inline-flex items-center gap-1.5 mt-2.5 px-3 py-1 bg-brand-50 border border-brand-200/60 text-brand-600 text-[11px] font-bold rounded-full">
                    <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
                    <span>Silkway {user?.tier || 'Standard'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-100 text-center">
                  <Link
                    to="/orders"
                    className="bg-gray-50/80 hover:bg-orange-50/50 p-2.5 rounded-xl border border-gray-100 transition"
                  >
                    <p className="text-[10px] text-gray-400 font-semibold">{t('orders.title')}</p>
                    <p className="text-sm font-black text-primary-900 mt-0.5">{orders.length}</p>
                  </Link>
                  <Link
                    to="/favorites"
                    className="bg-gray-50/80 hover:bg-orange-50/50 p-2.5 rounded-xl border border-gray-100 transition"
                  >
                    <p className="text-[10px] text-gray-400 font-semibold">{t('favorites.title')}</p>
                    <p className="text-sm font-black text-brand-500 mt-0.5">{favoriteItems.length}</p>
                  </Link>
                  <Link
                    to="/tracking"
                    className="bg-gray-50/80 hover:bg-orange-50/50 p-2.5 rounded-xl border border-gray-100 transition"
                  >
                    <p className="text-[10px] text-gray-400 font-semibold">{t('orders.trackOrder')}</p>
                    <p className="text-sm font-black text-emerald-600 mt-0.5">Live</p>
                  </Link>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-3 border border-gray-100 shadow-card space-y-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition ${
                    activeTab === 'profile' ? 'bg-brand-50 text-brand-600 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FiUser className="text-base" />
                    <span>{t('profile.personalInfo')}</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('addresses')}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition ${
                    activeTab === 'addresses' ? 'bg-brand-50 text-brand-600 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FiMapPin className="text-base" />
                    <span>{t('checkout.deliveryAddress')}</span>
                  </div>
                  <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-bold">
                    {addresses.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('security')}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition ${
                    activeTab === 'security' ? 'bg-brand-50 text-brand-600 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FiShield className="text-base" />
                    <span>Xavfsizlik & Parol</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('notifications')}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition ${
                    activeTab === 'notifications' ? 'bg-brand-50 text-brand-600 font-bold' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <FiBell className="text-base" />
                    <span>Xabarnomalar</span>
                  </div>
                </button>

                <div className="pt-2 border-t border-gray-100 mt-2">
                  <Link
                    to="/orders"
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-gray-700 hover:bg-gray-50 transition"
                  >
                    <FiPackage className="text-base" />
                    <span>{t('orders.title')}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-red-600 hover:bg-red-50 transition text-left font-bold"
                  >
                    <FiLogOut className="text-base" />
                    <span>{t('nav.logout')}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-card">
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-base font-extrabold text-primary-900">
                      {t('profile.personalInfo')}
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Buyurtmalarni tezkor rasmiylashtirish uchun ma’lumotlaringizni to‘g‘ri kiriting
                    </p>
                  </div>

                  <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-bold text-gray-700 flex items-center gap-1.5">
                          <FiUser className="text-brand-500" />
                          <span>{t('checkout.fullName')}</span>
                        </label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-brand-500 outline-none transition"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-gray-700 flex items-center gap-1.5">
                          <FiPhone className="text-brand-500" />
                          <span>{t('checkout.phone')}</span>
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-brand-500 outline-none transition"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-gray-700 flex items-center gap-1.5">
                          <FiMail className="text-brand-500" />
                          <span>{t('auth.email')}</span>
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-brand-500 outline-none transition"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-bold text-gray-700 flex items-center gap-1.5">
                          <FiHome className="text-brand-500" />
                          <span>{t('checkout.city')}</span>
                        </label>
                        <input
                          type="text"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          className="w-full px-3.5 py-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-brand-500 outline-none transition"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-gray-700 flex items-center gap-1.5">
                        <FiMapPin className="text-brand-500" />
                        <span>{t('checkout.address')}</span>
                      </label>
                      <input
                        type="text"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-gray-50/80 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-brand-500 outline-none transition"
                      />
                    </div>

                    <div className="pt-3">
                      <button
                        type="submit"
                      disabled={isSaving}
                        className="btn-press px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl shadow-card transition flex items-center gap-2"
                      >
                        <FiCheckCircle />
                        <span>{t('profile.saveChanges')}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'addresses' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                    <div>
                      <h2 className="text-base font-extrabold text-primary-900">
                        {t('checkout.deliveryAddress')}
                      </h2>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Buyurtmalar jo‘natiladigan manzillarni boshqaring
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAddAddress(!showAddAddress)}
                      className="btn-press px-4 py-2 bg-brand-50 hover:bg-brand-100 text-brand-600 border border-brand-200/60 font-bold text-xs rounded-xl transition flex items-center gap-1.5 self-start sm:self-auto"
                    >
                      <FiPlus />
                      <span>Yangi manzil qo‘shish</span>
                    </button>
                  </div>

                  {showAddAddress && (
                    <form
                      onSubmit={handleAddAddress}
                      className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-3 text-xs"
                    >
                      <h3 className="font-bold text-primary-900">Yangi manzil kiritish</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Manzil nomi (masalan: Uy)"
                          value={newAddress.title}
                          onChange={(e) => setNewAddress({ ...newAddress, title: e.target.value })}
                          className="px-3.5 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:border-brand-500"
                        />
                        <input
                          type="text"
                          placeholder="Shahar / Viloyat"
                          value={newAddress.city}
                          onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                          className="px-3.5 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:border-brand-500"
                        />
                      </div>
                      <input
                        type="text"
                        placeholder="To‘liq ko‘cha, tuman va uy raqami"
                        value={newAddress.address}
                        onChange={(e) => setNewAddress({ ...newAddress, address: e.target.value })}
                        className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl outline-none focus:border-brand-500"
                      />
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="submit"
                      disabled={isSaving}
                          className="btn-press px-4 py-2 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition"
                        >
                          {t('common.save')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowAddAddress(false)}
                          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-xl transition"
                        >
                          {t('common.cancel')}
                        </button>
                      </div>
                    </form>
                  )}

                  {addresses.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                      Saqlangan manzillar mavjud emas.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {addresses.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl border border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-gray-200 transition"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-sm text-primary-900">{item.title}</h4>
                              {item.isDefault && (
                                <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold rounded-full">
                                  Asosiy
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-gray-600">{item.city}, {item.address}</p>
                          </div>

                          <div className="flex items-center gap-2 self-start sm:self-auto">
                            {!item.isDefault && (
                              <button
                                type="button"
                                onClick={() => handleDefaultAddress(item.id)}
                                className="btn-press text-xs font-semibold text-brand-600 hover:text-brand-700 px-2 py-1 rounded transition"
                              >
                                Asosiy qilish
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleDeleteAddress(item.id)}
                              className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition"
                              title={t('common.delete')}
                            >
                              <FiTrash2 className="text-xs" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-base font-extrabold text-primary-900">
                      Xavfsizlik va Parol
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Hisobingiz xavfsizligini ta’minlash uchun parolni yangilab turing
                    </p>
                  </div>

                  <form onSubmit={handlePasswordChange} className="space-y-4 text-xs max-w-md">
                    <div className="space-y-1.5">
                      <label className="font-bold text-gray-700">Hozirgi parol</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={passwords.current}
                        onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-brand-500 outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-gray-700">Yangi parol</label>
                      <input
                        type="password"
                        placeholder="Kamida 6 ta belgi"
                        value={passwords.next}
                        onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-brand-500 outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-bold text-gray-700">{t('auth.confirmPassword')}</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={passwords.confirm}
                        onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                        className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:bg-white focus:border-brand-500 outline-none"
                      />
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                      disabled={isSaving}
                        className="btn-press px-6 py-2.5 bg-primary-900 hover:bg-primary-800 text-white font-bold rounded-xl transition shadow-card"
                      >
                        {t('common.save')}
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-base font-extrabold text-primary-900">
                      Xabarnomalar sozlamasi
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Jo‘natmalaringiz holati haqida xabarnoma kanallarini boshqaring
                    </p>
                  </div>

                  <div className="space-y-4 text-xs">
                    {[
                      {
                        key: 'orderStatus',
                        title: 'Buyurtma holati o‘zgarganda (SMS)',
                        desc: 'Posilka omborga kelganda yoki kuryerga topshirilganda xabar yuboriladi',
                      },
                      {
                        key: 'telegramBot',
                        title: 'Telegram Bot xabarnomalari',
                        desc: 'Treking yangilanishlari Telegram orqali yuboriladi',
                      },
                      {
                        key: 'promoOffers',
                        title: 'Aksiyalar va chegirmalar',
                        desc: 'Eng qulay narxlar va maxsus chegirmalar haqida xabarlar',
                      },
                    ].map((opt) => (
                      <div key={opt.key} className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 bg-gray-50/50">
                        <div>
                          <h4 className="font-bold text-primary-900">{opt.title}</h4>
                          <p className="text-gray-500">{opt.desc}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={!!notifications[opt.key]}
                          onChange={(e) =>
                            save(() => setNotifications({ ...notifications, [opt.key]: e.target.checked }))
                          }
                          className="w-5 h-5 accent-brand-500 cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => addToast(t('profile.saved'), 'success')}
                      className="btn-press px-6 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl transition shadow-card text-xs"
                    >
                      {t('common.save')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
