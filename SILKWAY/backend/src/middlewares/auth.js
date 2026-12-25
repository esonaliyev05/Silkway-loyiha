import jwt from 'jsonwebtoken';
import { isStaff } from '../lib/constants.js';
import { env } from '../lib/env.js';
import { ApiError } from '../lib/errors.js';
import prisma from '../lib/prisma.js';

export const signToken = (user) =>
  jwt.sign({ v: user.tokenVersion }, env.JWT_SECRET, {
    subject: user.id,
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: 'HS256',
  });

const unauthorized = () => new ApiError(401, 'UNAUTHORIZED', 'Tizimga kiring');

/** Token -> bazadagi foydalanuvchi (HTTP va WebSocket uchun umumiy) */
export const userFromToken = async (token) => {
  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw unauthorized();
  }
  // Rol tokendan emas, bazadan olinadi
  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.isActive || user.tokenVersion !== payload.v) throw unauthorized();
  return user;
};

const loadUser = (req) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw unauthorized();
  return userFromToken(token);
};

export const authenticate = async (req, res, next) => {
  req.user = await loadUser(req);
  next();
};

export const optionalAuth = async (req, res, next) => {
  try {
    req.user = await loadUser(req);
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
  }
  next();
};

/** Tasdiqlangan do'koni bor sotuvchi. Boss bloklasa, keyingi so'rovdayoq yopiladi */
export const requireSeller = async (req, res, next) => {
  const profile = await prisma.sellerProfile.findUnique({ where: { userId: req.user.id } });
  if (req.user.role !== 'seller' || profile?.status !== 'approved') {
    throw new ApiError(403, 'SELLER_REQUIRED', 'Bu bo‘lim faqat tasdiqlangan sotuvchilar uchun');
  }
  req.seller = profile;
  next();
};

/** Rasm yuklash: xodimlar va tasdiqlangan sotuvchilar */
export const requireUploader = (req, res, next) => (isStaff(req.user) ? next() : requireSeller(req, res, next));

export const requireRole = (roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new ApiError(403, 'FORBIDDEN', 'Bu amal uchun ruxsatingiz yo‘q');
  next();
};
