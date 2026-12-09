#!/bin/sh
set -eu

: "${WORDPRESS_DB_HOST:=db:3306}"
: "${WORDPRESS_DB_NAME:=wordpress}"
: "${WORDPRESS_DB_USER:=wordpress}"
: "${WORDPRESS_DB_PASSWORD:?WORDPRESS_DB_PASSWORD must be set}"
: "${WORDPRESS_URL:=http://localhost:8889}"
: "${WORDPRESS_TITLE:=Scorpion Local}"
: "${WORDPRESS_ADMIN_USER:=admin}"
: "${WORDPRESS_ADMIN_PASSWORD:?WORDPRESS_ADMIN_PASSWORD must be set}"
: "${WORDPRESS_ADMIN_EMAIL:=wordpress@example.com}"

runtime=/var/www/html
plugins="$runtime/wp-content/plugins"
themes="$runtime/wp-content/themes"
wp="wp --path=$runtime --allow-root"

until mysqladmin ping -h "${WORDPRESS_DB_HOST%:*}" -u"$WORDPRESS_DB_USER" -p"$WORDPRESS_DB_PASSWORD" --silent; do
  sleep 2
done

mkdir -p "$runtime" "$plugins" "$themes" "$runtime/wp-content/uploads"
cp -a /usr/src/wordpress/. "$runtime/"

# Dependências de terceiros e plugin próprio vêm da imagem: o rebuild sempre
# entrega as versões fixadas no Dockerfile e o código atual do scorpion-core.
for plugin in woocommerce elementor translatepress-multilingual; do
  rm -rf "$plugins/$plugin"
done
rm -rf "$themes/hello-elementor" "$plugins/scorpion-core"
cp -a /opt/dependencies/plugins/. "$plugins/"
cp -a /opt/dependencies/themes/. "$themes/"
cp -a /opt/project-source/plugins/scorpion-core "$plugins/"
chown -R www-data:www-data "$runtime/wp-content"

if ! $wp core is-installed >/dev/null 2>&1; then
  $wp config create --skip-check --dbname="$WORDPRESS_DB_NAME" --dbuser="$WORDPRESS_DB_USER" --dbpass="$WORDPRESS_DB_PASSWORD" --dbhost="$WORDPRESS_DB_HOST"
  $wp config set WP_DEBUG true --raw --type=constant
  $wp config set WP_DEBUG_LOG true --raw --type=constant
  $wp config set WP_DEBUG_DISPLAY false --raw --type=constant
  $wp config set SCRIPT_DEBUG true --raw --type=constant
  $wp config set WP_ENVIRONMENT_TYPE local --type=constant
  $wp config set WP_DEVELOPMENT_MODE all --type=constant
  $wp config set DISALLOW_FILE_EDIT true --raw --type=constant
  $wp core install --skip-email --url="$WORDPRESS_URL" --title="$WORDPRESS_TITLE" --admin_user="$WORDPRESS_ADMIN_USER" --admin_password="$WORDPRESS_ADMIN_PASSWORD" --admin_email="$WORDPRESS_ADMIN_EMAIL"
fi

$wp option update home "$WORDPRESS_URL"
$wp option update siteurl "$WORDPRESS_URL"
$wp option update timezone_string 'America/Sao_Paulo'
$wp option update permalink_structure '/%postname%/'
$wp rewrite flush
# Extras do core que o site não usa; twentytwentyfive fica como tema de reserva.
$wp plugin delete akismet hello >/dev/null 2>&1 || true
$wp theme delete twentytwentythree twentytwentyfour ipsum >/dev/null 2>&1 || true

$wp language core is-installed pt_BR || $wp language core install pt_BR
$wp site switch-language pt_BR
for plugin in woocommerce elementor translatepress-multilingual; do
  $wp language plugin install "$plugin" pt_BR || true
done
$wp language theme install hello-elementor pt_BR || true

$wp theme is-active hello-elementor || $wp theme activate hello-elementor
for plugin in woocommerce elementor translatepress-multilingual scorpion-core; do
  $wp plugin is-active "$plugin" || $wp plugin activate "$plugin"
done

$wp eval-file /opt/project-source/seed/seed.php

$wp core version > "$runtime/.scorpion-runtime-manifest"
$wp plugin list --format=csv >> "$runtime/.scorpion-runtime-manifest"
$wp theme list --format=csv >> "$runtime/.scorpion-runtime-manifest"
chown www-data:www-data "$runtime/.scorpion-runtime-manifest"
