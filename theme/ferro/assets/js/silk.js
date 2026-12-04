/**
 * Silk backdrop — one fullscreen WebGL quad behind the whole site.
 *
 * Double domain-warped fbm: a slow liquid painted with the three colours of
 * the current world (--silk-a/b/c) and thin filaments of its signal colour.
 * When the world changes the colours glide over ~1s; scroll speed makes the
 * liquid surge and stretch; the pointer is a lens that pulls and lights it. Rendered at half resolution (it is soft anyway),
 * paused when the tab is hidden. No WebGL / reduced motion → the plain
 * background colour stays.
 */
( function ( Ferro ) {
	'use strict';

	const VERT = 'attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';

	const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uT, uFlow, uV;
uniform vec2 uM;
uniform float uMs;
uniform vec3 uA, uB, uC, uD;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3. - 2. * f);
	return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p){
	float v = 0., a = .5;
	mat2 r = mat2(.8, .6, -.6, .8);
	for (int i = 0; i < 3; i++) { v += a * noise(p); p = r * p * 2.03; a *= .5; }
	return v;
}
void main(){
	vec2 asp = vec2(uRes.x / uRes.y, 1.);
	vec2 p = (vUv - .5) * asp;
	// the pointer is a lens: it pulls the liquid towards itself and lights it
	vec2 d = p - (uM - .5) * asp;
	float lens = exp(-dot(d, d) * 7.) * uMs;
	p -= d * lens * .45;
	// scrolling stretches the liquid along the scroll direction
	p.y *= 1. - clamp(abs(uV), 0., 1.) * .35;
	float t = uT * .11 + uFlow;
	vec2 q = p * 1.35;
	q += .55 * vec2(fbm(q + vec2(t, -.7 * t)), fbm(q + vec2(-.8 * t, t) + 3.1));
	q += .40 * vec2(fbm(1.8 * q + vec2(.6 * t, 1.7)), fbm(1.8 * q + vec2(7.3, -.5 * t)));
	float f = fbm(q);
	float g = fbm(.75 * q + vec2(4.1, 1.7) - .3 * t);
	vec3 col = mix(uA, uB, smoothstep(.28, .78, f));
	col = mix(col, uC, smoothstep(.42, .86, g) * .9);
	// bright filaments of the signal colour travel along the folds
	float ridge = pow(1. - abs(f * 2. - 1.), 10.);
	col = mix(col, uD, ridge * (.35 + .25 * sin(6.2831 * g + t * 3.)) * .55);
	col += lens * .07;
	col += (hash(vUv * uRes + fract(uT * 7.)) - .5) * .008;
	gl_FragColor = vec4(col, 1.);
}`;

	Ferro.module( 'silk', () => {
		const canvas = document.querySelector( '.ferro-silk' );
		if ( ! canvas || Ferro.reduced ) return;
		const gl = canvas.getContext( 'webgl', { antialias: false, alpha: false, powerPreference: 'low-power' } );
		if ( ! gl ) return;

		const sh = ( type, src ) => {
			const s = gl.createShader( type );
			gl.shaderSource( s, src );
			gl.compileShader( s );
			if ( ! gl.getShaderParameter( s, gl.COMPILE_STATUS ) ) throw new Error( gl.getShaderInfoLog( s ) );
			return s;
		};
		const prog = gl.createProgram();
		gl.attachShader( prog, sh( gl.VERTEX_SHADER, VERT ) );
		gl.attachShader( prog, sh( gl.FRAGMENT_SHADER, FRAG ) );
		gl.linkProgram( prog );
		gl.useProgram( prog );
		gl.bindBuffer( gl.ARRAY_BUFFER, gl.createBuffer() );
		gl.bufferData( gl.ARRAY_BUFFER, new Float32Array( [ -1, -1, 1, -1, -1, 1, 1, 1 ] ), gl.STATIC_DRAW );
		const loc = gl.getAttribLocation( prog, 'p' );
		gl.enableVertexAttribArray( loc );
		gl.vertexAttribPointer( loc, 2, gl.FLOAT, false, 0, 0 );
		const u = {};
		[ 'uRes', 'uT', 'uFlow', 'uV', 'uM', 'uMs', 'uA', 'uB', 'uC', 'uD' ].forEach( ( n ) => ( u[ n ] = gl.getUniformLocation( prog, n ) ) );

		// The liquid is soft, so a small buffer stretched by CSS looks the same
		// and costs a fraction: at most ~560px wide (~300px on phones).
		const resize = () => {
			const scale = Math.min( Ferro.touch ? 0.35 : 0.42, ( Ferro.touch ? 300 : 560 ) / innerWidth );
			canvas.width = Math.max( 2, Math.round( innerWidth * scale ) );
			canvas.height = Math.max( 2, Math.round( innerHeight * scale ) );
			gl.viewport( 0, 0, canvas.width, canvas.height );
			gl.uniform2f( u.uRes, canvas.width, canvas.height );
		};
		resize();
		addEventListener( 'resize', resize );

		// Colours: current (cur) glide towards the world's target (tgt).
		const read = () => [ '--silk-a', '--silk-b', '--silk-c', '--signal' ].map( ( n ) => Ferro.cssColor( n ) );
		let tgt = read();
		const cur = tgt.map( ( c ) => c.slice() );
		const refresh = () => requestAnimationFrame( () => ( tgt = read() ) );
		Ferro.on( 'world', refresh );
		Ferro.on( 'theme', () => setTimeout( refresh, 30 ) );

		const m = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, s: 0 };
		addEventListener( 'pointermove', ( e ) => {
			m.tx = e.clientX / innerWidth;
			m.ty = 1 - e.clientY / innerHeight;
		}, { passive: true } );

		let on = true;
		document.addEventListener( 'visibilitychange', () => ( on = ! document.hidden ) );
		const t0 = performance.now();
		let last = 0, flow = 0, vel = 0;
		window.gsap.ticker.add( () => {
			if ( ! on ) return;
			// 30fps is plenty for something this slow, also on 120Hz screens,
			// and it leaves the GPU to the scrolling page.
			const now = performance.now();
			if ( now - last < 31 ) return;
			last = now;
			for ( let i = 0; i < 4; i++ ) for ( let k = 0; k < 3; k++ ) cur[ i ][ k ] += ( tgt[ i ][ k ] - cur[ i ][ k ] ) * 0.045;
			m.x += ( m.tx - m.x ) * 0.05;
			m.y += ( m.ty - m.y ) * 0.05;
			m.s += ( ( Ferro.touch ? 0 : 1 ) - m.s ) * 0.02;
			gl.uniform1f( u.uT, ( performance.now() - t0 ) / 1000 );
			// Scroll speed makes the liquid surge forward and stretch.
			const v = Math.max( -1, Math.min( 1, Ferro.velocity / 30 ) );
			vel += ( v - vel ) * 0.08;
			flow += Math.abs( vel ) * 0.012;
			gl.uniform1f( u.uFlow, flow );
			gl.uniform1f( u.uV, vel );
			gl.uniform2f( u.uM, m.x, m.y );
			gl.uniform1f( u.uMs, m.s );
			gl.uniform3fv( u.uA, cur[ 0 ] );
			gl.uniform3fv( u.uB, cur[ 1 ] );
			gl.uniform3fv( u.uC, cur[ 2 ] );
			gl.uniform3fv( u.uD, cur[ 3 ] );
			gl.drawArrays( gl.TRIANGLE_STRIP, 0, 4 );
		} );
		canvas.classList.add( 'is-on' );
		document.body.classList.add( 'has-silk' );
	} );
} )( window.Ferro );
