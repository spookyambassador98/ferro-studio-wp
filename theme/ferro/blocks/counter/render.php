<?php
/**
 * Counter. Server renders the final number (readable without JS).
 *
 * @package ferro
 */
$value   = (float) ( $attributes['value'] ?? 0 );
$decimal = floor( $value ) != $value ? 1 : 0;
$wrapper = get_block_wrapper_attributes( array( 'class' => 'ferro-counter' ) );
?>
<div <?php echo $wrapper; // phpcs:ignore ?>>
	<p class="ferro-counter__num"><?php echo esc_html( $attributes['prefix'] ?? '' ); ?><span data-count="<?php echo esc_attr( $value ); ?>" data-decimals="<?php echo (int) $decimal; ?>"><?php echo esc_html( number_format( $value, $decimal, ',', ' ' ) ); ?></span><sup><?php echo esc_html( $attributes['suffix'] ?? '' ); ?></sup></p>
	<p class="ferro-counter__label"><?php echo esc_html( $attributes['label'] ?? '' ); ?></p>
</div>
