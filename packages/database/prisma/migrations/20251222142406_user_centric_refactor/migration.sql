/*
  Warnings:

  - You are about to drop the column `organizationId` on the `AuditLog` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `FeatureFlag` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `MediaAsset` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `Payment` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `PaymentIntegration` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `Site` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `Subscription` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `TenantSettings` table. All the data in the column will be lost.
  - You are about to drop the column `organizationId` on the `UsageQuota` table. All the data in the column will be lost.
  - You are about to drop the `Organization` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `OrganizationUser` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[userId,name]` on the table `FeatureFlag` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,slug,environment]` on the table `Site` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId]` on the table `TenantSettings` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,quotaType]` on the table `UsageQuota` will be added. If there are existing duplicate values, this will fail.
  - Made the column `userId` on table `AuditLog` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `userId` to the `FeatureFlag` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `MediaAsset` table without a default value. This is not possible if the table is not empty.
  - Made the column `userId` on table `Payment` required. This step will fail if there are existing NULL values in that column.
  - Added the required column `userId` to the `PaymentIntegration` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Site` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `Subscription` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `TenantSettings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `userId` to the `UsageQuota` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
-- CREATE TYPE "UserType" AS ENUM ('INDIVIDUAL', 'CORPORATE'); -- Already created in 20251222040327_add_user_extra_fields

-- DropForeignKey
ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "FeatureFlag" DROP CONSTRAINT "FeatureFlag_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "MediaAsset" DROP CONSTRAINT "MediaAsset_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "OrganizationUser" DROP CONSTRAINT "OrganizationUser_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "OrganizationUser" DROP CONSTRAINT "OrganizationUser_userId_fkey";

-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Payment" DROP CONSTRAINT "Payment_userId_fkey";

-- DropForeignKey
ALTER TABLE "PaymentIntegration" DROP CONSTRAINT "PaymentIntegration_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Site" DROP CONSTRAINT "Site_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "Subscription" DROP CONSTRAINT "Subscription_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "TenantSettings" DROP CONSTRAINT "TenantSettings_organizationId_fkey";

-- DropForeignKey
ALTER TABLE "UsageQuota" DROP CONSTRAINT "UsageQuota_organizationId_fkey";

-- DropIndex
DROP INDEX "FeatureFlag_organizationId_name_key";

-- DropIndex
DROP INDEX "MediaAsset_organizationId_idx";

-- DropIndex
DROP INDEX "Site_organizationId_slug_environment_key";

-- DropIndex
DROP INDEX "TenantSettings_organizationId_key";

-- DropIndex
DROP INDEX "UsageQuota_organizationId_quotaType_key";

-- AlterTable
ALTER TABLE "AuditLog" DROP COLUMN "organizationId",
ALTER COLUMN "userId" SET NOT NULL;

-- AlterTable
ALTER TABLE "FeatureFlag" DROP COLUMN "organizationId",
ADD COLUMN     "userId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "MediaAsset" DROP COLUMN "organizationId",
ADD COLUMN     "userId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Payment" DROP COLUMN "organizationId",
ALTER COLUMN "currency" SET DEFAULT 'TRY',
ALTER COLUMN "userId" SET NOT NULL;

-- AlterTable
ALTER TABLE "PaymentIntegration" DROP COLUMN "organizationId",
ADD COLUMN     "userId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Site" DROP COLUMN "organizationId",
ADD COLUMN     "userId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Subscription" DROP COLUMN "organizationId",
ADD COLUMN     "userId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "TenantSettings" DROP COLUMN "organizationId",
ADD COLUMN     "userId" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "UsageQuota" DROP COLUMN "organizationId",
ADD COLUMN     "userId" TEXT NOT NULL;

-- AlterTable
-- ALTER TABLE "User" ADD COLUMN     "address" TEXT,
-- ADD COLUMN     "city" TEXT,
-- ADD COLUMN     "companyName" TEXT,
-- ADD COLUMN     "district" TEXT,
-- ADD COLUMN     "phone" TEXT,
-- ADD COLUMN     "taxNumber" TEXT,
-- ADD COLUMN     "taxOffice" TEXT,
-- ADD COLUMN     "userType" "UserType" NOT NULL DEFAULT 'INDIVIDUAL',
-- ADD COLUMN     "zip" TEXT;

-- DropTable
DROP TABLE "Organization";

-- DropTable
DROP TABLE "OrganizationUser";

-- DropEnum
DROP TYPE "OrganizationRole";

-- CreateIndex
CREATE UNIQUE INDEX "FeatureFlag_userId_name_key" ON "FeatureFlag"("userId", "name");

-- CreateIndex
CREATE INDEX "MediaAsset_userId_idx" ON "MediaAsset"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Site_userId_slug_environment_key" ON "Site"("userId", "slug", "environment");

-- CreateIndex
CREATE UNIQUE INDEX "TenantSettings_userId_key" ON "TenantSettings"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UsageQuota_userId_quotaType_key" ON "UsageQuota"("userId", "quotaType");

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Site" ADD CONSTRAINT "Site_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PaymentIntegration" ADD CONSTRAINT "PaymentIntegration_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TenantSettings" ADD CONSTRAINT "TenantSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UsageQuota" ADD CONSTRAINT "UsageQuota_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FeatureFlag" ADD CONSTRAINT "FeatureFlag_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MediaAsset" ADD CONSTRAINT "MediaAsset_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
