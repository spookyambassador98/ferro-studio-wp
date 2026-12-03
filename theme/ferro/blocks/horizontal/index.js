( function ( blocks, el, be ) {
	const h = el.createElement;
	const panel = ( n, t ) => [ 'core/group', { className: 'ferro-panel' }, [
		[ 'core/paragraph', { className: 'is-style-ferro-label', content: n } ],
		[ 'core/heading', { level: 3, content: t } ],
	] ];
	blocks.registerBlockType( 'ferro/horizontal', {
		edit() {
			const props = be.useBlockProps( { className: 'ferro-hscroll is-editor' } );
			const inner = be.useInnerBlocksProps( { className: 'ferro-hscroll__track' }, {
				template: [ panel( '(01)', 'Панель' ), panel( '(02)', 'Панель' ), panel( '(03)', 'Панель' ) ],
				orientation: 'horizontal',
			} );
			return h( 'section', props, h( 'div', inner ) );
		},
		save: () => h( be.InnerBlocks.Content ),
	} );
} )( wp.blocks, wp.element, wp.blockEditor );
