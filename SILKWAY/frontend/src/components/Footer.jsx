import { Link } from 'react-router-dom';
import brandLogo from '../assets/icons/brand-logo.svg';
import { FiPhone, FiMail, FiMapPin, FiShield, FiTruck } from 'react-icons/fi';
import { FaTelegramPlane, FaInstagram, FaFacebookF, FaYoutube } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-primary-950 text-white font-sans mt-auto border-t border-primary-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10">
          {/* Brand Column */}
          <div className="sm:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <img src={brandLogo} alt="Silkway Express" className="w-10 h-10 object-contain rounded-xl" />
              <div className="flex flex-col leading-tight">
                <span className="text-white font-black text-[22px] tracking-tight">
                  SILKWAY
                </span>
                <span className="text-brand-400 font-bold text-[9px] tracking-[4px] uppercase">
                  EXPRESS
                </span>
              </div>
            </Link>
            <p className="text-gray-300 text-xs sm:text-sm max-w-sm leading-relaxed">
              {t('footer.tagline')}.
            </p>

            <div className="pt-1 text-xs text-gray-300 space-y-2">
              <a
                href="tel:+998712002026"
                className="flex items-center gap-2.5 hover:text-brand-400 transition-colors"
              >
                <FiPhone className="text-brand-500 text-base shrink-0" />
                <span>+998 71 200 20 26</span>
              </a>
              <a
                href="mailto:support@silkway.uz"
                className="flex items-center gap-2.5 hover:text-brand-400 transition-colors"
              >
                <FiMail className="text-brand-500 text-base shrink-0" />
                <span>support@silkway.uz</span>
              </a>
              <p className="flex items-center gap-2.5">
                <FiMapPin className="text-brand-500 text-base shrink-0" />
                <span>Toshkent sh., Amir Temur shoh ko‘chasi, 45-uy</span>
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <a
                href="https://t.me"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-primary-900 hover:bg-brand-500 text-gray-200 hover:text-white flex items-center justify-center transition"
                aria-label="Telegram"
              >
                <FaTelegramPlane className="text-sm" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-primary-900 hover:bg-brand-500 text-gray-200 hover:text-white flex items-center justify-center transition"
                aria-label="Instagram"
              >
                <FaInstagram className="text-sm" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-primary-900 hover:bg-brand-500 text-gray-200 hover:text-white flex items-center justify-center transition"
                aria-label="Facebook"
              >
                <FaFacebookF className="text-sm" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                className="w-9 h-9 rounded-xl bg-primary-900 hover:bg-brand-500 text-gray-200 hover:text-white flex items-center justify-center transition"
                aria-label="YouTube"
              >
                <FaYoutube className="text-sm" />
              </a>
            </div>
          </div>

          {/* Column 1: Catalog */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs sm:text-sm uppercase tracking-wider">
              {t('catalog.title')}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-gray-300">
              <li>
                <Link to="/catalog" className="hover:text-brand-400 transition-colors">
                  {t('catalog.allCategories')}
                </Link>
              </li>
              <li>
                <Link to="/catalog?inStock=true" className="hover:text-brand-400 transition-colors">
                  {t('nav.warehouseCatalog')}
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-brand-400 transition-colors">
                  {t('nav.favorites')}
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-brand-400 transition-colors">
                  {t('nav.cart')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Account */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs sm:text-sm uppercase tracking-wider">
              {t('nav.cabinet')}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-gray-300">
              <li>
                <Link to="/profile" className="hover:text-brand-400 transition-colors">
                  {t('profile.title')}
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-brand-400 transition-colors">
                  {t('orders.title')}
                </Link>
              </li>
              <li>
                <Link to="/tracking" className="hover:text-brand-400 transition-colors">
                  {t('nav.trackPackage')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-brand-400 transition-colors">
                  {t('nav.login')} / {t('nav.register')}
                </Link>
              </li>
              <li>
                <Link to="/seller" className="hover:text-brand-400 transition-colors">
                  {t('nav.becomeSeller')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Help & Guarantees */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs sm:text-sm uppercase tracking-wider">
              {t('footer.help')}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-gray-300">
              <li>
                <Link to="/about" className="hover:text-brand-400 transition-colors">
                  {t('footer.faq')}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-brand-400 transition-colors">
                  {t('footer.shipping')}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-brand-400 transition-colors">
                  {t('footer.returns')}
                </Link>
              </li>
              <li>
                <Link to="/tracking" className="hover:text-brand-400 transition-colors">
                  {t('footer.tracking')}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Accepted Payment Methods & Security Strip */}
        <div className="mt-10 pt-6 border-t border-primary-900/80 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-gray-400 font-semibold">Qabul qilinadigan to‘lovlar:</span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 bg-primary-900 border border-primary-800 rounded text-[11px] font-bold text-[#00cccc]">
                PAYME
              </span>
              <span className="px-2 py-0.5 bg-primary-900 border border-primary-800 rounded text-[11px] font-bold text-[#0088ff]">
                CLICK
              </span>
              <span className="px-2 py-0.5 bg-primary-900 border border-primary-800 rounded text-[11px] font-bold text-[#7000ff]">
                UZUM
              </span>
              <span className="px-2 py-0.5 bg-primary-900 border border-primary-800 rounded text-[11px] font-bold text-gray-200">
                HUMO / UZCARD
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-gray-300">
            <span className="flex items-center gap-1.5">
              <FiTruck className="text-brand-500" />
              <span>{t('footer.deliveryTime')}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <FiShield className="text-brand-500" />
              <span>100% Sug‘urta</span>
            </span>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className="mt-6 pt-6 border-t border-primary-900/60 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-3 text-center sm:text-left">
          <p>© {new Date().getFullYear()} SILKWAY EXPRESS. {t('footer.rights')}.</p>
          <p className="text-[11px] text-gray-500">
            O‘zbekiston Respublikasi qonunchiligiga muvofiq rasmiy kuryerlik xizmati
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
