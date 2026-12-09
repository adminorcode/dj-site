<?php
namespace Scorpion\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Registro de fontes, assets e widgets Elementor do site.
 */
final class Plugin {

	public const CATEGORY = 'scorpion';

	/** Famílias servidas localmente (assets/fonts/fonts.css). */
	private const FONTS = array( 'Orbitron', 'Space Grotesk', 'Share Tech Mono' );

	public static function boot(): void {
		add_action( 'init', array( self::class, 'register_assets' ) );
		add_action( 'wp_enqueue_scripts', array( self::class, 'enqueue_fonts' ) );
		add_action( 'wp_head', array( self::class, 'preload_fonts' ), 1 );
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
		wp_register_style( 'scorpion-cosmic-hero', self::asset_url( 'css/cosmic-hero.css' ), array( 'scorpion-fonts' ), self::asset_version( 'css/cosmic-hero.css' ) );
		wp_register_script(
			'scorpion-cosmic-hero',
			self::asset_url( 'build/cosmic-hero.js' ),
			array( 'jquery', 'elementor-frontend' ),
			self::asset_version( 'build/cosmic-hero.js' ),
			array( 'in_footer' => true )
		);
	}

	public static function enqueue_fonts(): void {
		wp_enqueue_style( 'scorpion-fonts' );
	}

	/** Pré-carrega a fonte do wordmark, a primeira a aparecer na home. */
	public static function preload_fonts(): void {
		printf(
			'<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n",
			esc_url( self::asset_url( 'fonts/orbitron-latin-wght-normal.woff2' ) )
		);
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
		require_once SCORPION_CORE_DIR . 'includes/widgets/class-cosmic-hero.php';
		$widgets_manager->register( new Widgets\Cosmic_Hero() );
	}
}
