/**
 * Scroll choreography — «Монтаж».
 *
 * Scenes (each opt-in through a class, so editors can reuse them):
 *   .ferro-hero      monitor switches on like a CRT; on desktop the scene is
 *                    pinned and the picture expands to full screen while the
 *                    title flies through the camera
 *   .ferro-services  edit timeline: a playhead sweeps four tracks and paints
 *                    each clip (pinned on desktop, per-row on phones)
 *   .ferro-film      film strip runs sideways (pinned on desktop), a frame
 *                    counter ticks, the outline title drifts the other way
 *   .ferro-board     storyboard panels stack (CSS sticky), sketches draw
 *   .ferro-clapper   the clapper opens as you approach and snaps shut
 *   + text reveals, develop-on-scroll words, clip reveals, parallax,
 *     counters, footer wordmark, header behaviour.
 *
 * Pins exist only on desktop pointers (≥782px). Touch keeps native scroll and
 * no pins; reduced motion gets the static layout. Only transform, opacity,
 * clip-path and CSS variables are animated.
 */
( function ( Ferro ) {
	'use strict';

	const DESKTOP = '(min-width: 782px) and (hover: hover) and (pointer: fine)';

	Ferro.module( 'scroll', function () {
		const { gsap, ScrollTrigger, SplitText } = window;
		const $ = ( s, c = document ) => Array.from( c.querySelectorAll( s ) );
		const html = document.documentElement;

		/* Text reveals ------------------------------------------------------ */
		$( '.is-style-ferro-reveal, .is-style-ferro-chars' ).forEach( ( el ) => {
			const chars = el.classList.contains( 'is-style-ferro-chars' );
			const inHero = el.closest( '.ferro-hero, .ferro-page__head, .ferro-archive__head, .ferro-shop__head, .ferro-project__head, .ferro-studio-hero, .ferro-contact' );
			SplitText.create( el, {
				type: chars ? 'lines,words,chars' : 'lines',
				mask: 'lines',
				linesClass: 'ferro-line',
				autoSplit: true,
				onSplit( self ) {
					el.classList.add( 'is-split' );
					if ( Ferro.reduced ) return;
					const targets = chars ? self.chars : self.lines;
					gsap.set( targets, chars ? { yPercent: 110 } : { yPercent: 108, rotate: 2.5, transformOrigin: '0% 0%' } );
					const play = () => gsap.to( targets, {
						yPercent: 0, rotate: 0, ease: 'expo.out',
						duration: chars ? 1.1 : 1.25, stagger: chars ? 0.025 : 0.1,
					} );
					if ( inHero ) return Ferro.entered.then( () => gsap.delayedCall( el.closest( '.ferro-hero' ) ? 0.55 : 0.05, play ) );
					ScrollTrigger.create( { trigger: el, start: 'top 88%', once: true, onEnter: play } );
				},
			} );
		} );

		/* Marquees: endless rows that react to scroll speed ------------------ */
		$( '.ferro-marquee' ).forEach( ( host ) => {
			const rows = $( '.ferro-marquee__row', host );
			if ( ! rows.length || Ferro.reduced ) return;
			const track = rows[ 0 ].parentElement;
			const loop = gsap.to( rows, { xPercent: -100, repeat: -1, duration: 28 / parseFloat( host.dataset.speed || '1' ), ease: 'none' } );
			const setSkew = gsap.quickSetter( track, 'skewX', 'deg' );
			let dir = 1, skew = 0, visible = true;
			ScrollTrigger.create( { trigger: host, start: 'top bottom', end: 'bottom top', onToggle: ( s ) => ( visible = s.isActive ) } );
			gsap.ticker.add( () => {
				if ( ! visible ) return;
				const v = Ferro.velocity || 0;
				if ( Math.abs( v ) > 0.3 ) dir = v > 0 ? 1 : -1;
				loop.timeScale( gsap.utils.interpolate( loop.timeScale(), dir * ( 1 + Math.min( Math.abs( v ) * 0.25, 4 ) ), 0.08 ) );
				skew += ( gsap.utils.clamp( -8, 8, -v * 0.35 ) - skew ) * 0.12;
				setSkew( skew );
			} );
		} );

		/* Horizontal strip block: native swipe / drag with a meter ---------- */
		$( '.ferro-hscroll' ).forEach( ( section ) => {
			const track = section.querySelector( '.ferro-hscroll__track' );
			const meter = section.querySelector( '.ferro-hscroll__meter i' );
			const sync = () => gsap.set( meter, { scaleX: track.scrollLeft / Math.max( 1, track.scrollWidth - track.clientWidth ) } );
			track.addEventListener( 'scroll', sync, { passive: true } );
			sync();
			if ( Ferro.touch ) return;
			let down = null;
			track.addEventListener( 'pointerdown', ( e ) => { if ( e.pointerType === 'mouse' ) down = { x: e.clientX, left: track.scrollLeft, moved: false }; } );
			addEventListener( 'pointermove', ( e ) => {
				if ( ! down ) return;
				const dx = e.clientX - down.x;
				if ( Math.abs( dx ) > 4 ) { down.moved = true; track.classList.add( 'is-dragging' ); }
				track.scrollLeft = down.left - dx;
			} );
			addEventListener( 'pointerup', () => {
				if ( down?.moved ) { track.dataset.dragged = '1'; setTimeout( () => delete track.dataset.dragged, 50 ); }
				down = null;
				track.classList.remove( 'is-dragging' );
			} );
			track.addEventListener( 'click', ( e ) => { if ( track.dataset.dragged ) e.preventDefault(); }, true );
		} );

		/* Film counter + edit ruler exist in every mode (they are labels) ---- */
		const film = document.querySelector( '.ferro-film' );
		const frames = film ? $( '.ferro-film__track > li', film ) : [];
		let count = null;
		if ( film && frames.length ) {
			count = document.createElement( 'p' );
			count.className = 'ferro-film__count';
			count.setAttribute( 'aria-hidden', 'true' );
			film.querySelector( '.ferro-film__head' )?.appendChild( count );
		}
		const setCount = ( i ) => count && ( count.innerHTML = `<b>${ String( i ).padStart( 2, '0' ) }</b>/ ${ String( frames.length ).padStart( 2, '0' ) }` );
		setCount( 1 );
		$( '.ferro-edit__ruler' ).forEach( ( r ) => {
			for ( let i = 0; i < 8; i++ ) {
				const s = document.createElement( 'span' );
				s.style.left = ( i / 8 ) * 100 + '%';
				s.textContent = Ferro.timecode( i * 7.5 ).slice( 3, 8 );
				r.appendChild( s );
			}
		} );

		if ( Ferro.reduced ) {
			html.classList.add( 'is-scroll-ready' );
			return;
		}

		/* Develop: words come out of the blur as you read -------------------- */
		$( '.is-style-ferro-fill' ).forEach( ( el ) => {
			const split = SplitText.create( el, { type: 'words', wordsClass: 'ferro-word' } );
			const blur = !! el.closest( '.ferro-manifesto' );
			gsap.to( split.words, {
				opacity: 1, ...( blur ? { filter: 'blur(0px)' } : {} ), ease: 'none', stagger: 0.1,
				scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 52%', scrub: true },
			} );
		} );

		/* Hero: the monitor switches on ------------------------------------- */
		const hero = document.querySelector( '.ferro-hero' );
		const monitor = hero?.querySelector( '.ferro-monitor' );
		if ( hero ) {
			const bits = $( '.ferro-hero__top > *, .ferro-hero__bottom > *', hero );
			gsap.set( bits, { autoAlpha: 0, y: 18 } );
			if ( monitor ) gsap.set( monitor, { scaleY: 0.004, transformOrigin: '50% 46%' } );
			Ferro.entered.then( () => {
				const tl = gsap.timeline( { delay: 0.1 } );
				if ( monitor ) {
					tl.to( monitor, { scaleY: 1, duration: 1.1, ease: 'expo.inOut', clearProps: 'transform' } )
						.fromTo( monitor, { filter: 'brightness(2.4)' }, { filter: 'brightness(1)', duration: 0.6, ease: 'power2.out', clearProps: 'filter' }, 0.75 );
				}
				tl.to( bits, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.05 }, 0.35 );
			} );
		}

		/* Desktop: pinned scenes -------------------------------------------- */
		const mm = gsap.matchMedia();
		mm.add( DESKTOP, () => {
			html.classList.add( 'has-pins' );

			// 1. Hero — the picture pours out of the letterbox to full screen.
			if ( hero && monitor ) {
				const top = hero.querySelector( '.ferro-hero__top' );
				const bottom = hero.querySelector( '.ferro-hero__bottom' );
				const title = hero.querySelector( '.ferro-hero__title' );
				const box = () => {
					const h = hero.getBoundingClientRect(), t = top.getBoundingClientRect(), b = bottom.getBoundingClientRect();
					return { mt: t.bottom - h.top, mb: h.bottom - b.top, ml: t.left - h.left };
				};
				const zoom = Ferro.monitor || { zoom: 1 };
				gsap.timeline( {
					scrollTrigger: { trigger: hero, start: 'top top', end: '+=110%', pin: true, scrub: true, invalidateOnRefresh: true },
					defaults: { ease: 'none' },
				} )
					.fromTo( hero, { '--mt': () => box().mt + 'px', '--mb': () => box().mb + 'px', '--ml': () => box().ml + 'px' },
						{ '--mt': '0px', '--mb': '0px', '--ml': '0px', duration: 1, ease: 'power2.inOut', immediateRender: false }, 0 )
					.to( top, { yPercent: -120, autoAlpha: 0, duration: 0.45 }, 0 )
					.to( bottom, { yPercent: 60, autoAlpha: 0, duration: 0.45 }, 0 )
					.fromTo( title, { scale: 1, yPercent: 0, filter: 'blur(0px)', autoAlpha: 1 },
						{ scale: 3.2, yPercent: -40, filter: 'blur(16px)', autoAlpha: 0, duration: 0.9, ease: 'power2.in', immediateRender: false }, 0.05 )
					.fromTo( zoom, { zoom: 1 }, { zoom: 1.14, duration: 1, immediateRender: false }, 0 );
			}

			// 2. Services — the playhead sweeps the four tracks.
			$( '.ferro-services' ).forEach( ( sec ) => {
				const edit = sec.querySelector( '.ferro-edit' );
				if ( ! edit ) return;
				sec.classList.add( 'is-pinned-scene' );
				const clips = $( '.ferro-service', sec ).map( ( el ) => ( { el, in: parseFloat( getComputedStyle( el ).getPropertyValue( '--in' ) ) || 0, len: parseFloat( getComputedStyle( el ).getPropertyValue( '--len' ) ) || 0.46 } ) );
				const head = sec.querySelector( '.ferro-edit__playhead' );
				const label = head?.querySelector( 'span' );
				const o = { ph: 0 };
				const paint = () => {
					edit.style.setProperty( '--ph', o.ph.toFixed( 4 ) );
					clips.forEach( ( c ) => c.el.style.setProperty( '--p', gsap.utils.clamp( 0, 1, ( o.ph - c.in ) / c.len ).toFixed( 4 ) ) );
					if ( label ) label.textContent = Ferro.timecode( o.ph * 60 );
					head?.classList.toggle( 'is-end', o.ph > 0.86 );
				};
				paint();
				gsap.to( o, {
					ph: 1, ease: 'none', onUpdate: paint,
					scrollTrigger: { trigger: sec, start: 'top top', end: '+=160%', pin: true, scrub: true },
				} );
				return () => sec.classList.remove( 'is-pinned-scene' );
			} );

			// 3. Film strip — runs sideways; the outline title drifts the other way.
			if ( film && frames.length ) {
				const track = film.querySelector( '.ferro-film__track' );
				const ghost = film.querySelector( '.ferro-film__ghost' );
				const dist = () => Math.max( 0, track.scrollWidth - film.clientWidth );
				gsap.timeline( {
					defaults: { ease: 'none' },
					scrollTrigger: {
						trigger: film, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: true, invalidateOnRefresh: true,
						onUpdate: ( s ) => setCount( Math.min( frames.length, 1 + Math.floor( s.progress * frames.length * 0.999 ) ) ),
					},
				} )
					.to( track, { x: () => -dist() }, 0 )
					.fromTo( ghost, { xPercent: 4 }, { xPercent: -24 }, 0 );
			}

			return () => html.classList.remove( 'has-pins' );
		} );

		/* Phones / tablets: the services paint row by row ------------------- */
		mm.add( `not all and ${ DESKTOP }`, () => {
			$( '.ferro-service' ).forEach( ( el ) => {
				gsap.fromTo( el, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 85%', end: 'top 40%', scrub: true } } );
			} );
		} );

		/* Storyboard: panels stack, sketches draw themselves ---------------- */
		$( '.ferro-board' ).forEach( ( board ) => {
			const steps = $( '.ferro-step', board );
			steps.forEach( ( step, i ) => {
				const svg = step.querySelector( '.ferro-step__sketch svg' );
				if ( svg ) {
					const lines = $( 'path, line, rect, circle, polyline, ellipse', svg );
					lines.forEach( ( l ) => {
						l.setAttribute( 'pathLength', '1' );
						l.style.strokeDasharray = '1';
						l.style.strokeDashoffset = '1';
					} );
					gsap.set( $( 'text', svg ), { autoAlpha: 0 } );
					gsap.timeline( { scrollTrigger: { trigger: step, start: 'top 85%', end: 'top 30%', scrub: true } } )
						.to( lines, { strokeDashoffset: 0, ease: 'none', stagger: 0.06, duration: 0.6 } )
						.to( $( 'text', svg ), { autoAlpha: 1, duration: 0.2 }, '>-0.2' );
				}
				const next = steps[ i + 1 ];
				if ( ! next ) return;
				gsap.to( step, {
					scale: 0.94, ease: 'none',
					scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 25%', scrub: true },
				} );
				gsap.to( step.children, {
					opacity: 0.3, ease: 'none',
					scrollTrigger: { trigger: next, start: 'top 70%', end: 'top 25%', scrub: true },
				} );
			} );
		} );

		/* Clapper: opens while you approach, snaps shut on arrival ----------- */
		$( '.ferro-clapper' ).forEach( ( clap ) => {
			const stick = clap.querySelector( '.ferro-clapper__stick' );
			const board = clap.querySelector( '.ferro-clapper__board' );
			if ( ! stick ) return;
			let shut = false;
			const rot = gsap.quickSetter( stick, 'rotate', 'deg' );
			rot( -6 );
			ScrollTrigger.create( {
				trigger: clap, start: 'top bottom', end: 'top 62%',
				onUpdate: ( s ) => { if ( ! shut ) rot( -6 - 22 * s.progress ); },
				onLeave: () => {
					shut = true;
					gsap.timeline()
						.to( stick, { rotate: 0, duration: 0.18, ease: 'power4.in' } )
						.fromTo( board, { y: 0 }, { y: 7, duration: 0.06, yoyo: true, repeat: 3, ease: 'none', clearProps: 'transform' } )
						.fromTo( stick, { rotate: 0 }, { rotate: -1.2, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }, '<' );
				},
				onEnterBack: () => {
					shut = false;
					gsap.to( stick, { rotate: -28, duration: 0.5, ease: 'expo.out' } );
				},
			} );
		} );

		/* Clip reveals for images -------------------------------------------- */
		const reveal = [ '.is-style-ferro-liquid', '.ferro-grid .ferro-card__media', '.ferro-product__media' ];
		if ( ! html.classList.contains( 'has-pins' ) ) reveal.push( '.ferro-frame__media' );
		$( reveal.join( ',' ) ).forEach( ( fig ) => {
			const img = fig.querySelector( 'img' );
			if ( ! img ) return;
			gsap.timeline( { scrollTrigger: { trigger: fig, start: 'top 90%', once: true } } )
				.fromTo( fig, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' } )
				.from( img, { scale: 1.3, duration: 1.6, ease: 'expo.out' }, 0.1 );
		} );

		/* Parallax ----------------------------------------------------------- */
		$( '.is-style-ferro-parallax img, .ferro-project__cover img' ).forEach( ( img ) => {
			gsap.fromTo( img, { scale: 1.12, yPercent: -4 }, {
				scale: 1, yPercent: 4, ease: 'none',
				scrollTrigger: { trigger: img.closest( 'figure' ) || img, start: 'top bottom', end: 'bottom top', scrub: true },
			} );
		} );

		/* Counters ------------------------------------------------------------ */
		const fmt = ( v, d ) => v.toLocaleString( 'ru-RU', { minimumFractionDigits: d, maximumFractionDigits: d } );
		$( '[data-count]' ).forEach( ( el ) => {
			const end = parseFloat( el.dataset.count );
			const dec = parseInt( el.dataset.decimals || '0', 10 );
			const o = { v: 0 };
			el.textContent = fmt( 0, dec );
			ScrollTrigger.create( {
				trigger: el, start: 'top 90%', once: true,
				onEnter: () => gsap.to( o, { v: end, duration: 2, ease: 'expo.out', onUpdate: () => ( el.textContent = fmt( o.v, dec ) ) } ),
			} );
		} );

		/* Footer wordmark: letters rise from the floor ------------------------ */
		$( '.ferro-wordmark' ).forEach( ( wm ) => {
			gsap.fromTo( $( '.ferro-wordmark__ch', wm ), { yPercent: 100 }, {
				yPercent: 0, ease: 'none', stagger: 0.08,
				scrollTrigger: { trigger: wm, start: 'top bottom', end: 'bottom bottom', scrub: true },
			} );
		} );

		/* Generic staggered entrances --------------------------------------- */
		[ '.is-style-ferro-stagger > *', '.ferro-panel__list li', '.ferro-row', '.ferro-counter', '.ferro-fact', '.ferro-values > *', '.ferro-promise > *', '.ferro-footer__cols > *', '.ferro-manifesto__aside > *', '.ferro-index__list > li', '.ferro-clapper__fields > *' ].forEach( ( sel ) => {
			if ( ! document.querySelector( sel ) ) return;
			gsap.set( sel, { autoAlpha: 0 } );
			ScrollTrigger.batch( sel, {
				start: 'top 94%', once: true,
				onEnter: ( els ) => gsap.fromTo( els, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.06, overwrite: true } ),
			} );
		} );
		$( 'hr.is-style-ferro-draw' ).forEach( ( hr ) => gsap.from( hr, { scaleX: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: hr, start: 'top 90%', once: true } } ) );

		/* Header: glass once scrolled, hides on the way down ----------------- */
		const header = document.querySelector( '.ferro-header-wrap' );
		if ( header ) {
			ScrollTrigger.create( {
				start: 0, end: 'max',
				onUpdate: ( s ) => {
					const y = s.scroll();
					header.classList.toggle( 'is-scrolled', y > 40 );
					header.classList.toggle( 'is-hidden', s.direction > 0 && y > innerHeight * 0.8 );
				},
			} );
		}

		// Fonts or images can shift layout after load — re-measure once.
		addEventListener( 'load', () => ScrollTrigger.refresh() );
		html.classList.add( 'is-scroll-ready' );
	} );
} )( window.Ferro );
