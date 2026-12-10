<?php
namespace Scorpion\Core\Widgets;

use Elementor\Controls_Manager;
use Elementor\Repeater;
use Scorpion\Core\I18n;

defined( 'ABSPATH' ) || exit;

/** Abertura de seção: § e número, rótulo, título em três tamanhos e informação à direita. */
class Section_Header extends Base {

	public function get_name(): string {
		return 'scorpion-section-header';
	}

	public function get_title(): string {
		return 'Scorpion Título de seção';
	}

	public function get_icon(): string {
		return 'eicon-heading';
	}

	public function get_keywords(): array {
		return array( 'título', 'seção', 'heading', 'scorpion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Título' ) );
		$this->notice( 'Use no topo de um contêiner com as classes <strong>sc-sec</strong> e <strong>sc-black</strong> ou <strong>sc-paper</strong> (aba Avançado). O quadrado fica sobre a linha lateral.' );
		$this->text_control( 'eyebrow', 'Rótulo (ex.: §01 · Ouça)', '§01 · Seção' );
		$this->textarea_control( 'title', 'Título (Enter quebra a linha)', "Título\nda seção" );
		$this->text_control( 'highlight', 'Linha em destaque (opcional)' );
		$this->add_control(
			'size',
			array(
				'label'   => 'Tamanho',
				'type'    => Controls_Manager::SELECT,
				'default' => 'l',
				'options' => array(
					'l'       => 'Seção',
					'xl'      => 'Final (grande)',
					'compact' => 'Só o rótulo',
				),
			)
		);
		$this->add_control(
			'tag',
			array(
				'label'   => 'Nível',
				'type'    => Controls_Manager::SELECT,
				'default' => 'h2',
				'options' => array( 'h1' => 'H1 (um por página)', 'h2' => 'H2', 'h3' => 'H3' ),
			)
		);
		$this->text_control( 'meta', 'Informação à direita', '', array( 'separator' => 'before' ) );
		$this->url_control( 'meta_link', 'Link da informação' );
		$this->text_control( 'movement', 'Movimento na linha lateral (ex.: I · Ouça)', '', array( 'separator' => 'before' ) );
		$this->add_control(
			'mark',
			array(
				'label'   => 'Marcador na linha',
				'type'    => Controls_Manager::SELECT,
				'default' => 'solid',
				'options' => array( 'solid' => 'Cheio (início de movimento)', 'outline' => 'Vazado', 'none' => 'Nenhum' ),
			)
		);
		$this->end_controls_section();
		$this->motion_control();
	}

	protected function render(): void {
		$s     = $this->get_settings_for_display();
		$size  = in_array( $s['size'] ?? 'l', array( 'l', 'xl', 'compact' ), true ) ? $s['size'] : 'l';
		$tag   = in_array( $s['tag'] ?? 'h2', array( 'h1', 'h2', 'h3' ), true ) ? $s['tag'] : 'h2';
		$mark  = (string) ( $s['mark'] ?? 'solid' );
		$meta  = self::str( $s, 'meta' );
		$title = self::str( $s, 'title' );
		printf( '<div class="sc-head sc-head--%s"%s>', esc_attr( $size ), self::reveal() ); // phpcs:ignore WordPress.Security.EscapeOutput -- atributos fixos.
		if ( 'none' !== $mark ) {
			printf( '<span class="sc-mark%s" aria-hidden="true"></span>', 'outline' === $mark ? ' sc-mark--outline' : '' );
		}
		if ( '' !== self::str( $s, 'movement' ) ) {
			echo self::movement( self::str( $s, 'movement' ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escapado em movement().
		}
		echo '<div class="sc-head__main">';
		if ( 'compact' === $size ) {
			printf( '<%1$s class="sc-eyebrow sc-mono" style="margin:0">%2$s</%1$s>', esc_attr( $tag ), esc_html( self::str( $s, 'eyebrow' ) ) );
		} else {
			if ( '' !== self::str( $s, 'eyebrow' ) ) {
				printf( '<p class="sc-eyebrow sc-mono">%s</p>', esc_html( self::str( $s, 'eyebrow' ) ) );
			}
			printf( '<%1$s class="sc-disp sc-head__title">%2$s</%1$s>', esc_attr( $tag ), self::title_html( $title, self::str( $s, 'highlight' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- escapado em title_html().
		}
		echo '</div>';
		if ( '' !== $meta ) {
			printf( '<p class="sc-head__meta sc-mono">%s</p>', $this->anchor( 'meta', $s['meta_link'] ?? array(), esc_html( $meta ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- atributos escapados pelo Elementor.
		}
		echo '</div>';
	}
}

/** Último lançamento e lista de faixas (links externos; sem player próprio). */
class Music extends Base {

	public function get_name(): string {
		return 'scorpion-music';
	}

	public function get_title(): string {
		return 'Scorpion Música';
	}

	public function get_icon(): string {
		return 'eicon-play';
	}

	public function get_keywords(): array {
		return array( 'música', 'faixas', 'lançamento', 'tracks', 'scorpion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'release', array( 'label' => 'Último lançamento' ) );
		$this->add_control( 'show_release', array( 'label' => 'Mostrar', 'type' => Controls_Manager::SWITCHER, 'default' => 'yes', 'return_value' => 'yes' ) );
		$this->add_control( 'cover', array( 'label' => 'Capa', 'type' => Controls_Manager::MEDIA ) );
		$this->text_control( 'release_kicker', 'Rótulo', 'Último lançamento' );
		$this->text_control( 'release_title', 'Título', 'Novo single' );
		$links = new Repeater();
		$links->add_control( 'label', array( 'label' => 'Plataforma', 'type' => Controls_Manager::TEXT, 'default' => 'Spotify' ) );
		$links->add_control( 'link', array( 'label' => 'Link', 'type' => Controls_Manager::URL, 'options' => array( 'url', 'is_external', 'nofollow' ) ) );
		$this->add_control(
			'release_links',
			array(
				'label'       => 'Onde ouvir',
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $links->get_controls(),
				'title_field' => '{{{ label }}}',
				'default'     => array( array( 'label' => 'YouTube' ) ),
			)
		);
		$this->end_controls_section();

		$this->start_controls_section( 'tracks_section', array( 'label' => 'Faixas' ) );
		$tracks = new Repeater();
		$tracks->add_control( 'title', array( 'label' => 'Título', 'type' => Controls_Manager::TEXT, 'label_block' => true ) );
		$tracks->add_control( 'version', array( 'label' => 'Versão (Original mix, Remix…)', 'type' => Controls_Manager::TEXT ) );
		$tracks->add_control( 'bpm', array( 'label' => 'BPM (opcional)', 'type' => Controls_Manager::TEXT ) );
		$tracks->add_control( 'key', array( 'label' => 'Tom (opcional)', 'type' => Controls_Manager::TEXT ) );
		$tracks->add_control( 'plays', array( 'label' => 'Plays ou views (opcional)', 'type' => Controls_Manager::TEXT ) );
		$tracks->add_control( 'duration', array( 'label' => 'Duração (mm:ss)', 'type' => Controls_Manager::TEXT ) );
		$tracks->add_control( 'link', array( 'label' => 'Link para ouvir', 'type' => Controls_Manager::URL, 'options' => array( 'url', 'is_external', 'nofollow' ) ) );
		$this->add_control(
			'tracks',
			array(
				'label'       => 'Faixas',
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $tracks->get_controls(),
				'title_field' => '{{{ title }}}',
				'default'     => array( array( 'title' => 'Track one', 'version' => 'Original mix', 'duration' => '06:00' ) ),
			)
		);
		$this->text_control( 'more_label', 'Link final', 'Todas as músicas no YouTube ↗', array( 'separator' => 'before' ) );
		$this->url_control( 'more_link', 'Destino do link final' );
		$this->end_controls_section();
		$this->motion_control();
	}

	protected function render(): void {
		$s = $this->get_settings_for_display();
		echo '<div class="sc-music">';
		if ( 'yes' === ( $s['show_release'] ?? '' ) ) {
			$this->render_release( $s );
		}
		$this->render_tracks( $s );
		echo '</div>';
	}

	private function render_release( array $s ): void {
		$title = self::str( $s, 'release_title' );
		echo '<article class="sc-release"' . self::reveal() . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
		$cover = self::image_tag( $s['cover'] ?? array(), 'medium_large', sprintf( /* translators: %s: release title */ __( 'Cover: %s', 'scorpion-core' ), $title ), array( 'class' => 'sc-release__cover' ) );
		echo $cover ? $cover : '<div class="sc-release__cover" aria-hidden="true"></div>'; // phpcs:ignore WordPress.Security.EscapeOutput -- gerado por wp_get_attachment_image/image_tag.
		echo '<div>';
		printf( '<p class="sc-release__kicker sc-mono">%s</p>', esc_html( self::str( $s, 'release_kicker' ) ) );
		printf( '<h3 class="sc-disp sc-release__title">%s</h3>', esc_html( $title ) );
		echo '<div class="sc-release__links">';
		foreach ( (array) ( $s['release_links'] ?? array() ) as $index => $item ) {
			$label = trim( (string) ( $item['label'] ?? '' ) );
			if ( '' === $label ) {
				continue;
			}
			echo $this->anchor( 'release-link-' . $index, $item['link'] ?? array(), esc_html( $label ), 'sc-btn sc-btn--ghost' ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</div></div></article>';
	}

	private function render_tracks( array $s ): void {
		$tracks = array_values( array_filter( (array) ( $s['tracks'] ?? array() ), static fn( $t ) => '' !== trim( (string) ( $t['title'] ?? '' ) ) ) );
		$has    = static fn( string $key ): bool => (bool) array_filter( $tracks, static fn( $t ) => '' !== trim( (string) ( $t[ $key ] ?? '' ) ) );
		$cols   = array(
			'bpm'   => $has( 'bpm' ),
			'key'   => $has( 'key' ),
			'plays' => $has( 'plays' ),
		);
		printf( '<div class="sc-tracks"><table><thead><tr><th scope="col" style="width:40px">#</th><th scope="col">%s</th>', esc_html__( 'Title', 'scorpion-core' ) );
		if ( $cols['bpm'] ) {
			printf( '<th scope="col" class="sc-col-bpm">%s</th>', esc_html__( 'BPM', 'scorpion-core' ) );
		}
		if ( $cols['key'] ) {
			printf( '<th scope="col" class="sc-col-key">%s</th>', esc_html__( 'Key', 'scorpion-core' ) );
		}
		printf( '<th scope="col" class="sc-col-wave" style="width:30%%"><span class="screen-reader-text">%s</span></th>', esc_html__( 'Waveform', 'scorpion-core' ) );
		if ( $cols['plays'] ) {
			printf( '<th scope="col" class="sc-col-plays">%s</th>', esc_html__( 'Plays', 'scorpion-core' ) );
		}
		printf( '<th scope="col">%s</th><th scope="col" style="width:48px"><span class="screen-reader-text">%s</span></th></tr></thead><tbody>', esc_html__( 'Length', 'scorpion-core' ), esc_html__( 'Play', 'scorpion-core' ) );
		foreach ( $tracks as $index => $track ) {
			$title = trim( (string) $track['title'] );
			echo '<tr' . self::reveal( $index + 1 ) . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
			printf( '<td class="sc-mono sc-dim">%s</td>', esc_html( self::number( $index ) ) );
			printf( '<td><span class="sc-track__title">%s</span>', esc_html( $title ) );
			if ( '' !== trim( (string) ( $track['version'] ?? '' ) ) ) {
				printf( '<span class="sc-track__version sc-mono">%s</span>', esc_html( $track['version'] ) );
			}
			echo '</td>';
			if ( $cols['bpm'] ) {
				printf( '<td class="sc-mono sc-col-bpm">%s</td>', esc_html( (string) ( $track['bpm'] ?? '' ) ) );
			}
			if ( $cols['key'] ) {
				printf( '<td class="sc-mono sc-col-key">%s</td>', esc_html( (string) ( $track['key'] ?? '' ) ) );
			}
			printf( '<td class="sc-col-wave">%s</td>', self::waveform( $title, 0 === $index ? 0.34 : 0.0 ) ); // phpcs:ignore WordPress.Security.EscapeOutput -- SVG gerado com números.
			if ( $cols['plays'] ) {
				printf( '<td class="sc-mono sc-col-plays">%s</td>', esc_html( (string) ( $track['plays'] ?? '' ) ) );
			}
			printf( '<td class="sc-mono">%s</td><td>', esc_html( (string) ( $track['duration'] ?? '' ) ) );
			$class = 'sc-btn sc-track__play ' . ( 0 === $index ? 'sc-btn--lime' : 'sc-btn--ghost' );
			$link  = $this->link( 'track-' . $index, $track['link'] ?? array(), $class, array( 'aria-label' => sprintf( /* translators: %s: track title */ __( 'Listen: %s', 'scorpion-core' ), $title ) ) );
			if ( null !== $link ) {
				printf( '<a %s><span aria-hidden="true">▶</span></a>', $link ); // phpcs:ignore WordPress.Security.EscapeOutput
			}
			echo '</td></tr>';
		}
		echo '</tbody></table>';
		if ( '' !== self::str( $s, 'more_label' ) ) {
			echo $this->anchor( 'more', $s['more_link'] ?? array(), esc_html( self::str( $s, 'more_label' ) ), 'sc-tracks__more sc-mono' ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</div>';
	}
}

/** Sobre: foto, frase, biografia e ficha. Também serve à biografia do press kit. */
class About extends Base {

	public function get_name(): string {
		return 'scorpion-about';
	}

	public function get_title(): string {
		return 'Scorpion Sobre';
	}

	public function get_icon(): string {
		return 'eicon-person';
	}

	public function get_keywords(): array {
		return array( 'sobre', 'bio', 'biografia', 'about', 'fatos', 'scorpion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Conteúdo' ) );
		$this->add_control( 'image', array( 'label' => 'Foto', 'type' => Controls_Manager::MEDIA ) );
		$this->text_control( 'caption', 'Legenda da foto' );
		$this->text_control( 'eyebrow', 'Rótulo', '§02 · About', array( 'separator' => 'before' ) );
		$this->textarea_control( 'title', 'Frase (Enter quebra a linha)', 'Um som sério.' );
		$this->text_control( 'highlight', 'Linha em destaque', 'Nem tanto.' );
		$this->textarea_control( 'text', 'Texto (linha em branco separa parágrafos)', '', array( 'rows' => 6 ) );
		$this->add_control( 'constellation', array( 'label' => 'Constelação de Escorpião ao fundo', 'type' => Controls_Manager::SWITCHER, 'default' => 'yes', 'return_value' => 'yes' ) );
		$this->end_controls_section();

		$this->start_controls_section( 'facts_section', array( 'label' => 'Ficha' ) );
		$facts = new Repeater();
		$facts->add_control( 'label', array( 'label' => 'Rótulo', 'type' => Controls_Manager::TEXT ) );
		$facts->add_control( 'value', array( 'label' => 'Valor', 'type' => Controls_Manager::TEXT, 'label_block' => true ) );
		$this->add_control(
			'facts',
			array(
				'label'       => 'Itens',
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $facts->get_controls(),
				'title_field' => '{{{ label }}}',
				'default'     => array(),
			)
		);
		$this->end_controls_section();
		$this->motion_control();
	}

	protected function render(): void {
		$s = $this->get_settings_for_display();
		echo '<div class="sc-about">';
		if ( 'yes' === ( $s['constellation'] ?? '' ) ) {
			echo '<svg class="sc-about__constellation" viewBox="0 0 400 300" aria-hidden="true" focusable="false"><polyline points="20,40 70,62 118,58 160,96 196,128 214,170 240,206 284,222 330,214 360,186 372,150" fill="none" stroke="#00e5ff" stroke-width="1"/><g fill="#e8f4f8"><circle cx="20" cy="40" r="2"/><circle cx="70" cy="62" r="2.5"/><circle cx="118" cy="58" r="2"/><circle cx="160" cy="96" r="4"/><circle cx="196" cy="128" r="2"/><circle cx="214" cy="170" r="2.5"/><circle cx="240" cy="206" r="2"/><circle cx="284" cy="222" r="2"/><circle cx="330" cy="214" r="2.5"/><circle cx="360" cy="186" r="2"/><circle cx="372" cy="150" r="3"/></g></svg>';
		}
		$image = self::image_tag( $s['image'] ?? array(), 'large', '' );
		if ( $image ) {
			// A moldura recorta o parallax da foto sem invadir a legenda (plano 004).
			echo '<figure class="sc-about__figure"' . self::reveal() . '><span class="sc-about__frame">' . $image . '</span>'; // phpcs:ignore WordPress.Security.EscapeOutput
			if ( '' !== self::str( $s, 'caption' ) ) {
				printf( '<figcaption class="sc-mono">%s</figcaption>', esc_html( self::str( $s, 'caption' ) ) );
			}
			echo '</figure>';
		}
		echo '<div class="sc-about__body"' . self::reveal( 1 ) . '>'; // phpcs:ignore WordPress.Security.EscapeOutput
		if ( '' !== self::str( $s, 'eyebrow' ) ) {
			printf( '<p class="sc-eyebrow sc-mono">%s</p>', esc_html( self::str( $s, 'eyebrow' ) ) );
		}
		printf( '<h2 class="sc-disp sc-about__title">%s</h2>', self::title_html( self::str( $s, 'title' ), self::str( $s, 'highlight' ) ) ); // phpcs:ignore WordPress.Security.EscapeOutput
		$paragraphs = array_filter( array_map( 'trim', preg_split( '/\n\s*\n/', self::str( $s, 'text' ) ) ?: array() ) );
		if ( $paragraphs ) {
			echo '<div class="sc-about__text">';
			foreach ( $paragraphs as $paragraph ) {
				printf( '<p>%s</p>', self::lines( $paragraph ) ); // phpcs:ignore WordPress.Security.EscapeOutput
			}
			echo '</div>';
		}
		$facts = array_filter( (array) ( $s['facts'] ?? array() ), static fn( $f ) => '' !== trim( (string) ( $f['label'] ?? '' ) . (string) ( $f['value'] ?? '' ) ) );
		if ( $facts ) {
			echo '<table class="sc-facts"><tbody>';
			foreach ( $facts as $fact ) {
				printf( '<tr><th scope="row" class="sc-mono">%s</th><td>%s</td></tr>', esc_html( (string) ( $fact['label'] ?? '' ) ), esc_html( (string) ( $fact['value'] ?? '' ) ) );
			}
			echo '</tbody></table>';
		}
		echo '</div></div>';
	}
}

/** Galeria: três fotos em destaque e o restante no lightbox do Elementor. */
class Gallery extends Base {

	public function get_name(): string {
		return 'scorpion-gallery';
	}

	public function get_title(): string {
		return 'Scorpion Galeria';
	}

	public function get_icon(): string {
		return 'eicon-gallery-grid';
	}

	public function get_keywords(): array {
		return array( 'galeria', 'fotos', 'gallery', 'scorpion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Fotos' ) );
		$this->text_control( 'eyebrow', 'Rótulo', '§03 · Direto da pista' );
		$this->add_control( 'photos', array( 'label' => 'Fotos (a 1ª fica maior)', 'type' => Controls_Manager::GALLERY, 'default' => array() ) );
		$this->text_control( 'more_label', 'Texto do link com o total ({n} = fotos restantes)', '+{n} fotos · abrir galeria →' );
		$this->end_controls_section();
		$this->motion_control();
	}

	/**
	 * Troca {n} pelo número, fora do texto traduzível: o TranslatePress guarda
	 * "fotos · abrir galeria →" uma vez, qualquer que seja a quantidade.
	 */
	private static function count_label( string $label, int $count ): string {
		$parts = array_map( 'esc_html', explode( '{n}', $label ) );
		return implode( sprintf( '<span data-no-translation>%d</span>', $count ), $parts );
	}

	protected function render(): void {
		$s      = $this->get_settings_for_display();
		$photos = array_values( array_filter( (array) ( $s['photos'] ?? array() ), static fn( $p ) => ! empty( $p['id'] ) || ! empty( $p['url'] ) ) );
		$group  = 'sc-gallery-' . $this->get_id();
		$shown  = array_slice( $photos, 0, 3 );
		$rest   = array_slice( $photos, 3 );
		echo '<div class="sc-gallery">';
		echo '<div class="sc-head sc-head--compact"><p class="sc-eyebrow sc-mono" style="margin:0">' . esc_html( self::str( $s, 'eyebrow' ) ) . '</p>';
		if ( $rest && '' !== self::str( $s, 'more_label' ) ) {
			printf(
				'<a class="sc-head__meta sc-mono" href="%s" data-elementor-open-lightbox="yes" data-elementor-lightbox-slideshow="%s" data-elementor-lightbox-index="3">%s</a>',
				esc_url( self::image_url( $rest[0], 'full' ) ),
				esc_attr( $group ),
				self::count_label( self::str( $s, 'more_label' ), count( $rest ) ) // phpcs:ignore WordPress.Security.EscapeOutput -- escapado em count_label().
			);
		}
		echo '</div><div class="sc-gallery__grid">';
		foreach ( $shown as $index => $photo ) {
			$id      = (int) ( $photo['id'] ?? 0 );
			$caption = $id ? trim( (string) wp_get_attachment_caption( $id ) ) : '';
			$caption = '' !== $caption ? $caption : ( $id ? (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) : '' );
			printf(
				'<figure class="sc-gallery__item"%s><a href="%s" data-elementor-open-lightbox="yes" data-elementor-lightbox-slideshow="%s" data-elementor-lightbox-index="%d">%s</a><figcaption class="sc-mono">F%s%s</figcaption></figure>',
				self::reveal( (int) $index ), // phpcs:ignore WordPress.Security.EscapeOutput
				esc_url( self::image_url( $photo, 'full' ) ),
				esc_attr( $group ),
				(int) $index,
				self::image_tag( $photo, 'full', '', array( 'sizes' => 0 === $index ? '(max-width: 767px) 100vw, 50vw' : '(max-width: 767px) 50vw, 25vw' ) ), // phpcs:ignore WordPress.Security.EscapeOutput -- srcset com o tamanho de exibição (a foto já vem no formato da grade).
				esc_html( self::number( $index ) ),
				'' !== $caption ? ' · <span>' . esc_html( $caption ) . '</span>' : ''
			);
		}
		echo '</div><div class="sc-gallery__hidden">';
		// A 4ª foto já é o link "+N" do cabeçalho; aqui entram da 5ª em diante.
		foreach ( array_slice( $rest, 1, null, true ) as $index => $photo ) {
			printf( '<a href="%s" data-elementor-open-lightbox="yes" data-elementor-lightbox-slideshow="%s" data-elementor-lightbox-index="%d" tabindex="-1" aria-hidden="true"></a>', esc_url( self::image_url( $photo, 'full' ) ), esc_attr( $group ), (int) $index + 3 );
		}
		echo '</div></div>';
	}
}

/** Downloads do press kit: arquivos da biblioteca de mídia. */
class Download_List extends Base {

	public function get_name(): string {
		return 'scorpion-download-list';
	}

	public function get_title(): string {
		return 'Scorpion Downloads';
	}

	public function get_icon(): string {
		return 'eicon-download-button';
	}

	public function get_keywords(): array {
		return array( 'downloads', 'arquivos', 'press kit', 'scorpion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Arquivos' ) );
		$items = new Repeater();
		$items->add_control( 'title', array( 'label' => 'Título', 'type' => Controls_Manager::TEXT, 'label_block' => true ) );
		$items->add_control( 'meta', array( 'label' => 'Detalhes (nome, formato, tamanho)', 'type' => Controls_Manager::TEXT, 'label_block' => true ) );
		$items->add_control( 'link', array( 'label' => 'Arquivo (URL da biblioteca de mídia)', 'type' => Controls_Manager::URL, 'options' => array( 'url', 'is_external' ) ) );
		$this->add_control( 'items', array( 'label' => 'Arquivos', 'type' => Controls_Manager::REPEATER, 'fields' => $items->get_controls(), 'title_field' => '{{{ title }}}', 'default' => array() ) );
		$this->text_control( 'empty_message', 'Mensagem sem arquivos', 'Nenhum material publicado ainda.', array( 'separator' => 'before' ) );
		$this->end_controls_section();
	}

	protected function render(): void {
		$s     = $this->get_settings_for_display();
		$items = array_values( array_filter( (array) ( $s['items'] ?? array() ), static fn( $i ) => ! empty( $i['link']['url'] ) ) );
		echo '<div class="sc-downloads">';
		if ( ! $items ) {
			printf( '<p class="sc-dates__empty">%s</p>', esc_html( self::str( $s, 'empty_message' ) ) );
		}
		foreach ( $items as $index => $item ) {
			$inner = sprintf( '<span class="sc-mono sc-dim">%s</span><span><strong>%s</strong>', esc_html( self::number( $index ) ), esc_html( (string) ( $item['title'] ?? '' ) ) );
			if ( '' !== trim( (string) ( $item['meta'] ?? '' ) ) ) {
				$inner .= sprintf( '<small class="sc-mono sc-dim">%s</small>', esc_html( $item['meta'] ) );
			}
			$inner .= '</span><b aria-hidden="true">↓</b>';
			echo $this->anchor( 'download-' . $index, $item['link'], $inner, 'sc-download', array( 'download' => '' ) ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</div>';
	}
}

/** Rodapé: marca, linha de apoio, redes e ano automático. */
class Footer extends Base {

	public function get_name(): string {
		return 'scorpion-footer';
	}

	public function get_title(): string {
		return 'Scorpion Rodapé';
	}

	public function get_icon(): string {
		return 'eicon-footer';
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Rodapé' ) );
		$this->text_control( 'brand', 'Marca ({year} = ano atual)', 'Scorpion © {year}' );
		$this->text_control( 'tagline', 'Linha de apoio', 'Progressive psytrance · Brasil' );
		$links = new Repeater();
		$links->add_control( 'label', array( 'label' => 'Texto', 'type' => Controls_Manager::TEXT ) );
		$links->add_control( 'link', array( 'label' => 'Link', 'type' => Controls_Manager::URL, 'options' => array( 'url', 'is_external', 'nofollow' ) ) );
		$this->add_control( 'links', array( 'label' => 'Redes e links', 'type' => Controls_Manager::REPEATER, 'fields' => $links->get_controls(), 'title_field' => '{{{ label }}}', 'default' => array() ) );
		$this->end_controls_section();
	}

	protected function render(): void {
		$s = $this->get_settings_for_display();
		echo '<footer class="sc-footer sc-mono">';
		printf( '<span>%s</span>', esc_html( str_replace( '{year}', wp_date( 'Y' ), self::str( $s, 'brand' ) ) ) );
		printf( '<span class="sc-dim">%s</span>', esc_html( self::str( $s, 'tagline' ) ) );
		echo '<nav class="sc-footer__links" aria-label="' . esc_attr__( 'Social', 'scorpion-core' ) . '">';
		foreach ( (array) ( $s['links'] ?? array() ) as $index => $item ) {
			if ( '' !== trim( (string) ( $item['label'] ?? '' ) ) ) {
				echo $this->anchor( 'footer-link-' . $index, $item['link'] ?? array(), esc_html( $item['label'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput
			}
		}
		echo '</nav>';
		echo I18n::switcher(); // phpcs:ignore WordPress.Security.EscapeOutput -- montado com esc_* em I18n::switcher().
		echo '</footer>';
	}
}

/** Barra superior simples das páginas sem o hero (press kit). */
class Topbar extends Base {

	public function get_name(): string {
		return 'scorpion-topbar';
	}

	public function get_title(): string {
		return 'Scorpion Barra superior';
	}

	public function get_icon(): string {
		return 'eicon-nav-menu';
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Barra' ) );
		$this->text_control( 'logo', 'Logo (texto)', 'Scorpion' );
		$this->url_control( 'logo_link', 'Link do logo', '/' );
		$links = new Repeater();
		$links->add_control( 'label', array( 'label' => 'Texto', 'type' => Controls_Manager::TEXT ) );
		$links->add_control( 'link', array( 'label' => 'Link', 'type' => Controls_Manager::URL ) );
		$this->add_control( 'links', array( 'label' => 'Links', 'type' => Controls_Manager::REPEATER, 'fields' => $links->get_controls(), 'title_field' => '{{{ label }}}', 'default' => array() ) );
		$this->text_control( 'cta_label', 'Botão', 'Booking ↗', array( 'separator' => 'before' ) );
		$this->url_control( 'cta_link', 'Link do botão', '/#contact' );
		$this->end_controls_section();
	}

	protected function render(): void {
		$s = $this->get_settings_for_display();
		echo '<nav class="sc-topbar" aria-label="' . esc_attr__( 'Main', 'scorpion-core' ) . '">';
		echo $this->anchor( 'logo', $s['logo_link'] ?? array(), esc_html( self::str( $s, 'logo' ) ), 'sc-topbar__logo' ); // phpcs:ignore WordPress.Security.EscapeOutput
		echo '<span class="sc-topbar__links sc-mono">';
		foreach ( (array) ( $s['links'] ?? array() ) as $index => $item ) {
			if ( '' !== trim( (string) ( $item['label'] ?? '' ) ) ) {
				echo $this->anchor( 'top-link-' . $index, $item['link'] ?? array(), esc_html( $item['label'] ) ); // phpcs:ignore WordPress.Security.EscapeOutput
			}
		}
		echo '</span>';
		echo I18n::switcher(); // phpcs:ignore WordPress.Security.EscapeOutput -- montado com esc_* em I18n::switcher().
		if ( '' !== self::str( $s, 'cta_label' ) ) {
			echo $this->anchor( 'cta', $s['cta_link'] ?? array(), esc_html( self::str( $s, 'cta_label' ) ), 'sc-btn sc-btn--lime' ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</nav>';
	}
}

/** Barra fixa do celular (Listen · Dates · Booking), que aparece depois do hero. */
class Quick_Bar extends Base {

	public function get_name(): string {
		return 'scorpion-quick-bar';
	}

	public function get_title(): string {
		return 'Scorpion Barra rápida (celular)';
	}

	public function get_icon(): string {
		return 'eicon-navigation-horizontal';
	}

	public function get_script_depends(): array {
		return array( 'scorpion-site', 'scorpion-motion' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Atalhos' ) );
		$this->notice( 'Aparece fixa no rodapé da tela só em celular e tablet, depois que o hero sai da tela. No editor, fica no lugar para ser editada.' );
		$links = new Repeater();
		$links->add_control( 'label', array( 'label' => 'Texto', 'type' => Controls_Manager::TEXT ) );
		$links->add_control( 'link', array( 'label' => 'Link', 'type' => Controls_Manager::URL ) );
		$links->add_control( 'primary', array( 'label' => 'Destaque (limão)', 'type' => Controls_Manager::SWITCHER, 'return_value' => 'yes' ) );
		$this->add_control(
			'links',
			array(
				'label'       => 'Atalhos (até 3)',
				'type'        => Controls_Manager::REPEATER,
				'fields'      => $links->get_controls(),
				'title_field' => '{{{ label }}}',
				'default'     => array(),
			)
		);
		$this->end_controls_section();
	}

	protected function render(): void {
		$links = array_slice( (array) ( $this->get_settings_for_display( 'links' ) ?? array() ), 0, 3 );
		echo '<nav class="sc-quickbar" aria-label="' . esc_attr__( 'Quick actions', 'scorpion-core' ) . '" data-sc-quickbar>';
		foreach ( $links as $index => $item ) {
			$class = 'sc-btn ' . ( 'yes' === ( $item['primary'] ?? '' ) ? 'sc-btn--lime' : '' );
			echo $this->anchor( 'quick-' . $index, $item['link'] ?? array(), esc_html( (string) ( $item['label'] ?? '' ) ), trim( $class ) ); // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</nav>';
	}
}
