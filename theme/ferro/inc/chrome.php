<?php
/**
 * Global "chrome" printed right after <body>: preloader, shutter curtain,
 * cursor, film grain, the column grid overlay and the scroll hairline.
 *
 * None of it carries content, so it is aria-hidden; it is hidden entirely
 * without JS or with prefers-reduced-motion (see ferro.css).
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

add_action( 'wp_body_open', function () {
	$word = apply_filters( 'ferro_preloader_word', 'FERRO' );
	?>
	<a class="ferro-skip" href="#main"><?php esc_html_e( 'К содержанию', 'ferro' ); ?></a>

	<div class="ferro-preloader" aria-hidden="true">
		<div class="ferro-shutters"><i></i><i></i><i></i><i></i><i></i></div>
		<div class="ferro-preloader__inner">
			<p class="ferro-preloader__meta"><span>(<?php esc_html_e( 'веб-студия', 'ferro' ); ?>)</span><span><?php echo esc_html( gmdate( 'Y' ) ); ?></span></p>
			<p class="ferro-preloader__word">
				<?php foreach ( mb_str_split( $word ) as $ch ) : ?>
					<span class="ferro-mask"><span><?php echo esc_html( $ch ); ?></span></span>
				<?php endforeach; ?>
			</p>
			<p class="ferro-preloader__count"><span class="ferro-preloader__num">000</span><span class="ferro-preloader__bar"><i></i></span></p>
		</div>
	</div>

	<div class="ferro-curtain" aria-hidden="true">
		<div class="ferro-shutters"><i></i><i></i><i></i><i></i><i></i></div>
		<p class="ferro-curtain__label"><span class="ferro-mask"><span></span></span></p>
	</div>

	<div class="ferro-grid-lines" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
	<div class="ferro-preview" aria-hidden="true"><div class="ferro-preview__inner"></div></div>

	<div class="ferro-cursor" aria-hidden="true"><span class="ferro-cursor__blob"></span><span class="ferro-cursor__label"></span></div>
	<div class="ferro-grain" aria-hidden="true"></div>
	<div class="ferro-progress" aria-hidden="true"><i></i></div>

	<?php
}, 1 );
