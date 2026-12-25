import { OUT_FOR_DELIVERY } from './constants.js';
import { localize } from './i18n.js';
import { formatPhone } from './phone.js';

const num = (value) => (value === null || value === undefined ? null : Number(value));

export const serializeAddress = ({ id, title, city, address, isDefault }) => ({ id, title, city, address, isDefault });

export const serializeUser = (user) => ({
  id: user.id,
  name: user.name,
  phone: formatPhone(user.phone),
  email: user.email,
  role: user.role,
  city: user.city,
  address: user.address,
  tier: user.tier,
  avatar: user.avatar,
  notificationPrefs: user.notificationPrefs,
  createdAt: user.createdAt,
  ...(user.addresses && { addresses: user.addresses.map(serializeAddress) }),
});

const PLATFORM_NAME = 'Silkway';

/** Mahsulotlar bilan birga olinadigan bog'lanishlar */
export const productInclude = { category: true, seller: true, warehouse: true };

/** Saytda ko'rinadigan mahsulot sharti (Prisma) va uning JS nusxasi */
export const visibleWhere = { isActive: true, category: { active: true }, OR: [{ sellerId: null }, { seller: { status: 'approved' } }] };
export const isVisible = (p) => p.isActive && p.category.active && (!p.seller || p.seller.status === 'approved');

export const serializeProduct = ({ category, seller, warehouse, translations, ...p }, langs) => ({
  ...p,
  name: localize(translations, 'name', p.name, langs),
  description: localize(translations, 'description', p.description, langs),
  specs: localize(translations, 'specs', p.specs, langs),
  category: localize(category.translations, 'name', category.name, langs),
  categorySlug: category.slug,
  price: num(p.price),
  oldPrice: num(p.oldPrice),
  storeName: seller?.shopName ?? PLATFORM_NAME,
  warehouseName: warehouse.name,
});

/** Admin formasi uchun: asosiy til + barcha tarjimalar */
export const serializeAdminProduct = (product) => ({
  ...serializeProduct(product),
  translations: product.translations,
});

export const serializeCartItem = ({ id, quantity, color, variant, product }, langs) => ({
  cartItemId: id,
  id: product.id,
  name: localize(product.translations, 'name', product.name, langs),
  price: num(product.price),
  quantity,
  color,
  variant,
  storeName: product.seller?.shopName ?? PLATFORM_NAME,
  deliveryDays: product.deliveryDays,
  // Savatga tushgandan keyin sotuvdan olingan bo'lsa, tugagan deb ko'rsatiladi
  stock: isVisible(product) ? product.stock : 0,
  image: product.images[0] ?? null,
});

/** Mijozlarga ochiq yetkazish tariflari */
export const serializeDelivery = ({ config, rules }) => ({
  baseFee: num(config.baseFee),
  freeFrom: num(config.freeFrom),
  rules: rules.map((r) => ({ region: r.region, fee: num(r.fee), freeFrom: num(r.freeFrom) })),
});

export const serializeCourier = ({ id, name, phone, vehicle, isActive }) => ({
  id, name, phone: formatPhone(phone), vehicle, isActive,
});

/** Boss uchun: ochiq tariflarga foyda ulushlari qo'shiladi */
export const serializeBossDelivery = (delivery) => ({
  ...serializeDelivery(delivery),
  profitMarginPercent: num(delivery.config.profitMarginPercent),
  sellerCommissionPercent: num(delivery.config.sellerCommissionPercent),
});

export const serializeSeller = ({ userId, shopName, description, status, note, createdAt }) => ({
  id: userId, shopName, description, status, note, createdAt,
});

export const serializeOrder = (o, langs) => ({
  id: o.id,
  orderNumber: o.orderNumber,
  status: o.status,
  trackingCode: o.trackingCode,
  subtotal: num(o.subtotal),
  deliveryFee: num(o.deliveryFee),
  total: num(o.total),
  advancePayment: num(o.advancePayment),
  remainingBalance: num(o.remainingBalance),
  paymentMethod: o.paymentMethod,
  paymentPlan: o.paymentPlan,
  paymentStatus: o.paymentStatus,
  deliveryType: o.deliveryType,
  recipient: o.recipient,
  phone: formatPhone(o.phone),
  telegram: o.telegram,
  region: o.region,
  city: o.city,
  address: o.address,
  notes: o.notes,
  // Mijoz kuryer aloqasini faqat yetkazish paytida ko'radi
  courier: o.courier && o.status === OUT_FOR_DELIVERY ? { name: o.courier.name, phone: formatPhone(o.courier.phone) } : null,
  createdAt: o.createdAt,
  // Foyda ulushi mijozga chiqmasligi uchun maydonlar birma-bir sanaladi
  items: o.items.map(({ id, productId, price, quantity, color, variant, image, seller, translations, ...item }) => ({
    id, productId, quantity, color, variant, image,
    storeName: seller?.shopName ?? PLATFORM_NAME,
    name: localize(translations, 'name', item.name, langs),
    price: num(price),
  })),
  history: o.history.map(({ status, note, createdAt }) => ({ status, note, createdAt })),
});

export const serializeStaffOrder = (o) => ({
  ...serializeOrder(o),
  courier: o.courier && serializeCourier(o.courier),
});

/** Sotuvchiga faqat o'z qatorlari: xaridorning aloqasi va manzili berilmaydi, yetkazishni Silkway qiladi */
export const serializeSellerOrder = (o, sellerId, langs) => {
  const items = o.items.filter((i) => i.sellerId === sellerId).map((i) => ({
    id: i.id,
    productId: i.productId,
    name: localize(i.translations, 'name', i.name, langs),
    image: i.image,
    quantity: i.quantity,
    color: i.color,
    variant: i.variant,
    price: num(i.price),
    commissionPercent: num(i.profitPercent),
  }));
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const commission = items.reduce((sum, i) => sum + Math.round((i.price * i.quantity * i.commissionPercent) / 100), 0);
  return { orderNumber: o.orderNumber, status: o.status, region: o.region, createdAt: o.createdAt, items, total, commission, payout: total - commission };
};

/** "Ali Valiyev" -> "A*** V***" */
export const maskName = (name) => name.split(/\s+/).map((word) => `${[...word][0]}***`).join(' ');

/** Kod bo'yicha ochiq kuzatuv: shaxsiy ma'lumot va summalar berilmaydi */
export const serializePublicTracking = (o) => ({
  orderNumber: o.orderNumber,
  status: o.status,
  trackingCode: o.trackingCode,
  recipient: maskName(o.recipient),
  region: o.region,
  createdAt: o.createdAt,
  history: o.history.map(({ status, createdAt }) => ({ status, createdAt })),
});
