/**
 * Shutter page transitions for a classic multi-page WordPress site.
 *
 * Leaving: five columns shoot up from the floor in a quick stagger, the
 * destination's name rises through a mask, then the browser navigates
 * normally — URLs, SEO, WooCommerce forms and caching are untouched.
 * Arriving: the page boots already covered (class set in <head>) and the
 * columns lift away one after another.
 */
( function ( Ferro ) {
	'use strict';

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
		const cols = root.querySelectorAll( '.ferro-shutters i' );
		const label = root.querySelector( '.ferro-curtain__label .ferro-mask > span' );
		const html = document.documentElement;
		const reset = () => {
			gsap.set( cols, { scaleY: 0 } );
			gsap.set( label, { yPercent: 110 } );
			root.classList.remove( 'is-busy' );
		};

		/* Arrive ---------------------------------------------------------- */
		if ( html.classList.contains( 'is-transit' ) ) {
			try { sessionStorage.removeItem( 'ferro:transit' ); } catch ( e ) {}
			gsap.set( cols, { scaleY: 1, transformOrigin: '50% 0%' } );
			html.classList.remove( 'is-transit' );
			root.classList.add( 'is-busy' );
			gsap.timeline( { delay: 0.05, onComplete: () => root.classList.remove( 'is-busy' ) } )
				.add( () => Ferro.enter(), 0.1 )
				.to( cols, { scaleY: 0, duration: 0.7, ease: 'expo.inOut', stagger: { each: 0.05, from: 'start' } } );
		} else {
			reset();
		}

		// Back/forward cache: never come back to a covered page.
		addEventListener( 'pageshow', ( e ) => { if ( e.persisted ) reset(); } );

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
			try { sessionStorage.setItem( 'ferro:transit', '1' ); } catch ( err ) {}

			let gone = false;
			const go = () => { if ( ! gone ) { gone = true; location.href = link.href; } };
			gsap.timeline( { onComplete: go } )
				.set( cols, { transformOrigin: '50% 100%' } )
				.to( cols, { scaleY: 1, duration: 0.6, ease: 'expo.inOut', stagger: { each: 0.05, from: 'end' } } )
				.fromTo( label, { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' }, 0.45 )
				.to( {}, { duration: 0.1 } );
			setTimeout( go, 1600 ); // never strand the visitor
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
