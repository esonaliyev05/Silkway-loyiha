import { ApiError } from '../lib/errors.js';

export const notFoundHandler = (req, res, next) =>
  next(new ApiError(404, 'NOT_FOUND', `${req.method} ${req.path} topilmadi`));

const translate = (error) => {
  if (error instanceof ApiError) return error;
  if (error.code === 'P2002') return new ApiError(409, 'DUPLICATE', 'Bunday yozuv allaqachon mavjud');
  if (error.code === 'P2025') return new ApiError(404, 'NOT_FOUND', 'Yozuv topilmadi');
  if (error.type === 'entity.parse.failed') return new ApiError(400, 'INVALID_JSON', "JSON formati noto'g'ri");
  if (error.type === 'entity.too.large') return new ApiError(413, 'TOO_LARGE', "So'rov hajmi juda katta");
  return null;
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (error, req, res, next) => {
  const known = translate(error);
  if (!known) console.error(error);
  const { status, code, message, details } =
    known ?? new ApiError(500, 'INTERNAL_ERROR', 'Serverda xatolik yuz berdi');
  res.status(status).json({ code, message, ...(details && { details }) });
};
