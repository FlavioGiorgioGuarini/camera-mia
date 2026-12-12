import{$t as e,A as t,Bt as n,C as r,Ct as i,Et as a,F as o,Ft as s,G as c,Ht as l,Lt as u,M as d,Mt as f,N as p,Nt as m,O as h,P as g,Pt as _,Qt as v,S as y,St as b,Tt as x,Ut as S,Vt as C,_ as w,a as T,an as E,at as D,b as O,bt as k,c as A,cn as j,ct as M,d as N,dn as P,en as F,f as I,gt as L,i as R,in as z,it as B,k as V,ln as H,lt as ee,m as U,n as te,nn as ne,on as re,ot as ie,p as W,pt as G,qt as ae,sn as K,st as q,t as oe,tt as se,u as ce,ut as le,v as ue,w as J,wt as de,x as fe,xt as pe,z as me,zt as he}from"./look.C1pISEiN.js";import{a as ge,c as _e,d as ve,i as ye,l as be,o as xe,r as Se}from"./_...lang_.astro_astro_type_script_index_0_lang.BmPpeCRJ.js";import{n as Ce,t as Y}from"./display-state.Cx78rjri.js";function we(e,t,n,r){let i=new he,a=t.clone(),s=new de(33,1.58,.001,1),c=t.userData.id===`ring`;a.position.set(0,0,0),a.rotation.set(0,0,0);let l=new J(0xffe6c6,2.4),u=new J(0x9abaff,3.8);l.position.set(-1,1,1.5),u.position.set(2,.5,-1),i.add(a,l,u,new o(0xfaf4f0,5463939,1.06)),i.background=new w(856087),s.position.z=c?.062:.182;let d=document.createElement(`canvas`),f=d.getContext(`2d`,{alpha:!1});d.width=790,d.height=500,d.className=`inspect3d`,d.setAttribute(`aria-label`,n),d.setAttribute(`role`,`img`);let p=.129,m=0,h=!0;a.rotation.x=p;let g,_=0,v=0;d.onpointerdown=e=>{g===void 0&&(g=e.pointerId,d.setPointerCapture(g),_=e.clientX,v=e.clientY)},d.onpointermove=e=>{e.pointerId===g&&(m+=(e.clientX-_)*.019,p=B.clamp(p+(e.clientY-v)*.016,-1.47,1.47),_=e.clientX,v=e.clientY,h=!0)},d.onlostpointercapture=d.onpointercancel=e=>{g===e.pointerId&&(g=void 0)};let y=new H;function b(t,n){if(!h&&i.environment===n)return;i.environment=n;let o=r||g!==void 0?1:1-Math.exp(-t*12);a.rotation.y+=(m-a.rotation.y)*o,a.rotation.x+=(p-a.rotation.x)*o,h=Math.abs(m-a.rotation.y)+Math.abs(p-a.rotation.x)>5e-4;let c=e.domElement,l=e.getPixelRatio(),u=Math.min(c.width,Math.floor(c.height*1.58),790),d=Math.floor(u/1.58);e.getViewport(y);try{e.setViewport(0,0,u/l,d/l),e.setScissor(0,0,u/l,d/l),e.setScissorTest(!0),e.render(i,s),f.drawImage(c,0,c.height-d,u,d,0,0,790,500)}finally{e.setScissorTest(!1),e.setViewport(y)}}return{canvas:d,draw:b,rotate:e=>{let t=e*(c?Math.PI/3:Math.PI);m=t+Math.round((m-t)/(2*Math.PI))*2*Math.PI,p=c?.18:.104,h=!0}}}var Te={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},X=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},Ee=new b(-1,1,1,-1,0,1),De=new class extends I{constructor(){super(),this.setAttribute(`position`,new t([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new t([0,2,0,0,2,0],2))}},Oe=class{constructor(e){this._mesh=new q(De,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Ee)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},ke=class extends X{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof n?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=z.clone(e.uniforms),this.material=new n({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Oe(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Ae=class extends X{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},je=class extends X{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},Me=class{constructor(t,n){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),n===void 0){let e=t.getSize(new K);this._width=e.width,this._height=e.height,n=new P(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:g}),n.texture.name=`EffectComposer.rt1`}else this._width=n.width,this._height=n.height;this.renderTarget1=n,this.renderTarget2=n.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ke(Te),this.copyPass.material.blending=0,this.timer=new e}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}Ae!==void 0&&(r instanceof Ae?n=!0:r instanceof je&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new K);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},Ne=class extends X{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new w}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},Pe={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:`x`,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new K},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new ie},cameraProjectionMatrixInverse:{value:new ie},cameraWorldMatrix:{value:new ie},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new j(-1,-1,-1)},sceneBoxMax:{value:new j(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},Fe={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},Z={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function Ie(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=Le(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new j(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new fe(i,t,t);return a.wrapS=s,a.wrapT=s,a.needsUpdate=!0,a}function Le(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var Re={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:ze(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new K},cameraProjectionMatrixInverse:{value:new ie},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function ze(e,t,n){let r=Be(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function Be(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new j(Math.cos(a),Math.sin(a),o))}return r}var Q=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,A=v-w+2*d,j=g-1+3*d,M=_-1+3*d,N=v-1+3*d,P=c&255,F=l&255,I=u&255,L=this.perm[P+this.perm[F+this.perm[I]]]%12,R=this.perm[P+y+this.perm[F+b+this.perm[I+x]]]%12,z=this.perm[P+S+this.perm[F+C+this.perm[I+w]]]%12,B=this.perm[P+1+this.perm[F+1+this.perm[I+1]]]%12,V=.6-g*g-_*_-v*v;V<0?r=0:(V*=V,r=V*V*this._dot3(this.grad3[L],g,_,v));let H=.6-T*T-E*E-D*D;H<0?i=0:(H*=H,i=H*H*this._dot3(this.grad3[R],T,E,D));let ee=.6-O*O-k*k-A*A;ee<0?a=0:(ee*=ee,a=ee*ee*this._dot3(this.grad3[z],O,k,A));let U=.6-j*j-M*M-N*N;return U<0?o=0:(U*=U,o=U*U*this._dot3(this.grad3[B],j,M,N)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,A=T>E?8:0,j=w>D?4:0,M=T>D?2:0,N=+(E>D),P=O+k+A+j+M+N,F=+(a[P][0]>=3),I=+(a[P][1]>=3),L=+(a[P][2]>=3),R=+(a[P][3]>=3),z=+(a[P][0]>=2),B=+(a[P][1]>=2),V=+(a[P][2]>=2),H=+(a[P][3]>=2),ee=+(a[P][0]>=1),U=+(a[P][1]>=1),te=+(a[P][2]>=1),ne=+(a[P][3]>=1),re=w-F+c,ie=T-I+c,W=E-L+c,G=D-R+c,ae=w-z+2*c,K=T-B+2*c,q=E-V+2*c,oe=D-H+2*c,se=w-ee+3*c,ce=T-U+3*c,le=E-te+3*c,ue=D-ne+3*c,J=w-1+4*c,de=T-1+4*c,fe=E-1+4*c,pe=D-1+4*c,me=h&255,he=g&255,ge=_&255,_e=v&255,ve=o[me+o[he+o[ge+o[_e]]]]%32,ye=o[me+F+o[he+I+o[ge+L+o[_e+R]]]]%32,be=o[me+z+o[he+B+o[ge+V+o[_e+H]]]]%32,xe=o[me+ee+o[he+U+o[ge+te+o[_e+ne]]]]%32,Se=o[me+1+o[he+1+o[ge+1+o[_e+1]]]]%32,Ce=.6-w*w-T*T-E*E-D*D;Ce<0?l=0:(Ce*=Ce,l=Ce*Ce*this._dot4(i[ve],w,T,E,D));let Y=.6-re*re-ie*ie-W*W-G*G;Y<0?u=0:(Y*=Y,u=Y*Y*this._dot4(i[ye],re,ie,W,G));let we=.6-ae*ae-K*K-q*q-oe*oe;we<0?d=0:(we*=we,d=we*we*this._dot4(i[be],ae,K,q,oe));let Te=.6-se*se-ce*ce-le*le-ue*ue;Te<0?f=0:(Te*=Te,f=Te*Te*this._dot4(i[xe],se,ce,le,ue));let X=.6-J*J-de*de-fe*fe-pe*pe;return X<0?p=0:(X*=X,p=X*X*this._dot4(i[Se],J,de,fe,pe)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},Ve=class e extends X{constructor(e,t,r=512,i=512,a,o,s){super(),this.width=r,this.height=i,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Ie(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new P(this.width,this.height,{type:g}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new n({defines:Object.assign({},Pe.defines),uniforms:z.clone(Pe.uniforms),vertexShader:Pe.vertexShader,fragmentShader:Pe.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new le,this.normalMaterial.blending=0,this.pdMaterial=new n({defines:Object.assign({},Re.defines),uniforms:z.clone(Re.uniforms),vertexShader:Re.vertexShader,fragmentShader:Re.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new n({defines:Object.assign({},Fe.defines),uniforms:z.clone(Fe.uniforms),vertexShader:Fe.vertexShader,fragmentShader:Fe.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new n({uniforms:z.clone(Te.uniforms),vertexShader:Te.vertexShader,fragmentShader:Te.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new n({uniforms:z.clone(Z.uniforms),vertexShader:Z.vertexShader,fragmentShader:Z.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new Oe(null),this._originalClearColor=new w,this.setGBuffer(a?a.depthTexture:void 0,a?a.normalTexture:void 0),o!==void 0&&this.updateGtaoMaterial(o),s!==void 0&&this.updatePdMaterial(s)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e===void 0?(this.depthTexture=new r,this.depthTexture.format=y,this.depthTexture.type=re,this.normalRenderTarget=new P(this.width,this.height,{minFilter:L,magFilter:L,type:g,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0):(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1);let n=+!!this.normalTexture,i=this.depthTexture===this.normalTexture?`w`:`x`;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.defines.DEPTH_SWIZZLING=i,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.defines.DEPTH_SWIZZLING=i,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=ze(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new Q,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new fe(r,e,e,f,E);return i.wrapS=s,i.wrapT=s,i.needsUpdate=!0,i}};Ve.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var He={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},Ue=class extends X{constructor(){super(),this.isOutputPass=!0,this.uniforms=z.clone(He.uniforms),this.material=new m({name:He.name,uniforms:this.uniforms,vertexShader:He.vertexShader,fragmentShader:He.fragmentShader}),this._fsQuad=new Oe(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ue.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},We={name:`FXAAShader`,uniforms:{tDiffuse:{value:null},resolution:{value:new K(1/1024,1/512)}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec2 resolution;
		varying vec2 vUv;

		#define EDGE_STEP_COUNT 6
		#define EDGE_GUESS 8.0
		#define EDGE_STEPS 1.0, 1.5, 2.0, 2.0, 2.0, 4.0
		const float edgeSteps[EDGE_STEP_COUNT] = float[EDGE_STEP_COUNT]( EDGE_STEPS );

		float _ContrastThreshold = 0.0312;
		float _RelativeThreshold = 0.063;
		float _SubpixelBlending = 1.0;

		vec4 Sample( sampler2D  tex2D, vec2 uv ) {

			return texture( tex2D, uv );

		}

		float SampleLuminance( sampler2D tex2D, vec2 uv ) {

			return dot( Sample( tex2D, uv ).rgb, vec3( 0.3, 0.59, 0.11 ) );

		}

		float SampleLuminance( sampler2D tex2D, vec2 texSize, vec2 uv, float uOffset, float vOffset ) {

			uv += texSize * vec2(uOffset, vOffset);
			return SampleLuminance(tex2D, uv);

		}

		struct LuminanceData {

			float m, n, e, s, w;
			float ne, nw, se, sw;
			float highest, lowest, contrast;

		};

		LuminanceData SampleLuminanceNeighborhood( sampler2D tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData l;
			l.m = SampleLuminance( tex2D, uv );
			l.n = SampleLuminance( tex2D, texSize, uv,  0.0,  1.0 );
			l.e = SampleLuminance( tex2D, texSize, uv,  1.0,  0.0 );
			l.s = SampleLuminance( tex2D, texSize, uv,  0.0, -1.0 );
			l.w = SampleLuminance( tex2D, texSize, uv, -1.0,  0.0 );

			l.ne = SampleLuminance( tex2D, texSize, uv,  1.0,  1.0 );
			l.nw = SampleLuminance( tex2D, texSize, uv, -1.0,  1.0 );
			l.se = SampleLuminance( tex2D, texSize, uv,  1.0, -1.0 );
			l.sw = SampleLuminance( tex2D, texSize, uv, -1.0, -1.0 );

			l.highest = max( max( max( max( l.n, l.e ), l.s ), l.w ), l.m );
			l.lowest = min( min( min( min( l.n, l.e ), l.s ), l.w ), l.m );
			l.contrast = l.highest - l.lowest;
			return l;

		}

		bool ShouldSkipPixel( LuminanceData l ) {

			float threshold = max( _ContrastThreshold, _RelativeThreshold * l.highest );
			return l.contrast < threshold;

		}

		float DeterminePixelBlendFactor( LuminanceData l ) {

			float f = 2.0 * ( l.n + l.e + l.s + l.w );
			f += l.ne + l.nw + l.se + l.sw;
			f *= 1.0 / 12.0;
			f = abs( f - l.m );
			f = clamp( f / l.contrast, 0.0, 1.0 );

			float blendFactor = smoothstep( 0.0, 1.0, f );
			return blendFactor * blendFactor * _SubpixelBlending;

		}

		struct EdgeData {

			bool isHorizontal;
			float pixelStep;
			float oppositeLuminance, gradient;

		};

		EdgeData DetermineEdge( vec2 texSize, LuminanceData l ) {

			EdgeData e;
			float horizontal =
				abs( l.n + l.s - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.se - 2.0 * l.e ) +
				abs( l.nw + l.sw - 2.0 * l.w );
			float vertical =
				abs( l.e + l.w - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.nw - 2.0 * l.n ) +
				abs( l.se + l.sw - 2.0 * l.s );
			e.isHorizontal = horizontal >= vertical;

			float pLuminance = e.isHorizontal ? l.n : l.e;
			float nLuminance = e.isHorizontal ? l.s : l.w;
			float pGradient = abs( pLuminance - l.m );
			float nGradient = abs( nLuminance - l.m );

			e.pixelStep = e.isHorizontal ? texSize.y : texSize.x;

			if (pGradient < nGradient) {

				e.pixelStep = -e.pixelStep;
				e.oppositeLuminance = nLuminance;
				e.gradient = nGradient;

			} else {

				e.oppositeLuminance = pLuminance;
				e.gradient = pGradient;

			}

			return e;

		}

		float DetermineEdgeBlendFactor( sampler2D  tex2D, vec2 texSize, LuminanceData l, EdgeData e, vec2 uv ) {

			vec2 uvEdge = uv;
			vec2 edgeStep;
			if (e.isHorizontal) {

				uvEdge.y += e.pixelStep * 0.5;
				edgeStep = vec2( texSize.x, 0.0 );

			} else {

				uvEdge.x += e.pixelStep * 0.5;
				edgeStep = vec2( 0.0, texSize.y );

			}

			float edgeLuminance = ( l.m + e.oppositeLuminance ) * 0.5;
			float gradientThreshold = e.gradient * 0.25;

			vec2 puv = uvEdge + edgeStep * edgeSteps[0];
			float pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
			bool pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !pAtEnd; i++ ) {

				puv += edgeStep * edgeSteps[i];
				pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
				pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			}

			if ( !pAtEnd ) {

				puv += edgeStep * EDGE_GUESS;

			}

			vec2 nuv = uvEdge - edgeStep * edgeSteps[0];
			float nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
			bool nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !nAtEnd; i++ ) {

				nuv -= edgeStep * edgeSteps[i];
				nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
				nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			}

			if ( !nAtEnd ) {

				nuv -= edgeStep * EDGE_GUESS;

			}

			float pDistance, nDistance;
			if ( e.isHorizontal ) {

				pDistance = puv.x - uv.x;
				nDistance = uv.x - nuv.x;

			} else {

				pDistance = puv.y - uv.y;
				nDistance = uv.y - nuv.y;

			}

			float shortestDistance;
			bool deltaSign;
			if ( pDistance <= nDistance ) {

				shortestDistance = pDistance;
				deltaSign = pLuminanceDelta >= 0.0;

			} else {

				shortestDistance = nDistance;
				deltaSign = nLuminanceDelta >= 0.0;

			}

			if ( deltaSign == ( l.m - edgeLuminance >= 0.0 ) ) {

				return 0.0;

			}

			return 0.5 - shortestDistance / ( pDistance + nDistance );

		}

		vec4 ApplyFXAA( sampler2D  tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData luminance = SampleLuminanceNeighborhood( tex2D, texSize, uv );
			if ( ShouldSkipPixel( luminance ) ) {

				return Sample( tex2D, uv );

			}

			float pixelBlend = DeterminePixelBlendFactor( luminance );
			EdgeData edge = DetermineEdge( texSize, luminance );
			float edgeBlend = DetermineEdgeBlendFactor( tex2D, texSize, luminance, edge, uv );
			float finalBlend = max( pixelBlend, edgeBlend );

			if (edge.isHorizontal) {

				uv.y += edge.pixelStep * finalBlend;

			} else {

				uv.x += edge.pixelStep * finalBlend;

			}

			return Sample( tex2D, uv );

		}

		void main() {

			gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );

		}`};function Ge(e,t,n){let r=new Me(e);r.addPass(new Ne(t,n));let i=n.clone(),a=new Ve(t,i,innerWidth,innerHeight);a.updateGtaoMaterial({radius:.23,thickness:.42,distanceExponent:1.75,scale:1.6,samples:14,screenSpaceRadius:!1}),a.updatePdMaterial({radius:5,rings:2,samples:12}),a.blendIntensity=.96,r.addPass(a);let o=new ke({uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
  uniform sampler2D tDiffuse;
  varying vec2 v;
  void main(){
   vec3 c=texture2D(tDiffuse,v).rgb;
   vec2 d=v-.5;
   c*=1.-.62*dot(d,d);
   c=mix(c,c*vec3(.92,.98,1.06),1.-smoothstep(.0,.42,dot(c,vec3(.21,.72,.07))));
   gl_FragColor=vec4(c,1.);
  }`});r.addPass(o),r.addPass(new Ue);let s=new ke(We);return r.addPass(s),{resize:e=>{r.setPixelRatio(e),r.setSize(innerWidth,innerHeight),s.uniforms.resolution.value.set(1/(innerWidth*e),1/(innerHeight*e))},render:()=>{i.copy(n,!1),i.layers.set(0),r.render()}}}var Ke=class extends he{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new ce;e.deleteAttribute(`uv`);let t=new G({side:1}),n=new G,r=new a(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new q(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let o=new me(e,n,6),s=new k;s.position.set(-10.906,2.009,1.846),s.rotation.set(0,-.195,0),s.scale.set(2.328,7.905,4.651),s.updateMatrix(),o.setMatrixAt(0,s.matrix),s.position.set(-5.607,-.754,-.758),s.rotation.set(0,.994,0),s.scale.set(1.97,1.534,3.955),s.updateMatrix(),o.setMatrixAt(1,s.matrix),s.position.set(6.167,.857,7.803),s.rotation.set(0,.561,0),s.scale.set(3.927,6.285,3.687),s.updateMatrix(),o.setMatrixAt(2,s.matrix),s.position.set(-2.017,.018,6.124),s.rotation.set(0,.333,0),s.scale.set(2.002,4.566,2.064),s.updateMatrix(),o.setMatrixAt(3,s.matrix),s.position.set(2.291,-.756,-2.621),s.rotation.set(0,-.286,0),s.scale.set(1.546,1.552,1.496),s.updateMatrix(),o.setMatrixAt(4,s.matrix),s.position.set(-2.193,-.369,-5.547),s.rotation.set(0,.516,0),s.scale.set(3.875,3.487,2.986),s.updateMatrix(),o.setMatrixAt(5,s.matrix),this.add(o);let c=new q(e,qe(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let l=new q(e,qe(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let u=new q(e,qe(17));u.position.set(14.904,12.198,-1.832),u.scale.set(.15,4.265,6.331),this.add(u);let d=new q(e,qe(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let f=new q(e,qe(20));f.position.set(3.235,11.486,-12.541),f.scale.set(2.5,2,.1),this.add(f);let p=new q(e,qe(100));p.position.set(0,20,0),p.scale.set(1,.1,1),this.add(p)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function qe(e){return new ee({color:0,emissive:0xffffff,emissiveIntensity:e})}var Je=new j;function Ye(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;Je.copy(t),Je[r]=0,Je.normalize();let l=.5*o/(o+s),u=1-Je.angleTo(e)/c;return Math.sign(Je[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Xe=class e extends ce{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new j,c=new j,l=new j(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new j,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=Ye(m,c,`z`,`y`,i,n),f[a+1]=1-Ye(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-Ye(m,c,`z`,`y`,i,n),f[a+1]=1-Ye(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-Ye(m,c,`x`,`z`,i,e),f[a+1]=Ye(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-Ye(m,c,`x`,`z`,i,e),f[a+1]=1-Ye(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-Ye(m,c,`x`,`y`,i,e),f[a+1]=1-Ye(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=Ye(m,c,`x`,`y`,i,e),f[a+1]=1-Ye(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};function Ze(e,t){let n=new p;n.scale.setScalar(.001),n.position.y=-.025,e.add(n);let r=new G({color:2368810,roughness:.5}),i=new G({color:1513500,roughness:.84}),a=new G({color:460811,roughness:.62}),o=new G({color:8882058,metalness:.65,roughness:.29}),s=(e,t,r=0,i=0,a=0)=>{let o=new q(e,t);return o.position.set(r,i,a),n.add(o),o},c=[[-60,1,3,5,0],[-58,1,18,16,0],[-53,1,27,19,0],[-37,0,30,26,2],[-16,0,30,35,7],[9,-1,31,45,13],[26,-1,31,44,12],[43,-2,28,34,8],[55,-4,20,19,3],[60,-5,2,7,0]],l=new U(c.map(([e,t,n])=>new j(t,n,e)),!1,`catmullrom`),u=new U(c.map(([e,,,t,n])=>new j(t,n,e)),!1,`catmullrom`);function d(e,t){let n=l.getPoint(e),r=u.getPoint(e),i=n.x+t*n.y,a=5+(r.x-5)*(1-.32*t**4-.156*t-.088*t*t);return new j(i,a,n.z)}function f(e,n){let r=t?12:26,i=t?28:52,a=[],o=[];for(let e=0;e<=i;e++)for(let t=0;t<=r;t++){let s=e*(r+1)+t;a.push(n(e/i,t/r)),e<i&&t<r&&o.push(s,s+r+1,s+1,s+1,s+r+1,s+r+2)}let c=new I().setFromPoints(a);return c.setIndex(o),c.setAttribute(`uv`,new N(new Float32Array(a.length*2),2)),c.computeVertexNormals(),s(c,e)}f(a,(e,t)=>d(e,t*2-1).add(new j(0,-1.7,0))),f(r,(e,t)=>d(.445+.555*e,t*2-1));for(let e of[-1,1])f(r,(t,n)=>d(.436*t,e<0?n*.977-1:.023+n*.977)),f(i,(t,n)=>{let r=d(t,e),i=e<0?1-n:n,a=e<0?u.getPoint(t).y:0;return r.x+=e*(a*i**5+1.6*Math.sin(i*Math.PI*2)),r.y=r.y*(1-i)+2*i,r});f(a,(e,t)=>{let n=d(e,1-t*2);return n.y=1.98,n.x-=t*u.getPoint(e).y,n});for(let e of[0,1])f(i,(t,n)=>{let r=d(e,e?1-2*n:2*n-1);return r.y=2+t*(r.y-2),r});function m(e,t,r,a,s,c=!1){let l=new p;n.add(l),l.position.set(e,t,r),c&&(l.rotation.y=Math.PI/2);let u=new q(new O(a,a,s,32),o);u.rotation.z=Math.PI/2,l.add(u);for(let e=0;e<28;e++){let t=e*Math.PI/14,n=new q(new ce(s-.5,.48,.68),i);n.position.set(0,Math.sin(t)*a,Math.cos(t)*a),n.rotation.x=-t,l.add(n)}}s(new Xe(11,7,23,2,3),a,0,24,-33).rotation.x=-.37,m(0,26,-32,7.3,8),m(-31,20,-17,5.3,19,!0),s(new Xe(8,3,7,2,1.4),a,0,36,-13).rotation.x=-.35;for(let e of[-19,-5])s(new Xe(4,4,12,2,1.5),a,-30,12,e);s(new Xe(12,2,11,2,1),r,-36,3,9);for(let e=0;e<8;e++){let t=[];for(let n=0;n<=12;n++){let r=d(.45+n*.019+e*.012,-1),i=.15+e*.075,a=u.getPoint(.45+n*.019+e*.012).y;r.x-=a*i**5+1.6*Math.sin(i*Math.PI*2)+.08,r.y=r.y*(1-i)+2*i,t.push(r)}s(new ne(new U(t),14,.38,4,!1),r)}}var Qe=[`esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◇ ▣`,`± 1 2 3 4 5 6 7 8 9 0 - = ⌫:2`,`tab:1.5 Q W E R T Y U I O P [ ] ↵:1.5`,`caps:1.8 A S D F G H J K L : ; enter:2.2`,`shift:2.3 Z X C V B N M , . / shift:2.7`,`fn ctrl alt ⌘:1.3 _:5.4 ⌘:1.3 alt ← ↑ ↓ →`],$e=[`del end pg↑ pg↓`,`num / × −`,`7 8 9 +`,`4 5 6 =`,`1 2 3 ↵`,`0:2 . ↲`];function et(e,t,n){let r=[],i=t?.28:.424,a=t?.103:.129,o=i/(t?15:19.25),s=a/6,c=t?.0034:.009,l=t?.008:.013,d=document.createElement(`canvas`);d.width=n?1024:2048,d.height=Math.round(d.width*a/i);let f=d.width/i,m=d.getContext(`2d`);m.textBaseline=`middle`,m.textAlign=`center`;let h=new W(d);h.colorSpace=u,h.anisotropy=n?2:6;let g=new G({map:h,roughness:.48,metalness:.07,emissiveMap:h,emissive:0xffffff,emissiveIntensity:t?.19:.45}),_=[],v=new p;e.add(v);let y=(e,n,u,d,p,h)=>{let y=d*o,b=s,x=t?.0016:.0012,S=e===`_`,C=(n+i/2)*f,w=(u+a/2)*f,T=12+208*(.5+.5*Math.sin(13*n+.2*p));m.fillStyle=t?`#17161b`:`hsl(`+T+` 83% 56%)`,m.fillRect(C-y*f/2-1,w-b*f/2-1,y*f+2,b*f+2),m.fillStyle=S&&!t?`#bc1e15`:!t&&h===0&&p===0?`#ab1c1a`:t?`#131317`:`#17171b`;let E=(t?5e-4:.00135)*f;m.beginPath(),m.roundRect(C-y*f/2+E,w-b*f/2+E,y*f-2*E,b*f-2*E,f*.0018),m.fill(),m.fillStyle=t?`#d7d4ce`:`#f6efe5`,m.font=`600 `+Math.round(f*(e.length===1?.0053:.0037))+`px sans-serif`,S||m.fillText(e,C,w,y*f*.72);let D=new Xe(y-x,c,b-x,1,t?.0013:.0023),O=D.getAttribute(`position`),k=D.getAttribute(`uv`);for(let e=0;e<O.count;e++){let r=t?1:1-.09*(O.getY(e)/c+.5),o=O.getX(e),s=O.getZ(e);k.setXY(e,.5+(n+o*r)/i,.5-(u+s*r)/a);let l=Math.max(0,1-(o*o+s*s)*12e3);O.getY(e)>0&&O.setY(e,O.getY(e)-l*38e-5)}if(D.computeVertexNormals(),D.translate(n,l+c*.5,u),!t&&n<o*5.45&&p===3&&h>=1&&h<=8){let e=new q(D,g);e.userData.note=r.length,v.add(e),r.push(e)}else _.push(D)};return Qe.forEach((e,n)=>{let r=-i*.5,a=e=>e.split(` `).forEach((e,t)=>{let[i,a]=e===`:`?[`:`,`1`]:e.split(`:`),c=Number(a||1);y(i,r+o*c*.5,(n-2.5)*s,c,n,t),r+=o*c});a(e),t||(r=-i*.5+15.25*o,a($e[n]))}),v.add(new q(te(_),g)),_.forEach(e=>e.dispose()),r}function tt(){let e={value:1},t=new G({color:723727,roughness:.43,metalness:.1,envMapIntensity:.22});return t.onBeforeCompile=t=>{t.uniforms.benchLight=e,t.vertexShader=`varying vec3 bench;
`+t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
bench=position;`),t.fragmentShader=`
   varying vec3 bench;
   uniform float benchLight;
   float fleck(vec2 coord) {
    vec3 n=fract(coord.xyx*vec3(.1031,.11369,.13787));
    n+=dot(n,n.yzx+19.19);
    return fract((n.x+n.y)*n.z);
   }
   float grain(vec2 coord) {
    vec2 k=floor(coord),f=fract(coord);
    f=f*f*(3.-2.*f);
    return mix(mix(fleck(k),fleck(k+vec2(1.,0.)),f.x),
               mix(fleck(k+vec2(0.,1.)),fleck(k+1.),f.x),f.y);
   }
  `+t.fragmentShader.replace(`#include <roughnessmap_fragment>`,`
    #include <roughnessmap_fragment>
    float grooves=grain(bench.xz*vec2(71.,1300.))-.5;
    float fibre=grain(bench.xz*vec2(280.,46.))-.5;
    float dust=grain(bench.xz*1100.)-.5;
    float fine=1.-smoothstep(.00035,.0028,length(fwidth(bench.xz)));
    float finish=fibre*.045+fine*(grooves*.08+dust*.10);
    roughnessFactor+=finish;
   `).replace(`#include <opaque_fragment>`,`
    if (bench.y>.014) {
     vec3 V=normalize(vViewPosition);
     float rake=1.-max(0.,dot(normal,V));
     float depth=smoothstep(-.17,.54,bench.z);
     float offset=(bench.x-.269-.024*depth)/(.054+.058*depth);
     float blue=(bench.x+.226)/(.076+.039*depth);
     float warm=exp(-offset*offset)*(1.-depth*.74);
     float cool=exp(-blue*blue)*(1.-depth*.38);
     vec3 bounce=vec3(.47,.062,.003)*warm+vec3(.001,.019,.15)*cool;
     outgoingLight*=.63+finish;
     outgoingLight+=bounce*(.41+.84*rake+finish*2.)*benchLight;
    }
    #include <opaque_fragment>
   `)},{material:t,light:e}}var nt=[`▤`,`›_`,`◎`,`♫`,`▧`,`☼`],rt=[`#ff926b`,`#6ed5ed`,`#92eba2`],it=2*Math.PI;function $(e,t,n,r,i,a,o){e.fillStyle=o,e.beginPath(),e.roundRect(t,n,r,i,a),e.fill()}function at(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n.getContext(`2d`)}function ot(e,t){let n=t?496:816,r=n*9/16,i=at(n,r),a=i.createImageData(n,r),o=a.data;for(let t=0,i=0;t<r;t++)for(let a=0;a<n;a++,i+=4){let s=a/n,c=t/r,l=c+(Math.sin(6*s-2.8*c+e)*.13+.28*s)+.07*Math.sin(c*4+s*5),u=l*4.3-Math.floor(l*4.3),d=Math.sin(a*77+t*17)*3,f=(.3+.7*s)*(.58*(1-u)**3+.36*(1-c)+.23*Math.cos(l*8.6)),p=Math.exp(-u*137)*(.4+.6*c);o[i]=d+18+(e?51:137)*f+69*p,o[i+1]=d+18+(e?72:62)*f+56*p,o[i+2]=d+30+(e?122:102)*f+48*p,o[i+3]=255}return i.putImageData(a,0,0),i.canvas}var st=new Map;function ct(e,t,n,r,i){let a=r+`-`+i,o=st.get(a);if(!o){let e=Math.ceil(r*1.35),t=at(2*e,2*e);lt(t,e,e,r,i),o=t.canvas,st.set(a,o)}e.drawImage(o,t-o.width/2,n-o.height/2)}function lt(e,t,n,r,i){e.save(),e.translate(t,n),e.strokeStyle=i;for(let t=0;t<52;t++){let n=r*(.29+.0123*t);e.beginPath(),e.globalAlpha=.44+.44*Math.cos(t*.17);for(let r=0;r<=180;r++){let i=r*it/180,a=n*(1+.085*Math.cos(i*4+.032*t)+.14*Math.sin(i*2-.019*t));e.lineTo(a*Math.cos(i+.2),a*Math.sin(i+.2))}e.stroke()}e.restore()}var ut=[`27.seq`,`A-Z.txt`,`80.mid`,`León.webp`];function dt(e,t,n,r,i){let a=1120,o=rt[n?.theme??0],s=`#f3eee6`,c=`#92c6ff`,l=`#a3afbf`,u=(t,n,r,i=18,a=s,o=!1,c=1100)=>{e.fillStyle=a,e.font=(o?`650 `:``)+i+`px `+(o?`sans-serif`:`monospace`),e.fillText(t,n,r,c)};e.save(),e.scale(e.canvas.width/a,e.canvas.height/630),e.drawImage(r,0,0,a,630),e.fillStyle=`#11151cde`,e.fillRect(0,0,a,39),u(`S / 27`,19,26,21,o,!0),u(t?`B    GAWFOLK`:`A    MACBOOK`,128,26,16),u(`●    80 BPM     ◖◗    48 kHz`,802,26,16,s,!1,297);let d=n?n.windows.filter(e=>e.side===t):[{side:t,id:t?`player`:`files`,x:t?.58:.24,y:.41,title:t?`FILO DI RITORNO`:`CAMERA MIA`}];d.length||ct(e,540,308,216,t?c:o);let f=xe();for(let{id:t,title:r,x:a,y:p}of d){e.save();let d=26+Math.round(a*198),m=53+Math.round(p*79);if(e.translate(d,m),e.shadowBlur=24,e.shadowOffsetY=9,e.shadowColor=`#08051499`,$(e,0,0,868,428,15,`#505363`),e.shadowBlur=e.shadowOffsetY=0,e.shadowColor=`transparent`,$(e,1,1,866,426,14,n?.contrast?`#020305`:`#151820`),$(e,2,2,864,44,13,`#30323b`),u(nt[Y.indexOf(t)]+`   `+r,24,31,20,s,!0,620),u(`⇄    −    ×`,702,31,20,l),t===`files`){u(`04  /  04`,26,91,16,c),ut.forEach((t,r)=>{let i=114+63*r;(n?.file===t||!n&&!r)&&$(e,17,i,249,51,9,`#354459`),$(e,33,i+15,21,21,4,[o,c,`#a8cd85`,`#cf9cff`][r]),u(t,73,i+34,22)});for(let[t,n,r,i]of[[535,243,92,c],[684,151,46,`#83cf98`],[711,295,58,o],[410,133,52,`#d292e8`],[408,324,20,`#9cc0fc`]]){e.strokeStyle=i+`88`,e.beginPath(),e.moveTo(536,243),e.lineTo(t,n),e.stroke();for(let a=0;a<82;a++){let o=a*2.39996,s=r*Math.sqrt(a/81),c=t+Math.sin(o)*s,l=n+Math.cos(o)*s*.91;e.strokeStyle=i+`71`,e.beginPath(),e.moveTo(t,n),e.lineTo(c,l),e.stroke(),$(e,c,l,a%9?3:7,a%9?3:7,2,i)}}u(n?.file||`S / 27`,25,398,19,o)}else if(t===`player`){$(e,24,70,249,250,6,`#213044`),ct(e,149,193,113,o),u(`FGG   /   01`,306,107,17,c),u(`Filo di ritorno`,305,166,48,s,!0),u(`80 BPM    ·    00:48`,306,205,20,l);let t=f?.buffer.getChannelData(0),n=f?f.time/f.duration:0;for(let r=0;r<174;r++){let i=0;if(t){let e=Math.floor(t.length*r/174);for(let n=0;n<90;n++)i=Math.max(i,Math.abs(t[e+n*29]||0))}else i=.26*Math.abs(Math.sin(r*.154)*Math.cos(r*.088))+.045*Math.cos(r*r);let a=3+Math.min(.5,Math.abs(i))*100;e.fillStyle=r/174<n?s:o,e.fillRect(305+r*3.06,273-a,2,a*2)}$(e,29,359,806,4,2,`#3b4454`),$(e,29,359,806*n,4,2,o),$(e,26+806*n,355,12,12,6,s),u((f?`Ⅱ`:`▷`)+`   00:`+String(Math.floor(n*48)).padStart(2,`0`),29,402,18),u(`D3     A3     E4     F4`,569,402,17,l)}else if(t===`gate`){let t=n?.stage||0;u(`S / 27     ›_`,37,115,31,o);for(let n=0;n<4;n++){let r=38+n*204;$(e,r,158,180,123,8,n<t?`#315346`:`#222a35`),u(String(n+1).padStart(2,`0`),r+23,236,48,n<=t?o:l),$(e,r,297,180,5,2,n<t?`#87e2bc`:`#39475b`)}u(`›   `+String(t)+` / 4    _`,38,385,25,c)}else if(t===`photos`){let t=i[n?.slide??0];if(t?.naturalWidth){let n=Math.min(804/t.naturalWidth,352/t.naturalHeight);e.drawImage(t,434-t.naturalWidth*n*.5,235-t.naturalHeight*n*.5,t.naturalWidth*n,t.naturalHeight*n)}u(n?.slide?`02  /  02`:`01  /  02`,29,399,16,s)}else if(t===`web`){u(`←    →    +`,36,94,23,c),u(n?.page||`Flavio Giorgio Guarini`,40,203,44,s,!0,785),u(`CAMERA MIA     /     VISIONOIR     /     NOCTURNE`,43,265,19,o);for(let t=0;t<4;t++)$(e,41,306+18*t,670-t*t*48,6,3,`#454e5b`)}else u(`S / 27`,36,132,34,s,!0),rt.forEach((t,n)=>{$(e,42+204*n,190,170,86,8,t),u(`0`+(n+1),42+204*n,320,25)}),u(`◐   `+(n?.contrast?`1`:`0`),42,382,24,o);e.restore()}$(e,340,553,440,64,18,`#181c24e0`),Y.forEach((t,n)=>{let r=358+n*69;$(e,r,559,52,48,12,[o,c,`#83c3b0`,`#fa956d`,`#b492eb`,`#ced0d5`][n]),u(nt[n],r+13,592,24,`#1c2431`,!0,34),d.some(e=>e.id===t)&&$(e,r+20,610,12,3,2,s)}),e.restore()}function ft(e,t){let n,r=!1,i=-1,a=!0,o=[],s=[0,1].map(t=>{let n=t===0?e?672:1008:e?896:1456,r=at(n,Math.round(n*(t?.554:.606))),i=new W(r.canvas);return i.colorSpace=u,i.anisotropy=e?2:6,{material:new G({color:329224,metalness:.18,roughness:.22,emissive:0xffffff,emissiveMap:i,emissiveIntensity:1.04}),index:t,ctx:r,map:i,background:ot(t,e)}});function c(){let c=!!xe(),l=performance.now();if((Ce!==n||r!==c)&&(a=!0),!a&&(!c||t||l-i<(e?500:250)))return;let u=Ce;if(u?.windows.some(e=>e.id===`photos`)&&!o[u.slide]){let e=new Image;e.onload=()=>{a=!0},e.src=_e+`art/`+(u.slide?`leon`:`studio`)+`.webp`,o[u.slide]=e}for(let e of s){let{ctx:t,map:n,index:r,background:i}=e,s=u?u.windows.some(e=>e.side===r&&e.id===`player`):r===1;(a||s)&&(dt(t,r,u,i,o),n.needsUpdate=!0)}i=l,n=u,r=c,a=!1}return c(),{left:s[0].material,right:s[1].material,update:c}}async function pt(e,t,n,r){let i=new p;e.add(i);let o=new v;async function l(e,t,r){let i=await o.loadAsync(_e+`materials/`+e+`.webp`);return i.wrapS=i.wrapT=s,i.repeat.set(t,r),i.anisotropy=n?2:8,e.endsWith(`albedo`)&&(i.colorSpace=u),i}let[d,f,m,h,g,_,y,b]=await Promise.all([l(`oak-albedo`,1.96,2.1),l(`oak-normal`,1.96,2.1),l(`oak-roughness`,1.96,2.1),l(`lime-albedo`,2,1.3),l(`lime-normal`,2,1.3),l(`lime-roughness`,2,1.3),l(`weave-normal`,5,5),l(`weave-roughness`,5,5)]),S=(e,t={})=>new G({color:e,...t}),C=S(0xe4b098,{map:d,normalMap:f,normalScale:new K(.58,.58),roughness:.72,roughnessMap:m}),w=S(0xfffaf0,{map:h,normalMap:g,normalScale:new K(.12,.12),roughness:.95,roughnessMap:_}),T=e=>S(e,{normalMap:y,normalScale:new K(.44,.44),roughnessMap:b,roughness:.97}),E=T(0xe2d6c2),D=T(0xffeed9),k=T(2631992),A=T(9731436),N=T(7575967),P=S(0xb9c2c2,{metalness:.78,roughness:.25}),I=S(0xf6ede5,{roughness:.3}),L=0xf2e5d1,R=1316121,z=0xe6e1d8,V=new Map,H=1057,ee=()=>(H=Math.imul(H,1664525)+0x3c6ef35f>>>0)/4294967296;function re(e){return typeof e==`number`?(V.has(e)||V.set(e,S(e,{roughness:.66})),V.get(e)):e}function ie(e,t,n,r,i,a){let o=new q(t,re(n));return o.position.set(r,i,a),e.add(o),o.castShadow=o.receiveShadow=!0,o}let W=(e,t,r,i,a,o,s,c,l=0)=>ie(e,l?new Xe(o,s,c,n?1:2,l):new ce(o,s,c),t,r,i,a),oe=(e,t,r,...i)=>ie(e,new ne(new U(i.map(e=>new j(...e))),n?13:24,r,8),t,0,0,0),se=(e,t,n,r,i,a,o,s=a)=>ie(e,new O(a,s,o,24),t,n,r,i),le=(e,t,n,r=0)=>{let a=new p;return i.add(a),a.position.set(e,t,n),a.rotation.y=r,a},ue=e=>new M({color:e}),J=-.745,de=2.86,fe=.6849999999999999,pe=ie(i,new x(4.23,4.14),C,-.05,J,0);pe.rotation.x=-Math.PI*.5,pe.castShadow=!1,W(i,w,-.05,2.1149999999999998,0,4.2,.08,4.18);for(let e of[-2.129,1.989])W(i,w,e,fe,0,.08,de,4.03),W(i,z,e+(e>0?-.048:.048),-.699,0,.03,.095,4.02,.005);W(i,w,-.07,fe,2.01,4.1,de,.088),W(i,z,-.07,-.699,1.954,4.1,.095,.028,.006);let me=(e,t,n,r)=>W(i,w,(e+t)/2,(n+r)/2,-2.015,t-e,r-n,.115);me(-2.11,-.115,J,2.11),me(1.184,1.965,J,2.11),me(-.115,1.184,J,.115),me(-.115,1.184,1.584,2.11),W(i,z,-.07,-.699,-1.944,4.05,.095,.027,.005);let he=le(.535,.86,-1.997);W(he,ue(0xe0f3ff),0,0,-.061,1.305,1.47,.012).castShadow=!1;for(let e of[-.61,0,.61])W(he,z,e,0,.018,.072,1.47,.085,.006),W(he,I,e,0,.072,.036,1.46,.036,.005);for(let e of[-.699,.68])W(he,z,0,e,.031,1.31,.102,.107,.009);W(he,I,0,-.754,.08,1.39,.047,.259,.006);for(let e=0;e<8;e++)W(he,0xa99e8d,0,.636-e*.031,.03,1.29,.032,.016,.004).rotation.x=.12;for(let e of[-.056,.056])W(he,P,e,-.036,.138,.021,.132,.031,.009);let ge=new a(0xcce7ff,2.93,4.2,1.7);ge.position.set(.66,.83,-1.76),e.add(ge);let ve=le(1.337,.316,1.92,Math.PI);W(ve,z,0,0,0,.984,2.13,.066,.008);for(let e of[-.472,.472])W(ve,I,e,0,.032,.079,2.18,.076,.008);W(ve,I,0,1.078,.032,1.018,.086,.076,.007);for(let e of[-.56,.401])W(ve,I,0,e,.033,.69,e<0?.65:1.04,.02,.01),W(ve,z,0,e,.045,.643,e<0?.606:.992,.014,.006);W(ve,P,.34,-.108,.05,.058,.202,.019,.008),oe(ve,P,.014,[.347,-.06,.049],[.34,-.06,.115],[.296,-.059,.126],[.21,-.06,.126]);for(let e of[-1.94,1.93])for(let t of[-1.695,.803])W(i,z,t,.158,e,.116,.094,.035,.01),W(i,I,t,.158,e-Math.sign(e)*.021,.061,.048,.014,.006);let ye=le(-1.04,1.03,-1.91);for(let[e,t,n,r,i]of[[-.24,.095,.22,.21,2322257],[.027,-.029,.38,.54,1522540],[.321,.071,.157,.298,2975661]]){W(ye,i,e,t,0,n,r,.012);for(let i of[-1,1])se(ye,P,e+i*n*.41,t+r*.439,.012,.007,.012).rotation.x=1.57}oe(ye,0xbe874b,.006,[-.11,.12,.021],[-.059,.165,.021],[-.065,-.151,.021],[.005,-.157,.021],[.011,.133,.021],[.079,.123,.021],[.086,-.158,.021],[.154,-.146,.021],[.151,.114,.021]);for(let e=0;e<4;e++)W(ye,0xbb513b,.321,.019+e*.043,.015,.111-e*.022,.035,.016).rotation.z=e*.36;let be=le(.53,-.738,-.948);W(be,N,0,0,0,1.726,.014,.75,.007);for(let e of[-1,1])for(let t=0;t<3;t++)W(be,4745082,0,.008,(.36-t*.011)*e,1.71,.002,.003);for(let e=-3;e<=3;e++)for(let t=-1;t<2;t++)W(be,6981258,e*.213,.008,t*.205,.053,.001,.083).rotation.y=.19;let xe=t.bed;xe.position.set(-1.086,-.231,0),xe.userData.id=`bed`,W(xe,k,-.015,-.298,0,1.935,.321,1.44,.05);for(let e of[-.82,.82])for(let t of[-.59,.59])W(xe,k,e,-.484,t,.088,.06,.088,.008);W(xe,E,0,-.124,0,1.957,.238,1.475,.093);let Se=new x(1.89,1.875,n?74:184,n?68:168).rotateX(-Math.PI/2),Ce=Se.attributes.position;for(let e=0;e<Ce.count;e++){let t=Ce.getX(e),n=Ce.getZ(e),r=Math.abs(n),i=Math.sin(6*t+Math.sin(7*n)*1.2),a=.127*Math.exp(-((t+.32)**2*3.1+(n+.14)**2*6)),o=.038*i*Math.sin(10*n+t*5)+.018*Math.cos(n*20+t*12+Math.sin(t*19))+.013*Math.sin(31*n-15*t+2*i),s=Math.max(0,r-.714),c=Math.max(0,t-.802),l=.006*Math.sin(81*n+13*t+Math.sin(t*39))+.0035*Math.sin(88*t-26*n);Ce.setXYZ(e,.113+t-c*.72,.112+a+o+l-1.42*(s+c),n-Math.sign(n)*s*.84)}Se.computeVertexNormals(),D.side=2,ie(xe,Se,D,0,0,0);function Y(e,t,r,i,a,o,s,c,l){let u=new ae(1,n?26:52,n?18:32),d=u.attributes.position,f=e=>Math.sign(e)*Math.abs(e)**.52;for(let e=0;e<d.count;e++){let t=d.getX(e),n=d.getY(e),r=d.getZ(e);d.setXYZ(e,a*f(t),o*f(n)*(1-.11*Math.sin(17*t+12*r)*Math.cos(14*r)),s*f(r))}u.computeVertexNormals();let p=ie(e,u,l,t,r,i);return p.rotation.z=c,p}for(let e of[-1,1])Y(xe,-.736,.203,.342*e,.239,.094,.316,-.42,D).rotation.x=.07*e;Y(xe,-.631,.343,.066,.19,.082,.304,-.72,E);let we=le(-1.691,-.517,1.32);W(we,z,0,0,0,.69,.434,.995,.012);for(let e of[-.24,.24])W(we,I,.354,0,e,.016,.4,.466,.006),W(we,P,.371,.12,e,.035,.021,.13,.006);let Te=(e,t,n,r,i)=>{let a=ie(e,new c([[0,0],[.041,.001],[.043,.056],[.038,.106],[.044,.182],[.043,.227],[.021,.27],[.016,.299],[0,.3]].map(([e,t])=>new K(e,t)),22),i,t,n,r);return se(e,L,t,n+.147,r,.044,.065),se(e,2571085,t,n+.3,r,.018,.018),a};for(let e=0;e<7;e++)W(we,[3682090,L,4350557][e%3],.099,.226+.016*e,.134,.218,.015,.141,.003).rotation.y=e*.081;for(let e=0;e<3;e++)Te(we,-.12+e*.11,.217,-.328+e*.016,[1595481,5605267,2710073][e]);se(we,I,-.04,.272,.325,.075,.106);let X=ie(we,new F(.124,.026,16,56),I,-.044,.503,.32);X.rotation.y=1.33,X.scale.y=1.46;let Ee=le(-1.78,-.31,-.85);W(Ee,L,0,0,0,.395,.039,.249,.012);for(let e of[-1,1])W(Ee,P,e*.161,-.211,0,.021,.416,.197);Te(Ee,.065,.019,0,4093281);for(let e of[-1,1]){let t=e<0?le(-1.759,-.301,-1.467,1.45):le(.534,-.304,1.652,Math.PI);for(let e of[-.197,.197])oe(t,P,.013,[e,.326,-.19],[e,.028,-.176],[e,-.022,.19],[e,-.389,.218],[e,-.42,-.19]);if(W(t,6313550,0,0,0,.441,.049,.427,.02),W(t,z,0,.201,-.21,.43,.331,.049,.023).rotation.x=-.09,Y(t,0,.1,.049,.212,.1,.158,-.14,k),e<0)for(let e=0;e<8;e++)oe(t,A,.027,[-.161+e*.043,.051,-.098],[-.16+e*.043,.385,-.17],[-.16+e*.043,.392,-.248],[-.14+e*.043,.04,-.29])}let De=le(.51,-.607,-1.715);for(let[e,t,n,r,i,a]of[[0,0,0,1.18,.26,.409],[.071,.34,-.075,.91,.135,.264],[.56,.095,.134,.226,.459,.246]])W(De,k,e,t,n,r,i,a,.05),W(De,0xa75233,e,t+.012,n+a/2,r*.84,.014,.006),oe(De,R,.012,[e-.09,t+.09,n+.08],[e-.06,t+.161,n+.08],[e+.06,t+.161,n+.08],[e+.09,t+.09,n+.08]);let Oe=le(1.751,J,-1.346,-Math.PI/2);for(let e=0;e<4;e++)W(Oe,z,0,e*.155+.025,0,.596,.018,.283,.009);for(let e of[-1,1])for(let t of[-1,1])se(Oe,P,.281*e,.255,.123*t,.01,.51);for(let e=0;e<14;e++){let t=e>=12?.34:0,n=e>=12?.325+(e-12)*.115:(e%4-1.51)*.136,r=e>=12?.023:.05+Math.floor(e/4)*.155;W(Oe,e>=12?R:z,n,r,t,.114,.028,.24,.013),Y(Oe,n,r+.041,t,.053,.047,.117,.02,e>=12?2829116:[R,7562584,5002595][e%3])}W(Oe,0xd3cbc0,0,.565,0,.4,.139,.24,.016);let ke=t.rack;ke.position.set(1.67,-.3879,1.642);for(let e of[-1,1])W(ke,R,0,e*.34,0,.091,.032,.485,.01),W(ke,R,.022*e,0,0,.024,.72,.027).rotation.x=.17*e;se(i,8551803,1.611,-.609,.962,.109,.266,.085),se(i,2434865,1.611,-.474,.962,.098,.006);for(let e=0;e<7;e++)W(i,L,1.57+ee()*.067,-.515+ee()*.051,.936+ee()*.025,.055,.024,.038,.006).rotation.y=e*.45;let Ae=le(.542,J,.79,-1.94);se(Ae,P,0,.26,0,.033,.355);for(let e=0;e<5;e++){let t=.305*Math.cos(e*Math.PI*.4),n=.305*Math.sin(e*Math.PI*.4);oe(Ae,R,.021,[0,.15,0],[.69*t,.128,.69*n],[t,.068,n]),se(Ae,R,t,.044,n,.044,.044).rotation.z=1.57}let je=T(4802904);W(Ae,je,0,.452,0,.521,.119,.48,.059),W(Ae,je,0,.759,-.231,.538,.635,.143,.066).rotation.x=-.09;for(let e=0;e<6;e++)W(Ae,k,0,.585+e*.075,-.157-e*.006,.432,.008,.01,.004);for(let e of[-1,1])oe(Ae,R,.022,[.235*e,.441,.127],[.26*e,.654,.12],[.265*e,.665,-.11],[.228*e,.492,-.171]);let Me=[i,Ae,xe,ke];for(let e of Me){e.updateWorldMatrix(!0,!0);let t=new Map;e.traverse(n=>{!(n instanceof q)||Array.isArray(n.material)||!n.castShadow||e===i&&n.parent===Ae||(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n))});for(let[n,r]of t){if(r.length<2)continue;let t=e.matrixWorld.clone().invert(),i=r.map(e=>(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(t.clone().multiply(e.matrixWorld))),a=te(i);a&&(ie(e,a,n,0,0,0),r.forEach(e=>{e.removeFromParent(),e.geometry.dispose()})),i.forEach(e=>e.dispose())}}return(e,t,n)=>{let i=(t,n)=>r?n:B.damp(t,n,4,e);ge.intensity=i(ge.intensity,n?.25:3.88),Ae.rotation.y=i(Ae.rotation.y,t.position.x<-.33?-1.49:-1.94)}}function mt(e,t,r){let i={value:.5},o={value:0},s=new n({uniforms:{time:i,approach:o},side:2,vertexShader:`
  varying vec2 st;varying vec3 world;uniform float time;uniform float approach;
  void main(){
   st=uv*2.-1.;vec3 p=position;
   p.z+=.009*(1.+approach)*sin(st.x*8.+time)*cos(st.y*13.+time)*max(.0,(1.-st.x*st.x)*(1.-st.y*st.y));
   world=(modelMatrix*vec4(p,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,fragmentShader:`
  varying vec2 st;varying vec3 world;uniform float time;uniform float approach;
  float field(vec2 p){
   float t=time*.52;
   float a=length(p+vec2(.15*sin(t*.71),.12*cos(t)));
   float ripple=sin(23.*a-4.*t+sin(7.*p.x+t)*.66)*exp(-a*2.2);
   p.y+=.06*sin(8.*p.x-t+.6*sin(8.*p.y+t));
   p.x+=.048*sin(13.*p.y+t*.87);
   float h=.24*sin(dot(p,vec2(4.4,6.1))+t)+.096*cos(dot(p,vec2(-7.,10.))-t*1.63);
   h+=.025*sin(23.*p.y+3.*p.x+sin(25.*p.x+2.*t)+t);
   h+=.007*cos(48.*p.y+sin(18.*p.x+t)*1.6+3.*t);
   return h*.72+ripple*(.09+.057*approach);
  }
  void main(){
   vec2 p=st*vec2(.73,1.32);
   float a=length(p);
   float h=field(p);
   vec2 d=(vec2(field(p+vec2(.003,0.)),field(p+vec2(.0,.003)))-h)*117.;
   vec3 norm=normalize(vec3(-d.x,-d.y,1.));
   vec3 r=reflect(normalize(world-cameraPosition),norm);
   float horizon=r.y+.12*r.x;
   float sky=smoothstep(-.12,.7,horizon),silk=exp(-abs(horizon+.045)*19.);
   vec3 rgb=mix(vec3(.012,.036,.057),vec3(.69,.85,.96),sky);
   rgb+=vec3(.47,.67,.91)*silk;
   rgb+=vec3(.83,.63,.36)*pow(max(dot(r,normalize(vec3(-.84,.22,.52))),0.),14.);
   rgb+=vec3(.49,.74,.98)*pow(max(dot(r,normalize(vec3(.16,-.51,.7))),0.),34.);
   float voidRadius=.095+.112*approach+.024*sin(time*1.45);
   float channel=a+.084*h+.01*sin(32.*a-time);
   rgb*=smoothstep(voidRadius*.53,voidRadius*1.5,channel);
   rgb+=vec3(.14,.86,1.)*.88*exp(-abs(channel-voidRadius)*55.);
   rgb+=vec3(.29,.64,.87)*(.6+.4*sin(time+p.y*8.))*pow(max(abs(st.x),abs(st.y)),42.);
   gl_FragColor=vec4(rgb,1.);
  }`}),c=new q(new x(.611,1.12,t?25:55,t?45:92),s);c.position.z=.006,e.add(c);let l=new a(7462655,.34,1.7);return l.position.set(0,0,.19),e.add(l),(t,n)=>{let a=n.position.distanceTo(e.position);o.value=B.clamp((2.1-a)*.75,0,1),!r&&c.getWorldPosition(ht).project(n).z<1&&(i.value+=t*(1.17+.79*o.value)),l.intensity=.49+.16*Math.sin(i.value*1.53)}}var ht=new j,gt=u,_t=class e extends se{constructor(e){super(e),this.defaultDPI=90,this.defaultUnit=`px`}load(e,t,n,r){let i=this,a=new V(i.manager);a.setPath(i.path),a.setRequestHeader(i.requestHeader),a.setWithCredentials(i.withCredentials),a.load(e,function(n){try{t(i.parse(n))}catch(t){r?r(t):console.error(t),i.manager.itemError(e)}},n,r)}parse(e){let t=this;function n(e,t){if(e.nodeType!==1)return;let i=x(e),o=!1,s=null;switch(e.nodeName){case`svg`:t=h(e,t);break;case`style`:a(e);break;case`g`:t=h(e,t);break;case`path`:t=h(e,t),e.hasAttribute(`d`)&&(s=r(e));break;case`rect`:t=h(e,t),s=c(e);break;case`polygon`:t=h(e,t),s=u(e);break;case`polyline`:t=h(e,t),s=d(e);break;case`circle`:t=h(e,t),s=f(e);break;case`ellipse`:t=h(e,t),s=p(e);break;case`line`:t=h(e,t),s=m(e);break;case`defs`:o=!0;break;case`use`:t=h(e,t);let i=(e.getAttributeNS(`http://www.w3.org/1999/xlink`,`href`)||``).substring(1),l=e.viewportElement.getElementById(i);l?n(l,t):console.warn(`SVGLoader: 'use node' references non-existent node id: `+i)}s&&(t.fill!==void 0&&t.fill!==`none`&&s.color.setStyle(t.fill,gt),C(s,B),A.push(s),s.userData={node:e,style:t});let l=e.childNodes;for(let e=0;e<l.length;e++){let r=l[e];o&&r.nodeName!==`style`&&r.nodeName!==`defs`||n(r,t)}i&&(N.pop(),N.length>0?B.copy(N[N.length-1]):B.identity())}function r(e){let t=new l,n=new K,r=new K,i=new K,a=!0,s=!1,c=e.getAttribute(`d`);if(c===``||c===`none`)return null;let u=c.match(/[a-df-z][^a-df-z]*/gi);for(let e=0,c=u.length;e<c;e++){let c=u[e],l=c.charAt(0),d=c.slice(1).trim();a===!0&&(s=!0,a=!1);let f;switch(l){case`M`:f=_(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`H`:f=_(d);for(let e=0,a=f.length;e<a;e++)n.x=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`V`:f=_(d);for(let e=0,a=f.length;e<a;e++)n.y=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`L`:f=_(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`C`:f=_(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(f[e+0],f[e+1],f[e+2],f[e+3],f[e+4],f[e+5]),r.x=f[e+2],r.y=f[e+3],n.x=f[e+4],n.y=f[e+5],e===0&&s===!0&&i.copy(n);break;case`S`:f=_(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(g(n.x,r.x),g(n.y,r.y),f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`Q`:f=_(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`T`:f=_(d);for(let e=0,a=f.length;e<a;e+=2){let a=g(n.x,r.x),o=g(n.y,r.y);t.quadraticCurveTo(a,o,f[e+0],f[e+1]),r.x=a,r.y=o,n.x=f[e+0],n.y=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`A`:f=_(d,[3,4],7);for(let e=0,a=f.length;e<a;e+=7){if(f[e+5]==n.x&&f[e+6]==n.y)continue;let a=n.clone();n.x=f[e+5],n.y=f[e+6],r.x=n.x,r.y=n.y,o(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],a,n),e===0&&s===!0&&i.copy(n)}break;case`m`:f=_(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`h`:f=_(d);for(let e=0,a=f.length;e<a;e++)n.x+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`v`:f=_(d);for(let e=0,a=f.length;e<a;e++)n.y+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`l`:f=_(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`c`:f=_(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3],n.x+f[e+4],n.y+f[e+5]),r.x=n.x+f[e+2],r.y=n.y+f[e+3],n.x+=f[e+4],n.y+=f[e+5],e===0&&s===!0&&i.copy(n);break;case`s`:f=_(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(g(n.x,r.x),g(n.y,r.y),n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`q`:f=_(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`t`:f=_(d);for(let e=0,a=f.length;e<a;e+=2){let a=g(n.x,r.x),o=g(n.y,r.y);t.quadraticCurveTo(a,o,n.x+f[e+0],n.y+f[e+1]),r.x=a,r.y=o,n.x+=f[e+0],n.y+=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`a`:f=_(d,[3,4],7);for(let e=0,a=f.length;e<a;e+=7){if(f[e+5]==0&&f[e+6]==0)continue;let a=n.clone();n.x+=f[e+5],n.y+=f[e+6],r.x=n.x,r.y=n.y,o(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],a,n),e===0&&s===!0&&i.copy(n)}break;case`Z`:case`z`:t.currentPath.autoClose=!0,t.currentPath.curves.length>0&&(n.copy(i),t.currentPath.currentPoint.copy(n),a=!0);break;default:console.warn(c)}s=!1}return t}function a(e){if(e.sheet&&e.sheet.cssRules&&e.sheet.cssRules.length)for(let t=0;t<e.sheet.cssRules.length;t++){let n=e.sheet.cssRules[t];if(n.type!==1)continue;let r=n.selectorText.split(/,/gm).filter(Boolean).map(e=>e.trim());for(let e=0;e<r.length;e++){let t=Object.fromEntries(Object.entries(n.style).filter(([,e])=>e!==``));M[r[e]]=Object.assign(M[r[e]]||{},t)}}}function o(e,t,n,r,i,a,o,c){if(t==0||n==0){e.lineTo(c.x,c.y);return}r=r*Math.PI/180,t=Math.abs(t),n=Math.abs(n);let l=(o.x-c.x)/2,u=(o.y-c.y)/2,d=Math.cos(r)*l+Math.sin(r)*u,f=-Math.sin(r)*l+Math.cos(r)*u,p=t*t,m=n*n,h=d*d,g=f*f,_=h/p+g/m;if(_>1){let e=Math.sqrt(_);t=e*t,n=e*n,p=t*t,m=n*n}let v=p*g+m*h,y=(p*m-v)/v,b=Math.sqrt(Math.max(0,y));i===a&&(b=-b);let x=b*t*f/n,S=-b*n*d/t,C=Math.cos(r)*x-Math.sin(r)*S+(o.x+c.x)/2,w=Math.sin(r)*x+Math.cos(r)*S+(o.y+c.y)/2,T=s(1,0,(d-x)/t,(f-S)/n),E=s((d-x)/t,(f-S)/n,(-d-x)/t,(-f-S)/n)%(Math.PI*2);e.currentPath.absellipse(C,w,t,n,T,T+E,a===0,r)}function s(e,t,n,r){let i=e*n+t*r,a=Math.sqrt(e*e+t*t)*Math.sqrt(n*n+r*r),o=Math.acos(Math.max(-1,Math.min(1,i/a)));return e*r-t*n<0&&(o=-o),o}function c(e){let t=b(e.getAttribute(`x`)||0),n=b(e.getAttribute(`y`)||0),r=b(e.getAttribute(`rx`)||e.getAttribute(`ry`)||0),i=b(e.getAttribute(`ry`)||e.getAttribute(`rx`)||0),a=b(e.getAttribute(`width`)),o=b(e.getAttribute(`height`)),s=.448084975506,c=new l;return c.moveTo(t+r,n),c.lineTo(t+a-r,n),(r!==0||i!==0)&&c.bezierCurveTo(t+a-r*s,n,t+a,n+i*s,t+a,n+i),c.lineTo(t+a,n+o-i),(r!==0||i!==0)&&c.bezierCurveTo(t+a,n+o-i*s,t+a-r*s,n+o,t+a-r,n+o),c.lineTo(t+r,n+o),(r!==0||i!==0)&&c.bezierCurveTo(t+r*s,n+o,t,n+o-i*s,t,n+o-i),c.lineTo(t,n+i),(r!==0||i!==0)&&c.bezierCurveTo(t,n+i*s,t+r*s,n,t+r,n),c}function u(e){function t(e,t,n){let a=b(t),o=b(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new l,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!0,r}function d(e){function t(e,t,n){let a=b(t),o=b(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new l,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!1,r}function f(e){let t=b(e.getAttribute(`cx`)||0),n=b(e.getAttribute(`cy`)||0),r=b(e.getAttribute(`r`)||0),a=new i;a.absarc(t,n,r,0,Math.PI*2);let o=new l;return o.subPaths.push(a),o}function p(e){let t=b(e.getAttribute(`cx`)||0),n=b(e.getAttribute(`cy`)||0),r=b(e.getAttribute(`rx`)||0),a=b(e.getAttribute(`ry`)||0),o=new i;o.absellipse(t,n,r,a,0,Math.PI*2);let s=new l;return s.subPaths.push(o),s}function m(e){let t=b(e.getAttribute(`x1`)||0),n=b(e.getAttribute(`y1`)||0),r=b(e.getAttribute(`x2`)||0),i=b(e.getAttribute(`y2`)||0),a=new l;return a.moveTo(t,n),a.lineTo(r,i),a.currentPath.autoClose=!1,a}function h(e,t){t=Object.assign({},t);let n={};if(e.hasAttribute(`class`)){let t=e.getAttribute(`class`).split(/\s/).filter(Boolean).map(e=>e.trim());for(let e=0;e<t.length;e++)n=Object.assign(n,M[`.`+t[e]])}e.hasAttribute(`id`)&&(n=Object.assign(n,M[`#`+e.getAttribute(`id`)]));function r(r,i,a){a===void 0&&(a=function(e){return e.startsWith(`url`)&&console.warn(`SVGLoader: url access in attributes is not implemented.`),e}),e.hasAttribute(r)&&(t[i]=a(e.getAttribute(r))),n[i]&&(t[i]=a(n[i])),e.style&&e.style[r]!==``&&(t[i]=a(e.style[r]))}function i(e){return Math.max(0,Math.min(1,b(e)))}function a(e){return Math.max(0,b(e))}return r(`fill`,`fill`),r(`fill-opacity`,`fillOpacity`,i),r(`fill-rule`,`fillRule`),r(`opacity`,`opacity`,i),r(`stroke`,`stroke`),r(`stroke-opacity`,`strokeOpacity`,i),r(`stroke-width`,`strokeWidth`,a),r(`stroke-linejoin`,`strokeLineJoin`),r(`stroke-linecap`,`strokeLineCap`),r(`stroke-miterlimit`,`strokeMiterLimit`,a),r(`visibility`,`visibility`),t}function g(e,t){return e-(t-e)}function _(e,t,n){if(typeof e!=`string`)throw TypeError(`Invalid input: `+typeof e);let r={SEPARATOR:/[ \t\r\n\,.\-+]/,WHITESPACE:/[ \t\r\n]/,DIGIT:/[\d]/,SIGN:/[-+]/,POINT:/\./,COMMA:/,/,EXP:/e/i,FLAGS:/[01]/},i=0,a=!0,o=``,s=``,c=[];function l(e,t,n){let r=SyntaxError(`Unexpected character "`+e+`" at index `+t+`.`);throw r.partial=n,r}function u(){o!==``&&(s===``?c.push(Number(o)):c.push(Number(o)*10**Number(s))),o=``,s=``}let d,f=e.length;for(let p=0;p<f;p++)if(d=e[p],Array.isArray(t)&&t.includes(c.length%n)&&r.FLAGS.test(d))i=1,o=d,u();else{if(i===0){if(r.WHITESPACE.test(d))continue;if(r.DIGIT.test(d)||r.SIGN.test(d)){i=1,o=d;continue}if(r.POINT.test(d)){i=2,o=d;continue}r.COMMA.test(d)&&(a&&l(d,p,c),a=!0)}if(i===1){if(r.DIGIT.test(d)){o+=d;continue}if(r.POINT.test(d)){o+=d,i=2;continue}if(r.EXP.test(d)){i=3;continue}r.SIGN.test(d)&&o.length===1&&r.SIGN.test(o[0])&&l(d,p,c)}if(i===2){if(r.DIGIT.test(d)){o+=d;continue}if(r.EXP.test(d)){i=3;continue}r.POINT.test(d)&&o[o.length-1]===`.`&&l(d,p,c)}if(i===3){if(r.DIGIT.test(d)){s+=d;continue}if(r.SIGN.test(d)){if(s===``){s+=d;continue}s.length===1&&r.SIGN.test(s)&&l(d,p,c)}}r.WHITESPACE.test(d)?(u(),i=0,a=!1):r.COMMA.test(d)?(u(),i=0,a=!0):r.SIGN.test(d)?(u(),i=1,o=d):r.POINT.test(d)?(u(),i=2,o=d):l(d,p,c)}return u(),c}let v=[`mm`,`cm`,`in`,`pt`,`pc`,`px`],y={mm:{mm:1,cm:.1,in:1/25.4,pt:72/25.4,pc:6/25.4,px:-1},cm:{mm:10,cm:1,in:1/2.54,pt:72/2.54,pc:6/2.54,px:-1},in:{mm:25.4,cm:2.54,in:1,pt:72,pc:6,px:-1},pt:{mm:25.4/72,cm:2.54/72,in:1/72,pt:1,pc:6/72,px:-1},pc:{mm:25.4/6,cm:2.54/6,in:1/6,pt:12,pc:1,px:-1},px:{px:1}};function b(e){let n=`px`;if(typeof e==`string`||e instanceof String)for(let t=0,r=v.length;t<r;t++){let r=v[t];if(e.endsWith(r)){n=r,e=e.substring(0,e.length-r.length);break}}let r;return n===`px`&&t.defaultUnit!==`px`?r=y.in[t.defaultUnit]/t.defaultDPI:(r=y[n][t.defaultUnit],r<0&&(r=y[n].in*t.defaultDPI)),r*parseFloat(e)}function x(e){if(!(e.hasAttribute(`transform`)||e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))))return null;let t=S(e);return N.length>0&&t.premultiply(N[N.length-1]),B.copy(t),N.push(t),t}function S(e){let t=new D,n=P;if(e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))){let n=b(e.getAttribute(`x`)||0),r=b(e.getAttribute(`y`)||0);t.translate(n,r)}if(e.hasAttribute(`transform`)){let r=e.getAttribute(`transform`).split(`)`);for(let e=r.length-1;e>=0;e--){let i=r[e].trim();if(i===``)continue;let a=i.indexOf(`(`),o=i.length;if(a>0&&a<o){let e=i.slice(0,a),t=_(i.slice(a+1));switch(n.identity(),e){case`translate`:if(t.length>=1){let e=t[0],r=0;t.length>=2&&(r=t[1]),n.translate(e,r)}break;case`rotate`:if(t.length>=1){let e=0,r=0,i=0;e=t[0]*Math.PI/180,t.length>=3&&(r=t[1],i=t[2]),F.makeTranslation(-r,-i),I.makeRotation(e),L.multiplyMatrices(I,F),F.makeTranslation(r,i),n.multiplyMatrices(F,L)}break;case`scale`:if(t.length>=1){let e=t[0],r=e;t.length>=2&&(r=t[1]),n.scale(e,r)}break;case`skewX`:t.length===1&&n.set(1,Math.tan(t[0]*Math.PI/180),0,0,1,0,0,0,1);break;case`skewY`:t.length===1&&n.set(1,0,0,Math.tan(t[0]*Math.PI/180),1,0,0,0,1);break;case`matrix`:t.length===6&&n.set(t[0],t[2],t[4],t[1],t[3],t[5],0,0,1)}}t.premultiply(n)}}return t}function C(e,t){function n(e){z.set(e.x,e.y,1).applyMatrix3(t),e.set(z.x,z.y)}function r(e){let n=e.xRadius,r=e.yRadius,i=Math.cos(e.aRotation),a=Math.sin(e.aRotation),o=new j(n*i,n*a,0),s=new j(-r*a,r*i,0),c=o.applyMatrix3(t),l=s.applyMatrix3(t),u=P.set(c.x,l.x,0,c.y,l.y,0,0,0,1),d=F.copy(u).invert(),f=I.copy(d).transpose().multiply(d).elements,p=k(f[0],f[1],f[4]),m=Math.sqrt(p.rt1),h=Math.sqrt(p.rt2);if(e.xRadius=1/m,e.yRadius=1/h,e.aRotation=Math.atan2(p.sn,p.cs),!((e.aEndAngle-e.aStartAngle)%(2*Math.PI)<2**-52)){let n=F.set(m,0,0,0,h,0,0,0,1),r=I.set(p.cs,p.sn,0,-p.sn,p.cs,0,0,0,1),i=n.multiply(r).multiply(u),a=e=>{let{x:t,y:n}=new j(Math.cos(e),Math.sin(e),0).applyMatrix3(i);return Math.atan2(n,t)};e.aStartAngle=a(e.aStartAngle),e.aEndAngle=a(e.aEndAngle),w(t)&&(e.aClockwise=!e.aClockwise)}}function i(e){let n=E(t),r=O(t);e.xRadius*=n,e.yRadius*=r;let i=n>2**-52?Math.atan2(t.elements[1],t.elements[0]):Math.atan2(-t.elements[3],t.elements[4]);e.aRotation+=i,w(t)&&(e.aStartAngle*=-1,e.aEndAngle*=-1,e.aClockwise=!e.aClockwise)}let a=e.subPaths;for(let e=0,o=a.length;e<o;e++){let o=a[e].curves;for(let e=0;e<o.length;e++){let a=o[e];a.isLineCurve?(n(a.v1),n(a.v2)):a.isCubicBezierCurve?(n(a.v0),n(a.v1),n(a.v2),n(a.v3)):a.isQuadraticBezierCurve?(n(a.v0),n(a.v1),n(a.v2)):a.isEllipseCurve&&(R.set(a.aX,a.aY),n(R),a.aX=R.x,a.aY=R.y,T(t)?r(a):i(a))}}}function w(e){let t=e.elements;return t[0]*t[4]-t[1]*t[3]<0}function T(e){let t=e.elements,n=t[0]*t[3]+t[1]*t[4];if(n===0)return!1;let r=E(e),i=O(e);return Math.abs(n/(r*i))>2**-52}function E(e){let t=e.elements;return Math.sqrt(t[0]*t[0]+t[1]*t[1])}function O(e){let t=e.elements;return Math.sqrt(t[3]*t[3]+t[4]*t[4])}function k(e,t,n){let r,i,a,o,s,c=e+n,l=e-n,u=Math.sqrt(l*l+4*t*t);return c>0?(r=.5*(c+u),s=1/r,i=e*s*n-t*s*t):c<0?i=.5*(c-u):(r=.5*u,i=-.5*u),a=l>0?l+u:l-u,Math.abs(a)>2*Math.abs(t)?(s=-2*t/a,o=1/Math.sqrt(1+s*s),a=s*o):Math.abs(t)===0?(a=1,o=0):(s=-.5*a/t,a=1/Math.sqrt(1+s*s),o=s*a),l>0&&(s=a,a=-o,o=s),{rt1:r,rt2:i,cs:a,sn:o}}let A=[],M={},N=[],P=new D,F=new D,I=new D,L=new D,R=new K,z=new j,B=new D,V=new DOMParser().parseFromString(e,`image/svg+xml`);return n(V.documentElement,{fill:`#000`,fillOpacity:1,strokeOpacity:1,strokeWidth:1,strokeLineJoin:`miter`,strokeLineCap:`butt`,strokeMiterLimit:4}),{paths:A,xml:V.documentElement}}static createShapes(e){let t=999999999,n={ORIGIN:0,DESTINATION:1,BETWEEN:2,LEFT:3,RIGHT:4,BEHIND:5,BEYOND:6},r={loc:n.ORIGIN,t:0};function a(e,t,i,a){let s=e.x,c=t.x,l=i.x,u=a.x,d=e.y,f=t.y,p=i.y,m=a.y,h=(u-l)*(d-p)-(m-p)*(s-l),g=(c-s)*(d-p)-(f-d)*(s-l),_=(m-p)*(c-s)-(u-l)*(f-d),v=h/_,y=g/_;if(_===0&&h!==0||v<=0||v>=1||y<0||y>1)return null;if(h===0&&_===0){for(let l=0;l<2;l++){if(o(l===0?i:a,e,t),r.loc==n.ORIGIN){let e=l===0?i:a;return{x:e.x,y:e.y,t:r.t}}if(r.loc==n.BETWEEN)return{x:+(s+r.t*(c-s)).toPrecision(10),y:+(d+r.t*(f-d)).toPrecision(10),t:r.t}}return null}for(let s=0;s<2;s++)if(o(s===0?i:a,e,t),r.loc==n.ORIGIN){let e=s===0?i:a;return{x:e.x,y:e.y,t:r.t}}return{x:+(s+v*(c-s)).toPrecision(10),y:+(d+v*(f-d)).toPrecision(10),t:v}}function o(e,t,i){let a=i.x-t.x,o=i.y-t.y,s=e.x-t.x,c=e.y-t.y,l=a*c-s*o;if(e.x===t.x&&e.y===t.y){r.loc=n.ORIGIN,r.t=0;return}if(e.x===i.x&&e.y===i.y){r.loc=n.DESTINATION,r.t=1;return}if(l<-(2**-52)){r.loc=n.LEFT;return}if(l>2**-52){r.loc=n.RIGHT;return}if(a*s<0||o*c<0){r.loc=n.BEHIND;return}if(Math.sqrt(a*a+o*o)<Math.sqrt(s*s+c*c)){r.loc=n.BEYOND;return}let u;u=a===0?c/o:s/a,r.loc=n.BETWEEN,r.t=u}function s(e,t){let n=[],r=[];for(let i=1;i<e.length;i++){let o=e[i-1],s=e[i];for(let e=1;e<t.length;e++){let i=a(o,s,t[e-1],t[e]);i!==null&&n.find(e=>e.t<=i.t+2**-52&&e.t>=i.t-2**-52)===void 0&&(n.push(i),r.push(new K(i.x,i.y)))}}return r}function c(e,t,n){let r=new K;t.getCenter(r);let i=[];return n.forEach(t=>{t.boundingBox.containsPoint(r)&&s(e,t.points).forEach(e=>{i.push({identifier:t.identifier,isCW:t.isCW,point:e})})}),i.sort((e,t)=>e.point.x-t.point.x),i}function l(e,t,n,r,i){(i==null||i===``)&&(i=`nonzero`);let a=new K;e.boundingBox.getCenter(a);let o=c([new K(n,a.y),new K(r,a.y)],e.boundingBox,t);o.sort((e,t)=>e.point.x-t.point.x);let s=[],l=[];o.forEach(t=>{t.identifier===e.identifier?s.push(t):l.push(t)});let u=s[0].point.x,d=[],f=0;for(;f<l.length&&l[f].point.x<u;)d.length>0&&d[d.length-1]===l[f].identifier?d.pop():d.push(l[f].identifier),f++;if(d.push(e.identifier),i===`evenodd`){let t=d.length%2==0,n=d[d.length-2];return{identifier:e.identifier,isHole:t,for:n}}if(i===`nonzero`){let n=!0,r=null,i=null;for(let e=0;e<d.length;e++){let a=d[e];n?(i=t[a].isCW,n=!1,r=a):i!==t[a].isCW&&(i=t[a].isCW,n=!0)}return{identifier:e.identifier,isHole:n,for:r}}console.warn(`fill-rule: "`+i+`" is currently not implemented.`)}let u=t,d=-999999999,f=e.subPaths.map(e=>{let n=e.getPoints(),r=-999999999,i=t,a=-999999999,o=t;for(let e=0;e<n.length;e++){let t=n[e];t.y>r&&(r=t.y),t.y<i&&(i=t.y),t.x>a&&(a=t.x),t.x<o&&(o=t.x)}return d<=a&&(d=a+1),u>=o&&(u=o-1),{curves:e.curves,points:n,isCW:S.isClockWise(n),identifier:-1,boundingBox:new A(new K(o,i),new K(a,r))}});f=f.filter(e=>e.points.length>1);for(let e=0;e<f.length;e++)f[e].identifier=e;let p=f.map(t=>l(t,f,u,d,e.userData?e.userData.style.fillRule:void 0)),m=[];return f.forEach(e=>{if(!p[e.identifier].isHole){let t=new C;t.curves=e.curves,p.filter(t=>t.isHole&&t.for===e.identifier).forEach(e=>{let n=f[e.identifier],r=new i;r.curves=n.curves,t.holes.push(r)}),m.push(t)}}),m}static getStrokeStyle(e,t,n,r,i){return e=e===void 0?1:e,t=t===void 0?`#000`:t,n=n===void 0?`miter`:n,r=r===void 0?`butt`:r,i=i===void 0?4:i,{strokeColor:t,strokeWidth:e,strokeLineJoin:n,strokeLineCap:r,strokeMiterLimit:i}}static pointsToStroke(n,r,i,a){let o=[],s=[],c=[];if(e.pointsToStrokeWithBuffers(n,r,i,a,o,s,c)===0)return null;let l=new I;return l.setAttribute(`position`,new t(o,3)),l.setAttribute(`normal`,new t(s,3)),l.setAttribute(`uv`,new t(c,2)),l}static pointsToStrokeWithBuffers(e,t,n,r,i,a,o,s){let c=new K,l=new K,u=new K,d=new K,f=new K,p=new K,m=new K,h=new K,g=new K,_=new K,v=new K,y=new K,b=new K,x=new K,S=new K,C=new K,w=new K;n=n===void 0?12:n,r=r===void 0?.001:r,s=s===void 0?0:s,e=ie(e);let T=e.length;if(T<2)return 0;let E=e[0].equals(e[T-1]),D,O=e[0],k,A=t.strokeWidth/2,j=1/(T-1),M=0,N,P,F,I,L=!1,R=0,z=s*3,B=s*2;V(e[0],e[1],c).multiplyScalar(A),h.copy(e[0]).sub(c),g.copy(e[0]).add(c),_.copy(h),v.copy(g);for(let n=1;n<T;n++){D=e[n],k=n===T-1?E?e[1]:void 0:e[n+1];let r=c;if(V(O,D,r),u.copy(r).multiplyScalar(A),y.copy(D).sub(u),b.copy(D).add(u),N=M+j,P=!1,k!==void 0){V(D,k,l),u.copy(l).multiplyScalar(A),x.copy(D).sub(u),S.copy(D).add(u),F=!0,u.subVectors(k,O),r.dot(u)<0&&(F=!1),n===1&&(L=F),u.subVectors(k,D),u.normalize();let e=Math.abs(r.dot(u));if(e>2**-52){let n=A/e;u.multiplyScalar(-n),d.subVectors(D,O),f.copy(d).setLength(n).add(u),C.copy(f).negate();let r=f.length(),i=d.length();d.divideScalar(i),p.subVectors(k,D);let a=p.length();switch(p.divideScalar(a),d.dot(C)<i&&p.dot(C)<a&&(P=!0),w.copy(f).add(D),C.add(D),I=!1,P?F?(S.copy(C),b.copy(C)):(x.copy(C),y.copy(C)):U(),t.strokeLineJoin){case`bevel`:te(F,P,N);break;case`round`:ne(F,P),F?ee(D,y,x,N,0):ee(D,S,b,N,1);break;default:let e=A*t.strokeMiterLimit/r;if(e<1){if(t.strokeLineJoin!==`miter-clip`){te(F,P,N);break}ne(F,P),F?(p.subVectors(w,y).multiplyScalar(e).add(y),m.subVectors(w,x).multiplyScalar(e).add(x),H(y,N,0),H(p,N,0),H(D,N,.5),H(D,N,.5),H(p,N,0),H(m,N,0),H(D,N,.5),H(m,N,0),H(x,N,0)):(p.subVectors(w,b).multiplyScalar(e).add(b),m.subVectors(w,S).multiplyScalar(e).add(S),H(b,N,1),H(p,N,1),H(D,N,.5),H(D,N,.5),H(p,N,1),H(m,N,1),H(D,N,.5),H(m,N,1),H(S,N,1))}else P?(F?(H(g,M,1),H(h,M,0),H(w,N,0),H(g,M,1),H(w,N,0),H(C,N,1)):(H(g,M,1),H(h,M,0),H(w,N,1),H(h,M,0),H(C,N,0),H(w,N,1)),F?x.copy(w):S.copy(w)):F?(H(y,N,0),H(w,N,0),H(D,N,.5),H(D,N,.5),H(w,N,0),H(x,N,0)):(H(b,N,1),H(w,N,1),H(D,N,.5),H(D,N,.5),H(w,N,1),H(S,N,1)),I=!0}}else U()}else U();!E&&n===T-1&&re(e[0],_,v,F,!0,M),M=N,O=D,h.copy(x),g.copy(S)}if(!E)re(D,y,b,F,!1,N);else if(P&&i){let e=w,t=C;L!==F&&(e=C,t=w),F?(I||L)&&(t.toArray(i,0),t.toArray(i,9),I&&e.toArray(i,3)):(I||!L)&&(t.toArray(i,3),t.toArray(i,9),I&&e.toArray(i,0))}return R;function V(e,t,n){return n.subVectors(t,e),n.set(-n.y,n.x).normalize()}function H(e,t,n){i&&(i[z]=e.x,i[z+1]=e.y,i[z+2]=0,a&&(a[z]=0,a[z+1]=0,a[z+2]=1),z+=3,o&&(o[B]=t,o[B+1]=n,B+=2)),R+=3}function ee(e,t,r,i,a){c.copy(t).sub(e).normalize(),l.copy(r).sub(e).normalize();let o=Math.PI,s=c.dot(l);Math.abs(s)<1&&(o=Math.abs(Math.acos(s))),o/=n,u.copy(t);for(let t=0,r=n-1;t<r;t++)d.copy(u).rotateAround(e,o),H(u,i,a),H(d,i,a),H(e,i,.5),u.copy(d);H(d,i,a),H(r,i,a),H(e,i,.5)}function U(){H(g,M,1),H(h,M,0),H(y,N,0),H(g,M,1),H(y,N,0),H(b,N,1)}function te(e,t,n){t?e?(H(g,M,1),H(h,M,0),H(y,N,0),H(g,M,1),H(y,N,0),H(C,N,1),H(y,n,0),H(x,n,0),H(C,n,.5)):(H(g,M,1),H(h,M,0),H(b,N,1),H(h,M,0),H(C,N,0),H(b,N,1),H(b,n,1),H(C,n,0),H(S,n,1)):e?(H(y,n,0),H(x,n,0),H(D,n,.5)):(H(b,n,1),H(S,n,0),H(D,n,.5))}function ne(e,t){t&&(e?(H(g,M,1),H(h,M,0),H(y,N,0),H(g,M,1),H(y,N,0),H(C,N,1),H(y,M,0),H(D,N,.5),H(C,N,1),H(D,N,.5),H(x,M,0),H(C,N,1)):(H(g,M,1),H(h,M,0),H(b,N,1),H(h,M,0),H(C,N,0),H(b,N,1),H(b,M,1),H(C,N,0),H(D,N,.5),H(D,N,.5),H(C,N,0),H(S,M,1)))}function re(e,n,r,a,s,f){switch(t.strokeLineCap){case`round`:s?ee(e,r,n,f,.5):ee(e,n,r,f,.5);break;case`square`:if(s)c.subVectors(n,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e),a?(u.toArray(i,3),d.toArray(i,0),d.toArray(i,9)):(u.toArray(i,3),o[7]===1?d.toArray(i,9):u.toArray(i,9),d.toArray(i,0));else{c.subVectors(r,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e);let t=i.length;a?(u.toArray(i,t-3),d.toArray(i,t-6),d.toArray(i,t-12)):(d.toArray(i,t-6),u.toArray(i,t-3),d.toArray(i,t-12))}}}function ie(e){let t=!1;for(let n=1,i=e.length-1;n<i;n++)if(e[n].distanceTo(e[n+1])<r){t=!0;break}if(!t)return e;let n=[];n.push(e[0]);for(let t=1,i=e.length-1;t<i;t++)e[t].distanceTo(e[t+1])>=r&&n.push(e[t]);return n.push(e[e.length-1]),n}}};async function vt(e,t,n){let r=new p;r.rotation.y=-Math.PI/2,r.position.set(1.55,0,0),e.add(r);let s={},l=new Map;function f(e){return typeof e==`number`?(l.has(e)||l.set(e,new G({color:e,roughness:.65})),l.get(e)):e}let m=e=>new M({color:e});function g(e,t,n,r,i,a){let o=new q(t,f(n));return e.add(o),o.position.set(r,i,a),o}function _(e,n,r,i,a,o,s,c,l=0){return g(e,l?new Xe(o,s,c,t?1:2,l):new ce(o,s,c),n,r,i,a)}function y(e,n,r,i,a,o,s,c=!1){let l=g(e,new O(o,o,s,t?20:36),n,r,i,a);return c&&(l.rotation.x=Math.PI/2),l}function b(e,n,r,i=.003){let a=new U(r.map(e=>new j(...e)));return g(e,new ne(a,t?16:36,i,t?5:9,!1),n,0,0,0)}function S(e,t,n,r,i){let a=new p;return t.add(a),a.position.set(n,r,i),e&&(a.userData.id=e,s[e]=a),a}function T(e,n){let r=document.createElement(`canvas`);r.width=e,r.height=n;let i=r.getContext(`2d`),a=new W(r);return a.colorSpace=u,a.anisotropy=t?1:4,{ctx:i,map:a,material:new M({map:a})}}let E=855571,D=2960691,k=0xc31b10,A=new G({color:0xb8b3a5,metalness:.43,roughness:.24}),N=m(0xff673a),P=m(6328063),I=m(7339909),L=S(`lamp`,r,.29,.12,-.33),R=S(`bag`,e,-.54,-.529,-1.628);_(R,1974315,0,0,0,.265,.432,.197,.069),_(R,2763316,0,-.066,.099,.216,.177,.084,.036),b(R,1249818,[[-.067,.181,0],[-.049,.267,0],[.05,.267,0],[.067,.18,0]],.012),_(R,0x9a6e42,0,-.013,.142,.066,.028,.01);let z=S(`desk`,r,0,0,0),V=tt();_(z,V.material,0,0,0,1.57,.04,.68,.007),_(z,E,0,.16,-.22,1.49,.025,.21,.005);for(let e of[-.694,.694])_(z,E,e,-.37,0,.06,.74,.57),_(z,E,e*.84,.09,-.22,.066,.15,.17);_(z,E,0,.09,-.23,.22,.14,.12);let H=S(`key`,z,0,-.086,.16);_(H,1775905,0,-.026,0,1.32,.022,.34,.005),_(H,E,0,.001,0,.446,.024,.15,.009),_(H,k,0,.001,.076,.435,.009,.002);let ee=S(``,H,-.547,-.011,.036);ee.rotation.y=-.23,_(ee,E,0,0,0,.043,.012,.091,.005);for(let e=0;e<15;e++)y(ee,e===0?k:e%2?D:0xbdb7b7,(e%3-1)*.012,.006,Math.floor(e/3)*.016-.032,.0037,.002);for(let e=0;e<2;e++){let t=S(``,H,.499+e*.08,.001,.079-e*.031);t.rotation.y=e?.017:-.17,_(t,e?0xe2dacb:9801573,0,0,0,.076,.026,.13,.002),_(t,0xf5ebdf,0,-.003,.002,.077,.016,.131)}let re=S(`mouse`,H,.357,.01,.015);Ze(re,t);let ae=S(`mac`,z,-.435,.036,.093);ae.rotation.y=.148,_(ae,A,0,0,0,.325,.016,.228,.008);let oe=S(``,ae,0,.009,-.106);oe.rotation.x=-.19,_(oe,E,0,.105,0,.325,.213,.008,.004),_(ae,8947338,0,.009,.064,.148,.002,.081,.003),et(S(``,ae,0,0,-.038),!0,t);let se=et(H,!1,t),le=-1,ue=0,de=S(`monitor`,z,0,.46,-.156);function fe(e){let t=e.getAttribute(`position`),n=1.8;for(let e=0;e<t.count;e++){let r=t.getX(e);t.setZ(e,t.getZ(e)+n-Math.sqrt(n*n-r*r))}return e.computeVertexNormals(),e}g(de,fe(new ce(.627,.358,.026,40,1,1)),E,0,0,0),g(de,fe(new ce(.623,.008,.003,32,1,1)),1579035,0,-.174,.014),y(de,I,.29,-.174,.041,85e-5,.0015,!0),_(de,E,0,-.185,-.028,.036,.195,.037);for(let e of[-1,1])_(de,D,.072*e,-.281,-.017,.17,.008,.032).rotation.y=-.23*e;let{left:me,right:he,update:ve}=ft(t,n),ye=_(oe,me,0,.107,.005,.311,.189,.002),be=g(de,fe(new x(.608,.336,48,1)),he,0,.002,.0139);for(let e of[-.148,.148])for(let t=0;t<38;t++)_(ae,4474186,e,.009,-.092+t*.00262,.009,4e-4,89e-5);_(oe,E,0,.2,.006,.034,.007,.001),y(oe,2697794,0,.2,.007,.0013,9e-4,!0);let xe=S(`adam`,z,.588,.359,-.219),Se=[],Ce=new G({color:2105638,roughness:.72,side:2}),Y=new G({color:1315864,roughness:.44,side:2}),we=new G({color:0xc89650,roughness:.39,metalness:.51}),Te=m(131588),X=T(512,64);X.ctx.textAlign=`center`,X.ctx.fillStyle=`#cecabb`,X.ctx.font=`600 42px sans-serif`,X.ctx.fillText(`ADAM AUDIO`,256,46),X.material.alphaTest=.4;for(let e of[-1,1]){let n=S(``,xe,.588*(e-1),0,0);n.rotation.y=-e*.2,_(n,E,0,0,-.021,.207,.344,.165,.006);let r=new C;r.moveTo(-.103,-.169),r.lineTo(.103,-.169),r.lineTo(.103,.14),r.lineTo(.074,.17),r.lineTo(-.074,.17),r.lineTo(-.103,.14),r.closePath();let a=new i;a.absarc(0,-.036,.084,0,Math.PI*2),r.holes.push(a);function o(e,t,a,o){let s=new i;s.moveTo(e-a,t-o),s.lineTo(e+a,t-o),s.lineTo(e+a,t+o),s.lineTo(e-a,t+o),s.closePath(),r.holes.push(s),_(n,Te,e,t,.063,2*a,2*o,.002)}o(0,.098,.053,.031);for(let e of[-1,1])o(.049*e,-.145,.037,.011);g(n,new h(r,{depth:.038,curveSegments:t?10:17,bevelSegments:2,bevelSize:.003,bevelThickness:.003}),1381914,0,0,.063);function s(e,r,i){let a=new c(e.map(([e,t])=>new K(e,t)),t?40:76).rotateX(Math.PI/2);return g(n,a,r,0,-.036,i)}Se.push(s([[0,.018],[.012,.017],[.02,.014],[.027,.007],[.031,.003],[.035,.004],[.045,.012],[.057,.022],[.067,.029],[.069,.03]],Ce,.073)),s([[.066,-.002],[.068,.003],[.071,.006],[.074,.0065],[.077,.004],[.079,.001],[.082,0],[.085,.002],[.089,0]],Y,.104),g(n,new F(.09,.0014,6,56),E,0,-.036,.104);for(let e=0;e<8;e++){let t=e*Math.PI/4+.195;y(n,D,Math.sin(t)*.087,-.036+.087*Math.cos(t),.105,.0017,.001,!0)}for(let e=0;e<7;e++){let t=.078+e*.0066;_(n,we,0,t,.089,.036,.0043,.002).rotation.x=.74,_(n,6570784,0,t+.002,.087,.036,.0025,.001).rotation.x=-.65}for(let e of[-1,1])_(n,723727,.038*e,.098,.091,.004,.061,.041).rotation.y=-e*1.04,_(n,1184538,0,.098+.027*e,.091,.098,.003,.022).rotation.x=e*.42,_(n,197380,.049*e,-.154,.088,.072,.002,.033).rotation.x=-.14;g(n,new x(.087,.011),X.material,0,.054,.1045),y(n,I,0,.145,.105,.0025,.005,!0)}let Ee=S(`volt`,z,.015,.052,.054);_(Ee,A,0,0,0,.293,.059,.191,.006),_(Ee,5854551,0,.03,0,.276,.004,.17);let De=[];for(let e=0;e<5;e++){let t=e===4?.071:e*.04-.11,n=e===4?.028:.014,r=S(``,Ee,t,.04,0);y(r,D,0,0,0,n,.024),_(r,0xe3e0d9,0,.0125,-n*.55,.0016,.001,.012),De.push(r),y(Ee,E,t,-.002,.097,.012,.008,!0)}let Oe=[];for(let e=0;e<8;e++)Oe.push(_(Ee,e<5?I:N,.119,.034,.054-e*.014,.008,.002,.006));let ke=S(`push`,z,.435,.048,.045);ke.rotation.y=-.08,_(ke,E,0,0,0,.385,.052,.326,.012),_(ke,1119516,0,.027,-.094,.268,.002,.041);for(let e=0;e<9;e++)y(ke,D,e*.034-.133,.037,-.14,.011,.024);let Ae=[],je=[m(0xd0d5f3),m(5392218),m(0xff865b),m(6524415)];for(let e=0;e<64;e++){let t=_(ke,je[e%7==0?2:e%3==0?3:0],(e%8-3.5)*.032,.029,Math.floor(e/8)*.026-.052,.029,.006,.023,.002);t.userData.pad=e+1,Ae.push(t)}for(let e=0;e<8;e++)_(ke,e%2?D:P,-.162,.028,.13-e*.035,.024,.003,.012);let Me=S(`mic`,z,.338,.202,-.088);_(Me,E,0,-.021,-.054,.05,.016,.095,.005),_(Me,E,0,-.058,-.017,.044,.086,.013,.004),_(Me,D,0,-.101,-.051,.045,.009,.08,.002),y(Me,D,0,-.087,-.065,.005,.081),y(Me,E,0,-.061,-.065,.019,.005),y(Me,A,0,-.131,-.065,.007,.072).rotation.z=1.57;let Ne=S(``,Me,0,0,0),Pe=(e,t,n)=>{e.rotation.z=n,_(e,E,0,t*.5,0,.053,t,.041,.01),b(e,k,[[.031,0,.015],[.035,t*.47,.019],[.026,t,.017]],.0036);for(let n of[.12,.76,.93])_(e,1973797,.004,t*n,.002,.07,.009,.051,.003);b(e,k,[[.026,t,.017],[.02,t+.025,.018],[-.008,t+.036,.018],[-.035,t+.012,.018]],.0036),y(e,D,0,0,0,.038,.06,!0),y(e,A,0,0,.03,.008,.008,!0)};Pe(Ne,.45,-.295);let Fe=S(``,Ne,0,.45,0);Pe(Fe,.402,1.48);let Z=S(``,Fe,0,.402,0);Z.rotation.z=.19,Z.rotation.x=.39,y(Z,D,0,.085,0,.036,.165),y(Z,E,0,.144,0,.038,.073),g(Z,new F(.069,.003,8,30),E,0,.093,0).rotation.x=Math.PI/2;for(let e of[-1,1])b(Z,E,[[.06*e,.09,0],[.043*e,.04,0],[.072*e,.025,0],[.052*e,.17,0],[.015*e,.205,0]],.003);y(Z,new G({color:1052950,roughness:.99,opacity:.83,transparent:!0,side:2}),0,.211,.008,.081,.002),g(Z,new F(.081,.003,8,56),E,0,.211,.008).rotation.x=1.57;for(let e=0;e<20;e++){let t=e*Math.PI/10;y(Z,E,Math.cos(t)*.038,.144,Math.sin(t)*.038,57e-5,.071)}y(Z,D,0,.182,0,.038,.002),b(Z,k,[[0,-.037,.018],[.002,.008,.022],[0,.029,.006],[0,.045,0]],.0036),y(Z,E,0,.006,0,.011,.037);let Ie=(e,n,r=.0035)=>{let i=new U(n.map(e=>new j(...e))),a=n.length*(t?5:9),o=i.getPoints(a).map(e=>(e.y=Math.max(e.y,-.744+r),e.z=Math.max(e.z,-.37),e));g(z,new ne(new U(o),a,r,t?5:8),e,0,0,0)};Ie(k,[[.341,.212,-.069],[.315,.166,-.077],[.32,.08,-.28],[.28,.032,-.354],[.28,-.04,-.36],[.25,-.32,-.32],[.26,-.59,-.19],[.325,-.727,-.12],[.48,-.738,-.1],[.51,-.738,.08],[.439,-.738,.189],[.28,-.738,.12],[.39,-.737,-.1],[.52,-.72,-.16],[.441,-.735,-.285],[.242,-.738,-.306],[.118,-.72,-.19],[-.018,-.68,-.18],[-.064,-.38,-.333],[-.061,-.076,-.355],[-.071,.012,-.359],[-.079,.054,-.281],[-.106,.037,-.162],[-.122,.05,-.045]],.0042),Ie(E,[[-.58,.29,-.315],[-.534,.18,-.34],[-.485,.073,-.357],[-.451,-.095,-.36],[-.427,-.448,-.287],[-.367,-.703,-.21],[-.251,-.736,-.18],[-.204,-.701,-.137],[-.093,-.584,-.179],[-.047,-.63,-.173],[-.047,-.656,-.165]],.004),Ie(E,[[.588,.29,-.314],[.61,.12,-.362],[.55,.006,-.36],[.58,-.275,-.32],[.537,-.604,-.18],[.468,-.721,-.105],[.318,-.716,-.106],[.243,-.578,-.146],[.193,-.625,-.18],[.189,-.656,-.191]],.0041),Ie(E,[[0,.384,-.25],[.03,.22,-.336],[-.009,.12,-.361],[.017,-.02,-.358],[.014,-.35,-.34],[-.03,-.713,-.284],[-.167,-.729,-.254],[-.246,-.729,-.192],[-.236,-.728,-.079],[-.19,-.724,-.17],[-.24,-.695,-.233],[-.25,-.635,-.216],[-.214,-.623,-.165],[-.159,-.656,-.165]]),Ie(0xd0cec5,[[-.515,.037,-.003],[-.656,.032,.016],[-.783,.025,.201],[-.796,-.032,.22],[-.808,-.665,.235],[-.724,-.73,.385],[-.439,-.727,.315],[-.413,-.715,.218],[-.254,-.729,.238],[-.177,-.736,.08],[-.066,-.667,.06],[.01,-.527,-.061],[.084,-.605,-.168],[.077,-.656,-.191]],.0033),Ie(E,[[.105,-.72,-.191],[.295,-.739,-.215],[.322,-.715,-.335],[.481,-.727,-.356],[.705,-.735,-.315],[.897,-.738,-.268],[1.015,-.723,-.341],[1.03,-.53,-.393]],.005),Ie(E,[[-.131,-.72,-.165],[-.26,-.739,-.161],[-.385,-.731,-.265],[-.621,-.736,-.333],[-.831,-.739,-.18],[-1.11,-.72,-.233],[-1.145,-.482,-.382]],.0045);for(let[e,t]of[[`aiaiai`,-.302],[`ath`,-.153]]){let n=S(e,z,t,.21,-.184);n.rotation.x=-.84,b(n,E,[[-.052,.008,0],[-.055,.084,0],[0,.126,0],[.055,.084,0],[.052,.008,0]],.008);for(let t of[-1,1])y(n,e===`ath`?D:E,t*.047,0,0,.046,.032).rotation.z=1.57,y(n,E,t*.031,0,0,.043,.018).rotation.z=1.57}let Le=S(`buds`,z,.019,.19,-.144);_(Le,0xf5f2eb,0,0,0,.062,.032,.039,.014),y(Le,9868678,0,.001,.02,9e-4,.001,!0),_(Le,E,0,-.009,.019,.009,.002,.001,55e-5);let Re=_(Le,0xe9e9ee,0,.015,-.004,.062,.014,.036,.006),ze=S(`phone`,z,-.205,.031,.18);_(ze,D,0,0,0,.078,.016,.158,.007);for(let e of[-.045,-.024])_(ze,E,-.04,.002,e,.003,.004,.014,.0013);_(ze,E,.04,.002,-.029,.003,.004,.021,.0013),_(ze,E,0,0,.08,.012,.004,.001,75e-5);let Be=_(ze,E,0,.008,0,.071,.002,.148,.002);_(ze,E,0,.0092,-.064,.023,.001,.006,.001),y(ze,2040626,.008,.01,-.064,.0017,7e-4);let Q=S(`tape`,z,-.087,.0566,.242);_(Q,0x9998a3,0,0,0,.111,.073,.018,.005),_(Q,1513242,0,.003,0,.103,.057,.02);for(let e of[-1,1])y(Q,A,e*.024,0,.011,.014,.002,!0),y(Q,E,e*.024,0,.012,.007,.002,!0);_(Q,N,0,-.02,.011,.09,.003,.002);let Ve=S(`ring`,z,.225,.1828,-.157),He=new G({color:0xb5b3aa,roughness:.27,metalness:.82}),Ue=new G({color:2237224,roughness:.38,metalness:.63}),We=new x(1,1,t?48:100,8),Ge=We.attributes.position,Ke=e=>.0036+.006*((1+Math.cos(e))*.5)**2,qe=[[.0095,-.87],[.0098,-1],[.0113,-1],[.0116,-.9],[.0116,.9],[.0113,1],[.0098,1],[.0095,.87],[.0095,-.87]];for(let e=0;e<Ge.count;e++){let t=Ge.getX(e)*Math.PI*2,[n,r]=qe[Math.round((Ge.getY(e)+.5)*8)];Ge.setXYZ(e,Math.sin(t)*n,r*Ke(t),Math.cos(t)*n)}We.computeVertexNormals();let Je=He.clone();Je.side=2,g(Ve,We,Je,0,0,0),_(Ve,Ue,0,0,.0101,.0189,.019,.005,.0024);for(let e of[-1,1]){let t=(t,n,r)=>[e*Math.sin(t)*r,Ke(t)*n,r*Math.cos(t)];for(let e of[-1,1])b(Ve,He,Array.from({length:14},(n,r)=>t(.64+r*.159,e*.84,.01161)),45e-5),b(Ve,Ue,Array.from({length:13},(n,r)=>t(.68+r*.136,e*Math.sin(r*.83)*.57,.01169)),66e-5),b(Ve,He,Array.from({length:13},(n,r)=>t(.68+r*.136,e*Math.sin(r*.83)*.57,.01219)),27e-5);for(let e=0;e<3;e++){let n=t(.93+.51*e,0,.0117);g(Ve,new pe(.00139),He,...n)}}let Ye=await new v().loadAsync(_e+`art/leon.webp`);Ye.colorSpace=u,Ye.repeat.set(.434,.485),Ye.offset.set(.208,.198),Ye.anisotropy=4;let Qe=new G({map:Ye,color:0xfff9ea,bumpMap:Ye,bumpScale:.0011,roughness:.38,metalness:.24,displacementMap:Ye,displacementScale:66e-5}),$e=new x(.0176,.0176,t?36:96,t?36:96),nt=$e.attributes.position;for(let e=0;e<nt.count;e++){let t=nt.getX(e),n=nt.getY(e),r=Math.min(1,.0088/Math.hypot(t,n));nt.setXY(e,t*r,n*r),$e.attributes.uv.setXY(e,.5+t*r/.0176,.5+n*r/.0176)}g(Ve,$e,Qe,0,0,.01264),g(Ve,new F(.00884,49e-5,9,72),He,0,0,.0128);let rt=S(`logo`,r,-.405,.68,-.14),it=await new _t().loadAsync(_e+`art/visionoir.svg`);for(let e of it.paths)for(let t of _t.createShapes(e)){let e=new h(t,{depth:51,bevelEnabled:!0,bevelSize:3,bevelThickness:4,bevelSegments:2});e.center(),e.scale(22e-5,-22e-5,22e-5),g(rt,e,new G({color:0xf5cba1,emissive:9528138,metalness:.25,roughness:.27}),0,0,0)}let $=S(`mirror`,e,-1.03,-.1491,-1.778);$.rotation.x=-.105;let at=new G({color:0xe1c494,metalness:.18,roughness:.43});_($,2169890,0,0,-.035,.689,1.188,.06,.016);for(let e of[-1,1])_($,at,e*.324,0,0,.039,1.192,.04,.008),_($,at,0,e*.578,0,.68,.039,.041,.008),_($,A,e*.309,0,.022,.005,1.119,.005),_($,A,0,e*.559,.022,.619,.005,.005);let ot=mt($,t,n),st=S(`sponsor`,e,1.87,.52,1.344);st.rotation.y=-Math.PI/2,_(st,526604,0,0,0,.434,.272,.092,.012);let ct=T(512,144);ct.ctx.fillStyle=`#21232a`,ct.ctx.fillRect(0,0,512,144),ct.ctx.font=`38px monospace`,ct.ctx.fillStyle=`#f7f0e5`,ct.ctx.fillText(`CM   /   +`,136,82),_(st,ct.material,0,.004,.049,.35,.095,.006),S(`bed`,e,-1.17,.08,.05),S(`rack`,e,1.79,.032,1.68);let lt=await pt(e,s,t,n),ut=new a(0xff4801,.22,1.15),dt=new a(601599,1.26,1.6);ut.position.set(.29,.262,-.29),dt.position.set(.12,-.35,-.1),r.add(ut,dt);let ht=S(``,z,0,0,0);_(ht,P,0,-.035,.12,1.26,.009,.009);let gt=Et(394522,.82);gt.blending=1,g(z,new x(1.96,1.18),gt,0,-.17,-.398).renderOrder=-2,g(z,new x(2.37,1.18),gt,0,-.7446,-.015).rotation.x=-Math.PI*.5;let vt=new o(0xffeee0,0x9c9bda,1.86),yt=new J(0xffe6d6,1.27);yt.position.set(.366,1.46,-1.7),yt.castShadow=!0,yt.shadow.mapSize.set(t?1024:2048,t?1024:2048),Object.assign(yt.shadow.camera,{left:-2.75,right:2.75,top:2.25,bottom:-2.25,near:.05,far:6}),yt.shadow.camera.updateProjectionMatrix(),yt.shadow.bias=-2e-4,yt.shadow.normalBias=.003,e.add(vt,yt);let bt=T(1200,620),xt=bt.ctx;xt.fillStyle=`#575658`,xt.fillRect(0,0,1200,620),xt.font=`600 17px sans-serif`,xt.fillStyle=`#f9edce`,xt.textAlign=`center`;for(let e=0;e<5;e++){let t=e===4?908:122+e*174;xt.fillText(e===4?`MONITOR`:`INPUT   0`+(e+1),t,509);for(let n=0;n<21;n++){let r=(n/20-.5)*4.59;xt.beginPath(),xt.arc(t+Math.sin(r)*(e===4?137:78),310-Math.cos(r)*(e===4?137:78),n%5==0?4:2,0,Math.PI*2),xt.fill()}}xt.textAlign=`left`,xt.font=`bold 30px sans-serif`,xt.fillText(`VOLT    /    476P`,44,68),xt.font=`16px sans-serif`,xt.fillText(`STEREO    •    MONITOR`,809,67),_(Ee,new G({map:bt.map,roughness:.48}),0,.0321,0,.276,5e-4,.169);for(let e of[-.143,.143])_(Ee,8542532,e,0,0,.011,.061,.192,.003);for(let e=0;e<5;e++){let t=e===4?.071:e*.04-.11;g(Ee,new F(.012,.002,8,24),e===4?A:D,t,-.002,.102);for(let e of[0,2.1,4.2])y(Ee,0xaaa183,t+Math.cos(e)*.005,-.002+Math.sin(e)*.005,.101,.0015,.002,!0)}for(let e of[-.119,.12])for(let t of[-.019,.02])y(Ee,D,e,t,.095,.002,.003,!0);for(let e=0;e<2;e++){let t=.097+e*.025;y(Ee,A,t,-.007,.106,.007,.024,!0),y(Ee,E,t,-.007,.122,.006,.016,!0),b(z,E,[[.015+t,.045,.182],[.115+t*.22,.027,.217+e*.018],[.236,.028,.235+e*.018],[.203,.025,-.05],[.181,.037,-.147],[.091,.066,-.125],[.098,.041,-.044]],.0033)}Ie(E,[[-.573,.044,.014],[-.691,.038,.071],[-.77,.028,.24],[-.815,-.07,.2],[-.8,-.664,.073],[-.645,-.718,.264],[-.514,-.724,.09],[-.48,-.737,-.012],[-.392,-.73,-.112],[-.25,-.725,-.165]],.0038),b(z,D,[[-.179,.191,-.141],[-.191,.169,.025],[-.265,.042,.071],[-.136,.032,.144],[-.118,.032,.028]],.002),b(z,E,[[-.454,.032,.003],[-.291,.031,.065],[-.236,.043,-.043],[-.167,.05,.034],[-.128,.045,.042]],.003);for(let e of[-1,1]){let t=S(``,z,e<0?-.131:.105,-.723,e<0?-.165:-.191);_(t,E,0,0,0,.248,.041,.067,.013);for(let n=0;n<4;n++)y(t,D,(n-1.5)*.056,.022,0,.019,.003),n%2&&_(t,n===1&&e>0?0xe7e3dd:D,(n-1.5)*.056,.045,0,.029,.045,.031,.005);y(t,N,.113,.024,0,.003,.003)}let St=new M({color:new w(.48,2.8,9.3)}),Ct=[[-.88,.124,-.359],[-.28,.176,-.352],[.62,.31,-.354],[1.12,.47,-.35],[1.01,.739,-.353],[.48,1.26,-.357]];b(ht,5526106,Ct,.0011);let wt=new U(Ct.map(e=>new j(...e)));for(let e=0;e<=67;e++){let t=wt.getPointAt(e/67);y(ht,St,t.x,t.y,t.z,.004,.006,!0)}b(L,E,[[.016,-.099,.129],[.022,-.05,.139],[.011,-.014,.14],[0,.01,.139]],.0033);let Tt=S(``,L,0,.01,.14);Tt.rotation.x=-.64,y(Tt,E,0,0,0,.014,.025),y(Tt,m(0xffb03f),0,.013,0,.011,.002);function Et(e,t){let n=T(128,128),r=n.ctx,i=r.createRadialGradient(64,64,0,64,64,64);for(let[e,t]of[[0,1],[.12,.84],[.36,.41],[.7,.095],[1,0]])i.addColorStop(e,`rgba(255,255,255,`+t+`)`);r.fillStyle=i,r.fillRect(0,0,128,128);let a=n.material;return a.color.setHex(e),a.transparent=!0,a.depthWrite=!1,a.blending=2,a.opacity=t,a.toneMapped=!1,a.userData.spill=!0,a}let Dt=Et(0xff5707,.84),Ot=Et(335097,.97);Dt.blending=Ot.blending=1,g(L,new x(.63,.43),Dt,-.032,.073,-.066),g(ht,new x(1.62,1.61),Ot,.061,-.29,-.396),g(ht,new x(1.26,.53),Ot,.01,-.743,-.123).rotation.x=-Math.PI*.5;let kt=T(224,256),At=kt.ctx;for(let e=0;e<256;e++){let t=e/255,n=108-88*t,r=At.createLinearGradient(112-n,0,112+n,0);for(let[e,n]of[[0,0],[.12,.43],[.37,.93],[.5,1],[.63,.93],[.88,.43],[1,0]])r.addColorStop(e,`rgba(255,255,255,`+n*Math.min(1,t*1.7,(1-t)*9)+`)`);At.fillStyle=r,At.fillRect(0,e,224,1)}Object.assign(kt.material,{transparent:!0,depthWrite:!1,toneMapped:!1}),kt.material.color.setHex(0xff6902),kt.material.userData.spill=!0,g(L,new x(.402,.37),kt.material,-.019,.143,-.064).renderOrder=1;let jt=Et(3317503,.86),Mt=[];for(let e=0;e<=67;e++){let t=wt.getPointAt(e/67);Mt.push(new x(.038,.038).translate(t.x,t.y,t.z+.004))}g(ht,te(Mt),jt,0,0,0),Mt.forEach(e=>e.dispose());for(let e of[-.588,.588])_(S(``,z,e,.178,-.219),2105641,0,0,0,.234,.022,.205,.004);let Nt=T(1e3,470),Pt=Nt.ctx;Pt.fillStyle=`#beb8a8`,Pt.fillRect(0,0,1e3,470),Pt.fillStyle=`#232329`,Pt.fillRect(0,326,1e3,148),Pt.font=`bold 57px monospace`,Pt.fillText(`ETNA SONICA`,42,82),Pt.font=`38px monospace`,Pt.fillText(`DATA SISMIC   #01`,533,84),Pt.fillStyle=`#ece4d3`,Pt.font=`32px monospace`,Pt.fillText(`A     /     MATTEO NASINI`,33,404),_(Q,new G({map:Nt.map,roughness:.37}),0,1e-4,.0104,.102,.056,6e-4);for(let e of[-1,1]){g(Q,new F(.013,.0013,6,40),E,.024*e,0,.0127);for(let t=0;t<8;t++)_(Q,D,.024*e+Math.cos(t*.785)*.009,Math.sin(t*.785)*.009,.013,.003,.003,9e-4);for(let t of[-.046,.046])y(Q,E,t,.026*e,.011,.002,.002,!0)}let Ft=T(1e3,470),It=Ft.ctx;It.fillStyle=`#25242a`,It.fillRect(0,0,1e3,470),It.fillStyle=`#d5cec2`,It.fillRect(18,16,964,296),It.fillStyle=`#17181d`,It.font=`600 55px monospace`,It.fillText(`B`,46,80),It.textAlign=`center`,It.fillText(`3   1   4   2`,500,82),It.fillStyle=`#efe8d4`,It.font=`36px monospace`,It.fillText(`ETNA SONICA   /   01`,500,412);let Lt=new G({map:Ft.map,roughness:.42});g(Q,new x(.102,.056),Lt,0,0,-.0103).rotation.y=Math.PI;for(let e of[-1,1]){let t=e*.024;y(Q,E,t,0,-.011,.0135,.001,!0),y(Q,A,t,0,-.012,.007,.001,!0),y(Q,E,t,0,-.013,.0035,.001,!0);for(let e=0;e<6;e++){let n=e*Math.PI/3;_(Q,0xeee9dd,t+.005*Math.cos(n),.005*Math.sin(n),-.013,.0016,.0016,.001).rotation.z=n}g(Q,new F(.013,7e-4,6,36),D,t,0,-.012);for(let e of[-.03,.03])y(Q,D,t*1.97,e,-.009,.0018,.002,!0)}_(Q,E,0,0,-.011,.016,.009,.002,.001);for(let e=-2;e<=2;e++)_(Q,0xdbd6c6,e*.003,0,-.0121,38e-5,.004,2e-4);let Rt=T(1120,146),zt=Rt.ctx;zt.fillStyle=`#10141c`,zt.fillRect(0,0,1120,146);for(let e=0;e<8;e++){zt.fillStyle=[`#b8e4d8`,`#a6c8fe`,`#e7986c`][e%3],zt.fillRect(11+136*e,12,124,10),zt.font=`24px monospace`,zt.fillText([`Kick`,`Bass`,`Tape`,`Air`,`Chord`,`LFO`,`Verb`,`Main`][e],18+136*e,56);for(let t=0;t<36;t++)zt.fillRect(14+e*136+t*3,96,2,Math.sin(t*t*.34+e)*25)}_(ke,Rt.material,0,.029,-.094,.268,.002,.041);for(let e=0;e<8;e++){for(let t of[-1,1])_(ke,e%4==0?0xc5c7aa:D,(e-3.5)*.032,.029,t<0?-.065:.148,.028,.004,.006,.001);for(let t=0;t<2;t++)_(ke,D,.147+t*.023,.029,.117-e*.025,.016,.004,.016,.004)}for(let e of[`ath`,`aiaiai`])for(let t of[-1,1]){let n=s[e],r=g(n,new F(.035,.011,10,36),2170918,.014*t,0,0);r.rotation.y=1.57,r.scale.y=1.08,b(n,D,[[.061*t,.018,-.024],[.072*t,.036,0],[.056*t,.103,.015],[0,.144,.012]],.004)}for(let e=0;e<14;e++)g(Z,new F(.038,75e-5,4,36),D,0,.114+e*.0048,0).rotation.x=1.57;for(let e=0;e<6;e++){let t=e*1.047,n=t+1.57;b(Z,D,[[Math.cos(t)*.069,.093,Math.sin(t)*.069],[.05*Math.cos(n),.15,.05*Math.sin(n)],[.05*Math.cos(t),.045,.05*Math.sin(t)]],.0018)}let Bt=T(128,128),Vt=Bt.ctx.createRadialGradient(64,64,1,64,64,64);Vt.addColorStop(0,`#000e`),Vt.addColorStop(1,`#0000`),Bt.ctx.fillStyle=Vt,Bt.ctx.fillRect(0,0,128,128),Bt.material.transparent=!0,Bt.material.depthWrite=!1,Bt.material.userData.spill=!0;for(let[e,t,n,r]of[[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51],[-.09,.24,.21,.08]])g(z,new x(n,r),Bt.material,e,.021,t).rotation.x=-1.57;for(let[e,t]of[[-.131,-.165],[.105,-.191]])g(z,new x(.505,.181),Bt.material,e,-.744,t).rotation.x=-Math.PI*.5;let Ht=g(z,new x(.048,.04),Bt.material,.225,.1728,-.157);Ht.rotation.x=-Math.PI*.5;let Ut=new Set([...Object.values(s),Ne,Fe,Z,oe,Re,Be,...Se,...De,...Oe,...Ae,...se,ht]),Wt=new Map;r.updateMatrixWorld(!0),r.traverse(e=>{if(e instanceof q&&e.material.userData?.spill&&e.layers.set(1),!(e instanceof q)||Ut.has(e)||Array.isArray(e.material)||e.material.transparent)return;let t=e.parent;for(;t!==r&&!Ut.has(t);)t=t.parent;Wt.has(t)||Wt.set(t,new Map);let n=Wt.get(t);n.has(e.material)||n.set(e.material,[]),n.get(e.material).push(e)}),Wt.forEach((e,t)=>e.forEach((e,n)=>{if(e.length<2)return;let r=t.matrixWorld.clone().invert(),i=e.map(e=>{let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();return t.applyMatrix4(r.clone().multiply(e.matrixWorld)),t}),a=te(i);if(a){g(t,a,n,0,0,0);for(let t of e)t.removeFromParent(),t.geometry.dispose();i.forEach(e=>e.dispose())}})),r.traverse(e=>{e instanceof q&&!e.material.transparent&&(e.castShadow=!0,e.receiveShadow=!0)});let Gt=!1,Kt=!1,qt=!1,Jt=!1,Yt=``,Xt=-1,Zt=0,Qt=!1,$t=0,en=0,tn=.62;function nn(e,t){e===`note`&&t!==void 0&&(le=t,ue=performance.now()+165),(e===`desk`||e===`key`)&&(Kt=!Kt,!Kt&&Yt===`mouse`&&(Yt=``)),e===`mouse`&&(Kt=!0),(e===`lamp`||e===`bed`)&&(Gt=!Gt),e===`mic`&&(Jt=!Jt),e===`phone`&&(qt=!qt,Be.material=f(qt?P:E)),e===`buds`&&(Qt=!Qt),e===`tape`&&($t+=Math.PI),e===`ring`&&(en+=Math.PI/3),e===`volt`&&t!==void 0&&(tn=t),e===`push`&&t&&(Xt=t-1,Zt=performance.now()+240),[`ath`,`aiaiai`,`mouse`].includes(e)&&(Yt=Yt===e?``:e),(e===`mac`||e===`monitor`)&&(me.emissiveIntensity=1.22,he.emissiveIntensity=1.22)}let rn=new d,an=new ie,on=(e,t,r)=>n?t:B.damp(e,t,9,r);function sn(e,t,r){let i=performance.now(),a=ge()&&!n;!n&&r&&(rt.rotation.y+=e*.46),ht.visible=!Gt,vt.intensity=on(vt.intensity,Gt?.56:1.86,e),yt.intensity=Gt?.28:1.27,V.light.value=on(V.light.value,Gt?.16:1,e),kt.material.opacity=.88*V.light.value,Dt.opacity=Gt?.37:.89,ut.intensity=Gt?.22:.51,dt.intensity=Gt?.35:2.52,se.forEach((t,n)=>t.position.y=on(t.position.y,n===le&&i<ue?-.0038:0,e)),re.rotation.y=on(re.rotation.y,Yt===`mouse`?.74:0,e),!n&&!Yt&&re.position.y<.011&&(re.rotation.y=0);let o=Yt===`mouse`&&(n||H.position.z>.433);re.position.y=on(re.position.y,o?.072:.01,e),H.position.z=on(H.position.z,Kt||re.position.y>.016?.45:.16,e),Ne.rotation.z=on(Ne.rotation.z,Jt?-.065:-.295,e),Fe.rotation.z=on(Fe.rotation.z,Jt?1.41:1.48,e),Re.rotation.x=on(Re.rotation.x,Qt?-1.27:0,e),Re.position.y=Qt?.031:.015,Q.rotation.y=on(Q.rotation.y,$t,e),Ve.rotation.y=on(Ve.rotation.y,en,e);for(let t of[`ath`,`aiaiai`])s[t].position.y=on(s[t].position.y,t===Yt?.31:.21,e);Se.forEach(e=>e.scale.z=a?1+Math.sin(i*.041)*.048:1),De.forEach(e=>e.rotation.y=tn*-4.7),Oe.forEach((e,t)=>e.visible=t<tn*(a?7+Math.sin(i*.01):8)),Ae.forEach((e,t)=>{let n=t===Xt&&i<Zt;e.position.y=n?.026:.029,e.material=n?I:je[t%7==0?2:t%3==0?3:0]}),rn.setFromProjectionMatrix(an.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse)),(rn.intersectsObject(ye)||rn.intersectsObject(be))&&ve(),ot(e,t),lt(e,t,Gt)}return{targets:s,tick:sn,act:nn,revealTray:()=>{Kt=!0}}}async function yt(e,t,n){let r=matchMedia(`(prefers-reduced-motion: reduce)`).matches,i=innerWidth<800,a=1,o=!1,s=!1,c=document.createElement(`canvas`),l=c.getContext(`webgl2`,{antialias:!i,powerPreference:`high-performance`});if(!l)throw Error(t.error);let u=new T({canvas:c,context:l}),d=new he,f=new de(56,1,.012,16);f.layers.enable(1),u.toneMapping=6,u.toneMappingExposure=.97;let p,m=u.domElement,h=e.querySelector(`#world`),g=e.querySelector(`#tags`),v=e.querySelector(`#controls`),y;function b(){let e=new R(u),t=new Ke;y?.dispose(),y=e.fromScene(t,.055),d.environment=y.texture,d.environmentIntensity=.34,t.dispose(),e.dispose()}b(),u.shadowMap.enabled=!i,u.shadowMap.type=1;let{targets:x,act:S,tick:C,revealTray:E}=await vt(d,i,r);h.append(m),d.background=new w(2630964);let D=document.createElement(`span`);D.id=`tip`,D.role=`status`,e.append(D);let O=0;function k(e){clearTimeout(O),D.textContent=e,O=window.setTimeout(()=>D.textContent=``,4500)}let A=(e,t,n)=>new j(e,t,n),M=A(.2,.52,0),N=A(1.63,.24,0),P=N.clone(),F=!1,I=!1,L=`home`,z=0,V=0,H=``,ee=1,U=new Set,te=new _;function ne(e){return x[e].getWorldPosition(new j)}let re={ring:.085,tape:.26,volt:.58,push:.65,phone:.33,mac:.65,monitor:.89,mic:.87,buds:.28,mouse:.29,ath:.4,aiaiai:.4,key:.64,adam:.67,logo:.57},ie=A(.58,.68,0),W=!1;function G(e){W=!r&&I&&f.position.z>.4&&[`ring`,`mouse`,`tape`].includes(e),H=e,I=!1,L=e,X();let t=ne(e);if(e===`mic`&&t.add(A(0,.52,-.194)),(e===`mouse`||e===`key`)&&(E(),t.x=e===`mouse`?1.085:1.1),e===`desk`||e===`lamp`)ae(),e===`desk`&&(N.y=0);else{if(e===`mirror`)M.set(-1.03,.22,f.aspect<1?-.53:-.33);else if(e===`bag`)M.set(-.29,.19,-.99);else if(e===`bed`)M.set(.37,.71,.31);else if(e===`sponsor`||e===`rack`)M.set(.73,.56,1.23);else{let n=(re[e]||.6)*(f.aspect<1?1.18:1);M.copy(t).add(A(-n*.84,n*([`push`,`volt`,`key`,`mouse`,`phone`].includes(e)?.96:.38),-.13*n))}N.copy(t),xe()}}function ae(){W=!1,I=!1,H=``,L=`home`,X(),M.set(f.aspect<1?-.59:.058,.445,-.022),N.set(1.6,f.aspect<1?.16:.249,0),xe()}function se(){if(W=!1,!I){let e=f.getWorldDirection(A(0,0,0));z=Math.atan2(e.z,e.x),V=Math.asin(e.y),M.copy(f.position),I=!0,L=`free`,H=``,xe()}}function ce(e,t){let n=document.createElement(`button`);return n.textContent=e,n.onclick=t,v.append(n),n}ce(`⌂`,ae).setAttribute(`aria-label`,t.home);let le=ce(t.free,()=>{I?ae():(se(),k(t.drag))}),ue=[`home`,`mac`,`push`,`ring`,`tape`,`logo`,`bag`,`mirror`],J=document.createElement(`div`);J.id=`scroll`,J.tabIndex=0,J.setAttribute(`aria-label`,t.guide),e.append(J);for(let e of ue){let r=document.createElement(`button`);r.textContent=e===`home`?t.home:t[be[e]]||be[e],r.onclick=()=>e===`home`?fe(0):n(e),J.append(r)}function fe(e){let t=ue[e];e===0?ae():G(t),L=`guide`,xe()}J.onscroll=()=>{L===`guide`&&fe(Math.min(ue.length-1,Math.round(J.scrollTop/J.clientHeight)))};let pe=ce(t.guide,()=>{L===`guide`?ae():(fe(0),J.scrollTop=0,J.focus(),k(t.guideStart+` ↓`))}),me=ce(i?t.light:t.fine,async()=>{if(!o){o=!0,me.disabled=!0;try{i=!i,u.shadowMap.enabled=!i,u.shadowMap.needsUpdate=!0,d.traverse(e=>{e instanceof q&&(e.material.needsUpdate=!0)}),me.textContent=i?t.light:t.fine,Ie()}catch{k(t.error)}finally{o=!1,me.disabled=!1}}}),ge=ce(`⚙`,()=>n(`settings`));ge.setAttribute(`aria-label`,t.settings);let _e=document.createElement(`div`);_e.id=`dpad`,e.append(_e);for(let[e,t]of[[`w`,`↑`],[`a`,`←`],[`s`,`↓`],[`d`,`→`]]){let n=document.createElement(`button`);n.textContent=t,n.onpointerdown=t=>{n.setPointerCapture(t.pointerId),U.add(e)},n.onlostpointercapture=()=>U.delete(e),_e.append(n)}function xe(){J.hidden=L!==`guide`,_e.hidden=!I,le.setAttribute(`aria-pressed`,String(I)),pe.setAttribute(`aria-pressed`,String(L===`guide`))}let Ce=!1,Y=null;function Te(e){Ce&&e.beta!==null&&e.gamma!==null&&I&&(Y||=[e.gamma,e.beta,z,V],z=Y[2]+B.clamp((e.gamma-Y[0])*.012,-1.2,1.2),V=Y[3]-B.clamp((e.beta-Y[1])*.012,-.86,.86))}function X(){Y=null,Ce=!1,window.removeEventListener(`deviceorientation`,Te)}async function Ee(){if(Ce)return X(),!1;try{if(!isSecureContext||!window.DeviceOrientationEvent)throw Error();let e=DeviceOrientationEvent;if(e.requestPermission&&await e.requestPermission()!==`granted`)throw Error();return se(),Y=null,Ce=!0,window.addEventListener(`deviceorientation`,Te),setTimeout(()=>{!Y&&Ce&&(X(),k(t.motionFail))},2300),!0}catch{return k(t.motionFail),!1}}function De(n){e.classList.toggle(`clean`,n),n?(D.textContent=``,m.tabIndex=0,m.setAttribute(`aria-label`,t.hideUi),m.focus({preventScroll:!0})):(m.removeAttribute(`tabindex`),m.removeAttribute(`aria-label`),e.open&&ge.focus({preventScroll:!0}))}e.addEventListener(`cancel`,t=>{e.classList.contains(`clean`)&&(t.preventDefault(),De(!1))}),e.addEventListener(`close`,()=>De(!1));let Oe=[`mac`,`push`,`monitor`,`mic`,`tape`,`logo`,`mirror`,`sponsor`,`bag`,`bed`,`adam`,`ring`],ke=Oe.map(e=>{let n=document.createElement(`button`);return n.type=`button`,n.dataset.id=e,n.title=t[be[e]]||be[e],n.setAttribute(`aria-label`,n.title),n.textContent=e===`mirror`?`◈`:e===`logo`?`↗`:`+`,n.onclick=()=>Ae(e),g.append(n),n});function Ae(e){e===`logo`?window.open(ve,`_blank`,`noopener,noreferrer`):n(e)}let je;m.onpointerdown=e=>{m.setPointerCapture(e.pointerId),je={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,drag:!1}},m.onpointermove=e=>{if(je&&(Math.hypot(e.clientX-je.x,e.clientY-je.y)>5&&(je.drag=!0),je.drag)){se();let t=oe(e.clientX-je.px,e.clientY-je.py,ee);z+=t.yaw,V=B.clamp(V+t.pitch,-1.19,1.19),je.px=e.clientX,je.py=e.clientY}},m.onpointercancel=m.onlostpointercapture=()=>je=void 0,m.onpointerup=t=>{if(!je||je.drag){je=void 0;return}if(je=void 0,e.classList.contains(`clean`)){De(!1);return}te.setFromCamera(new K(t.clientX/innerWidth*2-1,1-t.clientY/innerHeight*2),f);let n=te.intersectObjects(d.children,!0)[0];if(!n)return;let r=n.object;if(r.userData.note!==void 0){let e=r.userData.note;S(`note`,e),Se(e)}else if(r.userData.pad){let e=r.userData.pad;S(`push`,e),ye(e),window.dispatchEvent(new CustomEvent(`cm:pad`,{detail:e}))}else{for(;r&&!r.userData.id;)r=r.parent;r&&Ae(r.userData.id)}};let Me=[`w`,`a`,`s`,`d`,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`,`q`,`e`];e.onkeydown=t=>{if(F)return;let n=t.key.toLowerCase(),r=e.classList.contains(`clean`);!t.altKey&&!t.ctrlKey&&!t.metaKey&&(t.code===`KeyH`||r&&(t.code===`Enter`||t.code===`Space`))?(t.preventDefault(),t.repeat||De(!r)):Me.includes(n)&&L!==`guide`&&(t.preventDefault(),se(),U.add(n))},window.addEventListener(`keyup`,e=>U.delete(e.key.toLowerCase())),window.addEventListener(`blur`,()=>U.clear());let Ne=!1,Pe=0,Fe=0,Z=0;function Ie(){f.aspect=innerWidth/innerHeight,f.fov=f.aspect<1?74:55,f.updateProjectionMatrix(),a=Math.min(i?1:1.55,devicePixelRatio),u.setPixelRatio(a),u.setSize(innerWidth,innerHeight,!1),i||(p??=Ge(u,d,f),p.resize(a)),L===`home`&&ae()}let Le=A(0,0,0);function Re(e){if(!Ne||document.hidden||s)return;let t=e-Fe,n=Math.min(.06,t*.001||.016);if(Fe=e,t>39&&t<300?Z++:Z=Math.max(0,Z-1),Z>16&&a>.69&&(a=Math.max(.65,a*.82),u.setPixelRatio(a),i||p?.resize(a),Z=0),I){let e=(e,t)=>Number(U.has(e)||!!t&&U.has(t)),t=e(`w`,`arrowup`)-e(`s`,`arrowdown`),r=e(`d`)-e(`a`);if(z+=n*1.6*(e(`arrowright`)-e(`arrowleft`)),V=B.clamp(V+n*(e(`e`)-e(`q`)),-1.19,1.19),t||r){let e=n/Math.hypot(t,r);M.z=B.clamp(M.z+e*(Math.sin(z)*t+Math.cos(z)*r),-1.58,1.5);let i=Math.abs(M.z)<.83?1.31:1.59,a=Math.max(i,M.x-2*n);M.x=B.clamp(M.x+e*(Math.cos(z)*t-Math.sin(z)*r),-1.64,a);let o=M.x<-.8&&Math.abs(M.z)<.8?.64:.51;M.y=B.damp(M.y,o,10,n)}N.copy(M).add(A(Math.cos(z)*Math.cos(V),Math.sin(V),Math.sin(z)*Math.cos(V)))}W&&f.position.distanceToSquared(ie)<.0025&&(W=!1);let o=r?1:1-Math.exp(-n*(I?24:F?8:W?11:6));f.position.lerp(W?ie:M,o),P.lerp(N,I?1:o),f.lookAt(P),f.updateMatrixWorld();let c=e=>(x[e].getWorldPosition(Le),e===`mic`&&(Le.y+=.46,Le.z+=.1),Le.project(f)),l=c(`logo`);C(n,f,l.z<1&&Math.abs(l.x)<1&&Math.abs(l.y)<1);let m=[];ke.forEach((e,t)=>{let n=Oe[t],r=c(n),i=(r.x*.5+.5)*innerWidth,a=(.5-r.y*.5)*innerHeight;e.hidden=L===`guide`||r.z>1||r.z<0||i<26||i>innerWidth-26||a<85||a>innerHeight-106||m.some(([e,t])=>Math.hypot(i-e,a-t)<56)||H!==``&&H!==n,e.hidden||(m.push([i,a]),e.style.left=i+`px`,e.style.top=(n===`logo`?a+34:a)+`px`)}),Ve?.draw(n,d.environment),!i&&p?p.render():u.render(d,f),Pe=requestAnimationFrame(Re)}async function ze(){if(!e.open||s||r)return;W=!1,F=!0,X(),I=!1,U.clear(),e.classList.add(`through`);let t=ne(`mirror`),n=A(-1.03,.17,-.94);N.copy(t),M.copy(n),await new Promise(e=>setTimeout(e,480)),M.copy(t).add(A(0,.006,.052)),await new Promise(e=>setTimeout(e,720)),F=!1,e.classList.remove(`through`),G(`mirror`)}function Be(){Ne=!1,cancelAnimationFrame(Pe),U.clear(),X()}function Q(){Ne||s||document.hidden||!e.open||(Ne=!0,Ie(),Fe=performance.now(),Pe=requestAnimationFrame(Re))}let Ve;function He(e,t){let n=we(u,x[e],t,r);return Ve=n,{...n,close:()=>{Ve===n&&(Ve=void 0)}}}let Ue=()=>{document.hidden||document.querySelector(`#computer[open],#game[open]`)?Be():Q()};return document.addEventListener(`visibilitychange`,Ue),m.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),s=!0,De(!1),Be(),k(t.lost)}),m.addEventListener(`webglcontextrestored`,()=>{b(),s=!1,D.textContent=``,Ue()}),window.addEventListener(`resize`,Ie),Ie(),ae(),f.position.copy(M),P.copy(N),{resume:Q,pause:Be,cross:ze,clean:De,focus:G,inspect:He,act:S,motion:Ee,calibrate:()=>{Y=null},hasMotion:()=>Ce,light:()=>i,speed:e=>ee=e,home:ae}}export{yt as createRoom};