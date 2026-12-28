CREATE TABLE "counter" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "counter_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"key_hash" text NOT NULL,
	"ends_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE INDEX "counter_key_hash" ON "counter" USING btree ("key_hash");--> statement-breakpoint
CREATE INDEX "counter_ends_at" ON "counter" USING btree ("ends_at");