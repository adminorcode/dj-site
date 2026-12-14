<?php
namespace Scorpion\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Registro de fontes, assets e widgets Elementor do site.
 */
final class Plugin {

	public const CATEGORY = 'scorpion';

	/** Famílias servidas localmente (assets/fonts/fonts.css). */
	private const FONTS = array( 'Orbitron', 'Space Grotesk', 'Share Tech Mono', 'Archivo', 'JetBrains Mono' );

	public static function boot(): void {
		require_once SCORPION_CORE_DIR . 'includes/class-i18n.php';
		require_once SCORPION_CORE_DIR . 'includes/class-subscribers.php';
		require_once SCORPION_CORE_DIR . 'includes/class-shop.php';
		require_once SCORPION_CORE_DIR . 'includes/class-merch-frame.php';
		require_once SCORPION_CORE_DIR . 'includes/class-order-tracking.php';
		require_once SCORPION_CORE_DIR . 'includes/class-customer-area.php';
		I18n::boot();
		Subscribers::boot();
		Shop::boot();
		Merch_Frame::boot();
		Order_Tracking::boot();
		Customer_Area::boot();
		add_action( 'init', array( self::class, 'register_assets' ) );
		add_action( 'wp_enqueue_scripts', array( self::class, 'enqueue_fonts' ) );
		add_action( 'wp_head', array( self::class, 'preload_fonts' ), 1 );
		add_action( 'wp_head', array( self::class, 'print_description' ), 2 );
		add_filter( 'elementor/fonts/additional_fonts', array( self::class, 'register_elementor_fonts' ) );
		add_action( 'elementor/elements/categories_registered', array( self::class, 'register_category' ) );
		add_action( 'elementor/widgets/register', array( self::class, 'register_widgets' ) );
	}

	public static function asset_url( string $path ): string {
		return SCORPION_CORE_URL . 'assets/' . ltrim( $path, '/' );
	}

	/** Versão do arquivo para cache-busting: mtime do asset, ou versão do plugin. */
	public static function asset_version( string $path ): string {
		$file = SCORPION_CORE_DIR . 'assets/' . ltrim( $path, '/' );
		return file_exists( $file ) ? (string) filemtime( $file ) : SCORPION_CORE_VERSION;
	}

	public static function register_assets(): void {
		wp_register_style( 'scorpion-fonts', self::asset_url( 'fonts/fonts.css' ), array(), self::asset_version( 'fonts/fonts.css' ) );
		wp_register_style( 'scorpion-site', self::asset_url( 'css/site.css' ), array( 'scorpion-fonts' ), self::asset_version( 'css/site.css' ) );
		wp_register_style( 'scorpion-cosmic-hero', self::asset_url( 'css/cosmic-hero.css' ), array( 'scorpion-fonts' ), self::asset_version( 'css/cosmic-hero.css' ) );
		wp_register_style( 'scorpion-motion', self::asset_url( 'css/motion.css' ), array( 'scorpion-site' ), self::asset_version( 'css/motion.css' ) );
		wp_register_script(
			'scorpion-cosmic-hero',
			self::asset_url( 'build/cosmic-hero.js' ),
			array( 'jquery', 'elementor-frontend' ),
			self::asset_version( 'build/cosmic-hero.js' ),
			array( 'in_footer' => true )
		);
		wp_register_script(
			'scorpion-site',
			self::asset_url( 'build/site.js' ),
			array(),
			self::asset_version( 'build/site.js' ),
			array(
				'in_footer' => true,
				'strategy'  => 'defer',
			)
		);
		// Movimento das seções (plano 004): carregado só pelos widgets Scorpion.
		wp_register_script(
			'scorpion-motion',
			self::asset_url( 'build/motion.js' ),
			array(),
			self::asset_version( 'build/motion.js' ),
			array(
				'in_footer' => true,
				'strategy'  => 'defer',
			)
		);
		/**
		 * Desliga todo o movimento das seções sem editar páginas.
		 *
		 * @param bool $enabled Padrão true.
		 */
		if ( ! apply_filters( 'scorpion_motion_enabled', true ) ) {
			wp_add_inline_script( 'scorpion-motion', 'document.documentElement.dataset.scMotion="off";', 'before' );
		}
	}

	/**
	 * Fontes e estilos das seções do site (home, press kit), em todas as páginas.
	 * motion.css fica inerte sem a classe sc-motion, que só o motion.js põe.
	 */
	public static function enqueue_fonts(): void {
		wp_enqueue_style( 'scorpion-fonts' );
		wp_enqueue_style( 'scorpion-site' );
		wp_enqueue_style( 'scorpion-motion' );
	}

	/** Pré-carrega a fonte do wordmark, a primeira a aparecer na home. */
	public static function preload_fonts(): void {
		printf(
			'<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n",
			esc_url( self::asset_url( 'fonts/orbitron-latin-wght-normal.woff2' ) )
		);
	}

	/** Descrição da página para buscadores (meta `_scorpion_description`, gravada pelo seed). */
	public static function print_description(): void {
		$description = is_singular() ? (string) get_post_meta( get_queried_object_id(), '_scorpion_description', true ) : '';
		if ( '' !== $description ) {
			printf( '<meta name="description" content="%s" data-no-translation>' . "\n", esc_attr( I18n::translate( $description ) ) );
		}
	}

	/**
	 * Lista as fontes locais no seletor do Elementor como "system", para o
	 * Elementor não tentar baixá-las do Google.
	 *
	 * @param array<string,string> $fonts
	 * @return array<string,string>
	 */
	public static function register_elementor_fonts( array $fonts ): array {
		foreach ( self::FONTS as $family ) {
			$fonts[ $family ] = 'system';
		}
		return $fonts;
	}

	/** @param \Elementor\Elements_Manager $elements_manager */
	public static function register_category( $elements_manager ): void {
		$elements_manager->add_category(
			self::CATEGORY,
			array(
				'title' => 'Scorpion',
				'icon'  => 'eicon-star',
			)
		);
	}

	/** @param \Elementor\Widgets_Manager $widgets_manager */
	public static function register_widgets( $widgets_manager ): void {
		require_once SCORPION_CORE_DIR . 'includes/widgets/trait-motion.php';
		require_once SCORPION_CORE_DIR . 'includes/widgets/class-cosmic-hero.php';
		require_once SCORPION_CORE_DIR . 'includes/widgets/class-base.php';
		require_once SCORPION_CORE_DIR . 'includes/widgets/class-section-widgets.php';
		require_once SCORPION_CORE_DIR . 'includes/widgets/class-feature-widgets.php';
		$widgets = array( 'Cosmic_Hero', 'Section_Header', 'Music', 'Live_Sets', 'About', 'Dates', 'Gallery', 'Merch', 'Signal_Form', 'Booking', 'Download_List', 'Footer', 'Topbar', 'Quick_Bar' );
		foreach ( $widgets as $widget ) {
			$class = __NAMESPACE__ . '\\Widgets\\' . $widget;
			$widgets_manager->register( new $class() );
		}
	}
}
