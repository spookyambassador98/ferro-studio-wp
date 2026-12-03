/**
 * Interaction layer: physical cursor, magnetic buttons, 3D tilt + glow on
 * cards, liquid ripple on images and the gooey navigation indicator.
 * Pointer-only effects are skipped on touch devices.
 */
( function ( Ferro ) {
	'use strict';

	Ferro.module( 'interaction', function () {
		const { gsap } = window;
		const $ = ( s, c = document ) => Array.from( c.querySelectorAll( s ) );
		const html = document.documentElement;
		const i18n = Ferro.config.i18n || {};

		/* Card glow follows the pointer (works everywhere, cheap) ----------- */
		document.addEventListener( 'pointermove', ( e ) => {
			const card = e.target.closest?.( '.ferro-card, .ferro-product__media' );
			if ( ! card ) return;
			const r = card.getBoundingClientRect();
			card.style.setProperty( '--mx', `${ e.clientX - r.left }px` );
			card.style.setProperty( '--my', `${ e.clientY - r.top }px` );
		}, { passive: true } );

		if ( Ferro.touch || Ferro.reduced ) return;

		/* Cursor: squash & stretch by velocity, contextual labels ------------ */
		const cursor = document.querySelector( '.ferro-cursor' );
		if ( cursor ) {
			html.classList.add( 'has-cursor' );
			const blob = cursor.querySelector( '.ferro-cursor__blob' );
			const label = cursor.querySelector( '.ferro-cursor__label' );
			const pos = { x: innerWidth / 2, y: innerHeight / 2 }, tgt = { ...pos };
			let vx = 0, vy = 0;
			addEventListener( 'pointermove', ( e ) => { tgt.x = e.clientX; tgt.y = e.clientY; }, { passive: true } );
			addEventListener( 'pointerdown', () => cursor.classList.add( 'is-down' ) );
			addEventListener( 'pointerup', () => cursor.classList.remove( 'is-down' ) );
			document.addEventListener( 'pointerleave', () => gsap.to( cursor, { autoAlpha: 0, duration: 0.3 } ) );
			document.addEventListener( 'pointerenter', () => gsap.to( cursor, { autoAlpha: 1, duration: 0.3 } ) );

			gsap.ticker.add( () => {
				const dx = tgt.x - pos.x, dy = tgt.y - pos.y;
				pos.x += dx * 0.2; pos.y += dy * 0.2;
				vx += ( dx - vx ) * 0.25; vy += ( dy - vy ) * 0.25;
				const speed = Math.min( Math.hypot( vx, vy ) / 60, 0.6 );
				const angle = Math.atan2( vy, vx ) * 180 / Math.PI;
				cursor.style.transform = `translate3d(${ pos.x }px, ${ pos.y }px, 0)`;
				blob.style.transform = `rotate(${ angle }deg) scale(${ 1 + speed }, ${ 1 - speed * 0.6 })`;
			} );

			const labelFor = ( el ) => {
				if ( el.dataset.cursor ) return el.dataset.cursor;
				if ( el.closest( '.ferro-card__media, .ferro-card__title' ) ) return i18n.view;
				if ( el.closest( '.ferro-product__media, .ferro-product__title' ) ) return i18n.open;
				return '';
			};
			document.addEventListener( 'pointerover', ( e ) => {
				const el = e.target.closest( 'a, button, [data-cursor], .ferro-chip, input[type=submit]' );
				const hscroll = ! el && e.target.closest( '.ferro-hscroll' );
				const text = el ? labelFor( el ) : hscroll && ! Ferro.mobile() ? i18n.drag || '' : '';
				cursor.classList.toggle( 'is-hover', !! el && ! text );
				cursor.classList.toggle( 'is-label', !! text );
				if ( text ) label.textContent = text;
			} );
		}

		/* Magnetic buttons ---------------------------------------------------- */
		const magnets = $( '.wp-block-button__link, .ferro-toggle, .wc-block-mini-cart__button, .ferro-btn, .wp-block-navigation__responsive-container-open' );
		magnets.forEach( ( el ) => {
			el.dataset.magnetic = '';
			const xTo = gsap.quickTo( el, 'x', { duration: 0.6, ease: 'power3.out' } );
			const yTo = gsap.quickTo( el, 'y', { duration: 0.6, ease: 'power3.out' } );
			el.addEventListener( 'pointermove', ( e ) => {
				const r = el.getBoundingClientRect();
				xTo( ( e.clientX - r.left - r.width / 2 ) * 0.35 );
				yTo( ( e.clientY - r.top - r.height / 2 ) * 0.45 );
			} );
			el.addEventListener( 'pointerleave', () => {
				gsap.to( el, { x: 0, y: 0, duration: 1.1, ease: 'elastic.out(1, .35)', overwrite: true } );
			} );
		} );

		/* 3D tilt -------------------------------------------------------------- */
		$( '.ferro-product, .ferro-grid .ferro-card' ).forEach( ( card ) => {
			const media = card.querySelector( '.ferro-product__media, .ferro-card__media' ) || card;
			gsap.set( media, { transformPerspective: 900 } );
			const rx = gsap.quickTo( media, 'rotationX', { duration: 0.8, ease: 'power3.out' } );
			const ry = gsap.quickTo( media, 'rotationY', { duration: 0.8, ease: 'power3.out' } );
			card.addEventListener( 'pointermove', ( e ) => {
				const r = media.getBoundingClientRect();
				ry( ( ( e.clientX - r.left ) / r.width - 0.5 ) * 9 );
				rx( -( ( e.clientY - r.top ) / r.height - 0.5 ) * 9 );
			} );
			card.addEventListener( 'pointerleave', () => { rx( 0 ); ry( 0 ); } );
		} );

		/* Liquid ripple on images (one shared SVG displacement filter) -------- */
		const disp = document.querySelector( '#ferro-ripple feDisplacementMap' );
		const turb = document.querySelector( '#ferro-ripple feTurbulence' );
		if ( disp ) {
			const o = { s: 0, f: 0.008 };
			let active = null;
			$( '.ferro-card__media, .is-style-ferro-liquid, .ferro-product__media' ).forEach( ( fig ) => {
				fig.addEventListener( 'pointerenter', () => {
					const img = fig.querySelector( 'img' );
					if ( ! img ) return;
					if ( active && active !== img ) active.style.filter = '';
					active = img;
					img.style.filter = 'url(#ferro-ripple)';
					gsap.timeline( { onComplete: () => { if ( active === img ) { img.style.filter = ''; active = null; } } } )
						.fromTo( o, { s: 0, f: 0.004 }, {
							s: 55, f: 0.016, duration: 0.45, ease: 'power2.out',
							onUpdate: () => { disp.setAttribute( 'scale', o.s ); turb.setAttribute( 'baseFrequency', `${ o.f } ${ o.f * 2.4 }` ); },
						} )
						.to( o, {
							s: 0, duration: 1.1, ease: 'elastic.out(1, .4)',
							onUpdate: () => disp.setAttribute( 'scale', o.s ),
						} );
				} );
			} );
		}

		/* Gooey nav indicator: lead pill fast, tail elastic → they fuse ------ */
		$( '.ferro-nav .wp-block-navigation__container' ).forEach( ( list ) => {
			if ( list.closest( '.is-menu-open' ) ) return;
			const nav = list.closest( '.ferro-nav' );
			const goo = document.createElement( 'span' );
			goo.className = 'ferro-goo';
			goo.setAttribute( 'aria-hidden', 'true' );
			goo.innerHTML = '<i></i><i></i>';
			list.prepend( goo );
			nav.classList.add( 'has-goo' );
			const [ lead, tail ] = goo.children;
			const items = $( ':scope > .wp-block-navigation-item', list );
			let current = null;
			items.forEach( ( item ) => {
				item.addEventListener( 'pointerenter', () => {
					const a = item.querySelector( 'a' );
					const x = a.offsetLeft + item.offsetLeft - a.offsetLeft, w = a.offsetWidth;
					const first = ! current;
					current?.classList.remove( 'is-goo-hover' );
					item.classList.add( 'is-goo-hover' );
					current = item;
					if ( first ) gsap.set( [ lead, tail ], { x, width: w } );
					gsap.to( lead, { x, width: w, opacity: 1, duration: 0.35, ease: 'expo.out', overwrite: true } );
					gsap.to( tail, { x, width: w, opacity: 1, duration: 0.9, ease: 'elastic.out(1, .55)', overwrite: true } );
				} );
			} );
			list.addEventListener( 'pointerleave', () => {
				current?.classList.remove( 'is-goo-hover' );
				current = null;
				gsap.to( [ lead, tail ], { opacity: 0, duration: 0.35 } );
			} );
		} );
		/* Index rows: a preview of the project floats after the cursor ------- */
		const preview = document.querySelector( '.ferro-preview' );
		const rows = $( '.ferro-index__row' );
		if ( preview && rows.length ) {
			const inner = preview.firstElementChild;
			const imgs = rows.map( ( row ) => {
				const src = row.querySelector( '.ferro-index__img img' );
				const img = document.createElement( 'img' );
				img.alt = '';
				img.decoding = 'async';
				if ( src ) img.src = src.currentSrc || src.src;
				inner.appendChild( img );
				return img;
			} );
			const px = gsap.quickTo( preview, 'x', { duration: 0.75, ease: 'power3.out' } );
			const py = gsap.quickTo( preview, 'y', { duration: 0.75, ease: 'power3.out' } );
			const rot = gsap.quickTo( preview, 'rotation', { duration: 0.9, ease: 'power3.out' } );
			let lastX = 0, z = 1;
			addEventListener( 'pointermove', ( e ) => {
				px( e.clientX ); py( e.clientY );
				rot( gsap.utils.clamp( -14, 14, ( e.clientX - lastX ) * 0.6 ) );
				lastX = e.clientX;
			}, { passive: true } );
			gsap.set( preview, { xPercent: -50, yPercent: -50, scale: 0.4, autoAlpha: 0 } );
			rows.forEach( ( row, i ) => {
				row.addEventListener( 'pointerenter', () => {
					gsap.to( preview, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'expo.out', overwrite: 'auto' } );
					const img = imgs[ i ];
					img.style.zIndex = ++z;
					gsap.fromTo( img, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.8, ease: 'expo.out', overwrite: true } );
				} );
			} );
			rows[ 0 ].closest( '.ferro-index__list' )?.addEventListener( 'pointerleave', () => {
				gsap.to( preview, { scale: 0.4, autoAlpha: 0, duration: 0.5, ease: 'power3.in', overwrite: 'auto' } );
			} );
		}
	} );
} )( window.Ferro );
