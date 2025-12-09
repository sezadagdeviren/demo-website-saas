-- CreateEnum
CREATE TYPE "HostingProvider" AS ENUM ('PLATFORM', 'CPANEL', 'PLESK', 'DIRECTADMIN', 'CUSTOM');

-- AlterTable
ALTER TABLE "Site" ADD COLUMN     "dbHost" TEXT,
ADD COLUMN     "dbName" TEXT,
ADD COLUMN     "dbPassword" TEXT,
ADD COLUMN     "dbPort" INTEGER DEFAULT 3306,
ADD COLUMN     "dbUsername" TEXT,
ADD COLUMN     "deploymentPath" TEXT,
ADD COLUMN     "ftpHost" TEXT,
ADD COLUMN     "ftpPassword" TEXT,
ADD COLUMN     "ftpPort" INTEGER DEFAULT 21,
ADD COLUMN     "ftpUsername" TEXT,
ADD COLUMN     "hostingProvider" "HostingProvider" NOT NULL DEFAULT 'PLATFORM',
ADD COLUMN     "serverHostname" TEXT,
ADD COLUMN     "serverIp" TEXT;

-- CreateTable
CREATE TABLE "HostingConfiguration" (
    "id" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "controlPanelUrl" TEXT,
    "controlPanelUser" TEXT,
    "controlPanelPass" TEXT,
    "apiToken" TEXT,
    "sslEnabled" BOOLEAN NOT NULL DEFAULT false,
    "sslProvider" TEXT,
    "sslExpiryDate" TIMESTAMP(3),
    "sslAutoRenew" BOOLEAN NOT NULL DEFAULT true,
    "backupEnabled" BOOLEAN NOT NULL DEFAULT false,
    "backupFrequency" TEXT,
    "lastBackupDate" TIMESTAMP(3),
    "backupLocation" TEXT,
    "backupRetention" INTEGER,
    "diskQuota" DOUBLE PRECISION,
    "diskUsed" DOUBLE PRECISION,
    "bandwidthQuota" DOUBLE PRECISION,
    "bandwidthUsed" DOUBLE PRECISION,
    "lastResourceCheck" TIMESTAMP(3),
    "phpVersion" TEXT,
    "webServer" TEXT,
    "customSettings" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lastDeployedAt" TIMESTAMP(3),
    "lastDeployedBy" TEXT,

    CONSTRAINT "HostingConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "HostingConfiguration_siteId_key" ON "HostingConfiguration"("siteId");

-- AddForeignKey
ALTER TABLE "HostingConfiguration" ADD CONSTRAINT "HostingConfiguration_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE CASCADE ON UPDATE CASCADE;
