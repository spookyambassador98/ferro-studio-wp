( function ( blocks, el, be, c ) {
	const h = el.createElement;
	const STEP = ( n, label, title, text, world ) => [ 'core/group', { className: 'ferro-step is-style-world-' + world }, [
		[ 'core/paragraph', { className: 'is-style-ferro-label', content: '(0' + n + ') ' + label } ],
		[ 'core/heading', { level: 3, content: title } ],
		[ 'core/paragraph', { content: text } ],
	] ];
	const TEMPLATE = [
		STEP( 1, 'Бриф', 'Бумага и вопросы', 'Что продаём, кому и зачем.', 'paper' ),
		STEP( 2, 'Чертёж', 'Сетка и логика', 'Структура и сценарии.', 'blueprint' ),
		STEP( 3, 'Макет', 'Цвет, шрифт, характер', 'Дизайн-система.', 'studio' ),
		STEP( 4, 'Код', 'WordPress без костылей', 'Свои блоки и theme.json.', 'ink' ),
		STEP( 5, 'Запуск', 'Сайт работает', 'Первые заказы.', 'cobalt' ),
	];

	blocks.registerBlockType( 'ferro/build', {
		edit( { attributes, setAttributes } ) {
			const props = be.useBlockProps( { className: 'ferro-build-editor' } );
			const inner = be.useInnerBlocksProps( {}, { template: TEMPLATE, allowedBlocks: [ 'core/group' ] } );
			return h( 'div', props,
				h( be.InspectorControls, null, h( c.PanelBody, { title: 'Магазин на этапах «Макет» и «Запуск»' },
					h( c.TextControl, { label: 'Название', value: attributes.store, onChange: ( v ) => setAttributes( { store: v } ) } ),
					h( c.TextControl, { label: 'Цена', value: attributes.price, onChange: ( v ) => setAttributes( { price: v } ) } ),
					h( be.MediaUploadCheck, null, h( be.MediaUpload, {
						allowedTypes: [ 'image' ],
						onSelect: ( m ) => setAttributes( { image: m.url } ),
						render: ( { open } ) => h( c.Button, { variant: 'secondary', onClick: open }, attributes.image ? 'Заменить фото товара' : 'Фото товара' ),
					} ) )
				) ),
				h( 'p', { style: { fontFamily: 'monospace', fontSize: 11, textTransform: 'uppercase', opacity: 0.6 } }, 'Сцена «Сборка» — окно с этапами появится на сайте справа от шагов' ),
				h( 'div', inner )
			);
		},
		save: () => h( be.InnerBlocks.Content ),
	} );
} )( wp.blocks, wp.element, wp.blockEditor, wp.components );
