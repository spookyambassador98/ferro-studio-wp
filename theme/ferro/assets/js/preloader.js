/**
 * Preloader on every full page load (not under the page-transition curtain),
 * skippable with a click/key. It holds on the finished page until the window
 * has loaded and has been on screen for a moment, so it is never missed.
 * While the counter runs 000 → 100, four sheets of a web page fly in as an
 * exploded stack and snap together into one page; the wordmark rises out
 * of masks; then the whole sheet lifts away. ~1.9s in total.
 */
( function ( Ferro ) {
	'use strict';

	Ferro.module( 'preloader', () => {
		const html = document.documentElement;
		const el = document.querySelector( '.ferro-preloader' );
		const visible = el && getComputedStyle( el ).display !== 'none';
		if ( ! visible ) {
			// Reduced motion, or arrival under the curtain (handled by curtain.js).
			if ( ! html.classList.contains( 'is-transit' ) ) Ferro.enter();
			return;
		}
		try { sessionStorage.setItem( 'ferro:seen', '1' ); } catch ( e ) {}

		el.style.animation = 'none';
		const { gsap } = window;
		const num = el.querySelector( '.ferro-preloader__num' );
		const bar = el.querySelector( '.ferro-preloader__bar i' );
		const sheets = el.querySelectorAll( '.ferro-preloader__kit i' );
		const kit = el.querySelector( '.ferro-preloader__kit' );
		const letters = el.querySelectorAll( '.ferro-preloader__word .ferro-mask > span' );
		const counter = { v: 0 };
		const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise( ( r ) => addEventListener( 'load', r, { once: true } ) );
		const ready = loaded.then( () => new Promise( ( r ) => setTimeout( r, 700 ) ) );

		gsap.set( kit, { rotateX: 56, rotateZ: -34, transformStyle: 'preserve-3d' } );
		gsap.set( sheets, { z: ( i ) => i * 46, y: -40, opacity: 0 } );
		gsap.set( letters, { yPercent: 110 } );

		const tl = gsap.timeline( { defaults: { ease: 'ferro.out' } } );
		tl.to( counter, {
			v: 100, duration: 1.55, ease: 'power2.inOut',
			onUpdate: () => {
				num.textContent = String( Math.round( counter.v ) ).padStart( 3, '0' );
				bar.style.transform = `scaleX(${ counter.v / 100 })`;
			},
		}, 0 )
			.to( sheets, { y: 0, opacity: 1, duration: 0.6, stagger: 0.09 }, 0.05 )
			.to( kit, { rotateX: 0, rotateZ: 0, duration: 0.9, ease: 'ferro.inout' }, 0.7 )
			.to( sheets, { z: 0, duration: 0.9, ease: 'ferro.inout' }, 0.7 )
			.to( letters, { yPercent: 0, duration: 0.9, stagger: 0.04 }, 0.95 )
			.addPause( 1.75, () => ready.then( () => tl.play() ) )
			.add( 'out', 1.76 )
			.to( el, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'ferro.inout' }, 'out' )
			.to( [ kit, el.querySelector( '.ferro-preloader__word' ) ], { y: -80, duration: 1, ease: 'ferro.inout' }, 'out' )
			.call( () => Ferro.enter(), null, 'out+=0.35' )
			.set( el, { display: 'none' } );
		gsap.set( el, { clipPath: 'inset(0% 0% 0% 0%)' } );

		const skip = () => tl.progress() < 0.9 && tl.seek( 'out' ).play();
		// Hard limit: whatever happens, the page is shown within ~6 seconds.
		setTimeout( () => tl.progress() < 0.6 && skip(), 6000 );
		el.addEventListener( 'click', skip );
		addEventListener( 'keydown', skip, { once: true } );
	} );
} )( window.Ferro );
