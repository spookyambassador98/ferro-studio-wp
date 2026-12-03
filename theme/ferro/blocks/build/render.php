<?php
/**
 * «Сборка» scene. Left: the steps (inner blocks, editable). Right: a sticky
 * browser window that goes through five stages while the steps scroll —
 * brief → blueprint → design → code → launch (build.js). The window is
 * decoration (aria-hidden); the steps carry the content.
 *
 * Without JS the window shows the finished, launched store.
 *
 * @package ferro
 */
$store   = $attributes['store'] ?? 'Kinetik Run';
$price   = $attributes['price'] ?? '12 900 ₽';
$img     = ( $attributes['image'] ?? '' ) ?: FERRO_URI . '/assets/images/work/kinetik.jpg';
$wrapper = get_block_wrapper_attributes( array( 'class' => 'ferro-build' ) );
$urls    = array( 'brief-27.docx', 'figma · чертёж', 'figma · макет', 'localhost:8080', strtolower( str_replace( ' ', '', $store ) ) . '.ru' );
$names   = array( __( 'Бриф', 'ferro' ), __( 'Чертёж', 'ferro' ), __( 'Макет', 'ferro' ), __( 'Код', 'ferro' ), __( 'Запуск', 'ferro' ) );
$code    = array(
	array( 'c', '// theme.json — токены, которые правит клиент' ),
	array( 'k', 'register_block_type(', 's', " __DIR__ . '/blocks/product'", 'k', ' );' ),
	array( 'k', 'add_theme_support(', 's', " 'woocommerce'", 'k', ' );' ),
	array( 'p', '' ),
	array( 'c', '// моушн: один RAF на всё' ),
	array( 'k', 'const ', 'v', 'lenis', 'p', ' = new Lenis({ lerp: ', 'n', '.09', 'p', ' });' ),
	array( 'v', 'gsap', 'p', '.ticker.add(', 'v', 't', 'p', ' => lenis.raf(t * ', 'n', '1000', 'p', '));' ),
	array( 'p', '' ),
	array( 'v', 'ScrollTrigger', 'p', '.create({ trigger: ', 's', "'.hero'", 'p', ', scrub: ', 'n', '1', 'p', ' });' ),
	array( 'k', 'export default ', 'v', 'shop', 'p', ';' ),
);
$rings   = array( array( 98, __( 'Скорость', 'ferro' ) ), array( 100, __( 'Доступность', 'ferro' ) ), array( 100, __( 'Практики', 'ferro' ) ), array( 100, 'SEO' ) );
?>
<section <?php echo $wrapper; // phpcs:ignore ?>>
	<div class="ferro-build__steps"><?php echo $content; // phpcs:ignore ?></div>

	<div class="ferro-build__stage" aria-hidden="true">
		<div class="ferro-build__sticky">
			<div class="ferro-build__head">
				<span class="ferro-build__n"><b>05</b>/05</span>
				<span class="ferro-build__name"><?php foreach ( $names as $i => $n ) : ?><i data-i="<?php echo (int) $i; ?>"><?php echo esc_html( $n ); ?></i><?php endforeach; ?></span>
				<span class="ferro-build__dots"><?php foreach ( $names as $i => $n ) : ?><i></i><?php endforeach; ?></span>
			</div>

			<div class="ferro-win">
				<div class="ferro-win__bar"><i></i><i></i><i></i><span class="ferro-win__url"><?php foreach ( $urls as $i => $u ) : ?><b data-i="<?php echo (int) $i; ?>"><?php echo esc_html( $u ); ?></b><?php endforeach; ?></span></div>
				<div class="ferro-win__view">

					<!-- 1 · Brief -->
					<div class="bs bs-brief">
						<div class="br-sheet">
							<p class="br-k"><span><?php esc_html_e( 'Бриф № 27', 'ferro' ); ?></span><span>03.12</span></p>
							<p class="br-title"><em><?php esc_html_e( 'Хотим магазин, который…', 'ferro' ); ?></em></p>
							<ul class="br-list">
								<li><i class="br-box"><svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9"/></svg></i><?php esc_html_e( 'продаёт кроссовки онлайн', 'ferro' ); ?></li>
								<li><i class="br-box"><svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9"/></svg></i><?php esc_html_e( 'правится без программиста', 'ferro' ); ?></li>
								<li><i class="br-box"><svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9"/></svg></i><?php esc_html_e( 'принимает карты РФ и СБП', 'ferro' ); ?></li>
								<li><i class="br-box"><svg viewBox="0 0 20 20"><path d="M4 10.5l4 4 8-9"/></svg></i><?php esc_html_e( 'запускается', 'ferro' ); ?> <span class="br-mark"><?php esc_html_e( 'к весне', 'ferro' ); ?><svg viewBox="0 0 120 50" preserveAspectRatio="none"><path d="M8 28 C 10 8, 100 4, 112 22 C 120 40, 30 50, 12 38 C 2 30, 20 14, 60 10"/></svg></span></li>
							</ul>
							<p class="br-row"><span><?php esc_html_e( 'Бюджет', 'ferro' ); ?></span><b><?php esc_html_e( 'от 900 000 ₽', 'ferro' ); ?></b></p>
							<svg class="br-sign" viewBox="0 0 200 60"><path d="M6 40 C 20 10, 34 10, 30 38 S 52 52, 60 26 S 78 8, 84 34 S 104 50, 116 22 C 122 10, 130 50, 146 32 S 176 18, 194 28"/></svg>
						</div>
					</div>

					<!-- 2 · Blueprint -->
					<div class="bs bs-blue">
						<svg class="bp" viewBox="0 0 160 110" preserveAspectRatio="none">
							<g class="bp-dim"><path d="M8 4 H152 M8 2 V6 M152 2 V6"/><path d="M156 20 V72 M154 20 H158 M154 72 H158"/></g>
							<g class="bp-box">
								<rect x="8" y="9" width="144" height="6" rx="1"/>
								<rect x="8" y="20" width="92" height="52" rx="1.5"/>
								<path d="M8 20 L100 72 M100 20 L8 72"/>
								<rect x="106" y="20" width="46" height="52" rx="1.5"/>
								<path d="M110 27 H140 M110 33 H130 M110 44 H146 M110 48 H146 M110 52 H136"/>
								<rect x="110" y="60" width="26" height="7" rx="3.5"/>
								<rect x="8" y="78" width="44" height="26" rx="1.5"/>
								<rect x="58" y="78" width="44" height="26" rx="1.5"/>
								<rect x="108" y="78" width="44" height="26" rx="1.5"/>
							</g>
						</svg>
						<span class="bp-t bp-t1">1440 px · 12 col</span>
						<span class="bp-t bp-t2">h1 · 120 / 0.86</span>
						<span class="bp-t bp-t3"><?php esc_html_e( 'карточка товара ×3', 'ferro' ); ?></span>
						<span class="bp-t bp-t4">CTA → <?php esc_html_e( 'корзина', 'ferro' ); ?></span>
					</div>

					<!-- 3 · Design (also the live store in stage 5) -->
					<div class="bs bs-design">
						<div class="ds-nav"><b><?php echo esc_html( mb_strtoupper( strtok( $store, ' ' ) ) ); ?></b><i></i><i></i><i></i><span><?php esc_html_e( 'Корзина · 1', 'ferro' ); ?></span></div>
						<div class="ds-hero" style="background-image:url('<?php echo esc_url( $img ); ?>')"></div>
						<div class="ds-side">
							<b class="ds-title"><?php echo esc_html( $store ); ?></b>
							<em class="ds-sub"><?php esc_html_e( 'для темпа 3:40', 'ferro' ); ?></em>
							<span class="ds-price"><?php echo esc_html( $price ); ?></span>
							<span class="ds-btn"><?php esc_html_e( 'В корзину', 'ferro' ); ?></span>
						</div>
						<div class="ds-card ds-sw"><i style="background:#FF3B6B"></i><i style="background:#0E1219"></i><i style="background:#F4F1EA"></i><span>#FF3B6B</span></div>
						<div class="ds-card ds-type"><b>Aa</b><span>Geologica 800</span></div>
						<div class="ds-card ds-grid"><i></i><i></i><i></i><i></i></div>
					</div>

					<!-- 4 · Code -->
					<div class="bs bs-code">
						<div class="cd-ed">
							<?php foreach ( $code as $n => $line ) : ?>
								<p class="cd-l"><span class="cd-n"><?php echo (int) $n + 1; ?></span><span class="cd-t"><?php
								for ( $i = 0; $i < count( $line ); $i += 2 ) {
									echo '<span class="cd-' . esc_attr( $line[ $i ] ) . '">' . esc_html( $line[ $i + 1 ] ) . '</span>';
								}
								?></span></p>
							<?php endforeach; ?>
						</div>
						<div class="cd-lh">
							<p class="cd-k">Lighthouse</p>
							<?php foreach ( $rings as $r ) : ?>
								<div class="cd-ring"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/><circle class="cd-arc" cx="20" cy="20" r="16" pathLength="100" style="--v:<?php echo (int) $r[0]; ?>"/></svg><b data-v="<?php echo (int) $r[0]; ?>"><?php echo (int) $r[0]; ?></b><span><?php echo esc_html( $r[1] ); ?></span></div>
							<?php endforeach; ?>
						</div>
					</div>

					<!-- 5 · Launch overlay -->
					<div class="bs bs-live">
						<span class="lv-tag"><i></i>Live</span>
						<div class="lv-toasts">
							<p class="lv-toast"><i>₽</i><span><b><?php esc_html_e( 'Новый заказ', 'ferro' ); ?></b><?php echo esc_html( $price ); ?> · <?php esc_html_e( 'СБП', 'ferro' ); ?></span></p>
							<p class="lv-toast"><i>₽</i><span><b><?php esc_html_e( 'Новый заказ', 'ferro' ); ?></b>7 900 ₽ · <?php esc_html_e( 'карта', 'ferro' ); ?></span></p>
							<p class="lv-toast"><i>✓</i><span><b><?php esc_html_e( 'Клиент поправил цену', 'ferro' ); ?></b><?php esc_html_e( 'сам, в редакторе', 'ferro' ); ?></span></p>
						</div>
						<p class="lv-count"><b data-to="1284">1 284</b><span><?php esc_html_e( 'посетителя сегодня', 'ferro' ); ?></span></p>
						<p class="lv-stamp"><em><?php esc_html_e( 'Запущено', 'ferro' ); ?></em></p>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
