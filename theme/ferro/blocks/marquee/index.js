( function ( blocks, el, be, c, ssr ) {
	const h = el.createElement;

	blocks.registerBlockType( 'ferro/marquee', {
		edit( { attributes, setAttributes } ) {
			return h( 'div', be.useBlockProps(),
				h( be.InspectorControls, null,
					h( c.PanelBody, { title: 'Строка' },
						h( c.TextareaControl, { label: 'Элементы (через ·)', value: attributes.items, onChange: ( v ) => setAttributes( { items: v } ) } ),
						h( c.RangeControl, { label: 'Скорость', min: 0.2, max: 3, step: 0.1, value: attributes.speed, onChange: ( v ) => setAttributes( { speed: v } ) } ),
						h( c.ToggleControl, { label: 'Контурный шрифт через один', checked: attributes.outline, onChange: ( v ) => setAttributes( { outline: v } ) } )
					)
				),
				h( ssr, { block: 'ferro/marquee', attributes } )
			);
		},
		save: () => null,
	} );
} )( wp.blocks, wp.element, wp.blockEditor, wp.components, wp.serverSideRender );
