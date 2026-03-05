CREATE TABLE `menus` (
	`id` int AUTO_INCREMENT NOT NULL,
	`key` varchar(64) NOT NULL,
	`label` varchar(64) NOT NULL,
	`icon` varchar(64),
	`path` varchar(255),
	`parent_id` int,
	`sort_order` int NOT NULL DEFAULT 0,
	CONSTRAINT `menus_id` PRIMARY KEY(`id`),
	CONSTRAINT `menus_key_unique` UNIQUE(`key`)
);
--> statement-breakpoint
CREATE TABLE `permissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(128) NOT NULL,
	`description` varchar(255) NOT NULL DEFAULT '',
	CONSTRAINT `permissions_id` PRIMARY KEY(`id`),
	CONSTRAINT `permissions_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `role_menus` (
	`role_id` int NOT NULL,
	`menu_id` int NOT NULL,
	CONSTRAINT `role_menus_role_id_menu_id_pk` PRIMARY KEY(`role_id`,`menu_id`)
);
--> statement-breakpoint
CREATE TABLE `role_permissions` (
	`role_id` int NOT NULL,
	`permission_id` int NOT NULL,
	CONSTRAINT `role_permissions_role_id_permission_id_pk` PRIMARY KEY(`role_id`,`permission_id`)
);
--> statement-breakpoint
CREATE TABLE `roles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(64) NOT NULL,
	`code` varchar(64) NOT NULL,
	`description` varchar(255) NOT NULL DEFAULT '',
	`created_at` datetime NOT NULL DEFAULT '2026-03-05 08:31:48.315',
	CONSTRAINT `roles_id` PRIMARY KEY(`id`),
	CONSTRAINT `roles_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`username` varchar(64) NOT NULL,
	`password` varchar(255) NOT NULL,
	`nickname` varchar(64) NOT NULL,
	`email` varchar(128) NOT NULL DEFAULT '',
	`avatar` varchar(512) NOT NULL DEFAULT '',
	`role_code` varchar(64) NOT NULL,
	`status` enum('active','disabled') NOT NULL DEFAULT 'active',
	`created_at` datetime NOT NULL DEFAULT '2026-03-05 08:31:48.315',
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_username_unique` UNIQUE(`username`)
);
