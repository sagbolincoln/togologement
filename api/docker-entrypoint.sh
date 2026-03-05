#!/bin/bash
set -e

echo "Waiting for MySQL to be ready..."
until php bin/console doctrine:query:sql "SELECT 1" > /dev/null 2>&1; do
    echo "MySQL is not ready yet, retrying in 3 seconds..."
    sleep 3
done
echo "MySQL is ready!"

# Run migrations
echo "Running database migrations..."
php bin/console doctrine:migrations:migrate --no-interaction --allow-no-migration || echo "Migration warning (non-fatal), continuing..."

# Load fixtures if database is empty
PROPERTY_COUNT=$(php bin/console doctrine:query:sql "SELECT COUNT(*) as cnt FROM property" 2>/dev/null | grep -o '[0-9]*' | head -1 || echo "0")
if [ "$PROPERTY_COUNT" = "0" ]; then
    echo "Database is empty, loading fixtures..."
    php bin/console doctrine:fixtures:load --no-interaction
else
    echo "Database already has data ($PROPERTY_COUNT properties), skipping fixtures."
fi

# Ensure upload directories and permissions
mkdir -p public/uploads/contracts
chown -R www-data:www-data var public/uploads

echo "Starting Apache..."
exec apache2-foreground
