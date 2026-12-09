<?php
namespace Scorpion\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Lista de sinal: inscrições do formulário da home, guardadas no próprio
 * WordPress (tipo de post privado), com consentimento, data e exportação CSV.
 * Só administradores veem a lista. Integra o exportador e o apagador de dados
 * pessoais do WordPress (Ferramentas → Exportar/Apagar dados pessoais).
 */
final class Subscribers {

	public const POST_TYPE = 'scorpion_subscriber';
	public const ACTION    = 'scorpion_signal';
	private const EXPORT   = 'scorpion_signal_export';
	private const LIMIT    = 20;
	/** Todos os estados em que uma inscrição pode estar ('any' deixa a lixeira de fora). */
	private const STATUSES = array( 'private', 'publish', 'draft', 'pending', 'trash' );

	public static function boot(): void {
		add_action( 'init', array( self::class, 'register_post_type' ) );
		add_action( 'admin_post_nopriv_' . self::ACTION, array( self::class, 'handle' ) );
		add_action( 'admin_post_' . self::ACTION, array( self::class, 'handle' ) );
		add_action( 'admin_post_' . self::EXPORT, array( self::class, 'export_csv' ) );
		add_filter( 'manage_' . self::POST_TYPE . '_posts_columns', array( self::class, 'columns' ) );
		add_action( 'manage_' . self::POST_TYPE . '_posts_custom_column', array( self::class, 'column' ), 10, 2 );
		add_filter( 'views_edit-' . self::POST_TYPE, array( self::class, 'export_link' ) );
		add_filter( 'private_title_format', array( self::class, 'plain_title' ), 10, 2 );
		add_filter( 'wp_privacy_personal_data_exporters', array( self::class, 'register_exporter' ) );
		add_filter( 'wp_privacy_personal_data_erasers', array( self::class, 'register_eraser' ) );
	}

	public static function register_post_type(): void {
		$admin = 'manage_options';
		register_post_type(
			self::POST_TYPE,
			array(
				'labels'          => array(
					'name'          => 'Lista de sinal',
					'singular_name' => 'Inscrição',
					'menu_name'     => 'Lista de sinal',
					'all_items'     => 'Inscrições',
					'edit_item'     => 'Inscrição',
					'search_items'  => 'Buscar inscrições',
					'not_found'     => 'Nenhuma inscrição ainda.',
				),
				'public'          => false,
				'show_ui'         => true,
				'show_in_menu'    => true,
				'show_in_rest'    => false,
				'menu_icon'       => 'dashicons-email-alt',
				'menu_position'   => 26,
				'supports'        => array( 'title' ),
				'map_meta_cap'    => false,
				'capabilities'    => array(
					'edit_post'              => $admin,
					'read_post'              => $admin,
					'delete_post'            => $admin,
					'edit_posts'             => $admin,
					'edit_others_posts'      => $admin,
					'edit_private_posts'     => $admin,
					'edit_published_posts'   => $admin,
					'publish_posts'          => $admin,
					'read_private_posts'     => $admin,
					'delete_posts'           => $admin,
					'delete_private_posts'   => $admin,
					'delete_published_posts' => $admin,
					'delete_others_posts'    => $admin,
					'create_posts'           => 'do_not_allow',
				),
			)
		);
	}

	/** Recebe o formulário (admin-post.php) e volta para a página com ?signal=… */
	public static function handle(): void {
		$data   = wp_unslash( $_POST ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- verificado em process().
		$return = wp_validate_redirect( esc_url_raw( self::field( $data, 'return' ) ), home_url( '/' ) );
		$return = '' !== $return ? $return : home_url( '/' );
		$status = self::process( $data );
		wp_safe_redirect( add_query_arg( 'signal', $status, remove_query_arg( 'signal', $return ) ) . '#signal', 303 );
		exit;
	}

	/** Campo de texto do formulário; listas e outros tipos viram string vazia. */
	private static function field( array $data, string $key, int $max = 300 ): string {
		$value = $data[ $key ] ?? '';
		return is_scalar( $value ) ? substr( trim( (string) $value ), 0, $max ) : '';
	}

	/** Assinatura do texto de consentimento exibido, para o envio não poder trocá-lo. */
	public static function sign( string $text ): string {
		return wp_hash( 'scorpion-consent|' . $text, 'nonce' );
	}

	/**
	 * Inscreve ou confirma uma inscrição. Um e-mail já inscrito não é alterado
	 * (quem envia não prova ser o dono do endereço); a resposta é a mesma, para
	 * não revelar quem está na lista.
	 *
	 * @param array<string,mixed> $data
	 * @return string ok | invalid | limit | error
	 */
	public static function process( array $data ): string {
		if ( ! wp_verify_nonce( self::field( $data, '_sc_nonce' ), self::ACTION ) ) {
			return 'error';
		}
		// Campo-armadilha: robôs preenchem, pessoas não veem. Fingimos sucesso.
		if ( '' !== self::field( $data, 'website' ) ) {
			return 'ok';
		}
		$email   = strtolower( sanitize_email( self::field( $data, 'email', 190 ) ) );
		$consent = sanitize_text_field( self::field( $data, 'consent_text' ) );
		if ( ! is_email( $email ) || '' === self::field( $data, 'consent' ) || '' === $consent ) {
			return 'invalid';
		}
		if ( ! hash_equals( self::sign( $consent ), self::field( $data, 'consent_sig' ) ) ) {
			return 'error';
		}
		// WhatsApp guardado só com dígitos (formato do wa.me), com o código do país.
		$phone = preg_replace( '/\D/', '', self::field( $data, 'whatsapp', 32 ) );
		if ( '' !== $phone && ( strlen( $phone ) < 8 || strlen( $phone ) > 15 ) ) {
			return 'invalid';
		}
		if ( ! self::allow_attempt() ) {
			return 'limit';
		}
		if ( self::find( $email ) ) {
			return 'ok';
		}

		$id = wp_insert_post(
			array(
				'post_type'   => self::POST_TYPE,
				'post_status' => 'private',
				'post_title'  => $email,
			),
			true
		);
		if ( is_wp_error( $id ) || ! $id ) {
			return 'error';
		}
		update_post_meta( $id, '_sc_email', $email );
		update_post_meta( $id, '_sc_whatsapp', $phone );
		update_post_meta( $id, '_sc_consent_text', $consent );
		update_post_meta( $id, '_sc_consent_at', gmdate( 'c' ) );
		update_post_meta( $id, '_sc_source', esc_url_raw( self::field( $data, 'return' ) ) );
		// Idioma da página em que a pessoa se inscreveu; o texto de consentimento guardado é o original em português.
		$lang = self::field( $data, 'lang', 10 );
		update_post_meta( $id, '_sc_lang', in_array( $lang, array( 'pt_BR', 'en_US' ), true ) ? $lang : '' );
		return 'ok';
	}

	/** Até LIMIT envios a cada 10 minutos por endereço (guardado só como hash). */
	private static function allow_attempt(): bool {
		$ip    = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'unknown';
		$key   = 'sc_signal_' . substr( hash_hmac( 'sha256', $ip, wp_salt( 'nonce' ) ), 0, 24 );
		$count = (int) get_transient( $key );
		if ( $count >= self::LIMIT ) {
			return false;
		}
		set_transient( $key, $count + 1, 10 * MINUTE_IN_SECONDS );
		return true;
	}

	/** Sem o prefixo "Privado:" no e-mail da inscrição. */
	public static function plain_title( string $format, $post ): string {
		return $post && self::POST_TYPE === get_post_type( $post ) ? '%s' : $format;
	}

	/** @param array<string,string> $columns */
	public static function columns( array $columns ): array {
		return array(
			'cb'          => $columns['cb'] ?? '',
			'title'       => 'E-mail',
			'sc_whatsapp' => 'WhatsApp',
			'sc_consent'  => 'Consentimento',
		);
	}

	public static function column( string $column, int $post_id ): void {
		if ( 'sc_whatsapp' === $column ) {
			$phone = (string) get_post_meta( $post_id, '_sc_whatsapp', true );
			echo esc_html( '' !== $phone ? '+' . $phone : '' );
		} elseif ( 'sc_consent' === $column ) {
			$at = (string) get_post_meta( $post_id, '_sc_consent_at', true );
			echo esc_html( '' !== $at ? wp_date( 'd/m/Y H:i', strtotime( $at ) ) : '' );
		}
	}

	/** @param array<string,string> $views */
	public static function export_link( array $views ): array {
		$url                 = wp_nonce_url( admin_url( 'admin-post.php?action=' . self::EXPORT ), self::EXPORT );
		$views['sc_export'] = sprintf( '<a href="%s">Exportar CSV</a>', esc_url( $url ) );
		return $views;
	}

	public static function export_csv(): void {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( 'Sem permissão.', 403 );
		}
		check_admin_referer( self::EXPORT );
		nocache_headers();
		header( 'Content-Type: text/csv; charset=utf-8' );
		header( 'Content-Disposition: attachment; filename="lista-de-sinal-' . gmdate( 'Y-m-d' ) . '.csv"' );
		$out = fopen( 'php://output', 'w' );
		fwrite( $out, "\xEF\xBB\xBF" ); // BOM, para o Excel abrir em UTF-8.
		fputcsv( $out, array( 'email', 'whatsapp', 'consent_at', 'consent_text', 'source', 'language' ), ',', '"', '' );
		$ids = get_posts(
			array(
				'post_type'      => self::POST_TYPE,
				'post_status'    => self::STATUSES,
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'orderby'        => 'date',
				'order'          => 'ASC',
			)
		);
		foreach ( $ids as $id ) {
			$row = array(
				get_post_meta( $id, '_sc_email', true ),
				get_post_meta( $id, '_sc_whatsapp', true ),
				get_post_meta( $id, '_sc_consent_at', true ),
				get_post_meta( $id, '_sc_consent_text', true ),
				get_post_meta( $id, '_sc_source', true ),
				get_post_meta( $id, '_sc_lang', true ),
			);
			fputcsv( $out, array_map( array( self::class, 'csv_cell' ), $row ), ',', '"', '' );
		}
		fclose( $out ); // phpcs:ignore WordPress.WP.AlternativeFunctions
		exit;
	}

	/** Neutraliza fórmulas de planilha (=, +, -, @) vindas do formulário. */
	public static function csv_cell( $value ): string {
		$value = (string) $value;
		return preg_match( '/^[=+\-@\t\r]/', $value ) ? "'" . $value : $value;
	}

	/** @param array<string,array> $exporters */
	public static function register_exporter( array $exporters ): array {
		$exporters[ self::POST_TYPE ] = array(
			'exporter_friendly_name' => 'Lista de sinal (Scorpion)',
			'callback'               => array( self::class, 'privacy_export' ),
		);
		return $exporters;
	}

	/** @param array<string,array> $erasers */
	public static function register_eraser( array $erasers ): array {
		$erasers[ self::POST_TYPE ] = array(
			'eraser_friendly_name' => 'Lista de sinal (Scorpion)',
			'callback'             => array( self::class, 'privacy_erase' ),
		);
		return $erasers;
	}

	/** Inscrições de um e-mail, inclusive na lixeira (que ainda guarda os dados). @return int[] */
	private static function find( string $email ): array {
		return get_posts(
			array(
				'post_type'      => self::POST_TYPE,
				'post_status'    => self::STATUSES,
				'posts_per_page' => -1,
				'fields'         => 'ids',
				'meta_key'       => '_sc_email', // phpcs:ignore WordPress.DB.SlowDBQuery
				'meta_value'     => strtolower( $email ), // phpcs:ignore WordPress.DB.SlowDBQuery
			)
		);
	}

	public static function privacy_export( string $email ): array {
		$data = array();
		foreach ( self::find( $email ) as $id ) {
			$data[] = array(
				'group_id'    => self::POST_TYPE,
				'group_label' => 'Lista de sinal',
				'item_id'     => 'signal-' . $id,
				'data'        => array(
					array( 'name' => 'E-mail', 'value' => (string) get_post_meta( $id, '_sc_email', true ) ),
					array( 'name' => 'WhatsApp', 'value' => (string) get_post_meta( $id, '_sc_whatsapp', true ) ),
					array( 'name' => 'Consentimento', 'value' => (string) get_post_meta( $id, '_sc_consent_at', true ) ),
				),
			);
		}
		return array( 'data' => $data, 'done' => true );
	}

	public static function privacy_erase( string $email ): array {
		$removed = 0;
		foreach ( self::find( $email ) as $id ) {
			$removed += wp_delete_post( $id, true ) ? 1 : 0;
		}
		return array( 'items_removed' => $removed > 0, 'items_retained' => false, 'messages' => array(), 'done' => true );
	}
}
