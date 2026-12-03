/**
 * Living type.
 *
 * 1. Liquid letters — the display face (Roboto Flex) is variable in weight
 *    and width. Letters near the magnet (cursor) swell and widen, as if the
 *    metal were pulled toward it; on touch screens an invisible magnet
 *    sweeps across the line on its own. Used by the hero title and any
 *    heading with the class "ferro-liquid-type".
 *
 * 2. Departure-board scramble — mono labels shuffle through random glyphs
 *    before settling, when they enter the screen and on hover for nav and
 *    buttons.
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

	/**
	 * Liquid letters for an array of char elements (from SplitText).
	 * Base weight/width are read from CSS so editors' choices are kept.
	 */
	Ferro.liquidType = function ( host, chars ) { // eslint-disable-line no-param-reassign
		if ( Ferro.reduced || ! chars.length ) return;
		if ( host._liquid ) return host._liquid( chars ); // re-split on resize
		const { gsap } = window;
		const cs = getComputedStyle( host );
		const baseW = parseFloat( cs.fontWeight ) || 700;
		const baseS = parseFloat( cs.fontStretch ) || 100;
		const maxW = Math.min( 1000, baseW + 240 );
		const maxS = Math.min( 151, baseS + 26 );
		let centres = [];
		const measure = () => {
			chars.forEach( ( c ) => { c.style.fontWeight = ''; c.style.fontStretch = ''; } );
			const hr = host.getBoundingClientRect();
			centres = chars.map( ( c ) => {
				const r = c.getBoundingClientRect();
				return [ r.left - hr.left + r.width / 2, r.top - hr.top + r.height / 2 ];
			} );
		};
		measure();
		host._liquid = ( next ) => { chars = next; cur.length = 0; next.forEach( () => cur.push( 0 ) ); measure(); };
		addEventListener( 'resize', () => gsap.delayedCall( 0.2, measure ) );
		document.fonts?.ready.then( measure );

		const m = { x: -9999, y: -9999, tx: -9999, ty: -9999, last: 0 };
		addEventListener( 'pointermove', ( e ) => { m.tx = e.clientX; m.ty = e.clientY; m.last = performance.now(); }, { passive: true } );
		const cur = chars.map( () => 0 );
		let visible = true;
		new IntersectionObserver( ( [ en ] ) => ( visible = en.isIntersecting ) ).observe( host );

		gsap.ticker.add( () => {
			if ( ! visible ) return;
			const hr = host.getBoundingClientRect();
			const idle = Ferro.touch || performance.now() - m.last > 2500;
			let mx, my;
			if ( idle ) {
				// A slow autonomous magnet sweeps along the lines.
				const t = performance.now() / 1000;
				mx = hr.width * ( 0.5 + 0.55 * Math.sin( t * 0.55 ) );
				my = hr.height * ( 0.5 + 0.45 * Math.sin( t * 0.9 ) );
			} else {
				mx = m.tx - hr.left;
				my = m.ty - hr.top;
			}
			m.x += ( mx - m.x ) * 0.12;
			m.y += ( my - m.y ) * 0.12;
			const reach = Math.max( 140, hr.height * 0.45 );
			for ( let i = 0; i < chars.length; i++ ) {
				const c = centres[ i ];
				if ( ! c ) continue;
				const d = Math.hypot( c[ 0 ] - m.x, ( c[ 1 ] - m.y ) * 1.4 );
				const target = Math.exp( -( d * d ) / ( 2 * reach * reach ) );
				cur[ i ] += ( target - cur[ i ] ) * 0.18;
				const v = cur[ i ];
				if ( v < 0.002 && ! chars[ i ].style.fontWeight ) continue;
				chars[ i ].style.fontWeight = ( baseW + ( maxW - baseW ) * v ).toFixed( 0 );
				chars[ i ].style.fontStretch = ( baseS + ( maxS - baseS ) * v ).toFixed( 1 ) + '%';
			}
		} );
	};

	Ferro.module( 'type', function () {
		if ( Ferro.reduced ) return;
		const { ScrollTrigger } = window;
		const $ = ( s ) => Array.from( document.querySelectorAll( s ) );

		// Labels shuffle in as they reach the screen.
		$( '.is-style-ferro-label, .ferro-meta__v, .ferro-tags li, .ferro-fluid__hint span, .ferro-footer__bar p' ).forEach( ( el ) => {
			if ( el.children.length ) return;
			const inHero = el.closest( '.ferro-hero' );
			if ( inHero ) {
				Ferro.entered.then( () => Ferro.scramble( el, { delay: 0.5 + Math.random() * 0.5, duration: 1.1 } ) );
				return;
			}
			ScrollTrigger.create( { trigger: el, start: 'top 92%', once: true, onEnter: () => Ferro.scramble( el ) } );
		} );

		// Nav links and mono buttons shuffle on hover (desktop only).
		if ( ! Ferro.touch ) {
			document.addEventListener( 'pointerover', ( e ) => {
				const a = e.target.closest?.( '.ferro-nav .wp-block-navigation-item__label, .ferro-nav a.wp-block-navigation-item__content, .ferro-filter a, .ferro-index__cta' );
				if ( ! a ) return;
				const leaf = a.children.length ? a.querySelector( '.wp-block-navigation-item__label' ) : a;
				if ( leaf ) Ferro.scramble( leaf, { duration: 0.45 } );
			} );
		}
	} );
} )( window.Ferro );
