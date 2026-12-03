/**
 * FERRO motion core.
 *
 * - Registers GSAP plugins and the brand easings.
 * - Runs Lenis smooth scroll from gsap.ticker so Lenis and ScrollTrigger share ONE RAF loop.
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
		lenis: null,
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
			if ( Ferro.lenis ) Ferro.lenis.scrollTo( target, { duration: 1.6, easing: ( t ) => 1 - Math.pow( 1 - t, 4 ), ...opts } );
			else ( typeof target === 'number' ? window.scrollTo( 0, target ) : document.querySelector( target )?.scrollIntoView() );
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

		// Smooth scroll — skipped on touch devices (native momentum feels better there).
		if ( window.Lenis && ! Ferro.touch ) {
			const lenis = ( Ferro.lenis = new window.Lenis( { lerp: 0.085, wheelMultiplier: 1, smoothWheel: true } ) );
			lenis.on( 'scroll', ( l ) => {
				Ferro.velocity = l.velocity;
				ScrollTrigger.update();
			} );
			gsap.ticker.add( ( t ) => lenis.raf( t * 1000 ) );
			gsap.ticker.lagSmoothing( 0 );
		} else {
			// Native scroll still reports velocity for the marquee / shader.
			let last = scrollY, lastT = performance.now();
			addEventListener( 'scroll', () => {
				const now = performance.now();
				Ferro.velocity = ( ( scrollY - last ) / Math.max( 1, now - lastT ) ) * 16;
				last = scrollY; lastT = now;
			}, { passive: true } );
			gsap.ticker.add( () => ( Ferro.velocity *= 0.9 ) );
		}
		return true;
	};
} )();
