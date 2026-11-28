CREATE TABLE `challenge_answers` (
	`account_id` integer NOT NULL,
	`date` text NOT NULL,
	`slot` integer NOT NULL,
	`topic` text NOT NULL,
	`answer` integer NOT NULL,
	`is_correct` integer NOT NULL,
	PRIMARY KEY(`account_id`, `date`, `slot`),
	FOREIGN KEY (`account_id`) REFERENCES `accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
