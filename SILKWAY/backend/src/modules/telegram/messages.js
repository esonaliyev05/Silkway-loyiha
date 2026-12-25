import { InlineKeyboard } from 'grammy';
import { CANCELLED, DELIVERED, ORDER_STATUSES } from '../../lib/constants.js';
import { formatPhone } from '../../lib/phone.js';

export const STATUS_LABELS = {
  'New Order': '🆕 Yangi',
  Confirmed: '✅ Tasdiqlangan',
  'Packed at Warehouse': '📦 Omborda qadoqlandi',
  'Out for Delivery': '🚚 Yetkazilmoqda',
  Delivered: '🎉 Topshirildi',
  Cancelled: '❌ Bekor qilindi',
};
const MAX_ITEMS = 15;

export const escapeHtml = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const short = (text, max) => escapeHtml(text.length > max ? `${text.slice(0, max)}…` : text);
export const money = (value) => `${Number(value).toLocaleString('ru-RU')} so‘m`;

export const orderText = (order, title = 'Buyurtma') => {
  const items = order.items
    .slice(0, MAX_ITEMS)
    .map((i) => `• ${short(i.name, 80)} × ${i.quantity} — ${money(Number(i.price) * i.quantity)}`);
  if (order.items.length > MAX_ITEMS) items.push(`… yana ${order.items.length - MAX_ITEMS} ta`);
  return [
    `<b>${title} ${order.orderNumber}</b>`,
    `Holat: <b>${STATUS_LABELS[order.status] ?? order.status}</b>`,
    '',
    `👤 ${short(order.recipient, 100)}`,
    `📞 ${formatPhone(order.phone)}`,
    ...(order.telegram ? [`💬 ${short(order.telegram, 60)}`] : []),
    ...(order.courier ? [`🛵 Kuryer: ${short(order.courier.name, 60)}`] : []),
    `📍 ${short([order.region, order.city, order.address].filter(Boolean).join(', '), 300)}`,
    '',
    ...items,
    '',
    `Jami: <b>${money(order.total)}</b>`,
    `${order.paymentPlan === 'full' ? 'To‘liq oldindan to‘lov' : '50% avans'}: <b>${money(order.advancePayment)}</b>`,
  ].join('\n');
};

/**
 * callback_data 64 baytdan oshmasligi uchun holatlar indeks bilan yoziladi:
 *   s:<raqam>:<hozirgi>:<yangi>   holatni o'zgartirish
 *   m:<raqam>                     barcha holatlar
 *   x:<raqam>                     bekor qilishni tasdiqlash
 *   o:<raqam>                     buyurtmani ko'rsatish
 */
const setStatus = (order, status) =>
  `s:${order.orderNumber}:${ORDER_STATUSES.indexOf(order.status)}:${ORDER_STATUSES.indexOf(status)}`;

export const orderKeyboard = (order) => {
  const keyboard = new InlineKeyboard();
  const next = ORDER_STATUSES[ORDER_STATUSES.indexOf(order.status) + 1];
  if (![DELIVERED, CANCELLED].includes(order.status) && next) {
    keyboard.text(order.status === 'New Order' ? '✅ Tasdiqlash' : `➡️ ${STATUS_LABELS[next]}`, setStatus(order, next)).row();
  }
  return keyboard.text('🔄 Holatni o‘zgartirish', `m:${order.orderNumber}`);
};

export const statusKeyboard = (order) => {
  const keyboard = new InlineKeyboard();
  for (const status of ORDER_STATUSES) {
    if (status === order.status) continue;
    keyboard.text(STATUS_LABELS[status], status === CANCELLED ? `x:${order.orderNumber}` : setStatus(order, status)).row();
  }
  return keyboard.text('‹ Orqaga', `o:${order.orderNumber}`);
};

export const cancelKeyboard = (order) =>
  new InlineKeyboard()
    .text('❌ Ha, bekor qilinsin', setStatus(order, CANCELLED)).row()
    .text('‹ Yo‘q, orqaga', `o:${order.orderNumber}`);
