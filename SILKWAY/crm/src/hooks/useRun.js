import { useState } from 'react';
import { queryClient } from '../lib/queryClient';
import { useToastStore } from '../store/useToastStore';

/** Serverga yozadi, natijani toast qiladi va eskirgan ma'lumotlarni qayta yuklaydi. run() -> muvaffaqiyatli bo'ldimi */
export const useRun = () => {
  const addToast = useToastStore((s) => s.addToast);
  const [isSaving, setIsSaving] = useState(false);

  const run = async (action, message, type = 'success') => {
    setIsSaving(true);
    try {
      await action();
      if (message) addToast(message, type);
      return true;
    } catch (error) {
      addToast(error.message, 'error', 6000);
      return false;
    } finally {
      await queryClient.invalidateQueries();
      setIsSaving(false);
    }
  };
  return { run, isSaving };
};
