-- Step 1: Add user_id as nullable so existing rows are not immediately rejected.
ALTER TABLE "conversations" ADD COLUMN "user_id" integer;
--> statement-breakpoint
-- Step 2: Remove legacy conversations that have no owner (created before auth
-- was enforced). These rows cannot be safely attributed to any user and must
-- be purged before the NOT NULL constraint can be applied. Messages cascade.
DELETE FROM "conversations" WHERE "user_id" IS NULL;
--> statement-breakpoint
-- Step 3: Enforce NOT NULL now that orphaned rows are gone.
ALTER TABLE "conversations" ALTER COLUMN "user_id" SET NOT NULL;
--> statement-breakpoint
-- Step 4: Add the FK referencing users.
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
