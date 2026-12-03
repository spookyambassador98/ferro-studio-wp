<?php
/**
 * Velocity marquee.
 *
 * @package ferro
 */
$items = array_filter( array_map( 'trim', preg_split( '/[·|\n]/u', $attributes['items'] ?? '' ) ) );
if ( ! $items ) {
	return;
}
$wrapper = get_block_wrapper_attributes( array(
	'class'      => 'ferro-marquee' . ( ! empty( $attributes['outline'] ) ? ' has-outline' : '' ),
	'data-speed' => (string) floatval( $attributes['speed'] ?? 1 ),
) );
$row = '';
foreach ( $items as $i => $item ) {
	$row .= '<span class="ferro-marquee__item">' . esc_html( $item ) . '</span><span class="ferro-marquee__sep" aria-hidden="true">✱</span>';
}
?>
<div <?php echo $wrapper; // phpcs:ignore ?>>
	<p class="screen-reader-text"><?php echo esc_html( implode( ', ', $items ) ); ?></p>
	<div class="ferro-marquee__track" aria-hidden="true">
		<div class="ferro-marquee__row"><?php echo $row; // phpcs:ignore ?></div>
		<div class="ferro-marquee__row"><?php echo $row; // phpcs:ignore ?></div>
	</div>
</div>
