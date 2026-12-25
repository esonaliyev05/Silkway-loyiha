import { useEffect, useRef, useState } from 'react';
import { FiCheck, FiCopy } from 'react-icons/fi';
import { copyText } from '../lib/copy';
import { useToastStore } from '../store/useToastStore';

const CopyButton = ({ value, label }) => {
  const [done, setDone] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await copyText(value);
      setDone(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setDone(false), 1500);
    } catch {
      useToastStore.getState().addToast('Nusxa olinmadi, qo‘lda belgilang', 'error');
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`${label}: ${value} — nusxa olish`}
      title={done ? 'Nusxa olindi' : `${label}dan nusxa olish`}
      className={`p-1.5 rounded-lg transition active:scale-90 ${done ? 'bg-emerald-50 text-emerald-600' : 'text-slate-400 hover:bg-slate-100 hover:text-brand-600'}`}
    >
      {done ? <FiCheck /> : <FiCopy />}
    </button>
  );
};

export default CopyButton;
