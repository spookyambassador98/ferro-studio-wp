/**
 * Ambient — the page's living background.
 *
 * A fixed, low-resolution WebGL canvas behind everything: slow smoke of
 * liquid metal (domain-warped fbm) that drifts with time, parallaxes with
 * scroll, gets stirred by the cursor (the magnet) and glints in the signal
 * colour where the pull is strongest. It is rendered at ~1/3 resolution and
 * upscaled by the browser, so the cost stays tiny; it pauses in hidden tabs
 * and draws a single frame for prefers-reduced-motion.
 */
( function ( Ferro ) {
	'use strict';

	const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
	const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;   // 0..1, y up
uniform float uStir;   // cursor energy 0..1
uniform float uScroll; // px / viewport height
uniform vec3 uBg;
uniform vec3 uInk;
uniform vec3 uMagnet;
uniform float uLight;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
	vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
	return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){
	float v = 0., a = .5;
	mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
	for (int i = 0; i < 5; i++){ v += a * noise(p); p = m * p; a *= .5; }
	return v;
}

void main(){
	vec2 uv = gl_FragCoord.xy / uRes;
	float asp = uRes.x / uRes.y;
	vec2 p = vec2(uv.x * asp, uv.y) * 1.6;
	p.y -= uScroll * .35;
	float t = uTime * .045;

	// The magnet stirs the smoke: a swirl around the cursor.
	vec2 m = vec2(uMouse.x * asp, uMouse.y - uScroll * .0) * 1.6;
	vec2 d = p - m;
	float pull = exp(-dot(d, d) * 2.2) * uStir;
	p += vec2(-d.y, d.x) * pull * .55;

	vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, 1.3) - t));
	vec2 r = vec2(fbm(p + 3.5 * q + vec2(1.7, 9.2) + t * 1.4), fbm(p + 3.5 * q + vec2(8.3, 2.8) - t));
	float f = fbm(p + 3. * r);

	// Thin bright ridges = reflections on the metal smoke.
	float ridge = pow(1. - abs(f * 2. - 1.), 6.);
	float body = smoothstep(.35, .95, f);

	float k = uLight > .5 ? .55 : 1.;
	vec3 col = uBg;
	col = mix(col, uInk, body * .055 * k + ridge * .09 * k);
	col += uMagnet * ridge * (pull * .8 + smoothstep(.75, 1.1, length(r)) * .04) * (uLight > .5 ? .3 : .5);
	// Soft vignette keeps the edges calm.
	col = mix(col, uBg, smoothstep(.55, 1.25, length((uv - .5) * vec2(1.2, 1.))) * .6);
	col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .012;
	gl_FragColor = vec4(col, 1.);
}`;

	Ferro.module( 'ambient', function () {
		const canvas = document.querySelector( '.ferro-ambient' );
		if ( ! canvas ) return;
		const gl = canvas.getContext( 'webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' } );
		if ( ! gl ) return;

		const sh = ( type, src ) => {
			const s = gl.createShader( type );
			gl.shaderSource( s, src );
			gl.compileShader( s );
			return gl.getShaderParameter( s, gl.COMPILE_STATUS ) ? s : ( console.warn( '[ferro] ambient', gl.getShaderInfoLog( s ) ), null );
		};
		const vs = sh( gl.VERTEX_SHADER, VERT ), fs = sh( gl.FRAGMENT_SHADER, FRAG );
		if ( ! vs || ! fs ) return;
		const prog = gl.createProgram();
		gl.attachShader( prog, vs );
		gl.attachShader( prog, fs );
		gl.linkProgram( prog );
		gl.useProgram( prog );
		gl.bindBuffer( gl.ARRAY_BUFFER, gl.createBuffer() );
		gl.bufferData( gl.ARRAY_BUFFER, new Float32Array( [ -1, -1, 3, -1, -1, 3 ] ), gl.STATIC_DRAW );
		gl.enableVertexAttribArray( 0 );
		gl.vertexAttribPointer( 0, 2, gl.FLOAT, false, 0, 0 );

		const U = {};
		[ 'uRes', 'uTime', 'uMouse', 'uStir', 'uScroll', 'uBg', 'uInk', 'uMagnet', 'uLight' ].forEach( ( k ) => ( U[ k ] = gl.getUniformLocation( prog, k ) ) );

		let colors;
		const readColors = () => {
			colors = {
				bg: Ferro.cssColor( '--f-bg' ),
				ink: Ferro.cssColor( '--f-fg' ),
				magnet: Ferro.cssColor( '--f-magnet' ),
				light: getComputedStyle( document.documentElement ).colorScheme === 'light' ? 1 : 0,
			};
		};
		readColors();

		const scale = Ferro.mobile() ? 0.25 : 0.33;
		const resize = () => {
			canvas.width = Math.max( 1, Math.round( innerWidth * scale ) );
			canvas.height = Math.max( 1, Math.round( innerHeight * scale ) );
			gl.viewport( 0, 0, canvas.width, canvas.height );
		};
		resize();
		addEventListener( 'resize', resize );

		const s = { mx: 0.7, my: 0.6, tx: 0.7, ty: 0.6, stir: 0, stirT: 0, t0: performance.now() };
		addEventListener( 'pointermove', ( e ) => {
			const nx = e.clientX / innerWidth, ny = 1 - e.clientY / innerHeight;
			s.stirT = Math.min( 1, s.stirT + Math.hypot( nx - s.tx, ny - s.ty ) * 6 );
			s.tx = nx; s.ty = ny;
		}, { passive: true } );

		const draw = ( now ) => {
			const t = ( now - s.t0 ) / 1000;
			s.mx += ( s.tx - s.mx ) * 0.06;
			s.my += ( s.ty - s.my ) * 0.06;
			s.stirT *= 0.985;
			s.stir += ( Math.max( 0.25, s.stirT ) - s.stir ) * 0.05;
			gl.uniform2f( U.uRes, canvas.width, canvas.height );
			gl.uniform1f( U.uTime, t + Math.abs( Ferro.velocity || 0 ) * 0.02 );
			gl.uniform2f( U.uMouse, s.mx, s.my );
			gl.uniform1f( U.uStir, s.stir );
			gl.uniform1f( U.uScroll, scrollY / innerHeight );
			gl.uniform3fv( U.uBg, colors.bg );
			gl.uniform3fv( U.uInk, colors.ink );
			gl.uniform3fv( U.uMagnet, colors.magnet );
			gl.uniform1f( U.uLight, colors.light );
			gl.drawArrays( gl.TRIANGLES, 0, 3 );
		};

		document.documentElement.classList.add( 'has-ambient' );
		Ferro.on( 'theme', () => { readColors(); draw( performance.now() ); } );

		if ( Ferro.reduced ) {
			draw( s.t0 + 20000 );
			addEventListener( 'resize', () => draw( s.t0 + 20000 ) );
			return;
		}
		// ~30 fps is plenty for slow smoke and halves the GPU cost.
		let skip = false;
		window.gsap.ticker.add( () => {
			skip = ! skip;
			if ( ! skip && ! document.hidden ) draw( performance.now() );
		} );
	} );
} )( window.Ferro );
