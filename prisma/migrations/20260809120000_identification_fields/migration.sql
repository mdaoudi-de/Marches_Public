-- AlterTable
ALTER TABLE "Market" ADD COLUMN     "amiNumber" TEXT;

-- AlterTable
ALTER TABLE "PurchaseRequest" ADD COLUMN     "budgetCode" TEXT,
ADD COLUMN     "procedureType" TEXT;
