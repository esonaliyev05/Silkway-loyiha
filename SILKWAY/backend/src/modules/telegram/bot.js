import { Bot, GrammyError, InlineKeyboard } from 'grammy';
import { LOW_STOCK_THRESHOLD, ORDER_STATUSES } from '../../lib/constants.js';
import { env } from '../../lib/env.js';
import { ApiError } from '../../lib/errors.js';
import { on } from '../../lib/events.js';
import prisma from '../../lib/prisma.js';
import { getStats } from '../admin/stats.service.js';
import { orderInclude, updateOrderStatus } from '../orders/order.service.js';
import { getTelegramSettings } from './settings.js';
import { cancelKeyboard, escapeHtml, money, orderKeyboard, orderText, STATUS_LABELS, statusKeyboard } from './messages.js';

/** Boss paneli uchun holat */
export const botStatus = { enabled: false, username: null, error: null, chats: 0 };
let sendToAdmins = null;
export const sendTestMessage = () => sendToAdmins?.('✅ Silkway: sinov xabari. Bot ishlayapti.') ?? null;

const HTML = { parse_mode: 'HTML' };
const findOrder = (orderNumber) => prisma.order.findUnique({ where: { orderNumber }, include: orderInclude });

const registerHandlers = (bot, adminChats) => {
  bot.command('start', (ctx) => {
    if (!adminChats.includes(String(ctx.chat.id))) {
      return ctx.reply(`Bu bot faqat Silkway administratorlari uchun.\nChat ID: ${ctx.chat.id}\n\nUni backend/.env dagi TELEGRAM_ADMIN_CHAT_ID ga yozing.`);
    }
    return ctx.reply('Silkway Express admin boti.\n\n/stats — bugungi ko‘rsatkichlar\n/orders — so‘nggi buyurtmalar\n\nYangi buyurtmalar shu yerga avtomatik keladi.');
  });

  // Quyidagilarning hammasi faqat admin chatlari uchun
  const admin = bot.filter((ctx) => adminChats.includes(String(ctx.chat?.id)));

  admin.command('stats', async (ctx) => {
    const s = await getStats();
    const low = s.lowStock.map((p) => `• ${escapeHtml(p.name)} — ${p.stock} dona`);
    if (s.lowStockCount > low.length) low.push(`… yana ${s.lowStockCount - low.length} ta`);
    await ctx.reply([
      '<b>📊 Bugun</b>',
      `Buyurtmalar: <b>${s.todayOrders}</b>`,
      `Tushum: <b>${money(s.todayRevenue)}</b>`,
      '',
      `Tasdiqlanmagan: ${s.newOrders} • Yo‘lda: ${s.activeShipments}`,
      '',
      `<b>⚠️ Kam qolgan (≤ ${LOW_STOCK_THRESHOLD})</b>`,
      ...(low.length ? low : ['Hammasi yetarli']),
    ].join('\n'), HTML);
  });

  admin.command('orders', async (ctx) => {
    const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 10 });
    if (!orders.length) return ctx.reply('Hali buyurtma yo‘q');
    const keyboard = new InlineKeyboard();
    for (const o of orders) keyboard.text(`${o.orderNumber} • ${STATUS_LABELS[o.status] ?? o.status} • ${money(o.total)}`, `o:${o.orderNumber}`).row();
    return ctx.reply('<b>So‘nggi buyurtmalar</b>', { ...HTML, reply_markup: keyboard });
  });

  const show = async (ctx, order, keyboard = orderKeyboard) => {
    try {
      await ctx.editMessageText(orderText(order), { ...HTML, reply_markup: keyboard(order) });
    } catch (error) {
      if (!(error instanceof GrammyError && error.description.includes('message is not modified'))) throw error;
    }
  };

  const views = { o: orderKeyboard, m: statusKeyboard, x: cancelKeyboard };
  admin.callbackQuery(/^([omx]):(SW-\d+)$/, async (ctx) => {
    const order = await findOrder(ctx.match[2]);
    await ctx.answerCallbackQuery(order ? undefined : 'Buyurtma topilmadi');
    if (order) await show(ctx, order, views[ctx.match[1]]);
  });

  admin.callbackQuery(/^s:(SW-\d+):(\d+):(\d+)$/, async (ctx) => {
    const [, orderNumber, from, to] = ctx.match;
    let order = await findOrder(orderNumber);
    if (!order) return ctx.answerCallbackQuery('Buyurtma topilmadi');
    let answer;
    try {
      order = await updateOrderStatus(
        orderNumber,
        { status: ORDER_STATUSES[to], expectedStatus: ORDER_STATUSES[from] ?? '', note: 'Telegram orqali yangilandi' },
        { source: `telegram:${ctx.chat.id}` },
      );
      answer = { text: STATUS_LABELS[order.status] };
    } catch (error) {
      if (!(error instanceof ApiError)) throw error;
      order = await findOrder(orderNumber);
      answer = { text: error.message.slice(0, 190), show_alert: true };
    }
    await ctx.answerCallbackQuery(answer);
    if (order) await show(ctx, order);
  });

  bot.on('callback_query:data', (ctx) => ctx.answerCallbackQuery('Ruxsat yo‘q yoki tugma eskirgan'));
};

/** Token bo'lmasa null qaytaradi, backend botsiz ishlayveradi. Aks holda to'xtatish funksiyasi. */
export const startTelegram = () => {
  if (!env.TELEGRAM_BOT_TOKEN) {
    console.warn("Telegram bot o'chiq: TELEGRAM_BOT_TOKEN .env da berilmagan. Qolgan hammasi ishlaydi.");
    return null;
  }
  const adminChats = env.TELEGRAM_ADMIN_CHAT_ID.split(',').map((id) => id.trim()).filter(Boolean);
  if (!adminChats.length) {
    console.warn("TELEGRAM_ADMIN_CHAT_ID berilmagan: bildirishnomalar yuborilmaydi. Botga /start yozib, chat ID ni oling.");
  }

  const bot = new Bot(env.TELEGRAM_BOT_TOKEN, { client: { apiRoot: env.TELEGRAM_API_ROOT, timeoutSeconds: 45 } });
  registerHandlers(bot, adminChats);
  bot.catch(({ error }) => console.error('Telegram bot xatosi:', error.message));

  const notify = async (text, reply_markup, exceptChat) => {
    const chats = adminChats.filter((id) => id !== exceptChat);
    const results = await Promise.allSettled(chats.map((id) => bot.api.sendMessage(id, text, { ...HTML, reply_markup })));
    results.forEach((r, i) => {
      if (r.status === 'rejected') console.error(`Telegram xabari yuborilmadi (chat ${chats[i]}):`, r.reason.message);
    });
    return { sent: results.filter((r) => r.status === 'fulfilled').length, total: chats.length };
  };
  sendToAdmins = notify;
  Object.assign(botStatus, { enabled: true, chats: adminChats.length, error: null });
  const unsubscribe = [
    on('order.created', async (order) => (await getTelegramSettings()).newOrders && notify(orderText(order, '🛍 Yangi buyurtma'), orderKeyboard(order))),
    on('order.updated', async ({ order, source, statusChanged }) => {
      if (!statusChanged || !(await getTelegramSettings()).statusChanges) return null;
      // Tugmani bosgan chat natijani allaqachon ko'rgan
      return notify(orderText(order, '🔔 Holat o‘zgardi:'), orderKeyboard(order), source.replace('telegram:', ''));
    }),
    on('stock.changed', async (changes) => {
      const low = changes.filter((c) => c.before > LOW_STOCK_THRESHOLD && c.stock <= LOW_STOCK_THRESHOLD);
      if (!low.length || !(await getTelegramSettings()).lowStock) return null;
      return notify(['<b>⚠️ Omborda kam qoldi</b>', ...low.map((c) => `• ${escapeHtml(c.name)} — ${c.stock} dona`)].join('\n'));
    }),
  ];

  bot
    .start({
      allowed_updates: ['message', 'callback_query'],
      onStart: (me) => {
        botStatus.username = me.username;
        console.log(`Telegram bot:  @${me.username}`);
      },
    })
    .catch((error) => {
      botStatus.error = error.message;
      console.error('Telegram bot ishga tushmadi (backend ishlayveradi):', error.message);
    });

  return async () => {
    unsubscribe.forEach((off) => off());
    if (bot.isRunning()) await bot.stop();
  };
};
