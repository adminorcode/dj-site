<?php
/**
 * Plugin Name: Scorpion Core
 * Description: Widgets Elementor e recursos visuais do site Scorpion (hero cósmico, fontes).
 * Version: 0.1.0
 * Requires at least: 7.0
 * Requires PHP: 8.1
 * Requires Plugins: elementor
 * Author: Scorpion
 * License: GPL-2.0-or-later
 * Text Domain: scorpion-core
 */

defined( 'ABSPATH' ) || exit;

define( 'SCORPION_CORE_VERSION', '0.1.0' );
define( 'SCORPION_CORE_FILE', __FILE__ );
define( 'SCORPION_CORE_DIR', plugin_dir_path( __FILE__ ) );
define( 'SCORPION_CORE_URL', plugin_dir_url( __FILE__ ) );

require_once SCORPION_CORE_DIR . 'includes/class-plugin.php';

Scorpion\Core\Plugin::boot();
