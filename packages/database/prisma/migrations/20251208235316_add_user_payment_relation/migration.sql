/*
  Warnings:

  - The values [STRIPE] on the enum `PaymentIntegrationType` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `stripeCustomerId` on the `Subscription` table. All the data in the column will be lost.
  - You are about to drop the column `stripeSubscriptionId` on the `Subscription` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "PaymentIntegrationType_new" AS ENUM ('PAYPAL', 'IYZICO', 'PAYTR');
ALTER TABLE "PaymentIntegration" ALTER COLUMN "type" TYPE "PaymentIntegrationType_new" USING ("type"::text::"PaymentIntegrationType_new");
ALTER TYPE "PaymentIntegrationType" RENAME TO "PaymentIntegrationType_old";
ALTER TYPE "PaymentIntegrationType_new" RENAME TO "PaymentIntegrationType";
DROP TYPE "PaymentIntegrationType_old";
COMMIT;

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "userId" TEXT;

-- AlterTable
ALTER TABLE "Subscription" DROP COLUMN "stripeCustomerId",
DROP COLUMN "stripeSubscriptionId";

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
