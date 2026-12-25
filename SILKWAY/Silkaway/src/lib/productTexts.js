/** Mahsulot formasi: xususiyatlar "Nomi: qiymati" qatorlari ko'rinishida tahrirlanadi */
const specsToText = (specs = {}) => Object.entries(specs).map(([key, value]) => `${key}: ${value}`).join('\n');

const textToSpecs = (text) =>
  Object.fromEntries(
    text
      .split('\n')
      .map((line) => {
        const colon = line.indexOf(':');
        return colon < 0 ? [] : [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
      })
      .filter(([key, value]) => key && value)
  );

export const EMPTY_TEXTS = { name: '', description: '', specs: '' };

const toForm = ({ name = '', description = '', specs }) => ({ name, description, specs: specsToText(specs) });
const fromForm = ({ name, description, specs }) => ({
  name: name.trim(),
  description: description.trim(),
  specs: textToSpecs(specs),
});

/** API mahsuloti -> { uz: {...}, ru: {...} } */
export const textsOf = (product, baseLanguage) => ({
  ...Object.fromEntries(Object.entries(product.translations).map(([code, texts]) => [code, toForm(texts)])),
  [baseLanguage]: toForm(product),
});

/** { uz, ru, ... } -> { name, description, specs, translations } */
export const textsToPayload = (texts, baseLanguage) => {
  const { [baseLanguage]: base, ...others } = texts;
  return {
    ...fromForm(base),
    translations: Object.fromEntries(Object.entries(others).map(([code, value]) => [code, fromForm(value)])),
  };
};
