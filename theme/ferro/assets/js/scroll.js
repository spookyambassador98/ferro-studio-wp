/**
 * Scroll choreography. Each scene is opt-in through a CSS class that editors
 * set from the block sidebar (block styles) or that the theme's templates use:
 *
 *   .is-style-ferro-reveal / -chars   masked line / letter reveals (SplitText)
 *   .is-style-ferro-fill              words fill in as you read (scrubbed)
 *   .ferro-hero                       hero "pours" into the page
 *   .ferro-hscroll                    pinned horizontal passage
 *   .is-style-ferro-stack             stacking cards
 *   .ferro-marquee                    velocity-aware marquee
 *   .ferro-process                    sticky step counter
 *   .ferro-flood                      giant word floods the screen with magnet
 *   .ferro-wordmark                   footer letters rise from the floor
 */
( function ( Ferro ) {
	'use strict';

	Ferro.module( 'scroll', function () {
		const { gsap, ScrollTrigger, SplitText } = window;
		const $ = ( s, c = document ) => Array.from( c.querySelectorAll( s ) );
		const html = document.documentElement;
		const mm = gsap.matchMedia();

		/* Text reveals ------------------------------------------------------ */
		$( '.is-style-ferro-reveal, .is-style-ferro-chars' ).forEach( ( el ) => {
			const liquid = el.matches( '.ferro-hero__title, .ferro-liquid-type' );
			const chars = liquid || el.classList.contains( 'is-style-ferro-chars' );
			const inHero = el.closest( '.ferro-hero, .ferro-page__head, .ferro-archive__head, .ferro-shop__head, .ferro-project__head, .ferro-studio-hero, .ferro-contact' );
			SplitText.create( el, {
				type: chars ? 'lines,words,chars' : 'lines',
				mask: 'lines',
				linesClass: 'ferro-line',
				charsClass: 'ferro-ch',
				autoSplit: true,
				onSplit( self ) {
					el.classList.add( 'is-split' );
					if ( Ferro.reduced ) return;
					const done = () => liquid && Ferro.liquidType( el, self.chars );
					let play;
					if ( chars ) {
						// Letters spring up out of the mask, each with a little twist.
						gsap.set( self.chars, { yPercent: 115, rotate: ( i ) => ( i % 2 ? 9 : -6 ), transformOrigin: '0% 100%' } );
						play = () => gsap.to( self.chars, {
							yPercent: 0, rotate: 0, duration: 1.25, ease: 'expo.out',
							stagger: { each: liquid ? 0.028 : 0.022, from: 'start' }, onComplete: done,
						} );
					} else {
						// Lines rise with a skew that settles, like liquid finding its level.
						gsap.set( self.lines, { yPercent: 112, skewY: 4, transformOrigin: '0% 0%' } );
						play = () => gsap.to( self.lines, { yPercent: 0, skewY: 0, duration: 1.35, ease: 'expo.out', stagger: 0.1 } );
					}
					if ( inHero ) {
						return Ferro.entered.then( () => gsap.delayedCall( 0.1, play ) );
					}
					ScrollTrigger.create( { trigger: el, start: 'top 88%', once: true, onEnter: play } );
				},
			} );
		} );


		if ( Ferro.reduced ) return;

		/* Scroll fill: words light up as you read ---------------------------- */
		$( '.is-style-ferro-fill' ).forEach( ( el ) => {
			const split = SplitText.create( el, { type: 'words', wordsClass: 'ferro-word' } );
			gsap.to( split.words, {
				opacity: 1, ease: 'none', stagger: 0.1,
				scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true },
			} );
		} );

		/* Hero pours into the page ------------------------------------------ */
		$( '.ferro-hero' ).forEach( ( hero ) => {
			const content = hero.querySelector( '.ferro-fluid__content' );
			const title = hero.querySelector( '.ferro-hero__title' );
			gsap.timeline( { scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } } )
				.to( content, { yPercent: 8, scale: 0.94, transformOrigin: '50% 100%', ease: 'none' }, 0 )
				.to( content, { autoAlpha: 0.15, ease: 'power1.in' }, 0 );
			Ferro.entered.then( () => gsap.delayedCall( 1.6, () => {
				const lines = $( '.ferro-line', title );
				lines.forEach( ( line, i ) => {
					gsap.to( line, {
						xPercent: ( i % 2 ? 1 : -1 ) * ( 6 + i * 5 ), ease: 'none',
						scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
					} );
				} );
			} ) );
			// Meta + foot fade in after the title.
			const bits = $( '.ferro-hero__meta > *, .ferro-hero__side, .ferro-tags li, .ferro-hero__foot .wp-block-button, .ferro-hero__lead, .ferro-fluid__hint', hero );
			gsap.set( bits, { autoAlpha: 0, y: 24 } );
			Ferro.entered.then( () => gsap.to( bits, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.05, delay: 0.55 } ) );
		} );

		/* Horizontal passage (desktop pin, mobile swipe) --------------------- */
		$( '.ferro-hscroll' ).forEach( ( section ) => {
			const track = section.querySelector( '.ferro-hscroll__track' );
			const meter = section.querySelector( '.ferro-hscroll__meter i' );
			mm.add( '(min-width: 782px)', () => {
				const dist = () => track.scrollWidth - innerWidth;
				const tween = gsap.to( track, {
					x: () => -dist(), ease: 'none',
					scrollTrigger: {
						trigger: section, pin: true, scrub: 1, start: 'top top', end: () => '+=' + dist(),
						invalidateOnRefresh: true, anticipatePin: 1,
						onUpdate: ( s ) => gsap.set( meter, { scaleX: s.progress } ),
					},
				} );
				$( '.ferro-panel__n', section ).forEach( ( n ) => {
					gsap.fromTo( n, { xPercent: 30 }, {
						xPercent: -10, ease: 'none',
						scrollTrigger: { trigger: n.parentElement, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true },
					} );
				} );
			} );
			mm.add( '(max-width: 781px)', () => {
				const onScroll = () => gsap.set( meter, { scaleX: track.scrollLeft / Math.max( 1, track.scrollWidth - track.clientWidth ) } );
				track.addEventListener( 'scroll', onScroll, { passive: true } );
				return () => track.removeEventListener( 'scroll', onScroll );
			} );
		} );

		/* Stacking cards ------------------------------------------------------ */
		$( '.is-style-ferro-stack' ).forEach( ( list ) => {
			const items = $( ':scope > li', list );
			items.forEach( ( li, i ) => {
				const next = items[ i + 1 ];
				if ( ! next ) return;
				gsap.to( li.firstElementChild, {
					scale: 0.9, yPercent: -4, rotateX: 6, filter: 'brightness(.62)', ease: 'none', transformPerspective: 1200,
					scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 15%', scrub: true },
				} );
			} );
		} );

		/* Image reveals: clip from below + scale settle ---------------------- */
		$( '.is-style-ferro-liquid, .ferro-grid .ferro-card__media, .ferro-product__media, .is-style-ferro-stack .ferro-card__media' ).forEach( ( fig ) => {
			const img = fig.querySelector( 'img' );
			gsap.timeline( { scrollTrigger: { trigger: fig, start: 'top 90%', once: true } } )
				.fromTo( fig, { clipPath: 'inset(100% 0% 0% 0% round var(--r))' }, { clipPath: 'inset(0% 0% 0% 0% round var(--r))', duration: 1.4, ease: 'ferro.liquid' } )
				.from( img, { scale: 1.35, duration: 1.8, ease: 'expo.out' }, 0 );
		} );

		/* Parallax ----------------------------------------------------------- */
		$( '.is-style-ferro-parallax img, .ferro-project__cover img' ).forEach( ( img ) => {
			gsap.fromTo( img, { yPercent: -12 }, {
				yPercent: 0, ease: 'none',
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
				onEnter: () => gsap.to( o, { v: end, duration: 2.2, ease: 'expo.out', onUpdate: () => ( el.textContent = fmt( o.v, dec ) ) } ),
			} );
		} );

		/* Velocity marquee --------------------------------------------------- */
		$( '.ferro-marquee' ).forEach( ( m ) => {
			const rows = $( '.ferro-marquee__row', m );
			const track = m.querySelector( '.ferro-marquee__track' );
			const speed = parseFloat( m.dataset.speed || '1' );
			const loop = gsap.to( rows, { xPercent: -100, repeat: -1, duration: 28 / speed, ease: 'none' } );
			let dir = 1, skew = 0;
			const setSkew = gsap.quickSetter( track, 'skewX', 'deg' );
			gsap.ticker.add( () => {
				const v = Ferro.velocity || 0;
				if ( Math.abs( v ) > 0.3 ) dir = v > 0 ? 1 : -1;
				const target = dir * ( 1 + Math.min( Math.abs( v ) * 0.35, 6 ) );
				loop.timeScale( gsap.utils.interpolate( loop.timeScale(), target, 0.08 ) );
				skew += ( gsap.utils.clamp( -12, 12, -v * 0.6 ) - skew ) * 0.1;
				setSkew( skew );
			} );
		} );

		/* Process: sticky big number follows the active step ----------------- */
		$( '.ferro-process' ).forEach( ( sec ) => {
			const big = sec.querySelector( '.ferro-process__big' );
			const steps = $( '.ferro-step', sec );
			steps.forEach( ( step, i ) => {
				ScrollTrigger.create( {
					trigger: step, start: 'top 60%', end: 'bottom 40%',
					onToggle: ( s ) => {
						step.classList.toggle( 'is-active', s.isActive );
						if ( s.isActive && big ) {
							const n = String( i + 1 ).padStart( 2, '0' );
							if ( big.textContent === n ) return;
							gsap.timeline()
								.to( big, { yPercent: s.direction > 0 ? -30 : 30, autoAlpha: 0, duration: 0.25, ease: 'power2.in' } )
								.add( () => ( big.textContent = n ) )
								.fromTo( big, { yPercent: s.direction > 0 ? 30 : -30 }, { yPercent: 0, autoAlpha: 1, duration: 0.6, ease: 'expo.out' } );
						}
					},
				} );
			} );
		} );

		/* Flood: the word grows until the screen becomes magnet -------------- */
		$( '.ferro-flood' ).forEach( ( sec ) => {
			const word = sec.querySelector( '.ferro-flood__word' );
			const after = sec.querySelector( '.ferro-flood__after' );
			sec.classList.add( 'is-pinned' );
			const kids = $( ':scope > *', after );
			gsap.timeline( {
				scrollTrigger: { trigger: sec, start: 'top top', end: '+=160%', pin: true, scrub: 0.8, anticipatePin: 1 },
			} )
				.fromTo( word, { scale: 0.7 }, { scale: 3.2, ease: 'power2.in', duration: 1 }, 0 )
				.to( after, { clipPath: 'circle(150% at 50% 50%)', ease: 'power2.inOut', duration: 0.8 }, 0.45 )
				.from( kids, { y: 60, autoAlpha: 0, stagger: 0.06, duration: 0.4 }, 0.9 );
		} );

		/* Footer wordmark: letters rise from the floor ------------------------ */
		$( '.ferro-wordmark' ).forEach( ( wm ) => {
			gsap.fromTo( $( '.ferro-wordmark__ch', wm ), { yPercent: 100 }, {
				yPercent: 0, ease: 'none', stagger: 0.08,
				scrollTrigger: { trigger: wm, start: 'top bottom', end: 'bottom bottom', scrub: true },
			} );
		} );

		/* Generic staggered entrances --------------------------------------- */
		[ '.is-style-ferro-stagger > *', '.ferro-panel__list li', '.ferro-row', '.ferro-counter', '.ferro-fact', '.ferro-values > *', '.ferro-promise > *', '.ferro-footer__cols > *', '.ferro-manifesto__aside > *' ].forEach( ( sel ) => {
			if ( ! document.querySelector( sel ) ) return;
			gsap.set( sel, { autoAlpha: 0 } );
			ScrollTrigger.batch( sel, {
				start: 'top 92%', once: true,
				onEnter: ( els ) => gsap.fromTo( els, { y: 40, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1, stagger: 0.07, overwrite: true } ),
			} );
		} );
		$( 'hr.is-style-ferro-draw' ).forEach( ( hr ) => gsap.from( hr, { scaleX: 0, duration: 1.6, ease: 'ferro.liquid', scrollTrigger: { trigger: hr, start: 'top 90%', once: true } } ) );

		/* Scroll progress hairline + header behaviour ------------------------ */
		const bar = document.querySelector( '.ferro-progress i' );
		const header = document.querySelector( '.ferro-header-wrap' );
		ScrollTrigger.create( {
			start: 0, end: 'max',
			onUpdate: ( s ) => {
				gsap.set( bar, { scaleX: s.progress } );
				if ( ! header ) return;
				const y = s.scroll();
				header.classList.toggle( 'is-scrolled', y > 40 );
				header.classList.toggle( 'is-hidden', s.direction > 0 && y > innerHeight * 0.6 );
			},
		} );

		// Fonts or images can shift layout after load — re-measure once.
		addEventListener( 'load', () => ScrollTrigger.refresh() );
		html.classList.add( 'is-scroll-ready' );
	} );
} )( window.Ferro );
