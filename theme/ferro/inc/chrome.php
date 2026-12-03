<?php
/**
 * Global "chrome" printed right after <body>: film-leader preloader, page
 * curtain, the editing timeline, viewfinder cursor, grain and vignette, the
 * index preview and the SVG filter used by the gooey pills.
 *
 * None of it carries content, so it is aria-hidden; the preloader and the
 * curtain are hidden without JS or with prefers-reduced-motion (ferro.css).
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

add_action( 'wp_body_open', function () {
	$word = apply_filters( 'ferro_preloader_word', 'FERRO' );
	?>
	<a class="ferro-skip" href="#main"><?php esc_html_e( 'К содержанию', 'ferro' ); ?></a>

	<div class="ferro-preloader" aria-hidden="true">
		<svg class="ferro-sheet" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 H100 V100 Q50 100 0 100 Z"/></svg>
		<div class="ferro-preloader__inner">
			<p class="ferro-preloader__meta"><b>REC</b><span><?php esc_html_e( 'Плёнка 35 мм · FERRO', 'ferro' ); ?></span><span class="ferro-preloader__tc">00:00:00:00</span></p>
			<div class="ferro-preloader__stage">
				<div class="ferro-leader"><i class="ferro-leader__sweep"></i><i class="ferro-leader__ring"></i><span class="ferro-leader__n">3</span></div>
				<p class="ferro-preloader__word">
					<?php foreach ( mb_str_split( $word ) as $ch ) : ?><span class="ferro-mask"><span><?php echo esc_html( $ch ); ?></span></span><?php endforeach; ?>
				</p>
			</div>
			<p class="ferro-preloader__count"><span class="ferro-preloader__num">000</span><span class="ferro-preloader__bar"><i></i></span><span><?php esc_html_e( 'Заряжаем плёнку', 'ferro' ); ?></span></p>
		</div>
	</div>

	<div class="ferro-curtain" aria-hidden="true">
		<svg class="ferro-sheet" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 100 H100 V100 Q50 100 0 100 Z"/></svg>
		<div class="ferro-curtain__slate">
			<p class="ferro-curtain__meta"><span class="ferro-curtain__clap"><i></i></span><span class="ferro-curtain__scene"><?php esc_html_e( 'Следующая сцена', 'ferro' ); ?></span></p>
			<p class="ferro-curtain__label"><span class="ferro-mask"><span></span></span></p>
		</div>
	</div>

	<div class="ferro-timeline" aria-hidden="true">
		<span class="ferro-timeline__rec"><i></i>REC</span>
		<span class="ferro-timeline__tc">00:00:00:00</span>
		<div class="ferro-timeline__track"><i class="ferro-timeline__fill"></i><i class="ferro-timeline__head"></i></div>
		<span class="ferro-timeline__scene">—</span>
	</div>

	<div class="ferro-preview" aria-hidden="true"><div class="ferro-preview__inner"></div></div>
	<div class="ferro-cursor" aria-hidden="true"><span class="ferro-cursor__frame"></span><span class="ferro-cursor__dot"></span><span class="ferro-cursor__label"></span></div>
	<div class="ferro-vignette" aria-hidden="true"></div>
	<div class="ferro-grain" aria-hidden="true"></div>

	<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
		<filter id="ferro-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter>
	</svg>
	<?php
}, 1 );
