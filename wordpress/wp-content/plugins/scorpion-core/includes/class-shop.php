<?php
namespace Scorpion\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Páginas do WooCommerce (loja, produto, carrinho, checkout, conta) no visual
 * D2: troca o cabeçalho e o rodapé do Hello Elementor pela barra superior do
 * site e aplica assets/css/shop.css. O conteúdo continua sendo o do WooCommerce.
 */
final class Shop {

	public static function boot(): void {
		add_filter( 'hello_elementor_header_footer', array( self::class, 'theme_header_footer' ) );
		add_filter( 'body_class', array( self::class, 'body_class' ) );
		add_action( 'wp_enqueue_scripts', array( self::class, 'enqueue' ), 20 );
		add_action( 'wp_body_open', array( self::class, 'topbar' ), 20 );
		add_filter( 'woocommerce_add_to_cart_fragments', array( self::class, 'cart_fragment' ) );
		add_action( 'woocommerce_archive_description', array( self::class, 'category_nav' ), 20 );
		add_filter( 'woocommerce_breadcrumb_defaults', array( self::class, 'breadcrumb' ) );
		add_filter( 'get_term', array( self::class, 'term_name' ) );
		add_filter( 'get_terms', array( self::class, 'term_names' ) );
		add_filter( 'loop_shop_columns', static fn(): int => 3 );
		add_filter( 'loop_shop_per_page', static fn(): int => 24 );
	}

	/**
	 * Termos de atributo (Tamanho P–GG, Estampa) no idioma da página, pelo meta
	 * scorpion_name_{idioma} que o seed grava. Siglas não passam pelo dicionário
	 * do TranslatePress, que traduziria qualquer "P" da página.
	 *
	 * @param mixed $terms
	 * @return mixed
	 */
	public static function term_names( $terms ) {
		return is_array( $terms ) ? array_map( array( self::class, 'term_name' ), $terms ) : $terms;
	}

	/**
	 * @param mixed $term
	 * @return mixed
	 */
	public static function term_name( $term ) {
		if ( ! $term instanceof \WP_Term || ! str_starts_with( $term->taxonomy, 'pa_' ) || ( is_admin() && ! wp_doing_ajax() ) ) {
			return $term;
		}
		$name = (string) get_term_meta( $term->term_id, 'scorpion_name_' . I18n::current(), true );
		if ( '' !== $name ) {
			$term       = clone $term;
			$term->name = $name;
		}
		return $term;
	}

	public static function is_shop_page(): bool {
		return function_exists( 'is_woocommerce' ) && ( is_woocommerce() || is_cart() || is_checkout() || is_account_page() || Customer_Area::is_page() );
	}

	public static function theme_header_footer( bool $display ): bool {
		return self::is_shop_page() ? false : $display;
	}

	/** @param string[] $classes */
	public static function body_class( array $classes ): array {
		if ( self::is_shop_page() ) {
			$classes[] = 'sc-shop';
		}
		return $classes;
	}

	public static function enqueue(): void {
		if ( ! self::is_shop_page() ) {
			return;
		}
		wp_enqueue_style( 'scorpion-shop', Plugin::asset_url( 'css/shop.css' ), array( 'scorpion-site' ), Plugin::asset_version( 'css/shop.css' ) );
		if ( Customer_Area::is_page() ) {
			wp_enqueue_style( 'scorpion-customer', Plugin::asset_url( 'css/customer.css' ), array( 'scorpion-shop' ), Plugin::asset_version( 'css/customer.css' ) );
			wp_enqueue_script( 'scorpion-customer', Plugin::asset_url( 'build/customer.js' ), array(), Plugin::asset_version( 'build/customer.js' ), array( 'in_footer' => true, 'strategy' => 'defer' ) );
		}
		// Mantém o número do carrinho certo depois de "Adicionar ao carrinho" por AJAX na listagem.
		wp_enqueue_script( 'wc-cart-fragments' );
	}

	private static function cart_link(): string {
		$count = function_exists( 'WC' ) && WC()->cart ? WC()->cart->get_cart_contents_count() : 0;
		return sprintf(
			'<a class="sc-btn sc-btn--lime sc-shop-cart" href="%s">%s <span class="sc-shop-cart__count" data-no-translation>%d</span></a>',
			esc_url( wc_get_cart_url() ),
			esc_html__( 'Cart', 'scorpion-core' ),
			$count
		);
	}

	public static function topbar(): void {
		if ( ! self::is_shop_page() ) {
			return;
		}
		$links = array(
			array( __( 'Music', 'scorpion-core' ), home_url( '/#music' ) ),
			array( __( 'Shop', 'scorpion-core' ), wc_get_page_permalink( 'shop' ) ),
			array( 'Press kit', home_url( '/press-kit/' ) ),
			array( __( 'My orders', 'scorpion-core' ), Customer_Area::url() ),
		);
		echo '<nav class="sc-topbar sc-shop-bar" aria-label="' . esc_attr__( 'Main', 'scorpion-core' ) . '">';
		printf( '<a class="sc-topbar__logo" href="%s">Scorpion</a>', esc_url( home_url( '/' ) ) );
		echo '<span class="sc-topbar__links sc-mono">';
		foreach ( $links as [ $label, $url ] ) {
			printf( '<a href="%s">%s</a>', esc_url( $url ), esc_html( $label ) );
		}
		echo '</span>';
		echo I18n::switcher(); // phpcs:ignore WordPress.Security.EscapeOutput -- montado com esc_* em I18n::switcher().
		echo self::cart_link(); // phpcs:ignore WordPress.Security.EscapeOutput -- montado com esc_* acima.
		echo '</nav>';
	}

	/**
	 * Separador em elemento próprio: com o "/" no mesmo nó de texto do nome do
	 * produto, o TranslatePress não acha o nome no dicionário em /en/.
	 *
	 * @param array<string,string> $defaults
	 * @return array<string,string>
	 */
	public static function breadcrumb( array $defaults ): array {
		$defaults['delimiter'] = '<span class="sc-crumb-sep" aria-hidden="true"> / </span>';
		return $defaults;
	}

	/**
	 * @param array<string,string> $fragments
	 * @return array<string,string>
	 */
	public static function cart_fragment( array $fragments ): array {
		$fragments['a.sc-shop-cart'] = self::cart_link();
		return $fragments;
	}

	/**
	 * Atalhos de categoria na listagem: gêneros e acessórios (categorias de
	 * primeiro nível) e, dentro de um gênero, os tipos de peça.
	 */
	public static function category_nav(): void {
		$current = is_product_category() ? get_queried_object() : null;
		$top     = get_terms( array( 'taxonomy' => 'product_cat', 'parent' => 0, 'hide_empty' => true, 'exclude' => array( (int) get_option( 'default_product_cat' ) ), 'orderby' => 'term_id' ) );
		if ( is_wp_error( $top ) || ! $top ) {
			return;
		}
		$chip = static fn( string $url, string $label, bool $active ): string => sprintf(
			'<li><a href="%s"%s>%s</a></li>',
			esc_url( $url ),
			$active ? ' aria-current="page"' : '',
			esc_html( $label )
		);
		$items = array( $chip( wc_get_page_permalink( 'shop' ), __( 'All', 'scorpion-core' ), is_shop() ) );
		foreach ( $top as $term ) {
			$items[] = $chip( get_term_link( $term ), $term->name, $current && $current->term_id === $term->term_id );
		}
		echo '<nav aria-label="' . esc_attr__( 'Categories', 'scorpion-core' ) . '"><ul class="sc-shop-cats">' . implode( '', $items ) . '</ul>'; // phpcs:ignore WordPress.Security.EscapeOutput

		$parent = $current ? ( $current->parent ? (int) $current->parent : (int) $current->term_id ) : 0;
		$sub    = $parent ? get_terms( array( 'taxonomy' => 'product_cat', 'parent' => $parent, 'hide_empty' => true, 'orderby' => 'term_id' ) ) : array();
		if ( ! is_wp_error( $sub ) && $sub ) {
			$items = array();
			foreach ( $sub as $term ) {
				$items[] = $chip( get_term_link( $term ), $term->name, $current->term_id === $term->term_id );
			}
			echo '<ul class="sc-shop-cats sc-shop-cats--sub">' . implode( '', $items ) . '</ul>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</nav>';
	}
}
