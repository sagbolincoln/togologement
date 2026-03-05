#!/bin/bash
# Setup script for TogoLogement API
# Run this after starting MySQL: sudo service mysql start

echo "=== TogoLogement API Setup ==="

# Create database
echo "1. Creating database..."
php bin/console doctrine:database:create --if-not-exists

# Run migrations
echo "2. Running migrations..."
php bin/console doctrine:migrations:migrate --no-interaction

# Load fixtures
echo "3. Loading fixtures (14 properties, cities, amenities, admin user)..."
php bin/console doctrine:fixtures:load --no-interaction

echo ""
echo "=== Setup complete! ==="
echo ""
echo "Admin credentials:"
echo "  Email:    admin@togologement.com"
echo "  Password: password"
echo ""
echo "Start the API server:"
echo "  php -S localhost:8000 -t public"
echo ""
echo "API docs: http://localhost:8000/api/docs"
echo ""
