<?php
/**
 * Giant wordmark; letters are split server-side so they are real text.
 *
 * @package ferro
 */
$text    = $attributes['text'] ?? 'FERRO';
$wrapper = get_block_wrapper_attributes( array( 'class' => 'ferro-wordmark', 'aria-label' => $text, 'role' => 'img' ) );
?>
<div <?php echo $wrapper; // phpcs:ignore ?>>
	<?php foreach ( mb_str_split( $text ) as $ch ) : ?><span class="ferro-wordmark__ch" aria-hidden="true"><?php echo esc_html( $ch ); ?></span><?php endforeach; ?>
</div>
