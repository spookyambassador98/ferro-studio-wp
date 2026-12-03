/**
 * Preloader: a film leader. The sweep runs round the dial 3 → 2 → 1 while
 * the counter climbs 000 → 100 and the timecode ticks; then FERRO rises
 * through masks and the dark sheet lifts away with a bending edge.
 * Once per session, skippable (click / any key), under 2.6s in total, content shows from 1.75s.
 */
( function ( Ferro ) {
	'use strict';

	const tc = ( s ) => {
		const f = Math.floor( ( s % 1 ) * 24 ), t = Math.floor( s );
		return [ Math.floor( t / 3600 ), Math.floor( t / 60 ) % 60, t % 60, f ].map( ( n ) => String( n ).padStart( 2, '0' ) ).join( ':' );
	};
	Ferro.timecode = tc;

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

		const $ = ( s ) => el.querySelector( s );
		const letters = el.querySelectorAll( '.ferro-preloader__word .ferro-mask > span' );
		const leader = $( '.ferro-leader' );
		const n = $( '.ferro-leader__n' );
		const sweep = $( '.ferro-leader__sweep' );
		const num = $( '.ferro-preloader__num' );
		const time = $( '.ferro-preloader__tc' );
		const bar = $( '.ferro-preloader__bar i' );
		const inner = $( '.ferro-preloader__inner' );
		const path = $( '.ferro-sheet path' );
		const o = { v: 0, a: 0 };

		el.style.animation = 'none'; // JS is alive: cancel the CSS failsafe.
		// CSS parks the letters with translateY(105%); hand that over to yPercent.
		gsap.set( letters, { y: 0, yPercent: 105 } );

		const tl = gsap.timeline( {
			onComplete() {
				try { sessionStorage.setItem( 'ferro:seen', '1' ); } catch ( e ) {}
				el.remove();
			},
		} );

		// Leader: three sweeps of 0.33s, the number flips on each lap.
		tl.to( o, {
			a: 3, duration: 0.99, ease: 'none',
			onUpdate() {
				const lap = Math.min( 2, Math.floor( o.a ) );
				n.textContent = String( 3 - lap );
				sweep.style.setProperty( '--sweep', ( ( o.a % 1 ) * 360 ).toFixed( 1 ) + 'deg' );
			},
		}, 0 )
			.to( o, {
				v: 100, duration: 1.05, ease: 'power2.inOut',
				onUpdate() {
					num.textContent = String( Math.round( o.v ) ).padStart( 3, '0' );
					time.textContent = tc( o.v / 40 );
				},
			}, 0 )
			.to( bar, { scaleX: 1, duration: 1.05, ease: 'power2.inOut' }, 0 )
			.to( leader, { scale: 0.6, autoAlpha: 0, duration: 0.35, ease: 'expo.in' }, 0.9 )
			.to( letters, { yPercent: 0, duration: 0.6, ease: 'expo.out', stagger: 0.04 }, 1.1 )
			.to( letters, { yPercent: -105, duration: 0.45, ease: 'ferro.snap', stagger: 0.03 }, 1.6 )
			.to( inner, { autoAlpha: 0, duration: 0.25 }, 1.7 )
			.add( () => Ferro.enter(), 1.75 )
			// Sheet lifts: the middle lags behind, then the edge snaps flat.
			.to( path, { attr: { d: 'M0 0 H100 V45 Q50 92 0 45 Z' }, duration: 0.42, ease: 'power3.in' }, 1.7 )
			.to( path, { attr: { d: 'M0 0 H100 V0 Q50 0 0 0 Z' }, duration: 0.42, ease: 'power3.out' } );

		const skip = () => tl.timeScale( 4 );
		el.addEventListener( 'click', skip, { once: true } );
		addEventListener( 'keydown', skip, { once: true } );
	} );
} )( window.Ferro );
