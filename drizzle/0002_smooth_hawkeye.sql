CREATE TABLE `campaign_goals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(100) NOT NULL,
	`label` varchar(200) NOT NULL,
	`target` int NOT NULL,
	`current` int NOT NULL DEFAULT 0,
	`unit` varchar(50) NOT NULL DEFAULT '',
	`icon` varchar(50) NOT NULL DEFAULT 'target',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `campaign_goals_id` PRIMARY KEY(`id`),
	CONSTRAINT `campaign_goals_key_unique` UNIQUE(`key`)
);
