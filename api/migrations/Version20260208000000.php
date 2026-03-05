<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260208000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add owner fields to user, add owner/viewCount/contactCount to property';
    }

    public function up(Schema $schema): void
    {
        // User table: add name, phone, active, created_at columns
        $this->addSql('ALTER TABLE `user` ADD name VARCHAR(255) NOT NULL DEFAULT ""');
        $this->addSql('ALTER TABLE `user` ADD phone VARCHAR(50) DEFAULT NULL');
        $this->addSql('ALTER TABLE `user` ADD active TINYINT(1) NOT NULL DEFAULT 1');
        $this->addSql('ALTER TABLE `user` ADD created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP');

        // Property table: add owner_id, view_count, contact_count
        $this->addSql('ALTER TABLE property ADD owner_id INT DEFAULT NULL');
        $this->addSql('ALTER TABLE property ADD view_count INT NOT NULL DEFAULT 0');
        $this->addSql('ALTER TABLE property ADD contact_count INT NOT NULL DEFAULT 0');
        $this->addSql('ALTER TABLE property ADD CONSTRAINT FK_8BF21CDE7E3C61F9 FOREIGN KEY (owner_id) REFERENCES `user` (id)');
        $this->addSql('CREATE INDEX IDX_8BF21CDE7E3C61F9 ON property (owner_id)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE property DROP FOREIGN KEY FK_8BF21CDE7E3C61F9');
        $this->addSql('DROP INDEX IDX_8BF21CDE7E3C61F9 ON property');
        $this->addSql('ALTER TABLE property DROP owner_id, DROP view_count, DROP contact_count');
        $this->addSql('ALTER TABLE `user` DROP name, DROP phone, DROP active, DROP created_at');
    }
}
