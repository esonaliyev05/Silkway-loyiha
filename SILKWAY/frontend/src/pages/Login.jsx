import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useTranslation } from 'react-i18next';
import { useToastStore } from '../store/useToastStore';
import { FiPhone, FiLock, FiEye, FiEyeOff, FiArrowRight, FiShield, FiInfo } from 'react-icons/fi';

const Login = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuthStore();
  const addToast = useToastStore((s) => s.addToast);

  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotInfo, setShowForgotInfo] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const redirectPath = location.state?.from?.pathname || '/profile';

  const validate = () => {
    const errors = {};
    const digits = phone.replace(/\D/g, '');
    if (!phone.trim() || digits.length < 9) {
      errors.phone = t('auth.invalidPhone');
    }
    if (!password.trim() || password.length < 6) {
      errors.password = t('auth.passwordTooShort');
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validate()) return;

    const res = await login(phone, password, rememberMe);
    if (res.success) {
      addToast(t('auth.loginSuccess'), 'success');
      navigate(res.user.role === 'seller' && !location.state?.from ? '/seller' : redirectPath, { replace: true });
    } else {
      setErrorMsg(res.error || t('common.error'));
    }
  };

  const fillDemo = (demoPhone, demoPass) => {
    setPhone(demoPhone);
    setPassword(demoPass);
    setFieldErrors({});
    setErrorMsg('');
  };

  return (
    <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-9 shadow-subtle border border-slate-200/80 space-y-6">
      {/* Tabs */}
      <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl text-xs font-bold text-center">
        <span className="py-2.5 rounded-xl bg-white text-primary-900 shadow-xs cursor-default">
          {t('auth.loginBtn')}
        </span>
        <Link
          to="/register"
          className="py-2.5 rounded-xl text-slate-500 hover:text-slate-900 transition"
        >
          {t('auth.registerTitle')}
        </Link>
      </div>

      {/* Title */}
      <div className="text-center space-y-1">
        <h2 className="text-xl sm:text-2xl font-extrabold text-primary-900 tracking-tight">
          {t('auth.welcomeBack')}
        </h2>
        <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
          {t('auth.loginDesc')}
        </p>
      </div>

      {/* Demo hisoblar: faqat development rejimida */}
      {import.meta.env.DEV && <div className="p-3 bg-brand-50 border border-brand-100 rounded-xl text-xs text-brand-900 space-y-2">
        <p className="font-extrabold flex items-center gap-1.5 text-brand-700">
          <FiShield /> Demo hisoblar (development):
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fillDemo('+998 90 123 45 67', 'password123')}
            className="px-2.5 py-1 bg-white border border-brand-200 rounded-lg text-[11px] font-bold text-slate-700 hover:border-brand-400 transition"
          >
            Mijoz: +998 90 123 45 67
          </button>
          <button
            type="button"
            onClick={() => fillDemo('+998 90 222 33 44', 'seller123')}
            className="px-2.5 py-1 bg-white border border-brand-200 rounded-lg text-[11px] font-bold text-slate-700 hover:border-brand-400 transition"
          >
            Sotuvchi: +998 90 222 33 44
          </button>
        </div>
      </div>}

      {errorMsg && (
        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5 text-xs">
          <label className="font-bold text-slate-700">{t('checkout.phone')}</label>
          <div className="relative flex items-center">
            <FiPhone className="absolute left-3.5 text-slate-400 text-sm" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (fieldErrors.phone) setFieldErrors({ ...fieldErrors, phone: '' });
              }}
              placeholder="+998 90 123 45 67"
              required
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-800 focus:bg-white outline-none transition ${
                fieldErrors.phone ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-brand-500'
              }`}
            />
          </div>
          {fieldErrors.phone && <p className="text-[11px] text-rose-600 font-semibold">{fieldErrors.phone}</p>}
        </div>

        <div className="space-y-1.5 text-xs">
          <label className="font-bold text-slate-700">{t('auth.password')}</label>
          <div className="relative flex items-center">
            <FiLock className="absolute left-3.5 text-slate-400 text-sm" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
              }}
              placeholder="••••••••"
              required
              className={`w-full pl-10 pr-10 py-2.5 bg-slate-50 border rounded-xl text-slate-800 focus:bg-white outline-none transition ${
                fieldErrors.password ? 'border-rose-400 focus:border-rose-500' : 'border-slate-200 focus:border-brand-500'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label="Toggle password visibility"
              className="absolute right-3.5 text-slate-400 hover:text-slate-600"
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {fieldErrors.password && <p className="text-[11px] text-rose-600 font-semibold">{fieldErrors.password}</p>}
        </div>

        <div className="flex items-center justify-between text-xs pt-0.5">
          <label className="flex items-center gap-2 cursor-pointer text-slate-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded text-brand-500 focus:ring-brand-500 border-slate-300"
            />
            <span>{t('auth.rememberMe')}</span>
          </label>
          <button
            type="button"
            onClick={() => setShowForgotInfo(!showForgotInfo)}
            className="text-brand-600 hover:text-brand-700 font-bold transition"
          >
            {t('auth.forgotPassword')}
          </button>
        </div>

        {showForgotInfo && (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600 flex items-start gap-2">
            <FiInfo className="text-brand-500 shrink-0 mt-0.5" />
            <span>{t('auth.forgotNotice')}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-xs sm:text-sm rounded-xl transition shadow-md flex items-center justify-center gap-2 mt-2 btn-press disabled:opacity-70"
        >
          {isLoading ? (
            <span>{t('common.loading')}</span>
          ) : (
            <>
              <span>{t('auth.loginBtn')}</span>
              <FiArrowRight />
            </>
          )}
        </button>
      </form>

      <div className="pt-2 text-center text-xs text-slate-500 border-t border-slate-100">
        <span>{t('auth.noAccount')} </span>
        <Link to="/register" className="text-brand-600 hover:text-brand-700 font-extrabold transition">
          {t('auth.registerBtn')}
        </Link>
      </div>
    </div>
  );
};

export default Login;
