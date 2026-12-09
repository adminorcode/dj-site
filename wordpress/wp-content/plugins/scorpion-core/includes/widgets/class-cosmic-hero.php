<?php
namespace Scorpion\Core\Widgets;

use Elementor\Controls_Manager;
use Elementor\Widget_Base;
use Scorpion\Core\Plugin;

defined( 'ABSPATH' ) || exit;

/**
 * Hero cósmico do Scorpion. Etapa 2: registro e esqueleto; a composição
 * completa (nebulosa, estrelas, wordmark) entra na etapa 3 do plano 003.
 */
class Cosmic_Hero extends Widget_Base {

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
		return array( 'hero', 'scorpion', 'cosmic', 'banner' );
	}

	public function get_script_depends(): array {
		return array( 'scorpion-cosmic-hero' );
	}

	protected function register_controls(): void {
		$this->start_controls_section( 'content', array( 'label' => 'Conteúdo' ) );
		$this->add_control(
			'title',
			array(
				'label'   => 'Título (h1)',
				'type'    => Controls_Manager::TEXT,
				'default' => 'SCORPION',
			)
		);
		$this->end_controls_section();
	}

	protected function render(): void {
		$settings = $this->get_settings_for_display();
		printf(
			'<header class="scorpion-hero"><h1>%s</h1></header>',
			esc_html( $settings['title'] ?? '' )
		);
	}
}
