( function ( blocks, el, be, c, ssr ) {
	const h = el.createElement;
	const field = ( attributes, setAttributes, key, label ) =>
		h( c.TextControl, { label, value: attributes[ key ], onChange: ( v ) => setAttributes( { [ key ]: v } ) } );

	blocks.registerBlockType( 'ferro/stack', {
		edit( { attributes, setAttributes } ) {
			return h( 'div', be.useBlockProps(),
				h( be.InspectorControls, null, h( c.PanelBody, { title: 'Слои' },
					h( be.MediaUploadCheck, null, h( be.MediaUpload, {
						allowedTypes: [ 'image' ],
						onSelect: ( m ) => setAttributes( { image: m.url } ),
						render: ( { open } ) => h( c.Button, { variant: 'secondary', onClick: open }, attributes.image ? 'Заменить фото' : 'Выбрать фото' ),
					} ) ),
					field( attributes, setAttributes, 'brand', 'Название на макете' ),
					field( attributes, setAttributes, 'domain', 'Адрес в строке браузера' ),
					field( attributes, setAttributes, 'button', 'Кнопка' ),
					field( attributes, setAttributes, 'toast', 'Уведомление' )
				) ),
				h( ssr, { block: 'ferro/stack', attributes } )
			);
		},
		save: () => null,
	} );
} )( wp.blocks, wp.element, wp.blockEditor, wp.components, wp.serverSideRender );
