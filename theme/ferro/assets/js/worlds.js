/**
 * Colour worlds. Any group with a "Мир: …" block style (is-style-world-*)
 * or a data-world attribute repaints the page — background, text, lines,
 * signal colour and the silk backdrop — while it holds the middle of the
 * screen. Colours are registered with @property, so CSS transitions them.
 */
( function ( Ferro ) {
	'use strict';

	const html = document.documentElement;
	let current = null;

	Ferro.setWorld = function ( name ) {
		name = name || null;
		if ( name === current ) return;
		current = name;
		if ( name ) html.dataset.world = name;
		else delete html.dataset.world;
		Ferro.emit( 'world', name );
	};

	Ferro.module( 'worlds', () => {
		const { ScrollTrigger } = window;
		const nodes = [ ...document.querySelectorAll( '[data-world], [class*="is-style-world-"]' ) ];
		const worldOf = ( el ) => el.dataset.world || ( el.className.match( /is-style-world-([a-z]+)/ ) || [] )[ 1 ];
		const active = new Set();
		const sync = () => {
			// The innermost / last active section wins.
			const list = nodes.filter( ( n ) => active.has( n ) );
			Ferro.setWorld( list.length ? worldOf( list[ list.length - 1 ] ) : null );
		};
		nodes.forEach( ( el ) => {
			if ( el.dataset.worldManual !== undefined ) return; // driven by its own scene (build.js)
			ScrollTrigger.create( {
				trigger: el,
				start: 'top 55%',
				end: 'bottom 55%',
				onToggle: ( self ) => {
					if ( self.isActive ) active.add( el );
					else active.delete( el );
					sync();
				},
			} );
		} );
	} );
} )( window.Ferro );
