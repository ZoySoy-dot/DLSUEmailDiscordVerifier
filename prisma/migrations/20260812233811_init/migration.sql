-- CreateTable
CREATE TABLE "linked_accounts" (
    "discord_user_id" TEXT NOT NULL,
    "discord_username" TEXT NOT NULL,
    "discord_global_name" TEXT,
    "dlsu_email" TEXT NOT NULL,
    "refresh_token_enc" TEXT NOT NULL,
    "linked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "revoked_at" TIMESTAMP(3),
    "revoked_by" TEXT,

    CONSTRAINT "linked_accounts_pkey" PRIMARY KEY ("discord_user_id")
);

-- CreateIndex
CREATE INDEX "linked_accounts_dlsu_email_idx" ON "linked_accounts"("dlsu_email");

-- CreateIndex
CREATE INDEX "linked_accounts_revoked_at_idx" ON "linked_accounts"("revoked_at");
