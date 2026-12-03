<?php
/**
 * FERRO theme bootstrap.
 *
 * Everything is split into small, single-purpose files in /inc so a WordPress
 * developer can find any behaviour in seconds.
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

define( 'FERRO_VERSION', wp_get_theme( get_template() )->get( 'Version' ) );
define( 'FERRO_DIR', get_template_directory() );
define( 'FERRO_URI', get_template_directory_uri() );

foreach ( array(
	'setup',        // Theme supports, block styles, pattern categories, cleanup.
	'post-types',   // "Project" (work) custom post type + meta.
	'assets',       // Front-end + editor CSS/JS, vendor libs (all self-hosted).
	'chrome',       // Global UI injected after <body>: preloader, curtain, cursor, grain.
	'blocks',       // Registers custom blocks from /blocks (no build step).
	'contact',      // Contact form handler (admin-post, nonce, wp_mail).
	'woocommerce',  // WooCommerce integration ("Литейная" store).
	'demo-content', // `wp ferro seed` + Appearance → FERRO demo importer.
) as $ferro_file ) {
	require_once FERRO_DIR . '/inc/' . $ferro_file . '.php';
}
