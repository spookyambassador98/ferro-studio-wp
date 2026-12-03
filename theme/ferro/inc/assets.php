<?php
/**
 * Styles and scripts. Every file is local to the theme — no CDN, no Google.
 *
 * Motion layer (assets/js) is plain, readable ES2020 split by responsibility:
 *   core.js        GSAP registration, Lenis smooth wheel scroll, ready-bus
 *   gl.js          tiny WebGL helper + the hero monitor and film-strip shaders
 *   preloader.js   film-leader countdown 3-2-1, counter 000→100, sheet lifts
 *   curtain.js     sheet page transitions, frame → case-cover view transition
 *   type.js        departure-board label scramble
 *   scroll.js      scenes: monitor, edit timeline, film strip, storyboard…
 *   timeline.js    the fixed bottom timeline: timecode, scene markers
 *   interaction.js viewfinder cursor, magnetic buttons, tilt, goo pills, preview
 *   ui.js          theme ink-drop toggle, clock, contact form send-off
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

/**
 * Register vendor + theme scripts.
 */
add_action( 'wp_enqueue_scripts', function () {
	$v   = FERRO_VERSION;
	$uri = FERRO_URI . '/assets';
	$arg = array( 'in_footer' => true, 'strategy' => 'defer' );

	// Vendor (versions pinned in assets/vendor/VERSIONS.md).
	wp_register_script( 'gsap', "$uri/vendor/gsap.min.js", array(), '3.15.1', $arg );
	wp_register_script( 'gsap-scrolltrigger', "$uri/vendor/ScrollTrigger.min.js", array( 'gsap' ), '3.15.1', $arg );
	wp_register_script( 'gsap-splittext', "$uri/vendor/SplitText.min.js", array( 'gsap' ), '3.15.1', $arg );
	wp_register_script( 'gsap-customease', "$uri/vendor/CustomEase.min.js", array( 'gsap' ), '3.15.1', $arg );
	wp_register_script( 'gsap-flip', "$uri/vendor/Flip.min.js", array( 'gsap' ), '3.15.1', $arg );
	wp_register_script( 'lenis', "$uri/vendor/lenis.min.js", array(), '1.3.30', $arg );

	wp_register_script( 'ferro-core', "$uri/js/core.js", array( 'gsap', 'gsap-scrolltrigger', 'gsap-splittext', 'gsap-customease', 'gsap-flip', 'lenis' ), $v, $arg );
	foreach ( array( 'gl', 'preloader', 'curtain', 'type', 'scroll', 'timeline', 'interaction', 'ui' ) as $mod ) {
		wp_register_script( "ferro-$mod", "$uri/js/$mod.js", array( 'ferro-core' ), $v, $arg );
	}
	wp_enqueue_script( 'ferro-app', "$uri/js/app.js", array( 'ferro-gl', 'ferro-preloader', 'ferro-curtain', 'ferro-type', 'ferro-scroll', 'ferro-timeline', 'ferro-interaction', 'ferro-ui' ), $v, $arg );

	wp_add_inline_script( 'ferro-core', 'window.FERRO_CONFIG = ' . wp_json_encode( array(
		'home'     => home_url( '/' ),
		'theme'    => FERRO_URI,
		'isShop'   => function_exists( 'is_woocommerce' ) && ( is_woocommerce() || is_cart() || is_checkout() ),
		'i18n'     => array(
			'view'  => __( 'Смотреть', 'ferro' ),
			'play'  => __( 'Открыть кейс', 'ferro' ),
			'scene' => __( 'Сцена', 'ferro' ),
			'drag'  => __( 'Тяни', 'ferro' ),
			'open'  => __( 'Открыть', 'ferro' ),
			'buy'   => __( 'В корзину', 'ferro' ),
			'sent'  => __( 'Отправлено', 'ferro' ),
		),
	) ) . ';', 'before' );

	wp_enqueue_style( 'ferro', "$uri/css/ferro.css", array(), $v );
	if ( class_exists( 'WooCommerce' ) ) {
		wp_enqueue_style( 'ferro-shop', "$uri/css/shop.css", array( 'ferro' ), $v );
	}
} );

/**
 * Preload the two display subsets used above the fold.
 */
add_action( 'wp_head', function () {
	foreach ( array( 'Unbounded-cyrillic', 'Onest-cyrillic', 'JetBrainsMono-latin' ) as $f ) {
		printf(
			'<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n",
			esc_url( FERRO_URI . "/assets/fonts/$f.woff2" )
		);
	}
}, 1 );

/**
 * WooCommerce styles stay (block cart/checkout need them) but are re-skinned in shop.css.
 */
add_filter( 'woocommerce_enqueue_styles', function ( $styles ) {
	unset( $styles['woocommerce-smallscreen'] );
	return $styles;
} );
