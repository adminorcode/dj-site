<?php
namespace Scorpion\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Idiomas do site. O conteúdo é escrito em português (idioma padrão, sem prefixo
 * na URL); o inglês vem do TranslatePress em /en/. Textos fixos dos widgets usam
 * gettext com o domínio scorpion-core (fonte em inglês, tradução pt_BR em languages/).
 */
final class I18n {

	/** Siglas mostradas no seletor, por código de idioma do WordPress. */
	private const SHORT = array(
		'pt_BR' => 'PT',
		'en_US' => 'EN',
	);

	public static function boot(): void {
		add_action( 'init', array( self::class, 'load_textdomain' ), 1 );
		add_filter( 'trp_node_accessors', array( self::class, 'translate_alt' ) );
	}

	/**
	 * O plano gratuito do TranslatePress não traduz o texto alternativo das
	 * imagens; este acessor faz o atributo alt passar pelo mesmo dicionário.
	 *
	 * @param array<string,array<string,mixed>> $accessors
	 * @return array<string,array<string,mixed>>
	 */
	public static function translate_alt( array $accessors ): array {
		$accessors['image_alt'] ??= array(
			'selector'  => 'img[alt]',
			'accessor'  => 'alt',
			'attribute' => true,
		);
		return $accessors;
	}

	public static function load_textdomain(): void {
		load_plugin_textdomain( 'scorpion-core', false, dirname( plugin_basename( SCORPION_CORE_FILE ) ) . '/languages' );
	}

	/** Idioma da página atual (código do WordPress, ex.: pt_BR). */
	public static function current(): string {
		global $TRP_LANGUAGE; // phpcs:ignore WordPress.NamingConventions.ValidVariableName -- global do TranslatePress.
		return is_string( $TRP_LANGUAGE ) && '' !== $TRP_LANGUAGE ? $TRP_LANGUAGE : determine_locale();
	}

	/**
	 * Idiomas publicados, com o endereço da página atual em cada um.
	 *
	 * @return array<string,array{code:string,short:string,name:string,url:string,current:bool}>
	 */
	public static function languages(): array {
		if ( ! function_exists( 'trp_custom_language_switcher' ) ) {
			return array();
		}
		$current = self::current();
		$out     = array();
		foreach ( (array) trp_custom_language_switcher() as $code => $item ) {
			$code         = (string) $code;
			$out[ $code ] = array(
				'code'    => $code,
				'short'   => self::SHORT[ $code ] ?? strtoupper( (string) ( $item['short_language_name'] ?? $code ) ),
				'name'    => (string) ( $item['language_name'] ?? $code ),
				'url'     => html_entity_decode( (string) ( $item['current_page_url'] ?? '' ), ENT_QUOTES ),
				'current' => $code === $current,
			);
		}
		return $out;
	}

	/**
	 * Tradução de um texto do conteúdo pelo dicionário do TranslatePress, para
	 * o que ele não traduz sozinho no plano gratuito (meta description).
	 */
	public static function translate( string $text ): string {
		$language = self::current();
		if ( '' === $text || ! class_exists( 'TRP_Translate_Press' ) ) {
			return $text;
		}
		$settings = \TRP_Translate_Press::get_trp_instance()->get_component( 'settings' )->get_settings();
		if ( $language === ( $settings['default-language'] ?? '' ) || ! in_array( $language, (array) ( $settings['publish-languages'] ?? array() ), true ) ) {
			return $text;
		}
		$original = esc_html( $text );
		$found    = \TRP_Translate_Press::get_trp_instance()->get_component( 'query' )->get_existing_translations( array( $original ), $language );
		$row      = $found[ $original ] ?? null;
		return is_object( $row ) && '' !== (string) $row->translated ? html_entity_decode( (string) $row->translated, ENT_QUOTES ) : $text;
	}

	/** Endereço da página atual no idioma atual (para voltar depois de um formulário). */
	public static function current_url( string $fallback ): string {
		foreach ( self::languages() as $language ) {
			if ( $language['current'] && '' !== $language['url'] ) {
				return $language['url'];
			}
		}
		return $fallback;
	}

	/** Seletor PT · EN. data-no-translation impede o TranslatePress de traduzir as siglas e os links. */
	public static function switcher( string $class = '' ): string {
		$languages = self::languages();
		if ( count( $languages ) < 2 ) {
			return '';
		}
		$links = array();
		foreach ( $languages as $language ) {
			$tag     = str_replace( '_', '-', $language['code'] );
			$links[] = sprintf(
				'<a href="%1$s" hreflang="%2$s" lang="%2$s" title="%3$s"%4$s>%5$s</a>',
				esc_url( $language['url'] ),
				esc_attr( 'en-US' === $tag ? 'en' : $tag ),
				esc_attr( $language['name'] ),
				$language['current'] ? ' aria-current="page"' : '',
				esc_html( $language['short'] )
			);
		}
		return sprintf(
			'<span class="sc-lang %1$s" role="group" aria-label="%2$s" data-no-translation>%3$s</span>',
			esc_attr( $class ),
			esc_attr__( 'Language', 'scorpion-core' ),
			implode( '', $links )
		);
	}
}
