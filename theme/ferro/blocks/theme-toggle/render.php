<?php
/**
 * Theme toggle button.
 *
 * @package ferro
 */
$wrapper = get_block_wrapper_attributes( array( 'class' => 'ferro-toggle' ) );
?>
<button type="button" <?php echo $wrapper; // phpcs:ignore ?> aria-pressed="false" data-cursor="<?php esc_attr_e( 'Тема', 'ferro' ); ?>">
	<span class="screen-reader-text"><?php esc_html_e( 'Сменить тему', 'ferro' ); ?></span>
	<span class="ferro-toggle__drop" aria-hidden="true"></span>
</button>
