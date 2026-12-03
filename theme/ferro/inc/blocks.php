<?php
/**
 * Custom blocks. Each lives in /blocks/<name>/ with block.json, an editor
 * script (plain JS, no build step required) and a PHP render template.
 * Front-end styles for all of them live in assets/css/ferro.css.
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	foreach ( glob( FERRO_DIR . '/blocks/*/block.json' ) as $file ) {
		register_block_type( dirname( $file ) );
	}
} );

add_filter( 'block_categories_all', function ( $cats ) {
	array_unshift( $cats, array( 'slug' => 'ferro', 'title' => 'FERRO', 'icon' => null ) );
	return $cats;
} );
