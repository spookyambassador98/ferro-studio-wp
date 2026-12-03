/**
 * Silk backdrop — one fullscreen WebGL quad behind the whole site.
 *
 * Domain-warped fbm folded into soft "silk" ridges, painted with the three
 * colours of the current world (--silk-a/b/c). When the world changes the
 * colours glide over ~1s; scrolling drifts the folds, the pointer presses a
 * gentle dent into them. Rendered at half resolution (it is soft anyway),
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
uniform float uT, uS;
uniform vec2 uM;
uniform float uMs;
uniform vec3 uA, uB, uC;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3. - 2. * f);
	return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p){
	float v = 0., a = .5;
	mat2 r = mat2(.8, .6, -.6, .8);
	for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.02; a *= .5; }
	return v;
}
void main(){
	vec2 asp = vec2(uRes.x / uRes.y, 1.);
	vec2 p = (vUv - .5) * asp;
	// pointer dent
	vec2 d = p - (uM - .5) * asp;
	p += d * exp(-dot(d, d) * 6.) * .35 * uMs;
	// long, diagonal folds
	vec2 q = mat2(.86, -.5, .5, .86) * p * vec2(.75, 1.6);
	q.y += uS * .00022;
	float t = uT * .035;
	vec2 w = vec2(fbm(q * 1.1 + vec2(t, -t)), fbm(q * 1.1 + vec2(5.2 - t, 1.3 + t)));
	float f = fbm(q * 1.3 + w * 1.6 + vec2(0., t * 1.5));
	float ridge = 1. - abs(f * 2. - 1.);
	vec3 col = mix(uA, uB, smoothstep(.25, .85, f));
	col = mix(col, uC, pow(ridge, 6.) * .85);
	col += (hash(vUv * uRes + fract(uT)) - .5) * .012;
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
		[ 'uRes', 'uT', 'uS', 'uM', 'uMs', 'uA', 'uB', 'uC' ].forEach( ( n ) => ( u[ n ] = gl.getUniformLocation( prog, n ) ) );

		const scale = Ferro.touch ? 0.35 : 0.5;
		const resize = () => {
			canvas.width = Math.max( 2, Math.round( innerWidth * scale ) );
			canvas.height = Math.max( 2, Math.round( innerHeight * scale ) );
			gl.viewport( 0, 0, canvas.width, canvas.height );
			gl.uniform2f( u.uRes, canvas.width, canvas.height );
		};
		resize();
		addEventListener( 'resize', resize );

		// Colours: current (cur) glide towards the world's target (tgt).
		const read = () => [ '--silk-a', '--silk-b', '--silk-c' ].map( ( n ) => Ferro.cssColor( n ) );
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
		let frame = 0;
		window.gsap.ticker.add( () => {
			if ( ! on ) return;
			// Touch / weak GPUs: 30fps is plenty for something this slow.
			if ( Ferro.touch && frame++ % 2 ) return;
			for ( let i = 0; i < 3; i++ ) for ( let k = 0; k < 3; k++ ) cur[ i ][ k ] += ( tgt[ i ][ k ] - cur[ i ][ k ] ) * 0.045;
			m.x += ( m.tx - m.x ) * 0.05;
			m.y += ( m.ty - m.y ) * 0.05;
			m.s += ( ( Ferro.touch ? 0 : 1 ) - m.s ) * 0.02;
			gl.uniform1f( u.uT, ( performance.now() - t0 ) / 1000 );
			gl.uniform1f( u.uS, scrollY );
			gl.uniform2f( u.uM, m.x, m.y );
			gl.uniform1f( u.uMs, m.s );
			gl.uniform3fv( u.uA, cur[ 0 ] );
			gl.uniform3fv( u.uB, cur[ 1 ] );
			gl.uniform3fv( u.uC, cur[ 2 ] );
			gl.drawArrays( gl.TRIANGLE_STRIP, 0, 4 );
		} );
		canvas.classList.add( 'is-on' );
		document.body.classList.add( 'has-silk' );
	} );
} )( window.Ferro );
