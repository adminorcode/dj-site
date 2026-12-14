<?php
namespace Scorpion\Core;

defined( 'ABSPATH' ) || exit;

/**
 * Acompanhamento dos pedidos da loja (plano 005, etapa 1).
 *
 * As peças são feitas sob encomenda, então o pedido passa por cinco etapas:
 * recebido → pagamento confirmado → em produção → enviado → entregue. Esta
 * classe registra os status "Em produção" e "Enviado", grava a data de cada
 * etapa, marca as peças prontas, guarda rastreio e previsão manual e monta,
 * em view(), tudo o que a área do cliente mostra.
 */
final class Order_Tracking {

	public const STATUS_PRODUCTION = 'sc-production';
	public const STATUS_SHIPPED    = 'sc-shipped';

	public const META_TRACKING_CODE = '_sc_tracking_code';
	public const META_TRACKING_URL  = '_sc_tracking_url';
	public const META_ETA           = '_sc_eta';
	public const ITEM_READY         = '_sc_ready';
	public const ITEM_READY_AT      = '_sc_ready_at';

	public const OPTION_PRODUCTION_DAYS = 'scorpion_production_days';
	public const OPTION_SHIPPING_DAYS   = 'scorpion_shipping_days';

	/** Valores provisórios até a decisão D-05 do plano 005. */
	public const DEFAULT_PRODUCTION_DAYS = 15;
	public const DEFAULT_SHIPPING_DAYS   = 7;

	/** Página de rastreio dos Correios, usada quando o pedido não tem URL própria. */
	public const DEFAULT_TRACKING_URL = 'https://rastreamento.correios.com.br/app/index.php';

	/** Etapas, na ordem em que o cliente as vê. */
	public const STEPS = array( 'received', 'paid', 'production', 'shipped', 'delivered' );

	/** Status do WooCommerce (sem o prefixo wc-) → etapa. */
	private const STATUS_STEP = array(
		'pending'                => 'received',
		'on-hold'                => 'received',
		'processing'             => 'paid',
		self::STATUS_PRODUCTION  => 'production',
		self::STATUS_SHIPPED     => 'shipped',
		'completed'              => 'delivered',
	);

	/** Status fora do fluxo: o cliente vê um aviso no lugar das etapas. */
	public const ISSUES = array( 'cancelled', 'refunded', 'failed' );

	private const NONCE = 'scorpion_order_tracking';

	private const SECTION = 'scorpion_customer';

	public static function boot(): void {
		add_action( 'init', array( self::class, 'register_statuses' ) );
		add_filter( 'wc_order_statuses', array( self::class, 'order_statuses' ) );
		add_filter( 'woocommerce_order_is_paid_statuses', array( self::class, 'paid_statuses' ) );
		add_filter( 'woocommerce_reports_order_statuses', array( self::class, 'paid_statuses' ) );
		add_action( 'woocommerce_order_status_changed', array( self::class, 'record_step' ), 10, 4 );
		add_action( 'woocommerce_after_order_itemmeta', array( self::class, 'item_ready_field' ), 10, 2 );
		add_action( 'woocommerce_saved_order_items', array( self::class, 'save_items_ajax' ), 10, 2 );
		add_action( 'add_meta_boxes', array( self::class, 'add_box' ) );
		add_action( 'woocommerce_process_shop_order_meta', array( self::class, 'save_box' ), 50 );
		add_filter( 'woocommerce_get_sections_products', array( self::class, 'settings_section' ) );
		add_filter( 'woocommerce_get_settings_products', array( self::class, 'settings' ), 10, 2 );
	}

	/* ---------------------------------------------------------------------
	 * Status e etapas
	 * ------------------------------------------------------------------ */

	public static function register_statuses(): void {
		register_post_status(
			'wc-' . self::STATUS_PRODUCTION,
			array(
				'label'                     => __( 'In production', 'scorpion-core' ),
				'public'                    => false,
				'exclude_from_search'       => false,
				'show_in_admin_all_list'    => true,
				'show_in_admin_status_list' => true,
				/* translators: %s: number of orders */
				'label_count'               => _n_noop( 'In production <span class="count">(%s)</span>', 'In production <span class="count">(%s)</span>', 'scorpion-core' ),
			)
		);
		register_post_status(
			'wc-' . self::STATUS_SHIPPED,
			array(
				'label'                     => __( 'Shipped', 'scorpion-core' ),
				'public'                    => false,
				'exclude_from_search'       => false,
				'show_in_admin_all_list'    => true,
				'show_in_admin_status_list' => true,
				/* translators: %s: number of orders */
				'label_count'               => _n_noop( 'Shipped <span class="count">(%s)</span>', 'Shipped <span class="count">(%s)</span>', 'scorpion-core' ),
			)
		);
	}

	/**
	 * Os status novos entram logo depois de "Processando".
	 *
	 * @param array<string,string> $statuses
	 * @return array<string,string>
	 */
	public static function order_statuses( array $statuses ): array {
		$out = array();
		foreach ( $statuses as $key => $label ) {
			$out[ $key ] = $label;
			if ( 'wc-processing' === $key ) {
				$out[ 'wc-' . self::STATUS_PRODUCTION ] = __( 'In production', 'scorpion-core' );
				$out[ 'wc-' . self::STATUS_SHIPPED ]    = __( 'Shipped', 'scorpion-core' );
			}
		}
		$out[ 'wc-' . self::STATUS_PRODUCTION ] ??= __( 'In production', 'scorpion-core' );
		$out[ 'wc-' . self::STATUS_SHIPPED ]    ??= __( 'Shipped', 'scorpion-core' );
		return $out;
	}

	/**
	 * Em produção e enviado já foram pagos.
	 *
	 * @param string[] $statuses
	 * @return string[]
	 */
	public static function paid_statuses( array $statuses ): array {
		return array_values( array_unique( array_merge( $statuses, array( self::STATUS_PRODUCTION, self::STATUS_SHIPPED ) ) ) );
	}

	/** Etapa do status (sem o prefixo wc-), ou null quando está fora do fluxo. */
	public static function step_for_status( string $status ): ?string {
		return self::STATUS_STEP[ str_replace( 'wc-', '', $status ) ] ?? null;
	}

	private static function step_meta( string $step ): string {
		return '_sc_step_' . $step . '_at';
	}

	/**
	 * Grava a data em que o pedido entrou na etapa, só da primeira vez.
	 *
	 * @param mixed $order
	 */
	public static function record_step( int $order_id, string $from, string $to, $order = null ): void {
		$step = self::step_for_status( $to );
		if ( ! $step ) {
			return;
		}
		$order = $order instanceof \WC_Order ? $order : wc_get_order( $order_id );
		if ( ! $order || $order->get_meta( self::step_meta( $step ) ) ) {
			return;
		}
		$order->update_meta_data( self::step_meta( $step ), time() );
		$order->save_meta_data();
	}

	/* ---------------------------------------------------------------------
	 * Peça pronta (itens do pedido no admin)
	 * ------------------------------------------------------------------ */

	/**
	 * Caixa "Peça pronta" abaixo dos dados de cada produto do pedido.
	 *
	 * @param int   $item_id
	 * @param mixed $item
	 */
	public static function item_ready_field( $item_id, $item ): void {
		if ( ! is_admin() || ! $item instanceof \WC_Order_Item_Product ) {
			return;
		}
		$ready = 'yes' === $item->get_meta( self::ITEM_READY );
		printf(
			'<div class="sc-item-ready" style="margin-top:6px"><input type="hidden" name="sc_ready_present[]" value="%1$d"><label><input type="checkbox" name="sc_ready[%1$d]" value="yes"%2$s> %3$s</label></div>',
			(int) $item_id,
			checked( $ready, true, false ),
			esc_html( 'Peça pronta' )
		);
	}

	/**
	 * Salvamento pelo botão "Salvar" dos itens (AJAX do WooCommerce), que já
	 * conferiu nonce e permissão antes de chamar o gancho.
	 *
	 * @param int|string $order_id
	 * @param mixed      $items Dados do formulário de itens.
	 */
	public static function save_items_ajax( $order_id, $items ): void {
		if ( is_array( $items ) && isset( $items['sc_ready_present'] ) ) {
			self::save_ready( (int) $order_id, $items );
		}
	}

	/**
	 * Aplica as caixas marcadas. Só itens listados em sc_ready_present e que
	 * pertencem ao pedido são alterados.
	 *
	 * @param array<string,mixed> $data
	 */
	public static function save_ready( int $order_id, array $data ): void {
		$order = wc_get_order( $order_id );
		if ( ! $order ) {
			return;
		}
		$present = array_map( 'absint', (array) ( $data['sc_ready_present'] ?? array() ) );
		$checked = (array) ( $data['sc_ready'] ?? array() );
		foreach ( $order->get_items() as $item_id => $item ) {
			if ( ! in_array( (int) $item_id, $present, true ) ) {
				continue;
			}
			$want = 'yes' === ( $checked[ $item_id ] ?? '' );
			$was  = 'yes' === $item->get_meta( self::ITEM_READY );
			if ( $want === $was ) {
				continue;
			}
			if ( $want ) {
				$item->update_meta_data( self::ITEM_READY, 'yes' );
				$item->update_meta_data( self::ITEM_READY_AT, time() );
			} else {
				$item->delete_meta_data( self::ITEM_READY );
				$item->delete_meta_data( self::ITEM_READY_AT );
			}
			$item->save();
		}
	}

	/* ---------------------------------------------------------------------
	 * Metabox "Acompanhamento"
	 * ------------------------------------------------------------------ */

	public static function add_box(): void {
		$screen = function_exists( 'wc_get_page_screen_id' ) ? wc_get_page_screen_id( 'shop-order' ) : 'shop_order';
		add_meta_box( 'scorpion-order-tracking', 'Acompanhamento do cliente', array( self::class, 'render_box' ), $screen, 'side', 'high' );
	}

	/** @param mixed $object WP_Post (tabela legada) ou WC_Order (HPOS). */
	public static function render_box( $object ): void {
		$order = $object instanceof \WC_Order ? $object : wc_get_order( $object->ID ?? 0 );
		if ( ! $order ) {
			return;
		}
		$view = self::view( $order );
		wp_nonce_field( self::NONCE, self::NONCE . '_nonce' );
		$field = static function ( string $name, string $label, string $value, string $type = 'text', string $help = '' ): void {
			printf(
				'<p><label for="%1$s"><strong>%2$s</strong></label><br><input type="%3$s" id="%1$s" name="%1$s" value="%4$s" class="widefat">%5$s</p>',
				esc_attr( $name ),
				esc_html( $label ),
				esc_attr( $type ),
				esc_attr( $value ),
				$help ? '<span class="description">' . esc_html( $help ) . '</span>' : ''
			);
		};
		$field( 'sc_tracking_code', 'Código de rastreio', (string) $order->get_meta( self::META_TRACKING_CODE ) );
		$field( 'sc_tracking_url', 'Link de rastreio', (string) $order->get_meta( self::META_TRACKING_URL ), 'url', 'Vazio: página de rastreio dos Correios.' );
		$field( 'sc_eta', 'Previsão de entrega (manual)', (string) $order->get_meta( self::META_ETA ), 'date', 'Vazio: pagamento + dias de produção e envio.' );

		$eta = $view['eta'];
		if ( 'manual' !== $eta['source'] ) {
			$text = $eta['date'] ? 'Previsão calculada: ' . wp_date( get_option( 'date_format' ), $eta['date']->getTimestamp() ) : 'Previsão calculada após a confirmação do pagamento.';
			echo '<p class="description">' . esc_html( $text ) . '</p>';
		}
		printf(
			'<p class="description">%s</p>',
			esc_html( sprintf( 'Peças prontas: %d de %d. Marque cada peça na lista de itens.', $view['progress']['ready'], $view['progress']['total'] ) )
		);
	}

	/** @param int|string $order_id */
	public static function save_box( $order_id ): void {
		$nonce = isset( $_POST[ self::NONCE . '_nonce' ] ) ? sanitize_text_field( wp_unslash( $_POST[ self::NONCE . '_nonce' ] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, self::NONCE ) || ! current_user_can( 'edit_shop_orders' ) ) {
			return;
		}
		$order = wc_get_order( (int) $order_id );
		if ( ! $order ) {
			return;
		}
		// phpcs:disable WordPress.Security.NonceVerification.Missing -- conferido acima.
		$code = isset( $_POST['sc_tracking_code'] ) ? strtoupper( sanitize_text_field( wp_unslash( $_POST['sc_tracking_code'] ) ) ) : '';
		$url  = isset( $_POST['sc_tracking_url'] ) ? esc_url_raw( wp_unslash( $_POST['sc_tracking_url'] ), array( 'http', 'https' ) ) : '';
		$eta  = isset( $_POST['sc_eta'] ) ? sanitize_text_field( wp_unslash( $_POST['sc_eta'] ) ) : '';
		$data = array(
			'sc_ready_present' => isset( $_POST['sc_ready_present'] ) ? (array) wp_unslash( $_POST['sc_ready_present'] ) : array(), // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- absint em save_ready().
			'sc_ready'         => isset( $_POST['sc_ready'] ) ? array_map( 'sanitize_text_field', (array) wp_unslash( $_POST['sc_ready'] ) ) : array(),
		);
		// phpcs:enable

		$set = static function ( string $key, string $value ) use ( $order ): void {
			'' === $value ? $order->delete_meta_data( $key ) : $order->update_meta_data( $key, $value );
		};
		$set( self::META_TRACKING_CODE, $code );
		$set( self::META_TRACKING_URL, $url );
		$set( self::META_ETA, self::valid_date( $eta ) ? $eta : '' );
		$order->save_meta_data();

		self::save_ready( (int) $order_id, $data );
	}

	private static function valid_date( string $value ): bool {
		$date = \DateTimeImmutable::createFromFormat( '!Y-m-d', $value );
		return $date && $date->format( 'Y-m-d' ) === $value;
	}

	/* ---------------------------------------------------------------------
	 * Configuração: WooCommerce › Configurações › Produtos › Área do cliente
	 * ------------------------------------------------------------------ */

	/**
	 * @param array<string,string> $sections
	 * @return array<string,string>
	 */
	public static function settings_section( array $sections ): array {
		$sections[ self::SECTION ] = 'Área do cliente';
		return $sections;
	}

	/**
	 * @param array<int,array<string,mixed>> $settings
	 * @return array<int,array<string,mixed>>
	 */
	public static function settings( array $settings, string $section = '' ): array {
		if ( self::SECTION !== $section ) {
			return $settings;
		}
		return array(
			array(
				'type' => 'title',
				'id'   => 'scorpion_customer_options',
				'name' => 'Área do cliente',
				'desc' => 'Prazos usados na previsão de entrega que o cliente vê em Meus pedidos: data do pagamento + produção + envio, em dias corridos. Uma data manual no pedido tem prioridade.',
			),
			array(
				'type'              => 'number',
				'id'                => self::OPTION_PRODUCTION_DAYS,
				'name'              => 'Dias de produção',
				'default'           => (string) self::DEFAULT_PRODUCTION_DAYS,
				'custom_attributes' => array( 'min' => '0', 'step' => '1' ),
			),
			array(
				'type'              => 'number',
				'id'                => self::OPTION_SHIPPING_DAYS,
				'name'              => 'Dias de envio',
				'default'           => (string) self::DEFAULT_SHIPPING_DAYS,
				'custom_attributes' => array( 'min' => '0', 'step' => '1' ),
			),
			array(
				'type' => 'sectionend',
				'id'   => 'scorpion_customer_options',
			),
		);
	}

	private static function days( string $option, int $default ): int {
		$value = get_option( $option, $default );
		return is_numeric( $value ) ? max( 0, (int) $value ) : $default;
	}

	/* ---------------------------------------------------------------------
	 * Visão do pedido para a área do cliente
	 * ------------------------------------------------------------------ */

	/** Rótulo da etapa no idioma da página. */
	public static function step_label( string $step ): string {
		$labels = array(
			'received'   => __( 'Order received', 'scorpion-core' ),
			'paid'       => __( 'Payment confirmed', 'scorpion-core' ),
			'production' => __( 'In production', 'scorpion-core' ),
			'shipped'    => __( 'Shipped', 'scorpion-core' ),
			'delivered'  => __( 'Delivered', 'scorpion-core' ),
		);
		return $labels[ $step ] ?? $step;
	}

	private static function at( ?int $timestamp ): ?\DateTimeImmutable {
		return $timestamp ? ( new \DateTimeImmutable( '@' . $timestamp ) )->setTimezone( wp_timezone() ) : null;
	}

	private static function step_date( \WC_Order $order, string $step ): ?\DateTimeImmutable {
		$saved = (int) $order->get_meta( self::step_meta( $step ) );
		if ( $saved ) {
			return self::at( $saved );
		}
		$fallback = array(
			'received'  => $order->get_date_created(),
			'paid'      => $order->get_date_paid(),
			'delivered' => $order->get_date_completed(),
		)[ $step ] ?? null;
		return $fallback ? self::at( $fallback->getTimestamp() ) : null;
	}

	/**
	 * Tudo o que a área do cliente mostra de um pedido. Sem efeitos colaterais.
	 *
	 * @return array<string,mixed>
	 */
	public static function view( \WC_Order $order ): array {
		$status  = $order->get_status();
		$step    = self::step_for_status( $status );
		$issue   = in_array( $status, self::ISSUES, true ) ? $status : null;
		$current = $step ? array_search( $step, self::STEPS, true ) : -1;

		$steps = array();
		foreach ( self::STEPS as $index => $id ) {
			$reached = $index <= $current;
			$steps[] = array(
				'id'      => $id,
				'label'   => self::step_label( $id ),
				'done'    => $index < $current || ( $reached && 'delivered' === $id ),
				'current' => $index === $current,
				'at'      => $reached ? self::step_date( $order, $id ) : null,
			);
		}

		$tracking = array( 'code' => null, 'url' => null );
		$code     = (string) $order->get_meta( self::META_TRACKING_CODE );
		if ( '' !== $code && $current >= array_search( 'shipped', self::STEPS, true ) ) {
			$url      = (string) $order->get_meta( self::META_TRACKING_URL );
			$tracking = array(
				'code' => $code,
				'url'  => '' !== $url ? $url : self::DEFAULT_TRACKING_URL,
			);
		}

		$items = array();
		$ready = 0;
		$total = 0;
		foreach ( $order->get_items() as $item ) {
			if ( ! $item instanceof \WC_Order_Item_Product ) {
				continue;
			}
			$meta = array();
			foreach ( $item->get_all_formatted_meta_data( '_' ) as $entry ) {
				$meta[ wp_strip_all_tags( (string) $entry->display_key ) ] = trim( wp_strip_all_tags( (string) $entry->display_value ) );
			}
			$product   = $item->get_product();
			$is_ready  = 'yes' === $item->get_meta( self::ITEM_READY );
			$qty       = max( 0, (int) $item->get_quantity() );
			$total    += $qty;
			$ready    += $is_ready ? $qty : 0;
			$image_id  = $product ? (int) $product->get_image_id() : 0;
			if ( ! $image_id && $product && $product->get_parent_id() ) {
				$parent   = wc_get_product( $product->get_parent_id() );
				$image_id = $parent ? (int) $parent->get_image_id() : 0;
			}
			// Variação: nome do produto (o tamanho e a estampa já vêm em meta). O nome
			// gravado no item traz o sufixo da variação, às vezes com HTML.
			$name   = wp_strip_all_tags( $item->get_name() );
			$parent = $item->get_variation_id() ? wc_get_product( $item->get_product_id() ) : null;
			if ( $parent ) {
				$name = $parent->get_name();
			}
			$items[] = array(
				'name'       => $name,
				'meta'       => $meta,
				'qty'        => $qty,
				'image_id'   => $image_id,
				'product_id' => $item->get_product_id(),
				'ready'      => $is_ready,
			);
		}

		return array(
			'id'       => $order->get_id(),
			'number'   => (string) $order->get_order_number(),
			'created'  => self::at( $order->get_date_created() ? $order->get_date_created()->getTimestamp() : null ),
			'status'   => $status,
			'step'     => $step,
			'issue'    => $issue,
			'steps'    => $steps,
			'eta'      => self::eta( $order, $step, $steps ),
			'tracking' => $tracking,
			'items'    => $items,
			'progress' => array(
				'ready' => $ready,
				'total' => $total,
			),
			'totals'   => array(
				'subtotal' => (float) $order->get_subtotal(),
				'shipping' => (float) $order->get_shipping_total(),
				'total'    => (float) $order->get_total(),
				'currency' => $order->get_currency(),
				'payment'  => $order->get_payment_method_title(),
			),
			'address'  => $order->get_formatted_shipping_address() ? $order->get_formatted_shipping_address() : $order->get_formatted_billing_address(),
		);
	}

	/**
	 * Previsão de entrega: manual > entregue > pagamento + prazos > pendente.
	 *
	 * @param array<int,array<string,mixed>> $steps
	 * @return array{date: ?\DateTimeImmutable, source: string}
	 */
	private static function eta( \WC_Order $order, ?string $step, array $steps ): array {
		if ( 'delivered' === $step ) {
			return array(
				'date'   => $steps[4]['at'],
				'source' => 'delivered',
			);
		}
		$manual = (string) $order->get_meta( self::META_ETA );
		if ( self::valid_date( $manual ) ) {
			return array(
				'date'   => new \DateTimeImmutable( $manual, wp_timezone() ),
				'source' => 'manual',
			);
		}
		$paid = $order->get_date_paid();
		if ( $paid && $step && 'received' !== $step ) {
			$days = self::days( self::OPTION_PRODUCTION_DAYS, self::DEFAULT_PRODUCTION_DAYS ) + self::days( self::OPTION_SHIPPING_DAYS, self::DEFAULT_SHIPPING_DAYS );
			return array(
				'date'   => self::at( $paid->getTimestamp() )->modify( '+' . $days . ' days' )->setTime( 0, 0 ),
				'source' => 'auto',
			);
		}
		return array(
			'date'   => null,
			'source' => 'pending',
		);
	}
}
