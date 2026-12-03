/**
 * FERRO motion core.
 *
 * - Registers GSAP plugins and the brand easings.
 * - Keeps native scrolling (no smooth-scroll library) and tracks scroll velocity.
 * - Exposes a tiny event bus and the "entered" promise (resolved when the
 *   preloader / page curtain has revealed the page) that hero animations await.
 *
 * Everything hangs off window.Ferro so each file in /assets/js stays small and readable.
 */
( function () {
	'use strict';

	const html = document.documentElement;
	const listeners = {};
	let resolveEntered;

	const Ferro = ( window.Ferro = {
		config: window.FERRO_CONFIG || {},
		reduced: html.classList.contains( 'reduced-motion' ) || matchMedia( '(prefers-reduced-motion: reduce)' ).matches,
		touch: matchMedia( '(hover: none), (pointer: coarse)' ).matches,
		mobile: () => innerWidth < 782,
		modules: [],
		velocity: 0,

		/** Bus */
		on( name, fn ) { ( listeners[ name ] ||= [] ).push( fn ); },
		emit( name, data ) { ( listeners[ name ] || [] ).forEach( ( fn ) => fn( data ) ); },

		/** Resolved when the page is revealed (after preloader or curtain). */
		entered: new Promise( ( r ) => ( resolveEntered = r ) ),
		enter() {
			if ( Ferro._entered ) return;
			Ferro._entered = true;
			html.classList.add( 'is-entered' );
			resolveEntered();
			Ferro.emit( 'enter' );
		},

		/** Register a module: { name, init() } — run in order by app.js. */
		module( name, init ) { Ferro.modules.push( { name, init } ); },

		/** Read a CSS custom property as a [r,g,b] 0..1 triple (for WebGL). */
		cssColor( name ) {
			const probe = document.createElement( 'i' );
			probe.style.color = `var(${ name })`;
			probe.style.display = 'none';
			document.body.appendChild( probe );
			const m = getComputedStyle( probe ).color.match( /[\d.]+/g ) || [ 0, 0, 0 ];
			probe.remove();
			return m.slice( 0, 3 ).map( ( v ) => +v / 255 );
		},

		scrollTo( target, opts = {} ) {
			const behavior = Ferro.reduced ? 'auto' : 'smooth';
			if ( typeof target === 'number' ) window.scrollTo( { top: target, behavior, ...opts } );
			else document.querySelector( target )?.scrollIntoView( { behavior, block: 'start' } );
		},
	} );

	Ferro.boot = function () {
		const { gsap, ScrollTrigger, SplitText, CustomEase, Flip } = window;
		if ( ! gsap ) return false;
		gsap.registerPlugin( ...[ ScrollTrigger, SplitText, CustomEase, Flip ].filter( Boolean ) );

		// Brand curves — the same names as the CSS tokens.
		CustomEase.create( 'ferro.out', '0.16, 1, 0.3, 1' );
		CustomEase.create( 'ferro.liquid', '0.76, 0, 0.24, 1' );
		CustomEase.create( 'ferro.snap', '0.65, 0.05, 0, 1' );
		gsap.defaults( { ease: 'ferro.out', duration: 1 } );

		if ( Ferro.reduced ) {
			gsap.globalTimeline.timeScale( 100 ); // anything left animates instantly
			return true;
		}

		// Native scroll on every device: no scroll hijacking, so wheel, trackpad,
		// keyboard, scrollbar, anchors and iframes (WordPress Playground) behave
		// exactly as the visitor expects. We only measure velocity for effects.
		ScrollTrigger.config( { ignoreMobileResize: true } );
		let last = scrollY, lastT = performance.now();
		addEventListener( 'scroll', () => {
			const now = performance.now();
			const v = ( ( scrollY - last ) / Math.max( 1, now - lastT ) ) * 16;
			Ferro.velocity = Math.max( -60, Math.min( 60, v ) );
			last = scrollY; lastT = now;
		}, { passive: true } );
		gsap.ticker.add( () => ( Ferro.velocity *= 0.9 ) );
		return true;
	};
} )();
