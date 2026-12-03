<?php
/**
 * Title: Страница «Контакты»
 * Slug: ferro/page-contact
 * Categories: ferro
 * Description: Заголовок, контакты и бриф-форма.
 * Post Types: page
 * Inserter: true
 */
?>
<!-- wp:group {"tagName":"section","className":"ferro-pagehead ferro-contact-head","layout":{"type":"default"}} -->
<section class="wp-block-group ferro-pagehead ferro-contact-head"><!-- wp:group {"className":"ferro-kicker","layout":{"type":"default"}} -->
<div class="wp-block-group ferro-kicker"><!-- wp:paragraph -->
<p>(Контакты)</p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"ferro-live"} -->
<p class="ferro-live"><?php esc_html_e( 'Ответим в течение дня', 'ferro' ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:heading {"level":1,"className":"ferro-pagehead__title is-style-ferro-lines"} -->
<h1 class="wp-block-heading ferro-pagehead__title is-style-ferro-lines"><?php echo wp_kses_post( __( 'Расскажите<br>о <em>задаче</em>', 'ferro' ) ); ?></h1>
<!-- /wp:heading --></section>
<!-- /wp:group -->

<!-- wp:group {"tagName":"section","className":"ferro-contact","layout":{"type":"default"}} -->
<section class="wp-block-group ferro-contact"><!-- wp:group {"className":"ferro-contact__aside","layout":{"type":"default"}} -->
<div class="wp-block-group ferro-contact__aside"><!-- wp:paragraph {"className":"ferro-contact__lead"} -->
<p class="ferro-contact__lead"><?php echo wp_kses_post( __( 'Четыре вопроса — и через день у вас будет <em>смета и план</em>. Не любите формы — пишите как удобно.', 'ferro' ) ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"ferro-contact__line"} -->
<p class="ferro-contact__line"><b>Почта</b><a href="mailto:hello@ferro.studio">hello@ferro.studio</a></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"ferro-contact__line"} -->
<p class="ferro-contact__line"><b>Telegram</b><a href="https://t.me/ferro_studio">@ferro_studio</a></p>
<!-- /wp:paragraph -->

<!-- wp:paragraph {"className":"ferro-contact__line"} -->
<p class="ferro-contact__line"><b><?php esc_html_e( 'Телефон', 'ferro' ); ?></b><a href="tel:+74950000000">+7 495 000-00-00</a></p>
<!-- /wp:paragraph -->

<!-- wp:ferro/clock /--></div>
<!-- /wp:group -->

<!-- wp:ferro/contact-form {"anchor":"contact"} /--></section>
<!-- /wp:group -->
