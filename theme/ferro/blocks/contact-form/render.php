<?php
/**
 * Brief form. Posts to admin-post.php (see inc/contact.php).
 *
 * @package ferro
 */
$split   = fn( $s ) => array_filter( array_map( 'trim', explode( '·', $s ) ) );
$kinds   = $split( $attributes['kinds'] ?? '' );
$budgets = $split( $attributes['budgets'] ?? '' );
$sent    = isset( $_GET['sent'] ) ? sanitize_key( $_GET['sent'] ) : null; // phpcs:ignore WordPress.Security.NonceVerification
$wrapper = get_block_wrapper_attributes( array( 'class' => 'ferro-form' ) );
?>
<form <?php echo $wrapper; // phpcs:ignore ?> method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" novalidate>
	<input type="hidden" name="action" value="ferro_contact">
	<input type="hidden" name="_t" value="<?php echo esc_attr( time() ); ?>">
	<?php wp_nonce_field( 'ferro_contact', '_ferro', false ); ?>
	<p class="ferro-form__hp" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></p>

	<fieldset class="ferro-form__set">
		<legend><span class="ferro-form__n">01</span><?php esc_html_e( 'Что делаем?', 'ferro' ); ?></legend>
		<div class="ferro-chips">
			<?php foreach ( $kinds as $k ) : ?>
				<label class="ferro-chip"><input type="checkbox" name="kind[]" value="<?php echo esc_attr( $k ); ?>"><span><?php echo esc_html( $k ); ?></span></label>
			<?php endforeach; ?>
		</div>
	</fieldset>

	<fieldset class="ferro-form__set">
		<legend><span class="ferro-form__n">02</span><?php esc_html_e( 'Бюджет', 'ferro' ); ?></legend>
		<div class="ferro-chips">
			<?php foreach ( $budgets as $i => $b ) : ?>
				<label class="ferro-chip"><input type="radio" name="budget" value="<?php echo esc_attr( $b ); ?>" <?php checked( 0, $i ); ?>><span><?php echo esc_html( $b ); ?></span></label>
			<?php endforeach; ?>
		</div>
	</fieldset>

	<fieldset class="ferro-form__set ferro-form__fields">
		<legend><span class="ferro-form__n">03</span><?php esc_html_e( 'О вас', 'ferro' ); ?></legend>
		<label class="ferro-field"><span><?php esc_html_e( 'Имя', 'ferro' ); ?> *</span><input type="text" name="name" required autocomplete="name"></label>
		<label class="ferro-field"><span><?php esc_html_e( 'Телеграм, почта или телефон', 'ferro' ); ?> *</span><input type="text" name="contact" required autocomplete="email"></label>
		<label class="ferro-field ferro-field--wide"><span><?php esc_html_e( 'Пара слов о задаче', 'ferro' ); ?></span><textarea name="message" rows="3"></textarea></label>
	</fieldset>

	<div class="ferro-form__foot">
		<button type="submit" class="wp-element-button ferro-btn" data-cursor="<?php esc_attr_e( 'Отправить', 'ferro' ); ?>"><span><?php echo esc_html( $attributes['button'] ?? '' ); ?></span></button>
		<p class="ferro-form__status" role="status" aria-live="polite"><?php
		if ( '1' === $sent ) {
			esc_html_e( 'Бриф у нас. Ответим в течение дня.', 'ferro' );
		} elseif ( '0' === $sent ) {
			esc_html_e( 'Не получилось отправить — проверьте поля.', 'ferro' );
		}
		?></p>
	</div>
	<div class="ferro-form__stamp" aria-hidden="true"><span><?php esc_html_e( 'Принято', 'ferro' ); ?></span></div>
</form>
