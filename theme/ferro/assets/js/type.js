/**
 * Kinetic type helpers.
 *
 * 1. Word cycler — inside any heading with the class "ferro-cycle", the
 *    <em> holds several words separated by " / " (editors type them right in
 *    the block editor). The words then flip through a slot, one by one, and
 *    the slot's width eases to fit each word.
 *
 * 2. Departure-board scramble — mono labels shuffle through random glyphs
 *    before settling, when they reach the screen and on hover for nav links.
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

	/** Build the slot for one <em>. Runs before SplitText, which then ignores it. */
	function buildCycle( em ) {
		const words = em.textContent.split( '/' ).map( ( w ) => w.trim() ).filter( Boolean );
		if ( words.length < 2 ) return;
		em.classList.add( 'ferro-cycle__slot' );
		em.setAttribute( 'aria-hidden', 'true' );
		em.innerHTML = '<span class="ferro-cycle__track">' + [ ...words, words[ 0 ] ].map( ( w ) => `<span class="ferro-cycle__word">${ w.replace( /</g, '&lt;' ) }</span>` ).join( '' ) + '</span>';
		const sr = document.createElement( 'span' );
		sr.className = 'screen-reader-text';
		sr.textContent = words.join( ', ' );
		em.after( sr );
		if ( Ferro.reduced ) return;

		const { gsap } = window;
		const track = em.firstElementChild;
		const items = Array.from( track.children );
		const widths = () => items.map( ( w ) => w.getBoundingClientRect().width );
		let w = widths();
		gsap.set( em, { width: w[ 0 ] } );
		addEventListener( 'resize', () => { w = widths(); gsap.set( em, { width: w[ i % words.length ] } ); } );
		document.fonts?.ready.then( () => { w = widths(); gsap.set( em, { width: w[ i % words.length ] } ); } );

		let i = 0;
		const step = () => {
			i++;
			const tl = gsap.timeline();
			tl.to( track, { yPercent: ( -100 / items.length ) * i, duration: 0.9, ease: 'expo.inOut' } )
				.to( em, { width: w[ i % words.length ], duration: 0.9, ease: 'expo.inOut' }, 0 );
			if ( i === words.length ) {
				tl.add( () => { i = 0; gsap.set( track, { yPercent: 0 } ); } );
			}
		};
		let timer = null;
		const start = () => { if ( ! timer ) timer = setInterval( step, 2400 ); };
		const stop = () => { clearInterval( timer ); timer = null; };
		Ferro.entered.then( () => setTimeout( start, 1400 ) );
		// Pause off-screen and in background tabs.
		new IntersectionObserver( ( [ e ] ) => ( e.isIntersecting && Ferro._entered ? start() : stop() ) ).observe( em );
		document.addEventListener( 'visibilitychange', () => ( document.hidden ? stop() : start() ) );
	}

	Ferro.module( 'type', function () {
		document.querySelectorAll( '.ferro-cycle em' ).forEach( buildCycle );
		if ( Ferro.reduced ) return;
		const { ScrollTrigger } = window;
		const $ = ( s ) => Array.from( document.querySelectorAll( s ) );

		// Labels shuffle in as they reach the screen.
		$( '.is-style-ferro-label, .ferro-meta__v, .ferro-tags li, .ferro-hero__hint span, .ferro-footer__bar p' ).forEach( ( el ) => {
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
