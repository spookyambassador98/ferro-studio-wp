/**
 * Departure-board scramble: mono labels (slates, meta, timecodes) shuffle
 * through random glyphs before settling — when they reach the screen, and
 * on hover for navigation links and filters.
 */
( function ( Ferro ) {
	'use strict';

	const GLYPHS = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ0123456789#%&*+=/<>';

	/** Scramble an element's text into place. Only for leaf elements. */
	Ferro.scramble = function ( el, { duration = 0.9, delay = 0 } = {} ) {
		if ( Ferro.reduced || el.children.length || el._scrambling ) return;
		const final = el.dataset.text || ( el.dataset.text = el.textContent );
		if ( ! final.trim() ) return;
		el._scrambling = true;
		const len = final.length;
		const o = { p: 0 };
		window.gsap.to( o, {
			p: 1, duration, delay, ease: 'none',
			onUpdate() {
				const settled = Math.floor( o.p * len );
				let out = final.slice( 0, settled );
				for ( let i = settled; i < len; i++ ) {
					const c = final[ i ];
					out += c === ' ' || c === ' ' ? c : GLYPHS[ ( Math.random() * GLYPHS.length ) | 0 ];
				}
				el.textContent = out;
			},
			onComplete() {
				el.textContent = final;
				el._scrambling = false;
			},
		} );
	};

	Ferro.module( 'type', function () {
		if ( Ferro.reduced ) return;
		const { ScrollTrigger } = window;
		const $ = ( s ) => Array.from( document.querySelectorAll( s ) );

		// Labels shuffle in as they reach the screen.
		$( '.is-style-ferro-label, .ferro-meta__v, .ferro-hero__hint span, .ferro-footer__bar p, .ferro-step__n, .ferro-index__cols span' ).forEach( ( el ) => {
			if ( el.children.length ) return;
			if ( el.closest( '.ferro-hero' ) ) {
				Ferro.entered.then( () => Ferro.scramble( el, { delay: 0.4 + Math.random() * 0.5, duration: 1 } ) );
				return;
			}
			ScrollTrigger.create( { trigger: el, start: 'top 92%', once: true, onEnter: () => Ferro.scramble( el ) } );
		} );

		// Nav links and filters shuffle on hover (desktop only).
		if ( ! Ferro.touch ) {
			document.addEventListener( 'pointerover', ( e ) => {
				const a = e.target.closest?.( '.ferro-nav a.wp-block-navigation-item__content, .ferro-filter a' );
				if ( ! a ) return;
				const leaf = a.querySelector( '.wp-block-navigation-item__label' ) || ( a.children.length ? null : a );
				if ( leaf ) Ferro.scramble( leaf, { duration: 0.45 } );
			} );
		}
	} );
} )( window.Ferro );
