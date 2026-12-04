/**
 * Reveals and small scroll effects, all opt-in through block styles so an
 * editor switches them on from the block sidebar:
 *
 *   Heading   "Появление: строки"  → lines rise out of masks
 *   Heading   "Появление: буквы"   → letters rise, staggered
 *   Paragraph "Проявляется по словам" → words develop while scrolling
 *   Image     "Раскрытие маской"   → clip-path wipe + settle
 *   Image     "Параллакс"          → depth drift
 *   Group     "Дети по очереди"    → children rise in stagger
 *   Separator "Рисуется"           → hairline draws
 *   Paragraph "Слова влетают"      → words fly in from both sides (scrubbed)
 *   ferro/counter                  → odometer digits roll with the scroll
 *   ferro/marquee                  → speed + skew follow scroll velocity
 *   ferro/wordmark                 → letters rise from the floor (scrubbed)
 *
 * The server always renders the final state; JS only animates from hidden.
 */
( function ( Ferro ) {
	'use strict';

	const once = ( el, fn, start = 'top 86%' ) =>
		window.ScrollTrigger.create( { trigger: el, start, once: true, onEnter: fn } );

	/** Split into masked lines; returns the inner line elements. */
	Ferro.splitLines = function ( el ) {
		const split = window.SplitText.create( el, { type: 'lines', mask: 'lines', linesClass: 'ferro-line', autoSplit: false } );
		return split.lines;
	};

	Ferro.module( 'reveal', () => {
		const { gsap, SplitText, ScrollTrigger } = window;
		const html = document.documentElement;
		const firstScreen = ( el ) => el.getBoundingClientRect().top < innerHeight * 0.9;
		const shown = ( el ) => el.classList.add( 'is-in' );

		/* Lines ------------------------------------------------------- */
		document.querySelectorAll( '.is-style-ferro-lines, .ferro-reveal-lines' ).forEach( ( el ) => {
			const lines = Ferro.splitLines( el );
			gsap.set( lines, { yPercent: 112, rotate: 2.5, transformOrigin: '0 0' } );
			shown( el );
			const play = () => gsap.to( lines, { yPercent: 0, rotate: 0, duration: 1.25, stagger: 0.085, ease: 'expo.out' } );
			if ( firstScreen( el ) ) Ferro.entered.then( () => gsap.delayedCall( 0.15, play ) );
			else once( el, play );
		} );

		/* Letters ----------------------------------------------------- */
		document.querySelectorAll( '.is-style-ferro-chars' ).forEach( ( el ) => {
			const split = SplitText.create( el, { type: 'words,chars', mask: 'chars', charsClass: 'ferro-ch' } );
			gsap.set( split.chars, { yPercent: 115 } );
			shown( el );
			const play = () => gsap.to( split.chars, { yPercent: 0, duration: 1.1, stagger: 0.022, ease: 'expo.out' } );
			if ( firstScreen( el ) ) Ferro.entered.then( () => gsap.delayedCall( 0.15, play ) );
			else once( el, play );
		} );

		/* Words develop ----------------------------------------------- */
		document.querySelectorAll( '.is-style-ferro-develop' ).forEach( ( el ) => {
			const split = SplitText.create( el, { type: 'words', wordsClass: 'ferro-w' } );
			gsap.fromTo( split.words, { opacity: 0.14 }, {
				opacity: 1, stagger: 0.06, ease: 'none',
				scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 45%', scrub: true },
			} );
		} );

		/* Image wipes ------------------------------------------------- */
		document.querySelectorAll( '.is-style-ferro-reveal' ).forEach( ( el ) => {
			const img = el.querySelector( 'img' );
			gsap.set( el, { clipPath: 'inset(18% 8% 18% 8% round 28px)' } );
			if ( img ) gsap.set( img, { scale: 1.25 } );
			once( el, () => {
				gsap.to( el, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.5, ease: 'ferro.inout' } );
				if ( img ) gsap.to( img, { scale: 1, duration: 1.8, ease: 'ferro.out' } );
			}, 'top 92%' );
		} );
		document.querySelectorAll( '.is-style-ferro-parallax' ).forEach( ( el ) => {
			const img = el.querySelector( 'img' );
			if ( ! img ) return;
			gsap.set( img, { scale: 1.16 } );
			gsap.fromTo( img, { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } } );
		} );

		/* Stagger groups ---------------------------------------------- */
		document.querySelectorAll( '.is-style-ferro-stagger, .ferro-stagger' ).forEach( ( el ) => {
			const kids = [ ...el.children ];
			gsap.set( kids, { y: 46, opacity: 0 } );
			once( el, () => gsap.to( kids, { y: 0, opacity: 1, duration: 1.1, stagger: 0.08, ease: 'expo.out' } ) );
		} );

		/* Rules ------------------------------------------------------- */
		document.querySelectorAll( '.is-style-ferro-draw, .ferro-rule' ).forEach( ( el ) => {
			gsap.set( el, { scaleX: 0, transformOrigin: '0 50%' } );
			once( el, () => gsap.to( el, { scaleX: 1, duration: 1.4, ease: 'ferro.inout' } ), 'top 94%' );
		} );

		/* Counters: when a number comes into view its digits spin like a
		   slot machine and land on the value, once; then it simply stays. */
		document.querySelectorAll( '[data-count]' ).forEach( ( el ) => {
			const to = parseFloat( el.dataset.count ) || 0;
			const dec = parseInt( el.dataset.decimals || '0', 10 );
			const str = to.toLocaleString( 'ru-RU', { minimumFractionDigits: dec, maximumFractionDigits: dec } );
			if ( Ferro.reduced ) return; // the server already printed the number
			el.textContent = '';
			el.classList.add( 'ferro-odo' );
			el.setAttribute( 'aria-label', str );
			const strips = [];
			let k = 0;
			[ ...str ].forEach( ( ch ) => {
				if ( ! /\d/.test( ch ) ) {
					const sep = document.createElement( 'span' );
					sep.className = 'ferro-odo__sep';
					sep.setAttribute( 'aria-hidden', 'true' );
					sep.textContent = ch;
					el.append( sep );
					return;
				}
				// The further right, the more turns: like a real mechanical counter.
				const n = ( ++k ) * 10 + Number( ch );
				const col = document.createElement( 'span' );
				col.className = 'ferro-odo__col';
				col.setAttribute( 'aria-hidden', 'true' );
				const strip = document.createElement( 'span' );
				strip.className = 'ferro-odo__strip';
				strip.textContent = Array.from( { length: n + 1 }, ( _, i ) => i % 10 ).join( '\n' );
				strip.dataset.n = n;
				col.append( strip );
				el.append( col );
				strips.push( strip );
			} );
			ScrollTrigger.create( {
				trigger: el, start: 'top bottom-=30', once: true,
				onEnter: () => {
					el.classList.add( 'is-rolling' );
					gsap.to( strips, {
						yPercent: ( i, t ) => ( -100 * t.dataset.n ) / ( +t.dataset.n + 1 ),
						duration: ( i ) => 1.3 + i * 0.25, ease: 'expo.out',
						onComplete: () => el.classList.remove( 'is-rolling' ),
					} );
				},
			} );
		} );

		/* Statement: words fly in from both sides, scrubbed ------------ */
		document.querySelectorAll( '.is-style-ferro-shout' ).forEach( ( el ) => {
			if ( Ferro.reduced ) return;
			const split = SplitText.create( el, { type: 'words', wordsClass: 'ferro-w' } );
			gsap.fromTo( split.words, {
				xPercent: ( i ) => ( i % 2 ? 1 : -1 ) * ( 70 + ( i % 3 ) * 25 ), opacity: 0.08, rotate: ( i ) => ( i % 2 ? 4 : -4 ),
			}, {
				xPercent: 0, opacity: 1, rotate: 0, ease: 'none', stagger: 0.05,
				scrollTrigger: { trigger: el, start: 'top 95%', end: 'center 52%', scrub: 0.8 },
			} );
		} );

		/* Big headings lean with scroll speed -------------------------- */
		// Only headings on screen are touched, each through its own transform:
		// a custom property on <html> would restyle the whole page every frame.
		if ( ! Ferro.reduced && ! Ferro.touch ) {
			const lean = new Map();
			const io = new IntersectionObserver( ( list ) => list.forEach( ( en ) => {
				if ( en.isIntersecting ) lean.set( en.target, gsap.quickSetter( en.target, 'skewY', 'deg' ) );
				else if ( lean.has( en.target ) ) {
					lean.get( en.target )( 0 );
					lean.delete( en.target );
				}
			} ) );
			document.querySelectorAll( '.ferro-h2, .ferro-index__title, .ferro-footer__title, .ferro-pagehead__title, .ferro-manifest__text' ).forEach( ( el ) => io.observe( el ) );
			let sk = 0;
			gsap.ticker.add( () => {
				const t = Math.max( -4, Math.min( 4, -Ferro.velocity * 0.2 ) );
				if ( Math.abs( t - sk ) < 0.01 && Math.abs( t ) < 0.01 ) return;
				sk += ( t - sk ) * 0.14;
				if ( Math.abs( sk ) < 0.01 ) sk = 0;
				lean.forEach( ( set ) => set( sk ) );
			} );
		}

		/* Work rows slide in one after another ------------------------- */
		if ( ! Ferro.reduced ) {
			const rows = document.querySelectorAll( '.ferro-index__list > li' );
			if ( rows.length ) {
				gsap.set( rows, { x: -70, opacity: 0 } );
				ScrollTrigger.batch( rows, { start: 'top 92%', once: true, onEnter: ( b ) => gsap.to( b, { x: 0, opacity: 1, duration: 1.1, stagger: 0.07, ease: 'expo.out' } ) } );
			}
		}

		/* Marquees: base drift + scroll velocity, reverses on scroll up -- */
		document.querySelectorAll( '.ferro-marquee' ).forEach( ( el ) => {
			const track = el.querySelector( '.ferro-marquee__track' );
			const row = el.querySelector( '.ferro-marquee__row' );
			if ( ! track || ! row ) return;
			const speed = parseFloat( el.dataset.speed || '1' );
			let x = 0, dir = 1, skew = 0, w = row.offsetWidth, visible = true;
			addEventListener( 'resize', () => ( w = row.offsetWidth ) );
			new IntersectionObserver( ( [ en ] ) => ( visible = en.isIntersecting ) ).observe( el );
			gsap.ticker.add( ( t, dt ) => {
				if ( ! visible || ! w ) return;
				const v = Ferro.velocity;
				if ( Math.abs( v ) > 0.4 ) dir = v > 0 ? 1 : -1;
				x -= ( 0.045 * speed * dir + v * 0.05 ) * dt;
				x = ( ( x % w ) - w ) % w;
				skew += ( Math.max( -8, Math.min( 8, v * 0.35 ) ) - skew ) * 0.1;
				track.style.transform = `translate3d(${ x }px,0,0) skewX(${ -skew }deg)`;
			} );
		} );

		/* Wordmark letters rise from the floor ------------------------ */
		document.querySelectorAll( '.ferro-wordmark' ).forEach( ( el ) => {
			const chars = el.querySelectorAll( '.ferro-wordmark__ch' );
			gsap.fromTo( chars, { yPercent: 102 }, {
				yPercent: 0, ease: 'none', stagger: { each: 0.08, from: 'center' },
				scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
			} );
		} );

		/* Scroll progress hairline + header state --------------------- */
		const bar = document.querySelector( '.ferro-progress i' );
		if ( bar ) {
			gsap.to( bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } } );
		}
		ScrollTrigger.create( {
			start: 0, end: 'max',
			onUpdate: ( self ) => {
				const y = self.scroll();
				html.classList.toggle( 'is-scrolled', y > 40 );
			},
		} );

		/* Generic "rise in" for first-screen furniture (hero meta, CTA…) */
		const intro = document.querySelectorAll( '.ferro-intro' );
		if ( intro.length ) {
			gsap.set( intro, { y: 28, opacity: 0 } );
			intro.forEach( shown );
			Ferro.entered.then( () => gsap.to( intro, { y: 0, opacity: 1, duration: 1.2, stagger: 0.07, ease: 'expo.out', delay: 0.35 } ) );
		}
	} );
} )( window.Ferro );
