<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260212000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add structured fields to rental_request (occupants, profession, has_pets, move_reason)';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE rental_request ADD occupants INT DEFAULT NULL');
        $this->addSql('ALTER TABLE rental_request ADD profession VARCHAR(255) DEFAULT NULL');
        $this->addSql('ALTER TABLE rental_request ADD has_pets VARCHAR(10) DEFAULT NULL');
        $this->addSql('ALTER TABLE rental_request ADD move_reason VARCHAR(100) DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE rental_request DROP COLUMN occupants');
        $this->addSql('ALTER TABLE rental_request DROP COLUMN profession');
        $this->addSql('ALTER TABLE rental_request DROP COLUMN has_pets');
        $this->addSql('ALTER TABLE rental_request DROP COLUMN move_reason');
    }
}
