( function ( blocks, el, be, c, ssr ) {
	const h = el.createElement;

	blocks.registerBlockType( 'ferro/clock', {
		edit( { attributes: a, setAttributes: s } ) {
			return h( 'div', be.useBlockProps(),
				h( be.InspectorControls, null, h( c.PanelBody, { title: 'Часы' },
					h( c.TextControl, { label: 'Город', value: a.city, onChange: ( v ) => s( { city: v } ) } ),
					h( c.TextControl, { label: 'Часовой пояс (IANA)', value: a.tz, onChange: ( v ) => s( { tz: v } ) } ) ) ),
				h( ssr, { block: 'ferro/clock', attributes: a } )
			);
		},
		save: () => null,
	} );
} )( wp.blocks, wp.element, wp.blockEditor, wp.components, wp.serverSideRender );
