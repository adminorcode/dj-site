<?php
namespace Scorpion\Core\Widgets;

use Elementor\Controls_Manager;
use Elementor\Repeater;
use Elementor\Widget_Base;
use Scorpion\Core\I18n;
use Scorpion\Core\Plugin;

defined( 'ABSPATH' ) || exit;

/**
 * Hero cósmico do Scorpion, portado de app/components/hero/CosmicHero.tsx
 * (plano 002). Texto, links e imagem são editáveis; nebulosa WebGL, estrelas
 * e animações ficam no código (src/cosmic-hero.js e src/modules/).
 */
class Cosmic_Hero extends Widget_Base {

	use Motion;

	public function get_name(): string {
		return 'scorpion-cosmic-hero';
	}

	public function get_title(): string {
		return 'Scorpion Cosmic Hero';
	}

	public function get_icon(): string {
		return 'eicon-star';
	}

	public function get_categories(): array {
		return array( Plugin::CATEGORY );
	}

	public function get_keywords(): array {
		return array( 'hero', 'scorpion', 'cosmic', 'banner', 'nebulosa' );
	}

	public function get_script_depends(): array {
		return array( 'scorpion-cosmic-hero', 'scorpion-motion' );
	}

	public function get_style_depends(): array {
		return array( 'scorpion-fonts', 'scorpion-cosmic-hero' );
	}

	protected function register_controls(): void {
		$this->register_content_controls();
		$this->register_video_controls();
		$this->register_navigation_controls();
		$this->motion_control();
		$this->register_style_controls();
	}

	private function register_content_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Conteúdo' ) );

		$this->add_control(
			'layout_notice',
			array(
				'type'            => Controls_Manager::RAW_HTML,
				'raw'             => 'Coloque o hero num contêiner com <strong>Largura do conteúdo: largura total</strong> e preenchimento 0, de preferência numa página com o modelo <strong>Elementor Tela</strong>.',
				'content_classes' => 'elementor-panel-alert elementor-panel-alert-info',
			)
		);
		$this->add_control(
			'artist_name',
			array(
				'label'       => 'Nome do artista (logo)',
				'type'        => Controls_Manager::TEXT,
				'default'     => 'Scorpion',
				'description' => 'Com "Scorpion", o logo usa o escorpião no lugar do primeiro O.',
			)
		);
		$this->add_control(
			'kicker',
			array(
				'label'   => 'Chamada acima do logo',
				'type'    => Controls_Manager::TEXT,
				'default' => '',
			)
		);
		$this->add_control(
			'title',
			array(
				'label'   => 'Título (h1)',
				'type'    => Controls_Manager::TEXT,
				'default' => 'Live',
			)
		);
		$this->add_control(
			'tagline',
			array(
				'label'   => 'Tagline',
				'type'    => Controls_Manager::TEXT,
				'default' => 'Progressive Trance Live Set',
			)
		);
		$this->add_control(
			'intro',
			array(
				'label'   => 'Texto',
				'type'    => Controls_Manager::TEXTAREA,
				'rows'    => 3,
				'default' => 'Música autoral, grooves envolventes e um bom motivo para ficar na pista.',
			)
		);
		$this->add_control(
			'cta_label',
			array(
				'label'     => 'Botão principal',
				'type'      => Controls_Manager::TEXT,
				'default'   => 'Pedir booking',
				'separator' => 'before',
			)
		);
		$this->add_control(
			'cta_link',
			array(
				'label'   => 'Link do botão principal',
				'type'    => Controls_Manager::URL,
				'default' => array( 'url' => '#contact' ),
			)
		);
		$this->add_control(
			'secondary_label',
			array(
				'label'   => 'Link secundário',
				'type'    => Controls_Manager::TEXT,
				'default' => 'Músicas ↓',
			)
		);
		$this->add_control(
			'secondary_link',
			array(
				'label'   => 'Destino do link secundário',
				'type'    => Controls_Manager::URL,
				'default' => array( 'url' => '#music' ),
			)
		);
		$this->add_control(
			'scroll_label',
			array(
				'label'   => 'Indicação de rolagem',
				'type'    => Controls_Manager::TEXT,
				'default' => 'Descer',
			)
		);
		$this->add_control(
			'scroll_link',
			array(
				'label'   => 'Destino da rolagem',
				'type'    => Controls_Manager::URL,
				'default' => array( 'url' => '#about' ),
			)
		);
		$this->add_control(
			'ticker',
			array(
				'label'     => 'Faixa rolante',
				'type'      => Controls_Manager::TEXT,
				'default'   => 'MÚSICA AUTORAL ✦ PROGRESSIVE TRANCE ✦ SCORPION NA LINHA ✦',
				'separator' => 'before',
			)
		);
		$this->add_control(
			'image',
			array(
				'label'       => 'Imagem de fundo (sutil)',
				'type'        => Controls_Manager::MEDIA,
				'description' => 'Aparece misturada à nebulosa. Opacidade na aba Estilo.',
			)
		);

		$this->end_controls_section();
	}

	/**
	 * Momentos ao vivo (branch HeroVid): a nebulosa alterna com trechos de um
	 * vídeo. O vídeo pausa durante a nebulosa e retoma de onde parou.
	 */
	private function register_video_controls(): void {
		$this->start_controls_section( 'video_section', array( 'label' => 'Vídeo (momentos ao vivo)' ) );

		$this->add_control(
			'video_enabled',
			array(
				'label'        => 'Alternar a nebulosa com vídeo',
				'type'         => Controls_Manager::SWITCHER,
				'default'      => 'yes',
				'return_value' => 'yes',
				'description'  => 'Desligado, o hero fica só com a nebulosa. O vídeo também não toca para quem pede menos movimento ou economia de dados.',
			)
		);
		$this->add_control(
			'video',
			array(
				'label'       => 'Vídeo',
				'type'        => Controls_Manager::MEDIA,
				'media_types' => array( 'video' ),
				'description' => 'MP4 (H.264), sem áudio, 1080p, de preferência até 15 MB. Toca em trechos, do começo ao fim, e recomeça.',
				'condition'   => array( 'video_enabled' => 'yes' ),
			)
		);
		$this->add_control(
			'video_mobile',
			array(
				'label'       => 'Vídeo para celular (opcional)',
				'type'        => Controls_Manager::MEDIA,
				'media_types' => array( 'video' ),
				'description' => 'Versão mais leve (720p) com o mesmo conteúdo. Sem ela, o celular usa o vídeo principal.',
				'condition'   => array( 'video_enabled' => 'yes' ),
			)
		);
		$this->add_control(
			'hero_seconds',
			array(
				'label'       => 'Tempo da nebulosa (segundos)',
				'type'        => Controls_Manager::NUMBER,
				'min'         => 1,
				'max'         => 60,
				'step'        => 0.5,
				'default'     => 6,
				'separator'   => 'before',
				'condition'   => array( 'video_enabled' => 'yes' ),
			)
		);
		$this->add_control(
			'video_seconds',
			array(
				'label'     => 'Tempo de cada trecho do vídeo (segundos)',
				'type'      => Controls_Manager::NUMBER,
				'min'       => 1,
				'max'       => 60,
				'step'      => 0.5,
				'default'   => 6,
				'condition' => array( 'video_enabled' => 'yes' ),
			)
		);
		$this->add_control(
			'video_label',
			array(
				'label'       => 'Selo durante o vídeo',
				'type'        => Controls_Manager::TEXT,
				'default'     => 'Live moments',
				'description' => 'Aparece no canto durante o vídeo. Deixe em branco para não mostrar.',
				'condition'   => array( 'video_enabled' => 'yes' ),
			)
		);

		$this->end_controls_section();
	}

	private function register_navigation_controls(): void {
		$this->start_controls_section( 'navigation', array( 'label' => 'Navegação' ) );

		$this->add_control(
			'show_nav',
			array(
				'label'        => 'Mostrar menu sobre o hero',
				'type'         => Controls_Manager::SWITCHER,
				'default'      => 'yes',
				'return_value' => 'yes',
			)
		);

		$links = new Repeater();
		$links->add_control(
			'label',
			array(
				'label'   => 'Texto',
				'type'    => Controls_Manager::TEXT,
				'default' => 'Link',
			)
		);
		$links->add_control(
			'link',
			array(
				'label'   => 'Destino',
				'type'    => Controls_Manager::URL,
				'default' => array( 'url' => '#' ),
			)
		);
		$this->add_control(
			'nav_links',
			array(
				'label'       => 'Links do menu',
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $links->get_controls(),
				'title_field' => '{{{ label }}}',
				'condition'   => array( 'show_nav' => 'yes' ),
				'default'     => array(
					array( 'label' => 'Música', 'link' => array( 'url' => '#music' ) ),
					array( 'label' => 'Sobre', 'link' => array( 'url' => '#about' ) ),
					array( 'label' => 'Galeria', 'link' => array( 'url' => '#gallery' ) ),
					array( 'label' => 'Contato', 'link' => array( 'url' => '#contact' ) ),
					array( 'label' => 'Meus pedidos', 'link' => array( 'url' => '/meus-pedidos/' ) ),
					array( 'label' => 'Press kit ↗', 'link' => array( 'url' => '/press-kit/' ) ),
				),
			)
		);

		$this->end_controls_section();
	}

	private function register_style_controls(): void {
		$this->start_controls_section(
			'style',
			array(
				'label' => 'Ajustes',
				'tab'   => Controls_Manager::TAB_STYLE,
			)
		);

		$this->add_responsive_control(
			'min_height',
			array(
				'label'      => 'Altura mínima',
				'type'       => Controls_Manager::SLIDER,
				'size_units' => array( 'vh', 'px' ),
				'range'      => array(
					'vh' => array( 'min' => 60, 'max' => 100 ),
					'px' => array( 'min' => 480, 'max' => 1200 ),
				),
				'default'    => array( 'unit' => 'vh', 'size' => 100 ),
				'selectors'  => array( '{{WRAPPER}} .cosmicHero' => 'min-height: {{SIZE}}{{UNIT}};' ),
			)
		);
		$this->add_control(
			'image_opacity',
			array(
				'label'     => 'Opacidade da imagem de fundo',
				'type'      => Controls_Manager::SLIDER,
				'range'     => array( 'px' => array( 'min' => 0, 'max' => 0.4, 'step' => 0.01 ) ),
				'default'   => array( 'size' => 0.06 ),
				'selectors' => array( '{{WRAPPER}} .cosmicMedia' => 'opacity: {{SIZE}};' ),
			)
		);
		$this->add_control(
			'stars_opacity',
			array(
				'label'     => 'Intensidade das estrelas',
				'type'      => Controls_Manager::SLIDER,
				'range'     => array( 'px' => array( 'min' => 0, 'max' => 1, 'step' => 0.05 ) ),
				'default'   => array( 'size' => 0.65 ),
				'selectors' => array( '{{WRAPPER}} .cosmicStars, {{WRAPPER}} .starCanvas' => 'opacity: {{SIZE}};' ),
			)
		);
		$this->add_control(
			'ticker_color',
			array(
				'label'     => 'Cor da faixa rolante',
				'type'      => Controls_Manager::COLOR,
				'default'   => '#aaff00',
				'selectors' => array( '{{WRAPPER}} .cosmicTicker' => 'background-color: {{VALUE}};' ),
			)
		);

		$this->end_controls_section();
	}

	protected function render(): void {
		$s      = $this->get_settings_for_display();
		$id     = $this->get_id();
		$artist = trim( (string) ( $s['artist_name'] ?? '' ) );
		$image  = $s['image']['url'] ?? '';
		$ticker = (string) ( $s['ticker'] ?? '' );

		$this->add_render_attribute(
			'hero',
			array(
				'class'           => 'cosmicHero',
				'id'              => 'top',
				'data-webgl-src'  => Plugin::asset_url( 'build/cosmic-webgl.js' ) . '?ver=' . Plugin::asset_version( 'build/cosmic-webgl.js' ),
			)
		);
		$this->link_attributes( 'cta', $s['cta_link'] ?? array(), 'cosmicButton' );
		$this->link_attributes( 'secondary', $s['secondary_link'] ?? array(), 'cosmicSecondary' );
		$this->link_attributes( 'scroll', $s['scroll_link'] ?? array(), 'cosmicScroll' );
		?>
		<header <?php $this->print_render_attribute_string( 'hero' ); ?>>
			<div class="cosmicFallback" aria-hidden="true"></div>
			<div class="cosmicEffects" aria-hidden="true"></div>
			<div class="cosmicStars" aria-hidden="true"></div>
			<canvas class="starCanvas" aria-hidden="true"></canvas>
			<?php if ( $image ) : ?>
				<div class="cosmicMedia" aria-hidden="true" style="background-image:url('<?php echo esc_url( $image ); ?>')"></div>
			<?php endif; ?>
			<?php $this->render_scenes( $s ); ?>
			<?php $this->render_navigation( $s, $id, $artist ); ?>
			<div class="cosmicContent cosmicWrap">
				<?php if ( ! empty( $s['kicker'] ) ) : ?>
					<p class="cosmicKicker"><?php echo esc_html( $s['kicker'] ); ?></p>
				<?php endif; ?>
				<div class="cosmicMark" aria-hidden="true">
					<span class="shockwave"></span>
					<?php $this->render_wordmark( $artist ); ?>
				</div>
				<h1><?php echo esc_html( $s['title'] ?? '' ); ?></h1>
				<?php if ( ! empty( $s['tagline'] ) ) : ?>
					<p class="cosmicTagline"><?php echo esc_html( $s['tagline'] ); ?></p>
				<?php endif; ?>
				<?php if ( ! empty( $s['intro'] ) ) : ?>
					<p class="cosmicIntro"><?php echo nl2br( esc_html( $s['intro'] ) ); ?></p>
				<?php endif; ?>
				<div class="cosmicActions">
					<?php if ( ! empty( $s['cta_label'] ) ) : ?>
						<a <?php $this->print_render_attribute_string( 'cta' ); ?>><?php $this->render_icon(); ?><?php echo esc_html( $s['cta_label'] ); ?><span aria-hidden="true">→</span></a>
					<?php endif; ?>
					<?php if ( ! empty( $s['secondary_label'] ) ) : ?>
						<a <?php $this->print_render_attribute_string( 'secondary' ); ?>><?php echo esc_html( $s['secondary_label'] ); ?></a>
					<?php endif; ?>
				</div>
			</div>
			<?php if ( ! empty( $s['scroll_label'] ) ) : ?>
				<a <?php $this->print_render_attribute_string( 'scroll' ); ?>><?php echo esc_html( $s['scroll_label'] ); ?> <span aria-hidden="true">↓</span></a>
			<?php endif; ?>
			<?php if ( '' !== $ticker ) : ?>
				<div class="cosmicTicker">
					<div class="tickerTrack"><span><?php echo esc_html( $ticker ); ?> · </span><span aria-hidden="true"><?php echo esc_html( $ticker ); ?> · </span></div>
				</div>
			<?php endif; ?>
		</header>
		<?php
	}

	/** @param array<string,mixed> $link Valor de um controle URL. */
	private function link_attributes( string $key, array $link, string $class ): void {
		$this->add_render_attribute( $key, 'class', $class );
		if ( ! empty( $link['url'] ) ) {
			$this->add_link_attributes( $key, $link );
		}
	}

	/**
	 * Camada do vídeo. O src fica em data-*: o script só o carrega depois da
	 * página pronta e quando o movimento é permitido.
	 *
	 * @param array<string,mixed> $s
	 */
	private function render_scenes( array $s ): void {
		// Sem vídeo escolhido, o controle de mídia guarda a imagem placeholder do Elementor.
		$video = empty( $s['video']['id'] ) ? '' : (string) ( $s['video']['url'] ?? '' );
		if ( 'yes' !== ( $s['video_enabled'] ?? '' ) || '' === $video ) {
			return;
		}
		$mobile  = empty( $s['video_mobile']['id'] ) ? '' : (string) ( $s['video_mobile']['url'] ?? '' );
		$seconds = static fn( $value ): int => (int) round( 1000 * min( 60, max( 1, (float) ( $value ?: 6 ) ) ) );
		$label   = (string) ( $s['video_label'] ?? '' );
		?>
		<div class="heroScenes" data-src="<?php echo esc_url( $video ); ?>" data-src-mobile="<?php echo esc_url( $mobile ?: $video ); ?>" data-hero-ms="<?php echo esc_attr( (string) $seconds( $s['hero_seconds'] ?? 6 ) ); ?>" data-scene-ms="<?php echo esc_attr( (string) $seconds( $s['video_seconds'] ?? 6 ) ); ?>">
			<div class="heroScenesFrame" aria-hidden="true">
				<video class="heroScenesVideo" muted playsinline loop preload="none" disablepictureinpicture tabindex="-1"></video>
			</div>
			<?php if ( '' !== $label ) : ?>
				<p class="heroScenesTag" aria-hidden="true"><i></i><?php echo esc_html( $label ); ?></p>
			<?php endif; ?>
		</div>
		<?php
	}

	/** @param array<string,mixed> $s */
	private function render_navigation( array $s, string $id, string $artist ): void {
		if ( 'yes' !== ( $s['show_nav'] ?? '' ) ) {
			return;
		}
		$menu = 'cosmic-menu-' . $id;
		?>
		<nav class="cosmicNav cosmicWrap" aria-label="<?php esc_attr_e( 'Main navigation', 'scorpion-core' ); ?>">
			<a class="cosmicNavLogo" href="#top"><?php echo esc_html( $artist ); ?></a>
			<button class="navToggle" type="button" aria-expanded="false" aria-controls="<?php echo esc_attr( $menu ); ?>" data-label-open="<?php esc_attr_e( 'Menu', 'scorpion-core' ); ?>" data-label-close="<?php esc_attr_e( 'Close', 'scorpion-core' ); ?>" hidden><?php esc_html_e( 'Menu', 'scorpion-core' ); ?></button>
			<div id="<?php echo esc_attr( $menu ); ?>" class="cosmicNavLinks">
				<?php
				foreach ( (array) ( $s['nav_links'] ?? array() ) as $index => $item ) {
					$key = 'nav_link_' . $index;
					if ( ! empty( $item['link']['url'] ) ) {
						$this->add_link_attributes( $key, $item['link'] );
					}
					printf( '<a %s>%s</a>', $this->get_render_attribute_string( $key ), esc_html( $item['label'] ?? '' ) );
				}
				echo I18n::switcher( 'cosmicLang' ); // phpcs:ignore WordPress.Security.EscapeOutput -- montado com esc_* em I18n::switcher().
				?>
			</div>
		</nav>
		<?php
	}

	private function render_wordmark( string $artist ): void {
		if ( 'scorpion' !== strtolower( $artist ) ) {
			printf( '<span class="alternateMark" data-no-translation>%s</span>', esc_html( $artist ) );
			return;
		}
		// Letras soltas não passam pelo TranslatePress (um "P" viraria "S", tamanho da loja).
		echo '<span class="markLetters" data-no-translation>';
		foreach ( array( 'S', 'C', 'icon', 'R', 'P', 'I', 'O', 'N' ) as $index => $part ) {
			printf( '<span class="markLetter" style="--i:%d">', (int) $index );
			if ( 'icon' === $part ) {
				$this->render_icon( 'markIcon' );
			} else {
				echo esc_html( $part );
			}
			echo '</span>';
		}
		echo '</span>';
	}

	/** SVG do escorpião (app/components/brand/ScorpionIcon.tsx). */
	private function render_icon( string $class = '' ): void {
		?>
		<svg viewBox="0 0 120 120" class="<?php echo esc_attr( $class ); ?>" fill="currentColor" aria-hidden="true" focusable="false"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.92"><path d="M45 51 L36 36"/><path d="M51 49 L47 33"/><path d="M57 51 L57 36"/><path d="M63 55 L66 42"/><path d="M45 73 L36 88"/><path d="M51 75 L47 91"/><path d="M57 73 L57 88"/><path d="M63 71 L66 84"/></g><path d="M47 49 L30 40 L36 43 L41 47 L37 51 L32 50 L47 55 Z"/><path d="M47 75 L30 84 L36 81 L41 77 L37 73 L32 74 L47 69 Z"/><path d="M58 52 L47 48 L39 56 L39 68 L47 76 L58 72 Z"/><ellipse cx="66" cy="62" rx="13" ry="10.5"/><circle cx="78" cy="62" r="6.6"/><circle cx="87" cy="59" r="5.8"/><circle cx="94" cy="51" r="5.1"/><circle cx="98" cy="41" r="4.4"/><circle cx="97" cy="31" r="3.8"/><circle cx="91" cy="24" r="3.3"/><circle cx="84" cy="18" r="3.6"/><path d="M82 16 C76 16 70 20 69.5 27 L73.5 28.5 C75 24 78 21 82 20 Z"/><g stroke="#050a0e" stroke-width="1" fill="none" opacity="0.55"><path d="M60 56 Q66 53 72 56"/><path d="M61 66 Q66 69 72 66"/></g></svg>
		<?php
	}
}
