/**
 * Ferrofluid — a raw WebGL fullscreen-quad shader (no Three.js, ~6 KB).
 *
 * A mass of black, mirror-glossy liquid (metaballs) rests on the stage.
 * The cursor is a magnet: the closer it gets, the more the surface grows
 * a hexagonal field of spikes that lean toward it, exactly like real
 * ferrofluid. Scrolling drains the mass. On touch devices the magnet
 * follows the finger and orbits on its own when idle.
 *
 * Perf: DPR capped (1.5 desktop / 1.1 mobile), paused off-screen and in
 * hidden tabs, single static frame for prefers-reduced-motion.
 */
( function ( Ferro ) {
	'use strict';

	const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

	const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;      // magnet, stage space
uniform vec2 uBlob;       // lagged follower blob
uniform float uPower;     // magnet strength 0..2
uniform float uScroll;    // 0..1 drain
uniform float uAspect;
uniform float uMobile;
uniform vec3 uBg;
uniform vec3 uMagnet;
uniform float uLight;     // 1 = light theme

float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p){
	vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
	return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
// Offset to the nearest centre of a hexagonal lattice.
vec2 hexCell(vec2 p){
	const vec2 s = vec2(1.0, 1.7320508);
	vec2 a = mod(p, s) - s*.5;
	vec2 b = mod(p - s*.5, s) - s*.5;
	return dot(a,a) < dot(b,b) ? a : b;
}

// Stage composition: where the liquid lives.
vec2 anchor(){ return uMobile > .5 ? vec2(.18, .2) : vec2(uAspect*.28, .02); }

float field(vec2 p){
	float t = uTime * .35;
	float drain = 1. - uScroll * .55;
	vec2 c = anchor() - vec2(0., uScroll * .55);
	float f = 0.;
	f += .042 * drain / dot(p - c - vec2(sin(t)*.05, cos(t*1.3)*.04), p - c - vec2(sin(t)*.05, cos(t*1.3)*.04));
	vec2 c1 = c + vec2(cos(t*.8)*.26, sin(t*.9)*.18);
	f += .016 * drain / dot(p - c1, p - c1);
	vec2 c2 = c + vec2(sin(t*.6+2.)*.32, cos(t*.7+1.)*.24);
	f += .01 * drain / dot(p - c2, p - c2);
	// The follower: liquid is pulled toward the magnet.
	vec2 cb = mix(c, uBlob, .55);
	f += .018 * uPower / (dot(p - cb, p - cb) + .002);
	return f;
}

float heightAt(vec2 p, out float mass){
	float F = field(p);
	mass = F;
	float body = smoothstep(1., 3.2, F);
	vec2 toM = uMouse - p;
	float d2 = dot(toM, toM);
	// Magnetic flux: strong near the magnet, a calm ambient field elsewhere.
	float flux = .12 + uPower * exp(-d2 * 9.);
	// Spikes lean toward the magnet.
	vec2 q = p * (uMobile > .5 ? 16. : 19.) + normalize(toM + 1e-4) * flux * .9;
	q += vec2(noise(p*3. + uTime*.2), noise(p*3. - uTime*.2)) * .6;
	float d = length(hexCell(q));
	float spike = pow(max(0., 1. - d / .5), 2.2);
	return body * .3 + spike * flux * .55 * smoothstep(1.15, 2.2, F);
}

vec3 env(vec3 r){
	// Studio softboxes reflected in black chrome.
	float top = smoothstep(.45, .95, r.y) * (.7 + .3 * sin(r.x * 6.));
	float side = smoothstep(.75, .98, -r.x) * .55;
	float strip = smoothstep(.985, 1., abs(sin(r.x * 3.1 + r.y))) * .35;
	vec3 c = vec3(top + side + strip);
	c += uMagnet * smoothstep(.2, .9, r.x * .7 - r.y * .5) * .9;   // magnet rim light
	return c;
}

void main(){
	vec2 uv = gl_FragCoord.xy / uRes;
	vec2 p = (gl_FragCoord.xy - .5 * uRes) / uRes.y;

	float F;
	float h = heightAt(p, F);
	float e = 1.5 / uRes.y;
	float Fx, Fy;
	float hx = heightAt(p + vec2(e, 0.), Fx);
	float hy = heightAt(p + vec2(0., e), Fy);
	vec3 n = normalize(vec3(-(hx - h) / e * .09, -(hy - h) / e * .09, 1.));

	vec3 v = vec3(0., 0., 1.);
	vec3 r = reflect(-v, n);
	float fres = pow(1. - max(n.z, 0.), 2.2);
	vec3 L = normalize(vec3(-.45, .7, .6));
	float spec = pow(max(dot(r, L), 0.), 80.) * 1.6;
	vec3 liquid = vec3(.006) + env(r) * (.06 + fres * 1.1) + spec;

	// Edge: antialiased surface boundary.
	float w = fwidth(F) * 1.2 + 1e-3;
	float mask = smoothstep(1. - w, 1. + w, F);

	// Stage is transparent so the page's ambient smoke shows through:
	// only the liquid, its contact shadow and the magnet glow are painted.
	float shadow = smoothstep(.35, 1., F) * (1. - mask);
	float glow = exp(-dot(p - uMouse, p - uMouse) * 9.) * uPower;
	vec3 glowCol = uMagnet * glow * (uLight > .5 ? .10 : .16);
	float a = mask + (1. - mask) * clamp(shadow * (uLight > .5 ? .22 : .45) + glow * .12, 0., 1.);
	vec3 col = liquid * mask + glowCol * (1. - mask);
	col += (hash(gl_FragCoord.xy + uTime) - .5) * .018 * mask; // dither
	gl_FragColor = vec4(col, a);
}`;

	function compile( gl, type, src ) {
		const s = gl.createShader( type );
		gl.shaderSource( s, src );
		gl.compileShader( s );
		if ( ! gl.getShaderParameter( s, gl.COMPILE_STATUS ) ) {
			console.warn( '[ferro] shader', gl.getShaderInfoLog( s ) );
			return null;
		}
		return s;
	}

	function Stage( section ) {
		const canvas = section.querySelector( '.ferro-fluid__canvas' );
		const gl = canvas.getContext( 'webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false } );
		if ( ! gl ) return;
		gl.getExtension( 'OES_standard_derivatives' );
		const frag = '#extension GL_OES_standard_derivatives : enable\n' + FRAG;
		const vs = compile( gl, gl.VERTEX_SHADER, VERT );
		const fs = compile( gl, gl.FRAGMENT_SHADER, frag );
		if ( ! vs || ! fs ) return;
		const prog = gl.createProgram();
		gl.attachShader( prog, vs );
		gl.attachShader( prog, fs );
		gl.linkProgram( prog );
		gl.useProgram( prog );

		const buf = gl.createBuffer();
		gl.bindBuffer( gl.ARRAY_BUFFER, buf );
		gl.bufferData( gl.ARRAY_BUFFER, new Float32Array( [ -1, -1, 3, -1, -1, 3 ] ), gl.STATIC_DRAW );
		const loc = gl.getAttribLocation( prog, 'p' );
		gl.enableVertexAttribArray( loc );
		gl.vertexAttribPointer( loc, 2, gl.FLOAT, false, 0, 0 );

		const U = {};
		[ 'uRes', 'uTime', 'uMouse', 'uBlob', 'uPower', 'uScroll', 'uAspect', 'uMobile', 'uBg', 'uMagnet', 'uLight' ].forEach( ( k ) => ( U[ k ] = gl.getUniformLocation( prog, k ) ) );

		const intensity = parseFloat( section.dataset.intensity || '1' );
		const state = {
			mouse: [ 0.3, 0.05 ], target: [ 0.3, 0.05 ], blob: [ 0.3, 0.05 ],
			power: 0, powerTarget: 0.55 * intensity, scroll: 0,
			lastMove: 0, visible: true, w: 0, h: 0, aspect: 1, mobile: 0, t0: performance.now(),
		};
		let colors;
		const readColors = () => {
			colors = {
				bg: Ferro.cssColor( '--f-bg' ),
				magnet: Ferro.cssColor( '--f-magnet' ),
				light: document.documentElement.dataset.theme === 'light' ? 1 : 0,
			};
		};
		readColors();
		Ferro.on( 'theme', () => { readColors(); if ( Ferro.reduced ) draw( 1 ); } );

		const resize = () => {
			const r = canvas.getBoundingClientRect();
			const dpr = Math.min( devicePixelRatio || 1, Ferro.mobile() ? 1.1 : 1.5 );
			state.w = canvas.width = Math.max( 1, Math.round( r.width * dpr ) );
			state.h = canvas.height = Math.max( 1, Math.round( r.height * dpr ) );
			state.aspect = r.width / Math.max( 1, r.height );
			state.mobile = Ferro.mobile() ? 1 : 0;
			gl.viewport( 0, 0, state.w, state.h );
		};
		resize();
		new ResizeObserver( resize ).observe( canvas );

		// Pointer → stage space (centred, y up, units of height).
		const toStage = ( x, y ) => {
			const r = canvas.getBoundingClientRect();
			return [ ( x - r.left - r.width / 2 ) / r.height, -( y - r.top - r.height / 2 ) / r.height ];
		};
		const move = ( x, y ) => {
			state.target = toStage( x, y );
			state.lastMove = performance.now();
			state.powerTarget = 1.25 * intensity;
		};
		addEventListener( 'pointermove', ( e ) => move( e.clientX, e.clientY ), { passive: true } );
		section.addEventListener( 'touchmove', ( e ) => move( e.touches[ 0 ].clientX, e.touches[ 0 ].clientY ), { passive: true } );
		section.addEventListener( 'pointerleave', () => ( state.powerTarget = 0.55 * intensity ) );
		section.addEventListener( 'pointerdown', () => ( state.powerTarget = 2 * intensity ) );
		section.addEventListener( 'pointerup', () => ( state.powerTarget = 1.25 * intensity ) );

		function draw( time ) {
			const t = ( time - state.t0 ) / 1000;
			const idle = performance.now() - state.lastMove > 2200;
			if ( idle ) {
				// Autonomous magnet: a slow figure-eight around the mass (mobile + idle desktop).
				const ax = state.mobile ? 0.18 : state.aspect * 0.28;
				const ay = state.mobile ? 0.2 : 0.02;
				state.target = [ ax + Math.sin( t * 0.7 ) * 0.38, ay + Math.sin( t * 1.4 ) * 0.2 ];
				state.powerTarget = ( state.mobile ? 1.1 : 0.8 ) * intensity;
			}
			const k = 0.09;
			state.mouse[ 0 ] += ( state.target[ 0 ] - state.mouse[ 0 ] ) * k * 1.6;
			state.mouse[ 1 ] += ( state.target[ 1 ] - state.mouse[ 1 ] ) * k * 1.6;
			state.blob[ 0 ] += ( state.mouse[ 0 ] - state.blob[ 0 ] ) * 0.04;
			state.blob[ 1 ] += ( state.mouse[ 1 ] - state.blob[ 1 ] ) * 0.04;
			state.power += ( state.powerTarget - state.power ) * 0.05;

			gl.uniform2f( U.uRes, state.w, state.h );
			gl.uniform1f( U.uTime, t );
			gl.uniform2f( U.uMouse, state.mouse[ 0 ], state.mouse[ 1 ] );
			gl.uniform2f( U.uBlob, state.blob[ 0 ], state.blob[ 1 ] );
			gl.uniform1f( U.uPower, state.power );
			gl.uniform1f( U.uScroll, state.scroll );
			gl.uniform1f( U.uAspect, state.aspect );
			gl.uniform1f( U.uMobile, state.mobile );
			gl.uniform3fv( U.uBg, colors.bg );
			gl.uniform3fv( U.uMagnet, colors.magnet );
			gl.uniform1f( U.uLight, colors.light );
			gl.drawArrays( gl.TRIANGLES, 0, 3 );
		}

		// Scroll drain (only meaningful for the tall hero).
		if ( section.classList.contains( 'is-tall' ) && window.ScrollTrigger ) {
			window.ScrollTrigger.create( {
				trigger: section, start: 'top top', end: 'bottom top',
				onUpdate: ( s ) => ( state.scroll = s.progress ),
			} );
		}

		section.classList.add( 'is-live' );

		if ( Ferro.reduced ) {
			state.power = state.powerTarget = 0.9;
			state.mouse = state.target = state.blob = [ state.aspect * 0.12, 0.12 ];
			state.lastMove = performance.now() + 1e9;
			draw( state.t0 + 4000 );
			return;
		}

		new IntersectionObserver( ( [ entry ] ) => ( state.visible = entry.isIntersecting ) ).observe( section );
		window.gsap.ticker.add( () => {
			if ( state.visible && ! document.hidden ) draw( performance.now() );
		} );
	}

	Ferro.module( 'ferrofluid', function () {
		document.querySelectorAll( '.ferro-fluid' ).forEach( ( s ) => {
			try { Stage( s ); } catch ( e ) { console.warn( '[ferro] webgl', e ); }
		} );
	} );
} )( window.Ferro );
