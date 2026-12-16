CREATE TABLE IF NOT EXISTS "StaffSession" (
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "credentialDigest" TEXT NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "StaffSession_pkey" PRIMARY KEY ("tokenHash")
);

CREATE INDEX IF NOT EXISTS "StaffSession_userId_idx" ON "StaffSession"("userId");
CREATE INDEX IF NOT EXISTS "StaffSession_expiresAt_idx" ON "StaffSession"("expiresAt");
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'StaffSession_userId_fkey'
  ) THEN
    ALTER TABLE "StaffSession" ADD CONSTRAINT "StaffSession_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "StaffLoginWindow" (
    "key" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "StaffLoginWindow_pkey" PRIMARY KEY ("key"),
    CONSTRAINT "StaffLoginWindow_positive_attempts" CHECK ("attempts" > 0)
);

CREATE INDEX IF NOT EXISTS "StaffLoginWindow_expiresAt_idx" ON "StaffLoginWindow"("expiresAt");
