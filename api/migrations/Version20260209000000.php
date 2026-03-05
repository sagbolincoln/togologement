<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

final class Version20260209000000 extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Add listing_type and negotiable columns to property table';
    }

    public function up(Schema $schema): void
    {
        $this->addSql('ALTER TABLE property ADD listing_type VARCHAR(20) NOT NULL DEFAULT \'location\'');
        $this->addSql('ALTER TABLE property ADD negotiable TINYINT(1) NOT NULL DEFAULT 0');
        $this->addSql('CREATE INDEX IDX_property_listing_type ON property (listing_type)');
    }

    public function down(Schema $schema): void
    {
        $this->addSql('DROP INDEX IDX_property_listing_type ON property');
        $this->addSql('ALTER TABLE property DROP listing_type');
        $this->addSql('ALTER TABLE property DROP negotiable');
    }
}
