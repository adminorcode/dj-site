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

// Kit global: paleta do hero cósmico e das seções claras; Arial nas seções,
// como no site Next, e as fontes do hero como tipografias de destaque.
$scorpion_seed(
	'elementor-kit',
	1,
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
			$color( 'primary', 'Primária', '#00E5FF' ),
			$color( 'secondary', 'Secundária', '#AAFF00' ),
			$color( 'text', 'Texto', '#11120F' ),
			$color( 'accent', 'Destaque', '#9D80FF' ),
		);
		$settings['custom_colors'] = array(
			$color( 'scorpion_abyss', 'Abismo (hero)', '#020609' ),
			$color( 'scorpion_space', 'Espaço (hero)', '#050A0E' ),
			$color( 'scorpion_starlight', 'Luz estelar', '#E8F4F8' ),
			$color( 'scorpion_paper', 'Papel', '#F1EFE5' ),
			$color( 'scorpion_acid', 'Ácido (about)', '#CAFF37' ),
			$color( 'scorpion_purple', 'Roxo (booking)', '#9D80FF' ),
			$color( 'scorpion_muted', 'Texto suave', '#5C5D57' ),
		);
		$settings['system_typography'] = array(
			$type( 'primary', 'Títulos', 'Arial', '900' ),
			$type( 'secondary', 'Subtítulos', 'Arial', '700' ),
			$type( 'text', 'Texto', 'Arial', '400' ),
			$type( 'accent', 'Destaque', 'Share Tech Mono', '400' ),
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
		$settings['body_background_color']      = '#F1EFE5';

		update_post_meta( $kit_id, '_elementor_page_settings', $settings );
		if ( class_exists( '\Elementor\Plugin' ) ) {
			\Elementor\Plugin::$instance->files_manager->clear_cache();
		}
	}
);

// Página de teste (só no ambiente local): hero com os textos padrão (os
// mesmos do Next) num contêiner de largura total, modelo Elementor Tela, e um
// título em Orbitron. Usada pelos testes Playwright independentemente da home.
// Pertence aos testes: subir a versão sobrescreve a página.
if ( 'local' === wp_get_environment_type() ) {
	$scorpion_seed(
		'fixture-hero',
		2,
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
}
