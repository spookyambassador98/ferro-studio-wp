( function ( blocks, el, be, c ) {
	const h = el.createElement;
	const TEMPLATE = [
		[ 'core/paragraph', { className: 'is-style-ferro-label', content: '(01) Жидкая веб-студия' } ],
		[ 'core/heading', { level: 1, className: 'is-style-ferro-reveal', content: 'Сайты с магнетизмом' } ],
	];
	blocks.registerBlockType( 'ferro/ferrofluid', {
		edit( { attributes, setAttributes } ) {
			const props = be.useBlockProps( { className: 'ferro-fluid is-editor' + ( attributes.tall ? ' is-tall' : '' ) } );
			const inner = be.useInnerBlocksProps( { className: 'ferro-fluid__content' }, { template: TEMPLATE } );
			return h( el.Fragment, null,
				h( be.InspectorControls, null,
					h( c.PanelBody, { title: 'Жидкость' },
						h( c.RangeControl, { label: 'Сила магнита', min: 0.2, max: 2, step: 0.1, value: attributes.intensity, onChange: ( v ) => setAttributes( { intensity: v } ) } ),
						h( c.ToggleControl, { label: 'На весь экран', checked: attributes.tall, onChange: ( v ) => setAttributes( { tall: v } ) } )
					)
				),
				h( 'section', props, h( 'div', { className: 'ferro-fluid__poster', 'aria-hidden': true } ), h( 'div', inner ) )
			);
		},
		save: () => h( be.InnerBlocks.Content ),
	} );
} )( wp.blocks, wp.element, wp.blockEditor, wp.components );
