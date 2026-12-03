/**
 * The editing timeline fixed along the bottom of the screen.
 *
 * - The playhead and the timecode follow the scroll position (the page is
 *   the film: 1 second of running time ≈ 120px of scroll).
 * - Every element with the class "ferro-scene" becomes a marker. Its name
 *   is the text after "·" in the scene's slate (.ferro-slate), so editors
 *   add a scene by adding that class and a slate — no code.
 * - Clicking a marker scrolls to the scene.
 * Also runs the hero HUD clock (real time since the page opened).
 */
( function ( Ferro ) {
	'use strict';

	const PX_PER_SECOND = 120;

	Ferro.module( 'timeline', function () {
		const { gsap, ScrollTrigger } = window;
		const bar = document.querySelector( '.ferro-timeline' );
		const hudTc = document.querySelector( '.ferro-hud__tc' );

		if ( hudTc && ! Ferro.reduced ) {
			const t0 = performance.now();
			let lastF = -1;
			gsap.ticker.add( () => {
				const s = ( performance.now() - t0 ) / 1000;
				const f = Math.floor( s * 24 );
				if ( f !== lastF ) { lastF = f; hudTc.textContent = Ferro.timecode( s ); }
			} );
		}
		if ( ! bar ) return;

		const track = bar.querySelector( '.ferro-timeline__track' );
		const fill = bar.querySelector( '.ferro-timeline__fill' );
		const head = bar.querySelector( '.ferro-timeline__head' );
		const tc = bar.querySelector( '.ferro-timeline__tc' );
		const sceneEl = bar.querySelector( '.ferro-timeline__scene' );
		const i18n = Ferro.config.i18n || {};

		const scenes = Array.from( document.querySelectorAll( '.ferro-scene' ) ).map( ( el, i ) => {
			const slate = el.querySelector( '.ferro-slate' );
			const raw = ( slate?.dataset.text || slate?.textContent || el.getAttribute( 'aria-label' ) || '' ).trim();
			const name = raw.includes( '·' ) ? raw.split( '·' ).pop().trim() : raw;
			const mark = document.createElement( 'button' );
			mark.type = 'button';
			mark.tabIndex = -1;
			mark.className = 'ferro-timeline__mark';
			mark.innerHTML = `<span>${ String( i + 1 ).padStart( 2, '0' ) } · ${ name.replace( /</g, '&lt;' ) }</span>`;
			track.appendChild( mark );
			return { el, name, mark, top: 0, n: i + 1 };
		} );

		let max = 1;
		const measure = () => {
			max = Math.max( 1, ScrollTrigger.maxScroll( window ) );
			scenes.forEach( ( s ) => {
				const box = s.el.parentElement?.classList.contains( 'pin-spacer' ) ? s.el.parentElement : s.el;
				s.top = Math.max( 0, box.getBoundingClientRect().top + scrollY );
				s.mark.style.left = ( ( s.top / max ) * 100 ).toFixed( 3 ) + '%';
			} );
			if ( ! scenes.length ) return;
			// Hero runtime label ("Хронометраж 03:12").
			const runtime = document.querySelector( '.ferro-hero__hint span' );
			if ( runtime && /\d\d:\d\d/.test( runtime.textContent ) ) {
				runtime.textContent = runtime.textContent.replace( /\d\d:\d\d/, Ferro.timecode( max / PX_PER_SECOND ).slice( 3, 8 ) );
				delete runtime.dataset.text;
			}
		};
		ScrollTrigger.addEventListener( 'refresh', measure );
		measure();

		scenes.forEach( ( s ) => s.mark.addEventListener( 'click', () => Ferro.scrollTo( s.top + 1 ) ) );

		let current = null;
		const update = () => {
			const y = scrollY;
			const p = Math.min( 1, Math.max( 0, y / max ) );
			fill.style.transform = `scaleX(${ p })`;
			head.style.transform = `translateX(${ p * track.clientWidth }px)`;
			tc.textContent = Ferro.timecode( y / PX_PER_SECOND );
			let now = null;
			scenes.forEach( ( s ) => {
				const past = s.top <= y + innerHeight * 0.45;
				s.mark.classList.toggle( 'is-past', past );
				if ( past ) now = s;
			} );
			if ( now !== current ) {
				current = now;
				sceneEl.innerHTML = now ? `<b>${ i18n.scene || 'Сцена' } ${ String( now.n ).padStart( 2, '0' ) }</b> · ${ now.name.replace( /</g, '&lt;' ) }` : '—';
			}
		};
		ScrollTrigger.create( { start: 0, end: 'max', onUpdate: update, onRefresh: update } );
		addEventListener( 'resize', update );
		update();
	} );
} )( window.Ferro );
