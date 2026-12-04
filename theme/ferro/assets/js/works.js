/**
 * Works index: a cover follows the cursor over the list, leaning into the
 * direction of travel; switching rows cross-fades the picture. The covers
 * come from the rows' own (hidden on desktop) featured images, so editors
 * only manage the project's featured image.
 */
( function ( Ferro ) {
	'use strict';

	Ferro.module( 'works', () => {
		const { gsap } = window;
		if ( Ferro.touch || Ferro.reduced ) return;
		document.querySelectorAll( '.ferro-index__list' ).forEach( ( list ) => {
			const rows = [ ...list.querySelectorAll( '.ferro-index__row' ) ];
			if ( ! rows.length ) return;
			const peek = document.createElement( 'div' );
			peek.className = 'ferro-peek';
			peek.setAttribute( 'aria-hidden', 'true' );
			const imgs = rows.map( ( row ) => {
				const src = row.querySelector( '.ferro-index__media img' );
				const d = document.createElement( 'div' );
				d.className = 'ferro-peek__img';
				d.style.backgroundImage = src ? `url("${ src.currentSrc || src.src }")` : '';
				d.style.opacity = 0;
				peek.appendChild( d );
				return d;
			} );
			document.body.appendChild( peek );

			const pos = { x: 0, y: 0, tx: 0, ty: 0 };
			let on = false, live = false, active = -1;
			const size = { w: 0, h: 0 };
			const show = ( i ) => {
				if ( i === active ) return;
				imgs.forEach( ( d, k ) => ( d.style.opacity = k === i ? 1 : 0 ) );
				if ( i >= 0 ) gsap.fromTo( imgs[ i ], { scale: 1.2 }, { scale: 1, duration: 0.9, ease: 'expo.out' } );
				active = i;
			};
			rows.forEach( ( row, i ) => row.addEventListener( 'pointerenter', () => {
				show( i );
				if ( ! on ) {
					on = live = true;
					size.w = peek.offsetWidth; size.h = peek.offsetHeight;
					pos.x = pos.tx; pos.y = pos.ty;
					gsap.to( peek, { opacity: 1, scale: 1, duration: 0.6, ease: 'expo.out' } );
				}
			} ) );
			list.addEventListener( 'pointerleave', () => {
				on = false;
				gsap.to( peek, { opacity: 0, scale: 0.6, duration: 0.45, ease: 'power3.out', onComplete: () => { if ( ! on ) show( -1 ); live = on; } } );
			} );
			addEventListener( 'pointermove', ( e ) => { pos.tx = e.clientX; pos.ty = e.clientY; }, { passive: true } );
			gsap.ticker.add( () => {
				if ( ! live ) return;
				const dx = pos.tx - pos.x;
				pos.x += dx * 0.14;
				pos.y += ( pos.ty - pos.y ) * 0.14;
				peek.style.translate = `${ pos.x - size.w / 2 }px ${ pos.y - size.h / 2 }px`;
				peek.style.rotate = `${ Math.max( -10, Math.min( 10, dx * 0.06 ) ) }deg`;
			} );
		} );
	} );
} )( window.Ferro );
