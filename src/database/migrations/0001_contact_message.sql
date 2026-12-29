CREATE TABLE "contact_message" (
	"id" uuid PRIMARY KEY NOT NULL,
	"topic" text NOT NULL,
	"text" text NOT NULL,
	"email" text,
	"sent_at" timestamp with time zone NOT NULL,
	"forwarded_at" timestamp with time zone,
	"keep" boolean DEFAULT false NOT NULL
);
