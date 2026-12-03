/**
 * «Сборка» scene (ferro/build). One master timeline, scrubbed by the steps
 * column, five equal chapters:
 *
 *   0 Бриф    paper sheet: boxes get ticked, "к весне" gets circled, signed
 *   1 Чертёж  blueprint: the wireframe and dimension lines draw themselves
 *   2 Макет   design: blocks of the store snap in, swatches pop
 *   3 Код     editor: lines type in, Lighthouse rings sweep to 98–100
 *   4 Запуск  the same store, now live: orders arrive, visitors roll up
 *
 * Each chapter's colour world comes from its step's "Мир: …" block style
 * (worlds.js); the chapters are aligned to the same scroll positions.
 */
( function ( Ferro ) {
	'use strict';

	Ferro.module( 'build', () => {
		const { gsap } = window;
		document.querySelectorAll( '.ferro-build' ).forEach( ( root ) => {
			const steps = root.querySelector( '.ferro-build__steps' );
			const q = ( s ) => root.querySelector( s );
			const qa = ( s ) => [ ...root.querySelectorAll( s ) ];
			const screens = { brief: q( '.bs-brief' ), blue: q( '.bs-blue' ), design: q( '.bs-design' ), code: q( '.bs-code' ), live: q( '.bs-live' ) };
			const names = qa( '.ferro-build__name i' );
			const urls = qa( '.ferro-win__url b' );
			const dots = qa( '.ferro-build__dots i' );
			const num = q( '.ferro-build__n b' );
			const N = 5;

			Object.values( screens ).forEach( ( s ) => s && s.classList.add( 'is-ready' ) );
			const IN = 'inset(0% 0% 0% 0%)', BELOW = 'inset(100% 0% 0% 0%)', ABOVE = 'inset(0% 0% 100% 0%)';
			gsap.set( [ screens.blue, screens.design, screens.code, screens.live ], { clipPath: BELOW } );
			gsap.set( screens.brief, { clipPath: IN } );

			// Draw-on helpers.
			const strokes = ( els ) => els.forEach( ( p ) => {
				const len = p.getTotalLength ? p.getTotalLength() : 300;
				p.style.strokeDasharray = len;
				p.style.strokeDashoffset = len;
			} );
			const briefPaths = qa( '.br-mark path, .br-sign path' );
			const bluePaths = qa( '.bp rect, .bp path' );
			strokes( briefPaths );
			strokes( bluePaths );
			const checks = qa( '.br-box svg' );
			const codeLines = qa( '.cd-l' );
			const arcs = qa( '.cd-arc' );
			const ringNums = qa( '.cd-ring b' );
			const toasts = qa( '.lv-toast' );
			const count = q( '.lv-count b' );
			const designParts = qa( '.bs-design > *' );

			gsap.set( checks, { scale: 0, transformOrigin: '50% 50%' } );
			gsap.set( qa( '.bp-t' ), { opacity: 0, y: 6 } );
			gsap.set( codeLines, { clipPath: 'inset(0% 100% 0% 0%)' } );
			arcs.forEach( ( a ) => ( a.style.strokeDashoffset = 100 ) );
			gsap.set( toasts, { x: 40, opacity: 0 } );
			gsap.set( [ q( '.lv-tag' ), q( '.lv-stamp' ), q( '.lv-count' ) ], { opacity: 0 } );

			const tl = gsap.timeline( { paused: true, defaults: { ease: 'none' } } );

			/* 0 · Brief */
			tl.to( checks, { scale: 1, duration: 0.08, stagger: 0.12, ease: 'back.out(3)' }, 0.12 )
				.to( briefPaths[ 0 ], { strokeDashoffset: 0, duration: 0.25, ease: 'power1.inOut' }, 0.5 )
				.to( briefPaths[ 1 ], { strokeDashoffset: 0, duration: 0.2, ease: 'power1.inOut' }, 0.72 );

			/* 1 · Blueprint */
			tl.to( screens.blue, { clipPath: IN, duration: 0.16, ease: 'power2.inOut' }, 0.92 )
				.to( screens.brief, { clipPath: ABOVE, duration: 0.16, ease: 'power2.inOut' }, 0.92 )
				.to( bluePaths, { strokeDashoffset: 0, duration: 0.3, stagger: 0.035, ease: 'power1.inOut' }, 1.08 )
				.to( qa( '.bp-t' ), { opacity: 1, y: 0, duration: 0.1, stagger: 0.08 }, 1.4 );

			/* 2 · Design */
			tl.set( designParts, { clipPath: 'inset(0% 0% 100% 0%)' }, 1.9 )
				.to( screens.design, { clipPath: IN, duration: 0.16, ease: 'power2.inOut' }, 1.92 )
				.to( screens.blue, { clipPath: ABOVE, duration: 0.16, ease: 'power2.inOut' }, 1.92 )
				.to( designParts, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.18, stagger: 0.07, ease: 'power2.out' }, 2.05 )
				.from( qa( '.ds-sw i' ), { scale: 0, duration: 0.08, stagger: 0.05, ease: 'back.out(3)' }, 2.5 );

			/* 3 · Code */
			tl.to( screens.code, { clipPath: IN, duration: 0.16, ease: 'power2.inOut' }, 2.92 )
				.to( codeLines, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.05, stagger: 0.04, ease: 'steps(12)' }, 3.06 )
				.to( arcs, { strokeDashoffset: ( i, a ) => 100 - parseFloat( getComputedStyle( a ).getPropertyValue( '--v' ) || 100 ), duration: 0.3, stagger: 0.05, ease: 'power2.out' }, 3.4 )
				.fromTo( ringNums, { textContent: 0 }, { textContent: ( i, el ) => el.dataset.v, snap: { textContent: 1 }, duration: 0.3, stagger: 0.05, ease: 'power2.out' }, 3.4 );

			/* 4 · Launch: back to the store, now live */
			tl.to( screens.code, { clipPath: ABOVE, duration: 0.16, ease: 'power2.inOut' }, 3.92 )
				.to( screens.live, { clipPath: IN, duration: 0.01 }, 3.92 )
				.to( q( '.lv-tag' ), { opacity: 1, duration: 0.06 }, 4.08 )
				.to( toasts, { x: 0, opacity: 1, duration: 0.1, stagger: 0.12, ease: 'back.out(1.6)' }, 4.12 )
				.to( q( '.lv-count' ), { opacity: 1, duration: 0.06 }, 4.2 )
				.fromTo( count, { textContent: 0 }, { textContent: count.dataset.to, snap: { textContent: 1 }, duration: 0.45, ease: 'power1.out', onUpdate: () => ( count.textContent = Number( count.textContent ).toLocaleString( 'ru-RU' ) ) }, 4.2 )
				.fromTo( q( '.lv-stamp' ), { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.1, ease: 'back.out(2)' }, 4.62 )
				.to( {}, { duration: 0.28 } );

			let stage = -1;
			const setStage = ( i ) => {
				if ( i === stage ) return;
				stage = i;
				names.forEach( ( n, k ) => n.classList.toggle( 'is-on', k === i ) );
				urls.forEach( ( n, k ) => n.classList.toggle( 'is-on', k === i ) );
				dots.forEach( ( n, k ) => n.classList.toggle( 'is-on', k <= i ) );
				num.textContent = String( i + 1 ).padStart( 2, '0' );
			};
			setStage( 0 );

			if ( Ferro.reduced ) {
				tl.progress( 1 );
				setStage( N - 1 );
				return;
			}
			gsap.to( tl, {
				time: tl.duration(), ease: 'none',
				scrollTrigger: {
					trigger: steps, start: 'top 55%', end: 'bottom 55%', scrub: 0.7,
					onUpdate: ( self ) => setStage( Math.min( N - 1, Math.floor( self.progress * N ) ) ),
				},
			} );
		} );
	} );
} )( window.Ferro );
