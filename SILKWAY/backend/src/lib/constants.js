export const ORDER_STATUSES = [
  'New Order',
  'Confirmed',
  'Packed at Warehouse',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const CANCELLED = 'Cancelled';
export const NEW_ORDER = 'New Order';
export const DELIVERED = 'Delivered';
export const OUT_FOR_DELIVERY = 'Out for Delivery';
export const STAFF_ROLES = ['manager', 'boss'];
export const isStaff = (user) => STAFF_ROLES.includes(user?.role);
export const CUSTOMER_TIERS = ['Standard', 'Silver', 'Gold', 'Platinum'];
export const VEHICLES = ['foot', 'bike', 'moto', 'car', 'van'];
export const LOW_STOCK_THRESHOLD = 5;
/** Savatdagi bitta qator uchun yuqori chegara */
export const MAX_ITEM_QUANTITY = 99;

export const REGIONS = [
  'Toshkent shahri', 'Toshkent viloyati', 'Samarqand viloyati', 'Farg‘ona viloyati', 'Andijon viloyati',
  'Namangan viloyati', 'Buxoro viloyati', 'Navoiy viloyati', 'Qashqadaryo viloyati', 'Surxondaryo viloyati',
  'Xorazm viloyati', 'Jizzax viloyati', 'Sirdaryo viloyati', 'Qoraqalpog‘iston Respublikasi',
];
