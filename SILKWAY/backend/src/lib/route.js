import { z } from 'zod';
import { authenticate, optionalAuth, requireRole, requireSeller, requireUploader } from '../middlewares/auth.js';
import { STAFF_ROLES } from './constants.js';
import { badRequest } from './errors.js';

/** Barcha endpointlar shu yerda yig'iladi, Swagger hujjati shundan yasaladi */
export const registry = [];

const validate = (schemas) => (req, res, next) => {
  req.valid = {};
  for (const part of ['params', 'query', 'body']) {
    if (!schemas[part]) continue;
    const result = schemas[part].safeParse(req[part] ?? {});
    if (!result.success) {
      const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
      return next(badRequest(details[0].message, 'VALIDATION_ERROR', details));
    }
    req.valid[part] = result.data;
  }
  next();
};

const GUARDS = {
  public: [],
  optional: [optionalAuth],
  user: [authenticate],
  seller: [authenticate, requireSeller],
  uploader: [authenticate, requireUploader],
  staff: [authenticate, requireRole(STAFF_ROLES)],
  boss: [authenticate, requireRole(['boss'])],
};

/**
 * route(router, '/api/cart', { method, path, auth, tag, summary, params, query, body, status, middlewares, parsers }, handler)
 * middlewares -> himoya -> parsers -> validatsiya -> handler. Handler qaytargan qiymat JSON bo'lib ketadi.
 */
export const route = (router, base, spec, handler) => {
  const { method, path, auth = 'public', status = 200, middlewares = [], parsers = [] } = spec;
  registry.push({ ...spec, auth, status, fullPath: base + (path === '/' ? '' : path) });
  router[method](path, ...middlewares, ...GUARDS[auth], ...parsers, validate(spec), async (req, res) => {
    res.status(status).json(await handler(req));
  });
};

export const page = {
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};

export const paginated = (items, total, { page: current, limit }) => ({
  items,
  total,
  page: current,
  limit,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

export const queryBool = z
  .enum(['true', 'false'])
  .default('false')
  .transform((v) => v === 'true');

export const intId = z.object({ id: z.coerce.number().int().positive().max(2147483647) });
export const stringId = z.object({ id: z.string().min(1).max(64) });
