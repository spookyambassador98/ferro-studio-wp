<?php
/**
 * Title: Литейная — витрина на главной
 * Slug: ferro/foundry-teaser
 * Categories: ferro, ferro-shop
 * Description: Три товара магазина с бегущим заголовком и ссылкой в каталог.
 * Inserter: true
 */
?>
<!-- wp:group {"className":"ferro-section ferro-foundry ferro-scene","layout":{"type":"default"}} -->
<div class="wp-block-group ferro-section ferro-foundry ferro-scene"><!-- wp:group {"className":"ferro-section__head","layout":{"type":"flex","flexWrap":"wrap","justifyContent":"space-between","verticalAlignment":"bottom"}} -->
<div class="wp-block-group ferro-section__head"><!-- wp:group {"layout":{"type":"default"}} -->
<div class="wp-block-group"><!-- wp:paragraph {"className":"is-style-ferro-label ferro-slate"} -->
<p class="is-style-ferro-label ferro-slate"><?php echo esc_html__( 'Сцена 08 · Литейная', 'ferro' ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:heading {"level":2,"className":"is-style-ferro-reveal"} -->
<h2 class="wp-block-heading is-style-ferro-reveal"><?php echo wp_kses_post( __( 'Наш код —<br><em>в ваших руках</em>', 'ferro' ) ); ?></h2>
<!-- /wp:heading --></div>
<!-- /wp:group -->

<!-- wp:paragraph {"className":"ferro-foundry__lead"} -->
<p class="ferro-foundry__lead"><?php echo esc_html__( 'Блочные темы, моушн-киты и UI-киты из нашей мастерской. Тот же реквизит, на котором сняты проекты выше.', 'ferro' ); ?></p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->

<!-- wp:woocommerce/product-collection {"queryId":12,"query":{"perPage":3,"pages":1,"offset":0,"postType":"product","order":"asc","orderBy":"menu_order","search":"","exclude":[],"inherit":false,"taxQuery":{},"isProductCollectionBlock":true,"featured":false,"woocommerceOnSale":false,"woocommerceStockStatus":["instock","outofstock","onbackorder"],"woocommerceAttributes":[],"woocommerceHandPickedProducts":[]},"tagName":"div","displayLayout":{"type":"flex","columns":3,"shrinkColumns":true},"queryContextIncludes":["collection"],"className":"ferro-products ferro-products--teaser"} -->
<div class="wp-block-woocommerce-product-collection ferro-products ferro-products--teaser"><!-- wp:woocommerce/product-template -->
<!-- wp:group {"className":"ferro-product","layout":{"type":"default"}} -->
<div class="wp-block-group ferro-product"><!-- wp:woocommerce/product-image {"showSaleBadge":false,"imageSizing":"single","aspectRatio":"4/5","className":"ferro-product__media"} /-->

<!-- wp:group {"className":"ferro-product__body","layout":{"type":"flex","flexWrap":"nowrap","justifyContent":"space-between","verticalAlignment":"top"}} -->
<div class="wp-block-group ferro-product__body"><!-- wp:post-title {"level":3,"isLink":true,"className":"ferro-product__title","__woocommerceNamespace":"woocommerce/product-collection/product-title"} /-->

<!-- wp:woocommerce/product-price {"className":"ferro-product__price"} /--></div>
<!-- /wp:group -->

<!-- wp:post-terms {"term":"product_cat","separator":" / ","className":"ferro-product__cat"} /--></div>
<!-- /wp:group -->
<!-- /wp:woocommerce/product-template --></div>
<!-- /wp:woocommerce/product-collection -->

<!-- wp:buttons {"className":"ferro-center"} -->
<div class="wp-block-buttons ferro-center"><!-- wp:button {"className":"is-style-ferro-magnet"} -->
<div class="wp-block-button is-style-ferro-magnet"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( home_url( '/foundry/' ) ); ?>"><?php echo esc_html__( 'Вся Литейная →', 'ferro' ); ?></a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:group -->
