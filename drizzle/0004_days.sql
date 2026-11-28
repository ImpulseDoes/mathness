CREATE TABLE `days` (
	`account_id` integer NOT NULL,
	`date` text NOT NULL,
	`progress` integer DEFAULT 0 NOT NULL,
	PRIMARY KEY(`account_id`, `date`),
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
