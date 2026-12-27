-- CreateTable
CREATE TABLE `Entry` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `kind` ENUM('BOOK', 'ARTICLE', 'PHOTO', 'COLLAB') NOT NULL,
    `title` VARCHAR(150) NOT NULL,
    `slug` VARCHAR(150) NOT NULL,
    `summary` VARCHAR(300) NOT NULL,
    `body` MEDIUMTEXT NOT NULL,
    `label` VARCHAR(191) NULL,
    `year` INTEGER NULL,
    `date` DATE NULL,
    `link` VARCHAR(500) NULL,
    `status` ENUM('DRAFT', 'PUBLISHED') NOT NULL DEFAULT 'DRAFT',
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `coverId` INTEGER NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `Entry_kind_status_sortOrder_idx`(`kind`, `status`, `sortOrder`),
    INDEX `Entry_coverId_idx`(`coverId`),
    UNIQUE INDEX `Entry_kind_slug_key`(`kind`, `slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Entry` ADD CONSTRAINT `Entry_coverId_fkey` FOREIGN KEY (`coverId`) REFERENCES `Media`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
