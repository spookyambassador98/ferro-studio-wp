/**
 * FERRO motion core.
 *
 * - Registers GSAP plugins and the brand easings.
 * - Smooth wheel scrolling with Lenis (same feel as the reference: lerp .09),
 *   driven from gsap.ticker so Lenis and ScrollTrigger share one RAF loop.
 *   Touch devices keep native momentum scrolling. Tracks scroll velocity.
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
		touch: ! matchMedia( '(any-pointer: fine)' ).matches,
		mobile: () => innerWidth < 782,
		modules: [],
		velocity: 0,
		lenis: null,

		/** Bus */
		on( name, fn ) { ( listeners[ name ] ||= [] ).push( fn ); },
		emit( name, data ) { ( listeners[ name ] || [] ).forEach( ( fn ) => fn( data ) ); },

		/** Resolved when the page is revealed (after preloader or curtain). */
		entered: new Promise( ( r ) => ( resolveEntered = r ) ),
		enter() {
			if ( Ferro._entered ) return;
			Ferro._entered = true;
			html.classList.add( 'is-entered' );
			Ferro.lenis?.start();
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
			if ( Ferro.lenis ) return Ferro.lenis.scrollTo( target, { duration: 1.4, easing: ( t ) => 1 - Math.pow( 1 - t, 4 ), offset: typeof target === 'number' ? 0 : -16, ...opts } );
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
		CustomEase.create( 'ferro.inout', '0.76, 0, 0.24, 1' );
		CustomEase.create( 'ferro.snap', '0.65, 0.05, 0, 1' );
		CustomEase.create( 'ferro.spring', '0.34, 1.56, 0.64, 1' );
		gsap.defaults( { ease: 'ferro.out', duration: 1 } );
		// Animations follow real time: on a busy page (a heavy first load, the
		// Playground demo) GSAP would otherwise slow everything down to a crawl.
		gsap.ticker.lagSmoothing( 0 );

		if ( Ferro.reduced ) {
			gsap.globalTimeline.timeScale( 100 ); // anything left animates instantly
			return true;
		}

		ScrollTrigger.config( { ignoreMobileResize: true } );

		// Smooth wheel / trackpad scrolling. A mouse wheel otherwise jumps in
		// 100px steps, which makes scrubbed scenes look choppy. Touch keeps the
		// phone's own momentum (no lag under the finger).
		if ( window.Lenis && ! Ferro.touch ) {
			const lenis = ( Ferro.lenis = new window.Lenis( { lerp: 0.09, wheelMultiplier: 0.9, smoothWheel: true, anchors: true, autoRaf: false } ) );
			lenis.on( 'scroll', ( l ) => {
				Ferro.velocity = Math.max( -60, Math.min( 60, l.velocity ) );
				ScrollTrigger.update();
			} );
			gsap.ticker.add( ( t ) => lenis.raf( t * 1000 ) );
			gsap.ticker.lagSmoothing( 0 );
			if ( ! Ferro._entered ) lenis.stop(); // preloader / curtain still covering the page
		} else {
			let last = scrollY, lastT = performance.now();
			addEventListener( 'scroll', () => {
				const now = performance.now();
				const v = ( ( scrollY - last ) / Math.max( 1, now - lastT ) ) * 16;
				Ferro.velocity = Math.max( -60, Math.min( 60, v ) );
				last = scrollY; lastT = now;
			}, { passive: true } );
			gsap.ticker.add( () => ( Ferro.velocity *= 0.9 ) );
		}
		return true;
	};
} )();
