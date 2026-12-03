( function ( blocks, el, be, c, ssr ) {
	const h = el.createElement;

	blocks.registerBlockType( 'ferro/contact-form', {
		edit( { attributes: a, setAttributes: s } ) {
			return h( 'div', be.useBlockProps(),
				h( be.InspectorControls, null, h( c.PanelBody, { title: 'Форма' },
					h( c.TextareaControl, { label: 'Типы задач (через ·)', value: a.kinds, onChange: ( v ) => s( { kinds: v } ) } ),
					h( c.TextareaControl, { label: 'Бюджеты (через ·)', value: a.budgets, onChange: ( v ) => s( { budgets: v } ) } ),
					h( c.TextControl, { label: 'Текст кнопки', value: a.button, onChange: ( v ) => s( { button: v } ) } ) ) ),
				h( ssr, { block: 'ferro/contact-form', attributes: a } )
			);
		},
		save: () => null,
	} );
} )( wp.blocks, wp.element, wp.blockEditor, wp.components, wp.serverSideRender );
