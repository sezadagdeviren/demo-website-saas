-- CreateEnum
CREATE TYPE "SiteStatus" AS ENUM ('ACTIVE', 'SUSPENDED', 'DELETED');

-- AlterTable
ALTER TABLE "Site" ADD COLUMN     "status" "SiteStatus" NOT NULL DEFAULT 'ACTIVE';
