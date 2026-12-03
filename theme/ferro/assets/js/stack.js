/**
 * «Site in section» (ferro/stack): five layers of a web page hang in 3D as an
 * exploded axonometric drawing — grid, composition, type, photo, interface.
 *
 * - Entrance: layers drop in one by one from above, bottom layer first.
 * - Idle: each layer breathes on its own phase; the rig tilts to the pointer.
 * - Scroll: the drawing collapses into the finished, flat page — the studio
 *   literally assembles a site while you start reading.
 *
 * All motion goes through CSS custom properties on the block (--rx, --rz,
 * --gap, --tags, --chrome), so the stylesheet keeps the geometry.
 */
( function ( Ferro ) {
	'use strict';

	Ferro.module( 'stack', () => {
		const { gsap } = window;
		document.querySelectorAll( '.ferro-stack' ).forEach( ( el ) => {
			const layers = [ ...el.querySelectorAll( '.ferro-stack__layer' ) ];
			const rig = el.querySelector( '.ferro-stack__rig' );
			const hero = el.closest( '.ferro-hero' );
			if ( ! hero ) return; // flat everywhere else
			if ( Ferro.reduced ) return; // reduced motion: the finished, flat page

			const cs = getComputedStyle( el );
			const gap = parseFloat( cs.getPropertyValue( '--gap' ) ) || 60;
			const state = { rx: 54, rz: -32, gap, tags: 1, chrome: 1, lift: 7 };
			const apply = () => {
				el.style.setProperty( '--rx', state.rx + 'deg' );
				el.style.setProperty( '--rz', state.rz + 'deg' );
				el.style.setProperty( '--gap', state.gap + 'px' );
				el.style.setProperty( '--tags', state.tags );
				el.style.setProperty( '--chrome', state.chrome );
				el.style.setProperty( '--lift', state.lift + '%' );
			};
			apply();

			// Entrance: drop in from above, bottom layer first.
			gsap.set( layers, { '--drop': '-160px', opacity: 0 } );
			Ferro.entered.then( () => {
				gsap.to( layers, { '--drop': '0px', opacity: 1, duration: 1.5, stagger: 0.11, ease: 'expo.out', delay: 0.2 } );
			} );

			// Scroll (the hero is a sticky scene): the drawing collapses into the
			// finished page, glides to the middle of the screen and the headline
			// pours away — lines drift apart, blur and fade.
			const pin = hero.querySelector( '.ferro-hero__pin' );
			const lines = hero.querySelectorAll( '.ferro-hero__title .ferro-line' );
			const toCenter = () => {
				const r = el.getBoundingClientRect(), p = pin.getBoundingClientRect();
				return { x: innerWidth / 2 - ( r.left + r.width / 2 ), y: p.top + innerHeight * 0.54 - ( r.top + r.height / 2 ) };
			};
			const mm = gsap.matchMedia();
			// Desktop: the hero is a sticky scene.
			mm.add( '(min-width: 782px)', () => {
				gsap.timeline( {
					scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom bottom', scrub: 0.9, invalidateOnRefresh: true },
					defaults: { ease: 'none' },
				} )
					.to( state, { tags: 0, duration: 0.15, onUpdate: apply }, 0 )
					.to( state, { rx: 0, rz: 0, gap: 0, lift: 0, duration: 0.6, ease: 'power2.inOut', onUpdate: apply }, 0 )
					.to( state, { chrome: 0, duration: 0.25, onUpdate: apply }, 0.4 )
					.to( el, {
						x: () => toCenter().x, y: () => toCenter().y,
						scale: () => Math.min( 1.55, ( innerWidth * 0.62 ) / el.offsetWidth ),
						duration: 0.7, ease: 'power2.inOut',
					}, 0.1 )
					.to( lines, {
						x: ( i ) => [ -1, 1, -0.6 ][ i % 3 ] * innerWidth * 0.18,
						opacity: 0, filter: 'blur(10px)', duration: 0.5, stagger: 0.04, ease: 'power1.in',
					}, 0.05 )
					.fromTo( hero, { '--out': 1 }, { '--out': 0, duration: 0.3 }, 0 )
					.fromTo( el.querySelector( '.u-toast' ), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.12, ease: 'back.out(3)' }, 0.78 )
					.fromTo( el.querySelector( '.u-btn' ), { scale: 1 }, { scale: 0.92, duration: 0.05, yoyo: true, repeat: 1 }, 0.74 )
					.to( {}, { duration: 0.1 } );
			} );
			// Phones: normal flow; the drawing assembles as it crosses the screen.
			mm.add( '(max-width: 781px)', () => {
				Object.assign( state, { rx: 50, rz: -24 } );
				apply();
				gsap.timeline( {
					scrollTrigger: { trigger: el, start: 'top 32%', end: 'bottom 25%', scrub: 0.6 },
					defaults: { ease: 'none', onUpdate: apply },
				} )
					.to( state, { tags: 0, duration: 0.2 }, 0 )
					.to( state, { rx: 0, rz: 0, gap: 0, lift: 0, duration: 0.8, ease: 'power2.inOut' }, 0 )
					.to( state, { chrome: 0, duration: 0.3 }, 0.6 )
					.fromTo( el.querySelector( '.u-toast' ), { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.15, ease: 'back.out(3)', onUpdate: null }, 0.85 );
			} );

			// Idle breathing + pointer tilt, only while the hero is on screen.
			if ( Ferro.touch ) return;
			let visible = true;
			new IntersectionObserver( ( [ en ] ) => ( visible = en.isIntersecting ) ).observe( hero );
			const p = { x: 0, y: 0, tx: 0, ty: 0 };
			addEventListener( 'pointermove', ( e ) => {
				p.tx = e.clientX / innerWidth - 0.5;
				p.ty = e.clientY / innerHeight - 0.5;
			}, { passive: true } );
			gsap.ticker.add( ( t ) => {
				if ( ! visible ) return;
				p.x += ( p.tx - p.x ) * 0.06;
				p.y += ( p.ty - p.y ) * 0.06;
				const k = state.gap / gap; // fades out as the page assembles
				rig.style.translate = `${ p.x * 18 * k }px ${ p.y * 12 * k }px`;
				el.style.setProperty( '--ry', ( p.x * 10 * k ).toFixed( 2 ) + 'deg' );
				layers.forEach( ( l, i ) => {
					l.style.translate = `0 ${ ( Math.sin( t * 1.1 + i * 0.9 ) * 7 * k ).toFixed( 2 ) }px`;
				} );
			} );
		} );
	} );
} )( window.Ferro );
