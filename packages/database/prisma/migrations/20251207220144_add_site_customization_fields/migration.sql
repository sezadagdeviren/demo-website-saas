/*
  Warnings:

  - You are about to drop the column `configurationId` on the `Site` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[siteId]` on the table `SiteConfiguration` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "Site" DROP CONSTRAINT "Site_configurationId_fkey";

-- AlterTable
ALTER TABLE "Site" DROP COLUMN "configurationId";

-- AlterTable
ALTER TABLE "SiteConfiguration" ADD COLUMN     "apiKeys" JSONB,
ADD COLUMN     "blockOrder" JSONB,
ADD COLUMN     "brandSettings" JSONB,
ADD COLUMN     "customCode" JSONB,
ADD COLUMN     "globalStyles" JSONB,
ADD COLUMN     "lastUpdatedBy" TEXT,
ADD COLUMN     "siteId" TEXT,
ADD COLUMN     "typography" JSONB,
ADD COLUMN     "visualContent" JSONB,
ALTER COLUMN "config" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "SiteConfiguration_siteId_key" ON "SiteConfiguration"("siteId");

-- AddForeignKey
ALTER TABLE "SiteConfiguration" ADD CONSTRAINT "SiteConfiguration_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
