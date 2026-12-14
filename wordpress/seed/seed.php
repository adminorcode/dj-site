<?php
/**
 * Seed do ambiente local, executado pelo init com `wp eval-file`.
 *
 * Idempotente: cada bloco tem uma versão guardada em `scorpion_seed_versions`
 * e só roda de novo se a versão aumentar. Assim reiniciar o contêiner não
 * sobrescreve o que foi editado no Elementor.
 */

defined( 'ABSPATH' ) || exit;

$scorpion_seed_done = get_option( 'scorpion_seed_versions', array() );

$scorpion_seed = static function ( string $key, int $version, callable $apply ) use ( &$scorpion_seed_done ): void {
	if ( ( $scorpion_seed_done[ $key ] ?? 0 ) >= $version ) {
		WP_CLI::log( "seed {$key} v{$version}: já aplicado" );
		return;
	}
	$apply();
	$scorpion_seed_done[ $key ] = $version;
	update_option( 'scorpion_seed_versions', $scorpion_seed_done, false );
	WP_CLI::log( "seed {$key} v{$version}: aplicado" );
};

// Configurações do Elementor: sem Google Fonts (fontes locais do scorpion-core),
// cores e fontes vindas do kit global, sem assistente de boas-vindas.
$scorpion_seed(
	'elementor-settings',
	1,
	static function (): void {
		update_option( 'elementor_google_font', '0' );
		update_option( 'elementor_font_display', 'swap' );
		update_option( 'elementor_disable_color_schemes', 'yes' );
		update_option( 'elementor_disable_typography_schemes', 'yes' );
		update_option( 'elementor_onboarded', true );
	}
);

// Kit global (direção D2): paleta do hero cósmico, papel claro e limão como
// único acento de ação; Archivo nos títulos e textos, JetBrains Mono nos
// rótulos, as fontes do hero como tipografias de destaque.
$scorpion_seed(
	'elementor-kit',
	2,
	static function (): void {
		$kit_id = (int) get_option( 'elementor_active_kit' );
		if ( ! $kit_id || 'elementor_library' !== get_post_type( $kit_id ) ) {
			WP_CLI::error( 'Kit ativo do Elementor não encontrado.' );
		}

		$color = static fn( string $id, string $title, string $hex ): array => array(
			'_id'   => $id,
			'title' => $title,
			'color' => $hex,
		);
		$type = static fn( string $id, string $title, string $family, string $weight ): array => array(
			'_id'                    => $id,
			'title'                  => $title,
			'typography_typography'  => 'custom',
			'typography_font_family' => $family,
			'typography_font_weight' => $weight,
		);

		$settings = get_post_meta( $kit_id, '_elementor_page_settings', true );
		$settings = is_array( $settings ) ? $settings : array();

		$settings['system_colors'] = array(
			$color( 'primary', 'Primária (ciano)', '#00E5FF' ),
			$color( 'secondary', 'Secundária (limão)', '#AAFF00' ),
			$color( 'text', 'Texto', '#E8F4F8' ),
			$color( 'accent', 'Destaque (limão)', '#AAFF00' ),
		);
		$settings['custom_colors'] = array(
			$color( 'scorpion_abyss', 'Abismo (fundo)', '#020609' ),
			$color( 'scorpion_space', 'Espaço', '#050A0E' ),
			$color( 'scorpion_starlight', 'Papel / luz estelar', '#E8F4F8' ),
			$color( 'scorpion_muted', 'Texto suave', '#C4D6DA' ),
			$color( 'scorpion_dim', 'Texto apagado', '#6B7F88' ),
			$color( 'scorpion_deep', 'Petróleo', '#0A282F' ),
			$color( 'scorpion_uv', 'UV (fotos)', '#2A0C8A' ),
		);
		$settings['system_typography'] = array(
			$type( 'primary', 'Títulos', 'Archivo', '900' ),
			$type( 'secondary', 'Subtítulos', 'Archivo', '800' ),
			$type( 'text', 'Texto', 'Archivo', '400' ),
			$type( 'accent', 'Rótulos', 'JetBrains Mono', '400' ),
		);
		$settings['custom_typography'] = array(
			$type( 'scorpion_display', 'Display (Orbitron)', 'Orbitron', '900' ),
			$type( 'scorpion_grotesk', 'Space Grotesk', 'Space Grotesk', '600' ),
		);
		$settings['container_width'] = array(
			'unit'  => 'px',
			'size'  => 1320,
			'sizes' => array(),
		);
		$settings['body_background_background'] = 'classic';
		$settings['body_background_color']      = '#020609';

		update_post_meta( $kit_id, '_elementor_page_settings', $settings );
		if ( class_exists( '\Elementor\Plugin' ) ) {
			\Elementor\Plugin::$instance->files_manager->clear_cache();
		}
	}
);

// Página de teste (só no ambiente local): hero com os textos padrão do widget
// (em português desde a v3) num contêiner de largura total, modelo Elementor Tela, e um
// título em Orbitron. Usada pelos testes Playwright independentemente da home.
// Pertence aos testes: subir a versão sobrescreve a página.
if ( 'local' === wp_get_environment_type() ) {
	$scorpion_seed(
		'fixture-hero',
		5,
		static function (): void {
			$existing = get_page_by_path( 'scorpion-fixture-hero', OBJECT, 'page' );
			$page_id  = $existing ? $existing->ID : wp_insert_post(
				array(
					'post_type'   => 'page',
					'post_status' => 'publish',
					'post_title'  => 'Fixture — hero (testes)',
					'post_name'   => 'scorpion-fixture-hero',
				),
				true
			);
			if ( is_wp_error( $page_id ) ) {
				WP_CLI::error( $page_id->get_error_message() );
			}
			$data = array(
				array(
					'id'       => 'fx00001',
					'elType'   => 'container',
					'settings' => array(
						'content_width' => 'full',
						'padding'       => array( 'unit' => 'px', 'top' => '0', 'right' => '0', 'bottom' => '0', 'left' => '0', 'isLinked' => true ),
						'flex_gap'      => array( 'unit' => 'px', 'size' => 0, 'column' => '0', 'row' => '0', 'isLinked' => true ),
					),
					'elements' => array(
						array(
							'id'         => 'fx00002',
							'elType'     => 'widget',
							'widgetType' => 'scorpion-cosmic-hero',
							'settings'   => array(),
							'elements'   => array(),
						),
						array(
							'id'         => 'fx00003',
							'elType'     => 'widget',
							'widgetType' => 'heading',
							'settings'   => array(
								'title'                  => 'Orbitron local',
								'typography_typography'  => 'custom',
								'typography_font_family' => 'Orbitron',
								'typography_font_weight' => '900',
							),
							'elements'   => array(),
						),
					),
				),
			);
			update_post_meta( $page_id, '_wp_page_template', 'elementor_canvas' );
			update_post_meta( $page_id, '_elementor_edit_mode', 'builder' );
			update_post_meta( $page_id, '_elementor_template_type', 'wp-page' );
			update_post_meta( $page_id, '_elementor_version', ELEMENTOR_VERSION );
			update_post_meta( $page_id, '_elementor_data', wp_slash( wp_json_encode( $data ) ) );
			\Elementor\Plugin::$instance->files_manager->clear_cache();
		}
	);

	// Página de teste do plano 004: dois títulos de seção numa seção preta,
	// o primeiro com a opção "Movimento" no padrão (ligada) e o segundo com
	// ela desligada. Pertence aos testes: subir a versão sobrescreve a página.
	$scorpion_seed(
		'fixture-motion',
		1,
		static function (): void {
			$existing = get_page_by_path( 'scorpion-fixture-motion', OBJECT, 'page' );
			$page_id  = $existing ? $existing->ID : wp_insert_post(
				array(
					'post_type'   => 'page',
					'post_status' => 'publish',
					'post_title'  => 'Fixture — movimento (testes)',
					'post_name'   => 'scorpion-fixture-motion',
				),
				true
			);
			if ( is_wp_error( $page_id ) ) {
				WP_CLI::error( $page_id->get_error_message() );
			}
			$header = static function ( string $id, string $title, array $extra = array() ): array {
				return array(
					'id'         => $id,
					'elType'     => 'widget',
					'widgetType' => 'scorpion-section-header',
					'settings'   => array_merge( array( 'eyebrow' => '§00 · Teste', 'title' => $title ), $extra ),
					'elements'   => array(),
				);
			};
			$data = array(
				array(
					'id'       => 'fm00001',
					'elType'   => 'container',
					'settings' => array(
						'content_width' => 'full',
						'css_classes'   => 'sc-sec sc-black',
					),
					'elements' => array(
						$header( 'fm00002', 'Com movimento' ),
						$header( 'fm00003', 'Sem movimento', array( 'motion' => '' ) ),
					),
				),
			);
			update_post_meta( $page_id, '_wp_page_template', 'elementor_canvas' );
			update_post_meta( $page_id, '_elementor_edit_mode', 'builder' );
			update_post_meta( $page_id, '_elementor_template_type', 'wp-page' );
			update_post_meta( $page_id, '_elementor_version', ELEMENTOR_VERSION );
			update_post_meta( $page_id, '_elementor_data', wp_slash( wp_json_encode( $data ) ) );
			\Elementor\Plugin::$instance->files_manager->clear_cache();
		}
	);

	// Página de teste dos momentos ao vivo (branch HeroVid): hero com um vídeo
	// sintético de 12 s (seed/media/fixtures) e tempos curtos (nebulosa 2 s,
	// trecho 1,5 s) para os testes não esperarem 12 s por ciclo.
	$scorpion_seed(
		'fixture-hero-video',
		1,
		static function (): void {
			require_once ABSPATH . 'wp-admin/includes/file.php';
			require_once ABSPATH . 'wp-admin/includes/media.php';
			require_once ABSPATH . 'wp-admin/includes/image.php';

			// Opção própria: o bloco de mídias apaga o que não está na lista dele.
			$video = (int) get_option( 'scorpion_seed_fixture_video', 0 );
			if ( ! $video || ! get_post( $video ) ) {
				$copy = get_temp_dir() . 'scorpion-hero-video-test.mp4';
				copy( __DIR__ . '/media/fixtures/hero-video-test.mp4', $copy );
				$video = media_handle_sideload( array( 'name' => 'scorpion-hero-video-test.mp4', 'tmp_name' => $copy ), 0 );
				if ( is_wp_error( $video ) ) {
					WP_CLI::error( 'hero-video-test.mp4: ' . $video->get_error_message() );
				}
				update_option( 'scorpion_seed_fixture_video', $video, false );
			}

			$existing = get_page_by_path( 'scorpion-fixture-hero-video', OBJECT, 'page' );
			$page_id  = $existing ? $existing->ID : wp_insert_post(
				array(
					'post_type'   => 'page',
					'post_status' => 'publish',
					'post_title'  => 'Fixture — hero com vídeo (testes)',
					'post_name'   => 'scorpion-fixture-hero-video',
				),
				true
			);
			if ( is_wp_error( $page_id ) ) {
				WP_CLI::error( $page_id->get_error_message() );
			}
			$data = array(
				array(
					'id'       => 'fv00001',
					'elType'   => 'container',
					'settings' => array(
						'content_width' => 'full',
						'padding'       => array( 'unit' => 'px', 'top' => '0', 'right' => '0', 'bottom' => '0', 'left' => '0', 'isLinked' => true ),
					),
					'elements' => array(
						array(
							'id'         => 'fv00002',
							'elType'     => 'widget',
							'widgetType' => 'scorpion-cosmic-hero',
							'settings'   => array(
								'video'         => array( 'id' => $video, 'url' => wp_get_attachment_url( $video ), 'source' => 'library' ),
								'hero_seconds'  => 2,
								'video_seconds' => 1.5,
							),
							'elements'   => array(),
						),
					),
				),
			);
			update_post_meta( $page_id, '_wp_page_template', 'elementor_canvas' );
			update_post_meta( $page_id, '_elementor_edit_mode', 'builder' );
			update_post_meta( $page_id, '_elementor_template_type', 'wp-page' );
			update_post_meta( $page_id, '_elementor_version', ELEMENTOR_VERSION );
			update_post_meta( $page_id, '_elementor_data', wp_slash( wp_json_encode( $data ) ) );
			\Elementor\Plugin::$instance->files_manager->clear_cache();
		}
	);
}

// Mídias do artista (fotos do press kit e quadros dos vídeos de festival) e os
// arquivos do press kit: biografia em TXT e ZIP com foto, biografia e logos.
// Lista e textos alternativos em seed/pages/media.json (`npm run pages:build`).
// IDs em `scorpion_seed_media`; o hash do arquivo de origem em
// `scorpion_seed_media_hash` faz trocar só a mídia cujo arquivo mudou e apaga
// as que saíram da lista (como as fotos provisórias do Unsplash).
$scorpion_seed(
	'media',
	4,
	static function (): void {
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';

		$dir      = __DIR__ . '/media';
		$manifest = json_decode( (string) file_get_contents( __DIR__ . '/pages/media.json' ), true );
		if ( ! is_array( $manifest ) ) {
			WP_CLI::error( 'seed/pages/media.json inválido' );
		}
		$media  = get_option( 'scorpion_seed_media', array() );
		$hashes = get_option( 'scorpion_seed_media_hash', array() );
		$tmp    = get_temp_dir() . 'scorpion-seed/';
		wp_mkdir_p( $tmp );

		$logos = glob( $dir . '/logos/*.svg' ) ?: array();
		$zip   = new ZipArchive();
		$zip->open( $tmp . 'scorpion-press-kit.zip', ZipArchive::CREATE | ZipArchive::OVERWRITE );
		$zip->addFile( $dir . '/press-photo.jpg', 'scorpion-press-photo.jpg' );
		$zip->addFile( $dir . '/biography.txt', 'scorpion-biography.txt' );
		foreach ( $logos as $logo ) {
			$zip->addFile( $logo, 'logos/scorpion-' . basename( $logo ) );
		}
		$zip->close();

		$files   = array();
		$missing = array();
		foreach ( $manifest as $key => $item ) {
			// Vídeos ficam fora do git (.gitignore): sem o arquivo, a mídia é pulada e o widget fica sem vídeo.
			if ( ! is_file( $dir . '/' . $item['file'] ) ) {
				WP_CLI::warning( "mídia ausente, pulada: {$item['file']}" );
				$missing[] = $key;
				continue;
			}
			$files[ $key ] = array( $dir . '/' . $item['file'], 'scorpion-' . $item['file'], (string) $item['alt'], md5_file( $dir . '/' . $item['file'] ) );
		}
		$files['biography']     = array( $dir . '/biography.txt', 'scorpion-biography.txt', '', md5_file( $dir . '/biography.txt' ) );
		$kit_hash               = md5( implode( '', array_map( 'md5_file', array_merge( array( $dir . '/press-photo.jpg', $dir . '/biography.txt' ), $logos ) ) ) );
		$files['press-kit-zip'] = array( $tmp . 'scorpion-press-kit.zip', 'scorpion-press-kit.zip', '', $kit_hash );

		foreach ( array_diff( array_keys( $media ), array_keys( $files ), $missing ) as $key ) {
			wp_delete_attachment( (int) $media[ $key ], true );
			unset( $media[ $key ], $hashes[ $key ] );
			WP_CLI::log( "mídia removida: {$key}" );
		}

		foreach ( $files as $key => [ $source, $name, $alt, $hash ] ) {
			$id = (int) ( $media[ $key ] ?? 0 );
			if ( $id && get_post( $id ) && ( $hashes[ $key ] ?? '' ) === $hash ) {
				if ( '' !== $alt ) {
					update_post_meta( $id, '_wp_attachment_image_alt', $alt );
				}
				continue;
			}
			if ( $id ) {
				wp_delete_attachment( $id, true );
			}
			$copy = $tmp . 'upload-' . $name;
			copy( $source, $copy );
			$id = media_handle_sideload( array( 'name' => $name, 'tmp_name' => $copy ), 0 );
			if ( is_wp_error( $id ) ) {
				WP_CLI::error( "{$name}: " . $id->get_error_message() );
			}
			if ( '' !== $alt ) {
				update_post_meta( $id, '_wp_attachment_image_alt', $alt );
			}
			$media[ $key ]  = $id;
			$hashes[ $key ] = $hash;
		}
		update_option( 'scorpion_seed_media', $media, false );
		update_option( 'scorpion_seed_media_hash', $hashes, false );
	}
);

// Home e press kit a partir de seed/pages/*.json (gerados por
// `npm run pages:build`, scripts/build-pages.mjs). Marcadores @media:chave, @media-url:chave e
// @media-meta:chave viram ID, URL e "arquivo · FORMATO · tamanho" da mídia.
// Uma página editada no Elementor não é sobrescrita: só é atualizada se o
// conteúdo ainda for o que o seed gravou (hash em `_scorpion_seed_hash`).
$scorpion_seed(
	'pages',
	10,
	static function (): void {
		$media   = get_option( 'scorpion_seed_media', array() );
		$resolve = static function ( $value ) use ( &$resolve, $media ) {
			if ( is_array( $value ) ) {
				return array_map( $resolve, $value );
			}
			if ( ! is_string( $value ) || ! preg_match( '/^@media(-url|-meta)?:([a-z0-9-]+)$/', $value, $match ) ) {
				return $value;
			}
			$id = (int) ( $media[ $match[2] ] ?? 0 );
			if ( ! $id && str_starts_with( $match[2], 'hero-moments' ) ) {
				return ''; // vídeo opcional, fora do git: o widget fica sem vídeo
			}
			if ( ! $id ) {
				WP_CLI::error( "Mídia do seed não encontrada: {$match[2]}" );
			}
			if ( '' === $match[1] ) {
				return $id;
			}
			$url = wp_get_attachment_url( $id );
			if ( '-url' === $match[1] ) {
				return $url;
			}
			$file = get_attached_file( $id );
			return sprintf( '%s · %s · %s KB', basename( $file ), strtoupper( pathinfo( $file, PATHINFO_EXTENSION ) ), number_format( filesize( $file ) / 1024, 1, '.', '' ) );
		};

		// Título e descrição em português (idioma padrão); o inglês vem do bloco "translations".
		$pages = json_decode( (string) file_get_contents( __DIR__ . '/pages/pages.json' ), true );
		if ( ! is_array( $pages ) ) {
			WP_CLI::error( 'seed/pages/pages.json inválido' );
		}
		foreach ( $pages as $slug => $meta ) {
			$title       = (string) $meta['title'];
			$description = (string) $meta['description'];
			$data = json_decode( (string) file_get_contents( __DIR__ . "/pages/{$slug}.json" ), true );
			if ( ! is_array( $data ) ) {
				WP_CLI::error( "seed/pages/{$slug}.json inválido" );
			}
			$json = wp_json_encode( $resolve( $data ) );
			$hash = md5( $json );

			$page = get_page_by_path( $slug, OBJECT, 'page' );
			if ( $page ) {
				$current = (string) get_post_meta( $page->ID, '_elementor_data', true );
				if ( md5( $current ) !== get_post_meta( $page->ID, '_scorpion_seed_hash', true ) ) {
					WP_CLI::warning( "Página {$slug} editada no Elementor: mantida como está." );
					continue;
				}
				$page_id = $page->ID;
			} else {
				$page_id = wp_insert_post(
					array(
						'post_type'   => 'page',
						'post_status' => 'publish',
						'post_title'  => $title,
						'post_name'   => $slug,
					),
					true
				);
				if ( is_wp_error( $page_id ) ) {
					WP_CLI::error( $page_id->get_error_message() );
				}
			}
			update_post_meta( $page_id, '_wp_page_template', 'elementor_canvas' );
			update_post_meta( $page_id, '_elementor_edit_mode', 'builder' );
			update_post_meta( $page_id, '_elementor_template_type', 'wp-page' );
			update_post_meta( $page_id, '_elementor_version', ELEMENTOR_VERSION );
			update_post_meta( $page_id, '_elementor_data', wp_slash( $json ) );
			update_post_meta( $page_id, '_scorpion_seed_hash', $hash );
			update_post_meta( $page_id, '_scorpion_description', $description );
			if ( 'home' === $slug ) {
				update_option( 'show_on_front', 'page' );
				update_option( 'page_on_front', $page_id );
			}
		}
		\Elementor\Plugin::$instance->files_manager->clear_cache();
	}
);

// Idiomas: português padrão (sem prefixo na URL) e inglês em /en/, pelo
// TranslatePress. O dicionário pt → en (seed/i18n/en_US.json, gerado por
// `npm run pages:build`) entra como tradução revisada; uma tradução já editada
// no painel do TranslatePress (status diferente de "não traduzido") é mantida.
$scorpion_seed(
	'translations',
	7,
	static function (): void {
		if ( ! class_exists( 'TRP_Translate_Press' ) ) {
			WP_CLI::error( 'TranslatePress inativo: idiomas não configurados.' );
		}
		require_once ABSPATH . 'wp-admin/includes/translation-install.php';
		$trp      = TRP_Translate_Press::get_trp_instance();
		$current  = get_option( 'trp_settings', array() );
		$settings = array_merge(
			is_array( $current ) ? $current : array(),
			array(
				'default-language'                     => 'pt_BR',
				'translation-languages'                => array( 'pt_BR', 'en_US' ),
				'publish-languages'                    => array( 'pt_BR', 'en_US' ),
				'url-slugs'                            => array( 'pt_BR' => 'pt', 'en_US' => 'en' ),
				'add-subdirectory-to-default-language' => 'no',
				'force-language-to-custom-links'       => 'yes',
				'native_or_english_name'               => 'native_name',
				'trp-ls-floater'                       => 'no',
			)
		);
		// sanitize_settings() também cria as tabelas do dicionário de cada idioma.
		update_option( 'trp_settings', $trp->get_component( 'settings' )->sanitize_settings( $settings ) );

		// O seletor flutuante do TranslatePress fica desligado: o site usa o seletor PT · EN dos widgets.
		$switcher = get_option( 'trp_language_switcher_settings', array() );
		if ( is_array( $switcher ) ) {
			$switcher['floater']['enabled'] = false;
			update_option( 'trp_language_switcher_settings', $switcher );
		}

		$pairs = json_decode( (string) file_get_contents( __DIR__ . '/i18n/en_US.json' ), true );
		if ( ! is_array( $pairs ) ) {
			WP_CLI::error( 'seed/i18n/en_US.json inválido' );
		}
		// O TranslatePress guarda o texto original como aparece no HTML (escapado).
		$wanted = array();
		foreach ( $pairs as $pt => $en ) {
			$wanted[ esc_html( (string) $pt ) ] = (string) $en;
		}
		$query = $trp->get_component( 'query' );
		$known = $query->get_string_ids( array_keys( $wanted ), 'en_US' );
		$query->insert_strings( array_values( array_diff( array_keys( $wanted ), array_keys( $known ) ) ), 'en_US' );

		global $wpdb;
		$table   = $query->get_table_name( 'en_US' );
		$pending = $wpdb->get_results( "SELECT id, original, status FROM `{$table}`", OBJECT_K ); // phpcs:ignore WordPress.DB
		$rows    = array();
		foreach ( $pending as $row ) {
			if ( isset( $wanted[ $row->original ] ) && (int) $row->status === (int) $query->get_constant_not_translated() ) {
				$rows[] = array(
					'id'         => (int) $row->id,
					'original'   => $row->original,
					'translated' => $wanted[ $row->original ],
					'status'     => $query->get_constant_human_reviewed(),
					'block_type' => $query->get_constant_block_type_regular_string(),
				);
			}
		}
		$query->update_strings( $rows, 'en_US', array( 'id', 'original', 'translated', 'status', 'block_type' ) );

		// Textos de 1 ou 2 caracteres não se traduzem por dicionário: o TranslatePress
		// aplicaria a tradução em qualquer lugar (o "P" do logo virava "S").
		$short = 0;
		foreach ( $pending as $row ) {
			if ( mb_strlen( html_entity_decode( (string) $row->original ) ) <= 2 && ! isset( $wanted[ $row->original ] ) && (int) $row->status !== (int) $query->get_constant_not_translated() ) {
				$wpdb->update( $table, array( 'translated' => '', 'status' => $query->get_constant_not_translated() ), array( 'id' => (int) $row->id ) ); // phpcs:ignore WordPress.DB
				++$short;
			}
		}
		if ( $short ) {
			WP_CLI::log( "TranslatePress: {$short} tradução(ões) de 1–2 caracteres desfeitas." );
		}
		WP_CLI::log( sprintf( 'TranslatePress: %d de %d textos traduzidos para en_US.', count( $rows ), count( $wanted ) ) );
	}
);

// Loja: catálogo das peças oficiais (PDF "Peças Oficiais Site") a partir de
// seed/shop/products.json, fotos em seed/shop/images/ (recortes do PDF com a
// estampa das costas já aplicada). Categorias por gênero (Unissex, Masculina,
// Feminina) com o tipo de peça como subcategoria; Bandeiras e Bags à parte.
// Roupas são produtos variáveis (Tamanho P–GG × Estampa, quando há estampa nas
// costas); bandeira e bag são simples. Tudo a R$ 80. O seed é dono do catálogo:
// subir a versão atualiza os produtos pelo SKU (variações pelos atributos, sem
// apagar as que já existem, para não quebrar pedidos antigos).
$scorpion_seed(
	'shop',
	2,
	static function (): void {
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';

		$catalog = json_decode( (string) file_get_contents( __DIR__ . '/shop/products.json' ), true );
		if ( ! is_array( $catalog ) ) {
			WP_CLI::error( 'seed/shop/products.json inválido' );
		}
		$price = (string) $catalog['price'];

		update_option( 'woocommerce_currency', 'BRL' );
		update_option( 'woocommerce_currency_pos', 'left_space' );
		update_option( 'woocommerce_price_thousand_sep', '.' );
		update_option( 'woocommerce_price_decimal_sep', ',' );
		update_option( 'woocommerce_price_num_decimals', '2' );
		update_option( 'woocommerce_default_country', 'BR:SP' );

		// Atributos globais e termos, na ordem do JSON (P, M, G, GG).
		$attributes = array();
		foreach ( $catalog['attributes'] as $slug => $attribute ) {
			$id = wc_attribute_taxonomy_id_by_name( $slug );
			if ( ! $id ) {
				$id = wc_create_attribute(
					array(
						'name'     => $attribute['name'],
						'slug'     => $slug,
						'type'     => 'select',
						'order_by' => 'menu_order',
					)
				);
				if ( is_wp_error( $id ) ) {
					WP_CLI::error( "atributo {$slug}: " . $id->get_error_message() );
				}
			}
			$taxonomy = wc_attribute_taxonomy_name( $slug );
			if ( ! taxonomy_exists( $taxonomy ) ) {
				register_taxonomy( $taxonomy, array( 'product', 'product_variation' ), array( 'hierarchical' => false, 'show_ui' => false, 'rewrite' => false ) );
			}
			$terms = array();
			$order = 0;
			foreach ( $attribute['terms'] as $term_slug => $term_name ) {
				$term = term_exists( $term_slug, $taxonomy );
				if ( ! $term ) {
					$term = wp_insert_term( $term_name, $taxonomy, array( 'slug' => $term_slug ) );
					if ( is_wp_error( $term ) ) {
						WP_CLI::error( "termo {$term_slug}: " . $term->get_error_message() );
					}
				}
				$term_id = (int) $term['term_id'];
				update_term_meta( $term_id, 'order', $order++ );
				// Nome em inglês, usado pela loja em /en/ (Shop::term_names).
				update_term_meta( $term_id, 'scorpion_name_en_US', (string) ( $attribute['en']['terms'][ $term_slug ] ?? $term_name ) );
				$terms[ $term_slug ] = $term_id;
			}
			$attributes[ $slug ] = array( 'id' => $id, 'taxonomy' => $taxonomy, 'terms' => $terms );
		}

		// Categorias: pais antes dos filhos (ordem do JSON).
		$categories = array();
		foreach ( $catalog['categories'] as $slug => $category ) {
			$parent = isset( $category['parent'] ) ? $categories[ $category['parent'] ] : 0;
			$term   = term_exists( $slug, 'product_cat' );
			if ( $term ) {
				wp_update_term( (int) $term['term_id'], 'product_cat', array( 'name' => $category['name'], 'parent' => $parent ) );
			} else {
				$term = wp_insert_term( $category['name'], 'product_cat', array( 'slug' => $slug, 'parent' => $parent ) );
				if ( is_wp_error( $term ) ) {
					WP_CLI::error( "categoria {$slug}: " . $term->get_error_message() );
				}
			}
			$categories[ $slug ] = (int) $term['term_id'];
		}

		// Fotos: reimporta só a que mudou (hash) e apaga as que saíram do catálogo.
		$media  = get_option( 'scorpion_seed_shop_media', array() );
		$hashes = get_option( 'scorpion_seed_shop_media_hash', array() );
		$tmp    = get_temp_dir() . 'scorpion-seed/';
		wp_mkdir_p( $tmp );
		// Mesma regra de scripts/build-pages.mjs, que põe esses textos no dicionário em inglês.
		$alts = array();
		foreach ( $catalog['products'] as $product ) {
			foreach ( $product['images'] as $key ) {
				$view = str_contains( $key, 'costas' ) ? 'costas' : ( str_contains( $key, 'foto' ) ? 'foto' : 'frente' );
				if ( str_ends_with( $key, '-escuro' ) || str_ends_with( $key, '-claro' ) ) {
					$view .= ', estampa ' . strtolower( $catalog['attributes']['estampa']['terms'][ substr( $key, strrpos( $key, '-' ) + 1 ) ] );
				}
				$alts[ $key ] = $product['name'] . ' — ' . $view;
			}
		}
		foreach ( array_diff( array_keys( $media ), array_keys( $alts ) ) as $key ) {
			wp_delete_attachment( (int) $media[ $key ], true );
			unset( $media[ $key ], $hashes[ $key ] );
		}
		foreach ( $alts as $key => $alt ) {
			$source = __DIR__ . "/shop/images/{$key}.jpg";
			$hash   = md5_file( $source );
			$id     = (int) ( $media[ $key ] ?? 0 );
			if ( ! $id || ! get_post( $id ) || ( $hashes[ $key ] ?? '' ) !== $hash ) {
				if ( $id ) {
					wp_delete_attachment( $id, true );
				}
				$copy = $tmp . "upload-scorpion-{$key}.jpg";
				copy( $source, $copy );
				$id = media_handle_sideload( array( 'name' => "scorpion-{$key}.jpg", 'tmp_name' => $copy ), 0, $alt );
				if ( is_wp_error( $id ) ) {
					WP_CLI::error( "{$key}: " . $id->get_error_message() );
				}
				$media[ $key ]  = $id;
				$hashes[ $key ] = $hash;
			}
			update_post_meta( $id, '_wp_attachment_image_alt', $alt );
		}
		update_option( 'scorpion_seed_shop_media', $media, false );
		update_option( 'scorpion_seed_shop_media_hash', $hashes, false );

		foreach ( $catalog['products'] as $item ) {
			$simple   = ! empty( $item['simple'] );
			$existing = wc_get_product_id_by_sku( $item['sku'] );
			$product  = $existing ? wc_get_product( $existing ) : null;
			if ( ! $product || $product->is_type( 'variable' ) === $simple ) {
				if ( $product ) {
					$product->delete( true );
				}
				$product = $simple ? new WC_Product_Simple() : new WC_Product_Variable();
				$product->set_sku( $item['sku'] );
			}
			$images = array_map( static fn( string $key ): int => (int) $media[ $key ], $item['images'] );
			$product->set_name( $item['name'] );
			$product->set_status( 'publish' );
			$product->set_catalog_visibility( 'visible' );
			$product->set_short_description( $item['description'] );
			$product->set_category_ids( array( $categories[ $item['category'] ] ) );
			$product->set_image_id( $images[0] );
			$product->set_gallery_image_ids( array_slice( $images, 1 ) );
			$product->set_stock_status( 'instock' );

			if ( $simple ) {
				$product->set_regular_price( $price );
				$product->save();
				WP_CLI::log( "produto {$item['sku']}: simples, R$ {$price}" );
				continue;
			}

			// Tamanho sempre; Estampa só quando há duas artes nas costas.
			$axes = array( 'tamanho' => array_keys( $attributes['tamanho']['terms'] ) );
			if ( ! empty( $item['prints'] ) ) {
				$axes['estampa'] = array_keys( $item['prints'] );
			}
			$product_attributes = array();
			$position           = 0;
			foreach ( $axes as $slug => $values ) {
				$attribute = new WC_Product_Attribute();
				$attribute->set_id( $attributes[ $slug ]['id'] );
				$attribute->set_name( $attributes[ $slug ]['taxonomy'] );
				$attribute->set_options( array_map( static fn( string $v ): int => $attributes[ $slug ]['terms'][ $v ], $values ) );
				$attribute->set_position( $position++ );
				$attribute->set_visible( true );
				$attribute->set_variation( true );
				$product_attributes[] = $attribute;
			}
			$product->set_attributes( $product_attributes );
			$product_id = $product->save();

			$variations = array();
			foreach ( $product->get_children() as $child_id ) {
				$child = wc_get_product( $child_id );
				$variations[ implode( '|', $child->get_attributes() ) ] = $child;
			}
			$combinations = array( array() );
			foreach ( $axes as $slug => $values ) {
				$next = array();
				foreach ( $combinations as $combination ) {
					foreach ( $values as $value ) {
						$next[] = $combination + array( $attributes[ $slug ]['taxonomy'] => $value );
					}
				}
				$combinations = $next;
			}
			foreach ( $combinations as $combination ) {
				$variation = $variations[ implode( '|', $combination ) ] ?? new WC_Product_Variation();
				$variation->set_parent_id( $product_id );
				$variation->set_attributes( $combination );
				$variation->set_sku( $item['sku'] . '-' . strtoupper( implode( '-', $combination ) ) );
				$variation->set_regular_price( $price );
				$variation->set_status( 'publish' );
				$variation->set_stock_status( 'instock' );
				$print = $combination['pa_estampa'] ?? null;
				$variation->set_image_id( $print ? (int) $media[ $item['prints'][ $print ] ] : 0 );
				$variation->save();
			}
			WC_Product_Variable::sync( $product_id );
			wc_delete_product_transients( $product_id );
			WP_CLI::log( sprintf( 'produto %s: %d variações, R$ %s', $item['sku'], count( $combinations ), $price ) );
		}
	}
);

// Enquadramento das fotos no card de merch da home (campo "frame" de
// seed/shop/products.json: x/y em % do quadro, zoom). Bloco à parte para não
// reaplicar o catálogo; depois disso quem manda é o editor do produto.
$scorpion_seed(
	'shop-frames',
	1,
	static function (): void {
		$catalog = json_decode( (string) file_get_contents( __DIR__ . '/shop/products.json' ), true );
		foreach ( $catalog['products'] ?? array() as $item ) {
			$product_id = isset( $item['frame'] ) ? wc_get_product_id_by_sku( $item['sku'] ) : 0;
			if ( $product_id ) {
				\Scorpion\Core\Merch_Frame::set( $product_id, $item['frame'] );
				WP_CLI::log( sprintf( 'enquadramento %s: %s', $item['sku'], wp_json_encode( $item['frame'] ) ) );
			}
		}
	}
);

// Compra de teste (só no ambiente local): loja aberta ao público (sem o modo
// "Em breve" do WooCommerce), pagamento offline de teste (gateway "cheque"
// renomeado; os outros desligados) e frete fixo para o Brasil. Valores
// provisórios: gateway e frete reais são as decisões D-01 e D-02 do plano 003.
if ( 'local' === wp_get_environment_type() ) {
	$scorpion_seed(
		'shop-checkout',
		2,
		static function (): void {
			update_option( 'woocommerce_coming_soon', 'no' );
			update_option( 'woocommerce_enable_guest_checkout', 'yes' );
			update_option( 'woocommerce_default_customer_address', 'base' );
			update_option( 'woocommerce_calc_taxes', 'no' );
			update_option( 'woocommerce_ship_to_countries', 'specific' );
			update_option( 'woocommerce_specific_ship_to_countries', array( 'BR' ) );
			update_option( 'woocommerce_allowed_countries', 'specific' );
			update_option( 'woocommerce_specific_allowed_countries', array( 'BR' ) );

			$gateways = array(
				'cheque' => array(
					'enabled'      => 'yes',
					'title'        => 'Pagamento de teste',
					'description'  => 'Ambiente local: o pedido fica aguardando pagamento e nada é cobrado.',
					'instructions' => 'Pedido de teste do ambiente local. Nenhum pagamento foi cobrado.',
				),
				'bacs'   => array( 'enabled' => 'no' ),
				'cod'    => array( 'enabled' => 'no' ),
			);
			foreach ( $gateways as $id => $settings ) {
				$current = get_option( "woocommerce_{$id}_settings", array() );
				update_option( "woocommerce_{$id}_settings", array_merge( is_array( $current ) ? $current : array(), $settings ) );
			}

			$zone = null;
			foreach ( WC_Shipping_Zones::get_zones() as $data ) {
				if ( 'Brasil' === $data['zone_name'] ) {
					$zone = new WC_Shipping_Zone( $data['id'] );
				}
			}
			if ( ! $zone ) {
				$zone = new WC_Shipping_Zone();
				$zone->set_zone_name( 'Brasil' );
				$zone->add_location( 'BR', 'country' );
				$zone->save();
			}
			$flat = null;
			foreach ( $zone->get_shipping_methods() as $method ) {
				if ( 'flat_rate' === $method->id ) {
					$flat = $method;
				}
			}
			$instance = $flat ? $flat->get_instance_id() : $zone->add_shipping_method( 'flat_rate' );
			update_option(
				"woocommerce_flat_rate_{$instance}_settings",
				array(
					'title'      => 'Frete fixo',
					'tax_status' => 'none',
					'cost'       => '20',
				)
			);
			WC_Cache_Helper::get_transient_version( 'shipping', true );
		}
	);
}

// Área do cliente (plano 005): página "Meus pedidos" com o shortcode que mostra
// o acesso por link, a lista e o detalhe dos pedidos. Não é página do
// Elementor; o visual vem de includes/class-customer-area.php e customer.css.
$scorpion_seed(
	'customer-area',
	1,
	static function (): void {
		$slug    = \Scorpion\Core\Customer_Area::PAGE_SLUG;
		$content = '[' . \Scorpion\Core\Customer_Area::SHORTCODE . ']';
		$page    = get_page_by_path( $slug, OBJECT, 'page' );
		$data    = array(
			'post_type'    => 'page',
			'post_status'  => 'publish',
			'post_title'   => 'Meus pedidos',
			'post_name'    => $slug,
			'post_content' => $content,
		);
		if ( $page ) {
			$data['ID'] = $page->ID;
		}
		$page_id = wp_insert_post( $data, true );
		if ( is_wp_error( $page_id ) ) {
			WP_CLI::error( $page_id->get_error_message() );
		}
		update_post_meta( $page_id, '_scorpion_description', 'Acompanhe seus pedidos da loja Scorpion: etapa, previsão de entrega e rastreio.' );
		WP_CLI::log( "página {$slug}: {$page_id}" );
	}
);
