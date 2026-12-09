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
		3,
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
}

// Mídias do artista (fotos do press kit e quadros dos vídeos de festival) e os
// arquivos do press kit: biografia em TXT e ZIP com foto, biografia e logos.
// Lista e textos alternativos em seed/pages/media.json (`npm run pages:build`).
// IDs em `scorpion_seed_media`; o hash do arquivo de origem em
// `scorpion_seed_media_hash` faz trocar só a mídia cujo arquivo mudou e apaga
// as que saíram da lista (como as fotos provisórias do Unsplash).
$scorpion_seed(
	'media',
	3,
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

		$files = array();
		foreach ( $manifest as $key => $item ) {
			$files[ $key ] = array( $dir . '/' . $item['file'], 'scorpion-' . $item['file'], (string) $item['alt'], md5_file( $dir . '/' . $item['file'] ) );
		}
		$files['biography']     = array( $dir . '/biography.txt', 'scorpion-biography.txt', '', md5_file( $dir . '/biography.txt' ) );
		$kit_hash               = md5( implode( '', array_map( 'md5_file', array_merge( array( $dir . '/press-photo.jpg', $dir . '/biography.txt' ), $logos ) ) ) );
		$files['press-kit-zip'] = array( $tmp . 'scorpion-press-kit.zip', 'scorpion-press-kit.zip', '', $kit_hash );

		foreach ( array_diff( array_keys( $media ), array_keys( $files ) ) as $key ) {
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
	5,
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
	3,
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
		WP_CLI::log( sprintf( 'TranslatePress: %d de %d textos traduzidos para en_US.', count( $rows ), count( $wanted ) ) );
	}
);
