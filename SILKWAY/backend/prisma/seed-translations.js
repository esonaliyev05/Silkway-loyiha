// [nomi, tavsifi, xususiyatlari]. O'zbekcha asosiy matn seed-data.js da.
const p = (name, description, specs) => ({ name, description, specs });

export const categoryTranslations = {
  Elektronika: { ru: { name: 'Электроника' }, en: { name: 'Electronics' }, zh: { name: '电子产品' } },
  Kiyim: { ru: { name: 'Одежда и обувь' }, en: { name: 'Clothing & Shoes' }, zh: { name: '服装鞋履' } },
  Uy: { ru: { name: 'Дом и быт' }, en: { name: 'Home & Living' }, zh: { name: '家居生活' } },
  Goʻzallik: { ru: { name: 'Красота и здоровье' }, en: { name: 'Beauty & Health' }, zh: { name: '美容健康' } },
  Sport: { ru: { name: 'Спорт и фитнес' }, en: { name: 'Sports & Fitness' }, zh: { name: '运动健身' } },
};

export const productTranslations = {
  'SW-ST-001': {
    ru: p('Беспроводные наушники Air Pro 2 ANC с шумоподавлением', 'Премиальные беспроводные наушники с активным шумоподавлением (ANC). До 30 часов работы, защита от воды IPX5 и чистый микрофон.', { 'Подключение': 'Bluetooth 5.3', 'Время работы': '8 часов (30 часов с кейсом)', 'Зарядка': 'Быстрая зарядка Type-C', 'Гарантия': '1 год официальной гарантии' }),
    en: p('Air Pro 2 ANC Wireless Noise-Cancelling Earbuds', 'Premium wireless earbuds with active noise cancellation (ANC). Up to 30 hours of battery life, IPX5 water resistance and a clear microphone.', { Connection: 'Bluetooth 5.3', 'Battery life': '8 hours (30 hours with case)', Charging: 'Type-C fast charging', Warranty: '1-year official warranty' }),
    zh: p('Air Pro 2 ANC 主动降噪无线耳机', '搭载主动降噪（ANC）系统的高端无线耳机，续航长达 30 小时，IPX5 防水，麦克风清晰。', { 连接方式: '蓝牙 5.3', 续航时间: '8 小时（含充电盒 30 小时）', 充电: 'Type-C 快充', 保修: '1 年官方保修' }),
  },
  'SW-ST-002': {
    ru: p('Смарт-часы Series 9 с AMOLED-дисплеем и датчиком ЭКГ', 'Современные смарт-часы с большим ярким AMOLED-дисплеем, мониторингом шагов и сна и точным измерением кислорода в крови.', { 'Экран': '1,9 дюйма Retina AMOLED', 'Батарея': '390 мА·ч (до 7 дней)', 'Водозащита': '5ATM (до 50 метров)', 'Звонки': 'Звонки через Bluetooth' }),
    en: p('Series 9 Smart Watch with AMOLED Display and ECG Sensor', 'A modern smart watch with a large bright AMOLED display, step and sleep tracking, and accurate blood oxygen measurement.', { Display: '1.9-inch Retina AMOLED', Battery: '390 mAh (up to 7 days)', 'Water resistance': '5ATM (up to 50 metres)', Calls: 'Bluetooth calling' }),
    zh: p('Series 9 智能手表 AMOLED 屏 心电监测', '现代智能手表，配备大尺寸明亮 AMOLED 屏幕，支持计步、睡眠监测和精准血氧测量。', { 屏幕: '1.9 英寸 Retina AMOLED', 电池: '390 mAh（最长 7 天）', 防水: '5ATM（50 米）', 通话: '蓝牙通话' }),
  },
  'SW-ST-003': {
    ru: p('Лёгкие беговые кроссовки Sport Comfort Ultra', 'Дышащая сетчатая ткань и специальная амортизирующая подошва создают комфорт для тренировок и повседневной носки.', { 'Материал': 'Технологичный дышащий сетчатый текстиль', 'Подошва': 'Мягкая амортизация из пены EVA', 'Сезон': 'Весна / Лето / Осень' }),
    en: p('Sport Comfort Ultra Lightweight Running Shoes', 'Breathable mesh fabric and a cushioned sole provide comfort for workouts and everyday wear.', { Material: 'Breathable technical mesh textile', Sole: 'Soft EVA foam cushioning', Season: 'Spring / Summer / Autumn' }),
    zh: p('Sport Comfort Ultra 轻量跑步鞋', '透气网布与专业缓震鞋底，为运动训练和日常穿着带来舒适体验。', { 材质: '科技透气网布', 鞋底: 'EVA 柔软缓震', 季节: '春 / 夏 / 秋' }),
  },
  'SW-ST-004': {
    ru: p('Мужское классическое чёрное худи TechFleece 2026', 'Плотное, удобное и современное премиальное худи из хлопка.', { 'Состав': '95% хлопок, 5% эластан', 'Крой': 'Удобный оверсайз' }),
    en: p("Men's Classic Black Hoodie TechFleece 2026", 'A thick, comfortable and modern premium hoodie made of cotton.', { Composition: '95% cotton, 5% elastane', Fit: 'Comfortable oversize fit' }),
    zh: p('TechFleece 2026 男士经典黑色卫衣', '棉质高端卫衣，厚实舒适，款式时尚。', { 成分: '95% 棉，5% 氨纶', 版型: '舒适宽松版' }),
  },
  'SW-WH-005': {
    ru: p('Мини робот-пылесос SmartClean с картой помещения', 'Компактный пылесос с управлением через приложение, который объезжает препятствия. Есть в наличии на местном складе, доставка за 1–2 дня.', { 'Мощность всасывания': '2500 Па', 'Аккумулятор': '2600 мА·ч', 'Управление': 'Приложение по Wi-Fi и пульт' }),
    en: p('SmartClean Mini Robot Vacuum with Room Mapping', 'A compact app-controlled vacuum that avoids obstacles. In stock at our local warehouse, delivered in 1-2 days.', { 'Suction power': '2500 Pa', Battery: '2600 mAh', Control: 'Wi-Fi app and remote' }),
    zh: p('SmartClean 迷你扫地机器人 房间地图', '可通过手机应用控制、自动避障的小巧扫地机。本地仓库现货，1-2 天送达。', { 吸力: '2500 Pa', 电池: '2600 mAh', 控制方式: 'Wi-Fi 应用和遥控器' }),
  },
  'SW-WH-006': {
    ru: p('Портативная Bluetooth-колонка BassBoost с RGB-подсветкой', 'Портативная колонка с мощным басом и динамической RGB-подсветкой на 360°. Есть на местном складе, отправка в день заказа.', { 'Мощность': '15 Вт RMS', 'Аккумулятор': '1800 мА·ч (до 10 часов)', 'Защита': 'Водозащита IPX6' }),
    en: p('BassBoost Portable Bluetooth Speaker with RGB Lighting', 'A portable speaker with powerful bass and 360° dynamic RGB lighting. In stock locally, shipped the same day.', { Power: '15 W RMS', Battery: '1800 mAh (up to 10 hours)', Protection: 'IPX6 water resistance' }),
    zh: p('BassBoost 便携式蓝牙音箱 RGB 灯效', '低音强劲，配有 360° 动态 RGB 灯光的便携音箱。本地仓库现货，下单当天发货。', { 功率: '15 瓦 RMS', 电池: '1800 mAh（最长 10 小时）', 防护: 'IPX6 防水' }),
  },
  'SW-WH-101': {
    ru: p('Смартфон Xiaomi Redmi Note 13 Pro 8/256 ГБ, камера 200 Мп', 'Xiaomi Redmi Note 13 Pro с современной сверхчёткой камерой 200 Мп. На местном складе, IMEI зарегистрирован.', { 'Процессор': 'MediaTek Helio G99-Ultra', 'Оперативная память (RAM)': '8 ГБ LPDDR4X', 'Встроенная память (ROM)': '256 ГБ UFS 2.2', 'Ёмкость батареи': '5000 мА·ч (быстрая зарядка 67 Вт)' }),
    en: p('Xiaomi Redmi Note 13 Pro 8/256GB Smartphone, 200MP Camera', 'Xiaomi Redmi Note 13 Pro with a modern ultra-clear 200 MP camera. In our local warehouse with a registered IMEI.', { Processor: 'MediaTek Helio G99-Ultra', 'Memory (RAM)': '8 GB LPDDR4X', 'Storage (ROM)': '256 GB UFS 2.2', 'Battery capacity': '5000 mAh (67W fast charging)' }),
    zh: p('小米 Redmi Note 13 Pro 8/256GB 2 亿像素手机', '小米 Redmi Note 13 Pro 配备 2 亿像素超清相机。本地仓库现货，IMEI 已注册。', { 处理器: 'MediaTek Helio G99-Ultra', '运行内存 (RAM)': '8 GB LPDDR4X', '存储空间 (ROM)': '256 GB UFS 2.2', 电池容量: '5000 mAh（67W 快充）' }),
  },
  'SW-ST-102': {
    ru: p('Ноутбук Lenovo ThinkBook 16+ Core Ultra 5 32 ГБ/1 ТБ SSD', 'Мощный ноутбук для работы и программирования. Экран 2.5K 120 Гц обеспечивает высокую точность цветопередачи.', { 'Процессор': 'Intel Core Ultra 5 125H', 'Экран': '16 дюймов 2.5K 120 Гц IPS', 'Оперативная память': '32 ГБ LPDDR5X', 'Накопитель': '1 ТБ PCIe 4.0 SSD' }),
    en: p('Lenovo ThinkBook 16+ Laptop Core Ultra 5 32GB/1TB SSD', 'A powerful laptop for work and programming. The 2.5K 120Hz display delivers high colour accuracy.', { Processor: 'Intel Core Ultra 5 125H', Display: '16-inch 2.5K 120Hz IPS', Memory: '32 GB LPDDR5X', Storage: '1 TB PCIe 4.0 SSD' }),
    zh: p('联想 ThinkBook 16+ 笔记本 Core Ultra 5 32GB/1TB', '适合办公与编程的高性能笔记本，2.5K 120Hz 屏幕色彩精准。', { 处理器: 'Intel Core Ultra 5 125H', 屏幕: '16 英寸 2.5K 120Hz IPS', 内存: '32 GB LPDDR5X', 硬盘: '1 TB PCIe 4.0 SSD' }),
  },
  'SW-ST-105': {
    ru: p('Умный робот-пылесос Roborock Q7 Max с автоматической станцией', 'Мощность всасывания 4200 Па и навигация LiDAR обеспечивают глубокую и чистую уборку полов.', { 'Навигация': 'Лазерная карта PreciSense LiDAR', 'Мощность всасывания': '4200 Па', 'Объём контейнера': '470 мл пыль, 350 мл вода' }),
    en: p('Roborock Q7 Max Smart Robot Vacuum with Auto Station', '4200 Pa suction power and LiDAR navigation give your floors a deep, thorough clean.', { Navigation: 'PreciSense LiDAR laser mapping', 'Suction power': '4200 Pa', 'Tank capacity': '470 ml dust, 350 ml water' }),
    zh: p('石头 Roborock Q7 Max 扫地机器人 带自动基站', '4200 Pa 强劲吸力与 LiDAR 导航，深度清洁地面。', { 导航: 'PreciSense LiDAR 激光地图', 吸力: '4200 Pa', 容量: '尘盒 470 ml，水箱 350 ml' }),
  },
  'SW-WH-106': {
    ru: p('Беспроводные наушники Sony WH-1000XM5 ANC', 'Одни из самых передовых наушников с шумоподавлением. 8 микрофонов и 2 процессора передают безупречный звук.', { 'Динамик': '30 мм специальной разработки', 'Батарея': '30 часов с ANC', 'Кодеки': 'LDAC, AAC, SBC' }),
    en: p('Sony WH-1000XM5 ANC Wireless Headphones', 'Some of the most advanced noise-cancelling headphones. 8 microphones and 2 processors deliver flawless sound.', { Driver: '30 mm, specially designed', Battery: '30 hours with ANC', Codecs: 'LDAC, AAC, SBC' }),
    zh: p('索尼 WH-1000XM5 主动降噪无线耳机', '先进的降噪耳机，8 个麦克风和 2 颗处理器带来纯净音质。', { 发声单元: '30 mm 专门设计', 电池: '开启降噪 30 小时', 编解码器: 'LDAC、AAC、SBC' }),
  },
  'SW-ST-103': {
    ru: p('Мужской спортивный костюм TechFleece 2026, новая коллекция', 'Мужской спортивный костюм из дышащей эластичной ткани TechFleece. Эргономичный крой не сковывает движений.', { 'Материал': '80% хлопок, 20% полиэстер', 'Сезон': 'Весна / Осень / Зима', 'Карманы': 'Со скрытой молнией' }),
    en: p("Men's TechFleece 2026 Tracksuit, New Collection", "A men's tracksuit in breathable, stretchy TechFleece fabric. The ergonomic cut allows freedom of movement.", { Material: '80% cotton, 20% polyester', Season: 'Spring / Autumn / Winter', Pockets: 'With hidden zips' }),
    zh: p('TechFleece 2026 男士运动套装 新款', '采用透气弹力 TechFleece 面料的男士运动套装，人体工学剪裁，活动自如。', { 材质: '80% 棉，20% 聚酯纤维', 季节: '春 / 秋 / 冬', 口袋: '隐藏式拉链' }),
  },
  'SW-ST-104': {
    ru: p('Кроссовки Original Retro High Sneakers с кожаным верхом', 'Высокие кроссовки с верхом из натуральной кожи и нескользящей подошвой.', { 'Верх': 'Мягкая натуральная кожа', 'Подошва': 'Прочная нескользящая резина' }),
    en: p('Original Retro High Sneakers with Leather Upper', 'High-top sneakers with a genuine leather upper and an anti-slip sole.', { Upper: 'Soft genuine leather', Sole: 'Durable anti-slip rubber' }),
    zh: p('Original Retro High 高帮真皮运动鞋', '真皮鞋面、防滑鞋底的高帮运动鞋。', { 鞋面: '柔软真皮', 鞋底: '耐磨防滑橡胶' }),
  },
  'SW-ST-107': {
    ru: p('Кофемашина Espresso DeLonghi Style рожкового типа', 'Современная компактная кофемашина с давлением 15 бар для эспрессо и капучино в итальянском стиле.', { 'Давление': 'Профессиональная помпа 15 бар', 'Резервуар для воды': 'Съёмный, 1,2 литра', 'Капучинатор': 'Паровая трубка для молочной пены' }),
    en: p('Espresso DeLonghi Style Pump Coffee Machine', 'A modern compact 15-bar coffee machine for Italian-style espresso and cappuccino.', { Pressure: '15-bar professional pump', 'Water tank': 'Removable, 1.2 litres', 'Milk frother': 'Steam wand for milk foam' }),
    zh: p('Espresso DeLonghi 风格泵压式咖啡机', '15 巴高压的现代小型咖啡机，可制作意式浓缩和卡布奇诺。', { 压力: '15 巴专业泵', 水箱: '可拆卸，1.2 升', 奶泡器: '蒸汽奶泡管' }),
  },
  'SW-WH-108': {
    ru: p('Выпрямитель и стайлер для волос Ion Pro с ионизацией', 'Генератор отрицательных ионов и керамическое покрытие делают волосы гладкими, как шёлк, не обжигая их. Есть на местном складе.', { 'Диапазон температур': '140–230 °C, цифровой дисплей', 'Время нагрева': 'Быстрый нагрев за 15 секунд', 'Покрытие': 'Турмалиновая керамика' }),
    en: p('Ion Pro Ionic Hair Straightener and Styler', 'A negative ion generator and ceramic coating leave hair silky smooth without burning it. In stock at our local warehouse.', { 'Temperature range': '140°C - 230°C, digital display', 'Heat-up time': 'Fast 15-second heating', Coating: 'Tourmaline ceramic' }),
    zh: p('Ion Pro 负离子直发造型器', '负离子发生器与陶瓷涂层，不伤发，令秀发如丝般顺滑。本地仓库现货。', { 温度范围: '140°C - 230°C 数字显示', 加热时间: '15 秒快速加热', 涂层: '电气石陶瓷' }),
  },
  'SW-ST-109': {
    ru: p('Профессиональный набор гантелей GymKit 20 кг с резиновым покрытием', 'Разборный набор гантелей и штанги для силовых тренировок и развития выносливости дома.', { 'Вес': '20 кг / 30 кг', 'Покрытие': 'Экологичная резина, не царапает пол' }),
    en: p('GymKit 20kg Professional Rubber Dumbbell Set', 'An adjustable dumbbell and barbell set for strength and endurance training at home.', { Weight: '20 kg / 30 kg', Coating: 'Eco-friendly rubber that protects floors' }),
    zh: p('GymKit 20kg 专业包胶哑铃套装', '可拆装哑铃杠铃套装，适合居家力量与耐力训练。', { 重量: '20 kg / 30 kg', 涂层: '环保橡胶，不伤地板' }),
  },
  'SW-ST-110': {
    ru: p('Настольная LED-лампа TouchDimmer с защитой глаз', 'Современная настольная лампа с 3 режимами цветовой температуры и сенсорным управлением.', { 'Мощность': '10 Вт LED', 'Цветовая температура': '3000K - 6000K', 'Управление': 'Сенсорный диммер' }),
    en: p('TouchDimmer Eye-Care LED Desk Lamp', 'A modern desk lamp with 3 colour temperatures and touch control.', { Power: '10W LED', 'Colour temperature': '3000K - 6000K', Control: 'Touch dimmer' }),
    zh: p('TouchDimmer 护眼 LED 台灯', '现代台灯，3 种色温，触控操作。', { 功率: '10W LED', 色温: '3000K - 6000K', 控制方式: '触控调光' }),
  },
};
