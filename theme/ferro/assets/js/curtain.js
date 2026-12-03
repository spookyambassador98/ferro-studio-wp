/**
 * Liquid page transitions for a classic multi-page WordPress site.
 *
 * Leaving: two SVG sheets (magnet, then bone) rise with a bulging top edge
 * (we tween the path's `d`), the destination's name rises through a mask,
 * then the browser navigates normally — URLs, SEO, WooCommerce forms and
 * caching are untouched.
 * Arriving: the page boots already covered (class set in <head>) and the
 * sheet drains downward with a sagging edge.
 */
( function ( Ferro ) {
	'use strict';

	const EMPTY_BOTTOM = 'M0 100H100V100Q50 100 0 100Z';
	const BULGE_UP = 'M0 100H100V45Q50 -5 0 45Z';
	const FULL = 'M0 100H100V0Q50 0 0 0Z';
	const SAG = 'M0 100H100V55Q50 105 0 55Z';

	function eligible( a, e ) {
		if ( ! a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ) return false;
		if ( a.target && a.target !== '_self' ) return false;
		if ( a.hasAttribute( 'download' ) || a.dataset.noTransition !== undefined ) return false;
		const url = new URL( a.href, location.href );
		if ( url.origin !== location.origin ) return false;
		if ( /\/wp-(admin|login)|\/feed\/?$|add-to-cart=|wc-ajax|customer-logout/.test( url.href ) ) return false;
		if ( /\.(pdf|zip|jpe?g|png|webp|gif|svg|mp4)$/i.test( url.pathname ) ) return false;
		if ( a.closest( '.wc-block-mini-cart__drawer, .wp-block-navigation__responsive-container.is-menu-open' ) && a.getAttribute( 'href' ).startsWith( '#' ) ) return false;
		if ( url.pathname === location.pathname && url.search === location.search ) {
			return url.hash ? 'hash' : false;
		}
		return true;
	}

	Ferro.module( 'curtain', function () {
		const { gsap } = window;
		const root = document.querySelector( '.ferro-curtain' );
		if ( ! root ) return;
		const a = root.querySelector( '.ferro-curtain__a' );
		const b = root.querySelector( '.ferro-curtain__b' );
		const label = root.querySelector( '.ferro-curtain__label .ferro-mask > span' );
		const html = document.documentElement;

		/* Arrive ---------------------------------------------------------- */
		if ( html.classList.contains( 'is-transit' ) ) {
			try { sessionStorage.removeItem( 'ferro:transit' ); } catch ( e ) {}
			gsap.set( b, { attr: { d: FULL } } );
			html.classList.remove( 'is-transit' );
			root.classList.add( 'is-busy' );
			gsap.timeline( { delay: 0.05, onComplete: () => root.classList.remove( 'is-busy' ) } )
				.add( () => Ferro.enter(), 0.15 )
				.to( b, { attr: { d: SAG }, duration: 0.5, ease: 'power2.in' } )
				.to( b, { attr: { d: 'M0 100H100V100Q50 100 0 100Z' }, duration: 0.6, ease: 'power3.out' } );
		}

		// Back/forward cache: never come back to a covered page.
		addEventListener( 'pageshow', ( e ) => {
			if ( e.persisted ) {
				gsap.set( [ a, b ], { attr: { d: EMPTY_BOTTOM } } );
				gsap.set( label, { yPercent: 110 } );
				root.classList.remove( 'is-busy' );
				Ferro.lenis?.start();
			}
		} );

		if ( Ferro.reduced ) return;

		/* Leave ----------------------------------------------------------- */
		document.addEventListener( 'click', ( e ) => {
			const link = e.target.closest( 'a[href]' );
			const ok = eligible( link, e );
			if ( ! ok ) return;
			e.preventDefault();

			if ( ok === 'hash' ) {
				const hash = new URL( link.href ).hash;
				Ferro.scrollTo( hash === '#top' ? 0 : hash );
				return;
			}

			const text = ( link.dataset.transitionLabel || link.textContent || '' ).replace( /[↗→←↑↓]/g, '' ).trim().slice( 0, 28 );
			label.textContent = text || 'FERRO';
			root.classList.add( 'is-busy' );
			Ferro.lenis?.stop();
			try { sessionStorage.setItem( 'ferro:transit', '1' ); } catch ( err ) {}

			gsap.timeline( { onComplete: () => ( location.href = link.href ) } )
				.set( [ a, b ], { attr: { d: EMPTY_BOTTOM } } )
				.to( a, { attr: { d: BULGE_UP }, duration: 0.45, ease: 'power2.in' } )
				.to( a, { attr: { d: FULL }, duration: 0.45, ease: 'power3.out' } )
				.to( b, { attr: { d: BULGE_UP }, duration: 0.45, ease: 'power2.in' }, 0.14 )
				.to( b, { attr: { d: FULL }, duration: 0.45, ease: 'power3.out' }, '>' )
				.fromTo( label, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, 0.55 );
		} );

		// Warm the next page while the curtain runs.
		document.addEventListener( 'pointerover', ( e ) => {
			const link = e.target.closest( 'a[href]' );
			if ( ! link || link.dataset.prefetched || eligible( link, { button: 0 } ) !== true ) return;
			link.dataset.prefetched = '1';
			const l = document.createElement( 'link' );
			l.rel = 'prefetch';
			l.href = link.href;
			document.head.appendChild( l );
		}, { passive: true } );
	} );
} )( window.Ferro );
