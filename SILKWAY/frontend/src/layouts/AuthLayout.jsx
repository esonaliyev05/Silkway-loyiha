import { Outlet, Link } from 'react-router-dom';
import brandLogo from '../assets/icons/brand-logo.svg';
import { useTranslation } from 'react-i18next';
import { FiArrowLeft, FiShield, FiTruck } from 'react-icons/fi';
import { useLanguages } from '../hooks/useLanguages';
import { ToastContainer } from '../components/ToastContainer';

const AuthLayout = () => {
  const { t } = useTranslation();
  const { languages, activeLang, changeLanguage } = useLanguages();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between font-sans">
      <header className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-5 flex items-center justify-between border-b border-slate-200/60 bg-white">
        <Link to="/" className="flex items-center gap-2.5 group">
          <img
            src={brandLogo}
            alt="Silkway"
            className="w-9 h-9 object-contain rounded-xl shadow-xs group-hover:scale-105 transition-transform"
          />
          <div className="flex flex-col leading-none">
            <span className="font-extrabold text-lg tracking-tight text-primary-900 group-hover:text-brand-600 transition-colors">
              SILKWAY
            </span>
            <span className="text-[8px] font-bold text-brand-500 tracking-[3px] uppercase mt-0.5">
              EXPRESS
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1 bg-slate-100 px-2 py-1 rounded-xl text-xs font-bold text-slate-600">
            {languages.map(({ code, short }) => (
              <button
                key={code}
                type="button"
                onClick={() => changeLanguage(code)}
                className={`px-2 py-0.5 rounded-lg transition ${
                  activeLang === code ? 'bg-white text-brand-600 shadow-xs font-black' : 'hover:text-slate-900'
                }`}
              >
                {short}
              </button>
            ))}
          </div>

          <Link
            to="/"
            className="flex items-center gap-1.5 text-slate-600 hover:text-slate-900 transition px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold"
          >
            <FiArrowLeft />
            <span>{t('auth.backToHome')}</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <Outlet />
      </main>

      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-4 text-center text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-slate-200/60">
        <p>© {new Date().getFullYear()} SILKWAY EXPRESS. {t('auth.footer')}</p>
        <div className="flex items-center gap-4 text-slate-500 font-medium">
          <span className="flex items-center gap-1">
            <FiTruck className="text-brand-500" /> {t('footer.deliveryTime')}
          </span>
          <span className="flex items-center gap-1">
            <FiShield className="text-emerald-500" /> 100% Sug‘urtalangan
          </span>
        </div>
      </footer>

      <ToastContainer />
    </div>
  );
};

export default AuthLayout;
