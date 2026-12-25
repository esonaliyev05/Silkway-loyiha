-- Xitoy marketpleyslari va yuan kursi olib tashlanadi; sotuvchi, ombor, sharh va yetkazish tariflari qo'shiladi.
-- Mavjud buyurtmalar, ularning summalari va mahsulotlar saqlanadi.

-- CreateEnum
CREATE TYPE "SellerStatus" AS ENUM ('pending', 'approved', 'rejected', 'blocked');

-- CreateEnum
CREATE TYPE "PaymentPlan" AS ENUM ('half', 'full');

-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'seller';

-- CreateTable
CREATE TABLE "SellerProfile" (
    "userId" TEXT NOT NULL,
    "shopName" TEXT NOT NULL,
    "description" TEXT NOT NULL DEFAULT '',
    "status" "SellerStatus" NOT NULL DEFAULT 'pending',
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SellerProfile_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "Warehouse" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL DEFAULT '',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Warehouse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" TEXT NOT NULL,
    "productId" INTEGER NOT NULL,
    "userId" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "text" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliveryConfig" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "baseFee" DECIMAL(18,0) NOT NULL,
    "freeFrom" DECIMAL(18,0) NOT NULL,
    "profitMarginPercent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "sellerCommissionPercent" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeliveryConfig_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliveryRule" (
    "region" TEXT NOT NULL,
    "fee" DECIMAL(18,0) NOT NULL,
    "freeFrom" DECIMAL(18,0),

    CONSTRAINT "DeliveryRule_pkey" PRIMARY KEY ("region")
);


-- Yangi ustunlar
ALTER TABLE "Order" ADD COLUMN "paymentPlan" "PaymentPlan" NOT NULL DEFAULT 'half';
ALTER TABLE "OrderItem" ADD COLUMN "sellerId" TEXT,
ADD COLUMN "profitPercent" DECIMAL(5,2) NOT NULL DEFAULT 0,
ADD COLUMN "stockTaken" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Product" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "sellerId" TEXT,
ADD COLUMN "warehouseId" TEXT;

-- Ma'lumotlarni ko'chirish
INSERT INTO "Warehouse" ("id", "name", "city") VALUES ('wh-tashkent', 'Toshkent ombori', 'Toshkent shahri');
UPDATE "Product" SET "warehouseId" = 'wh-tashkent';
ALTER TABLE "Product" ALTER COLUMN "warehouseId" SET NOT NULL;

INSERT INTO "DeliveryConfig" ("id", "baseFee", "freeFrom", "profitMarginPercent")
SELECT 1, "localShippingBaseUzs", 500000, "profitMarginPercent" FROM "CurrencyConfig" WHERE "id" = 1;

UPDATE "OrderItem" i SET "profitPercent" = o."profitMarginPercent" FROM "Order" o WHERE o."id" = i."orderId";
-- Xitoy tovarlari hech qachon ombordan ayirilmagan: bekor qilinsa qoldiq soxta ko'paymasin
UPDATE "OrderItem" SET "stockTaken" = false WHERE "sourceType" = 'china';
UPDATE "OrderItem" i SET "stockTaken" = false FROM "Order" o WHERE o."id" = i."orderId" AND o."status" = 'Cancelled';

-- Xitoydan keltiriladigan tovarlarning haqiqiy qoldig'i noma'lum: xodim kiritmaguncha 0
UPDATE "Product" SET "stock" = 0, "deliveryDays" = '1-2 kun', "sku" = replace("sku", 'SW-CN-', 'SW-ST-') WHERE "sourceType" = 'china';
UPDATE "Product" SET "badge" = NULL WHERE "badge" ~* 'poizon|taobao|1688|tmall|temu|alibaba|xitoy|avia';
-- Reyting endi faqat haqiqiy sharhlardan hisoblanadi
UPDATE "Product" SET "rating" = 0, "reviewsCount" = 0;

UPDATE "Order" SET "status" = CASE WHEN "status" = 'Arrived at Uzbekistan Warehouse' THEN 'Packed at Warehouse' ELSE 'Confirmed' END
WHERE "status" IN ('Purchased from China', 'Arrived at Chinese Warehouse', 'Shipped to Uzbekistan', 'Arrived at Uzbekistan Warehouse');
UPDATE "OrderStatusHistory" SET "status" = CASE WHEN "status" = 'Arrived at Uzbekistan Warehouse' THEN 'Packed at Warehouse' ELSE 'Confirmed' END
WHERE "status" IN ('Purchased from China', 'Arrived at Chinese Warehouse', 'Shipped to Uzbekistan', 'Arrived at Uzbekistan Warehouse');

-- Eskilarini olib tashlash
-- DropIndex
DROP INDEX "Product_sourceType_idx";

-- AlterTable
ALTER TABLE "Order" DROP COLUMN "chinaHub",
DROP COLUMN "exchangeRateAtOrder",
DROP COLUMN "profitMarginPercent",
DROP COLUMN "sourceType";

-- AlterTable
ALTER TABLE "OrderItem" DROP COLUMN "platform",
DROP COLUMN "sourceType";

-- AlterTable
ALTER TABLE "Product" DROP COLUMN "platform",
DROP COLUMN "priceCny",
DROP COLUMN "sourceType",
DROP COLUMN "sourceUrl",
DROP COLUMN "storeName",
DROP COLUMN "warehouseLocation";

-- DropTable
DROP TABLE "CurrencyConfig";

-- DropTable
DROP TABLE "CurrencyHistory";

-- DropEnum
DROP TYPE "OrderSourceType";

-- DropEnum
DROP TYPE "SourceType";


-- CreateIndex
CREATE UNIQUE INDEX "SellerProfile_shopName_key" ON "SellerProfile"("shopName");

-- CreateIndex
CREATE UNIQUE INDEX "Warehouse_name_key" ON "Warehouse"("name");

-- CreateIndex
CREATE INDEX "Review_productId_createdAt_idx" ON "Review"("productId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Review_productId_userId_key" ON "Review"("productId", "userId");

-- CreateIndex
CREATE INDEX "OrderItem_sellerId_idx" ON "OrderItem"("sellerId");

-- CreateIndex
CREATE INDEX "OrderItem_productId_idx" ON "OrderItem"("productId");

-- CreateIndex
CREATE INDEX "Product_warehouseId_idx" ON "Product"("warehouseId");

-- CreateIndex
CREATE INDEX "Product_sellerId_idx" ON "Product"("sellerId");

-- AddForeignKey
ALTER TABLE "SellerProfile" ADD CONSTRAINT "SellerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "Warehouse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "SellerProfile"("userId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "SellerProfile"("userId") ON DELETE SET NULL ON UPDATE CASCADE;

