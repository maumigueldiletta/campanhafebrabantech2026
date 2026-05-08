CREATE TABLE `fair_notes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`content` text NOT NULL,
	`category` varchar(64) NOT NULL DEFAULT 'geral',
	`authorName` varchar(128) NOT NULL DEFAULT 'Você',
	`pinned` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fair_notes_id` PRIMARY KEY(`id`)
);
