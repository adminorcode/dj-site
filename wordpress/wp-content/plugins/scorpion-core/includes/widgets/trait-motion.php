<?php
namespace Scorpion\Core\Widgets;

use Elementor\Controls_Manager;

defined( 'ABSPATH' ) || exit;

/**
 * Opção "Movimento" dos widgets (plano 004). O Elementor põe a classe
 * sc-motion-on no wrapper do widget enquanto ela está ligada; motion.css só
 * anima o que está dentro dessa classe.
 */
trait Motion {

	protected function motion_control(): void {
		$this->start_controls_section( 'motion_section', array( 'label' => 'Movimento' ) );
		$this->add_control(
			'motion',
			array(
				'label'        => 'Animações ao rolar',
				'type'         => Controls_Manager::SWITCHER,
				'label_on'     => 'Sim',
				'label_off'    => 'Não',
				'return_value' => 'on',
				'default'      => 'on',
				'prefix_class' => 'sc-motion-',
				'description'  => 'Desligue para deixar este bloco parado. Quem pede menos movimento no sistema e o editor já veem tudo parado.',
			)
		);
		$this->end_controls_section();
	}
}
