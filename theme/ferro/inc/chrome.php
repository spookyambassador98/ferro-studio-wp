<?php
/**
 * Global "chrome" printed right after <body>: preloader, liquid curtain,
 * cursor, film grain, scroll hairline and shared SVG filters.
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
		<svg class="ferro-preloader__sheet" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0H100V100Q50 100 0 100Z"/></svg>
		<div class="ferro-preloader__inner">
			<p class="ferro-preloader__meta"><span>(<?php esc_html_e( 'жидкая веб-студия', 'ferro' ); ?>)</span><span><?php echo esc_html( gmdate( 'Y' ) ); ?></span></p>
			<p class="ferro-preloader__word">
				<?php foreach ( mb_str_split( $word ) as $ch ) : ?>
					<span class="ferro-mask"><span><?php echo esc_html( $ch ); ?></span></span>
				<?php endforeach; ?>
			</p>
			<p class="ferro-preloader__count"><span class="ferro-preloader__num">000</span><span class="ferro-preloader__bar"><i></i></span></p>
		</div>
	</div>

	<div class="ferro-curtain" aria-hidden="true">
		<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path class="ferro-curtain__a" d="M0 100H100V100Q50 100 0 100Z"/><path class="ferro-curtain__b" d="M0 100H100V100Q50 100 0 100Z"/></svg>
		<p class="ferro-curtain__label"><span class="ferro-mask"><span></span></span></p>
	</div>

	<canvas class="ferro-ambient" aria-hidden="true"></canvas>
	<div class="ferro-preview" aria-hidden="true"><div class="ferro-preview__inner"></div></div>

	<div class="ferro-cursor" aria-hidden="true"><span class="ferro-cursor__blob"></span><span class="ferro-cursor__label"></span></div>
	<div class="ferro-grain" aria-hidden="true"></div>
	<div class="ferro-progress" aria-hidden="true"><i></i></div>

	<svg class="ferro-defs" width="0" height="0" aria-hidden="true" focusable="false">
		<defs>
			<filter id="ferro-goo" x="-20%" y="-50%" width="140%" height="200%">
				<feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/>
				<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g"/>
				<feComposite in="SourceGraphic" in2="g" operator="atop"/>
			</filter>
			<filter id="ferro-ripple" x="-10%" y="-10%" width="120%" height="120%">
				<feTurbulence type="fractalNoise" baseFrequency="0.008 0.02" numOctaves="2" seed="7" result="n"/>
				<feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/>
			</filter>
			<filter id="ferro-melt" x="-20%" y="-20%" width="140%" height="160%">
				<feTurbulence type="fractalNoise" baseFrequency="0.02 0.09" numOctaves="2" seed="3" result="n"/>
				<feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/>
			</filter>
		</defs>
	</svg>
	<?php
}, 1 );
