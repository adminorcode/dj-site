<?php
namespace Scorpion\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Área do cliente em /meus-pedidos/ (plano 005, etapa 2).
 *
 * A compra é feita como visitante, então não há conta nem senha: o cliente
 * informa o e-mail da compra e recebe um link de uso único (15 minutos). O
 * link vira uma sessão em cookie assinado (7 dias) que dá acesso aos pedidos
 * com aquele e-mail de cobrança. O shortcode [scorpion_orders] mostra o login,
 * a lista ou o detalhe; os dados de cada pedido vêm de Order_Tracking::view().
 */
final class Customer_Area {

	public const PAGE_SLUG = 'meus-pedidos';
	public const SHORTCODE = 'scorpion_orders';
	public const COOKIE    = 'sc_customer';

	private const ACTION_LINK   = 'scorpion_orders_link';
	private const ACTION_LOGOUT = 'scorpion_orders_logout';

	public const TOKEN_TTL   = 15 * MINUTE_IN_SECONDS;
	public const SESSION_TTL = 7 * DAY_IN_SECONDS;
	public const RATE_LIMIT    = 3;
	public const RATE_LIMIT_IP = 20;
	public const RATE_WINDOW   = 15 * MINUTE_IN_SECONDS;

	public static function boot(): void {
		add_shortcode( self::SHORTCODE, array( self::class, 'render' ) );
		add_action( 'admin_post_nopriv_' . self::ACTION_LINK, array( self::class, 'handle_link' ) );
		add_action( 'admin_post_' . self::ACTION_LINK, array( self::class, 'handle_link' ) );
		add_action( 'admin_post_nopriv_' . self::ACTION_LOGOUT, array( self::class, 'handle_logout' ) );
		add_action( 'admin_post_' . self::ACTION_LOGOUT, array( self::class, 'handle_logout' ) );
		add_action( 'template_redirect', array( self::class, 'consume_token' ), 5 );
		add_action( 'template_redirect', array( self::class, 'no_cache' ), 1 ); // antes do redirect do link
		add_filter( 'wp_robots', array( self::class, 'robots' ) );
		add_filter( 'hello_elementor_page_title', array( self::class, 'hide_theme_title' ) );
		add_action( 'phpmailer_init', array( self::class, 'local_smtp' ) );
		add_action( 'woocommerce_thankyou', array( self::class, 'thankyou_card' ), 5 );
		add_action( 'woocommerce_email_after_order_table', array( self::class, 'email_block' ), 20, 4 );
	}

	/* ---------------------------------------------------------------------
	 * Pontos de entrada: página de obrigado e e-mails do cliente
	 * ------------------------------------------------------------------ */

	/** Cartão "Acompanhe seu pedido" na página de obrigado do checkout. */
	public static function thankyou_card( $order_id ): void {
		$order = $order_id ? wc_get_order( $order_id ) : false;
		// Pagamento que falhou: a página oferece pagar de novo; acompanhar não faz sentido.
		if ( ! $order || $order->has_status( array( 'failed', 'cancelled' ) ) ) {
			return;
		}
		printf(
			'<section class="sc-orders-entry" data-sc-entry="thankyou"><p class="sc-orders-entry__kicker sc-mono">%1$s</p><p class="sc-orders-entry__text">%2$s</p><a class="sc-btn sc-btn--lime" href="%3$s">%4$s</a></section>',
			esc_html__( 'Track your order', 'scorpion-core' ),
			esc_html__( 'Follow production, delivery estimate and tracking in your orders area. We send an access link to your e-mail, no password needed.', 'scorpion-core' ),
			esc_url( self::url( array(), I18n::current() ) ),
			esc_html__( 'My orders', 'scorpion-core' )
		);
	}

	/**
	 * Link para a área do cliente nos e-mails do pedido enviados ao cliente
	 * (nunca nos e-mails do admin).
	 *
	 * @param \WC_Order|mixed $order
	 */
	public static function email_block( $order, $sent_to_admin, $plain_text = false, $email = null ): void {
		if ( $sent_to_admin || ! $order instanceof \WC_Order || $order->has_status( array( 'failed', 'cancelled' ) ) ) {
			return;
		}
		// O e-mail sai na requisição do checkout, já no idioma de quem comprou.
		$url = self::url( array(), I18n::current() );
		if ( $plain_text ) {
			echo "\n" . wp_strip_all_tags( __( 'Track your order', 'scorpion-core' ) ) . "\n" . wp_strip_all_tags( __( 'See the status, delivery estimate and tracking at:', 'scorpion-core' ) ) . ' ' . esc_url_raw( $url ) . "\n\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- e-mail em texto puro.
			return;
		}
		printf(
			'<div class="sc-email-track" style="margin:0 0 32px;padding:16px 20px;border-left:3px solid #aaff00;background:#f4f8f0"><p style="margin:0 0 8px;font-weight:700">%1$s</p><p style="margin:0">%2$s <a href="%3$s">%4$s</a></p></div>',
			esc_html__( 'Track your order', 'scorpion-core' ),
			esc_html__( 'See the status, delivery estimate and tracking at', 'scorpion-core' ),
			esc_url( $url ),
			esc_html__( 'My orders', 'scorpion-core' )
		);
	}

	/* ---------------------------------------------------------------------
	 * Página e endereços
	 * ------------------------------------------------------------------ */

	public static function is_page(): bool {
		return is_page( self::PAGE_SLUG );
	}

	/** Endereço da área do cliente no idioma pedido (ou no padrão). */
	public static function url( array $args = array(), string $language = '' ): string {
		$page = get_page_by_path( self::PAGE_SLUG );
		$url  = $page ? get_permalink( $page ) : home_url( '/' . self::PAGE_SLUG . '/' );
		$url  = self::for_language( (string) $url, $language );
		return $args ? add_query_arg( array_map( 'rawurlencode', $args ), $url ) : $url;
	}

	/** Converte o endereço para o idioma (TranslatePress), fora de uma página traduzida. */
	private static function for_language( string $url, string $language ): string {
		if ( '' === $language || ! class_exists( 'TRP_Translate_Press' ) ) {
			return $url;
		}
		$trp      = \TRP_Translate_Press::get_trp_instance();
		$settings = $trp->get_component( 'settings' )->get_settings();
		if ( $language === ( $settings['default-language'] ?? '' ) || ! in_array( $language, (array) ( $settings['publish-languages'] ?? array() ), true ) ) {
			return $url;
		}
		$converted = $trp->get_component( 'url_converter' )->get_url_for_language( $language, $url, '' );
		return is_string( $converted ) && '' !== $converted ? $converted : $url;
	}

	private static function language_field(): string {
		$language = I18n::current();
		return preg_match( '/^[a-z]{2}_[A-Z]{2}$/', $language ) ? $language : '';
	}

	/** @param array<string,mixed> $data */
	private static function posted_language( array $data ): string {
		$language = isset( $data['lang'] ) ? sanitize_text_field( wp_unslash( (string) $data['lang'] ) ) : '';
		return preg_match( '/^[a-z]{2}_[A-Z]{2}$/', $language ) ? $language : '';
	}

	/* ---------------------------------------------------------------------
	 * Pedido do link
	 * ------------------------------------------------------------------ */

	public static function handle_link(): void {
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- nonce conferido abaixo; falha responde igual ao sucesso.
		$data     = $_POST;
		$language = self::posted_language( $data );
		$nonce    = isset( $data['_sc_nonce'] ) ? sanitize_text_field( wp_unslash( (string) $data['_sc_nonce'] ) ) : '';
		$trap     = isset( $data['website'] ) ? trim( (string) wp_unslash( $data['website'] ) ) : '';
		$email    = isset( $data['email'] ) ? strtolower( sanitize_email( wp_unslash( (string) $data['email'] ) ) ) : '';
		// phpcs:enable

		$done = static function ( array $args ) use ( $language ): void {
			wp_safe_redirect( self::url( $args, $language ), 303 );
			exit;
		};

		if ( ! wp_verify_nonce( $nonce, self::ACTION_LINK ) || '' !== $trap ) {
			$done( array( 'enviado' => '1' ) );
		}
		if ( '' === $email || ! is_email( $email ) ) {
			$done( array( 'erro' => 'email' ) );
		}
		// As duas contagens andam sempre, mesmo quando uma já estourou. O limite
		// por IP é mais folgado (operadoras de celular põem muita gente atrás do
		// mesmo IP) e não vale para IP privado: atrás de um proxy reverso, ou na
		// rede do Docker, todos os visitantes chegam com o mesmo endereço interno.
		$ip       = self::client_ip();
		$email_ok = self::within_limit( 'e_' . md5( $email ), self::RATE_LIMIT );
		$ip_ok    = ! self::is_public_ip( $ip ) || self::within_limit( 'ip_' . md5( $ip ), self::RATE_LIMIT_IP );
		if ( ! $email_ok || ! $ip_ok ) {
			$done( array( 'enviado' => 'limite' ) );
		}
		if ( self::has_orders( $email ) ) {
			self::send_link( $email, $language );
		}
		$done( array( 'enviado' => '1' ) );
	}

	private static function client_ip(): string {
		$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( (string) $_SERVER['REMOTE_ADDR'] ) ) : '';
		return filter_var( $ip, FILTER_VALIDATE_IP ) ? $ip : '0.0.0.0';
	}

	public static function is_public_ip( string $ip ): bool {
		return false !== filter_var( $ip, FILTER_VALIDATE_IP, FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE );
	}

	/**
	 * Conta a tentativa e diz se ainda está dentro do limite na janela de 15 min.
	 * A janela começa na primeira tentativa e não é renovada pelas seguintes.
	 */
	public static function within_limit( string $key, int $limit ): bool {
		$key   = 'sc_orders_rl_' . $key;
		$now   = time();
		$entry = get_transient( $key );
		if ( ! is_array( $entry ) || ( $entry['start'] ?? 0 ) + self::RATE_WINDOW <= $now ) {
			$entry = array(
				'start' => $now,
				'count' => 0,
			);
		}
		++$entry['count'];
		set_transient( $key, $entry, max( 1, $entry['start'] + self::RATE_WINDOW - $now ) );
		return $entry['count'] <= $limit;
	}

	/** Status visíveis ao cliente: todos os do WooCommerce, menos o rascunho do checkout. */
	private static function statuses(): array {
		return array_values( array_diff( array_keys( wc_get_order_statuses() ), array( 'wc-checkout-draft' ) ) );
	}

	private static function has_orders( string $email ): bool {
		return (bool) wc_get_orders(
			array(
				'billing_email' => $email,
				'status'        => self::statuses(),
				'limit'         => 1,
				'return'        => 'ids',
			)
		);
	}

	private static function token_key( string $token ): string {
		return 'sc_login_' . hash( 'sha256', $token );
	}

	private static function send_link( string $email, string $language ): void {
		$token = bin2hex( random_bytes( 32 ) );
		set_transient( self::token_key( $token ), $email, self::TOKEN_TTL );
		$link = self::url( array( 'acesso' => $token ), $language );

		$switched = '' !== $language && function_exists( 'switch_to_locale' ) && switch_to_locale( $language );
		$mailer   = WC()->mailer();
		$subject  = __( 'Your access to your orders — Scorpion', 'scorpion-core' );
		$heading  = __( 'Track your order', 'scorpion-core' );
		$body     = sprintf(
			'<p>%1$s</p><p style="margin:24px 0"><a href="%2$s" style="display:inline-block;padding:14px 24px;background:#aaff00;color:#020609;font-weight:700;text-decoration:none">%3$s</a></p><p>%4$s</p><p style="font-size:12px;word-break:break-all">%5$s<br>%6$s</p>',
			esc_html__( 'Use the button below to see your orders. The link works once and expires in 15 minutes.', 'scorpion-core' ),
			esc_url( $link ),
			esc_html__( 'See my orders', 'scorpion-core' ),
			esc_html__( 'If you did not ask for this link, you can ignore this e-mail.', 'scorpion-core' ),
			esc_html__( 'If the button does not work, copy this address into your browser:', 'scorpion-core' ),
			esc_html( $link )
		);
		$mailer->send( $email, $subject, $mailer->wrap_message( $heading, $body ) );
		if ( $switched ) {
			restore_previous_locale();
		}
	}

	/* ---------------------------------------------------------------------
	 * Link → sessão
	 * ------------------------------------------------------------------ */

	public static function consume_token(): void {
		if ( ! self::is_page() || ! isset( $_GET['acesso'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- o token é a credencial.
			return;
		}
		$token = sanitize_text_field( wp_unslash( (string) $_GET['acesso'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$base  = self::url( array(), I18n::current() );
		$email = preg_match( '/^[a-f0-9]{64}$/', $token ) ? get_transient( self::token_key( $token ) ) : false;
		// delete_transient só devolve true para quem de fato apagou: duas aberturas
		// simultâneas do mesmo link não geram duas sessões.
		if ( is_string( $email ) && is_email( $email ) && delete_transient( self::token_key( $token ) ) ) {
			self::start_session( $email );
			wp_safe_redirect( $base, 303 );
			exit;
		}
		wp_safe_redirect( add_query_arg( 'erro', 'link', $base ), 303 );
		exit;
	}

	private static function sign( string $payload ): string {
		return hash_hmac( 'sha256', $payload, wp_salt( 'auth' ) );
	}

	private static function cookie_options( int $expires ): array {
		return array(
			'expires'  => $expires,
			'path'     => COOKIEPATH ? COOKIEPATH : '/',
			'domain'   => COOKIE_DOMAIN ? COOKIE_DOMAIN : '',
			'secure'   => is_ssl() || 'local' !== wp_get_environment_type(),
			'httponly' => true,
			'samesite' => 'Lax',
		);
	}

	private static function start_session( string $email ): void {
		$expires = time() + self::SESSION_TTL;
		$payload = rtrim( strtr( base64_encode( strtolower( $email ) ), '+/', '-_' ), '=' ) . '|' . $expires;
		$value   = $payload . '|' . self::sign( $payload );
		setcookie( self::COOKIE, $value, self::cookie_options( $expires ) );
		$_COOKIE[ self::COOKIE ] = $value;
	}

	/** E-mail da sessão válida, ou null. */
	public static function session_email(): ?string {
		$value = isset( $_COOKIE[ self::COOKIE ] ) ? (string) wp_unslash( $_COOKIE[ self::COOKIE ] ) : ''; // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- conferido por HMAC.
		$parts = explode( '|', $value );
		if ( 3 !== count( $parts ) || ! ctype_digit( $parts[1] ) || (int) $parts[1] < time() ) {
			return null;
		}
		if ( ! hash_equals( self::sign( $parts[0] . '|' . $parts[1] ), $parts[2] ) ) {
			return null;
		}
		$email = base64_decode( strtr( $parts[0], '-_', '+/' ), true );
		return is_string( $email ) && is_email( $email ) ? $email : null;
	}

	public static function handle_logout(): void {
		$data  = $_POST; // phpcs:ignore WordPress.Security.NonceVerification.Missing -- conferido abaixo.
		$nonce = isset( $data['_sc_nonce'] ) ? sanitize_text_field( wp_unslash( (string) $data['_sc_nonce'] ) ) : '';
		if ( wp_verify_nonce( $nonce, self::ACTION_LOGOUT ) ) {
			setcookie( self::COOKIE, '', self::cookie_options( time() - YEAR_IN_SECONDS ) );
		}
		wp_safe_redirect( self::url( array(), self::posted_language( $data ) ), 303 );
		exit;
	}

	public static function no_cache(): void {
		if ( ! self::is_page() ) {
			return;
		}
		nocache_headers();
		header( 'Cache-Control: no-store, no-cache, must-revalidate, max-age=0, private' );
		if ( ! defined( 'DONOTCACHEPAGE' ) ) {
			define( 'DONOTCACHEPAGE', true );
		}
	}

	/** @param array<string,bool|string> $robots */
	public static function robots( array $robots ): array {
		if ( self::is_page() ) {
			$robots['noindex']  = true;
			$robots['nofollow'] = true;
		}
		return $robots;
	}

	/** Ambiente local: todo e-mail vai para o Mailpit (SCORPION_SMTP_HOST=host:porta). */
	public static function local_smtp( $mailer ): void {
		$target = (string) getenv( 'SCORPION_SMTP_HOST' );
		if ( 'local' !== wp_get_environment_type() || ! preg_match( '/^([a-z0-9.-]+):(\d{1,5})$/i', $target, $match ) ) {
			return;
		}
		$mailer->isSMTP();
		$mailer->Host        = $match[1]; // phpcs:ignore WordPress.NamingConventions.ValidVariableName -- API do PHPMailer.
		$mailer->Port        = (int) $match[2]; // phpcs:ignore WordPress.NamingConventions.ValidVariableName
		$mailer->SMTPAuth    = false; // phpcs:ignore WordPress.NamingConventions.ValidVariableName
		$mailer->SMTPAutoTLS = false; // phpcs:ignore WordPress.NamingConventions.ValidVariableName
	}

	/* ---------------------------------------------------------------------
	 * Pedidos da sessão
	 * ------------------------------------------------------------------ */

	/** @return \WC_Order[] */
	public static function orders( string $email ): array {
		return wc_get_orders(
			array(
				'billing_email' => $email,
				'status'        => self::statuses(),
				'orderby'       => 'date',
				'order'         => 'DESC',
				'limit'         => 50,
			)
		);
	}

	/** Pedido da sessão, ou null se não existir ou for de outro e-mail. */
	public static function order_for( string $email, int $order_id ): ?\WC_Order {
		$order = $order_id ? wc_get_order( $order_id ) : false;
		if ( ! $order instanceof \WC_Order || 'checkout-draft' === $order->get_status() ) {
			return null;
		}
		return strtolower( $order->get_billing_email() ) === strtolower( $email ) ? $order : null;
	}

	/* ---------------------------------------------------------------------
	 * Shortcode: login, lista e detalhe (visual em assets/css/customer.css)
	 * ------------------------------------------------------------------ */

	public static function render(): string {
		$email = self::session_email();
		if ( ! $email ) {
			return self::render_login();
		}
		$id = isset( $_GET['pedido'] ) ? absint( $_GET['pedido'] ) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- leitura; o dono é conferido.
		if ( $id ) {
			$order = self::order_for( $email, $id );
			if ( $order ) {
				return self::render_detail( $email, $order );
			}
		}
		return self::render_list( $email );
	}

	/** O tema não imprime o título da página: a área tem o próprio. */
	public static function hide_theme_title( $show ) {
		return self::is_page() ? false : $show;
	}

	private static function date( ?\DateTimeInterface $date, string $format = 'j M Y' ): string {
		return $date ? wp_date( $format, $date->getTimestamp() ) : '';
	}

	private static function money( float $amount, string $currency ): string {
		return wp_kses_post( wc_price( $amount, array( 'currency' => $currency ) ) );
	}

	private static function step_name( array $view ): string {
		return $view['step'] ? Order_Tracking::step_label( $view['step'] ) : wc_get_order_status_name( $view['status'] );
	}

	private static function contact_link(): string {
		return sprintf(
			'<p class="sc-orders-help">%1$s <a href="%2$s">%3$s</a></p>',
			esc_html__( 'Questions about your order?', 'scorpion-core' ),
			esc_url( home_url( '/#contact' ) ),
			esc_html__( 'Talk to us', 'scorpion-core' )
		);
	}

	private static function render_login(): string {
		// phpcs:disable WordPress.Security.NonceVerification.Recommended -- só escolhe a mensagem.
		$sent  = isset( $_GET['enviado'] ) ? sanitize_key( wp_unslash( $_GET['enviado'] ) ) : '';
		$error = isset( $_GET['erro'] ) ? sanitize_key( wp_unslash( $_GET['erro'] ) ) : '';
		// phpcs:enable
		$is_sent = '1' === $sent;
		$notice  = '';
		if ( $is_sent ) {
			$notice = sprintf( '<p class="sc-orders-notice" role="status" data-sc-notice="sent">%s</p>', esc_html__( 'If there are orders with this e-mail, we have sent an access link. Check your inbox and spam folder.', 'scorpion-core' ) );
		} elseif ( 'limite' === $sent ) {
			$notice = sprintf( '<p class="sc-orders-notice sc-orders-notice--error" role="alert" data-sc-notice="limit">%s</p>', esc_html__( 'Too many attempts. Please try again in a few minutes.', 'scorpion-core' ) );
		} elseif ( 'link' === $error ) {
			$notice = sprintf( '<p class="sc-orders-notice sc-orders-notice--error" role="alert" data-sc-notice="link">%s</p>', esc_html__( 'This link has expired or has already been used. Ask for a new one below.', 'scorpion-core' ) );
		}
		$field_error = 'email' === $error
			? sprintf( '<p class="sc-orders-field-error" id="sc-orders-email-error" data-sc-notice="email">%s</p>', esc_html__( 'Enter a valid e-mail address.', 'scorpion-core' ) )
			: '';

		return sprintf(
			'<section class="sc-orders sc-orders--login" data-sc-orders="login"%1$s>
				<div class="sc-orders-panel">
					<p class="sc-orders-kicker sc-mono">%2$s</p>
					<h1 class="sc-orders-title">%3$s</h1>
					<p class="sc-orders-lead">%4$s</p>
					%5$s
					<form class="sc-orders-form" method="post" action="%6$s" novalidate data-sc-sending="%7$s">
						<input type="hidden" name="action" value="%8$s">
						<input type="hidden" name="lang" value="%9$s">
						%10$s
						<p class="sc-orders-trap" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></p>
						<label class="sc-orders-label sc-mono" for="sc-orders-email">%11$s</label>
						<input class="sc-orders-input" id="sc-orders-email" type="email" name="email" required autocomplete="email" inputmode="email" placeholder="%12$s"%13$s>
						%14$s
						<button class="sc-btn sc-btn--lime sc-orders-submit" type="submit"%15$s>%16$s</button>
					</form>
				</div>
			</section>',
			$is_sent ? ' data-sc-sent' : '',
			esc_html__( 'Customer area', 'scorpion-core' ),
			esc_html( $is_sent ? __( 'Check your e-mail', 'scorpion-core' ) : __( 'Track your order', 'scorpion-core' ) ),
			esc_html( $is_sent ? __( 'The link works once and expires in 15 minutes. Did not get it? You can ask again below.', 'scorpion-core' ) : __( 'Enter the e-mail used for the purchase. We will send you an access link, no password needed.', 'scorpion-core' ) ),
			$notice, // phpcs:ignore WordPress.Security.EscapeOutput -- montado com esc_* acima.
			esc_url( admin_url( 'admin-post.php' ) ),
			esc_attr__( 'Sending…', 'scorpion-core' ),
			esc_attr( self::ACTION_LINK ),
			esc_attr( self::language_field() ),
			wp_nonce_field( self::ACTION_LINK, '_sc_nonce', false, false ),
			esc_html__( 'E-mail', 'scorpion-core' ),
			esc_attr__( 'you@mail.com', 'scorpion-core' ),
			$field_error ? ' aria-invalid="true" aria-describedby="sc-orders-email-error" autofocus' : '',
			$field_error, // phpcs:ignore WordPress.Security.EscapeOutput -- montado com esc_* acima.
			$is_sent ? ' data-sc-resend="60"' : '',
			esc_html( $is_sent ? __( 'Send a new link', 'scorpion-core' ) : __( 'Send access link', 'scorpion-core' ) )
		);
	}

	private static function logout_form(): string {
		return sprintf(
			'<form class="sc-orders-logout" method="post" action="%1$s"><input type="hidden" name="action" value="%2$s"><input type="hidden" name="lang" value="%3$s">%4$s<button class="sc-btn sc-btn--ghost" type="submit">%5$s</button></form>',
			esc_url( admin_url( 'admin-post.php' ) ),
			esc_attr( self::ACTION_LOGOUT ),
			esc_attr( self::language_field() ),
			wp_nonce_field( self::ACTION_LOGOUT, '_sc_nonce', false, false ),
			esc_html__( 'Sign out', 'scorpion-core' )
		);
	}

	private static function head( string $kicker, string $title, string $extra = '' ): string {
		return sprintf(
			'<header class="sc-orders-head"><div class="sc-orders-head__text"><p class="sc-orders-kicker sc-mono">%1$s</p><h1 class="sc-orders-title">%2$s</h1>%3$s</div>%4$s</header>',
			esc_html( $kicker ),
			esc_html( $title ),
			$extra, // phpcs:ignore WordPress.Security.EscapeOutput -- montado com esc_* por quem chama.
			self::logout_form() // phpcs:ignore WordPress.Security.EscapeOutput
		);
	}

	/** Barra curta de 5 segmentos com a etapa atual (decorativa: o chip diz a etapa). */
	private static function mini_bar( array $view ): string {
		$out = '';
		foreach ( $view['steps'] as $step ) {
			$class = $step['done'] ? ' is-done' : ( $step['current'] ? ' is-current' : '' );
			$out  .= '<span class="sc-orders-mini__seg' . $class . '"></span>';
		}
		return '<span class="sc-orders-mini" aria-hidden="true">' . $out . '</span>';
	}

	private static function chip( array $view ): string {
		return sprintf(
			'<span class="sc-orders-chip sc-mono" data-step="%1$s">%2$s</span>',
			esc_attr( (string) ( $view['step'] ?? 'issue' ) ),
			esc_html( self::step_name( $view ) )
		);
	}

	private static function render_list( string $email ): string {
		$cards = array();
		foreach ( self::orders( $email ) as $order ) {
			$view   = Order_Tracking::view( $order );
			$pieces = (int) $view['progress']['total'];
			$meta   = array(
				self::date( $view['created'] ),
				/* translators: %d: number of pieces */
				sprintf( _n( '%d piece', '%d pieces', $pieces, 'scorpion-core' ), $pieces ),
				wp_strip_all_tags( wc_price( $view['totals']['total'], array( 'currency' => $view['totals']['currency'] ) ) ),
			);
			$eta    = '';
			if ( $view['eta']['date'] && ! $view['issue'] ) {
				$eta = sprintf(
					'<p class="sc-orders-card__eta sc-mono">%1$s <strong>%2$s</strong></p>',
					esc_html( 'delivered' === $view['eta']['source'] ? __( 'Delivered on', 'scorpion-core' ) : __( 'Estimated delivery:', 'scorpion-core' ) ),
					esc_html( self::date( $view['eta']['date'] ) )
				);
			}
			$cards[] = sprintf(
				'<li class="sc-orders-card" data-sc-order="%1$d"><div class="sc-orders-card__top"><a class="sc-orders-card__link" href="%2$s">%3$s</a>%4$s</div><p class="sc-orders-card__meta sc-mono">%5$s</p>%6$s%7$s</li>',
				(int) $view['id'],
				esc_url( add_query_arg( 'pedido', (int) $view['id'], self::url( array(), I18n::current() ) ) ),
				/* translators: %s: order number */
				esc_html( sprintf( __( 'Order #%s', 'scorpion-core' ), $view['number'] ) ),
				self::chip( $view ), // phpcs:ignore WordPress.Security.EscapeOutput
				esc_html( implode( ' · ', array_filter( $meta ) ) ),
				$view['issue'] ? '' : self::mini_bar( $view ), // phpcs:ignore WordPress.Security.EscapeOutput
				$eta // phpcs:ignore WordPress.Security.EscapeOutput
			);
		}
		$body = $cards
			? '<ul class="sc-orders-list">' . implode( '', $cards ) . '</ul>'
			: sprintf(
				'<div class="sc-orders-empty"><p>%1$s</p><a class="sc-btn sc-btn--lime" href="%2$s">%3$s</a></div>',
				esc_html__( 'No orders found for this e-mail.', 'scorpion-core' ),
				esc_url( wc_get_page_permalink( 'shop' ) ),
				esc_html__( 'Go to the shop', 'scorpion-core' )
			);
		return sprintf(
			'<section class="sc-orders sc-orders--list" data-sc-orders="list">%1$s%2$s%3$s</section>',
			self::head( __( 'Customer area', 'scorpion-core' ), __( 'Your orders', 'scorpion-core' ), sprintf( '<p class="sc-orders-email sc-mono" data-no-translation>%s</p>', esc_html( $email ) ) ), // phpcs:ignore WordPress.Security.EscapeOutput
			$body, // phpcs:ignore WordPress.Security.EscapeOutput
			self::contact_link() // phpcs:ignore WordPress.Security.EscapeOutput
		);
	}

	private static function render_steps( array $view ): string {
		if ( $view['issue'] ) {
			$text = array(
				'cancelled' => __( 'This order was cancelled.', 'scorpion-core' ),
				'refunded'  => __( 'This order was refunded.', 'scorpion-core' ),
				'failed'    => __( 'The payment for this order was not completed.', 'scorpion-core' ),
			)[ $view['issue'] ] ?? '';
			return sprintf(
				'<div class="sc-orders-issue" role="status" data-sc-issue="%1$s"><p class="sc-orders-issue__title">%2$s</p><p>%3$s <a href="%4$s">%5$s</a></p></div>',
				esc_attr( $view['issue'] ),
				esc_html( $text ),
				esc_html__( 'If you have any questions, we can help.', 'scorpion-core' ),
				esc_url( home_url( '/#contact' ) ),
				esc_html__( 'Talk to us', 'scorpion-core' )
			);
		}
		$items = '';
		foreach ( $view['steps'] as $step ) {
			$state  = $step['done'] ? 'is-done' : ( $step['current'] ? 'is-current' : 'is-next' );
			$hidden = $step['done'] ? __( 'completed', 'scorpion-core' ) : ( $step['current'] ? __( 'current step', 'scorpion-core' ) : __( 'next', 'scorpion-core' ) );
			$items .= sprintf(
				'<li class="sc-step %1$s" data-step="%2$s"%3$s><span class="sc-step__dot" aria-hidden="true"></span><span class="sc-step__label">%4$s<span class="screen-reader-text"> (%5$s)</span></span>%6$s</li>',
				esc_attr( $state ),
				esc_attr( $step['id'] ),
				$step['current'] ? ' aria-current="step"' : '',
				esc_html( $step['label'] ),
				esc_html( $hidden ),
				$step['at'] ? '<span class="sc-step__date sc-mono">' . esc_html( self::date( $step['at'] ) ) . '</span>' : ''
			);
		}
		return sprintf( '<ol class="sc-steps" aria-label="%1$s">%2$s</ol>', esc_attr__( 'Order progress', 'scorpion-core' ), $items );
	}

	private static function render_eta( array $view ): string {
		if ( $view['issue'] ) {
			return '';
		}
		$eta  = $view['eta'];
		$note = array(
			'auto'      => __( 'Estimate: production + shipping time.', 'scorpion-core' ),
			'manual'    => '',
			'delivered' => '',
			'pending'   => __( 'Set once the payment is confirmed.', 'scorpion-core' ),
		)[ $eta['source'] ] ?? '';
		return sprintf(
			'<section class="sc-orders-box sc-orders-eta" data-eta="%1$s"><p class="sc-orders-kicker sc-mono">%2$s</p><p class="sc-orders-eta__date">%3$s</p>%4$s</section>',
			esc_attr( $eta['source'] ),
			esc_html( 'delivered' === $eta['source'] ? __( 'Delivered on', 'scorpion-core' ) : __( 'Estimated delivery', 'scorpion-core' ) ),
			esc_html( $eta['date'] ? self::date( $eta['date'], 'j M Y' ) : __( 'To be defined', 'scorpion-core' ) ),
			$note ? '<p class="sc-orders-eta__note">' . esc_html( $note ) . '</p>' : ''
		);
	}

	private static function render_tracking( array $view ): string {
		if ( ! $view['tracking']['code'] ) {
			return '';
		}
		return sprintf(
			'<section class="sc-orders-box sc-orders-tracking"><p class="sc-orders-kicker sc-mono">%1$s</p><div class="sc-orders-tracking__row"><code class="sc-orders-tracking__code" data-no-translation>%2$s</code><button class="sc-btn sc-btn--ghost sc-orders-copy" type="button" data-sc-copy="%2$s" data-sc-copied="%3$s" hidden>%4$s</button></div><a class="sc-orders-tracking__link" href="%5$s" target="_blank" rel="noopener">%6$s ↗</a></section>',
			esc_html__( 'Tracking code', 'scorpion-core' ),
			esc_attr( $view['tracking']['code'] ),
			esc_attr__( 'Copied', 'scorpion-core' ),
			esc_html__( 'Copy', 'scorpion-core' ),
			esc_url( $view['tracking']['url'] ),
			esc_html__( 'Track shipment', 'scorpion-core' )
		);
	}

	private static function render_items( array $view ): string {
		// Selo e progresso só fazem sentido com o pedido pago e ainda não enviado.
		// Antes do pagamento ou fora do fluxo não há produção; depois do envio,
		// todas as peças estão prontas, marcadas ou não no admin.
		$step     = (string) $view['step'];
		$tracking = in_array( $step, array( 'paid', 'production' ), true );
		$all_done = in_array( $step, array( 'shipped', 'delivered' ), true );
		$rows     = '';
		foreach ( $view['items'] as $item ) {
			$item['ready'] = $all_done || $item['ready'];
			$image = $item['image_id'] ? wp_get_attachment_image( $item['image_id'], 'woocommerce_thumbnail', false, array( 'class' => 'sc-orders-item__img', 'alt' => '', 'loading' => 'lazy' ) ) : '';
			$meta  = array();
			foreach ( $item['meta'] as $key => $value ) {
				$meta[] = $key . ': ' . $value;
			}
			$frame = $item['product_id'] ? Merch_Frame::style_vars( (int) $item['product_id'] ) : '';
			$rows .= sprintf(
				'<li class="sc-orders-item%1$s" data-ready="%2$s"><span class="sc-orders-item__media"%3$s>%4$s</span><span class="sc-orders-item__text"><span class="sc-orders-item__name">%5$s</span>%6$s<span class="sc-orders-item__qty sc-mono">%7$s</span></span>%8$s</li>',
				$item['ready'] ? ' is-ready' : '',
				$item['ready'] ? 'yes' : 'no',
				$frame ? ' style="' . esc_attr( $frame ) . '"' : '',
				$image, // phpcs:ignore WordPress.Security.EscapeOutput -- wp_get_attachment_image.
				esc_html( $item['name'] ),
				$meta ? '<span class="sc-orders-item__meta">' . esc_html( implode( ' · ', $meta ) ) . '</span>' : '',
				/* translators: %d: quantity */
				esc_html( sprintf( __( 'Qty. %d', 'scorpion-core' ), $item['qty'] ) ),
				$tracking || $all_done ? '<span class="sc-orders-badge sc-mono">' . esc_html( $item['ready'] ? __( 'Ready', 'scorpion-core' ) : __( 'In production', 'scorpion-core' ) ) . '</span>' : ''
			);
		}
		$total    = (int) $view['progress']['total'];
		$ready    = $all_done ? $total : (int) $view['progress']['ready'];
		$progress = '';
		if ( $tracking || $all_done ) {
			$progress = sprintf(
				'<p class="sc-orders-items__count sc-mono" id="sc-orders-progress">%1$s</p></div><progress class="sc-orders-progress" max="%2$d" value="%3$d" aria-labelledby="sc-orders-progress"></progress>',
				/* translators: 1: pieces ready, 2: total pieces */
				esc_html( sprintf( _n( '%1$d of %2$d piece ready', '%1$d of %2$d pieces ready', $total, 'scorpion-core' ), $ready, $total ) ),
				max( 1, $total ),
				$ready
			);
		}
		return sprintf(
			'<section class="sc-orders-box sc-orders-items" data-sc-progress="%1$s"><div class="sc-orders-items__head"><h2 class="sc-orders-h2">%2$s</h2>%3$s<ul class="sc-orders-items__list">%4$s</ul></section>',
			$progress ? 'yes' : 'no',
			esc_html__( 'Pieces', 'scorpion-core' ),
			$progress ? $progress : '</div>', // phpcs:ignore WordPress.Security.EscapeOutput -- montado com esc_* acima.
			$rows // phpcs:ignore WordPress.Security.EscapeOutput
		);
	}

	private static function render_summary( array $view ): string {
		$totals = $view['totals'];
		$rows   = array(
			array( __( 'Subtotal', 'scorpion-core' ), self::money( $totals['subtotal'], $totals['currency'] ) ),
			array( __( 'Shipping', 'scorpion-core' ), self::money( $totals['shipping'], $totals['currency'] ) ),
			array( __( 'Total', 'scorpion-core' ), self::money( $totals['total'], $totals['currency'] ) ),
		);
		if ( '' !== (string) $totals['payment'] ) {
			$rows[] = array( __( 'Payment', 'scorpion-core' ), esc_html( $totals['payment'] ) );
		}
		$list = '';
		foreach ( $rows as [ $label, $value ] ) {
			$list .= '<div class="sc-orders-summary__row"><dt class="sc-mono">' . esc_html( $label ) . '</dt><dd>' . $value . '</dd></div>';
		}
		return sprintf(
			'<aside class="sc-orders-box sc-orders-summary"><h2 class="sc-orders-h2">%1$s</h2><dl>%2$s</dl>%3$s%4$s</aside>',
			esc_html__( 'Summary', 'scorpion-core' ),
			$list, // phpcs:ignore WordPress.Security.EscapeOutput -- valores escapados acima.
			$view['address'] ? '<h3 class="sc-orders-kicker sc-mono">' . esc_html__( 'Delivery address', 'scorpion-core' ) . '</h3><address class="sc-orders-address" data-no-translation>' . wp_kses( $view['address'], array( 'br' => array() ) ) . '</address>' : '',
			self::contact_link() // phpcs:ignore WordPress.Security.EscapeOutput
		);
	}

	private static function render_detail( string $email, \WC_Order $order ): string {
		$view = Order_Tracking::view( $order );
		return sprintf(
			'<section class="sc-orders sc-orders--detail" data-sc-orders="detail" data-sc-order="%1$d"><p class="sc-orders-back"><a href="%2$s">← %3$s</a></p>%4$s<div class="sc-orders-detail"><div class="sc-orders-main">%5$s%6$s%7$s%8$s</div>%9$s</div></section>',
			(int) $view['id'],
			esc_url( self::url( array(), I18n::current() ) ),
			esc_html__( 'Your orders', 'scorpion-core' ),
			self::head(
				/* translators: %s: order date */
				sprintf( __( 'Placed on %s', 'scorpion-core' ), self::date( $view['created'] ) ),
				/* translators: %s: order number */
				sprintf( __( 'Order #%s', 'scorpion-core' ), $view['number'] ),
				self::chip( $view ) . sprintf( '<p class="sc-orders-email sc-mono" data-no-translation>%s</p>', esc_html( $email ) )
			), // phpcs:ignore WordPress.Security.EscapeOutput
			self::render_steps( $view ), // phpcs:ignore WordPress.Security.EscapeOutput
			self::render_eta( $view ), // phpcs:ignore WordPress.Security.EscapeOutput
			self::render_tracking( $view ), // phpcs:ignore WordPress.Security.EscapeOutput
			self::render_items( $view ), // phpcs:ignore WordPress.Security.EscapeOutput
			self::render_summary( $view ) // phpcs:ignore WordPress.Security.EscapeOutput
		);
	}
}
