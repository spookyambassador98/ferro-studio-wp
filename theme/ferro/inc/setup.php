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

	add_editor_style( array( 'assets/css/ferro.css', 'assets/css/shop.css', 'assets/css/editor.css' ) );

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
			'ferro-lines' => __( 'Появление: строки', 'ferro' ),
			'ferro-chars' => __( 'Появление: буквы', 'ferro' ),
		),
		'core/paragraph' => array(
			'ferro-label'   => __( 'Метка (моно)', 'ferro' ),
			'ferro-develop' => __( 'Проявляется по словам при скролле', 'ferro' ),
			'ferro-shout'   => __( 'Слова влетают при скролле', 'ferro' ),
		),
		'core/image'     => array(
			'ferro-reveal'   => __( 'Раскрытие маской', 'ferro' ),
			'ferro-parallax' => __( 'Параллакс', 'ferro' ),
		),
		'core/button'    => array(
			'ferro-signal' => __( 'Сигнал (кобальт)', 'ferro' ),
			'ferro-ghost'  => __( 'Контур', 'ferro' ),
		),
		'core/group'     => array(
			'world-paper'     => __( 'Мир: бумага', 'ferro' ),
			'world-blueprint' => __( 'Мир: чертёж', 'ferro' ),
			'world-ink'       => __( 'Мир: тушь (тёмный)', 'ferro' ),
			'world-cobalt'    => __( 'Мир: кобальт', 'ferro' ),
			'ferro-stagger'   => __( 'Дети появляются по очереди', 'ferro' ),
		),
		'core/separator' => array(
			'ferro-draw' => __( 'Рисуется при скролле', 'ferro' ),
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
 * Also flags in-flight page transitions (the new page starts under the closed curtain).
 */
add_action( 'wp_head', function () {
	?>
	<meta name="color-scheme" content="dark light">
	<script>
	(function (d) {
		var h = d.documentElement, t = null;
		try { t = localStorage.getItem('ferro:theme'); } catch (e) {}
		if (t !== 'dark') t = 'light'; // light is the designed default; dark is opt-in
		h.dataset.theme = t;
		h.classList.add('js');
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) { h.classList.add('reduced-motion'); return; }
		var seen = /ferro-seen/.test(window.name || '');
		try { if (sessionStorage.getItem('ferro:transit')) h.classList.add('is-transit'); } catch (e) {}
		if (seen) h.classList.add('is-returning');
		else try { window.name = ((window.name || '') + ' ferro-seen').trim(); } catch (e) {}
	})(document);
	</script>
	<?php
}, 0 );
