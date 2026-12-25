import prisma from '../../lib/prisma.js';

const KEY = 'telegram';
const DEFAULTS = { newOrders: true, statusChanges: true, lowStock: true };

export const getTelegramSettings = async () => {
  const row = await prisma.setting.findUnique({ where: { key: KEY } });
  return { ...DEFAULTS, ...row?.value };
};

export const updateTelegramSettings = async (changes) => {
  const value = { ...(await getTelegramSettings()), ...changes };
  await prisma.setting.upsert({ where: { key: KEY }, update: { value }, create: { key: KEY, value } });
  return value;
};
