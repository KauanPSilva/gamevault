-- CreateEnum
CREATE TYPE "StockReservationStatus" AS ENUM ('RESERVED', 'CONSUMED', 'RELEASED');

-- AlterTable
ALTER TABLE "Game" ADD COLUMN     "reservedStock" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "stock" INTEGER NOT NULL DEFAULT 50;

-- Inventory integrity constraints
ALTER TABLE "Game"
ADD CONSTRAINT "Game_stock_non_negative"
CHECK ("stock" >= 0);

ALTER TABLE "Game"
ADD CONSTRAINT "Game_reserved_stock_non_negative"
CHECK ("reservedStock" >= 0);

ALTER TABLE "Game"
ADD CONSTRAINT "Game_reserved_stock_within_stock"
CHECK ("reservedStock" <= "stock");

-- CreateTable
CREATE TABLE "StockReservation" (
    "id" TEXT NOT NULL,
    "status" "StockReservationStatus" NOT NULL DEFAULT 'RESERVED',
    "paymentId" TEXT NOT NULL,
    "gameId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StockReservation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StockReservation_gameId_status_idx" ON "StockReservation"("gameId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "StockReservation_paymentId_gameId_key" ON "StockReservation"("paymentId", "gameId");

-- AddForeignKey
ALTER TABLE "StockReservation" ADD CONSTRAINT "StockReservation_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StockReservation" ADD CONSTRAINT "StockReservation_gameId_fkey" FOREIGN KEY ("gameId") REFERENCES "Game"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
