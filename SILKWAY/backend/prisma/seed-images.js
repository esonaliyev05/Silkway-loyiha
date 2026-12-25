// SKU -> prisma/seed-images/ dagi suratlar (Unsplash litsenziyasi: savdoda bepul ishlatish mumkin). Birinchisi asosiy rasm.
const images = {
  'SW-ST-001': ['earbuds'],
  'SW-ST-002': ['watch-1', 'watch-2'],
  'SW-ST-003': ['sneaker-red'],
  'SW-ST-004': ['hoodie-dark'],
  'SW-WH-005': ['robot-vacuum-1'],
  'SW-WH-006': ['speaker'],
  'SW-WH-101': ['smartphone'],
  'SW-ST-102': ['laptop-1', 'laptop-2'],
  'SW-ST-103': ['hoodie-grey', 'sweatshirt-navy'],
  'SW-ST-104': ['sneaker-pastel'],
  'SW-ST-105': ['robot-vacuum-2', 'robot-vacuum-1'],
  'SW-WH-106': ['headphones'],
  'SW-ST-107': ['espresso-machine', 'espresso-cup'],
  'SW-WH-108': ['hair-styler'],
  'SW-ST-109': ['dumbbells-1', 'dumbbells-2'],
  'SW-ST-110': ['desk-lamp-1', 'desk-lamp-2'],
};

export const seedImages = Object.fromEntries(
  Object.entries(images).map(([sku, names]) => [sku, names.map((name) => `/uploads/seed/${name}.webp`)]),
);
