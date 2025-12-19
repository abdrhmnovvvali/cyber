-- Create ENUM types for Prisma schema
-- Run this in Supabase SQL Editor

-- Create UserRole enum
DO $$ BEGIN
    CREATE TYPE "public"."UserRole" AS ENUM ('USER', 'ADMIN');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Create RiskLevel enum
DO $$ BEGIN
    CREATE TYPE "public"."RiskLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- Update users table: remove default, change type, add default back
ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "role" TYPE "public"."UserRole" USING "role"::"public"."UserRole";
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'USER'::"public"."UserRole";

-- Update messages table: change riskLevel type (no default to worry about)
ALTER TABLE "messages" ALTER COLUMN "riskLevel" TYPE "public"."RiskLevel" USING "riskLevel"::"public"."RiskLevel";

