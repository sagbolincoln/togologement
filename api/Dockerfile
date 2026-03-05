FROM php:8.1-apache

# Install system dependencies
RUN apt-get update && apt-get install -y \
    git \
    unzip \
    libicu-dev \
    libzip-dev \
    && docker-php-ext-install \
    pdo_mysql \
    intl \
    zip \
    opcache \
    && apt-get clean && rm -rf /var/lib/apt/lists/*

# Increase PHP upload limits
RUN echo "upload_max_filesize=50M\npost_max_size=100M\nmax_file_uploads=20" > /usr/local/etc/php/conf.d/uploads.ini

# Enable Apache mod_rewrite
RUN a2enmod rewrite

# Configure Apache DocumentRoot
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf \
    && sed -ri -e 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/apache2.conf /etc/apache2/conf-available/*.conf

# Allow .htaccess overrides and route all requests through index.php
RUN sed -ri -e 's/AllowOverride None/AllowOverride All/g' /etc/apache2/apache2.conf \
    && echo '<Directory ${APACHE_DOCUMENT_ROOT}>\n    FallbackResource /index.php\n</Directory>' >> /etc/apache2/sites-available/000-default.conf

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
ENV COMPOSER_ALLOW_SUPERUSER=1

WORKDIR /var/www/html

# Copy composer files first for better layer caching
COPY composer.json composer.lock ./

# Install dependencies (including dev for fixtures)
RUN composer install --no-scripts --no-autoloader

# Copy the rest of the application
COPY . .

# Install Twig for Swagger UI + expression-language for API Platform security
RUN composer require symfony/twig-bundle symfony/asset symfony/expression-language --no-scripts

# Generate autoloader and run scripts
RUN composer dump-autoload --optimize && composer run-script post-install-cmd

# Generate JWT keys
RUN mkdir -p config/jwt \
    && openssl genrsa -out config/jwt/private.pem -aes256 -passout pass:6f85afa7afd00e2e10903787e014ae6daa046a784ef6dbde3c1892ab83ded0f8 4096 \
    && openssl rsa -pubout -in config/jwt/private.pem -out config/jwt/public.pem -passin pass:6f85afa7afd00e2e10903787e014ae6daa046a784ef6dbde3c1892ab83ded0f8

# Create upload directories with proper permissions
RUN mkdir -p public/uploads/properties \
    && chown -R www-data:www-data var public/uploads config/jwt \
    && chmod -R 755 public/uploads \
    && chmod 600 config/jwt/private.pem

# Copy entrypoint script
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 80

ENTRYPOINT ["docker-entrypoint.sh"]
