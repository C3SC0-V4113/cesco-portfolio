CREATE TABLE `inquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`locale` text NOT NULL,
	`project_type` text NOT NULL,
	`business` text NOT NULL,
	`audience` text,
	`current_site` text,
	`assets` text NOT NULL,
	`notes` text,
	`goal` text NOT NULL,
	`name` text NOT NULL,
	`email` text NOT NULL,
	`email_status` text DEFAULT 'pending' NOT NULL,
	`confirmation_status` text DEFAULT 'pending' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `inquiries_created_at_idx` ON `inquiries` (`created_at`);