/**
 * Preloader: wordmark letters rise through masks while a counter runs
 * 000 → 100, then the molten sheet drains upward with a dripping (bulging)
 * edge. Once per session, skippable (click / any key), never longer than ~2.4s.
 */
( function ( Ferro ) {
	'use strict';

	Ferro.module( 'preloader', function () {
		const { gsap } = window;
		const el = document.querySelector( '.ferro-preloader' );
		const shown = el && getComputedStyle( el ).display !== 'none';

		if ( ! shown ) {
			// Returning visitor, reduced motion or arriving through the page curtain.
			if ( ! document.documentElement.classList.contains( 'is-transit' ) ) Ferro.enter();
			el?.remove();
			return;
		}

		Ferro.lenis?.stop();
		const letters = el.querySelectorAll( '.ferro-preloader__word .ferro-mask > span' );
		const num = el.querySelector( '.ferro-preloader__num' );
		const bar = el.querySelector( '.ferro-preloader__bar i' );
		const sheet = el.querySelector( '.ferro-preloader__sheet path' );
		const inner = el.querySelector( '.ferro-preloader__inner' );
		const counter = { v: 0 };

		el.style.animation = 'none'; // JS is alive: cancel the CSS failsafe.

		const tl = gsap.timeline( {
			onComplete() {
				try { sessionStorage.setItem( 'ferro:seen', '1' ); } catch ( e ) {}
				el.remove();
			},
		} );

		tl.to( letters, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.07 }, 0.1 )
			.to( counter, {
				v: 100, duration: 1.5, ease: 'power2.inOut',
				onUpdate: () => ( num.textContent = String( Math.round( counter.v ) ).padStart( 3, '0' ) ),
			}, 0 )
			.to( bar, { scaleX: 1, duration: 1.5, ease: 'power2.inOut' }, 0 )
			.to( letters, { yPercent: -105, duration: 0.6, ease: 'ferro.snap', stagger: 0.04 }, '>-0.05' )
			.to( inner, { autoAlpha: 0, duration: 0.3 }, '<0.25' )
			.add( () => {
				Ferro.lenis?.start();
				Ferro.enter();
			}, '<' )
			// Liquid drain: bottom edge rises, the centre hangs lower like a drip.
			.to( sheet, { attr: { d: 'M0 0H100V55Q50 100 0 55Z' }, duration: 0.55, ease: 'power2.in' }, '<' )
			.to( sheet, { attr: { d: 'M0 0H100V0Q50 0 0 0Z' }, duration: 0.7, ease: 'power3.out' } );

		const skip = () => tl.timeScale( 4 );
		el.addEventListener( 'click', skip, { once: true } );
		addEventListener( 'keydown', skip, { once: true } );
	} );
} )( window.Ferro );
