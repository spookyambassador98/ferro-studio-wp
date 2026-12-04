<?php
/**
 * Global "chrome" printed right after <body>: the silk backdrop canvas,
 * preloader, page curtain, cursor, grain and the scroll progress hairline.
 *
 * None of it carries content, so it is aria-hidden; the preloader and the
 * curtain are hidden without JS and with prefers-reduced-motion (ferro.css).
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

add_action( 'wp_body_open', function () {
	$word = apply_filters( 'ferro_preloader_word', 'FERRO' );
	?>
	<a class="ferro-skip" href="#main"><?php esc_html_e( 'К содержанию', 'ferro' ); ?></a>

	<div class="ferro-backdrop" aria-hidden="true"><canvas class="ferro-silk"></canvas></div>

	<div class="ferro-preloader" aria-hidden="true">
		<div class="ferro-preloader__top">
			<span><?php esc_html_e( '(00) Сборка', 'ferro' ); ?></span>
			<span><?php esc_html_e( 'Веб-студия · Москва', 'ferro' ); ?></span>
		</div>
		<div class="ferro-preloader__kit">
			<i></i><i></i><i></i><i></i>
		</div>
		<p class="ferro-preloader__word"><?php foreach ( mb_str_split( $word ) as $ch ) : ?><span class="ferro-mask"><span><?php echo esc_html( $ch ); ?></span></span><?php endforeach; ?><em class="ferro-mask"><span><?php esc_html_e( 'studio', 'ferro' ); ?></span></em></p>
		<div class="ferro-preloader__bottom">
			<span class="ferro-preloader__num">000</span>
			<span class="ferro-preloader__bar"><i></i></span>
			<span class="ferro-preloader__step"><?php esc_html_e( 'Собираем сайт', 'ferro' ); ?></span>
		</div>
	</div>

	<div class="ferro-curtain" aria-hidden="true">
		<svg class="ferro-curtain__sheet" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 100 L100 100 L100 100 Q50 100 0 100 Z"/></svg>
		<p class="ferro-curtain__label"><span class="ferro-curtain__k"><?php esc_html_e( 'Дальше', 'ferro' ); ?></span><em class="ferro-mask"><span></span></em></p>
	</div>

	<div class="ferro-progress" aria-hidden="true"><i></i></div>
	<div class="ferro-cursor" aria-hidden="true"><span class="ferro-cursor__dot"></span><span class="ferro-cursor__label"></span></div>
	<div class="ferro-grain" aria-hidden="true"></div>
	<?php
}, 1 );
