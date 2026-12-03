<?php
/**
 * Studio clock.
 *
 * @package ferro
 */
try {
	$tz = new DateTimeZone( $attributes['tz'] ?? 'Europe/Moscow' );
} catch ( Exception $e ) {
	$tz = wp_timezone();
}
$now     = new DateTime( 'now', $tz );
$wrapper = get_block_wrapper_attributes( array( 'class' => 'ferro-clock', 'data-tz' => $tz->getName() ) );
?>
<p <?php echo $wrapper; // phpcs:ignore ?>><span class="ferro-clock__dot" aria-hidden="true"></span><?php echo esc_html( $attributes['city'] ?? '' ); ?> <time><?php echo esc_html( $now->format( 'H:i' ) ); ?></time></p>
