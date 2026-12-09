FROM wordpress:7.2.0-php8.4-apache@sha256:9e466815ccce52582af902d0d3807555b50f3cbbaea0b3add2866d8a9f6a010a

ARG WOOCOMMERCE_VERSION=11.3.1
ARG ELEMENTOR_VERSION=4.4.3
ARG HELLO_ELEMENTOR_VERSION=3.5.2
ARG TRANSLATEPRESS_VERSION=3.4.2
ARG WP_CLI_VERSION=2.12.0

RUN set -eux; \
    apt-get update; \
    apt-get install -y --no-install-recommends curl unzip ca-certificates mariadb-client; \
    rm -rf /var/lib/apt/lists/*; \
    curl -fsSL -o /usr/local/bin/wp "https://github.com/wp-cli/wp-cli/releases/download/v${WP_CLI_VERSION}/wp-cli-${WP_CLI_VERSION}.phar"; \
    chmod +x /usr/local/bin/wp; \
    mkdir -p /opt/dependencies/plugins /opt/dependencies/themes /opt/project-source/plugins; \
    curl -fsSL -o /tmp/woocommerce.zip "https://downloads.wordpress.org/plugin/woocommerce.${WOOCOMMERCE_VERSION}.zip"; \
    curl -fsSL -o /tmp/elementor.zip "https://downloads.wordpress.org/plugin/elementor.${ELEMENTOR_VERSION}.zip"; \
    curl -fsSL -o /tmp/translatepress.zip "https://downloads.wordpress.org/plugin/translatepress-multilingual.${TRANSLATEPRESS_VERSION}.zip"; \
    curl -fsSL -o /tmp/hello-elementor.zip "https://downloads.wordpress.org/theme/hello-elementor.${HELLO_ELEMENTOR_VERSION}.zip"; \
    for zip in /tmp/woocommerce.zip /tmp/elementor.zip /tmp/translatepress.zip /tmp/hello-elementor.zip; do unzip -tq "$zip"; done; \
    unzip -q /tmp/woocommerce.zip -d /opt/dependencies/plugins; \
    unzip -q /tmp/elementor.zip -d /opt/dependencies/plugins; \
    unzip -q /tmp/translatepress.zip -d /opt/dependencies/plugins; \
    unzip -q /tmp/hello-elementor.zip -d /opt/dependencies/themes; \
    rm -f /tmp/*.zip

COPY docker/wordpress/php/development.ini /usr/local/etc/php/conf.d/zz-development.ini
COPY docker/scripts/init-wordpress.sh /usr/local/bin/init-wordpress
COPY docker/scripts/healthcheck-wordpress.sh /usr/local/bin/healthcheck-wordpress
COPY docker/scripts/backup.sh /usr/local/bin/backup.sh
COPY docker/scripts/restore.sh /usr/local/bin/restore.sh
COPY wp-content/plugins/scorpion-core /opt/project-source/plugins/scorpion-core
COPY seed /opt/project-source/seed

RUN chmod +x /usr/local/bin/init-wordpress /usr/local/bin/healthcheck-wordpress /usr/local/bin/backup.sh /usr/local/bin/restore.sh
