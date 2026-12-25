const two = (n) => String(n).padStart(2, '0');

export const formatDate = (value) => {
  const d = new Date(value);
  return `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()}`;
};

export const formatDateTime = (value) => {
  const d = new Date(value);
  return `${formatDate(d)}, ${two(d.getHours())}:${two(d.getMinutes())}`;
};

/** 1250000 -> "1 250 000" */
export const formatNumber = (value) => String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, ' ');
