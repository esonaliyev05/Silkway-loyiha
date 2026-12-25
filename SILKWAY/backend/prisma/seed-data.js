export const seedCategories = [
  { id: 'cat-electronics', name: 'Elektronika', slug: 'Elektronika', active: true, icon: 'smartphone' },
  { id: 'cat-clothing', name: 'Kiyim va poyabzal', slug: 'Kiyim', active: true, icon: 'clothing' },
  { id: 'cat-home', name: 'Uy va turmush', slug: 'Uy', active: true, icon: 'home' },
  { id: 'cat-beauty', name: 'Go‘zallik va salomatlik', slug: 'Goʻzallik', active: true, icon: 'beauty' },
  { id: 'cat-sports', name: 'Sport va fitnes', slug: 'Sport', active: true, icon: 'sports' },
];

export const seedProducts = [
  {
    id: 1,
    sku: 'SW-ST-001',
    name: "Simsiz quloqchin Air Pro 2 ANC Shovqinni bekor qiluvchi",
    category: "Elektronika",
    subCategory: "headphones",
    price: 289000,
    oldPrice: 420000,
    discount: "-31%",
    stock: 12,
    deliveryDays: "1-2 kun",
    badge: "Hit tovar",
    colors: [
      { name: "Oq", bg: "bg-white border border-gray-300" },
      { name: "Qora", bg: "bg-black" },
      { name: "To‘q ko‘k", bg: "bg-[#142b4a]" }
    ],
    variants: ["Standart", "Simsiz zaryadlashli"],
    description: "Faol shovqinni bekor qiluvchi (ANC) tizimiga ega premium simsiz quloqchin. 30 soatgacha uzluksiz batareya quvvati, suv o‘tkazmaydigan IPX5 himoyasi va tiniq mikrofon.",
    specs: {
      "Ulanish turi": "Bluetooth 5.3",
      "Ishlash vaqti": "8 soat (Keys bilan 30 soat)",
      "Zaryadlash": "Type-C tezkor zaryadlash",
      "Kafolat": "1 yil rasmiy kafolat"
    }
  },
  {
    id: 2,
    sku: 'SW-ST-002',
    name: "Smart soat Series 9 Amoled displey va EKG datchikli",
    category: "Elektronika",
    subCategory: "watches",
    price: 345000,
    oldPrice: 520000,
    discount: "-34%",
    stock: 15,
    deliveryDays: "1-2 kun",
    badge: "Yangi model",
    colors: [
      { name: "Titan", bg: "bg-zinc-400" },
      { name: "Qora", bg: "bg-zinc-900" },
      { name: "Qizil oltin", bg: "bg-amber-300" }
    ],
    variants: ["41 mm", "45 mm"],
    description: "Keng yorqin AMOLED displey, qadam va uyqu monitoringi, qondagi kislorod miqdorini aniq o‘lchash funksiyasi bilan zamonaviy smart soat.",
    specs: {
      "Ekran": "1.9 dyuym Retina AMOLED",
      "Batareya": "390 mAh (7 kungacha)",
      "Suvga chidamlilik": "5ATM (50 metrgacha)",
      "Qo‘ng‘iroqlar": "Bluetooth orqali qo‘ng‘iroq qilish"
    }
  },
  {
    id: 3,
    sku: 'SW-ST-003',
    name: "Krossovka Sport Comfort Ultra yengil yugurish uchun",
    category: "Kiyim va poyabzal",
    subCategory: "shoes",
    price: 215000,
    oldPrice: 310000,
    discount: "-30%",
    stock: 18,
    deliveryDays: "1-2 kun",
    colors: [
      { name: "Qizil-oq", bg: "bg-red-500" },
      { name: "To‘q kulrang", bg: "bg-slate-700" }
    ],
    variants: ["40", "41", "42", "43", "44"],
    description: "Nafas oluvchi to‘rli mato va amortizatsiyali maxsus taglik sport mashg‘ulotlari va kundalik kiyish uchun qulaylik yaratadi.",
    specs: {
      "Material": "Texnologik to‘rli nafas oluvchi tekstil",
      "Taglik": "EVA ko‘pikli yumshoq amortizatsiya",
      "Mavsum": "Bahor / Yoz / Kuz"
    }
  },
  {
    id: 4,
    sku: 'SW-ST-004',
    name: "Erkaklar klassik qora xudi TechFleece 2026",
    category: "Kiyim va poyabzal",
    subCategory: "men",
    price: 165000,
    oldPrice: 250000,
    discount: "-34%",
    stock: 21,
    deliveryDays: "1-2 kun",
    badge: "Mavsum xiti",
    colors: [
      { name: "Qora", bg: "bg-black" },
      { name: "Kulrang", bg: "bg-gray-400" }
    ],
    variants: ["M", "L", "XL", "2XL"],
    description: "100% paxta materialidan tayyorlangan qalin, qulay va zamonaviy uslubdagi premium xudi.",
    specs: {
      "Tarkibi": "95% Paxta, 5% Elastan",
      "Fason": "Oversize qulay bichim"
    }
  },
  {
    id: 5,
    sku: 'SW-WH-005',
    name: "Mini robot-changyutgich SmartClean xona xaritasi bilan",
    category: "Uy va turmush",
    subCategory: "cleaning",
    price: 480000,
    oldPrice: 750000,
    discount: "-36%",
    stock: 8,
    deliveryDays: "1-2 kun",
    badge: "Omborda mavjud",
    colors: [
      { name: "Oq", bg: "bg-white border" },
      { name: "Qora", bg: "bg-black" }
    ],
    variants: ["Standart quruq tozalash", "Nam va quruq yuvish"],
    description: "Smartfon ilovasi orqali boshqariluvchi, to‘siqlarni aylanib o‘tuvchi ixcham changyutgich. Mahalliy omborda jismoniy mavjud, 1-2 kunda yetkazib beriladi.",
    specs: {
      "So‘rish quvvati": "2500 Pa",
      "Akkumulyator": "2600 mAh",
      "Boshqaruv": "Wi-Fi ilova va pult"
    }
  },
  {
    id: 6,
    sku: 'SW-WH-006',
    name: "Portativ bluetooth kolonka RGB yoritgichli BassBoost",
    category: "Elektronika",
    subCategory: "gadgets",
    price: 145000,
    oldPrice: 220000,
    discount: "-34%",
    stock: 15,
    deliveryDays: "1-2 kun",
    badge: "Tezkor yetkazish",
    colors: [
      { name: "Qora", bg: "bg-black" },
      { name: "Moviy", bg: "bg-blue-600" }
    ],
    variants: ["10W Standart", "20W Pro Bass"],
    description: "Kuchli bass va 360 daraja dinamik RGB yoritgichli portativ karnay. Mahalliy omborimizda mavjud, buyurtma kuni jo‘natiladi.",
    specs: {
      "Quvvati": "15 Watt RMS",
      "Akkumulyator": "1800 mAh (10 soatgacha)",
      "Himoya": "IPX6 suvdan himoya"
    }
  },
  {
    id: 101,
    sku: 'SW-WH-101',
    name: "Smartfon Xiaomi Redmi Note 13 Pro 8/256GB 200MP Kamera",
    category: "Elektronika",
    subCategory: "smartphones",
    price: 2450000,
    oldPrice: 2890000,
    discount: "-15%",
    stock: 5,
    deliveryDays: "1-2 kun",
    badge: "Omborda mavjud",
    colors: [
      { name: "To‘q ko‘k", bg: "bg-[#142b4a]" },
      { name: "Titan kumush", bg: "bg-gray-300" },
      { name: "Klassik qora", bg: "bg-black" }
    ],
    variants: ["128 GB", "256 GB", "512 GB"],
    description: "Xiaomi Redmi Note 13 Pro zamonaviy 200 MP ultra-tiniq kamera bilan jihozlangan. Mahalliy omborda IMEI ro‘yxatidan o‘tkazilgan holda tayyor.",
    specs: {
      "Protsessor": "MediaTek Helio G99-Ultra",
      "Operativ xotira (RAM)": "8 GB LPDDR4X",
      "Ichki xotira (ROM)": "256 GB UFS 2.2",
      "Batareya quvvati": "5000 mAh (67W tez zaryad)"
    }
  },
  {
    id: 102,
    sku: 'SW-ST-102',
    name: "Noutbuk Lenovo ThinkBook 16+ Core Ultra 5 32GB/1TB SSD",
    category: "Elektronika",
    subCategory: "laptops",
    price: 8900000,
    oldPrice: 9800000,
    discount: "-9%",
    stock: 24,
    deliveryDays: "1-2 kun",
    colors: [
      { name: "Kumushrang", bg: "bg-slate-300" },
      { name: "Kosmik kulrang", bg: "bg-slate-700" }
    ],
    variants: ["16GB / 512GB", "32GB / 1TB"],
    description: "Ish va dasturlash uchun mo‘ljallangan baquvvat noutbuk. 2.5K 120Hz ekrani yuqori darajadagi rang aniqligini ta’minlaydi.",
    specs: {
      "Protsessor": "Intel Core Ultra 5 125H",
      "Ekran": "16 dyuym 2.5K 120Hz IPS",
      "Operativ xotira": "32 GB LPDDR5X",
      "Xotira": "1 TB PCIe 4.0 SSD"
    }
  },
  {
    id: 105,
    sku: 'SW-ST-105',
    name: "Aqlli robot-changyutgich Roborock Q7 Max avtomatik stantsiya bilan",
    category: "Uy va turmush",
    subCategory: "cleaning",
    price: 3600000,
    oldPrice: 4200000,
    discount: "-14%",
    stock: 12,
    deliveryDays: "1-2 kun",
    colors: [
      { name: "Oq", bg: "bg-white border" },
      { name: "Qora", bg: "bg-black" }
    ],
    variants: ["Q7 Max Standart", "Q7 Max+ Dok-stantsiyali"],
    description: "4200 Pa kuchli tortish quvvati va LiDAR navigatsiyasi yordamida uy pollarini chuqur va toza yuvadi.",
    specs: {
      "Navigatsiya": "PreciSense LiDAR lazerli xarita",
      "Tortish kuchi": "4200 Pa",
      "Idish hajmi": "470 ml chang, 350 ml suv"
    }
  },
  {
    id: 106,
    sku: 'SW-WH-106',
    name: "Simsiz quloqchin Sony WH-1000XM5 ANC shovqinsiz dunyo",
    category: "Elektronika",
    subCategory: "headphones",
    price: 3200000,
    oldPrice: 3800000,
    discount: "-16%",
    stock: 0,
    deliveryDays: "1-2 kun",
    badge: "Premium",
    colors: [
      { name: "Kumush", bg: "bg-zinc-200" },
      { name: "Qora", bg: "bg-zinc-900" }
    ],
    variants: ["Standart versiya"],
    description: "Dunyodagi eng ilg‘or shovqinni bekor qiluvchi quloqchin. 8 ta mikrofon va 2 ta V1 protsessorlari ovozni beg‘ubor yetkazadi.",
    specs: {
      "Ovoz drayveri": "30 mm maxsus ishlab chiqilgan",
      "Batareya": "30 soat ANC bilan",
      "Kodeklar": "LDAC, AAC, SBC"
    }
  },
  {
    id: 103,
    sku: 'SW-ST-103',
    name: "Erkaklar sport kostyumi TechFleece 2026 yangi kolleksiya",
    category: "Kiyim va poyabzal",
    subCategory: "sportswear",
    price: 380000,
    oldPrice: 520000,
    discount: "-27%",
    stock: 15,
    deliveryDays: "1-2 kun",
    badge: "Chegirma -27%",
    colors: [
      { name: "Qora", bg: "bg-black" },
      { name: "Kulrang", bg: "bg-gray-500" }
    ],
    variants: ["M", "L", "XL", "2XL"],
    description: "Nafas oluvchi elastik TechFleece matoli erkaklar sport kostyumi. Harakat erkinligini beruvchi ergonomik bichim.",
    specs: {
      "Material": "80% Paxta, 20% Polyester",
      "Mavsum": "Bahor / Kuz / Qish",
      "Cho‘ntaklar": "Yashirin fermuarli"
    }
  },
  {
    id: 104,
    sku: 'SW-ST-104',
    name: "Krossovka Original Retro High Sneakers charm ustki qismli",
    category: "Kiyim va poyabzal",
    subCategory: "shoes",
    price: 640000,
    oldPrice: 850000,
    discount: "-25%",
    stock: 18,
    deliveryDays: "1-2 kun",
    colors: [
      { name: "Qizil-Oq", bg: "bg-red-500" },
      { name: "Qora-Oq", bg: "bg-black" }
    ],
    variants: ["40", "41", "42", "43", "44"],
    description: "Tabiiy charm ustki qismi va sirpanmaydigan tagligi bilan baland qo‘njli krossovka.",
    specs: {
      "Ustki qismi": "Tabiiy yumshoq charm",
      "Taglik": "Anti-slip bardoshli kauchuk"
    }
  },
  {
    id: 107,
    sku: 'SW-ST-107',
    name: "Kofe qaynatgich Espresso DeLonghi Style bosimli qahva mashinasi",
    category: "Uy va turmush",
    subCategory: "kitchen",
    price: 1450000,
    oldPrice: 1850000,
    discount: "-21%",
    stock: 21,
    deliveryDays: "1-2 kun",
    badge: "Chegirma -21%",
    colors: [
      { name: "Qora mat", bg: "bg-zinc-800" },
      { name: "Kumush zanglamas", bg: "bg-slate-300" }
    ],
    variants: ["Standart komplekt", "Barista komplekti"],
    description: "15 bar yuqori bosimli italyan uslubidagi espresso va kapuchino tayyorlovchi zamonaviy ixcham qahva mashinasi.",
    specs: {
      "Bosim": "15 Bar professional nasos",
      "Suv baki": "1.2 Litr olinadigan idish",
      "Kapuchinator": "Bug‘li sut ko‘pirtiruvchi naycha"
    }
  },
  {
    id: 108,
    sku: 'SW-WH-108',
    name: "Soch to‘g‘rilovchi va stayler Ion Pro ionli parvarish",
    category: "Go‘zallik va salomatlik",
    subCategory: "hair",
    price: 290000,
    oldPrice: 410000,
    discount: "-29%",
    stock: 11,
    deliveryDays: "1-2 kun",
    badge: "Kafolatlangan",
    colors: [
      { name: "Pushti oltin", bg: "bg-rose-300" },
      { name: "Binafsharang", bg: "bg-purple-400" }
    ],
    variants: ["Standart"],
    description: "Salbiy ionlar generatori va keramika qoplamasi bilan sochlarni kuydirmasdan ipakdek silliq va jozibador qiladi. Mahalliy omborda mavjud.",
    specs: {
      "Harorat diapazoni": "140°C - 230°C raqamli displey",
      "Isish vaqti": "15 soniyada tezkor isish",
      "Qoplama": "Turmalin keramika"
    }
  },
  {
    id: 109,
    sku: 'SW-ST-109',
    name: "Professional fitnes gantel va rezina to‘plami GymKit 20kg",
    category: "Sport va fitnes",
    subCategory: "gym",
    price: 540000,
    oldPrice: 690000,
    discount: "-22%",
    stock: 24,
    deliveryDays: "1-2 kun",
    colors: [
      { name: "Qora-Qizil", bg: "bg-zinc-900" }
    ],
    variants: ["20 kg to‘plam", "30 kg to‘plam"],
    description: "Uy sharoitida kuch va chidamlilik mashqlari uchun mo‘ljallangan yig‘iluvchi gantel va shtanga to‘plami.",
    specs: {
      "Vazni": "20 kg / 30 kg",
      "Qoplama": "Polni qirmaydigan ekologik rezina",
    }
  },
  {
    id: 110,
    sku: 'SW-ST-110',
    name: "LED stol chirog‘i TouchDimmer ko‘zni himoyalovchi",
    category: "Uy va turmush",
    subCategory: "lighting",
    price: 125000,
    oldPrice: 185000,
    discount: "-32%",
    stock: 12,
    deliveryDays: "1-2 kun",
    badge: "Top taklif",
    colors: [
      { name: "Oq", bg: "bg-white border" },
      { name: "Qora", bg: "bg-black" }
    ],
    variants: ["USB quvvatli", "Akkumulyatorli 4000mAh"],
    description: "3 xil yorug‘lik harorati va sensorli boshqaruvga ega zamonaviy stol chirog‘i.",
    specs: {
      "Quvvat": "10W LED",
      "Rang harorati": "3000K - 6000K",
      "Boshqaruv": "Sensorli dimmer"
    }
  }
];
