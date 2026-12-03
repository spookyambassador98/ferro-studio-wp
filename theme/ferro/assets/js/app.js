/**
 * Boot order: core (GSAP, native scroll) → wait for fonts (so SplitText measures the
 * real glyphs, max 1.2s) → run every registered module in load order.
 * A module that throws never takes the rest of the site down with it.
 */
( function ( Ferro ) {
	'use strict';
	if ( ! Ferro || ! Ferro.boot() ) {
		document.documentElement.classList.remove( 'js' );
		return;
	}
	const fonts = document.fonts ? Promise.race( [ document.fonts.ready, new Promise( ( r ) => setTimeout( r, 1200 ) ) ] ) : Promise.resolve();
	fonts.then( () => {
		Ferro.modules.forEach( ( { name, init } ) => {
			try {
				init();
			} catch ( e ) {
				console.error( `[ferro] module "${ name }" failed`, e );
			}
		} );
		// Safety net: never leave the page hidden.
		setTimeout( () => Ferro.enter(), 3000 );
	} );
} )( window.Ferro );
