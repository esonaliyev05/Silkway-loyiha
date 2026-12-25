import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FiChevronLeft, FiLink, FiLoader, FiStar, FiTrash2, FiUploadCloud } from 'react-icons/fi';
import { input, plainButton } from '../../lib/ui';
import { uploadService } from '../../services/uploadService';
import { useToastStore } from '../../store/useToastStore';
import SafeImage from '../SafeImage';

const MAX = 20;
const PER_REQUEST = 8;

/** Mahsulot rasmlari: fayl tanlash yoki sudrab tashlash, havola qo'shish, tartibini o'zgartirish. onChange(yangilash funksiyasi) */
const ImageUploader = ({ images, onChange, onBusy }) => {
  const { t } = useTranslation();
  const picker = useRef(null);
  const addToast = useToastStore((s) => s.addToast);
  const [pending, setPending] = useState([]); // yuklanayotgan fayllarning vaqtinchalik ko'rinishi
  const [isOver, setIsOver] = useState(false);
  const [link, setLink] = useState(null);

  const add = (urls) => onChange((current) => [...new Set([...current, ...urls])].slice(0, MAX));

  const upload = async (list) => {
    const files = [...list].filter((file) => file.type.startsWith('image/')).slice(0, MAX - images.length);
    if (!files.length) return;
    const previews = files.map((file) => URL.createObjectURL(file));
    setPending(previews);
    onBusy(true);
    try {
      for (let i = 0; i < files.length; i += PER_REQUEST) add(await uploadService.images(files.slice(i, i + PER_REQUEST)));
    } catch (error) {
      addToast(error.message, 'error', 6000);
    } finally {
      previews.forEach((url) => URL.revokeObjectURL(url));
      setPending([]);
      onBusy(false);
    }
  };
  const addLink = () => {
    if (link.trim()) add([link.trim()]);
    setLink(null);
  };
  const toFront = (i) => onChange((current) => [current[i], ...current.filter((_, n) => n !== i)]);
  const moveLeft = (i) => onChange((current) => current.map((url, n) => (n === i - 1 ? current[i] : n === i ? current[i - 1] : url)));
  const action = 'p-1.5 rounded-lg bg-white/95 text-slate-700 shadow hover:text-brand-600';

  return (
    <div className="space-y-2">
      <p className="font-bold text-slate-700">{t('seller.images')} <span className="font-medium text-slate-400">({t('seller.imagesHint')})</span></p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsOver(true);
        }}
        onDragLeave={() => setIsOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsOver(false);
          upload(e.dataTransfer.files);
        }}
        className={`grid grid-cols-3 sm:grid-cols-5 gap-2 p-2 rounded-2xl border-2 border-dashed transition ${isOver ? 'border-brand-500 bg-brand-50' : 'border-slate-200'}`}
      >
        {images.map((url, i) => (
          <div key={url} className="group relative aspect-square rounded-xl overflow-hidden border border-slate-200">
            <SafeImage src={url} alt={`${t('seller.images')} ${i + 1}`} className="w-full h-full object-cover" />
            {i === 0 && <span className="absolute left-1.5 top-1.5 px-1.5 py-0.5 rounded bg-brand-500 text-white text-[10px] font-bold">{t('seller.mainImage')}</span>}
            <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between text-xs sm:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity">
              <span className="flex gap-1">
                {i > 0 && <button type="button" onClick={() => toFront(i)} aria-label={`${t('seller.makeMain')} ${i + 1}`} title={t('seller.makeMain')} className={action}><FiStar /></button>}
                {i > 1 && <button type="button" onClick={() => moveLeft(i)} aria-label={`${t('seller.moveLeft')} ${i + 1}`} title={t('seller.moveLeft')} className={action}><FiChevronLeft /></button>}
              </span>
              <button type="button" onClick={() => onChange((current) => current.filter((v) => v !== url))} aria-label={`${t('common.delete')} ${i + 1}`} title={t('common.delete')} className={action}><FiTrash2 /></button>
            </div>
          </div>
        ))}
        {pending.map((url) => (
          <div key={url} className="relative aspect-square rounded-xl overflow-hidden border border-slate-200">
            <img src={url} alt="" className="w-full h-full object-cover opacity-40" />
            <FiLoader className="absolute inset-0 m-auto text-2xl text-brand-600 animate-spin" />
          </div>
        ))}
        {images.length < MAX && (
          <button
            type="button"
            disabled={pending.length > 0}
            onClick={() => picker.current.click()}
            className="aspect-square rounded-xl bg-slate-50 hover:bg-brand-50 text-slate-500 hover:text-brand-600 flex flex-col items-center justify-center gap-1 font-bold text-[11px] text-center disabled:opacity-60"
          >
            <FiUploadCloud className="text-xl" /> {t('seller.uploadImage')}
          </button>
        )}
      </div>
      <input
        ref={picker}
        type="file"
        multiple
        accept="image/*"
        aria-label={t('seller.uploadImage')}
        className="hidden"
        onChange={(e) => {
          upload(e.target.files);
          e.target.value = '';
        }}
      />
      {link === null ? (
        <button type="button" onClick={() => setLink('')} className="flex items-center gap-1.5 font-bold text-slate-500 hover:text-brand-600"><FiLink /> {t('seller.addByLink')}</button>
      ) : (
        <span className="flex gap-2">
          <input
            autoFocus
            value={link}
            placeholder="https://..."
            aria-label={t('seller.addByLink')}
            onChange={(e) => setLink(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              addLink();
            }}
            className={input}
          />
          <button type="button" onClick={addLink} className={plainButton}>{t('common.save')}</button>
        </span>
      )}
    </div>
  );
};

export default ImageUploader;
