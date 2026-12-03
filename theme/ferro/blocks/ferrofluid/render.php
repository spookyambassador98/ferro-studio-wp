<?php
/**
 * Ferrofluid stage. $content = inner blocks.
 *
 * @package ferro
 */
$classes = 'ferro-fluid' . ( ! empty( $attributes['tall'] ) ? ' is-tall' : '' );
$wrapper = get_block_wrapper_attributes( array(
	'class'           => $classes,
	'data-intensity'  => (string) floatval( $attributes['intensity'] ?? 1 ),
) );
?>
<section <?php echo $wrapper; // phpcs:ignore ?>>
	<div class="ferro-fluid__poster" aria-hidden="true"></div>
	<canvas class="ferro-fluid__canvas" aria-hidden="true"></canvas>
	<div class="ferro-fluid__content"><?php echo $content; // phpcs:ignore ?></div>
	<p class="ferro-fluid__hint" aria-hidden="true"><span><?php esc_html_e( 'Подвигай курсором — это магнит', 'ferro' ); ?></span><span class="ferro-fluid__scroll"><?php esc_html_e( 'Скролл', 'ferro' ); ?> ↓</span></p>
</section>
