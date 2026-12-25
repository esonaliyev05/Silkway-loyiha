/** Asosiy matn (Product.name, Category.name, ...) shu tilda; qolganlari translations ichida */
export const BASE_LANGUAGE = 'uz';
export const LANGUAGE_CODE = /^[a-z]{2,3}$/;

/** ?lang= yoki Accept-Language -> afzallik tartibidagi kodlar, oxirida doim asosiy til */
export const languages = (req, res, next) => {
  const requested = typeof req.query.lang === 'string' ? [req.query.lang] : req.acceptsLanguages();
  const codes = requested.map((l) => l.toLowerCase().split('-')[0]).filter((l) => LANGUAGE_CODE.test(l));
  req.langs = [...new Set([...codes, BASE_LANGUAGE])];
  res.vary('Accept-Language');
  next();
};

/** Birinchi mavjud tarjima; topilmasa asosiy matn */
export const localize = (translations, field, base, langs = [BASE_LANGUAGE]) => {
  for (const lang of langs) {
    if (lang === BASE_LANGUAGE) return base;
    const value = translations?.[lang]?.[field];
    if (value && (typeof value !== 'object' || Object.keys(value).length)) return value;
  }
  return base;
};
