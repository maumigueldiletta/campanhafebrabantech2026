CREATE TABLE `action_dependencies` (
	`id` int AUTO_INCREMENT NOT NULL,
	`actionId` int NOT NULL,
	`dependsOnId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `action_dependencies_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leads` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(200) NOT NULL,
	`company` varchar(200) NOT NULL,
	`role` varchar(150),
	`email` varchar(320),
	`phone` varchar(50),
	`interest` enum('coreflow','lia','both','undefined') NOT NULL DEFAULT 'undefined',
	`temperature` enum('hot','warm','cold') NOT NULL DEFAULT 'warm',
	`status` enum('new','contacted','demo_scheduled','proposal','closed_won','closed_lost') NOT NULL DEFAULT 'new',
	`nextAction` text,
	`notes` text,
	`capturedAt` varchar(50),
	`capturedBy` varchar(100) DEFAULT 'Você',
	`isArchived` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `platform_settings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(100) NOT NULL,
	`value` text NOT NULL,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `platform_settings_id` PRIMARY KEY(`id`),
	CONSTRAINT `platform_settings_key_unique` UNIQUE(`key`)
);
