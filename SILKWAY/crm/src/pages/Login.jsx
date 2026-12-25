import { useState } from 'react';
import { FiShield } from 'react-icons/fi';
import Field from '../components/Field';
import { input, primaryButton } from '../lib/ui';
import { useAuthStore } from '../store/useAuthStore';

const DEMO = [
  { label: 'Boss', phone: '+998 90 000 00 00', password: 'admin123' },
  { label: 'Menejer', phone: '+998 90 111 22 33', password: 'manager123' },
];

const Login = () => {
  const login = useAuthStore((s) => s.login);
  const [form, setForm] = useState({ phone: '', password: '' });
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(form.phone, form.password, remember);
    } catch (err) {
      setError(err.message);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-primary-900 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm bg-white rounded-3xl p-7 space-y-5 text-xs">
        <div className="flex items-center gap-3">
          <img src="/brand-logo.svg" alt="" className="w-11 h-11 rounded-xl" />
          <div>
            <h1 className="text-xl font-extrabold text-primary-900">SILKWAY CRM</h1>
            <p className="text-slate-500">Menejer va boss uchun</p>
          </div>
        </div>

        {/* Demo hisoblar: faqat development rejimida */}
        {import.meta.env.DEV && (
          <div className="p-3 bg-brand-50 border border-brand-100 rounded-xl space-y-2">
            <p className="font-extrabold flex items-center gap-1.5 text-brand-700"><FiShield /> Demo hisoblar</p>
            <div className="flex gap-2">
              {DEMO.map(({ label, ...data }) => (
                <button key={label} type="button" onClick={() => setForm(data)} className="px-3 py-1.5 bg-white border border-brand-200 rounded-lg font-bold text-slate-700">
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
        {error && <p role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl font-semibold">{error}</p>}

        <Field label="Telefon">
          <input required type="tel" autoComplete="username" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+998 90 123 45 67" className={input} />
        </Field>
        <Field label="Parol">
          <input required type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={input} />
        </Field>
        <label className="flex items-center gap-2 text-slate-600">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="w-4 h-4 accent-brand-500" />
          Eslab qolish
        </label>
        <button type="submit" disabled={isLoading} className={`${primaryButton} w-full py-3`}>{isLoading ? 'Kirilmoqda...' : 'Kirish'}</button>
      </form>
    </div>
  );
};

export default Login;
