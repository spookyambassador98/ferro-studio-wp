<?php
/**
 * Contact form handler for the ferro/contact-form block.
 *
 * No reCAPTCHA (blocked / unreliable in RU): spam is filtered by a honeypot
 * field and a minimum fill time. Works with and without JS:
 * - JS: fetch() with Accept: application/json → JSON answer, "send-off" animation.
 * - No JS: classic POST → redirect back with ?sent=1.
 *
 * @package ferro
 */

defined( 'ABSPATH' ) || exit;

add_action( 'admin_post_nopriv_ferro_contact', 'ferro_handle_contact' );
add_action( 'admin_post_ferro_contact', 'ferro_handle_contact' );

function ferro_handle_contact() {
	$wants_json = str_contains( $_SERVER['HTTP_ACCEPT'] ?? '', 'application/json' );
	$back       = wp_get_referer() ?: home_url( '/' );

	$fail = function ( $msg, $code = 400 ) use ( $wants_json, $back ) {
		if ( $wants_json ) {
			wp_send_json_error( array( 'message' => $msg ), $code );
		}
		wp_safe_redirect( add_query_arg( 'sent', '0', $back ) . '#contact' );
		exit;
	};

	if ( ! isset( $_POST['_ferro'] ) || ! wp_verify_nonce( sanitize_key( $_POST['_ferro'] ), 'ferro_contact' ) ) {
		$fail( __( 'Сессия устарела. Обновите страницу.', 'ferro' ), 403 );
	}
	// Honeypot + time trap (bots submit instantly).
	if ( ! empty( $_POST['website'] ) || ( time() - (int) ( $_POST['_t'] ?? 0 ) ) < 3 ) {
		$fail( __( 'Похоже на спам.', 'ferro' ) );
	}

	$name    = sanitize_text_field( wp_unslash( $_POST['name'] ?? '' ) );
	$contact = sanitize_text_field( wp_unslash( $_POST['contact'] ?? '' ) );
	$budget  = sanitize_text_field( wp_unslash( $_POST['budget'] ?? '' ) );
	$kind    = array_map( 'sanitize_text_field', (array) wp_unslash( $_POST['kind'] ?? array() ) );
	$message = sanitize_textarea_field( wp_unslash( $_POST['message'] ?? '' ) );

	if ( '' === $name || '' === $contact ) {
		$fail( __( 'Нужны имя и способ связи.', 'ferro' ), 422 );
	}

	$to      = apply_filters( 'ferro_contact_recipient', get_option( 'admin_email' ) );
	$subject = sprintf( '[%s] %s — %s', wp_specialchars_decode( get_bloginfo( 'name' ) ), __( 'Новый бриф', 'ferro' ), $name );
	$body    = implode( "\n", array(
		__( 'Имя', 'ferro' ) . ": $name",
		__( 'Связь', 'ferro' ) . ": $contact",
		__( 'Задача', 'ferro' ) . ': ' . implode( ', ', $kind ),
		__( 'Бюджет', 'ferro' ) . ": $budget",
		'',
		$message,
	) );
	wp_mail( $to, $subject, $body );

	/**
	 * Hook for CRM integrations (amoCRM, Bitrix24, Telegram bot…).
	 */
	do_action( 'ferro_contact_submitted', compact( 'name', 'contact', 'budget', 'kind', 'message' ) );

	if ( $wants_json ) {
		wp_send_json_success( array( 'message' => __( 'Бриф у нас. Ответим в течение дня.', 'ferro' ) ) );
	}
	wp_safe_redirect( add_query_arg( 'sent', '1', $back ) . '#contact' );
	exit;
}
