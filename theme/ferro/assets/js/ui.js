/**
 * UI behaviours: ink-drop theme switch, studio clock, brief form send-off
 * and the in-place (Flip) filter on the work index.
 */
( function ( Ferro ) {
	'use strict';

	Ferro.module( 'ui', function () {
		const { gsap, Flip } = window;
		const $ = ( s, c = document ) => Array.from( c.querySelectorAll( s ) );
		const html = document.documentElement;

		/* Theme toggle: the new theme floods out from the click point -------- */
		const sync = () => $( '.ferro-toggle' ).forEach( ( b ) => b.setAttribute( 'aria-pressed', String( html.dataset.theme === 'light' ) ) );
		sync();
		$( '.ferro-toggle' ).forEach( ( btn ) => btn.addEventListener( 'click', ( e ) => {
			const next = html.dataset.theme === 'light' ? 'dark' : 'light';
			const apply = () => {
				html.dataset.theme = next;
				try { localStorage.setItem( 'ferro:theme', next ); } catch ( err ) {}
				sync();
				Ferro.emit( 'theme', next );
			};
			if ( ! document.startViewTransition || Ferro.reduced ) return apply();
			const r = btn.getBoundingClientRect();
			const x = e.clientX || r.left + r.width / 2, y = e.clientY || r.top + r.height / 2;
			const radius = Math.hypot( Math.max( x, innerWidth - x ), Math.max( y, innerHeight - y ) );
			document.startViewTransition( apply ).ready.then( () => {
				html.animate(
					{ clipPath: [ `circle(0px at ${ x }px ${ y }px)`, `circle(${ radius }px at ${ x }px ${ y }px)` ] },
					{ duration: 900, easing: 'cubic-bezier(.76,0,.24,1)', pseudoElement: '::view-transition-new(root)' }
				);
			} );
		} ) );

		/* Clock -------------------------------------------------------------- */
		const clocks = $( '.ferro-clock' );
		const tick = () => clocks.forEach( ( c ) => {
			const t = c.querySelector( 'time' );
			try {
				t.textContent = new Intl.DateTimeFormat( 'ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: c.dataset.tz } ).format( new Date() );
			} catch ( err ) {}
		} );
		if ( clocks.length ) { tick(); setInterval( tick, 15000 ); }

		/* Brief form: fetch + stamp send-off -------------------------------- */
		$( '.ferro-form' ).forEach( ( form ) => form.addEventListener( 'submit', async ( e ) => {
			e.preventDefault();
			const status = form.querySelector( '.ferro-form__status' );
			let bad = false;
			$( '[required]', form ).forEach( ( input ) => {
				const invalid = ! input.value.trim();
				input.closest( '.ferro-field' )?.classList.toggle( 'is-invalid', invalid );
				input.setAttribute( 'aria-invalid', String( invalid ) );
				bad ||= invalid;
			} );
			if ( bad ) {
				status.textContent = 'Заполните имя и контакт — без них не сможем ответить.';
				form.querySelector( '[aria-invalid=true]' )?.focus();
				return;
			}
			const btn = form.querySelector( 'button[type=submit]' );
			btn.disabled = true;
			try {
				const res = await fetch( form.action, { method: 'POST', body: new FormData( form ), headers: { Accept: 'application/json' }, credentials: 'same-origin' } );
				const json = await res.json();
				if ( ! json.success ) throw new Error( json.data?.message || 'Ошибка' );
				status.textContent = json.data.message;
				form.classList.add( 'is-sent' );
				if ( Ferro.reduced ) return;
				const disp = document.querySelector( '#ferro-melt feDisplacementMap' );
				const o = { s: 0 };
				gsap.timeline()
					.to( o, { s: 90, duration: 1, ease: 'power2.in', onUpdate: () => disp.setAttribute( 'scale', o.s ) } )
					.to( $( '.ferro-form__set', form ), { autoAlpha: 0, y: 30, duration: 0.6 }, 0.4 )
					.fromTo( form.querySelector( '.ferro-form__stamp' ), { scale: 2.4, autoAlpha: 0, rotate: -40 }, { scale: 1, autoAlpha: 1, rotate: -14, duration: 0.7, ease: 'back.out(2.2)' }, 0.75 );
			} catch ( err ) {
				status.textContent = err.message;
				btn.disabled = false;
			}
		} ) );

		/* Work index: filter in place with Flip (links still work without JS) */
		const grid = document.querySelector( '.ferro-grid' );
		const filter = document.querySelector( '.ferro-archive .ferro-filter' );
		if ( grid && filter && Flip && document.body.classList.contains( 'post-type-archive-ferro_project' ) ) {
			const all = document.createElement( 'li' );
			all.className = 'cat-item is-active';
			all.innerHTML = `<a href="${ location.pathname }">Все</a>`;
			filter.prepend( all );
			filter.addEventListener( 'click', ( e ) => {
				const a = e.target.closest( 'a' );
				if ( ! a ) return;
				e.preventDefault();
				e.stopPropagation();
				$( 'li', filter ).forEach( ( li ) => li.classList.toggle( 'is-active', li.contains( a ) ) );
				const slug = ( a.getAttribute( 'href' ).match( /discipline\/([^/]+)/ ) || [] )[ 1 ];
				const items = $( ':scope > li', grid );
				const state = Flip.getState( items );
				items.forEach( ( li ) => li.classList.toggle( 'is-filtered-out', !! slug && ! li.classList.contains( 'ferro_discipline-' + slug ) ) );
				Flip.from( state, {
					duration: 0.9, ease: 'expo.inOut', absolute: true, scale: true,
					onEnter: ( els ) => gsap.fromTo( els, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.8 } ),
					onLeave: ( els ) => gsap.to( els, { autoAlpha: 0, scale: 0.8, duration: 0.5 } ),
					onComplete: () => window.ScrollTrigger?.refresh(),
				} );
			}, true );
		}
	} );
} )( window.Ferro );
