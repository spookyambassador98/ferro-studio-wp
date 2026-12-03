<?php
/**
 * Theme setup: supports, block styles, pattern categories and
 * removal of third-party requests (the site must work fully from Russia,
 * so nothing is loaded from Google, s.w.org or other CDNs).
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

add_action( 'after_setup_theme', function () {
	load_theme_textdomain( 'ferro', FERRO_DIR . '/languages' );

	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'editor-styles' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'woocommerce' );

	add_editor_style( array( 'assets/css/ferro.css', 'assets/css/editor.css' ) );

	add_image_size( 'ferro-cover', 1920, 1200, true );
	add_image_size( 'ferro-card', 1200, 1500, true );
} );

/**
 * Block styles. They are plain CSS classes (is-style-*) that the motion layer
 * picks up, so editors toggle effects from the block sidebar — no code needed.
 */
add_action( 'init', function () {
	$styles = array(
		'core/heading'   => array(
			'ferro-reveal'  => __( 'Reveal: lines rise', 'ferro' ),
			'ferro-chars'   => __( 'Reveal: letters rise', 'ferro' ),
			'ferro-outline' => __( 'Outline', 'ferro' ),
			'ferro-drift'   => __( 'Drifts sideways on scroll', 'ferro' ),
		),
		'core/paragraph' => array(
			'ferro-fill'    => __( 'Develops word by word on scroll', 'ferro' ),
			'ferro-label'   => __( 'Label (mono)', 'ferro' ),
		),
		'core/image'     => array(
			'ferro-liquid'  => __( 'Clip reveal on scroll', 'ferro' ),
			'ferro-parallax' => __( 'Parallax', 'ferro' ),
		),
		'core/button'    => array(
			'ferro-magnet'  => __( 'REC (signal, filled)', 'ferro' ),
			'ferro-ghost'   => __( 'Ghost', 'ferro' ),
		),
		'core/group'     => array(
			'ferro-rule'    => __( 'Hairline top rule', 'ferro' ),
			'ferro-stagger' => __( 'Children reveal in stagger', 'ferro' ),
		),
		'core/post-template' => array(
			'ferro-stack'   => __( 'Stacking cards (sticky)', 'ferro' ),
		),
		'core/separator' => array(
			'ferro-draw'    => __( 'Draws on scroll', 'ferro' ),
		),
	);
	foreach ( $styles as $block => $set ) {
		foreach ( $set as $name => $label ) {
			register_block_style( $block, array( 'name' => $name, 'label' => $label ) );
		}
	}

	register_block_pattern_category( 'ferro', array( 'label' => __( 'FERRO — студия', 'ferro' ) ) );
	register_block_pattern_category( 'ferro-shop', array( 'label' => __( 'FERRO — Литейная', 'ferro' ) ) );
} );

/* ---------------------------------------------------------------------------
 * No third-party requests on the front end (RU availability + performance).
 * ------------------------------------------------------------------------- */

// Emoji script pulls images from s.w.org.
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );
remove_action( 'admin_print_scripts', 'print_emoji_detection_script' );
remove_action( 'admin_print_styles', 'print_emoji_styles' );
add_filter( 'emoji_svg_url', '__return_false' );

// No DNS prefetch to s.w.org.
add_filter( 'wp_resource_hints', function ( $urls, $relation ) {
	if ( 'dns-prefetch' === $relation ) {
		$urls = array_filter( $urls, fn( $u ) => ! str_contains( is_array( $u ) ? ( $u['href'] ?? '' ) : $u, 's.w.org' ) );
	}
	return $urls;
}, 10, 2 );

// Never fall back to Gravatar (unstable in RU) — use a local blank avatar.
add_filter( 'pre_option_show_avatars', '__return_zero' );

// Tidy <head>.
remove_action( 'wp_head', 'wp_generator' );
remove_action( 'wp_head', 'wlwmanifest_link' );
remove_action( 'wp_head', 'rsd_link' );

/**
 * Color scheme bootstrap — runs before first paint so there is no flash.
 * Also flags returning visitors (skip preloader), in-flight page
 * transitions (start with the curtain closed) and arrivals through the
 * frame → case-cover morph (view transition).
 */
add_action( 'wp_head', function () {
	?>
	<meta name="color-scheme" content="dark light">
	<script>
	(function (d, s) {
		var h = d.documentElement, t = null;
		try { t = localStorage.getItem('ferro:theme'); } catch (e) {}
		if (!t) t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
		h.dataset.theme = t;
		h.classList.add('js');
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) { h.classList.add('reduced-motion'); return; }
		try {
			if (s.getItem('ferro:seen')) h.classList.add('is-returning');
			if (s.getItem('ferro:transit')) h.classList.add('is-transit');
			if (s.getItem('ferro:morph')) { h.classList.add('is-morph'); s.removeItem('ferro:morph'); }
		} catch (e) {}
	})(document, sessionStorage);
	</script>
	<?php
}, 0 );
