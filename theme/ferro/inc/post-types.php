<?php
/**
 * "Project" post type for the studio portfolio (/work/).
 *
 * Project facts (client, year, role, accent colour) are registered post meta
 * and shown in templates through the Block Bindings API, so they are edited
 * right inside the block editor — no ACF, no custom metaboxes.
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	register_post_type( 'ferro_project', array(
		'labels'        => array(
			'name'          => __( 'Проекты', 'ferro' ),
			'singular_name' => __( 'Проект', 'ferro' ),
			'add_new_item'  => __( 'Добавить проект', 'ferro' ),
			'edit_item'     => __( 'Редактировать проект', 'ferro' ),
			'all_items'     => __( 'Все проекты', 'ferro' ),
			'menu_name'     => __( 'Работы', 'ferro' ),
		),
		'public'        => true,
		'show_in_rest'  => true,
		'has_archive'   => 'work',
		'rewrite'       => array( 'slug' => 'work', 'with_front' => false ),
		'menu_icon'     => 'dashicons-art',
		'menu_position' => 5,
		'supports'      => array( 'title', 'editor', 'excerpt', 'thumbnail', 'custom-fields', 'page-attributes', 'revisions' ),
		'template'      => array(
			array( 'core/paragraph', array( 'placeholder' => __( 'Короткая история проекта…', 'ferro' ) ) ),
		),
	) );

	register_taxonomy( 'ferro_discipline', 'ferro_project', array(
		'labels'            => array(
			'name'          => __( 'Дисциплины', 'ferro' ),
			'singular_name' => __( 'Дисциплина', 'ferro' ),
		),
		'hierarchical'      => false,
		'show_in_rest'      => true,
		'show_admin_column' => true,
		'rewrite'           => array( 'slug' => 'discipline' ),
	) );

	$meta = array(
		'ferro_client' => __( 'Клиент', 'ferro' ),
		'ferro_year'   => __( 'Год', 'ferro' ),
		'ferro_role'   => __( 'Что сделали', 'ferro' ),
		'ferro_result' => __( 'Результат', 'ferro' ),
		'ferro_accent' => __( 'Акцентный цвет (hex)', 'ferro' ),
	);
	foreach ( $meta as $key => $label ) {
		register_post_meta( 'ferro_project', $key, array(
			'type'              => 'string',
			'label'             => $label,
			'single'            => true,
			'default'           => '',
			'show_in_rest'      => true,
			'revisions_enabled' => true,
			'sanitize_callback' => 'ferro_accent' === $key ? 'sanitize_hex_color' : 'sanitize_text_field',
			'auth_callback'     => fn() => current_user_can( 'edit_posts' ),
		) );
	}
} );

/**
 * Expose the project accent colour as a CSS custom property on the cards and
 * single view (used by the hover glow and the transition tint).
 */
add_filter( 'render_block_core/post-template', function ( $html, $block ) {
	if ( ! str_contains( $html, 'ferro_project' ) ) {
		return $html;
	}
	return preg_replace_callback( '/<li class="([^"]*?)post-(\d+)([^"]*)"/', function ( $m ) {
		$accent = get_post_meta( (int) $m[2], 'ferro_accent', true );
		$style  = $accent ? ' style="--accent:' . esc_attr( $accent ) . '"' : '';
		return '<li class="' . $m[1] . 'post-' . $m[2] . $m[3] . '"' . $style;
	}, $html );
}, 10, 2 );

add_action( 'wp_head', function () {
	if ( is_singular( 'ferro_project' ) ) {
		$accent = sanitize_hex_color( get_post_meta( get_the_ID(), 'ferro_accent', true ) );
		if ( $accent ) {
			printf( '<style>:root{--accent:%s}</style>', esc_html( $accent ) );
		}
	}
}, 20 );

/**
 * Bound meta paragraphs render nothing when empty; hide their wrapper row.
 */
add_filter( 'render_block_core/group', function ( $html, $block ) {
	if ( str_contains( $block['attrs']['className'] ?? '', 'ferro-fact' ) && '' === trim( wp_strip_all_tags( preg_replace( '/<p class="ferro-fact__label[^>]*>.*?<\/p>/s', '', $html ) ) ) ) {
		return '';
	}
	return $html;
}, 10, 2 );
