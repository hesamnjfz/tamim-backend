-- فاز ۱ مدیریت قراردادها: مقادیر جدید ACTIVE، COMPLETED، SUSPENDED
-- نقشه از مقادیر قدیمی: PENDING/PAID -> ACTIVE؛ CANCELED/EXPIRED/TERMINATED -> COMPLETED

CREATE TYPE "ContractStatus_new" AS ENUM ('ACTIVE', 'COMPLETED', 'SUSPENDED');

ALTER TABLE "contracts" ALTER COLUMN "status" DROP DEFAULT;

ALTER TABLE "contracts" ALTER COLUMN "status" TYPE "ContractStatus_new" USING (
  CASE ("status"::text)
    WHEN 'ACTIVE' THEN 'ACTIVE'::"ContractStatus_new"
    WHEN 'PENDING' THEN 'ACTIVE'::"ContractStatus_new"
    WHEN 'PAID' THEN 'ACTIVE'::"ContractStatus_new"
    WHEN 'CANCELED' THEN 'COMPLETED'::"ContractStatus_new"
    WHEN 'EXPIRED' THEN 'COMPLETED'::"ContractStatus_new"
    WHEN 'TERMINATED' THEN 'COMPLETED'::"ContractStatus_new"
    ELSE 'ACTIVE'::"ContractStatus_new"
  END
);

ALTER TABLE "contracts" ALTER COLUMN "status" SET DEFAULT 'ACTIVE'::"ContractStatus_new";

DROP TYPE "ContractStatus";

ALTER TYPE "ContractStatus_new" RENAME TO "ContractStatus";
