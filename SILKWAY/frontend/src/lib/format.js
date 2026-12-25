// Chrome'da o'zbekcha oy nomlari yo'q ("2026 M12 23"), shuning uchun raqamli format: 23.12.2026
const DATE = { day: '2-digit', month: '2-digit', year: 'numeric' };

export const formatDate = (value) => new Date(value).toLocaleDateString('ru-RU', DATE);

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('ru-RU', { ...DATE, hour: '2-digit', minute: '2-digit' });
