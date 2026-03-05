<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260211000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Create rental_request and contract tables';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('CREATE TABLE IF NOT EXISTS rental_request (
            id INT AUTO_INCREMENT PRIMARY KEY,
            property_id INT NOT NULL,
            tenant_id INT NOT NULL,
            status VARCHAR(20) NOT NULL DEFAULT \'pending\',
            message TEXT,
            rejection_reason TEXT,
            desired_move_in_date DATE,
            duration INT,
            created_at DATETIME NOT NULL,
            updated_at DATETIME NOT NULL,
            FOREIGN KEY (property_id) REFERENCES property(id),
            FOREIGN KEY (tenant_id) REFERENCES `user`(id),
            INDEX idx_rental_status (status),
            INDEX idx_rental_tenant (tenant_id),
            INDEX idx_rental_property (property_id)
        ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE = InnoDB');

        $this->addSql('CREATE TABLE IF NOT EXISTS contract (
            id INT AUTO_INCREMENT PRIMARY KEY,
            rental_request_id INT NOT NULL UNIQUE,
            property_id INT NOT NULL,
            owner_id INT NOT NULL,
            tenant_id INT NOT NULL,
            start_date DATE NOT NULL,
            end_date DATE NOT NULL,
            monthly_rent INT NOT NULL,
            deposit INT NOT NULL DEFAULT 0,
            status VARCHAR(30) NOT NULL DEFAULT \'draft\',
            tenant_signed_at DATETIME,
            owner_signed_at DATETIME,
            payment_method VARCHAR(20),
            payment_status VARCHAR(20) NOT NULL DEFAULT \'unpaid\',
            pdf_filename VARCHAR(255),
            terms TEXT,
            created_at DATETIME NOT NULL,
            updated_at DATETIME NOT NULL,
            FOREIGN KEY (rental_request_id) REFERENCES rental_request(id),
            FOREIGN KEY (property_id) REFERENCES property(id),
            FOREIGN KEY (owner_id) REFERENCES `user`(id),
            FOREIGN KEY (tenant_id) REFERENCES `user`(id)
        ) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci ENGINE = InnoDB');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP TABLE contract');
        $this->addSql('DROP TABLE rental_request');
    }
}
