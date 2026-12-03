/**
 * Scroll choreography — "kinetic type".
 *
 * Rules this file keeps on purpose:
 *  - Native scrolling only. Nothing here hijacks the wheel or touch.
 *  - No pinning. Sticky moments use CSS `position: sticky`, which the
 *    browser handles natively (smooth on phones, inside iframes, with the
 *    keyboard and the scrollbar).
 *  - Scroll-linked motion only moves `transform` and `opacity`.
 *
 * Each scene is opt-in through a CSS class (block styles in the editor):
 *   .is-style-ferro-reveal / -chars   masked line / letter reveals
 *   .is-style-ferro-fill              words fill in as you read
 *   .ferro-drift                      giant type drifts sideways with scroll
 *   .ferro-hero                       title lines part, reel runs
 *   .ferro-reel / .ferro-marquee      endless rows that react to scroll speed
 *   .is-style-ferro-stack             stacking cards (CSS sticky)
 *   .ferro-process                    sticky step counter
 *   .ferro-wordmark                   footer letters rise from the floor
 */
( function ( Ferro ) {
	'use strict';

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
				ignore: '.ferro-cycle__slot',
				autoSplit: true,
				onSplit( self ) {
					el.classList.add( 'is-split' );
					if ( Ferro.reduced ) return;
					const targets = chars ? self.chars : self.lines;
					gsap.set( targets, chars ? { yPercent: 110 } : { yPercent: 108, rotate: 2.5, transformOrigin: '0% 0%' } );
					const play = () => gsap.to( targets, {
						yPercent: 0, rotate: 0, ease: 'expo.out',
						duration: chars ? 1.1 : 1.25, stagger: chars ? 0.025 : 0.09,
					} );
					if ( inHero ) return Ferro.entered.then( () => gsap.delayedCall( 0.05, play ) );
					ScrollTrigger.create( { trigger: el, start: 'top 88%', once: true, onEnter: play } );
				},
			} );
		} );

		/* Endless rows (reel of work covers, marquees) — also with reduced motion off */
		const loopRow = ( host, rowSel, base ) => {
			const rows = $( rowSel, host );
			if ( ! rows.length ) return;
			const track = rows[ 0 ].parentElement;
			// Clone once so the loop is seamless.
			if ( rows.length === 1 ) {
				const clone = rows[ 0 ].cloneNode( true );
				clone.setAttribute( 'aria-hidden', 'true' );
				clone.querySelectorAll( 'a, button' ).forEach( ( a ) => a.setAttribute( 'tabindex', '-1' ) );
				track.appendChild( clone );
			}
			if ( Ferro.reduced ) return;
			const all = $( rowSel, host );
			const loop = gsap.to( all, { xPercent: -100, repeat: -1, duration: base, ease: 'none' } );
			let dir = 1, skew = 0, hover = false;
			const setSkew = gsap.quickSetter( track, 'skewX', 'deg' );
			host.addEventListener( 'pointerenter', () => ( hover = host.classList.contains( 'ferro-reel' ) ) );
			host.addEventListener( 'pointerleave', () => ( hover = false ) );
			let visible = true;
			ScrollTrigger.create( { trigger: host, start: 'top bottom', end: 'bottom top', onToggle: ( s ) => ( visible = s.isActive ) } );
			gsap.ticker.add( () => {
				if ( ! visible ) return;
				const v = Ferro.velocity || 0;
				if ( Math.abs( v ) > 0.3 ) dir = v > 0 ? 1 : -1;
				const target = hover ? 0.15 * dir : dir * ( 1 + Math.min( Math.abs( v ) * 0.25, 4 ) );
				loop.timeScale( gsap.utils.interpolate( loop.timeScale(), target, 0.08 ) );
				skew += ( gsap.utils.clamp( -8, 8, -v * 0.35 ) - skew ) * 0.12;
				setSkew( skew );
			} );
		};
		$( '.ferro-reel' ).forEach( ( r ) => loopRow( r, '.ferro-reel__row', 46 ) );
		$( '.ferro-marquee' ).forEach( ( m ) => loopRow( m, '.ferro-marquee__row', 28 / parseFloat( m.dataset.speed || '1' ) ) );

		/* Horizontal strip: a native swipe/scroll row with a progress meter.
		   Desktop also gets drag-to-scroll. No pinning. */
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

		if ( Ferro.reduced ) return;

		/* Scroll fill: words light up as you read ---------------------------- */
		$( '.is-style-ferro-fill' ).forEach( ( el ) => {
			const split = SplitText.create( el, { type: 'words', wordsClass: 'ferro-word' } );
			gsap.to( split.words, {
				opacity: 1, ease: 'none', stagger: 0.1,
				scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true },
			} );
		} );

		/* Hero: entrance + the title's lines part as you leave ---------------- */
		$( '.ferro-hero' ).forEach( ( hero ) => {
			const bits = $( '.ferro-hero__meta > *, .ferro-hero__side, .ferro-tags li, .ferro-hero__foot .wp-block-button, .ferro-hero__lead, .ferro-reel, .ferro-hero__hint', hero );
			gsap.set( bits, { autoAlpha: 0, y: 24 } );
			Ferro.entered.then( () => gsap.to( bits, { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.05, delay: 0.45 } ) );
			const title = hero.querySelector( '.ferro-hero__title' );
			if ( title ) {
				Ferro.entered.then( () => gsap.delayedCall( 1.4, () => {
					$( '.ferro-line', title ).forEach( ( line, i ) => {
						gsap.to( line, {
							xPercent: ( i % 2 ? 1 : -1 ) * 12, ease: 'none',
							scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
						} );
					} );
				} ) );
			}
		} );

		/* Drifting giant type -------------------------------------------------- */
		$( '.ferro-drift, .is-style-ferro-drift' ).forEach( ( el ) => {
			const amount = parseFloat( el.dataset.drift || '14' );
			gsap.fromTo( el, { xPercent: amount }, {
				xPercent: -amount, ease: 'none',
				scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
			} );
		} );

		/* Stacking cards: CSS sticky does the holding, we only dim + shrink -- */
		$( '.is-style-ferro-stack' ).forEach( ( list ) => {
			const items = $( ':scope > li', list );
			items.forEach( ( li, i ) => {
				const next = items[ i + 1 ];
				if ( ! next ) return;
				gsap.to( li.firstElementChild, {
					scale: 0.92, opacity: 0.55, ease: 'none',
					scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true },
				} );
			} );
		} );

		/* Image reveals: a shutter wipes up, the picture settles ------------- */
		$( '.is-style-ferro-liquid, .is-style-ferro-wipe, .ferro-grid .ferro-card__media, .ferro-product__media, .is-style-ferro-stack .ferro-card__media' ).forEach( ( fig ) => {
			const img = fig.querySelector( 'img' );
			if ( ! img ) return;
			gsap.timeline( { scrollTrigger: { trigger: fig, start: 'top 90%', once: true } } )
				.fromTo( fig, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut' } )
				.from( img, { scale: 1.3, duration: 1.6, ease: 'expo.out' }, 0.1 );
		} );

		/* Parallax ----------------------------------------------------------- */
		$( '.is-style-ferro-parallax img, .ferro-project__cover img' ).forEach( ( img ) => {
			gsap.fromTo( img, { yPercent: -10 }, {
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
				onEnter: () => gsap.to( o, { v: end, duration: 2, ease: 'expo.out', onUpdate: () => ( el.textContent = fmt( o.v, dec ) ) } ),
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
						if ( ! s.isActive || ! big ) return;
						const n = String( i + 1 ).padStart( 2, '0' );
						if ( big.textContent === n ) return;
						gsap.timeline()
							.to( big, { yPercent: s.direction > 0 ? -40 : 40, autoAlpha: 0, duration: 0.22, ease: 'power2.in' } )
							.add( () => ( big.textContent = n ) )
							.fromTo( big, { yPercent: s.direction > 0 ? 40 : -40 }, { yPercent: 0, autoAlpha: 1, duration: 0.55, ease: 'expo.out' } );
					},
				} );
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
		[ '.is-style-ferro-stagger > *', '.ferro-panel__list li', '.ferro-service', '.ferro-row', '.ferro-counter', '.ferro-fact', '.ferro-values > *', '.ferro-promise > *', '.ferro-footer__cols > *', '.ferro-manifesto__aside > *', '.ferro-index__list > li' ].forEach( ( sel ) => {
			if ( ! document.querySelector( sel ) ) return;
			gsap.set( sel, { autoAlpha: 0 } );
			ScrollTrigger.batch( sel, {
				start: 'top 94%', once: true,
				onEnter: ( els ) => gsap.fromTo( els, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.06, overwrite: true } ),
			} );
		} );
		$( 'hr.is-style-ferro-draw' ).forEach( ( hr ) => gsap.from( hr, { scaleX: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: hr, start: 'top 90%', once: true } } ) );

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
				header.classList.toggle( 'is-hidden', s.direction > 0 && y > innerHeight * 0.8 );
			},
		} );

		// Fonts or images can shift layout after load — re-measure once.
		addEventListener( 'load', () => ScrollTrigger.refresh() );
		html.classList.add( 'is-scroll-ready' );
	} );
} )( window.Ferro );
