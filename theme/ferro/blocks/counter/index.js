( function ( blocks, el, be, c, ssr ) {
	const h = el.createElement;

	blocks.registerBlockType( 'ferro/counter', {
		edit( { attributes: a, setAttributes: s } ) {
			return h( 'div', be.useBlockProps(),
				h( be.InspectorControls, null,
					h( c.PanelBody, { title: 'Счётчик' },
						h( c.TextControl, { label: 'Префикс', value: a.prefix, onChange: ( v ) => s( { prefix: v } ) } ),
						h( c.TextControl, { label: 'Число', type: 'number', value: a.value, onChange: ( v ) => s( { value: parseFloat( v ) || 0 } ) } ),
						h( c.TextControl, { label: 'Суффикс', value: a.suffix, onChange: ( v ) => s( { suffix: v } ) } ),
						h( c.TextControl, { label: 'Подпись', value: a.label, onChange: ( v ) => s( { label: v } ) } )
					)
				),
				h( ssr, { block: 'ferro/counter', attributes: a } )
			);
		},
		save: () => null,
	} );
} )( wp.blocks, wp.element, wp.blockEditor, wp.components, wp.serverSideRender );
