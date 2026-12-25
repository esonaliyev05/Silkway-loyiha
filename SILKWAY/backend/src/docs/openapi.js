import { z } from 'zod';
import { registry } from '../lib/route.js';

const toSchema = (schema) => {
  const { $schema, ...json } = z.toJSONSchema(schema, { io: 'input', unrepresentable: 'any' });
  return json;
};

const parameters = (schema, location) => {
  const { properties = {}, required = [] } = toSchema(schema);
  return Object.entries(properties).map(([name, { description, ...rest }]) => ({
    name,
    in: location,
    required: location === 'path' || required.includes(name),
    ...(description && { description }),
    schema: rest,
  }));
};

const error = (description) => ({
  description,
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
});

const langParameter = {
  name: 'lang',
  in: 'query',
  required: false,
  description: 'Javob tili (uz, ru, en, zh, ...). Berilmasa Accept-Language ishlatiladi; tarjima bo‘lmasa o‘zbekcha',
  schema: { type: 'string' },
};

export const buildOpenApi = () => {
  const paths = {};
  for (const r of registry) {
    const path = r.fullPath.replace(/:(\w+)/g, '{$1}');
    paths[path] ??= {};
    paths[path][r.method] = {
      tags: [r.tag],
      summary: r.summary,
      ...(r.auth !== 'public' && { security: [{ bearerAuth: [] }, ...(r.auth === 'optional' ? [{}] : [])] }),
      parameters: [...(r.params ? parameters(r.params, 'path') : []), ...(r.query ? parameters(r.query, 'query') : []), ...(r.localized ? [langParameter] : [])],
      ...(r.body && { requestBody: { required: true, content: { 'application/json': { schema: toSchema(r.body) } } } }),
      ...(r.multipart && {
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: { type: 'object', properties: { [r.multipart]: { type: 'array', items: { type: 'string', format: 'binary' } } } },
            },
          },
        },
      }),
      responses: {
        [r.status]: { description: 'Muvaffaqiyatli' },
        ...((r.body || r.query || r.params) && { 400: error('Validatsiya xatosi') }),
        ...(['user', 'seller', 'uploader', 'staff', 'boss'].includes(r.auth) && { 401: error('Token yo‘q yoki yaroqsiz') }),
        ...(r.auth === 'seller' && { 403: error('Faqat tasdiqlangan sotuvchi uchun') }),
        ...(r.auth === 'uploader' && { 403: error('Faqat xodimlar va tasdiqlangan sotuvchilar uchun') }),
        ...(r.auth === 'staff' && { 403: error('Faqat menejer va boss uchun') }),
        ...(r.auth === 'boss' && { 403: error('Faqat boss uchun') }),
        ...(r.params && { 404: error('Topilmadi') }),
      },
    };
  }
  return {
    openapi: '3.1.0',
    info: { title: 'Silkway Express API', version: '1.0.0' },
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
      schemas: {
        Error: {
          type: 'object',
          required: ['code', 'message'],
          properties: { code: { type: 'string' }, message: { type: 'string' }, details: {} },
        },
      },
    },
    paths,
  };
};
