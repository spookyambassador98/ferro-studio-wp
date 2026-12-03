<?php
/**
 * Demo content importer.
 *
 *   wp ferro seed            — via WP-CLI (used by the Playground blueprint / wp-env)
 *   Appearance → FERRO demo  — one button in wp-admin
 *
 * Idempotent: re-running updates existing items (matched by slug) instead of
 * duplicating them.
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

/**
 * Copy a theme image into the media library once and return its ID.
 */
function ferro_demo_image( $rel ) {
	$existing = get_posts( array(
		'post_type'   => 'attachment',
		'post_status' => 'inherit',
		'meta_key'    => '_ferro_demo_src', // phpcs:ignore
		'meta_value'  => $rel, // phpcs:ignore
		'numberposts' => 1,
		'fields'      => 'ids',
	) );
	if ( $existing ) {
		return (int) $existing[0];
	}
	require_once ABSPATH . 'wp-admin/includes/image.php';
	$src    = FERRO_DIR . '/assets/images/' . $rel;
	$upload = wp_upload_bits( basename( $src ), null, file_get_contents( $src ) ); // phpcs:ignore
	if ( ! empty( $upload['error'] ) ) {
		return 0;
	}
	$id = wp_insert_attachment( array(
		'post_mime_type' => 'image/jpeg',
		'post_title'     => pathinfo( $src, PATHINFO_FILENAME ),
		'post_status'    => 'inherit',
	), $upload['file'] );
	wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $upload['file'] ) );
	update_post_meta( $id, '_ferro_demo_src', $rel );
	return $id;
}

/**
 * Create or update a post matched by slug.
 */
function ferro_demo_upsert( $args ) {
	// Not get_page_by_path(): it also matches attachments, so a cover image
	// named like the project would be turned into the project post.
	$found = get_posts( array(
		'post_type'   => $args['post_type'],
		'name'        => $args['post_name'],
		'post_status' => 'any',
		'numberposts' => 1,
		'fields'      => 'ids',
	) );
	if ( $found ) {
		$args['ID'] = $found[0];
	}
	$args['post_status'] = 'publish';
	return wp_insert_post( wp_slash( $args ) );
}

function ferro_demo_pattern( $slug ) {
	ob_start();
	include FERRO_DIR . "/patterns/$slug.php";
	return trim( preg_replace( '/^<\?php.*?\?>\s*/s', '', ob_get_clean() ) );
}

function ferro_seed_demo() {
	$log = array();

	// Basics.
	update_option( 'blogname', 'FERRO' );
	update_option( 'blogdescription', 'Веб-студия: сайты и магазины на WordPress' );
	update_option( 'permalink_structure', '/%postname%/' );
	update_option( 'timezone_string', 'Europe/Moscow' );
	// Russian admin + WooCommerce strings (language packs are installed by the blueprint / `wp language`).
	if ( in_array( 'ru_RU', get_available_languages(), true ) ) {
		update_option( 'WPLANG', 'ru_RU' );
	}

	/* ---------------- Projects ---------------- */
	$projects = array(
		array( 'halcyon', 'Halcyon Bank', 'Финтех', 'Private banking, который ощущается как часы ручной работы: живой счёт, кольца доходности на WebGL и онбординг за 90 секунд.', 'Halcyon Bank', '2026', 'Концепт, дизайн-система, WebGL, WordPress', 'Awwwards SOTD, +38% заявок', '#3B5BFF', array( 'Бренд-сайт', 'WebGL' ) ),
		array( 'mono', 'Mono Records', 'Музыка', 'Сайт лейбла как проигрыватель: пластинка вращается со скоростью скролла, релизы листаются как конверты.', 'Mono Records', '2026', 'Арт-дирекшн, моушн, WooCommerce-мерч', 'CSSDA WOTD, мерч sold out за 3 дня', '#E8FF3A', array( 'E-commerce', 'Моушн' ) ),
		array( 'tessera', 'Tessera', 'Архитектура', 'Портфолио архитектурного бюро, собранное из плиток: каждый проект — мозаика, которая собирается по мере скролла.', 'Tessera Architects', '2025', 'Концепт, дизайн, блочная тема', 'FWA of the Day', '#C9B79C', array( 'Бренд-сайт' ) ),
		array( 'kinetik', 'Kinetik', 'Спорт', 'Магазин беговых кроссовок, где всё бежит: скорость анимаций зависит от темпа, который выбрал покупатель.', 'Kinetik Run Club', '2025', 'E-commerce, WooCommerce, 1С', '+64% конверсия в корзину', '#FF3B6B', array( 'E-commerce', 'Моушн' ) ),
		array( 'noir', 'Noir Atelier', 'Мода', 'Тихий кутюр: чёрная сцена, свет как в примерочной и переходы, похожие на движение ткани.', 'Noir Atelier', '2024', 'Арт-дирекшн, фото-гайд, WordPress', 'Awwwards Honorable Mention', '#E9E4DA', array( 'Бренд-сайт' ) ),
		array( 'ostrov', 'Остров', 'Гостеприимство', 'Эко-отель в Карелии: топографические линии ведут от карты к номерам, а бронирование занимает один экран.', 'Остров', '2024', 'Концепт, бронирование, WordPress', 'Золото Рейтинга Рунета', '#7FB069', array( 'Бронирование', 'WebGL' ) ),
	);
	foreach ( $projects as $i => $p ) {
		list( $slug, $title, $sector, $lead, $client, $year, $role, $result, $accent, $terms ) = $p;
		$cover   = ferro_demo_image( "work/$slug.jpg" );
		$screens = ferro_demo_image( "work/$slug-screens.jpg" );
		$content = '<!-- wp:paragraph {"className":"ferro-project__lead"} --><p class="ferro-project__lead">Задача — ' . esc_html( mb_strtolower( $sector ) ) . ' без компромиссов: сайт, который выглядит как презентация, а правится как обычный WordPress. Итог — ' . esc_html( $result ) . '.</p><!-- /wp:paragraph -->'
			. "\n\n" . '<!-- wp:paragraph --><p>Мы начали с одного вопроса: как должен ощущаться ' . esc_html( $title ) . ' в руке? Ответ стал концептом, концепт — дизайн-системой, а система — блочной темой, которую команда клиента редактирует без нас.</p><!-- /wp:paragraph -->'
			. "\n\n" . '<!-- wp:image {"id":' . $screens . ',"sizeSlug":"full","align":"wide","className":"is-style-ferro-reveal"} --><figure class="wp-block-image alignwide size-full is-style-ferro-reveal"><img src="' . esc_url( wp_get_attachment_url( $screens ) ) . '" alt="' . esc_attr( $title ) . ' — экраны" class="wp-image-' . $screens . '"/></figure><!-- /wp:image -->'
			. "\n\n" . '<!-- wp:quote --><blockquote class="wp-block-quote"><!-- wp:paragraph --><p>Это первый сайт, который мы правим сами — и он всё ещё выглядит как на презентации.</p><!-- /wp:paragraph --><cite>' . esc_html( $client ) . '</cite></blockquote><!-- /wp:quote -->'
			. "\n\n" . '<!-- wp:paragraph --><p>Сайт собран на WordPress: свои Gutenberg-блоки, theme.json, анимации на GSAP и шейдеры, которые засыпают вне экрана. Lighthouse — 96 на десктопе.</p><!-- /wp:paragraph -->';
		$id = ferro_demo_upsert( array(
			'post_type'    => 'ferro_project',
			'post_name'    => $slug,
			'post_title'   => $title,
			'post_excerpt' => $lead,
			'post_content' => $content,
			'menu_order'   => $i,
		) );
		set_post_thumbnail( $id, $cover );
		foreach ( array( 'ferro_client' => $client, 'ferro_year' => $year, 'ferro_role' => $role, 'ferro_result' => $result, 'ferro_accent' => $accent ) as $k => $v ) {
			update_post_meta( $id, $k, $v );
		}
		$term_ids = array();
		foreach ( $terms as $term ) {
			$slugs = array( 'Бренд-сайт' => 'brand', 'E-commerce' => 'ecommerce', 'Моушн' => 'motion', 'WebGL' => 'webgl', 'Бронирование' => 'booking' );
			$t     = term_exists( $slugs[ $term ], 'ferro_discipline' ) ?: wp_insert_term( $term, 'ferro_discipline', array( 'slug' => $slugs[ $term ] ) );
			$term_ids[] = (int) ( is_array( $t ) ? $t['term_id'] : $t );
		}
		wp_set_object_terms( $id, $term_ids, 'ferro_discipline' );
		if ( ! $cover ) {
			error_log( "[ferro] no cover for $slug" );
		}
	}
	$log[] = count( $projects ) . ' projects';

	/* ---------------- Pages ---------------- */
	$studio  = ferro_demo_upsert( array( 'post_type' => 'page', 'post_name' => 'studio', 'post_title' => 'Студия', 'post_content' => ferro_demo_pattern( 'page-studio' ) ) );
	$contact = ferro_demo_upsert( array( 'post_type' => 'page', 'post_name' => 'contact', 'post_title' => 'Контакты', 'post_content' => ferro_demo_pattern( 'page-contact' ) ) );
	update_post_meta( $studio, '_wp_page_template', 'page-wide' );
	update_post_meta( $contact, '_wp_page_template', 'page-wide' );
	$log[] = 'pages';

	/* ---------------- WooCommerce: "Литейная" ---------------- */
	if ( class_exists( 'WooCommerce' ) ) {
		$settings = array(
			'woocommerce_currency'               => 'RUB',
			'woocommerce_currency_pos'           => 'right_space',
			'woocommerce_price_thousand_sep'     => ' ',
			'woocommerce_price_decimal_sep'      => ',',
			'woocommerce_price_num_decimals'     => '0',
			'woocommerce_default_country'        => 'RU',
			'woocommerce_store_city'             => 'Москва',
			'woocommerce_coming_soon'            => 'no',
			'woocommerce_store_pages_only'       => 'no',
			'woocommerce_calc_taxes'             => 'no',
			'woocommerce_enable_guest_checkout'  => 'yes',
			'woocommerce_enable_reviews'         => 'no',
			'woocommerce_allow_tracking'         => 'no',
			'woocommerce_show_marketplace_suggestions' => 'no',
			'woocommerce_task_list_hidden'       => 'yes',
			'woocommerce_onboarding_profile'     => array( 'skipped' => true ),
		);
		foreach ( $settings as $k => $v ) {
			update_option( $k, $v );
		}
		// Offline "invoice" gateway — works in RU without any external service.
		update_option( 'woocommerce_bacs_settings', array(
			'enabled'      => 'yes',
			'title'        => 'Счёт для юрлиц / перевод по СБП',
			'description'  => 'Пришлём счёт на почту. После оплаты товары появятся в личном кабинете.',
			'instructions' => 'Реквизиты и QR для СБП — в письме с заказом.',
		) );
		update_option( 'woocommerce_cod_settings', array( 'enabled' => 'no' ) );

		// Shop page → "Литейная" at /foundry/.
		$shop_id = wc_get_page_id( 'shop' );
		if ( $shop_id <= 0 ) {
			WC_Install::create_pages();
			$shop_id = wc_get_page_id( 'shop' );
		}
		wp_update_post( array( 'ID' => $shop_id, 'post_title' => 'Литейная', 'post_name' => 'foundry' ) );
		foreach ( array( 'cart' => 'Корзина', 'checkout' => 'Оплата', 'myaccount' => 'Кабинет' ) as $page => $title ) {
			$pid = wc_get_page_id( $page );
			if ( $pid > 0 ) {
				wp_update_post( array( 'ID' => $pid, 'post_title' => $title ) );
			}
		}

		$cats = array();
		foreach ( array( 'themes' => 'Темы', 'motion' => 'Моушн-киты', 'ui' => 'UI-киты' ) as $slug => $name ) {
			$t            = term_exists( $slug, 'product_cat' ) ?: wp_insert_term( $name, 'product_cat', array( 'slug' => $slug ) );
			$cats[ $slug ] = (int) ( is_array( $t ) ? $t['term_id'] : $t );
		}

		$products = array(
			array( 'monolith', 'Monolith', 'themes', 7900, null, 'Блочная тема для брендов и студий: огромная типографика, переходы-шторки и 40 паттернов. Всё редактируется в Gutenberg.' ),
			array( 'liquid-motion', 'Liquid Motion Kit', 'motion', 4900, 3900, 'GSAP-хореография в одном файле: 24 пресета скролла, SplitText-появления, смена слов и бегущие строки.' ),
			array( 'ferro-ui', 'Ferro UI Kit', 'ui', 3500, null, 'Figma-кит на 300 компонентов, связанный с theme.json: токены, сетки, тёмная и светлая тема.' ),
			array( 'magnet-cursor', 'Magnet Cursor', 'motion', 1900, null, 'Физический курсор с инерцией, магнитные кнопки и контекстные подписи. 3 КБ, без зависимостей.' ),
			array( 'ink-transitions', 'Ink Transitions', 'motion', 2900, null, 'Переходы между страницами WordPress: шторки-колонны, маски и заливка цветом с подписью следующей страницы.' ),
			array( 'studio-starter', 'Studio Starter', 'themes', 12900, null, 'Эта самая тема FERRO: студийный сайт + магазин на WooCommerce. Прелоадер, переходы-шторки, все блоки.' ),
		);
		$images = array( 'monolith' => 'monolith', 'liquid-motion' => 'motion', 'ferro-ui' => 'uikit', 'magnet-cursor' => 'cursor', 'ink-transitions' => 'ink', 'studio-starter' => 'starter' );
		foreach ( $products as $i => $p ) {
			list( $slug, $name, $cat, $price, $sale, $short ) = $p;
			$pid     = wc_get_product_id_by_sku( 'FERRO-' . strtoupper( $slug ) );
			$product = $pid ? wc_get_product( $pid ) : new WC_Product_Simple();
			$product->set_name( $name );
			$product->set_slug( $slug );
			$product->set_sku( 'FERRO-' . strtoupper( $slug ) );
			$product->set_regular_price( (string) $price );
			$product->set_sale_price( $sale ? (string) $sale : '' );
			$product->set_short_description( $short );
			$product->set_description( '<h3>Что внутри</h3><ul><li>Исходники и документация на русском</li><li>Совместимость с WordPress 6.6+ и WooCommerce 9+</li><li>Лицензия на неограниченное число собственных проектов</li><li>Поддержка в Telegram 12 месяцев</li></ul><p>Используем этот инструмент сами — в каждом проекте студии с 2024 года.</p>' );
			$product->set_virtual( true );
			$product->set_downloadable( true );
			$product->set_menu_order( $i );
			$product->set_category_ids( array( $cats[ $cat ] ) );
			// One shared tag so «Из той же Литейной» always has neighbours to show.
			$tag = term_exists( 'ferro', 'product_tag' ) ?: wp_insert_term( 'FERRO', 'product_tag', array( 'slug' => 'ferro' ) );
			if ( ! is_wp_error( $tag ) ) {
				$product->set_tag_ids( array( (int) $tag['term_id'] ) );
			}
			$product->set_image_id( ferro_demo_image( 'foundry/' . $images[ $slug ] . '.jpg' ) );
			$product->set_status( 'publish' );
			$product->save();
		}
		$log[] = count( $products ) . ' products';
	}

	update_option( 'ferro_demo_seeded', class_exists( 'WooCommerce' ) ? 'full' : 'site' );
	flush_rewrite_rules();
	return $log;
}

if ( defined( 'WP_CLI' ) && WP_CLI ) {
	WP_CLI::add_command( 'ferro seed', function () {
		WP_CLI::success( 'Seeded: ' . implode( ', ', ferro_seed_demo() ) );
	} );
}

/**
 * Appearance → FERRO demo.
 */
add_action( 'admin_menu', function () {
	add_theme_page( 'FERRO demo', 'FERRO demo', 'manage_options', 'ferro-demo', function () {
		$done = null;
		if ( isset( $_POST['ferro_seed'] ) && check_admin_referer( 'ferro_seed' ) ) {
			$done = ferro_seed_demo();
		}
		echo '<div class="wrap"><h1>FERRO — демо-контент</h1>';
		if ( $done ) {
			echo '<div class="notice notice-success"><p>Готово: ' . esc_html( implode( ', ', $done ) ) . '</p></div>';
		}
		echo '<p>Создаёт 6 проектов, страницы «Студия» и «Контакты», магазин «Литейная» с 6 товарами и настраивает WooCommerce под рубли. Повторный запуск ничего не дублирует.</p>';
		if ( ! class_exists( 'WooCommerce' ) ) {
			echo '<div class="notice notice-warning inline"><p>WooCommerce не активен — магазин не будет создан. <a href="' . esc_url( ferro_woo_install_url() ) . '">Установить WooCommerce</a>, затем вернуться сюда.</p></div>';
		}
		echo '<form method="post">';
		wp_nonce_field( 'ferro_seed' );
		submit_button( 'Импортировать демо', 'primary', 'ferro_seed' );
		echo '</form></div>';
	} );
} );

/**
 * Link to the standard "Add plugin" screen, pre-searched for WooCommerce.
 */
function ferro_woo_install_url() {
	return admin_url( 'plugin-install.php?s=woocommerce&tab=search&type=term' );
}

/**
 * Setup hints after the theme is activated: 1) install WooCommerce, 2) import the demo.
 * Plain admin notices — they disappear by themselves once each step is done.
 */
add_action( 'admin_notices', function () {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$screen = get_current_screen();
	if ( $screen && 'appearance_page_ferro-demo' === $screen->id ) {
		return;
	}
	$seeded = get_option( 'ferro_demo_seeded' );
	$woo    = class_exists( 'WooCommerce' );
	if ( $woo && 'full' === $seeded ) {
		return;
	}
	echo '<div class="notice notice-info"><p><strong>Тема FERRO:</strong> ';
	if ( ! $woo ) {
		echo 'для магазина «Литейная» нужен бесплатный плагин WooCommerce. <a class="button button-primary" href="' . esc_url( ferro_woo_install_url() ) . '">Установить WooCommerce</a>';
		if ( ! $seeded ) {
			echo ' &nbsp;или <a href="' . esc_url( admin_url( 'themes.php?page=ferro-demo' ) ) . '">импортировать демо без магазина</a>';
		}
	} else {
		echo 'остался один шаг — наполнить сайт демо-контентом. <a class="button button-primary" href="' . esc_url( admin_url( 'themes.php?page=ferro-demo' ) ) . '">Импортировать демо</a>';
	}
	echo '</p></div>';
} );
