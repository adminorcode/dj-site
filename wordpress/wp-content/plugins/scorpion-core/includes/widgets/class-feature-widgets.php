<?php
namespace Scorpion\Core\Widgets;

use Elementor\Controls_Manager;
use Elementor\Repeater;
use Scorpion\Core\I18n;
use Scorpion\Core\Merch_Frame;
use Scorpion\Core\Subscribers;

defined( 'ABSPATH' ) || exit;

/**
 * Live sets: vídeo do YouTube em destaque sobre foto, com a lista dos outros
 * sets ao lado. O player só carrega no clique (fachada): até lá, nada do
 * YouTube é baixado além das miniaturas da lista.
 */
class Live_Sets extends Base {

	public function get_name(): string {
		return 'scorpion-live-sets';
	}

	public function get_title(): string {
		return 'Scorpion Live sets';
	}

	public function get_icon(): string {
		return 'eicon-youtube';
	}

	public function get_keywords(): array {
		return array( 'live', 'sets', 'youtube', 'vídeo', 'video', 'scorpion' );
	}

	public function get_script_depends(): array {
		return array( 'scorpion-site', 'scorpion-motion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Cabeçalho' ) );
		$this->notice( 'Use num contêiner largura total, sem respiro, com a classe <strong>sc-sec sc-flush</strong>. O primeiro vídeo da lista fica em destaque.' );
		$this->add_control( 'background', array( 'label' => 'Foto de fundo', 'type' => Controls_Manager::MEDIA ) );
		$this->text_control( 'eyebrow', 'Rótulo', '§02 · Live sets' );
		$this->textarea_control( 'title', 'Título', 'Live sets' );
		$this->text_control( 'highlight', 'Linha em destaque', 'Na íntegra.' );
		$this->text_control( 'meta', 'Informação à direita (prova social)', '8 mil inscritos · 28 vídeos' );
		$this->text_control( 'movement', 'Movimento na linha lateral', '' );
		$this->text_control( 'channel_label', 'Link do canal', 'Todos os sets no YouTube ↗', array( 'separator' => 'before' ) );
		$this->url_control( 'channel_link', 'Destino do link do canal', 'https://www.youtube.com/@scorpion_live', array( 'default' => array( 'url' => 'https://www.youtube.com/@scorpion_live', 'is_external' => 'on' ) ) );
		$this->text_control( 'play_label', 'Texto do botão de play', 'Ver set completo' );
		$this->end_controls_section();

		$this->start_controls_section( 'sets_section', array( 'label' => 'Vídeos' ) );
		$sets = new Repeater();
		$sets->add_control( 'video', array( 'label' => 'Link ou ID do YouTube', 'type' => Controls_Manager::TEXT, 'label_block' => true, 'placeholder' => 'https://www.youtube.com/watch?v=…' ) );
		$sets->add_control( 'title', array( 'label' => 'Título', 'type' => Controls_Manager::TEXT, 'label_block' => true ) );
		$sets->add_control( 'meta', array( 'label' => 'Evento · ano', 'type' => Controls_Manager::TEXT, 'label_block' => true ) );
		$sets->add_control( 'duration', array( 'label' => 'Duração', 'type' => Controls_Manager::TEXT ) );
		$sets->add_control( 'views', array( 'label' => 'Views (ex.: 33K)', 'type' => Controls_Manager::TEXT ) );
		$sets->add_control( 'cover', array( 'label' => 'Capa própria (opcional; sem ela, usa a miniatura do YouTube)', 'type' => Controls_Manager::MEDIA ) );
		$this->add_control(
			'sets',
			array(
				'label'       => 'Sets (o 1º fica em destaque)',
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $sets->get_controls(),
				'title_field' => '{{{ title }}}',
				'default'     => array(),
			)
		);
		$this->end_controls_section();
		$this->motion_control();
	}

	private static function thumb( string $id, string $size = 'hqdefault' ): string {
		return sprintf( 'https://i.ytimg.com/vi/%s/%s.jpg', rawurlencode( $id ), $size );
	}

	protected function render(): void {
		$s    = $this->get_settings_for_display();
		$sets = array();
		foreach ( (array) ( $s['sets'] ?? array() ) as $item ) {
			$id = self::youtube_id( (string) ( $item['video'] ?? '' ) );
			if ( '' !== $id ) {
				$sets[] = $item + array( 'id' => $id );
			}
		}

		echo '<div class="sc-live">';
		$bg = self::image_tag( $s['background'] ?? array(), 'full', '', array( 'aria-hidden' => 'true' ) );
		if ( $bg ) {
			echo '<div class="sc-live__bg">' . $bg . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '<span class="sc-rail" aria-hidden="true"></span><div class="sc-live__inner">';

		echo '<div class="sc-head"' . self::reveal() . '><span class="sc-mark" aria-hidden="true"></span>'; // phpcs:ignore WordPress.Security.EscapeOutput
		if ( '' !== self::str( $s, 'movement' ) ) {
			echo self::movement( self::str( $s, 'movement' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escapado em movement().
		}
		printf(
			'<div><p class="sc-eyebrow sc-mono">%s</p><h2 class="sc-disp sc-head__title">%s</h2></div>',
			esc_html( self::str( $s, 'eyebrow' ) ),
			self::title_html( self::str( $s, 'title' ), self::str( $s, 'highlight' ) ) // phpcs:ignore WordPress.Security.EscapeOutput
		);
		if ( '' !== self::str( $s, 'meta' ) ) {
			printf( '<p class="sc-head__meta sc-mono">%s</p>', esc_html( self::str( $s, 'meta' ) ) );
		}
		echo '</div>';

		if ( ! $sets ) {
			// Aviso só para quem edita; o público não vê a seção vazia.
			if ( \Elementor\Plugin::$instance->editor->is_edit_mode() ) {
				echo '<p class="sc-muted">Adicione vídeos do YouTube na aba Conteúdo.</p>';
			}
			echo '</div></div>';
			return;
		}

		$main  = $sets[0];
		$title = trim( (string) ( $main['title'] ?? '' ) );
		$cover = self::image_tag( $main['cover'] ?? array(), 'large', '' );
		// Capa em alta (maxresdefault); nem todo vídeo tem, então cai para hqdefault.
		$cover = $cover ? $cover : sprintf(
			'<img src="%1$s" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.onerror=null;this.src=\'%2$s\'">',
			esc_url( self::thumb( $main['id'], 'maxresdefault' ) ),
			esc_url( self::thumb( $main['id'] ) )
		);
		$badge = trim( implode( ' · ', array_filter( array( __( 'Full set', 'scorpion-core' ), trim( (string) ( $main['duration'] ?? '' ) ) ) ) ) );

		echo '<div class="sc-live__grid"><figure class="sc-live__featured"' . self::reveal() . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
		printf( '<div class="sc-yt" data-sc-yt="%s" data-sc-yt-title="%s">', esc_attr( $main['id'] ), esc_attr( $title ) );
		echo $cover; // phpcs:ignore WordPress.Security.EscapeOutput
		printf( '<span class="sc-yt__badge sc-mono" data-sc-yt-badge>%s</span>', esc_html( $badge ) );
		printf(
			'<a class="sc-yt__play" href="%s" data-sc-yt-play><span class="sc-yt__button"><span aria-hidden="true">▶</span> %s</span><span class="screen-reader-text">%s</span></a>',
			esc_url( 'https://www.youtube.com/watch?v=' . $main['id'] ),
			esc_html( self::str( $s, 'play_label' ) ),
			esc_html( $title )
		);
		echo '</div><figcaption class="sc-live__caption"><div>';
		printf( '<h3 class="sc-live__set-title" data-sc-yt-caption>%s</h3>', esc_html( $title ) );
		printf( '<p class="sc-live__meta sc-mono" data-sc-yt-meta>%s</p>', esc_html( (string) ( $main['meta'] ?? '' ) ) );
		echo '</div>';
		printf( '<p class="sc-live__views sc-mono" data-sc-yt-views%s><strong>%s</strong> %s</p>', '' === trim( (string) ( $main['views'] ?? '' ) ) ? ' hidden' : '', esc_html( (string) ( $main['views'] ?? '' ) ), esc_html__( 'views', 'scorpion-core' ) );
		echo '</figcaption></figure>';

		echo '<div class="sc-live__side"><ul class="sc-live__list">';
		foreach ( $sets as $index => $set ) {
			$set_title = trim( (string) ( $set['title'] ?? '' ) );
			$details   = implode( ' · ', array_filter( array( trim( (string) ( $set['duration'] ?? '' ) ), '' !== trim( (string) ( $set['views'] ?? '' ) ) ? sprintf( /* translators: %s: view count, e.g. 33K */ __( '%s views', 'scorpion-core' ), trim( (string) $set['views'] ) ) : '' ) ) );
			$thumb     = self::image_url( $set['cover'] ?? array(), 'medium' );
			printf(
				'<li%11$s><a class="sc-live__item" href="%1$s" data-sc-yt-switch="%2$s" data-title="%3$s" data-views="%5$s" data-duration="%6$s" aria-current="%7$s"><img src="%8$s" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"><span><b>%9$s</b><span class="sc-mono">%10$s</span></span><span hidden data-sc-meta>%4$s</span></a></li>',
				esc_url( 'https://www.youtube.com/watch?v=' . $set['id'] ),
				esc_attr( $set['id'] ),
				esc_attr( $set_title ),
				esc_html( (string) ( $set['meta'] ?? '' ) ),
				esc_attr( (string) ( $set['views'] ?? '' ) ),
				esc_attr( (string) ( $set['duration'] ?? '' ) ),
				0 === $index ? 'true' : 'false',
				esc_url( '' !== $thumb ? $thumb : self::thumb( $set['id'], 'mqdefault' ) ),
				esc_html( $set_title ),
				esc_html( $details ),
				self::reveal( (int) $index + 1 ) // phpcs:ignore WordPress.Security.EscapeOutput
			);
		}
		echo '</ul>';
		if ( '' !== self::str( $s, 'channel_label' ) ) {
			echo $this->anchor( 'channel', $s['channel_link'] ?? array(), esc_html( self::str( $s, 'channel_label' ) ), 'sc-live__channel sc-mono' ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</div></div></div></div>';
	}
}

/** Agenda: próxima data em destaque e as demais em tabela; datas passadas somem sozinhas. */
class Dates extends Base {

	public function get_name(): string {
		return 'scorpion-dates';
	}

	public function get_title(): string {
		return 'Scorpion Agenda';
	}

	public function get_icon(): string {
		return 'eicon-calendar';
	}

	public function get_keywords(): array {
		return array( 'agenda', 'datas', 'shows', 'tour', 'dates', 'scorpion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Cabeçalho' ) );
		$this->notice( 'Use num contêiner <strong>sc-sec sc-paper</strong>. Datas que já passaram deixam de aparecer; a mais próxima vira o cartão limão.' );
		$this->text_control( 'next_label', 'Rótulo do cartão', 'Próximo show' );
		$this->text_control( 'eyebrow', 'Rótulo', '§04 · Na linha' );
		$this->textarea_control( 'title', 'Título', 'Agenda' );
		$this->text_control( 'highlight', 'Linha em destaque' );
		$this->text_control( 'movement', 'Movimento na linha lateral', 'II · Ao vivo' );
		$this->textarea_control( 'empty_message', 'Mensagem sem datas', 'Nenhuma data pública agora. Booking aberto para a próxima temporada.', array( 'separator' => 'before' ) );
		$this->text_control( 'foot', 'Nota final', 'Horários locais · line-up sujeito a mudanças' );
		$this->text_control( 'cta_label', 'Botão final', 'Leve o Scorpion para sua cidade ↗' );
		$this->url_control( 'cta_link', 'Link do botão final', '#contact' );
		$this->end_controls_section();

		$this->start_controls_section( 'dates_section', array( 'label' => 'Datas' ) );
		$dates = new Repeater();
		$dates->add_control( 'date', array( 'label' => 'Data', 'type' => Controls_Manager::DATE_TIME, 'picker_options' => array( 'enableTime' => false, 'dateFormat' => 'Y-m-d' ) ) );
		$dates->add_control( 'event', array( 'label' => 'Evento', 'type' => Controls_Manager::TEXT, 'label_block' => true ) );
		$dates->add_control( 'city', array( 'label' => 'Cidade · local', 'type' => Controls_Manager::TEXT, 'label_block' => true ) );
		$dates->add_control( 'format', array( 'label' => 'Formato (DJ set, Live…)', 'type' => Controls_Manager::TEXT ) );
		$dates->add_control( 'link', array( 'label' => 'Ingressos', 'type' => Controls_Manager::URL, 'options' => array( 'url', 'is_external', 'nofollow' ) ) );
		$dates->add_control(
			'status',
			array(
				'label'   => 'Situação',
				'type'    => Controls_Manager::SELECT,
				'default' => 'tickets',
				'options' => array( 'tickets' => 'Ingressos', 'soldout' => 'Esgotado', 'free' => 'Entrada livre', 'soon' => 'Em breve' ),
			)
		);
		$this->add_control( 'dates', array( 'label' => 'Datas', 'type' => Controls_Manager::REPEATER, 'fields' => $dates->get_controls(), 'title_field' => '{{{ date }}} · {{{ event }}}', 'default' => array() ) );
		$this->end_controls_section();
		$this->motion_control();
	}

	/** @return array<int,array<string,mixed>> */
	private static function upcoming( array $items ): array {
		$today = new \DateTimeImmutable( 'today', wp_timezone() );
		$out   = array();
		foreach ( $items as $item ) {
			$raw = substr( trim( (string) ( $item['date'] ?? '' ) ), 0, 10 );
			$day = \DateTimeImmutable::createFromFormat( '!Y-m-d', $raw, wp_timezone() );
			if ( $day && $day >= $today && '' !== trim( (string) ( $item['event'] ?? '' ) ) ) {
				$out[] = $item + array( 'day' => $day );
			}
		}
		usort( $out, static fn( $a, $b ) => $a['day'] <=> $b['day'] );
		return $out;
	}

	private function action( string $key, array $item, string $class ): string {
		$labels = array(
			'tickets' => __( 'Tickets ↗', 'scorpion-core' ),
			'soldout' => __( 'Sold out', 'scorpion-core' ),
			'free'    => __( 'Free entry ↗', 'scorpion-core' ),
			'soon'    => __( 'Soon', 'scorpion-core' ),
		);
		$status = isset( $labels[ $item['status'] ?? '' ] ) ? $item['status'] : 'tickets';
		if ( in_array( $status, array( 'soldout', 'soon' ), true ) ) {
			return sprintf( '<span class="sc-tag sc-mono">%s</span>', esc_html( $labels[ $status ] ) );
		}
		$attrs = $this->link( $key, $item['link'] ?? array(), $class );
		return null === $attrs ? '' : sprintf( '<a %s>%s <span class="screen-reader-text">%s</span></a>', $attrs, esc_html( $labels[ $status ] ), esc_html( (string) ( $item['event'] ?? '' ) ) );
	}

	protected function render(): void {
		$s     = $this->get_settings_for_display();
		$dates = self::upcoming( (array) ( $s['dates'] ?? array() ) );
		echo '<div class="sc-dates-block">';

		if ( $dates ) {
			$next = $dates[0];
			echo '<article class="sc-next"' . self::reveal() . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
			printf( '<p class="sc-next__label sc-mono">%s</p>', esc_html( self::str( $s, 'next_label' ) ) );
			printf( '<p class="sc-disp sc-next__date"><time datetime="%s">%s</time></p>', esc_attr( $next['day']->format( 'Y-m-d' ) ), esc_html( $next['day']->format( 'd.m' ) ) );
			printf( '<p class="sc-next__event"><b>%s</b><span class="sc-mono">%s</span></p>', esc_html( (string) $next['event'] ), esc_html( trim( (string) ( $next['city'] ?? '' ) . ' · ' . $next['day']->format( 'Y' ), ' ·' ) ) );
			echo '<div class="sc-next__actions">' . $this->action( 'next-link', $next, 'sc-btn sc-btn--ink' ) . '</div>'; // phpcs:ignore WordPress.Security.EscapeOutput
			echo '</article>';
		}

		echo '<div class="sc-head"' . self::reveal() . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
		echo '<span class="sc-mark" aria-hidden="true"></span>';
		if ( '' !== self::str( $s, 'movement' ) ) {
			echo self::movement( self::str( $s, 'movement' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escapado em movement().
		}
		printf(
			'<div><p class="sc-eyebrow sc-mono">%s</p><h2 class="sc-disp sc-head__title">%s</h2></div>',
			esc_html( self::str( $s, 'eyebrow' ) ),
			self::title_html( self::str( $s, 'title' ), self::str( $s, 'highlight' ) ) // phpcs:ignore WordPress.Security.EscapeOutput
		);
		if ( $dates ) {
			printf( '<p class="sc-head__meta sc-mono">%s</p>', esc_html( sprintf( /* translators: %d: number of upcoming dates */ _n( '%d upcoming', '%d upcoming', count( $dates ), 'scorpion-core' ), count( $dates ) ) ) );
		}
		echo '</div>';

		if ( ! $dates ) {
			printf( '<p class="sc-dates__empty">%s</p>', self::lines( self::str( $s, 'empty_message' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput
		} else {
			printf(
				'<table class="sc-dates"><thead><tr><th scope="col">%s</th><th scope="col">%s</th><th scope="col">%s</th><th scope="col" class="sc-col-format">%s</th><th scope="col"><span class="screen-reader-text">%s</span></th></tr></thead><tbody>',
				esc_html__( 'Date', 'scorpion-core' ),
				esc_html__( 'Event', 'scorpion-core' ),
				esc_html__( 'City', 'scorpion-core' ),
				esc_html__( 'Format', 'scorpion-core' ),
				esc_html__( 'Tickets', 'scorpion-core' )
			);
			foreach ( $dates as $index => $item ) {
				printf(
					'<tr%s><td class="sc-disp sc-dates__date"><time datetime="%s">%s</time></td><td class="sc-dates__event">%s</td><td class="sc-mono">%s</td><td class="sc-mono sc-col-format">%s</td><td><div class="sc-dates__actions">%s</div></td></tr>',
					self::reveal( (int) $index + 1 ), // phpcs:ignore WordPress.Security.EscapeOutput
					esc_attr( $item['day']->format( 'Y-m-d' ) ),
					esc_html( $item['day']->format( 'd.m' ) ),
					esc_html( (string) $item['event'] ),
					esc_html( trim( (string) ( $item['city'] ?? '' ) ) ),
					esc_html( trim( (string) ( $item['format'] ?? '' ) ) ),
					$this->action( 'date-link-' . $index, $item, 'sc-btn sc-btn--line' ) // phpcs:ignore WordPress.Security.EscapeOutput
				);
			}
			echo '</tbody></table>';
		}

		echo '<div class="sc-dates__foot">';
		printf( '<p class="sc-mono sc-dim" style="margin:0">%s</p>', esc_html( self::str( $s, 'foot' ) ) );
		if ( '' !== self::str( $s, 'cta_label' ) ) {
			echo $this->anchor( 'cta', $s['cta_link'] ?? array(), esc_html( self::str( $s, 'cta_label' ) ), 'sc-btn sc-btn--ink' ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</div></div>';
	}
}

/** Merch: produtos publicados no WooCommerce, ou um aviso enquanto a loja não abre. */
class Merch extends Base {

	public function get_name(): string {
		return 'scorpion-merch';
	}

	public function get_title(): string {
		return 'Scorpion Merch';
	}

	public function get_icon(): string {
		return 'eicon-products';
	}

	public function get_keywords(): array {
		return array( 'merch', 'loja', 'camisetas', 'produtos', 'shop', 'scorpion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Merch' ) );
		$this->notice( 'Mostra os produtos publicados no WooCommerce (Produtos → Adicionar novo). Sem produtos, aparece o aviso abaixo.' );
		$this->add_control( 'limit', array( 'label' => 'Quantos produtos', 'type' => Controls_Manager::NUMBER, 'min' => 1, 'max' => 9, 'default' => 3 ) );
		$this->text_control( 'button_label', 'Botão do produto', 'Ver ↗' );
		$this->text_control( 'all_label', 'Link para a loja', 'Ver loja completa →', array( 'description' => 'Aparece abaixo dos produtos. Vazio esconde o link.' ) );
		$this->url_control( 'all_link', 'Endereço da loja', '/loja/' );
		$this->textarea_control( 'empty_message', 'Aviso sem produtos', 'O primeiro drop está a caminho. Entre na lista de sinal para saber antes.', array( 'separator' => 'before' ) );
		$this->text_control( 'empty_label', 'Botão do aviso', 'Entrar na lista ↓' );
		$this->url_control( 'empty_link', 'Link do botão do aviso', '#signal' );
		$this->end_controls_section();
		$this->motion_control();
	}

	/** @return array<int,\WC_Product> */
	private static function products( int $limit ): array {
		if ( ! function_exists( 'wc_get_products' ) ) {
			return array();
		}
		return (array) wc_get_products(
			array(
				'status'     => 'publish',
				'visibility' => 'catalog',
				'limit'      => $limit,
				'orderby'    => array( 'menu_order' => 'ASC', 'date' => 'DESC' ),
			)
		);
	}

	protected function render(): void {
		$s        = $this->get_settings_for_display();
		$products = self::products( max( 1, min( 9, (int) ( $s['limit'] ?? 3 ) ) ) );
		if ( ! $products ) {
			echo '<div class="sc-merch__empty">';
			printf( '<p>%s</p>', self::lines( self::str( $s, 'empty_message' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput
			if ( '' !== self::str( $s, 'empty_label' ) ) {
				echo $this->anchor( 'empty', $s['empty_link'] ?? array(), esc_html( self::str( $s, 'empty_label' ) ), 'sc-btn sc-btn--ink' ); // phpcs:ignore WordPress.Security.EscapeOutput
			}
			echo '</div>';
			return;
		}
		echo '<div class="sc-merch__grid">';
		foreach ( array_values( $products ) as $index => $product ) {
			$url   = get_permalink( $product->get_id() );
			$image = $product->get_image_id() ? wp_get_attachment_image( $product->get_image_id(), 'woocommerce_single', false, array( 'loading' => 'lazy', 'decoding' => 'async' ) ) : '';
			// A mesma foto, desfocada, preenche as sobras do quadro 4:5 (as fotos têm proporções diferentes);
			// posição e zoom vêm da caixa "Enquadramento na home" do editor do produto.
			$fill  = $product->get_image_id() ? (string) wp_get_attachment_image_url( $product->get_image_id(), 'woocommerce_single' ) : '';
			$style = array_filter( array( '' !== $fill ? sprintf( "--sc-merch-fill:url('%s')", esc_url( $fill ) ) : '', Merch_Frame::style_vars( $product->get_id() ) ) );
			$style = $style ? sprintf( ' style="%s"', esc_attr( implode( ';', $style ) ) ) : '';
			echo '<article class="sc-merch__card"' . self::reveal( $index ) . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
			printf( '<a class="sc-merch__media" href="%s" tabindex="-1" aria-hidden="true"%s>%s</a>', esc_url( $url ), $style, $image ); // phpcs:ignore WordPress.Security.EscapeOutput
			printf(
				'<div class="sc-merch__row"><a class="sc-merch__name" href="%s">%s</a><span class="sc-merch__price sc-mono">%s</span></div>',
				esc_url( $url ),
				esc_html( $product->get_name() ),
				wp_kses_post( $product->get_price_html() )
			);
			// Nome do produto como texto para leitor de tela (e não aria-label montado): cada parte é traduzida em /en/.
			printf( '<a class="sc-btn sc-btn--line" href="%s">%s <span class="screen-reader-text">%s</span></a>', esc_url( $url ), esc_html( self::str( $s, 'button_label' ) ), esc_html( $product->get_name() ) );
			echo '</article>';
		}
		echo '</div>';
		if ( '' !== self::str( $s, 'all_label' ) ) {
			printf( '<p class="sc-merch__all">%s</p>', $this->anchor( 'all', $s['all_link'] ?? array(), esc_html( self::str( $s, 'all_label' ) ), 'sc-btn sc-btn--ink' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- atributos escapados pelo Elementor.
		}
	}
}

/** Lista de inscrição: e-mail e WhatsApp opcional, guardados no WordPress com consentimento. */
class Signal_Form extends Base {

	public function get_name(): string {
		return 'scorpion-signal-form';
	}

	public function get_title(): string {
		return 'Scorpion Lista de inscrição';
	}

	public function get_icon(): string {
		return 'eicon-form-horizontal';
	}

	public function get_keywords(): array {
		return array( 'inscrição', 'newsletter', 'lista', 'email', 'whatsapp', 'signal', 'scorpion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Texto' ) );
		$this->notice( 'Inscrições ficam em <strong>Lista de sinal</strong>, no menu do painel, com data e consentimento, e podem ser exportadas em CSV.' );
		$this->text_control( 'eyebrow', 'Rótulo', '§06 · Lista de sinal' );
		$this->textarea_control( 'title', 'Título', 'Fique' );
		$this->text_control( 'highlight', 'Linha em destaque', 'por dentro.' );
		$this->textarea_control( 'text', 'Texto', 'Faixas novas, datas perto de você e o primeiro drop de merch. Poucos e-mails por ano, sem spam.' );
		$this->text_control( 'consent', 'Texto do consentimento', 'Aceito receber novidades do Scorpion por e-mail ou WhatsApp. Posso sair quando quiser.', array( 'separator' => 'before' ) );
		$this->text_control( 'button', 'Botão', 'Entrar na lista →' );
		$this->text_control( 'success', 'Mensagem de sucesso', 'Você está na lista. Nos vemos na pista.' );
		$this->end_controls_section();
	}

	protected function render(): void {
		$s      = $this->get_settings_for_display();
		$status = isset( $_GET['signal'] ) ? sanitize_key( wp_unslash( $_GET['signal'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended -- apenas exibe o resultado do envio.
		$uid    = 'sc-signal-' . $this->get_id();
		$errors = array(
			'invalid' => __( 'Check the e-mail address and the consent box, then try again.', 'scorpion-core' ),
			'limit'   => __( 'Too many attempts. Please try again in a few minutes.', 'scorpion-core' ),
			'error'   => __( 'Something went wrong. Please try again.', 'scorpion-core' ),
		);

		echo '<div class="sc-signal">';
		echo '<div class="sc-signal__copy"><span class="sc-mark" aria-hidden="true" style="top:4px"></span>';
		printf( '<p class="sc-eyebrow sc-mono">%s</p>', esc_html( self::str( $s, 'eyebrow' ) ) );
		printf( '<h2 class="sc-disp">%s</h2>', self::title_html( self::str( $s, 'title' ), self::str( $s, 'highlight' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput
		printf( '<p class="sc-muted">%s</p>', esc_html( self::str( $s, 'text' ) ) );
		echo '</div>';

		printf( '<form class="sc-signal__form" method="post" action="%s">', esc_url( admin_url( 'admin-post.php' ) ) );
		if ( 'ok' === $status ) {
			printf( '<p class="sc-signal__status sc-mono" role="status">%s</p>', esc_html( self::str( $s, 'success' ) ) );
		} elseif ( isset( $errors[ $status ] ) ) {
			printf( '<p class="sc-signal__status sc-signal__status--error sc-mono" role="alert">%s</p>', esc_html( $errors[ $status ] ) );
		}
		echo '<input type="hidden" name="action" value="' . esc_attr( Subscribers::ACTION ) . '">';
		wp_nonce_field( Subscribers::ACTION, '_sc_nonce' );
		printf( '<input type="hidden" name="consent_text" value="%s">', esc_attr( self::str( $s, 'consent' ) ) );
		printf( '<input type="hidden" name="consent_sig" value="%s">', esc_attr( Subscribers::sign( sanitize_text_field( substr( self::str( $s, 'consent' ), 0, 300 ) ) ) ) );
		printf( '<input type="hidden" name="return" value="%s">', esc_attr( I18n::current_url( (string) get_permalink() ) ) );
		printf( '<input type="hidden" name="lang" value="%s">', esc_attr( I18n::current() ) );
		printf( '<label class="sc-mono" for="%1$s-email">%2$s</label><input id="%1$s-email" type="email" name="email" required autocomplete="email" placeholder="%3$s" maxlength="190">', esc_attr( $uid ), esc_html__( 'E-mail', 'scorpion-core' ), esc_attr__( 'you@mail.com', 'scorpion-core' ) );
		printf( '<label class="sc-mono" for="%1$s-phone">%2$s</label><input id="%1$s-phone" type="tel" name="whatsapp" autocomplete="tel" placeholder="+55 11 90000-0000" maxlength="32" inputmode="tel">', esc_attr( $uid ), esc_html__( 'WhatsApp (optional)', 'scorpion-core' ) );
		printf( '<div class="sc-signal__trap" aria-hidden="true"><label>%s<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>', esc_html__( 'Leave empty', 'scorpion-core' ) );
		printf( '<label class="sc-signal__consent"><input type="checkbox" name="consent" value="1" required> <span>%s</span></label>', esc_html( self::str( $s, 'consent' ) ) );
		printf( '<button type="submit" class="sc-btn sc-btn--lime">%s</button>', esc_html( self::str( $s, 'button' ) ) );
		echo '</form></div>';
	}
}

/** Fechamento: foto com "Book Scorpion", contatos e caixa do press kit. */
class Booking extends Base {

	public function get_name(): string {
		return 'scorpion-booking';
	}

	public function get_title(): string {
		return 'Scorpion Booking';
	}

	public function get_icon(): string {
		return 'eicon-mail';
	}

	public function get_keywords(): array {
		return array( 'booking', 'contato', 'contratar', 'press kit', 'scorpion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Chamada' ) );
		$this->notice( 'Use num contêiner largura total, sem respiro (<strong>sc-sec sc-flush</strong>), com o ID <strong>contact</strong> para o menu do hero chegar aqui.' );
		$this->add_control( 'image', array( 'label' => 'Foto', 'type' => Controls_Manager::MEDIA ) );
		$this->text_control( 'eyebrow', 'Rótulo', 'III · Booking' );
		$this->textarea_control( 'title', 'Título', 'Leve o' );
		$this->text_control( 'highlight', 'Linha em destaque', 'Scorpion' );
		$this->end_controls_section();

		$this->start_controls_section( 'contacts_section', array( 'label' => 'Contatos' ) );
		$contacts = new Repeater();
		$contacts->add_control( 'for', array( 'label' => 'Para (ex.: Shows no Brasil)', 'type' => Controls_Manager::TEXT ) );
		$contacts->add_control( 'who', array( 'label' => 'Quem (agência, nome)', 'type' => Controls_Manager::TEXT ) );
		$contacts->add_control( 'label', array( 'label' => 'Contato exibido', 'type' => Controls_Manager::TEXT, 'label_block' => true ) );
		$contacts->add_control( 'link', array( 'label' => 'Link (mailto:, https://wa.me/…)', 'type' => Controls_Manager::URL, 'options' => array( 'url', 'is_external' ) ) );
		$this->add_control( 'contacts', array( 'label' => 'Contatos', 'type' => Controls_Manager::REPEATER, 'fields' => $contacts->get_controls(), 'title_field' => '{{{ for }}}', 'default' => array() ) );
		$this->textarea_control( 'note', 'Nota final', 'Resposta em até 48 h · rider técnico e hospitalidade sob consulta' );
		$this->end_controls_section();

		$this->start_controls_section( 'presskit_section', array( 'label' => 'Press kit' ) );
		$this->text_control( 'kit_label', 'Rótulo', 'Press kit · 2026' );
		$this->text_control( 'kit_title', 'Título', 'Tudo o que a produção pede' );
		$this->textarea_control( 'kit_items', 'Itens (um por linha)', "Fotos de divulgação em alta\nBiografia curta e longa\nRider técnico\nLogos" );
		$this->text_control( 'kit_button', 'Botão', 'Abrir press kit →' );
		$this->url_control( 'kit_link', 'Link', '/press-kit/' );
		$this->end_controls_section();
	}

	protected function render(): void {
		$s     = $this->get_settings_for_display();
		$image = self::image_tag( $s['image'] ?? array(), 'full', '', array( 'aria-hidden' => 'true' ) );
		printf( '<div class="sc-booking%s"><span class="sc-rail" aria-hidden="true"></span>', $image ? '' : ' sc-booking--plain' );
		echo $image ? '<div class="sc-booking__photo">' . $image : '<div>'; // phpcs:ignore WordPress.Security.EscapeOutput
		printf(
			'<div class="sc-booking__headline"><p class="sc-eyebrow sc-mono">%s</p><h2 class="sc-disp">%s</h2></div></div>',
			esc_html( self::str( $s, 'eyebrow' ) ),
			self::title_html( self::str( $s, 'title' ), self::str( $s, 'highlight' ) ) // phpcs:ignore WordPress.Security.EscapeOutput
		);

		echo '<div class="sc-booking__body"><span class="sc-mark" aria-hidden="true"></span>';
		$contacts = array_filter( (array) ( $s['contacts'] ?? array() ), static fn( $c ) => '' !== trim( (string) ( $c['label'] ?? '' ) ) );
		printf( '<table class="sc-contacts"><thead><tr><th scope="col">%s</th><th scope="col" class="sc-col-agent">%s</th><th scope="col">%s</th></tr></thead><tbody>', esc_html__( 'For', 'scorpion-core' ), esc_html__( 'Who', 'scorpion-core' ), esc_html__( 'Contact', 'scorpion-core' ) );
		foreach ( array_values( $contacts ) as $index => $contact ) {
			printf(
				'<tr><td class="sc-mono sc-muted">%s</td><td class="sc-col-agent">%s</td><td>%s</td></tr>',
				esc_html( (string) ( $contact['for'] ?? '' ) ),
				esc_html( (string) ( $contact['who'] ?? '' ) ),
				$this->anchor( 'contact-' . $index, $contact['link'] ?? array(), esc_html( (string) $contact['label'] ) ) // phpcs:ignore WordPress.Security.EscapeOutput
			);
		}
		echo '</tbody></table>';

		echo '<aside class="sc-presskit">';
		printf( '<p class="sc-mono" style="color:var(--sc-cyan)">%s</p>', esc_html( self::str( $s, 'kit_label' ) ) );
		printf( '<p class="sc-disp" style="font-size:28px;line-height:1">%s</p>', esc_html( self::str( $s, 'kit_title' ) ) );
		$items = array_filter( array_map( 'trim', explode( "\n", self::str( $s, 'kit_items' ) ) ) );
		if ( $items ) {
			echo '<ul class="sc-mono">';
			foreach ( $items as $item ) {
				printf( '<li>%s</li>', esc_html( $item ) );
			}
			echo '</ul>';
		}
		if ( '' !== self::str( $s, 'kit_button' ) ) {
			echo $this->anchor( 'kit', $s['kit_link'] ?? array(), esc_html( self::str( $s, 'kit_button' ) ), 'sc-btn sc-btn--lime' ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</aside>';
		if ( '' !== self::str( $s, 'note' ) ) {
			printf( '<p class="sc-booking__note sc-mono">%s</p>', esc_html( self::str( $s, 'note' ) ) );
		}
		echo '</div></div>';
	}
}
