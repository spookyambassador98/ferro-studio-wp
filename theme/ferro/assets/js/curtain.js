/**
 * Page transitions for a classic multi-page WordPress site.
 *
 * Leaving: a cobalt sheet rises with a domed top edge and names the next
 * page in italic; then the browser navigates normally (URLs, SEO,
 * WooCommerce forms and caching stay untouched).
 * Arriving: the page boots covered (class set in <head>) and the sheet
 * lifts off the top, its lower edge lagging in the middle.
 */
( function ( Ferro ) {
	'use strict';

	const UP = { from: 'M0 100 L100 100 L100 100 Q50 100 0 100 Z', mid: 'M0 100 L100 100 L100 44 Q50 -8 0 44 Z', full: 'M0 100 L100 100 L100 0 Q50 0 0 0 Z' };
	const OFF = { full: 'M0 0 L100 0 L100 100 Q50 100 0 100 Z', mid: 'M0 0 L100 0 L100 50 Q50 104 0 50 Z', gone: 'M0 0 L100 0 L100 0 Q50 0 0 0 Z' };

	function eligible( a, e ) {
		if ( ! a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ) return false;
		if ( a.target && a.target !== '_self' ) return false;
		if ( a.hasAttribute( 'download' ) || a.dataset.noTransition !== undefined ) return false;
		const url = new URL( a.href, location.href );
		if ( url.origin !== location.origin ) return false;
		if ( /\/wp-(admin|login)|\/feed\/?$|add-to-cart=|wc-ajax|customer-logout|remove_item/.test( url.href ) ) return false;
		if ( /\.(pdf|zip|jpe?g|png|webp|gif|svg|mp4)$/i.test( url.pathname ) ) return false;
		if ( a.closest( '.wc-block-mini-cart__drawer' ) && a.getAttribute( 'href' ).startsWith( '#' ) ) return false;
		if ( url.pathname === location.pathname && url.search === location.search ) return url.hash ? 'hash' : false;
		return true;
	}

	Ferro.module( 'curtain', () => {
		const { gsap } = window;
		const root = document.querySelector( '.ferro-curtain' );
		if ( ! root ) return;
		const path = root.querySelector( 'path' );
		const label = root.querySelector( '.ferro-curtain__label' );
		const word = root.querySelector( '.ferro-curtain__label .ferro-mask > span' );
		const html = document.documentElement;

		const reset = () => {
			if ( Ferro._entered ) Ferro.lenis?.start();
			gsap.set( path, { attr: { d: UP.from } } );
			gsap.set( label, { autoAlpha: 0, y: 0 } );
			gsap.set( word, { yPercent: 110 } );
			gsap.set( root, { visibility: 'hidden' } );
			root.classList.remove( 'is-cover' );
		};

		/* Arrive -------------------------------------------------------- */
		if ( html.classList.contains( 'is-transit' ) ) {
			try { sessionStorage.removeItem( 'ferro:transit' ); } catch ( e ) {}
			gsap.set( path, { attr: { d: OFF.full } } );
			gsap.set( label, { autoAlpha: 0 } );
			gsap.set( root, { visibility: 'visible' } );
			html.classList.remove( 'is-transit' );
			gsap.timeline( { delay: 0.05, onComplete: reset } )
				.add( () => Ferro.enter(), 0.2 )
				.to( path, { attr: { d: OFF.mid }, duration: 0.45, ease: 'power3.in' } )
				.to( path, { attr: { d: OFF.gone }, duration: 0.5, ease: 'power3.out' } );
		} else {
			reset();
		}

		// Back/forward cache: never come back to a covered page.
		addEventListener( 'pageshow', ( e ) => e.persisted && reset() );

		if ( Ferro.reduced ) return;

		/* Leave --------------------------------------------------------- */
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
			document.body.classList.remove( 'is-menu-open' );

			const text = ( link.dataset.transitionLabel || link.getAttribute( 'aria-label' ) || link.textContent || '' )
				.replace( /[↗↘→←↑↓()0-9]/g, '' ).replace( /\s+/g, ' ' ).trim().slice( 0, 26 );
			word.textContent = text || ( Ferro.config.i18n?.home || 'FERRO' );
			Ferro.lenis?.stop();
			try { sessionStorage.setItem( 'ferro:transit', '1' ); } catch ( err ) {}

			let gone = false;
			const go = () => { if ( ! gone ) { gone = true; location.href = link.href; } };
			gsap.timeline( { onComplete: go } )
				.set( root, { visibility: 'visible' } )
				.set( path, { attr: { d: UP.from } } )
				.to( path, { attr: { d: UP.mid }, duration: 0.4, ease: 'power3.in' } )
				.to( path, { attr: { d: UP.full }, duration: 0.42, ease: 'power3.out' } )
				.set( label, { autoAlpha: 1 }, 0.45 )
				.fromTo( word, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, 0.5 )
				.to( {}, { duration: 0.1 } );
			setTimeout( go, 1800 ); // never strand the visitor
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
