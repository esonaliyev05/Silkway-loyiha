import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useTranslation } from 'react-i18next';
import { useToastStore } from '../store/useToastStore';
import { FiPhone, FiLock, FiEye, FiEyeOff, FiUser, FiArrowRight } from 'react-icons/fi';

const Register = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register, isLoading } = useAuthStore();
  const addToast = useToastStore((s) => s.addToast);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.firstName.trim()) errors.firstName = t('auth.fillAll');
    if (!formData.lastName.trim()) errors.lastName = t('auth.fillAll');
    const digits = formData.phone.replace(/\D/g, '');
    if (!formData.phone.trim() || digits.length < 9) {
      errors.phone = t('auth.invalidPhone');
    }
    if (!formData.password || formData.password.length < 6) {
      errors.password = t('auth.passwordTooShort');
    }
    if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = t('auth.passwordMismatch');
    }
    if (!formData.agreeTerms) {
      setErrorMsg(t('auth.agreeTerms'));
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0 && formData.agreeTerms;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validate()) return;

    const res = await register(formData);
    if (res.success) {
      addToast(t('auth.registerSuccess'), 'success');
      navigate('/profile');
    } else {
      setErrorMsg(res.error || t('common.error'));
    }
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-9 shadow-subtle border border-slate-200/80 space-y-6">
      <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl text-xs font-bold text-center">
        <Link
          to="/login"
          className="py-2.5 rounded-xl text-slate-500 hover:text-slate-900 transition"
        >
          {t('auth.loginBtn')}
        </Link>
        <span className="py-2.5 rounded-xl bg-white text-primary-900 shadow-xs cursor-default">
          {t('auth.registerTitle')}
        </span>
      </div>

      <div className="text-center space-y-1">
        <h2 className="text-xl sm:text-2xl font-extrabold text-primary-900 tracking-tight">
          {t('auth.registerTitle')}
        </h2>
        <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
          {t('auth.registerDesc')}
        </p>
      </div>

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <label className="font-bold text-slate-700">{t('auth.firstName')} *</label>
            <div className="relative flex items-center">
              <FiUser className="absolute left-3 text-slate-400 text-sm" />
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Ali"
                required
                className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-slate-800 focus:bg-white outline-none transition ${
                  fieldErrors.firstName ? 'border-rose-400' : 'border-slate-200 focus:border-brand-500'
                }`}
              />
            </div>
            {fieldErrors.firstName && <p className="text-[11px] text-rose-600 font-semibold">{fieldErrors.firstName}</p>}
          </div>

          <div className="space-y-1">
            <label className="font-bold text-slate-700">{t('auth.lastName')} *</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              placeholder="Valiyev"
              required
              className={`w-full px-3 py-2.5 bg-slate-50 border rounded-xl text-slate-800 focus:bg-white outline-none transition ${
                fieldErrors.lastName ? 'border-rose-400' : 'border-slate-200 focus:border-brand-500'
              }`}
            />
            {fieldErrors.lastName && <p className="text-[11px] text-rose-600 font-semibold">{fieldErrors.lastName}</p>}
          </div>
        </div>

        <div className="space-y-1 text-xs">
          <label className="font-bold text-slate-700">{t('checkout.phone')} *</label>
          <div className="relative flex items-center">
            <FiPhone className="absolute left-3 text-slate-400 text-sm" />
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+998 90 123 45 67"
              required
              className={`w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-slate-800 focus:bg-white outline-none transition ${
                fieldErrors.phone ? 'border-rose-400' : 'border-slate-200 focus:border-brand-500'
              }`}
            />
          </div>
          {fieldErrors.phone && <p className="text-[11px] text-rose-600 font-semibold">{fieldErrors.phone}</p>}
        </div>

        <div className="space-y-1 text-xs">
          <label className="font-bold text-slate-700">{t('auth.password')} *</label>
          <div className="relative flex items-center">
            <FiLock className="absolute left-3 text-slate-400 text-sm" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Kamida 6 ta belgi"
              required
              className={`w-full pl-9 pr-10 py-2.5 bg-slate-50 border rounded-xl text-slate-800 focus:bg-white outline-none transition ${
                fieldErrors.password ? 'border-rose-400' : 'border-slate-200 focus:border-brand-500'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
              className="absolute right-3 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {fieldErrors.password && <p className="text-[11px] text-rose-600 font-semibold">{fieldErrors.password}</p>}
        </div>

        <div className="space-y-1 text-xs">
          <label className="font-bold text-slate-700">{t('auth.confirmPassword')} *</label>
          <div className="relative flex items-center">
            <FiLock className="absolute left-3 text-slate-400 text-sm" />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Parolni qaytadan kiriting"
              required
              className={`w-full pl-9 pr-10 py-2.5 bg-slate-50 border rounded-xl text-slate-800 focus:bg-white outline-none transition ${
                fieldErrors.confirmPassword ? 'border-rose-400' : 'border-slate-200 focus:border-brand-500'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              aria-label="Toggle confirm password visibility"
              className="absolute right-3 text-slate-400 hover:text-slate-600"
            >
              {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {fieldErrors.confirmPassword && (
            <p className="text-[11px] text-rose-600 font-semibold">{fieldErrors.confirmPassword}</p>
          )}
        </div>

        <div className="pt-1">
          <label className="flex items-start gap-2 cursor-pointer text-xs text-slate-600 leading-snug">
            <input
              type="checkbox"
              name="agreeTerms"
              checked={formData.agreeTerms}
              onChange={handleChange}
              className="mt-0.5 rounded text-brand-500 focus:ring-brand-500 border-slate-300"
            />
            <span>{t('auth.agreeTerms')}</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-xs sm:text-sm rounded-xl transition shadow-md flex items-center justify-center gap-2 mt-2 btn-press disabled:opacity-70"
        >
          {isLoading ? (
            <span>{t('common.loading')}</span>
          ) : (
            <>
              <span>{t('auth.registerBtn')}</span>
              <FiArrowRight />
            </>
          )}
        </button>
      </form>

      <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
        <span>{t('auth.haveAccount')} </span>
        <Link to="/login" className="text-brand-600 hover:text-brand-700 font-extrabold transition">
          {t('auth.loginBtn')}
        </Link>
      </div>
    </div>
  );
};

export default Register;
