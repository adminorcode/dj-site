<?php
namespace Scorpion\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Enquadramento da foto do produto no card de merch da home (quadro 4:5).
 *
 * As fotos dos produtos têm proporções diferentes. No editor do produto, uma
 * caixa com preview ao vivo ajusta a posição (arrastando ou pelos controles) e
 * o zoom; o card aplica os valores em `translate` e `scale` sobre a foto, que
 * parte de `object-fit: contain`. As sobras do quadro mostram a foto desfocada.
 */
final class Merch_Frame {

	public const META = '_scorpion_merch_frame';

	private const NONCE = 'scorpion_merch_frame';

	/** Limites: posição em % do quadro, zoom em vezes (1 = foto inteira no quadro). */
	private const LIMITS = array(
		'x'    => array( -100.0, 100.0, 0.0 ),
		'y'    => array( -100.0, 100.0, 0.0 ),
		'zoom' => array( 0.5, 3.0, 1.0 ),
	);

	public static function boot(): void {
		add_action( 'add_meta_boxes_product', array( self::class, 'add_box' ) );
		add_action( 'save_post_product', array( self::class, 'save' ) );
		add_action( 'admin_enqueue_scripts', array( self::class, 'enqueue' ) );
	}

	/** @return array{x: float, y: float, zoom: float} */
	public static function get( int $product_id ): array {
		$saved = get_post_meta( $product_id, self::META, true );
		return self::clean( is_array( $saved ) ? $saved : array() );
	}

	/** Variáveis CSS do enquadramento para o atributo style do quadro; vazio quando é o padrão. */
	public static function style_vars( int $product_id ): string {
		$frame = self::get( $product_id );
		$vars  = array();
		if ( 0.0 !== $frame['x'] ) {
			$vars[] = '--sc-merch-x:' . self::number( $frame['x'] ) . '%';
		}
		if ( 0.0 !== $frame['y'] ) {
			$vars[] = '--sc-merch-y:' . self::number( $frame['y'] ) . '%';
		}
		if ( 1.0 !== $frame['zoom'] ) {
			$vars[] = '--sc-merch-zoom:' . self::number( $frame['zoom'] );
		}
		return implode( ';', $vars );
	}

	public static function add_box(): void {
		add_meta_box( 'scorpion-merch-frame', 'Enquadramento na home', array( self::class, 'render_box' ), 'product', 'side', 'low' );
	}

	public static function render_box( \WP_Post $post ): void {
		$frame = self::get( $post->ID );
		$image = has_post_thumbnail( $post ) ? (string) wp_get_attachment_image_url( (int) get_post_thumbnail_id( $post ), 'woocommerce_single' ) : '';
		wp_nonce_field( self::NONCE, self::NONCE . '_nonce' );
		?>
		<div class="sc-frame-editor" data-sc-frame>
			<p class="sc-frame-editor__empty" <?php echo '' !== $image ? 'hidden' : ''; ?>>Defina a imagem do produto para ajustar o enquadramento.</p>
			<div class="sc-frame-editor__frame" style="<?php echo esc_attr( "--sc-merch-fill:url('" . esc_url( $image ) . "')" ); ?>" <?php echo '' === $image ? 'hidden' : ''; ?>>
				<img src="<?php echo esc_url( $image ); ?>" alt="" draggable="false">
				<span class="sc-frame-editor__guide" aria-hidden="true"></span>
			</div>
			<p class="description">Arraste a foto para posicionar. A roda do mouse muda o zoom.</p>
			<?php
			self::range( 'zoom', 'Zoom', $frame['zoom'], 0.01, '×' );
			self::range( 'x', 'Horizontal', $frame['x'], 0.5, '%' );
			self::range( 'y', 'Vertical', $frame['y'], 0.5, '%' );
			?>
			<p class="sc-frame-editor__actions">
				<button type="button" class="button" data-sc-frame-reset>Centralizar e zerar zoom</button>
			</p>
		</div>
		<?php
	}

	private static function range( string $key, string $label, float $value, float $step, string $unit ): void {
		[ $min, $max ] = self::LIMITS[ $key ];
		$id            = 'sc-frame-' . $key;
		printf(
			'<p class="sc-frame-editor__field"><label for="%1$s">%2$s</label><input type="range" id="%1$s" name="scorpion_merch_frame[%3$s]" min="%4$s" max="%5$s" step="%6$s" value="%7$s" data-sc-frame-input="%3$s"><output for="%1$s" data-unit="%8$s"></output></p>',
			esc_attr( $id ),
			esc_html( $label ),
			esc_attr( $key ),
			esc_attr( self::number( $min ) ),
			esc_attr( self::number( $max ) ),
			esc_attr( self::number( $step ) ),
			esc_attr( self::number( $value ) ),
			esc_attr( $unit )
		);
	}

	public static function save( int $post_id ): void {
		if ( wp_is_post_autosave( $post_id ) || wp_is_post_revision( $post_id ) ) {
			return;
		}
		$nonce = isset( $_POST[ self::NONCE . '_nonce' ] ) ? sanitize_text_field( wp_unslash( $_POST[ self::NONCE . '_nonce' ] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, self::NONCE ) || ! current_user_can( 'edit_post', $post_id ) ) {
			return;
		}
		$input = isset( $_POST['scorpion_merch_frame'] ) && is_array( $_POST['scorpion_merch_frame'] ) ? wp_unslash( $_POST['scorpion_merch_frame'] ) : array(); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- clean() converte e limita cada valor.
		self::set( $post_id, $input );
	}

	/**
	 * Grava o enquadramento (limitado como no editor); o padrão apaga o meta.
	 * Também usado pelo seed (seed/shop/products.json, campo "frame").
	 *
	 * @param array<string,mixed> $values
	 */
	public static function set( int $product_id, array $values ): void {
		$frame = self::clean( $values );
		if ( array( 'x' => 0.0, 'y' => 0.0, 'zoom' => 1.0 ) === $frame ) {
			delete_post_meta( $product_id, self::META );
			return;
		}
		update_post_meta( $product_id, self::META, $frame );
	}

	public static function enqueue( string $hook ): void {
		if ( ! in_array( $hook, array( 'post.php', 'post-new.php' ), true ) || 'product' !== get_current_screen()?->post_type ) {
			return;
		}
		wp_enqueue_style( 'scorpion-merch-frame', Plugin::asset_url( 'admin/merch-frame.css' ), array(), Plugin::asset_version( 'admin/merch-frame.css' ) );
		wp_enqueue_script( 'scorpion-merch-frame', Plugin::asset_url( 'admin/merch-frame.js' ), array(), Plugin::asset_version( 'admin/merch-frame.js' ), array( 'in_footer' => true ) );
	}

	/**
	 * @param array<string,mixed> $values
	 * @return array{x: float, y: float, zoom: float}
	 */
	private static function clean( array $values ): array {
		$frame = array();
		foreach ( self::LIMITS as $key => [ $min, $max, $default ] ) {
			$value         = isset( $values[ $key ] ) && is_numeric( $values[ $key ] ) ? (float) $values[ $key ] : $default;
			$frame[ $key ] = round( max( $min, min( $max, $value ) ), 2 );
		}
		return $frame;
	}

	private static function number( float $value ): string {
		return rtrim( rtrim( number_format( $value, 2, '.', '' ), '0' ), '.' );
	}
}
