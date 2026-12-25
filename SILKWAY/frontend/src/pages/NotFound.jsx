import { Link } from 'react-router-dom';
import brandLogo from '../assets/icons/brand-logo.svg';
import { FiCompass, FiTruck, FiHome } from 'react-icons/fi';

const NotFound = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#f8fafc] font-sans">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 shadow-card border border-gray-100 text-center space-y-6">
        <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-tr from-brand-50 to-orange-100 text-brand-500 shadow-inner mx-auto">
          <img src={brandLogo} alt="Silkway Express" className="w-14 h-14 object-contain" />
          <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-brand-500 text-white text-[11px] font-black flex items-center justify-center shadow">
            !
          </span>
        </div>

        <div className="space-y-2">
          <span className="text-6xl font-black text-primary-900 tracking-tight block">
            404
          </span>
          <h1 className="text-xl font-extrabold text-primary-900">
            Sahifa topilmadi
          </h1>
          <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
            Siz qidirayotgan sahifa mavjud emas, manzili o‘zgargan yoki vaqtincha ko‘chirilgan bo‘lishi mumkin.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs font-semibold pt-2">
          <Link
            to="/catalog"
            className="p-3 bg-gray-50 hover:bg-orange-50/60 rounded-xl text-primary-900 border border-gray-100 flex items-center justify-center gap-2 transition"
          >
            <FiCompass className="text-brand-500" />
            <span>Katalog</span>
          </Link>
          <Link
            to="/tracking"
            className="p-3 bg-gray-50 hover:bg-orange-50/60 rounded-xl text-primary-900 border border-gray-100 flex items-center justify-center gap-2 transition"
          >
            <FiTruck className="text-brand-500" />
            <span>Kuzatish</span>
          </Link>
        </div>

        <div>
          <Link
            to="/"
            className="btn-press inline-flex items-center justify-center gap-2 w-full py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-card transition"
          >
            <FiHome />
            <span>Bosh sahifaga qaytish</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
