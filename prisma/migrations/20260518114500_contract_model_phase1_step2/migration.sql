-- فاز ۱ مرحله ۲: هم‌راستا کردن جدول contracts با مدل جدید

ALTER TABLE "contracts" ADD COLUMN "description" TEXT;

UPDATE "contracts" SET "description" = "subject" WHERE "subject" IS NOT NULL;

UPDATE "contracts"
SET "contractNumber" = 'CN-' || "id"
WHERE "contractNumber" IS NULL OR TRIM(BOTH FROM "contractNumber") = '';

UPDATE "contracts"
SET "startDate" = COALESCE("startDate", "registeredAt")
WHERE "startDate" IS NULL;

DROP INDEX IF EXISTS "contracts_registeredAt_idx";

ALTER TABLE "contracts" RENAME COLUMN "registeredAt" TO "createdAt";

CREATE INDEX "contracts_createdAt_idx" ON "contracts"("createdAt");

ALTER TABLE "contracts" DROP COLUMN "subject";
ALTER TABLE "contracts" DROP COLUMN "partyA";
ALTER TABLE "contracts" DROP COLUMN "partyB";
ALTER TABLE "contracts" DROP COLUMN "paymentTerms";
ALTER TABLE "contracts" DROP COLUMN "fileUrl";

ALTER TABLE "contracts" ALTER COLUMN "contractNumber" SET NOT NULL;
ALTER TABLE "contracts" ALTER COLUMN "startDate" SET NOT NULL;

ALTER TABLE "contracts" ALTER COLUMN "id" SET DEFAULT (gen_random_uuid()::text);
