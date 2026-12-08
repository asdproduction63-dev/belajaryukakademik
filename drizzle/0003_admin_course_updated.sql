ALTER TABLE "courses" ADD COLUMN "updated_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
-- Existing courses were last changed when they were made.
UPDATE "courses" SET "updated_at" = "created_at";--> statement-breakpoint
CREATE INDEX "orders_created_idx" ON "orders" USING btree ("created_at");