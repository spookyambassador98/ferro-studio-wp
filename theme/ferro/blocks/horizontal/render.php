<?php
/**
 * Horizontal strip (native swipe / drag, no pinning). $content = panels.
 *
 * @package ferro
 */
$wrapper = get_block_wrapper_attributes( array( 'class' => 'ferro-hscroll' ) );
?>
<section <?php echo $wrapper; // phpcs:ignore ?>>
	<div class="ferro-hscroll__track"><?php echo $content; // phpcs:ignore ?></div>
	<div class="ferro-hscroll__meter" aria-hidden="true"><i></i></div>
</section>
