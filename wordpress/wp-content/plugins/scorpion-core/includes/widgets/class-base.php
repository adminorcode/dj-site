<?php
namespace Scorpion\Core\Widgets;

use Elementor\Controls_Manager;
use Elementor\Widget_Base;
use Scorpion\Core\Plugin;

defined( 'ABSPATH' ) || exit;

/**
 * Base dos widgets das seções (direção D2): categoria, CSS do site e
 * utilitários de texto, links e marcadores.
 */
abstract class Base extends Widget_Base {

	use Motion;

	public function get_categories(): array {
		return array( Plugin::CATEGORY );
	}

	public function get_style_depends(): array {
		return array( 'scorpion-site' );
	}

	public function get_script_depends(): array {
		return array( 'scorpion-motion' );
	}

	/**
	 * Atributos de um elemento que entra ao aparecer na tela (plano 004):
	 * data-sc-reveal e, a partir do segundo, a posição na sequência (até 5).
	 */
	protected static function reveal( int $index = 0 ): string {
		$index = max( 0, min( 5, $index ) );
		return ' data-sc-reveal' . ( $index > 0 ? sprintf( ' style="--sc-i:%d"', $index ) : '' );
	}

	/**
	 * Rótulo vertical da seção. --sc-chars (número de letras) dá os passos da
	 * digitação na entrada (plano 004).
	 */
	protected static function movement( string $text ): string {
		return sprintf( '<span class="sc-movement" aria-hidden="true" style="--sc-chars:%d">%s</span>', max( 1, mb_strlen( $text ) ), esc_html( $text ) );
	}

	/** Aviso no topo do painel, com a classe de contêiner esperada. */
	protected function notice( string $html ): void {
		$this->add_control(
			'notice',
			array(
				'type'            => Controls_Manager::RAW_HTML,
				'raw'             => $html,
				'content_classes' => 'elementor-panel-alert elementor-panel-alert-info',
			)
		);
	}

	protected function text_control( string $key, string $label, string $default = '', array $extra = array() ): void {
		$this->add_control( $key, array_merge( array( 'label' => $label, 'type' => Controls_Manager::TEXT, 'default' => $default, 'label_block' => true ), $extra ) );
	}

	protected function textarea_control( string $key, string $label, string $default = '', array $extra = array() ): void {
		$this->add_control( $key, array_merge( array( 'label' => $label, 'type' => Controls_Manager::TEXTAREA, 'rows' => 3, 'default' => $default ), $extra ) );
	}

	protected function url_control( string $key, string $label, string $default = '', array $extra = array() ): void {
		$this->add_control(
			$key,
			array_merge(
				array(
					'label'   => $label,
					'type'    => Controls_Manager::URL,
					'options' => array( 'url', 'is_external', 'nofollow' ),
					'default' => array( 'url' => $default ),
				),
				$extra
			)
		);
	}

	/** Valor de texto das configurações, já sem espaços nas pontas. */
	protected static function str( array $settings, string $key ): string {
		return trim( (string) ( $settings[ $key ] ?? '' ) );
	}

	/** Texto com quebras de linha preservadas, escapado. */
	protected static function lines( string $text ): string {
		return nl2br( esc_html( $text ), false );
	}

	/** Título com quebras de linha e uma linha final destacada em limão. */
	protected static function title_html( string $title, string $highlight = '' ): string {
		$html = self::lines( $title );
		if ( '' !== $highlight ) {
			$html .= ( '' !== $title ? '<br>' : '' ) . '<span class="sc-hl">' . esc_html( $highlight ) . '</span>';
		}
		return $html;
	}

	/**
	 * Monta os atributos de um link a partir de um controle URL.
	 *
	 * @param array<string,mixed>|mixed $link
	 */
	protected function link( string $key, $link, string $class = '', array $attrs = array() ): ?string {
		if ( ! is_array( $link ) || empty( $link['url'] ) ) {
			return null;
		}
		$this->add_link_attributes( $key, $link );
		if ( '' !== $class ) {
			$this->add_render_attribute( $key, 'class', $class );
		}
		foreach ( $attrs as $name => $value ) {
			$this->add_render_attribute( $key, $name, $value );
		}
		return $this->get_render_attribute_string( $key );
	}

	/** Âncora completa, ou o texto puro quando não há destino. */
	protected function anchor( string $key, $link, string $inner_html, string $class = '', array $attrs = array() ): string {
		$attributes = $this->link( $key, $link, $class, $attrs );
		if ( null === $attributes ) {
			return '' !== $class ? sprintf( '<span class="%s">%s</span>', esc_attr( $class ), $inner_html ) : $inner_html;
		}
		return sprintf( '<a %s>%s</a>', $attributes, $inner_html );
	}

	protected static function number( int $index ): string {
		return str_pad( (string) ( $index + 1 ), 2, '0', STR_PAD_LEFT );
	}

	/** ID de 11 caracteres de um link do YouTube (watch, youtu.be, embed, shorts, live) ou do próprio ID. */
	public static function youtube_id( string $value ): string {
		$value = trim( $value );
		if ( preg_match( '/^[A-Za-z0-9_-]{11}$/', $value ) ) {
			return $value;
		}
		if ( preg_match( '~(?:youtube(?:-nocookie)?\.com/(?:watch\?(?:.*&)?v=|embed/|shorts/|live/)|youtu\.be/)([A-Za-z0-9_-]{11})~', $value, $match ) ) {
			return $match[1];
		}
		return '';
	}

	/**
	 * Forma de onda decorativa e estável (derivada do título), em SVG. Uma
	 * segunda camada com todas as barras acesas fica por cima, recortada; o
	 * hover e o foco da linha a varrem da esquerda para a direita (plano 004).
	 */
	protected static function waveform( string $seed, float $played = 0.0 ): string {
		$state = crc32( $seed ) ?: 1;
		$bars  = array();
		for ( $i = 0; $i < 64; $i++ ) {
			$state    = ( $state * 1103515245 + 12345 ) & 0x7fffffff;
			$envelope = 0.35 + 0.65 * abs( sin( $i / 9 + ( $state % 7 ) / 40 + strlen( $seed ) ) );
			$height   = max( 2, (int) round( 13 * $envelope * ( 0.5 + ( $state % 1000 ) / 2000 ) ) );
			$x        = $i * 4 + 1;
			$bars[]   = sprintf( 'M%d %dV%d', $x, 16 - $height, 16 + $height );
		}
		$on  = (int) round( 64 * max( 0.0, min( 1.0, $played ) ) );
		$open = '<svg class="sc-track__wave%s" viewBox="0 0 256 32" preserveAspectRatio="none" aria-hidden="true" focusable="false">';
		$svg  = '<span class="sc-wave">' . sprintf( $open, '' ) . '<path d="' . implode( '', $bars ) . '"/>';
		if ( $on > 0 ) {
			$svg .= '<path class="sc-wave-on" d="' . implode( '', array_slice( $bars, 0, $on ) ) . '"/>';
		}
		$svg .= '</svg>' . sprintf( $open, ' sc-track__wave--sweep' ) . '<path class="sc-wave-on" d="' . implode( '', $bars ) . '"/></svg>';
		return $svg . '</span>';
	}

	/** URL de uma imagem de um controle MEDIA, ou do tamanho pedido do anexo. */
	protected static function image_url( $media, string $size = 'large' ): string {
		if ( ! is_array( $media ) ) {
			return '';
		}
		if ( ! empty( $media['id'] ) ) {
			$src = wp_get_attachment_image_url( (int) $media['id'], $size );
			if ( $src ) {
				return $src;
			}
		}
		return (string) ( $media['url'] ?? '' );
	}

	/** Tag <img> de um controle MEDIA, com srcset quando é anexo da biblioteca. */
	protected static function image_tag( $media, string $size, string $alt, array $attrs = array() ): string {
		if ( ! is_array( $media ) ) {
			return '';
		}
		$attrs = array_merge( array( 'loading' => 'lazy', 'decoding' => 'async' ), $attrs );
		if ( ! empty( $media['id'] ) && wp_attachment_is_image( (int) $media['id'] ) ) {
			$attrs['alt'] = '' !== $alt ? $alt : (string) get_post_meta( (int) $media['id'], '_wp_attachment_image_alt', true );
			return wp_get_attachment_image( (int) $media['id'], $size, false, $attrs );
		}
		if ( empty( $media['url'] ) ) {
			return '';
		}
		$html = sprintf( '<img src="%s" alt="%s"', esc_url( $media['url'] ), esc_attr( $alt ) );
		foreach ( $attrs as $name => $value ) {
			$html .= sprintf( ' %s="%s"', esc_attr( $name ), esc_attr( (string) $value ) );
		}
		return $html . '>';
	}
}
