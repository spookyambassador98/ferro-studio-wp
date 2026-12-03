/**
 * Page transitions for a classic multi-page WordPress site.
 *
 * Leaving: a dark sheet rises with a domed edge, a slate names the next
 * scene, the clapper snaps — then the browser navigates normally (URLs, SEO,
 * WooCommerce forms and caching stay untouched).
 * Arriving: the page boots covered (class set in <head>) and the sheet lifts
 * off the top, its lower edge lagging in the middle.
 *
 * Film frames on the home page skip the curtain: where the browser supports
 * cross-document View Transitions, the clicked frame morphs into the case
 * cover on the next page (view-transition-name "ferro-case").
 */
( function ( Ferro ) {
	'use strict';

	const UP = { from: 'M0 100 H100 V100 Q50 100 0 100 Z', mid: 'M0 100 H100 V46 Q50 -6 0 46 Z', full: 'M0 100 H100 V0 Q50 0 0 0 Z' };
	const OFF = { full: 'M0 0 H100 V100 Q50 100 0 100 Z', mid: 'M0 0 H100 V52 Q50 100 0 52 Z', gone: 'M0 0 H100 V0 Q50 0 0 0 Z' };
	const crossDocVT = 'CSSViewTransitionRule' in window;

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
		const path = root.querySelector( '.ferro-sheet path' );
		const slate = root.querySelector( '.ferro-curtain__slate' );
		const stick = root.querySelector( '.ferro-curtain__clap i' );
		const label = root.querySelector( '.ferro-curtain__label .ferro-mask > span' );
		const html = document.documentElement;
		const reset = () => {
			if ( Ferro._entered ) Ferro.lenis?.start();
			gsap.set( path, { attr: { d: UP.from } } );
			gsap.set( slate, { autoAlpha: 0 } );
			gsap.set( label, { y: 0, yPercent: 110 } );
			root.classList.remove( 'is-busy' );
		};

		/* Arrive ---------------------------------------------------------- */
		if ( html.classList.contains( 'is-transit' ) ) {
			try { sessionStorage.removeItem( 'ferro:transit' ); } catch ( e ) {}
			gsap.set( path, { attr: { d: OFF.full } } );
			html.classList.remove( 'is-transit' );
			root.classList.add( 'is-busy' );
			gsap.timeline( { delay: 0.05, onComplete: reset } )
				.add( () => Ferro.enter(), 0.15 )
				.to( path, { attr: { d: OFF.mid }, duration: 0.4, ease: 'power3.in' } )
				.to( path, { attr: { d: OFF.gone }, duration: 0.45, ease: 'power3.out' } );
		} else {
			reset();
		}

		// Back/forward cache: never come back to a covered page.
		addEventListener( 'pageshow', ( e ) => {
			if ( ! e.persisted ) return;
			reset();
			document.querySelectorAll( '[style*="view-transition-name"]' ).forEach( ( el ) => ( el.style.viewTransitionName = '' ) );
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

			// Film frame → case cover morph.
			const frame = link.closest( '.ferro-frame' );
			const img = frame?.querySelector( '.ferro-frame__media img' );
			if ( img && crossDocVT ) {
				Ferro.film?.release();
				img.style.transition = 'none';
				img.style.viewTransitionName = 'ferro-case';
				try { sessionStorage.setItem( 'ferro:morph', '1' ); } catch ( err ) {}
				Ferro.lenis?.stop();
				location.href = link.href;
				return;
			}

			const text = ( link.dataset.transitionLabel || link.textContent || '' ).replace( /[↗→←↑↓]/g, '' ).trim().slice( 0, 28 );
			label.textContent = text || 'FERRO';
			root.classList.add( 'is-busy' );
			Ferro.lenis?.stop();
			try { sessionStorage.setItem( 'ferro:transit', '1' ); } catch ( err ) {}

			let gone = false;
			const go = () => { if ( ! gone ) { gone = true; location.href = link.href; } };
			gsap.timeline( { onComplete: go } )
				.set( path, { attr: { d: UP.from } } )
				.to( path, { attr: { d: UP.mid }, duration: 0.38, ease: 'power3.in' } )
				.to( path, { attr: { d: UP.full }, duration: 0.38, ease: 'power3.out' } )
				.set( slate, { autoAlpha: 1 }, 0.5 )
				.fromTo( stick, { rotate: -24 }, { rotate: 0, duration: 0.22, ease: 'power4.in' }, 0.55 )
				.fromTo( label, { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' }, 0.6 )
				.to( {}, { duration: 0.12 } );
			setTimeout( go, 1700 ); // never strand the visitor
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
