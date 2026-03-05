<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260210000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add updated_at column to property_image table for VichUploader';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE property_image ADD updated_at DATETIME DEFAULT NULL');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('ALTER TABLE property_image DROP updated_at');
    }
}
