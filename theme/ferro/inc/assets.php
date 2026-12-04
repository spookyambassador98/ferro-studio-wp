<?php
/**
 * Styles and scripts. Every file is local to the theme — no CDN, no Google.
 *
 * Motion layer (assets/js), plain ES2020 split by responsibility:
 *   core.js        GSAP registration, Lenis smooth scroll on gsap.ticker, ready-bus
 *   silk.js        WebGL "silk" backdrop that takes the colour of the current world
 *   worlds.js      sections with is-style-world-* recolour the page while in view
 *   preloader.js   counter 000→100 while a site assembles from layers, sheet lifts
 *   curtain.js     page transitions: a sheet with a curved edge + next page name
 *   reveal.js      lines / letters / words / masks / counters / drawn rules
 *   stack.js       hero "site in section": exploded layers that assemble on scroll
 *   build.js       the «Сборка» scene: brief → blueprint → design → code → launch
 *   works.js       works index: floating cover preview that follows the cursor
 *   interaction.js cursor, magnetic buttons, tilt + glare, header pill indicator
 *   ui.js          theme toggle (ink drop), clock, brief form, mobile menu
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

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
	$mods = array( 'silk', 'worlds', 'preloader', 'curtain', 'reveal', 'stack', 'build', 'works', 'interaction', 'ui' );
	foreach ( $mods as $mod ) {
		wp_register_script( "ferro-$mod", "$uri/js/$mod.js", array( 'ferro-core' ), $v, $arg );
	}
	wp_enqueue_script( 'ferro-app', "$uri/js/app.js", array_map( fn( $m ) => "ferro-$m", $mods ), $v, $arg );

	wp_add_inline_script( 'ferro-core', 'window.FERRO_CONFIG = ' . wp_json_encode( array(
		'home'   => home_url( '/' ),
		'theme'  => FERRO_URI,
		'isShop' => function_exists( 'is_woocommerce' ) && ( is_woocommerce() || is_cart() || is_checkout() ),
		'i18n'   => array(
			'view' => __( 'Открыть', 'ferro' ),
			'case' => __( 'Кейс', 'ferro' ),
			'drag' => __( 'Тяни', 'ferro' ),
			'buy'  => __( 'В корзину', 'ferro' ),
			'home' => __( 'Главная', 'ferro' ),
		),
	) ) . ';', 'before' );

	wp_enqueue_style( 'ferro', "$uri/css/ferro.css", array(), $v );
	if ( class_exists( 'WooCommerce' ) ) {
		wp_enqueue_style( 'ferro-shop', "$uri/css/shop.css", array( 'ferro' ), $v );
	}
} );

/**
 * Preload the fonts used above the fold (Russian text first).
 */
add_action( 'wp_head', function () {
	foreach ( array( 'Geologica-cyrillic', 'Geologica-latin', 'Playfair-italic-cyrillic', 'PlexMono-400-cyrillic' ) as $f ) {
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
