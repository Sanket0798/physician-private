-- Drop existing foreign key constraints
ALTER TABLE `survey_forms` DROP FOREIGN KEY `survey_forms_user_id_fkey`;
ALTER TABLE `survey_forms` DROP FOREIGN KEY `survey_forms_physician_id_fkey`;
ALTER TABLE `survey_forms` DROP FOREIGN KEY `survey_forms_hospital_id_fkey`;
ALTER TABLE `physicians` DROP FOREIGN KEY `physicians_created_by_fkey`;
ALTER TABLE `hospitals` DROP FOREIGN KEY `hospitals_created_by_fkey`;

-- Drop existing tables (this will remove all data)
DROP TABLE IF EXISTS `survey_forms`;
DROP TABLE IF EXISTS `physicians`;
DROP TABLE IF EXISTS `hospitals`;
DROP TABLE IF EXISTS `users`;

-- Recreate tables with auto-increment integer primary keys
CREATE TABLE `users` (
    `user_id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `phone` VARCHAR(191) NULL,
    `name` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `role` ENUM('SuperAdmin', 'SalesPerson') NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    PRIMARY KEY (`user_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `physicians` (
    `physician_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `specialty` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `created_by` INTEGER NOT NULL,
    `is_custom` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `physicians_created_by_fkey`(`created_by`),
    PRIMARY KEY (`physician_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `hospitals` (
    `hospital_id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `state` VARCHAR(191) NULL,
    `pincode` VARCHAR(191) NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(191) NULL,
    `created_by` INTEGER NOT NULL,
    `is_custom` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `hospitals_created_by_fkey`(`created_by`),
    PRIMARY KEY (`hospital_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `survey_forms` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `form_id` INTEGER NOT NULL,
    `user_id` INTEGER NOT NULL,
    `physician_id` INTEGER NOT NULL,
    `hospital_id` INTEGER NOT NULL,
    `no_of_patients_in_month` INTEGER NOT NULL DEFAULT 0,
    `no_of_bmt_patients` INTEGER NOT NULL DEFAULT 0,
    `sof_oop_without_insurance` INTEGER NOT NULL DEFAULT 0,
    `sof_oop_with_insurance` INTEGER NOT NULL DEFAULT 0,
    `sof_cghs` INTEGER NOT NULL DEFAULT 0,
    `sof_esi` INTEGER NOT NULL DEFAULT 0,
    `sof_railways` INTEGER NOT NULL DEFAULT 0,
    `sof_echs` INTEGER NOT NULL DEFAULT 0,
    `sof_psus` INTEGER NOT NULL DEFAULT 0,
    `sof_state_government` INTEGER NOT NULL DEFAULT 0,
    `sof_defence` INTEGER NOT NULL DEFAULT 0,
    `pd_all_patients_percentage` INTEGER NOT NULL DEFAULT 0,
    `pd_other_hemat_malignancies_percentage` INTEGER NOT NULL DEFAULT 0,
    `pd_nhl_patients_percentage` INTEGER NOT NULL DEFAULT 0,
    `pd_glioblastomas_percentage` INTEGER NOT NULL DEFAULT 0,
    `pd_mm_patients_percentage` INTEGER NOT NULL DEFAULT 0,
    `pd_other_solid_tumours_percentage` INTEGER NOT NULL DEFAULT 0,
    `all_patients_newly_diagnosed_percentage` INTEGER NOT NULL DEFAULT 0,
    `all_patients_relapsed_percentage` INTEGER NOT NULL DEFAULT 0,
    `all_patients_refractory_percentage` INTEGER NOT NULL DEFAULT 0,
    `all_patients_2nd_opinion_percentage` INTEGER NOT NULL DEFAULT 0,
    `all_patients_maintence_percentage` INTEGER NOT NULL DEFAULT 0,
    `nhl_patients_newly_diagnosed_percentage` INTEGER NOT NULL DEFAULT 0,
    `nhl_patients_relapsed_percentage` INTEGER NOT NULL DEFAULT 0,
    `nhl_patients_refractory_percentage` INTEGER NOT NULL DEFAULT 0,
    `nhl_patients_2nd_opinion_percentage` INTEGER NOT NULL DEFAULT 0,
    `nhl_patients_maintenance_percentage` INTEGER NOT NULL DEFAULT 0,
    `mm_patients_newly_diagnosed_percentage` INTEGER NOT NULL DEFAULT 0,
    `mm_patients_relapsed_percentage` INTEGER NOT NULL DEFAULT 0,
    `mm_patients_refractory_percentage` INTEGER NOT NULL DEFAULT 0,
    `mm_patients_2nd_opinion_percentage` INTEGER NOT NULL DEFAULT 0,
    `mm_patients_maintenance_percentage` INTEGER NOT NULL DEFAULT 0,
    `other_hemat_malignancies_newly_diagnosed_percentage` INTEGER NOT NULL DEFAULT 0,
    `other_hemat_malignancies_relapsed_percentage` INTEGER NOT NULL DEFAULT 0,
    `other_hemat_malignancies_refractory_percentage` INTEGER NOT NULL DEFAULT 0,
    `other_hemat_malignancies_2nd_opinion_percentage` INTEGER NOT NULL DEFAULT 0,
    `other_hemat_malignancies_maintenance_percentage` INTEGER NOT NULL DEFAULT 0,
    `glioblastomas_newly_diagnosed_percentage` INTEGER NOT NULL DEFAULT 0,
    `glioblastomas_relapsed_percentage` INTEGER NOT NULL DEFAULT 0,
    `glioblastomas_refractory_percentage` INTEGER NOT NULL DEFAULT 0,
    `glioblastomas_2nd_opinion_percentage` INTEGER NOT NULL DEFAULT 0,
    `glioblastomas_maintenance_percentage` INTEGER NOT NULL DEFAULT 0,
    `other_solid_tumours_newly_diagnosed_percentage` INTEGER NOT NULL DEFAULT 0,
    `other_solid_tumours_relapsed_percentage` INTEGER NOT NULL DEFAULT 0,
    `other_solid_tumours_refractory_percentage` INTEGER NOT NULL DEFAULT 0,
    `other_solid_tumours_2nd_opinion_percentage` INTEGER NOT NULL DEFAULT 0,
    `other_solid_tumours_maintenance_percentage` INTEGER NOT NULL DEFAULT 0,
    `age_distribution_all_patients_below_15` INTEGER NOT NULL DEFAULT 0,
    `age_distribution_all_patients_above_15` INTEGER NOT NULL DEFAULT 0,
    `age_distribution_nhl_patients_below_15` INTEGER NOT NULL DEFAULT 0,
    `age_distribution_nhl_patients_above_15` INTEGER NOT NULL DEFAULT 0,
    `status` VARCHAR(191) NOT NULL DEFAULT 'draft',
    `additional_insight` VARCHAR(191) NULL DEFAULT '',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `survey_forms_hospital_id_fkey`(`hospital_id`),
    INDEX `survey_forms_physician_id_fkey`(`physician_id`),
    INDEX `survey_forms_user_id_fkey`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `physicians` ADD CONSTRAINT `physicians_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `hospitals` ADD CONSTRAINT `hospitals_created_by_fkey` FOREIGN KEY (`created_by`) REFERENCES `users`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `survey_forms` ADD CONSTRAINT `survey_forms_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`user_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `survey_forms` ADD CONSTRAINT `survey_forms_physician_id_fkey` FOREIGN KEY (`physician_id`) REFERENCES `physicians`(`physician_id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `survey_forms` ADD CONSTRAINT `survey_forms_hospital_id_fkey` FOREIGN KEY (`hospital_id`) REFERENCES `hospitals`(`hospital_id`) ON DELETE CASCADE ON UPDATE CASCADE;