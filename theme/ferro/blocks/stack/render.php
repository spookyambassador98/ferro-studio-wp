<?php
/**
 * "Site in section": five layers of one web page. Server renders the
 * assembled (flat) state; stack.js explodes it into 3D and assembles it
 * again on scroll. Decorative, so the whole object is aria-hidden.
 *
 * @package ferro
 */
$img     = $attributes['image'] ?: FERRO_URI . '/assets/images/work/halcyon.jpg';
$wrapper = get_block_wrapper_attributes( array( 'class' => 'ferro-stack', 'aria-hidden' => 'true' ) );
$tags    = array( __( 'Сетка', 'ferro' ), __( 'Композиция', 'ferro' ), __( 'Типографика', 'ferro' ), __( 'Фото и WebGL', 'ferro' ), __( 'Интерфейс', 'ferro' ) );
?>
<div <?php echo $wrapper; // phpcs:ignore ?>>
	<div class="ferro-stack__scene">
		<div class="ferro-stack__rig">
			<div class="ferro-stack__layer is-grid" data-tag="<?php echo esc_attr( '01 · ' . $tags[0] ); ?>">
				<svg viewBox="0 0 160 100" preserveAspectRatio="none">
					<?php for ( $i = 1; $i < 12; $i++ ) : ?><line x1="<?php echo esc_attr( 8 + $i * 12 ); ?>" y1="0" x2="<?php echo esc_attr( 8 + $i * 12 ); ?>" y2="100"/><?php endfor; ?>
					<?php for ( $i = 1; $i < 10; $i++ ) : ?><line class="h" x1="0" y1="<?php echo esc_attr( $i * 10 ); ?>" x2="160" y2="<?php echo esc_attr( $i * 10 ); ?>"/><?php endfor; ?>
					<rect class="m" x="8" y="6" width="144" height="88"/>
				</svg>
			</div>
			<div class="ferro-stack__layer is-blocks" data-tag="<?php echo esc_attr( '02 · ' . $tags[1] ); ?>">
				<i class="b-nav"></i><i class="b-hero"></i><i class="b-side"></i><i class="b-c1"></i><i class="b-c2"></i><i class="b-c3"></i>
			</div>
			<div class="ferro-stack__layer is-type" data-tag="<?php echo esc_attr( '03 · ' . $tags[2] ); ?>">
				<b class="t-brand"><?php echo esc_html( $attributes['brand'] ); ?></b>
				<em class="t-serif"><?php esc_html_e( 'частный банк', 'ferro' ); ?></em>
				<span class="t-l"></span><span class="t-l"></span><span class="t-l s"></span>
			</div>
			<div class="ferro-stack__layer is-photo" data-tag="<?php echo esc_attr( '04 · ' . $tags[3] ); ?>">
				<span class="p-img" style="background-image:url('<?php echo esc_url( $img ); ?>')"></span>
			</div>
			<div class="ferro-stack__layer is-ui" data-tag="<?php echo esc_attr( '05 · ' . $tags[4] ); ?>">
				<span class="u-bar"><i></i><i></i><i></i><span class="u-url"><?php echo esc_html( $attributes['domain'] ); ?></span></span>
				<span class="u-btn"><?php echo esc_html( $attributes['button'] ); ?></span>
				<span class="u-toast"><i>✓</i><?php echo esc_html( $attributes['toast'] ); ?></span>
				<svg class="u-cursor" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L10 19z"/></svg>
			</div>
		</div>
	</div>
</div>
