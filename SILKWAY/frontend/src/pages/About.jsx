import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import {
  FiPackage,
  FiTruck,
  FiShield,
  FiCheckCircle,
  FiClock,
  FiPhone,
  FiMapPin,
  FiArrowRight,
  FiChevronDown,
  FiCompass,
  FiAward,
  FiLayers,
} from 'react-icons/fi';
import { FaTelegramPlane, FaCheck } from 'react-icons/fa';
import { deliveryService } from '../services/shopService';

const STEP_ICONS = [FiCompass, FiCheckCircle, FiPhone, FiLayers, FiTruck];
const GUARANTEE_STYLES = [
  { icon: FiPackage, color: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
  { icon: FiAward, color: 'bg-brand-50 text-brand-500 border-brand-100' },
  { icon: FiShield, color: 'bg-blue-50 text-blue-600 border-blue-100' },
  { icon: FiClock, color: 'bg-purple-50 text-purple-600 border-purple-100' },
];

const About = () => {
  const { t } = useTranslation();
  const [openFaq, setOpenFaq] = useState(0);
  const { data: warehouses = [] } = useQuery({ queryKey: ['warehouses'], queryFn: deliveryService.getWarehouses });
  const [stats, steps, guarantees, faqs] = ['stats', 'steps', 'guarantees', 'faqs'].map((key) =>
    t(`aboutPage.${key}`, { returnObjects: true })
  );

  return (
    <div className="bg-[#f8fafc] pb-16 font-sans">
      <section className="bg-primary-900 text-white pt-10 pb-16 relative overflow-hidden border-b border-primary-800">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(255,102,0,0.15),rgba(255,255,255,0))]" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/30 text-brand-400 text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
              <span>{t('aboutPage.badge')}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {t('aboutPage.title')}
            </h1>

            <p className="text-sm sm:text-base text-gray-300 leading-relaxed max-w-2xl">
              {t('aboutPage.intro')}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/catalog"
                className="btn-press inline-flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-card transition"
              >
                <span>{t('aboutPage.toCatalog')}</span>
                <FiArrowRight />
              </Link>
              <Link
                to="/tracking"
                className="btn-press inline-flex items-center gap-2 px-6 py-3 bg-primary-800 hover:bg-primary-700 text-gray-200 font-semibold text-xs rounded-xl border border-primary-700 transition"
              >
                <FiClock />
                <span>{t('nav.trackPackage')}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {stats.map((s, idx) => (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-gray-100 shadow-card text-center flex flex-col justify-center items-center hover:shadow-card-hover transition-shadow"
            >
              <p className="text-2xl sm:text-3xl font-black text-brand-500 tracking-tight">{s.value}</p>
              <p className="text-xs font-bold text-primary-900 mt-1">{s.label}</p>
              <p className="text-[11px] text-gray-400 mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="text-center max-w-2xl mx-auto space-y-2 mb-10">
          <span className="text-xs font-bold text-brand-500 uppercase tracking-wider">{t('aboutPage.stepsKicker')}</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-primary-900">
            {t('home.howTitle')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {steps.map((st, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <div
                key={i}
                className="bg-white rounded-2xl p-5 border border-gray-100 shadow-subtle flex flex-col justify-between hover:border-brand-200 hover:shadow-card transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-brand-500 bg-brand-50 px-2.5 py-1 rounded-lg">
                      0{i + 1}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-800 flex items-center justify-center text-lg">
                    <Icon />
                  </div>
                  <h3 className="font-bold text-sm text-primary-900 leading-snug">{st.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{st.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {guarantees.map((g, i) => {
            const { icon: Icon, color } = GUARANTEE_STYLES[i];
            return (
              <div
                key={i}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-subtle hover:shadow-card transition flex flex-col justify-between space-y-3"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl border ${color}`}>
                  <Icon />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-primary-900 mb-1.5">{g.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{g.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="bg-gradient-to-br from-primary-900 to-primary-950 text-white rounded-3xl p-6 sm:p-10 border border-primary-800 shadow-card">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold text-brand-400 uppercase tracking-wider">{t('aboutPage.networkKicker')}</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {t('aboutPage.networkTitle')}
              </h2>
              <div className="space-y-2 pt-2">
                {warehouses.map((w) => (
                  <div key={w.id} className="flex items-start gap-2.5 text-xs text-gray-300">
                    <FaCheck className="text-brand-500 shrink-0 mt-0.5" />
                    <span><strong>{w.name}:</strong> {[w.city, w.address].filter(Boolean).join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="bg-primary-800/80 p-5 rounded-2xl border border-primary-700/60 space-y-2">
                <div className="flex items-center gap-2 text-brand-400 text-xs font-bold">
                  <FiMapPin />
                  <span>{t('aboutPage.office')}</span>
                </div>
                <p className="text-xs text-gray-300">Amir Temur shoh ko‘chasi, 45-uy</p>
                <p className="text-xs font-semibold text-white">+998 71 200 20 26</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="text-center space-y-2 mb-8">
          <span className="text-xs font-bold text-brand-500 uppercase tracking-wider">{t('aboutPage.faqKicker')}</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-primary-900">
            {t('footer.faq')}
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-100 shadow-subtle overflow-hidden transition"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-xs sm:text-sm text-primary-900 hover:text-brand-500 transition-colors"
                >
                  <span>{faq.q}</span>
                  <FiChevronDown
                    className={`text-base text-gray-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'transform rotate-180 text-brand-500' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs text-gray-600 leading-relaxed border-t border-gray-50 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-100 shadow-card flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-2">
            <h3 className="text-xl sm:text-2xl font-extrabold text-primary-900">
              {t('aboutPage.helpTitle')}
            </h3>
            <p className="text-xs sm:text-sm text-gray-500 max-w-lg">
              {t('aboutPage.helpDesc')}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
            <a
              href="https://t.me"
              target="_blank"
              rel="noreferrer"
              className="btn-press px-5 py-3 bg-[#229ED9] hover:bg-[#1E88C7] text-white font-bold text-xs rounded-xl shadow-card transition flex items-center gap-2"
            >
              <FaTelegramPlane />
              <span>Telegram</span>
            </a>
            <a
              href="tel:+998712002026"
              className="btn-press px-5 py-3 bg-primary-900 hover:bg-primary-800 text-white font-bold text-xs rounded-xl shadow-card transition flex items-center gap-2"
            >
              <FiPhone />
              <span>+998 71 200 20 26</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
