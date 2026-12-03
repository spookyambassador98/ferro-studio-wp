( function ( blocks, el, be, c, ssr ) {
	const h = el.createElement;

	blocks.registerBlockType( 'ferro/wordmark', {
		edit( { attributes, setAttributes } ) {
			return h( 'div', be.useBlockProps(),
				h( be.InspectorControls, null, h( c.PanelBody, { title: 'Слово' },
					h( c.TextControl, { label: 'Текст', value: attributes.text, onChange: ( v ) => setAttributes( { text: v } ) } ) ) ),
				h( ssr, { block: 'ferro/wordmark', attributes } )
			);
		},
		save: () => null,
	} );
} )( wp.blocks, wp.element, wp.blockEditor, wp.components, wp.serverSideRender );
