( function ( blocks, el, be, c, ssr ) {
	const h = el.createElement;

	blocks.registerBlockType( 'ferro/theme-toggle', {
		edit: () => h( 'div', be.useBlockProps(), h( ssr, { block: 'ferro/theme-toggle' } ) ),
		save: () => null,
	} );
} )( wp.blocks, wp.element, wp.blockEditor, wp.components, wp.serverSideRender );
