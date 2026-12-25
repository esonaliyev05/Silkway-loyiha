-- Mavjud admin hisobi boss bo'ladi
ALTER TYPE "Role" RENAME VALUE 'admin' TO 'boss';
ALTER TYPE "Role" ADD VALUE 'manager' BEFORE 'boss';

ALTER TABLE "User" ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true, ADD COLUMN "adminNote" TEXT;

ALTER TABLE "CurrencyConfig" ADD COLUMN "profitMarginPercent" DECIMAL(5,2) NOT NULL DEFAULT 0;
ALTER TABLE "CurrencyHistory" ADD COLUMN "profitMarginPercent" DECIMAL(5,2) NOT NULL DEFAULT 0;

CREATE TABLE "Courier" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "vehicle" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Courier_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Courier_phone_key" ON "Courier"("phone");

ALTER TABLE "Order"
    ADD COLUMN "courierId" TEXT,
    ADD COLUMN "chinaHub" TEXT,
    ADD COLUMN "profitMarginPercent" DECIMAL(5,2) NOT NULL DEFAULT 0;
CREATE INDEX "Order_courierId_idx" ON "Order"("courierId");
ALTER TABLE "Order" ADD CONSTRAINT "Order_courierId_fkey" FOREIGN KEY ("courierId") REFERENCES "Courier"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TYPE "StockReason" AS ENUM ('created', 'adjustment', 'order', 'cancelled');
CREATE TABLE "StockMovement" (
    "id" TEXT NOT NULL,
    "productId" INTEGER,
    "productName" TEXT NOT NULL,
    "delta" INTEGER NOT NULL,
    "stockAfter" INTEGER NOT NULL,
    "reason" "StockReason" NOT NULL,
    "orderNumber" TEXT,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StockMovement_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "StockMovement_createdAt_idx" ON "StockMovement"("createdAt");
CREATE INDEX "StockMovement_productId_createdAt_idx" ON "StockMovement"("productId", "createdAt");
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "StockMovement" ADD CONSTRAINT "StockMovement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE TABLE "StaffActivity" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StaffActivity_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "StaffActivity_userId_createdAt_idx" ON "StaffActivity"("userId", "createdAt");
CREATE INDEX "StaffActivity_createdAt_idx" ON "StaffActivity"("createdAt");
ALTER TABLE "StaffActivity" ADD CONSTRAINT "StaffActivity_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "Setting" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    CONSTRAINT "Setting_pkey" PRIMARY KEY ("key")
);
