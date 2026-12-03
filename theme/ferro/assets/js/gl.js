/**
 * WebGL, written by hand (no Three.js): two small scenes that share one
 * helper. Both only paint images that already exist in the DOM, so with
 * WebGL off, reduced motion or a failed texture the plain <img> stays.
 *
 * 1. Monitor (hero): project covers cut into each other with a "film burn"
 *    (noise threshold with a glowing REC-red edge). The lens bulges and
 *    splits RGB around the pointer; scroll zooms in (driven by scroll.js).
 * 2. Film strip (works): every frame is a bendable plane. Scroll speed
 *    bends the frames and splits their colour; hovering ripples the picture.
 */
( function ( Ferro ) {
	'use strict';

	const VERT = `
attribute vec2 p;
uniform vec4 uRect;   // x, y, w, h in CSS px, relative to the canvas
uniform vec2 uRes;    // canvas size in CSS px
uniform float uBend;  // horizontal bend, px at the middle of the plane
varying vec2 vUv;
void main() {
	vUv = p;
	vec2 px = uRect.xy + p * uRect.zw;
	px.x += sin(p.y * 3.14159265) * uBend;
	vec2 c = px / uRes * 2.0 - 1.0;
	gl_Position = vec4(c.x, -c.y, 0.0, 1.0);
}`;

	const NOISE = `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
float fbm(vec2 p) {
	float v = 0.0, a = 0.5;
	for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
	return v;
}`;

	const MONITOR = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uA, uB;
uniform vec2 uCa, uCb;     // cover-fit scale for each texture
uniform float uP, uT, uZoom, uMs;
uniform vec2 uM;           // pointer, 0..1
uniform vec3 uBurn;
${ NOISE }
vec3 tap(sampler2D t, vec2 uv, vec2 cs, float s) {
	vec2 u = (uv - 0.5) * cs + 0.5;
	return vec3(texture2D(t, u + vec2(s, 0.0)).r, texture2D(t, u).g, texture2D(t, u - vec2(s, 0.0)).b);
}
void main() {
	vec2 uv = (vUv - 0.5) / uZoom + 0.5;
	vec2 d = uv - uM;
	float lens = exp(-dot(d, d) * 14.0) * uMs;
	uv -= d * lens * 0.14;
	float s = 0.0018 + lens * 0.018;
	vec3 a = tap(uA, uv, uCa, s);
	vec3 b = tap(uB, uv, uCb, s);
	float n = fbm(uv * vec2(3.2, 2.1) + vec2(uT * 0.03, 0.0));
	float e = uP * 1.3 - 0.15;
	float mask = 1.0 - smoothstep(e - 0.012, e + 0.012, n);
	float edge = smoothstep(0.075, 0.0, abs(n - e)) * step(0.001, uP) * step(uP, 0.999);
	vec3 col = mix(a, b, mask);
	col = mix(col, uBurn, edge * 0.85) + vec3(1.0, 0.82, 0.45) * pow(edge, 4.0) * 0.8;
	float v = smoothstep(1.2, 0.3, length((vUv - 0.5) * vec2(1.0, 1.3)));
	col *= mix(0.62, 1.0, v);
	col += (hash(vUv * 917.0 + fract(uT)) - 0.5) * 0.05;
	gl_FragColor = vec4(col, 1.0);
}`;

	const FRAME = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uCs, uM;
uniform float uV, uH, uT;
void main() {
	vec2 uv = vUv;
	vec2 d = uv - uM;
	float l = length(d);
	uv += normalize(d + 1e-4) * sin(l * 34.0 - uT * 5.0) * 0.005 * uH * exp(-l * 3.5);
	uv = (uv - 0.5) * (1.0 - 0.05 * uH) + 0.5;
	vec2 u = (uv - 0.5) * uCs + 0.5;
	float s = abs(uV) * 0.022 + uH * 0.0025;
	vec3 c = vec3(texture2D(uTex, u + vec2(s, 0.0)).r, texture2D(uTex, u).g, texture2D(uTex, u - vec2(s * 0.6, 0.0)).b);
	gl_FragColor = vec4(c, 1.0);
}`;

	/* Helper ----------------------------------------------------------------- */
	const GL = ( Ferro.GL = {
		supported() {
			try {
				const c = document.createElement( 'canvas' );
				return !! ( window.WebGLRenderingContext && c.getContext( 'webgl' ) );
			} catch ( e ) {
				return false;
			}
		},

		create( canvas, frag ) {
			const gl = canvas.getContext( 'webgl', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'high-performance' } );
			if ( ! gl ) return null;
			const sh = ( type, src ) => {
				const s = gl.createShader( type );
				gl.shaderSource( s, src );
				gl.compileShader( s );
				if ( ! gl.getShaderParameter( s, gl.COMPILE_STATUS ) ) throw new Error( gl.getShaderInfoLog( s ) );
				return s;
			};
			const prog = gl.createProgram();
			gl.attachShader( prog, sh( gl.VERTEX_SHADER, VERT ) );
			gl.attachShader( prog, sh( gl.FRAGMENT_SHADER, frag ) );
			gl.linkProgram( prog );
			if ( ! gl.getProgramParameter( prog, gl.LINK_STATUS ) ) throw new Error( gl.getProgramInfoLog( prog ) );
			gl.useProgram( prog );

			// A plane cut into 24 horizontal strips so it can bend.
			const N = 24, v = [];
			for ( let i = 0; i < N; i++ ) {
				const a = i / N, b = ( i + 1 ) / N;
				v.push( 0, a, 1, a, 0, b, 1, a, 1, b, 0, b );
			}
			gl.bindBuffer( gl.ARRAY_BUFFER, gl.createBuffer() );
			gl.bufferData( gl.ARRAY_BUFFER, new Float32Array( v ), gl.STATIC_DRAW );
			const loc = gl.getAttribLocation( prog, 'p' );
			gl.enableVertexAttribArray( loc );
			gl.vertexAttribPointer( loc, 2, gl.FLOAT, false, 0, 0 );

			const u = new Proxy( {}, { get: ( o, k ) => ( k in o ? o[ k ] : ( o[ k ] = gl.getUniformLocation( prog, k ) ) ) } );
			return { gl, prog, u, count: v.length / 2, w: 0, h: 0 };
		},

		/** Match the drawing buffer to the canvas' CSS size. */
		resize( ctx, canvas, maxDpr = 1.5 ) {
			const dpr = Math.min( devicePixelRatio || 1, maxDpr );
			const w = canvas.clientWidth, h = canvas.clientHeight;
			if ( w === ctx.w && h === ctx.h ) return;
			ctx.w = w; ctx.h = h;
			canvas.width = Math.round( w * dpr );
			canvas.height = Math.round( h * dpr );
			ctx.gl.viewport( 0, 0, canvas.width, canvas.height );
			ctx.gl.uniform2f( ctx.u.uRes, w, h );
		},

		/** Upload a loaded <img>. Resolves to { tex, aspect } or null. */
		texture( ctx, img ) {
			img.loading = 'eager';
			const ready = img.complete && img.naturalWidth ? Promise.resolve() : new Promise( ( ok, bad ) => {
				img.addEventListener( 'load', ok, { once: true } );
				img.addEventListener( 'error', bad, { once: true } );
			} );
			return ready.then( () => {
				const { gl } = ctx;
				const tex = gl.createTexture();
				gl.bindTexture( gl.TEXTURE_2D, tex );
				gl.texParameteri( gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE );
				gl.texParameteri( gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE );
				gl.texParameteri( gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR );
				gl.texParameteri( gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR );
				gl.texImage2D( gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img );
				return { tex, aspect: img.naturalWidth / img.naturalHeight };
			} ).catch( () => null );
		},

		/** object-fit: cover, as a UV scale. */
		cover( texAspect, w, h ) {
			const r = w / h;
			return texAspect > r ? [ r / texAspect, 1 ] : [ 1, texAspect / r ];
		},
	} );

	/* 1. Monitor ------------------------------------------------------------- */
	Ferro.module( 'gl-monitor', function () {
		const mon = document.querySelector( '.ferro-monitor' );
		if ( ! mon ) return;
		const items = Array.from( mon.querySelectorAll( '.ferro-monitor__frames > li' ) );
		const imgs = items.map( ( li ) => li.querySelector( 'img' ) );
		const nameEl = mon.querySelector( '.ferro-hud__name' );
		const titles = Array.from( document.querySelectorAll( '.ferro-frame__title' ) ).map( ( t ) => t.textContent.trim() );
		const nameOf = ( i ) => titles[ i ] || imgs[ i ]?.alt || '';
		const state = ( Ferro.monitor = { zoom: 1, index: 0, visible: true } );
		if ( imgs.length < 2 ) return;

		const setName = ( i ) => {
			if ( ! nameEl || ! nameOf( i ) ) return;
			nameEl.textContent = nameOf( i );
			delete nameEl.dataset.text; // scramble caches the text it settles on
			Ferro.scramble?.( nameEl, { duration: 0.6 } );
		};
		setName( 0 );

		// Without WebGL: plain cross-fades through the same frames.
		const fallback = () => {
			if ( Ferro.reduced ) return;
			let i = 0;
			setInterval( () => {
				if ( document.hidden || ! state.visible ) return;
				items[ i ].classList.remove( 'is-current' );
				i = ( i + 1 ) % items.length;
				items.forEach( ( li, k ) => li.classList.toggle( 'is-current', k === i ) );
				items[ 0 ].style.opacity = i === 0 ? '' : '0';
				setName( i );
			}, 3200 );
		};
		new IntersectionObserver( ( [ e ] ) => ( state.visible = e.isIntersecting ) ).observe( mon );

		if ( Ferro.reduced || ! GL.supported() ) return fallback();

		const canvas = document.createElement( 'canvas' );
		canvas.className = 'ferro-monitor__gl';
		canvas.setAttribute( 'aria-hidden', 'true' );
		mon.prepend( canvas );
		let ctx;
		try {
			ctx = GL.create( canvas, MONITOR );
		} catch ( e ) {
			console.warn( '[ferro] monitor shader', e );
			canvas.remove();
			return fallback();
		}
		if ( ! ctx ) { canvas.remove(); return fallback(); }
		const { gl, u } = ctx;

		Promise.all( imgs.map( ( img ) => GL.texture( ctx, img ) ) ).then( ( texs ) => {
			const list = texs.map( ( t, i ) => t && { ...t, i } ).filter( Boolean );
			if ( list.length < 2 ) { canvas.remove(); return fallback(); }
			mon.classList.add( 'has-gl' );
			gl.uniform1i( u.uA, 0 );
			gl.uniform1i( u.uB, 1 );
			const burn = Ferro.cssColor( '--f-rec' );
			gl.uniform3f( u.uBurn, burn[ 0 ], burn[ 1 ], burn[ 2 ] );

			const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, s: 0, ts: 0 };
			mon.closest( '.ferro-hero' )?.addEventListener( 'pointermove', ( e ) => {
				const r = canvas.getBoundingClientRect();
				const nx = ( e.clientX - r.left ) / r.width, ny = ( e.clientY - r.top ) / r.height;
				mouse.ts = Math.min( 1, mouse.ts + Math.hypot( nx - mouse.tx, ny - mouse.ty ) * 6 );
				mouse.tx = nx; mouse.ty = ny;
			}, { passive: true } );

			let a = 0, b = 1, p = 0, cutting = false, last = performance.now();
			const cut = () => {
				if ( cutting || document.hidden || ! state.visible ) return;
				cutting = true;
				setName( list[ b ].i );
				window.gsap.to( { v: 0 }, {
					v: 1, duration: 1.7, ease: 'power2.inOut',
					onUpdate() { p = this.targets()[ 0 ].v; },
					onComplete() { a = b; b = ( b + 1 ) % list.length; p = 0; cutting = false; },
				} );
			};
			Ferro.entered.then( () => setInterval( cut, 3600 ) );

			const bind = ( unit, t ) => { gl.activeTexture( gl.TEXTURE0 + unit ); gl.bindTexture( gl.TEXTURE_2D, t.tex ); };
			window.gsap.ticker.add( () => {
				if ( ! state.visible || document.hidden ) return;
				GL.resize( ctx, canvas );
				const now = performance.now();
				const dt = Math.min( 0.05, ( now - last ) / 1000 );
				last = now;
				mouse.x += ( mouse.tx - mouse.x ) * 0.08;
				mouse.y += ( mouse.ty - mouse.y ) * 0.08;
				mouse.ts *= 0.96;
				mouse.s += ( mouse.ts - mouse.s ) * 0.1;
				const A = list[ a ], B = list[ b ];
				bind( 0, A ); bind( 1, B );
				gl.uniform2f( u.uCa, ...GL.cover( A.aspect, ctx.w, ctx.h ) );
				gl.uniform2f( u.uCb, ...GL.cover( B.aspect, ctx.w, ctx.h ) );
				gl.uniform4f( u.uRect, 0, 0, ctx.w, ctx.h );
				gl.uniform1f( u.uBend, 0 );
				gl.uniform1f( u.uP, p );
				gl.uniform1f( u.uT, ( u._t = ( u._t || 0 ) + dt ) );
				gl.uniform1f( u.uZoom, state.zoom );
				gl.uniform1f( u.uMs, 0.25 + mouse.s );
				gl.uniform2f( u.uM, mouse.x, mouse.y );
				gl.drawArrays( gl.TRIANGLES, 0, ctx.count );
			} );
			Ferro.on( 'theme', () => {
				const c = Ferro.cssColor( '--f-rec' );
				gl.uniform3f( u.uBurn, c[ 0 ], c[ 1 ], c[ 2 ] );
			} );
		} );
	} );

	/* 2. Film strip ------------------------------------------------------------ */
	Ferro.module( 'gl-film', function () {
		const film = document.querySelector( '.ferro-film' );
		const strip = film?.querySelector( '.ferro-film__strip' );
		if ( ! strip || Ferro.reduced || Ferro.touch || Ferro.mobile() || ! GL.supported() ) return;
		const medias = Array.from( strip.querySelectorAll( '.ferro-frame__media' ) );
		const imgs = medias.map( ( m ) => m.querySelector( 'img' ) );
		if ( ! imgs.length || imgs.some( ( i ) => ! i ) ) return;

		const canvas = document.createElement( 'canvas' );
		canvas.className = 'ferro-film__gl';
		canvas.setAttribute( 'aria-hidden', 'true' );
		strip.appendChild( canvas );
		let ctx;
		try {
			ctx = GL.create( canvas, FRAME );
		} catch ( e ) {
			console.warn( '[ferro] film shader', e );
			canvas.remove();
			return;
		}
		if ( ! ctx ) return canvas.remove();
		const { gl, u } = ctx;

		Promise.all( imgs.map( ( img ) => GL.texture( ctx, img ) ) ).then( ( texs ) => {
			if ( texs.some( ( t ) => ! t ) ) return canvas.remove();
			film.classList.add( 'has-gl' );
			gl.uniform1i( u.uTex, 0 );
			gl.activeTexture( gl.TEXTURE0 );

			const hover = medias.map( () => ( { h: 0, x: 0.5, y: 0.5 } ) );
			let mx = -1, my = -1, visible = false, vel = 0, t = 0;
			addEventListener( 'pointermove', ( e ) => { mx = e.clientX; my = e.clientY; }, { passive: true } );
			new IntersectionObserver( ( [ e ] ) => ( visible = e.isIntersecting ) ).observe( strip );
			Ferro.film = { canvas, release() { film.classList.remove( 'has-gl' ); } };

			window.gsap.ticker.add( ( time, dt ) => {
				if ( ! visible || document.hidden ) return;
				GL.resize( ctx, canvas );
				t += dt / 1000;
				vel += ( Math.max( -1, Math.min( 1, ( Ferro.velocity || 0 ) / 36 ) ) - vel ) * 0.12;
				const cr = canvas.getBoundingClientRect();
				gl.clearColor( 0, 0, 0, 0 );
				gl.clear( gl.COLOR_BUFFER_BIT );
				gl.uniform1f( u.uT, t );
				gl.uniform1f( u.uV, vel );
				medias.forEach( ( m, i ) => {
					const r = m.getBoundingClientRect();
					if ( r.right < cr.left - 50 || r.left > cr.right + 50 ) return;
					const st = hover[ i ];
					const inside = mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom;
					st.h += ( ( inside ? 1 : 0 ) - st.h ) * 0.08;
					if ( inside ) { st.x = ( mx - r.left ) / r.width; st.y = ( my - r.top ) / r.height; }
					gl.bindTexture( gl.TEXTURE_2D, texs[ i ].tex );
					gl.uniform2f( u.uCs, ...GL.cover( texs[ i ].aspect, r.width, r.height ) );
					gl.uniform4f( u.uRect, r.left - cr.left, r.top - cr.top, r.width, r.height );
					gl.uniform1f( u.uBend, vel * r.width * 0.07 );
					gl.uniform1f( u.uH, st.h );
					gl.uniform2f( u.uM, st.x, st.y );
					gl.drawArrays( gl.TRIANGLES, 0, ctx.count );
				} );
			} );
		} );
	} );
} )( window.Ferro );
