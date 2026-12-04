/**
 * Interaction layer: a physical cursor (difference blend, squash & stretch
 * with speed, grows over links, contextual labels), magnetic buttons, the
 * sliding pill under the header navigation, and tilt + glare on cards.
 * Pointer-only effects are skipped on touch devices.
 */
( function ( Ferro ) {
	'use strict';

	Ferro.module( 'interaction', () => {
		const { gsap } = window;
		const $ = ( s, c = document ) => Array.from( c.querySelectorAll( s ) );
		const i18n = Ferro.config.i18n || {};

		/* Header pill: slides to the hovered item, rests on the current one */
		$( '.ferro-nav .wp-block-navigation__container' ).forEach( ( list ) => {
			const pill = document.createElement( 'span' );
			pill.className = 'ferro-nav__pill';
			pill.setAttribute( 'aria-hidden', 'true' );
			list.prepend( pill );
			const items = $( ':scope > .wp-block-navigation-item', list );
			const here = items.find( ( li ) => {
				const a = li.querySelector( 'a' );
				return a && a.pathname !== '/' && location.pathname.startsWith( a.pathname );
			} );
			const moveTo = ( li, instant ) => {
				items.forEach( ( x ) => x.classList.toggle( 'is-hot', x === li ) );
				if ( ! li ) return gsap.to( pill, { opacity: 0, duration: 0.3 } );
				const r = li.getBoundingClientRect(), p = list.getBoundingClientRect();
				gsap.to( pill, { x: r.left - p.left, width: r.width, opacity: 1, duration: instant ? 0 : 0.55, ease: 'ferro.spring' } );
			};
			items.forEach( ( li ) => li.addEventListener( 'pointerenter', () => moveTo( li ) ) );
			list.addEventListener( 'pointerleave', () => moveTo( here ) );
			Ferro.entered.then( () => moveTo( here, true ) );
			addEventListener( 'resize', () => moveTo( here, true ) );
		} );

		/* Card glare follows the pointer (cheap, everywhere) */
		document.addEventListener( 'pointermove', ( e ) => {
			const card = e.target.closest?.( '.ferro-tilt' );
			if ( ! card ) return;
			const r = card.getBoundingClientRect();
			card.style.setProperty( '--mx', `${ e.clientX - r.left }px` );
			card.style.setProperty( '--my', `${ e.clientY - r.top }px` );
		}, { passive: true } );

		if ( Ferro.touch || Ferro.reduced ) return;

		/* Cursor ------------------------------------------------------- */
		const cursor = document.querySelector( '.ferro-cursor' );
		if ( cursor ) {
			const dot = cursor.querySelector( '.ferro-cursor__dot' );
			const label = cursor.querySelector( '.ferro-cursor__label' );
			const tgt = { x: innerWidth / 2, y: innerHeight / 2 };
			const c = { ...tgt };
			let vx = 0, vy = 0;
			addEventListener( 'pointermove', ( e ) => { tgt.x = e.clientX; tgt.y = e.clientY; }, { passive: true } );
			document.addEventListener( 'pointerleave', () => gsap.to( cursor, { autoAlpha: 0, duration: 0.3 } ) );
			document.addEventListener( 'pointerenter', () => gsap.to( cursor, { autoAlpha: 1, duration: 0.3 } ) );
			gsap.ticker.add( () => {
				const dx = tgt.x - c.x, dy = tgt.y - c.y;
				if ( Math.abs( dx ) + Math.abs( dy ) < 0.1 && Math.abs( vx ) + Math.abs( vy ) < 0.1 ) return;
				c.x += dx * 0.22; c.y += dy * 0.22;
				vx += ( dx - vx ) * 0.2; vy += ( dy - vy ) * 0.2;
				const s = Math.min( Math.hypot( vx, vy ) / 70, 0.45 );
				const a = Math.atan2( vy, vx ) * 57.2958;
				cursor.style.transform = `translate3d(${ c.x }px, ${ c.y }px, 0)`;
				dot.style.rotate = `${ a }deg`;
				dot.style.scale = `${ 1 + s } ${ 1 - s * 0.6 }`;
			} );
			const labelFor = ( el ) => {
				if ( el.dataset.cursor ) return el.dataset.cursor;
				if ( el.closest( '.ferro-index__row, .ferro-card' ) ) return i18n.case || i18n.view;
				if ( el.closest( '.ferro-product__media' ) ) return i18n.view;
				return '';
			};
			document.addEventListener( 'pointerover', ( e ) => {
				const el = e.target.closest( 'a, button, [data-cursor], label, input[type=submit], summary' );
				const shelf = ! el && e.target.closest( '.ferro-shelf' );
				const text = el ? labelFor( el ) : shelf ? i18n.drag || '' : '';
				cursor.classList.toggle( 'is-link', !! el && ! text );
				cursor.classList.toggle( 'is-label', !! text );
				if ( text ) label.textContent = text;
			} );
		}

		/* Magnetic buttons -------------------------------------------- */
		$( '.wp-block-button__link, .ferro-toggle, .wc-block-mini-cart__button, .ferro-btn' ).forEach( ( el ) => {
			const xTo = gsap.quickTo( el, 'x', { duration: 0.6, ease: 'power3.out' } );
			const yTo = gsap.quickTo( el, 'y', { duration: 0.6, ease: 'power3.out' } );
			el.addEventListener( 'pointermove', ( e ) => {
				const r = el.getBoundingClientRect();
				xTo( ( e.clientX - r.left - r.width / 2 ) * 0.3 );
				yTo( ( e.clientY - r.top - r.height / 2 ) * 0.4 );
			} );
			el.addEventListener( 'pointerleave', () => { xTo( 0 ); yTo( 0 ); } );
		} );

		/* Tilt -------------------------------------------------------- */
		$( '.ferro-tilt' ).forEach( ( el ) => {
			const rx = gsap.quickTo( el, 'rotationX', { duration: 0.8, ease: 'power3.out' } );
			const ry = gsap.quickTo( el, 'rotationY', { duration: 0.8, ease: 'power3.out' } );
			gsap.set( el, { transformPerspective: 900 } );
			el.addEventListener( 'pointermove', ( e ) => {
				const r = el.getBoundingClientRect();
				ry( ( ( e.clientX - r.left ) / r.width - 0.5 ) * 10 );
				rx( -( ( e.clientY - r.top ) / r.height - 0.5 ) * 10 );
			} );
			el.addEventListener( 'pointerleave', () => { rx( 0 ); ry( 0 ); } );
		} );
	} );
} )( window.Ferro );
