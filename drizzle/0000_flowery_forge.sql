CREATE TABLE `tickets` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`key` text NOT NULL,
	`restaurant` integer NOT NULL,
	`qty` text NOT NULL,
	`cost` integer NOT NULL,
	`seat` integer,
	`guests` integer NOT NULL,
	`arrival` integer,
	`address` text,
	`created` integer NOT NULL,
	`status` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tickets_key_unique` ON `tickets` (`key`);