<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20260207215652 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql('CREATE TABLE contract (id INT AUTO_INCREMENT NOT NULL, start_date DATE NOT NULL, end_date DATE NOT NULL, monthly_rent INT NOT NULL, deposit INT DEFAULT 0 NOT NULL, status VARCHAR(30) DEFAULT \'draft\' NOT NULL, tenant_signed_at DATETIME DEFAULT NULL, owner_signed_at DATETIME DEFAULT NULL, payment_method VARCHAR(20) DEFAULT NULL, payment_status VARCHAR(20) DEFAULT \'unpaid\' NOT NULL, pdf_filename VARCHAR(255) DEFAULT NULL, terms LONGTEXT DEFAULT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, rental_request_id INT NOT NULL, property_id INT NOT NULL, owner_id INT NOT NULL, tenant_id INT NOT NULL, UNIQUE INDEX UNIQ_E98F2859D27E4533 (rental_request_id), INDEX IDX_E98F2859549213EC (property_id), INDEX IDX_E98F28597E3C61F9 (owner_id), INDEX IDX_E98F28599033212A (tenant_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('CREATE TABLE rental_request (id INT AUTO_INCREMENT NOT NULL, status VARCHAR(20) DEFAULT \'pending\' NOT NULL, message LONGTEXT DEFAULT NULL, rejection_reason LONGTEXT DEFAULT NULL, desired_move_in_date DATE DEFAULT NULL, duration INT DEFAULT NULL, created_at DATETIME NOT NULL, updated_at DATETIME NOT NULL, property_id INT NOT NULL, tenant_id INT NOT NULL, INDEX IDX_E8715570549213EC (property_id), INDEX IDX_E87155709033212A (tenant_id), PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4');
        $this->addSql('ALTER TABLE contract ADD CONSTRAINT FK_E98F2859D27E4533 FOREIGN KEY (rental_request_id) REFERENCES rental_request (id)');
        $this->addSql('ALTER TABLE contract ADD CONSTRAINT FK_E98F2859549213EC FOREIGN KEY (property_id) REFERENCES property (id)');
        $this->addSql('ALTER TABLE contract ADD CONSTRAINT FK_E98F28597E3C61F9 FOREIGN KEY (owner_id) REFERENCES `user` (id)');
        $this->addSql('ALTER TABLE contract ADD CONSTRAINT FK_E98F28599033212A FOREIGN KEY (tenant_id) REFERENCES `user` (id)');
        $this->addSql('ALTER TABLE rental_request ADD CONSTRAINT FK_E8715570549213EC FOREIGN KEY (property_id) REFERENCES property (id)');
        $this->addSql('ALTER TABLE rental_request ADD CONSTRAINT FK_E87155709033212A FOREIGN KEY (tenant_id) REFERENCES `user` (id)');
        $this->addSql('DROP INDEX IDX_property_listing_type ON property');
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql('ALTER TABLE contract DROP FOREIGN KEY FK_E98F2859D27E4533');
        $this->addSql('ALTER TABLE contract DROP FOREIGN KEY FK_E98F2859549213EC');
        $this->addSql('ALTER TABLE contract DROP FOREIGN KEY FK_E98F28597E3C61F9');
        $this->addSql('ALTER TABLE contract DROP FOREIGN KEY FK_E98F28599033212A');
        $this->addSql('ALTER TABLE rental_request DROP FOREIGN KEY FK_E8715570549213EC');
        $this->addSql('ALTER TABLE rental_request DROP FOREIGN KEY FK_E87155709033212A');
        $this->addSql('DROP TABLE contract');
        $this->addSql('DROP TABLE rental_request');
        $this->addSql('CREATE INDEX IDX_property_listing_type ON property (listing_type)');
    }
}
