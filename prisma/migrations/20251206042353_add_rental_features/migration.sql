-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "PropertyStatus" ADD VALUE 'INSPECTION_PENDING';
ALTER TYPE "PropertyStatus" ADD VALUE 'MAINTENANCE';
ALTER TYPE "PropertyStatus" ADD VALUE 'RESERVED';

-- AlterTable
ALTER TABLE "Property" ADD COLUMN     "rentedAt" TIMESTAMP(3),
ADD COLUMN     "rentedById" TEXT;

-- CreateIndex
CREATE INDEX "Property_rentedById_idx" ON "Property"("rentedById");

-- AddForeignKey
ALTER TABLE "Property" ADD CONSTRAINT "Property_rentedById_fkey" FOREIGN KEY ("rentedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
