/** "+998 90 123 45 67", "901234567" -> "+998901234567". Noto'g'ri bo'lsa null. */
export const normalizePhone = (value) => {
  if (/[^\d\s()+-]/.test(value)) return null;
  const digits = value.replace(/\D/g, '');
  if (digits.length === 9) return `+998${digits}`;
  return digits.length >= 10 && digits.length <= 15 ? `+${digits}` : null;
};

export const formatPhone = (phone) =>
  phone.replace(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4');
