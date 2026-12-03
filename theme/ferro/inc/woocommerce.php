<?php
/**
 * WooCommerce integration for "Литейная" — the studio's own store.
 *
 * Store templates are block templates in /templates (archive-product.html,
 * single-product.html, page-cart.html, page-checkout.html …), so every screen
 * of the shop is editable in the Site Editor.
 *
 * Payments for Russia: the demo uses WooCommerce's offline "Direct bank
 * transfer" (счёт для юрлиц). For cards / СБП install the official YooKassa or
 * CloudPayments plugin — both work as regular WooCommerce gateways, no theme
 * changes needed.
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

if ( ! class_exists( 'WooCommerce' ) ) {
	return;
}

// The header already has its own mini-cart: stop WooCommerce from auto-inserting
// the mini-cart / account icons into our navigation (block hooks).
add_filter( 'hooked_block_types', function ( $hooked, $position, $anchor ) {
	if ( 'core/navigation' === $anchor ) {
		$hooked = array_diff( $hooked, array( 'woocommerce/customer-account', 'woocommerce/mini-cart' ) );
	}
	return $hooked;
}, 20, 3 );

/**
 * Product cards: add the cursor label to "add to cart" buttons and links.
 */
add_filter( 'render_block_woocommerce/product-button', function ( $html ) {
	return str_replace( '<button', '<button data-cursor="' . esc_attr__( 'В корзину', 'ferro' ) . '"', $html );
} );
add_filter( 'render_block_woocommerce/product-image', function ( $html ) {
	return preg_replace( '/<a /', '<a data-cursor="' . esc_attr__( 'Смотреть', 'ferro' ) . '" ', $html, 1 );
} );

/**
 * Russian-friendly price formatting is configured in settings by the demo
 * importer (₽ after the number, space thousands, no decimals). Here we only
 * make the currency sign non-breaking so it never wraps away from the number.
 */
add_filter( 'woocommerce_price_format', function ( $format, $pos ) {
	return 'right_space' === $pos ? '%2$s&nbsp;%1$s' : $format;
}, 10, 2 );

/**
 * Digital goods: skip shipping questions entirely.
 */
add_filter( 'woocommerce_cart_needs_shipping_address', '__return_false' );

/**
 * Keep the "Coming soon" mode off for the showcase (it is on by default for
 * fresh WooCommerce installs).
 */
add_filter( 'woocommerce_coming_soon_exclude', '__return_true' );

/**
 * No WooCommerce.com marketplace suggestions / remote calls in wp-admin.
 */
add_filter( 'woocommerce_allow_marketplace_suggestions', '__return_false' );
add_filter( 'woocommerce_admin_features', function ( $features ) {
	return array_values( array_diff( $features, array( 'remote-inbox-notifications', 'marketing', 'remote-free-extensions', 'payment-gateway-suggestions', 'shipping-label-banner' ) ) );
} );

/**
 * Digital goods only: the checkout asks for name, e-mail and (optionally)
 * phone — no postal address. Works for the block checkout via the locale API.
 */
add_filter( 'woocommerce_get_country_locale', function ( $locale ) {
	$hide = array( 'address_1', 'address_2', 'city', 'state', 'postcode', 'company' );
	foreach ( array_keys( WC()->countries->get_countries() ) as $code ) {
		foreach ( $hide as $field ) {
			$locale[ $code ][ $field ]['required'] = false;
			$locale[ $code ][ $field ]['hidden']   = true;
		}
	}
	return $locale;
} );
add_filter( 'woocommerce_get_country_locale_default', function ( $locale ) {
	foreach ( array( 'address_1', 'address_2', 'city', 'state', 'postcode', 'company' ) as $field ) {
		$locale[ $field ]['required'] = false;
		$locale[ $field ]['hidden']   = true;
	}
	return $locale;
} );

/**
 * Fill gaps in the official Russian WooCommerce language pack (strings it
 * ships untranslated, so the cart would show English on a Russian site).
 */
add_filter( 'gettext_woocommerce', function ( $translation, $text ) {
	static $ru = array(
		'Your cart is empty' => 'Корзина пуста',
	);
	if ( $translation === $text && isset( $ru[ $text ] ) && str_starts_with( determine_locale(), 'ru' ) ) {
		return $ru[ $text ];
	}
	return $translation;
}, 10, 2 );
