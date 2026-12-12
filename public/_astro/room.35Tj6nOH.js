import{$t as e,A as t,Bt as n,C as r,Ct as i,Ht as a,It as o,Kt as s,M as c,Mt as l,N as u,Nt as d,O as f,P as p,Pt as m,Qt as h,R as g,Rt as _,S as v,St as y,Tt as b,Vt as x,W as S,Zt as C,_ as w,a as T,an as E,at as D,b as ee,bt as O,c as k,cn as A,ct as j,et as M,f as N,ft as P,ht as F,i as I,in as L,it as R,jt as z,k as B,lt as V,m as te,n as ne,on as H,ot as re,p as ie,rn as U,rt as ae,sn as W,st as oe,t as se,tn as ce,u as le,un as G,v as K,w as ue,wt as q,x as J,xt as de,yt as fe,zt as pe}from"./look.Cdmehve8.js";import{i as me,l as he,o as ge,r as _e,s as ve}from"./_...lang_.astro_astro_type_script_index_0_lang.B1UXANrm.js";function ye(e,t,n,r){let a=new _,o=t.clone(),s=new i(33,1.58,.001,1),c=t.userData.id===`ring`;o.position.set(0,0,0),o.rotation.set(0,0,0);let l=new ue(0xffe6c6,2.4),u=new ue(0x9abaff,3.8);l.position.set(-1,1,1.5),u.position.set(2,.5,-1),a.add(o,l,u,new p(0xfaf4f0,5463939,1.06)),a.background=new w(856087),s.position.z=c?.062:.182;let d=document.createElement(`canvas`),f=d.getContext(`2d`,{alpha:!1});d.width=790,d.height=500,d.className=`inspect3d`,d.setAttribute(`aria-label`,n),d.setAttribute(`role`,`img`);let m=.129,h=0,g=!0;o.rotation.x=m;let v,y=0,b=0;d.onpointerdown=e=>{v===void 0&&(v=e.pointerId,d.setPointerCapture(v),y=e.clientX,b=e.clientY)},d.onpointermove=e=>{e.pointerId===v&&(h+=(e.clientX-y)*.019,m=ae.clamp(m+(e.clientY-b)*.016,-1.47,1.47),y=e.clientX,b=e.clientY,g=!0)},d.onlostpointercapture=d.onpointercancel=e=>{v===e.pointerId&&(v=void 0)};let x=new A;function S(t,n){if(!g&&a.environment===n)return;a.environment=n;let i=r||v!==void 0?1:1-Math.exp(-t*12);o.rotation.y+=(h-o.rotation.y)*i,o.rotation.x+=(m-o.rotation.x)*i,g=Math.abs(h-o.rotation.y)+Math.abs(m-o.rotation.x)>5e-4;let c=e.domElement,l=e.getPixelRatio(),u=Math.min(c.width,Math.floor(c.height*1.58),790),d=Math.floor(u/1.58);e.getViewport(x);try{e.setViewport(0,0,u/l,d/l),e.setScissor(0,0,u/l,d/l),e.setScissorTest(!0),e.render(a,s),f.drawImage(c,0,c.height-d,u,d,0,0,790,500)}finally{e.setScissorTest(!1),e.setViewport(x)}}return{canvas:d,draw:S,rotate:e=>{let t=e*(c?Math.PI/3:Math.PI);h=t+Math.round((h-t)/(2*Math.PI))*2*Math.PI,m=c?.18:.104,g=!0}}}var be={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},Y=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},X=new de(-1,1,1,-1,0,1),xe=new class extends N{constructor(){super(),this.setAttribute(`position`,new t([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new t([0,2,0,0,2,0],2))}},Se=class{constructor(e){this._mesh=new re(xe,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,X)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},Z=class extends Y{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof pe?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=U.clone(e.uniforms),this.material=new pe({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Se(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Ce=class extends Y{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},we=class extends Y{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},Te=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new H);this._width=n.width,this._height=n.height,t=new G(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:u}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Z(be),this.copyPass.material.blending=0,this.timer=new h}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}Ce!==void 0&&(r instanceof Ce?n=!0:r instanceof we&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new H);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},Ee=class extends Y{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new w}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},Q={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:`x`,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new H},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new D},cameraProjectionMatrixInverse:{value:new D},cameraWorldMatrix:{value:new D},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new W(-1,-1,-1)},sceneBoxMax:{value:new W(1,1,1)}},vertexShader:`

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
		}`},De={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},$={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function Oe(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=ke(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new W(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new J(i,t,t);return a.wrapS=m,a.wrapT=m,a.needsUpdate=!0,a}function ke(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var Ae={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:je(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new H},cameraProjectionMatrixInverse:{value:new D},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function je(e,t,n){let r=Me(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function Me(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new W(Math.cos(a),Math.sin(a),o))}return r}var Ne=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let ee=.5-y*y-b*b;return ee<0?i=0:(ee*=ee,i=ee*ee*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,ee=g-S+2*d,O=_-C+2*d,k=v-w+2*d,A=g-1+3*d,j=_-1+3*d,M=v-1+3*d,N=c&255,P=l&255,F=u&255,I=this.perm[N+this.perm[P+this.perm[F]]]%12,L=this.perm[N+y+this.perm[P+b+this.perm[F+x]]]%12,R=this.perm[N+S+this.perm[P+C+this.perm[F+w]]]%12,z=this.perm[N+1+this.perm[P+1+this.perm[F+1]]]%12,B=.6-g*g-_*_-v*v;B<0?r=0:(B*=B,r=B*B*this._dot3(this.grad3[I],g,_,v));let V=.6-T*T-E*E-D*D;V<0?i=0:(V*=V,i=V*V*this._dot3(this.grad3[L],T,E,D));let te=.6-ee*ee-O*O-k*k;te<0?a=0:(te*=te,a=te*te*this._dot3(this.grad3[R],ee,O,k));let ne=.6-A*A-j*j-M*M;return ne<0?o=0:(ne*=ne,o=ne*ne*this._dot3(this.grad3[z],A,j,M)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,ee=w>T?32:0,O=w>E?16:0,k=T>E?8:0,A=w>D?4:0,j=T>D?2:0,M=+(E>D),N=ee+O+k+A+j+M,P=+(a[N][0]>=3),F=+(a[N][1]>=3),I=+(a[N][2]>=3),L=+(a[N][3]>=3),R=+(a[N][0]>=2),z=+(a[N][1]>=2),B=+(a[N][2]>=2),V=+(a[N][3]>=2),te=+(a[N][0]>=1),ne=+(a[N][1]>=1),H=+(a[N][2]>=1),re=+(a[N][3]>=1),ie=w-P+c,U=T-F+c,ae=E-I+c,W=D-L+c,oe=w-R+2*c,se=T-z+2*c,ce=E-B+2*c,le=D-V+2*c,G=w-te+3*c,K=T-ne+3*c,ue=E-H+3*c,q=D-re+3*c,J=w-1+4*c,de=T-1+4*c,fe=E-1+4*c,pe=D-1+4*c,me=h&255,he=g&255,ge=_&255,_e=v&255,ve=o[me+o[he+o[ge+o[_e]]]]%32,ye=o[me+P+o[he+F+o[ge+I+o[_e+L]]]]%32,be=o[me+R+o[he+z+o[ge+B+o[_e+V]]]]%32,Y=o[me+te+o[he+ne+o[ge+H+o[_e+re]]]]%32,X=o[me+1+o[he+1+o[ge+1+o[_e+1]]]]%32,xe=.6-w*w-T*T-E*E-D*D;xe<0?l=0:(xe*=xe,l=xe*xe*this._dot4(i[ve],w,T,E,D));let Se=.6-ie*ie-U*U-ae*ae-W*W;Se<0?u=0:(Se*=Se,u=Se*Se*this._dot4(i[ye],ie,U,ae,W));let Z=.6-oe*oe-se*se-ce*ce-le*le;Z<0?d=0:(Z*=Z,d=Z*Z*this._dot4(i[be],oe,se,ce,le));let Ce=.6-G*G-K*K-ue*ue-q*q;Ce<0?f=0:(Ce*=Ce,f=Ce*Ce*this._dot4(i[Y],G,K,ue,q));let we=.6-J*J-de*de-fe*fe-pe*pe;return we<0?p=0:(we*=we,p=we*we*this._dot4(i[X],J,de,fe,pe)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},Pe=class e extends Y{constructor(e,t,n=512,r=512,i,a,o){super(),this.width=n,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Oe(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new G(this.width,this.height,{type:u}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new pe({defines:Object.assign({},Q.defines),uniforms:U.clone(Q.uniforms),vertexShader:Q.vertexShader,fragmentShader:Q.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new V,this.normalMaterial.blending=0,this.pdMaterial=new pe({defines:Object.assign({},Ae.defines),uniforms:U.clone(Ae.uniforms),vertexShader:Ae.vertexShader,fragmentShader:Ae.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new pe({defines:Object.assign({},De.defines),uniforms:U.clone(De.uniforms),vertexShader:De.vertexShader,fragmentShader:De.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new pe({uniforms:U.clone(be.uniforms),vertexShader:be.vertexShader,fragmentShader:be.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new pe({uniforms:U.clone($.uniforms),vertexShader:$.vertexShader,fragmentShader:$.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new Se(null),this._originalClearColor=new w,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e===void 0?(this.depthTexture=new r,this.depthTexture.format=v,this.depthTexture.type=E,this.normalRenderTarget=new G(this.width,this.height,{minFilter:F,magFilter:F,type:u,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0):(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1);let n=+!!this.normalTexture,i=this.depthTexture===this.normalTexture?`w`:`x`;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.defines.DEPTH_SWIZZLING=i,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.defines.DEPTH_SWIZZLING=i,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=je(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new Ne,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new J(r,e,e,z,L);return i.wrapS=m,i.wrapT=m,i.needsUpdate=!0,i}};Pe.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Fe={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`},Ie=class extends Y{constructor(){super(),this.isOutputPass=!0,this.uniforms=U.clone(Fe.uniforms),this.material=new l({name:Fe.name,uniforms:this.uniforms,vertexShader:Fe.vertexShader,fragmentShader:Fe.fragmentShader}),this._fsQuad=new Se(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},K.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Le={name:`FXAAShader`,uniforms:{tDiffuse:{value:null},resolution:{value:new H(1/1024,1/512)}},vertexShader:`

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

		}`};function Re(e,t,n){let r=new Te(e);r.addPass(new Ee(t,n));let i=n.clone(),a=new Pe(t,i,innerWidth,innerHeight);a.updateGtaoMaterial({radius:.23,thickness:.42,distanceExponent:1.75,scale:1.6,samples:14,screenSpaceRadius:!1}),a.updatePdMaterial({radius:5,rings:2,samples:12}),a.blendIntensity=.96,r.addPass(a);let o=new Z({uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
  uniform sampler2D tDiffuse;
  varying vec2 v;
  void main(){
   vec3 c=texture2D(tDiffuse,v).rgb;
   vec2 d=v-.5;
   c*=1.-.62*dot(d,d);
   c=mix(c,c*vec3(.92,.98,1.06),1.-smoothstep(.0,.42,dot(c,vec3(.21,.72,.07))));
   gl_FragColor=vec4(c,1.);
  }`});r.addPass(o),r.addPass(new Ie);let s=new Z(Le);return r.addPass(s),{resize:e=>{r.setPixelRatio(e),r.setSize(innerWidth,innerHeight),s.uniforms.resolution.value.set(1/(innerWidth*e),1/(innerHeight*e))},render:()=>{i.copy(n,!1),i.layers.set(0),r.render()}}}var ze=class extends _{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new le;e.deleteAttribute(`uv`);let t=new P({side:1}),n=new P,r=new b(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new re(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new g(e,n,6),o=new fe;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new re(e,Be(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new re(e,Be(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new re(e,Be(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new re(e,Be(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new re(e,Be(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new re(e,Be(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Be(e){return new j({color:0,emissive:0xffffff,emissiveIntensity:e})}var Ve=new W;function He(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;Ve.copy(t),Ve[r]=0,Ve.normalize();let l=.5*o/(o+s),u=1-Ve.angleTo(e)/c;return Math.sign(Ve[n])===1?u*l:s/(o+s)+l+l*(1-u)}var Ue=class e extends le{constructor(e=1,t=1,n=1,r=2,i=.1){let a=r*2+1;if(i=Math.min(e/2,t/2,n/2,i),super(1,1,1,a,a,a),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},a===1)return;let o=this.toNonIndexed();this.index=null,this.attributes.position=o.attributes.position,this.attributes.normal=o.attributes.normal,this.attributes.uv=o.attributes.uv;let s=new W,c=new W,l=new W(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/6,m=new W,h=.5/a;for(let r=0,a=0;r<u.length;r+=3,a+=2)switch(s.fromArray(u,r),c.copy(s),c.x-=Math.sign(c.x)*h,c.y-=Math.sign(c.y)*h,c.z-=Math.sign(c.z)*h,c.normalize(),u[r+0]=l.x*Math.sign(s.x)+c.x*i,u[r+1]=l.y*Math.sign(s.y)+c.y*i,u[r+2]=l.z*Math.sign(s.z)+c.z*i,d[r+0]=c.x,d[r+1]=c.y,d[r+2]=c.z,Math.floor(r/p)){case 0:m.set(1,0,0),f[a+0]=He(m,c,`z`,`y`,i,n),f[a+1]=1-He(m,c,`y`,`z`,i,t);break;case 1:m.set(-1,0,0),f[a+0]=1-He(m,c,`z`,`y`,i,n),f[a+1]=1-He(m,c,`y`,`z`,i,t);break;case 2:m.set(0,1,0),f[a+0]=1-He(m,c,`x`,`z`,i,e),f[a+1]=He(m,c,`z`,`x`,i,n);break;case 3:m.set(0,-1,0),f[a+0]=1-He(m,c,`x`,`z`,i,e),f[a+1]=1-He(m,c,`z`,`x`,i,n);break;case 4:m.set(0,0,1),f[a+0]=1-He(m,c,`x`,`y`,i,e),f[a+1]=1-He(m,c,`y`,`x`,i,t);break;case 5:m.set(0,0,-1),f[a+0]=He(m,c,`x`,`y`,i,e),f[a+1]=1-He(m,c,`y`,`x`,i,t)}}static fromJSON(t){return new e(t.width,t.height,t.depth,t.segments,t.radius)}};async function We(t,n,r,i){let a=new c;t.add(a);let l=new C;async function u(e,t,n){let i=await l.loadAsync(ge+`materials/`+e+`.webp`);return i.wrapS=i.wrapT=m,i.repeat.set(t,n),i.anisotropy=r?2:8,e.endsWith(`albedo`)&&(i.colorSpace=o),i}let[d,f,p,h,g,_,v,y]=await Promise.all([u(`oak-albedo`,1.96,2.1),u(`oak-normal`,1.96,2.1),u(`oak-roughness`,1.96,2.1),u(`lime-albedo`,2,1.3),u(`lime-normal`,2,1.3),u(`lime-roughness`,2,1.3),u(`weave-normal`,5,5),u(`weave-roughness`,5,5)]),x=(e,t={})=>new P({color:e,...t}),w=x(0xe4b098,{map:d,normalMap:f,normalScale:new H(.58,.58),roughness:.72,roughnessMap:p}),T=x(0xfffaf0,{map:h,normalMap:g,normalScale:new H(.12,.12),roughness:.95,roughnessMap:_}),E=e=>x(e,{normalMap:v,normalScale:new H(.44,.44),roughnessMap:y,roughness:.97}),D=E(0xe2d6c2),O=E(0xffeed9),k=E(2631992),A=E(9731436),j=E(7575967),M=x(0xb9c2c2,{metalness:.78,roughness:.25}),N=x(0xf6ede5,{roughness:.3}),F=0xf2e5d1,I=1316121,L=0xe6e1d8,R=new Map,z=1057,B=()=>(z=Math.imul(z,1664525)+0x3c6ef35f>>>0)/4294967296;function V(e){return typeof e==`number`?(R.has(e)||R.set(e,x(e,{roughness:.66})),R.get(e)):e}function ie(e,t,n,r,i,a){let o=new re(t,V(n));return o.position.set(r,i,a),e.add(o),o.castShadow=o.receiveShadow=!0,o}let U=(e,t,n,i,a,o,s,c,l=0)=>ie(e,l?new Ue(o,s,c,r?1:2,l):new le(o,s,c),t,n,i,a),se=(e,t,n,...i)=>ie(e,new ce(new te(i.map(e=>new W(...e))),r?13:24,n,8),t,0,0,0),G=(e,t,n,r,i,a,o,s=a)=>ie(e,new ee(a,s,o,24),t,n,r,i),K=(e,t,n,r=0)=>{let i=new c;return a.add(i),i.position.set(e,t,n),i.rotation.y=r,i},ue=e=>new oe({color:e}),J=-.745,de=2.86,fe=.6849999999999999,pe=ie(a,new q(4.23,4.14),w,-.05,J,0);pe.rotation.x=-Math.PI*.5,pe.castShadow=!1,U(a,T,-.05,2.1149999999999998,0,4.2,.08,4.18);for(let e of[-2.129,1.989])U(a,T,e,fe,0,.08,de,4.03),U(a,L,e+(e>0?-.048:.048),-.699,0,.03,.095,4.02,.005);U(a,T,-.07,fe,2.01,4.1,de,.088),U(a,L,-.07,-.699,1.954,4.1,.095,.028,.006);let me=(e,t,n,r)=>U(a,T,(e+t)/2,(n+r)/2,-2.015,t-e,r-n,.115);me(-2.11,-.115,J,2.11),me(1.184,1.965,J,2.11),me(-.115,1.184,J,.115),me(-.115,1.184,1.584,2.11),U(a,L,-.07,-.699,-1.944,4.05,.095,.027,.005);let he=K(.535,.86,-1.997);U(he,ue(0xe0f3ff),0,0,-.061,1.305,1.47,.012).castShadow=!1;for(let e of[-.61,0,.61])U(he,L,e,0,.018,.072,1.47,.085,.006),U(he,N,e,0,.072,.036,1.46,.036,.005);for(let e of[-.699,.68])U(he,L,0,e,.031,1.31,.102,.107,.009);U(he,N,0,-.754,.08,1.39,.047,.259,.006);for(let e=0;e<8;e++)U(he,0xa99e8d,0,.636-e*.031,.03,1.29,.032,.016,.004).rotation.x=.12;for(let e of[-.056,.056])U(he,M,e,-.036,.138,.021,.132,.031,.009);let _e=new b(0xcce7ff,2.93,4.2,1.7);_e.position.set(.66,.83,-1.76),t.add(_e);let ve=K(1.337,.316,1.92,Math.PI);U(ve,L,0,0,0,.984,2.13,.066,.008);for(let e of[-.472,.472])U(ve,N,e,0,.032,.079,2.18,.076,.008);U(ve,N,0,1.078,.032,1.018,.086,.076,.007);for(let e of[-.56,.401])U(ve,N,0,e,.033,.69,e<0?.65:1.04,.02,.01),U(ve,L,0,e,.045,.643,e<0?.606:.992,.014,.006);U(ve,M,.34,-.108,.05,.058,.202,.019,.008),se(ve,M,.014,[.347,-.06,.049],[.34,-.06,.115],[.296,-.059,.126],[.21,-.06,.126]);for(let e of[-1.94,1.93])for(let t of[-1.695,.803])U(a,L,t,.158,e,.116,.094,.035,.01),U(a,N,t,.158,e-Math.sign(e)*.021,.061,.048,.014,.006);let ye=K(-1.04,1.03,-1.91);for(let[e,t,n,r,i]of[[-.24,.095,.22,.21,2322257],[.027,-.029,.38,.54,1522540],[.321,.071,.157,.298,2975661]]){U(ye,i,e,t,0,n,r,.012);for(let i of[-1,1])G(ye,M,e+i*n*.41,t+r*.439,.012,.007,.012).rotation.x=1.57}se(ye,0xbe874b,.006,[-.11,.12,.021],[-.059,.165,.021],[-.065,-.151,.021],[.005,-.157,.021],[.011,.133,.021],[.079,.123,.021],[.086,-.158,.021],[.154,-.146,.021],[.151,.114,.021]);for(let e=0;e<4;e++)U(ye,0xbb513b,.321,.019+e*.043,.015,.111-e*.022,.035,.016).rotation.z=e*.36;let be=K(.53,-.738,-.948);U(be,j,0,0,0,1.726,.014,.75,.007);for(let e of[-1,1])for(let t=0;t<3;t++)U(be,4745082,0,.008,(.36-t*.011)*e,1.71,.002,.003);for(let e=-3;e<=3;e++)for(let t=-1;t<2;t++)U(be,6981258,e*.213,.008,t*.205,.053,.001,.083).rotation.y=.19;let Y=n.bed;Y.position.set(-1.086,-.231,0),Y.userData.id=`bed`,U(Y,k,-.015,-.298,0,1.935,.321,1.44,.05),U(Y,D,0,-.124,0,1.957,.238,1.475,.093);let X=new q(1.89,1.875,r?74:184,r?68:168).rotateX(-Math.PI/2),xe=X.attributes.position;for(let e=0;e<xe.count;e++){let t=xe.getX(e),n=xe.getZ(e),r=Math.abs(n),i=Math.sin(6*t+Math.sin(7*n)*1.2),a=.127*Math.exp(-((t+.32)**2*3.1+(n+.14)**2*6)),o=.038*i*Math.sin(10*n+t*5)+.018*Math.cos(n*20+t*12+Math.sin(t*19))+.013*Math.sin(31*n-15*t+2*i),s=Math.max(0,r-.714),c=Math.max(0,t-.802),l=.006*Math.sin(81*n+13*t+Math.sin(t*39))+.0035*Math.sin(88*t-26*n);xe.setXYZ(e,.113+t-c*.72,.112+a+o+l-1.42*(s+c),n-Math.sign(n)*s*.84)}X.computeVertexNormals(),O.side=2,ie(Y,X,O,0,0,0);function Se(e,t,n,i,a,o,c,l,u){let d=new s(1,r?26:52,r?18:32),f=d.attributes.position,p=e=>Math.sign(e)*Math.abs(e)**.52;for(let e=0;e<f.count;e++){let t=f.getX(e),n=f.getY(e),r=f.getZ(e);f.setXYZ(e,a*p(t),o*p(n)*(1-.11*Math.sin(17*t+12*r)*Math.cos(14*r)),c*p(r))}d.computeVertexNormals();let m=ie(e,d,u,t,n,i);return m.rotation.z=l,m}for(let e of[-1,1])Se(Y,-.736,.203,.342*e,.239,.094,.316,-.42,O).rotation.x=.07*e;Se(Y,-.631,.343,.066,.19,.082,.304,-.72,D);let Z=K(-1.691,-.517,1.32);U(Z,L,0,0,0,.69,.434,.995,.012);for(let e of[-.24,.24])U(Z,N,.354,0,e,.016,.4,.466,.006),U(Z,M,.371,.12,e,.035,.021,.13,.006);let Ce=(e,t,n,r,i)=>{let a=ie(e,new S([[0,0],[.041,.001],[.043,.056],[.038,.106],[.044,.182],[.043,.227],[.021,.27],[.016,.299],[0,.3]].map(([e,t])=>new H(e,t)),22),i,t,n,r);return G(e,F,t,n+.147,r,.044,.065),G(e,2571085,t,n+.3,r,.018,.018),a};for(let e=0;e<7;e++)U(Z,[3682090,F,4350557][e%3],.099,.226+.016*e,.134,.218,.015,.141,.003).rotation.y=e*.081;for(let e=0;e<3;e++)Ce(Z,-.12+e*.11,.217,-.328+e*.016,[1595481,5605267,2710073][e]);G(Z,N,-.04,.272,.325,.075,.106);let we=ie(Z,new e(.124,.026,16,56),N,-.044,.503,.32);we.rotation.y=1.33,we.scale.y=1.46;let Te=K(-1.78,-.31,-.85);U(Te,F,0,0,0,.395,.039,.249,.012);for(let e of[-1,1])U(Te,M,e*.161,-.211,0,.021,.416,.197);Ce(Te,.065,.019,0,4093281);for(let e of[-1,1]){let t=e<0?K(-1.759,-.301,-1.467,1.45):K(.534,-.304,1.652,Math.PI);for(let e of[-.197,.197])se(t,M,.013,[e,.326,-.19],[e,.028,-.176],[e,-.022,.19],[e,-.389,.218],[e,-.42,-.19]);if(U(t,6313550,0,0,0,.441,.049,.427,.02),U(t,L,0,.201,-.21,.43,.331,.049,.023).rotation.x=-.09,Se(t,0,.1,.049,.212,.1,.158,-.14,k),e<0)for(let e=0;e<8;e++)se(t,A,.027,[-.161+e*.043,.051,-.098],[-.16+e*.043,.385,-.17],[-.16+e*.043,.392,-.248],[-.14+e*.043,.04,-.29])}let Ee=K(.51,-.607,-1.715);for(let[e,t,n,r,i,a]of[[0,0,0,1.18,.26,.409],[.071,.34,-.075,.91,.135,.264],[.56,.095,.134,.226,.459,.246]])U(Ee,k,e,t,n,r,i,a,.05),U(Ee,0xa75233,e,t+.012,n+a/2,r*.84,.014,.006),se(Ee,I,.012,[e-.09,t+.09,n+.08],[e-.06,t+.161,n+.08],[e+.06,t+.161,n+.08],[e+.09,t+.09,n+.08]);let Q=K(1.751,J,-1.346,-Math.PI/2);for(let e=0;e<4;e++)U(Q,L,0,e*.155+.025,0,.596,.018,.283,.009);for(let e of[-1,1])for(let t of[-1,1])G(Q,M,.281*e,.255,.123*t,.01,.51);for(let e=0;e<14;e++){let t=e>=12?.34:0,n=e>=12?.325+(e-12)*.115:(e%4-1.51)*.136,r=e>=12?.023:.05+Math.floor(e/4)*.155;U(Q,e>=12?I:L,n,r,t,.114,.028,.24,.013),Se(Q,n,r+.041,t,.053,.047,.117,.02,e>=12?2829116:[I,7562584,5002595][e%3])}U(Q,0xd3cbc0,0,.565,0,.4,.139,.24,.016);let De=n.rack;De.position.set(1.67,-.39,1.642);for(let e of[-1,1])U(De,I,0,e*.34,0,.091,.032,.485,.01),U(De,I,.022*e,0,0,.024,.72,.027).rotation.x=.17*e;G(a,8551803,1.611,-.609,.962,.109,.266,.085),G(a,2434865,1.611,-.474,.962,.098,.006);for(let e=0;e<7;e++)U(a,F,1.57+B()*.067,-.515+B()*.051,.936+B()*.025,.055,.024,.038,.006).rotation.y=e*.45;let $=K(.542,J,.79,-1.94);G($,M,0,.26,0,.033,.355);for(let e=0;e<5;e++){let t=.305*Math.cos(e*Math.PI*.4),n=.305*Math.sin(e*Math.PI*.4);se($,I,.021,[0,.15,0],[.69*t,.128,.69*n],[t,.068,n]),G($,I,t,.044,n,.044,.044).rotation.z=1.57}let Oe=E(4802904);U($,Oe,0,.452,0,.521,.119,.48,.059),U($,Oe,0,.759,-.231,.538,.635,.143,.066).rotation.x=-.09;for(let e=0;e<6;e++)U($,k,0,.585+e*.075,-.157-e*.006,.432,.008,.01,.004);for(let e of[-1,1])se($,I,.022,[.235*e,.441,.127],[.26*e,.654,.12],[.265*e,.665,-.11],[.228*e,.492,-.171]);let ke=[a,$,Y,De];for(let e of ke){e.updateWorldMatrix(!0,!0);let t=new Map;e.traverse(n=>{!(n instanceof re)||Array.isArray(n.material)||!n.castShadow||e===a&&n.parent===$||(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n))});for(let[n,r]of t){if(r.length<2)continue;let t=e.matrixWorld.clone().invert(),i=r.map(e=>(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(t.clone().multiply(e.matrixWorld))),a=ne(i);a&&(ie(e,a,n,0,0,0),r.forEach(e=>{e.removeFromParent(),e.geometry.dispose()})),i.forEach(e=>e.dispose())}}return(e,t,n)=>{let r=(t,n)=>i?n:ae.damp(t,n,4,e);_e.intensity=r(_e.intensity,n?.25:3.88),$.rotation.y=r($.rotation.y,t.position.x<-.33?-1.49:-1.94)}}function Ge(e,t,n){let r={value:.5},i={value:0},a=new pe({uniforms:{time:r,approach:i},side:2,vertexShader:`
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
  }`}),o=new re(new q(.611,1.12,t?25:55,t?45:92),a);o.position.z=.006,e.add(o);let s=new b(7462655,.34,1.7);return s.position.set(0,0,.19),e.add(s),(t,a)=>{let c=a.position.distanceTo(e.position);i.value=ae.clamp((2.1-c)*.75,0,1),!n&&o.getWorldPosition(Ke).project(a).z<1&&(r.value+=t*(1.17+.79*i.value)),s.intensity=.49+.16*Math.sin(r.value*1.53)}}var Ke=new W,qe=o,Je=class e extends M{constructor(e){super(e),this.defaultDPI=90,this.defaultUnit=`px`}load(e,t,n,r){let i=this,a=new B(i.manager);a.setPath(i.path),a.setRequestHeader(i.requestHeader),a.setWithCredentials(i.withCredentials),a.load(e,function(n){try{t(i.parse(n))}catch(t){r?r(t):console.error(t),i.manager.itemError(e)}},n,r)}parse(e){let t=this;function n(e,t){if(e.nodeType!==1)return;let a=b(e),o=!1,m=null;switch(e.nodeName){case`svg`:t=p(e,t);break;case`style`:i(e);break;case`g`:t=p(e,t);break;case`path`:t=p(e,t),e.hasAttribute(`d`)&&(m=r(e));break;case`rect`:t=p(e,t),m=s(e);break;case`polygon`:t=p(e,t),m=c(e);break;case`polyline`:t=p(e,t),m=l(e);break;case`circle`:t=p(e,t),m=u(e);break;case`ellipse`:t=p(e,t),m=d(e);break;case`line`:t=p(e,t),m=f(e);break;case`defs`:o=!0;break;case`use`:t=p(e,t);let a=(e.getAttributeNS(`http://www.w3.org/1999/xlink`,`href`)||``).substring(1),h=e.viewportElement.getElementById(a);h?n(h,t):console.warn(`SVGLoader: 'use node' references non-existent node id: `+a)}m&&(t.fill!==void 0&&t.fill!==`none`&&m.color.setStyle(t.fill,qe),C(m,L),O.push(m),m.userData={node:e,style:t});let h=e.childNodes;for(let e=0;e<h.length;e++){let r=h[e];o&&r.nodeName!==`style`&&r.nodeName!==`defs`||n(r,t)}a&&(A.pop(),A.length>0?L.copy(A[A.length-1]):L.identity())}function r(e){let t=new x,n=new H,r=new H,i=new H,o=!0,s=!1,c=e.getAttribute(`d`);if(c===``||c===`none`)return null;let l=c.match(/[a-df-z][^a-df-z]*/gi);for(let e=0,c=l.length;e<c;e++){let c=l[e],u=c.charAt(0),d=c.slice(1).trim();o===!0&&(s=!0,o=!1);let f;switch(u){case`M`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`H`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.x=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`V`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.y=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`L`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`C`:f=h(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(f[e+0],f[e+1],f[e+2],f[e+3],f[e+4],f[e+5]),r.x=f[e+2],r.y=f[e+3],n.x=f[e+4],n.y=f[e+5],e===0&&s===!0&&i.copy(n);break;case`S`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(m(n.x,r.x),m(n.y,r.y),f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`Q`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`T`:f=h(d);for(let e=0,a=f.length;e<a;e+=2){let a=m(n.x,r.x),o=m(n.y,r.y);t.quadraticCurveTo(a,o,f[e+0],f[e+1]),r.x=a,r.y=o,n.x=f[e+0],n.y=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`A`:f=h(d,[3,4],7);for(let e=0,o=f.length;e<o;e+=7){if(f[e+5]==n.x&&f[e+6]==n.y)continue;let o=n.clone();n.x=f[e+5],n.y=f[e+6],r.x=n.x,r.y=n.y,a(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],o,n),e===0&&s===!0&&i.copy(n)}break;case`m`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`h`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.x+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`v`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.y+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`l`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`c`:f=h(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3],n.x+f[e+4],n.y+f[e+5]),r.x=n.x+f[e+2],r.y=n.y+f[e+3],n.x+=f[e+4],n.y+=f[e+5],e===0&&s===!0&&i.copy(n);break;case`s`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(m(n.x,r.x),m(n.y,r.y),n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`q`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`t`:f=h(d);for(let e=0,a=f.length;e<a;e+=2){let a=m(n.x,r.x),o=m(n.y,r.y);t.quadraticCurveTo(a,o,n.x+f[e+0],n.y+f[e+1]),r.x=a,r.y=o,n.x+=f[e+0],n.y+=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`a`:f=h(d,[3,4],7);for(let e=0,o=f.length;e<o;e+=7){if(f[e+5]==0&&f[e+6]==0)continue;let o=n.clone();n.x+=f[e+5],n.y+=f[e+6],r.x=n.x,r.y=n.y,a(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],o,n),e===0&&s===!0&&i.copy(n)}break;case`Z`:case`z`:t.currentPath.autoClose=!0,t.currentPath.curves.length>0&&(n.copy(i),t.currentPath.currentPoint.copy(n),o=!0);break;default:console.warn(c)}s=!1}return t}function i(e){if(e.sheet&&e.sheet.cssRules&&e.sheet.cssRules.length)for(let t=0;t<e.sheet.cssRules.length;t++){let n=e.sheet.cssRules[t];if(n.type!==1)continue;let r=n.selectorText.split(/,/gm).filter(Boolean).map(e=>e.trim());for(let e=0;e<r.length;e++){let t=Object.fromEntries(Object.entries(n.style).filter(([,e])=>e!==``));k[r[e]]=Object.assign(k[r[e]]||{},t)}}}function a(e,t,n,r,i,a,s,c){if(t==0||n==0){e.lineTo(c.x,c.y);return}r=r*Math.PI/180,t=Math.abs(t),n=Math.abs(n);let l=(s.x-c.x)/2,u=(s.y-c.y)/2,d=Math.cos(r)*l+Math.sin(r)*u,f=-Math.sin(r)*l+Math.cos(r)*u,p=t*t,m=n*n,h=d*d,g=f*f,_=h/p+g/m;if(_>1){let e=Math.sqrt(_);t=e*t,n=e*n,p=t*t,m=n*n}let v=p*g+m*h,y=(p*m-v)/v,b=Math.sqrt(Math.max(0,y));i===a&&(b=-b);let x=b*t*f/n,S=-b*n*d/t,C=Math.cos(r)*x-Math.sin(r)*S+(s.x+c.x)/2,w=Math.sin(r)*x+Math.cos(r)*S+(s.y+c.y)/2,T=o(1,0,(d-x)/t,(f-S)/n),E=o((d-x)/t,(f-S)/n,(-d-x)/t,(-f-S)/n)%(Math.PI*2);e.currentPath.absellipse(C,w,t,n,T,T+E,a===0,r)}function o(e,t,n,r){let i=e*n+t*r,a=Math.sqrt(e*e+t*t)*Math.sqrt(n*n+r*r),o=Math.acos(Math.max(-1,Math.min(1,i/a)));return e*r-t*n<0&&(o=-o),o}function s(e){let t=v(e.getAttribute(`x`)||0),n=v(e.getAttribute(`y`)||0),r=v(e.getAttribute(`rx`)||e.getAttribute(`ry`)||0),i=v(e.getAttribute(`ry`)||e.getAttribute(`rx`)||0),a=v(e.getAttribute(`width`)),o=v(e.getAttribute(`height`)),s=.448084975506,c=new x;return c.moveTo(t+r,n),c.lineTo(t+a-r,n),(r!==0||i!==0)&&c.bezierCurveTo(t+a-r*s,n,t+a,n+i*s,t+a,n+i),c.lineTo(t+a,n+o-i),(r!==0||i!==0)&&c.bezierCurveTo(t+a,n+o-i*s,t+a-r*s,n+o,t+a-r,n+o),c.lineTo(t+r,n+o),(r!==0||i!==0)&&c.bezierCurveTo(t+r*s,n+o,t,n+o-i*s,t,n+o-i),c.lineTo(t,n+i),(r!==0||i!==0)&&c.bezierCurveTo(t,n+i*s,t+r*s,n,t+r,n),c}function c(e){function t(e,t,n){let a=v(t),o=v(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new x,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!0,r}function l(e){function t(e,t,n){let a=v(t),o=v(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new x,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!1,r}function u(e){let t=v(e.getAttribute(`cx`)||0),n=v(e.getAttribute(`cy`)||0),r=v(e.getAttribute(`r`)||0),i=new y;i.absarc(t,n,r,0,Math.PI*2);let a=new x;return a.subPaths.push(i),a}function d(e){let t=v(e.getAttribute(`cx`)||0),n=v(e.getAttribute(`cy`)||0),r=v(e.getAttribute(`rx`)||0),i=v(e.getAttribute(`ry`)||0),a=new y;a.absellipse(t,n,r,i,0,Math.PI*2);let o=new x;return o.subPaths.push(a),o}function f(e){let t=v(e.getAttribute(`x1`)||0),n=v(e.getAttribute(`y1`)||0),r=v(e.getAttribute(`x2`)||0),i=v(e.getAttribute(`y2`)||0),a=new x;return a.moveTo(t,n),a.lineTo(r,i),a.currentPath.autoClose=!1,a}function p(e,t){t=Object.assign({},t);let n={};if(e.hasAttribute(`class`)){let t=e.getAttribute(`class`).split(/\s/).filter(Boolean).map(e=>e.trim());for(let e=0;e<t.length;e++)n=Object.assign(n,k[`.`+t[e]])}e.hasAttribute(`id`)&&(n=Object.assign(n,k[`#`+e.getAttribute(`id`)]));function r(r,i,a){a===void 0&&(a=function(e){return e.startsWith(`url`)&&console.warn(`SVGLoader: url access in attributes is not implemented.`),e}),e.hasAttribute(r)&&(t[i]=a(e.getAttribute(r))),n[i]&&(t[i]=a(n[i])),e.style&&e.style[r]!==``&&(t[i]=a(e.style[r]))}function i(e){return Math.max(0,Math.min(1,v(e)))}function a(e){return Math.max(0,v(e))}return r(`fill`,`fill`),r(`fill-opacity`,`fillOpacity`,i),r(`fill-rule`,`fillRule`),r(`opacity`,`opacity`,i),r(`stroke`,`stroke`),r(`stroke-opacity`,`strokeOpacity`,i),r(`stroke-width`,`strokeWidth`,a),r(`stroke-linejoin`,`strokeLineJoin`),r(`stroke-linecap`,`strokeLineCap`),r(`stroke-miterlimit`,`strokeMiterLimit`,a),r(`visibility`,`visibility`),t}function m(e,t){return e-(t-e)}function h(e,t,n){if(typeof e!=`string`)throw TypeError(`Invalid input: `+typeof e);let r={SEPARATOR:/[ \t\r\n\,.\-+]/,WHITESPACE:/[ \t\r\n]/,DIGIT:/[\d]/,SIGN:/[-+]/,POINT:/\./,COMMA:/,/,EXP:/e/i,FLAGS:/[01]/},i=0,a=!0,o=``,s=``,c=[];function l(e,t,n){let r=SyntaxError(`Unexpected character "`+e+`" at index `+t+`.`);throw r.partial=n,r}function u(){o!==``&&(s===``?c.push(Number(o)):c.push(Number(o)*10**Number(s))),o=``,s=``}let d,f=e.length;for(let p=0;p<f;p++)if(d=e[p],Array.isArray(t)&&t.includes(c.length%n)&&r.FLAGS.test(d))i=1,o=d,u();else{if(i===0){if(r.WHITESPACE.test(d))continue;if(r.DIGIT.test(d)||r.SIGN.test(d)){i=1,o=d;continue}if(r.POINT.test(d)){i=2,o=d;continue}r.COMMA.test(d)&&(a&&l(d,p,c),a=!0)}if(i===1){if(r.DIGIT.test(d)){o+=d;continue}if(r.POINT.test(d)){o+=d,i=2;continue}if(r.EXP.test(d)){i=3;continue}r.SIGN.test(d)&&o.length===1&&r.SIGN.test(o[0])&&l(d,p,c)}if(i===2){if(r.DIGIT.test(d)){o+=d;continue}if(r.EXP.test(d)){i=3;continue}r.POINT.test(d)&&o[o.length-1]===`.`&&l(d,p,c)}if(i===3){if(r.DIGIT.test(d)){s+=d;continue}if(r.SIGN.test(d)){if(s===``){s+=d;continue}s.length===1&&r.SIGN.test(s)&&l(d,p,c)}}r.WHITESPACE.test(d)?(u(),i=0,a=!1):r.COMMA.test(d)?(u(),i=0,a=!0):r.SIGN.test(d)?(u(),i=1,o=d):r.POINT.test(d)?(u(),i=2,o=d):l(d,p,c)}return u(),c}let g=[`mm`,`cm`,`in`,`pt`,`pc`,`px`],_={mm:{mm:1,cm:.1,in:1/25.4,pt:72/25.4,pc:6/25.4,px:-1},cm:{mm:10,cm:1,in:1/2.54,pt:72/2.54,pc:6/2.54,px:-1},in:{mm:25.4,cm:2.54,in:1,pt:72,pc:6,px:-1},pt:{mm:25.4/72,cm:2.54/72,in:1/72,pt:1,pc:6/72,px:-1},pc:{mm:25.4/6,cm:2.54/6,in:1/6,pt:12,pc:1,px:-1},px:{px:1}};function v(e){let n=`px`;if(typeof e==`string`||e instanceof String)for(let t=0,r=g.length;t<r;t++){let r=g[t];if(e.endsWith(r)){n=r,e=e.substring(0,e.length-r.length);break}}let r;return n===`px`&&t.defaultUnit!==`px`?r=_.in[t.defaultUnit]/t.defaultDPI:(r=_[n][t.defaultUnit],r<0&&(r=_[n].in*t.defaultDPI)),r*parseFloat(e)}function b(e){if(!(e.hasAttribute(`transform`)||e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))))return null;let t=S(e);return A.length>0&&t.premultiply(A[A.length-1]),L.copy(t),A.push(t),t}function S(e){let t=new R,n=j;if(e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))){let n=v(e.getAttribute(`x`)||0),r=v(e.getAttribute(`y`)||0);t.translate(n,r)}if(e.hasAttribute(`transform`)){let r=e.getAttribute(`transform`).split(`)`);for(let e=r.length-1;e>=0;e--){let i=r[e].trim();if(i===``)continue;let a=i.indexOf(`(`),o=i.length;if(a>0&&a<o){let e=i.slice(0,a),t=h(i.slice(a+1));switch(n.identity(),e){case`translate`:if(t.length>=1){let e=t[0],r=0;t.length>=2&&(r=t[1]),n.translate(e,r)}break;case`rotate`:if(t.length>=1){let e=0,r=0,i=0;e=t[0]*Math.PI/180,t.length>=3&&(r=t[1],i=t[2]),M.makeTranslation(-r,-i),N.makeRotation(e),P.multiplyMatrices(N,M),M.makeTranslation(r,i),n.multiplyMatrices(M,P)}break;case`scale`:if(t.length>=1){let e=t[0],r=e;t.length>=2&&(r=t[1]),n.scale(e,r)}break;case`skewX`:t.length===1&&n.set(1,Math.tan(t[0]*Math.PI/180),0,0,1,0,0,0,1);break;case`skewY`:t.length===1&&n.set(1,0,0,Math.tan(t[0]*Math.PI/180),1,0,0,0,1);break;case`matrix`:t.length===6&&n.set(t[0],t[2],t[4],t[1],t[3],t[5],0,0,1)}}t.premultiply(n)}}return t}function C(e,t){function n(e){I.set(e.x,e.y,1).applyMatrix3(t),e.set(I.x,I.y)}function r(e){let n=e.xRadius,r=e.yRadius,i=Math.cos(e.aRotation),a=Math.sin(e.aRotation),o=new W(n*i,n*a,0),s=new W(-r*a,r*i,0),c=o.applyMatrix3(t),l=s.applyMatrix3(t),u=j.set(c.x,l.x,0,c.y,l.y,0,0,0,1),d=M.copy(u).invert(),f=N.copy(d).transpose().multiply(d).elements,p=ee(f[0],f[1],f[4]),m=Math.sqrt(p.rt1),h=Math.sqrt(p.rt2);if(e.xRadius=1/m,e.yRadius=1/h,e.aRotation=Math.atan2(p.sn,p.cs),!((e.aEndAngle-e.aStartAngle)%(2*Math.PI)<2**-52)){let n=M.set(m,0,0,0,h,0,0,0,1),r=N.set(p.cs,p.sn,0,-p.sn,p.cs,0,0,0,1),i=n.multiply(r).multiply(u),a=e=>{let{x:t,y:n}=new W(Math.cos(e),Math.sin(e),0).applyMatrix3(i);return Math.atan2(n,t)};e.aStartAngle=a(e.aStartAngle),e.aEndAngle=a(e.aEndAngle),w(t)&&(e.aClockwise=!e.aClockwise)}}function i(e){let n=E(t),r=D(t);e.xRadius*=n,e.yRadius*=r;let i=n>2**-52?Math.atan2(t.elements[1],t.elements[0]):Math.atan2(-t.elements[3],t.elements[4]);e.aRotation+=i,w(t)&&(e.aStartAngle*=-1,e.aEndAngle*=-1,e.aClockwise=!e.aClockwise)}let a=e.subPaths;for(let e=0,o=a.length;e<o;e++){let o=a[e].curves;for(let e=0;e<o.length;e++){let a=o[e];a.isLineCurve?(n(a.v1),n(a.v2)):a.isCubicBezierCurve?(n(a.v0),n(a.v1),n(a.v2),n(a.v3)):a.isQuadraticBezierCurve?(n(a.v0),n(a.v1),n(a.v2)):a.isEllipseCurve&&(F.set(a.aX,a.aY),n(F),a.aX=F.x,a.aY=F.y,T(t)?r(a):i(a))}}}function w(e){let t=e.elements;return t[0]*t[4]-t[1]*t[3]<0}function T(e){let t=e.elements,n=t[0]*t[3]+t[1]*t[4];if(n===0)return!1;let r=E(e),i=D(e);return Math.abs(n/(r*i))>2**-52}function E(e){let t=e.elements;return Math.sqrt(t[0]*t[0]+t[1]*t[1])}function D(e){let t=e.elements;return Math.sqrt(t[3]*t[3]+t[4]*t[4])}function ee(e,t,n){let r,i,a,o,s,c=e+n,l=e-n,u=Math.sqrt(l*l+4*t*t);return c>0?(r=.5*(c+u),s=1/r,i=e*s*n-t*s*t):c<0?i=.5*(c-u):(r=.5*u,i=-.5*u),a=l>0?l+u:l-u,Math.abs(a)>2*Math.abs(t)?(s=-2*t/a,o=1/Math.sqrt(1+s*s),a=s*o):Math.abs(t)===0?(a=1,o=0):(s=-.5*a/t,a=1/Math.sqrt(1+s*s),o=s*a),l>0&&(s=a,a=-o,o=s),{rt1:r,rt2:i,cs:a,sn:o}}let O=[],k={},A=[],j=new R,M=new R,N=new R,P=new R,F=new H,I=new W,L=new R,z=new DOMParser().parseFromString(e,`image/svg+xml`);return n(z.documentElement,{fill:`#000`,fillOpacity:1,strokeOpacity:1,strokeWidth:1,strokeLineJoin:`miter`,strokeLineCap:`butt`,strokeMiterLimit:4}),{paths:O,xml:z.documentElement}}static createShapes(e){let t=999999999,r={ORIGIN:0,DESTINATION:1,BETWEEN:2,LEFT:3,RIGHT:4,BEHIND:5,BEYOND:6},i={loc:r.ORIGIN,t:0};function o(e,t,n,a){let o=e.x,c=t.x,l=n.x,u=a.x,d=e.y,f=t.y,p=n.y,m=a.y,h=(u-l)*(d-p)-(m-p)*(o-l),g=(c-o)*(d-p)-(f-d)*(o-l),_=(m-p)*(c-o)-(u-l)*(f-d),v=h/_,y=g/_;if(_===0&&h!==0||v<=0||v>=1||y<0||y>1)return null;if(h===0&&_===0){for(let l=0;l<2;l++){if(s(l===0?n:a,e,t),i.loc==r.ORIGIN){let e=l===0?n:a;return{x:e.x,y:e.y,t:i.t}}if(i.loc==r.BETWEEN)return{x:+(o+i.t*(c-o)).toPrecision(10),y:+(d+i.t*(f-d)).toPrecision(10),t:i.t}}return null}for(let o=0;o<2;o++)if(s(o===0?n:a,e,t),i.loc==r.ORIGIN){let e=o===0?n:a;return{x:e.x,y:e.y,t:i.t}}return{x:+(o+v*(c-o)).toPrecision(10),y:+(d+v*(f-d)).toPrecision(10),t:v}}function s(e,t,n){let a=n.x-t.x,o=n.y-t.y,s=e.x-t.x,c=e.y-t.y,l=a*c-s*o;if(e.x===t.x&&e.y===t.y){i.loc=r.ORIGIN,i.t=0;return}if(e.x===n.x&&e.y===n.y){i.loc=r.DESTINATION,i.t=1;return}if(l<-(2**-52)){i.loc=r.LEFT;return}if(l>2**-52){i.loc=r.RIGHT;return}if(a*s<0||o*c<0){i.loc=r.BEHIND;return}if(Math.sqrt(a*a+o*o)<Math.sqrt(s*s+c*c)){i.loc=r.BEYOND;return}let u;u=a===0?c/o:s/a,i.loc=r.BETWEEN,i.t=u}function c(e,t){let n=[],r=[];for(let i=1;i<e.length;i++){let a=e[i-1],s=e[i];for(let e=1;e<t.length;e++){let i=o(a,s,t[e-1],t[e]);i!==null&&n.find(e=>e.t<=i.t+2**-52&&e.t>=i.t-2**-52)===void 0&&(n.push(i),r.push(new H(i.x,i.y)))}}return r}function l(e,t,n){let r=new H;t.getCenter(r);let i=[];return n.forEach(t=>{t.boundingBox.containsPoint(r)&&c(e,t.points).forEach(e=>{i.push({identifier:t.identifier,isCW:t.isCW,point:e})})}),i.sort((e,t)=>e.point.x-t.point.x),i}function u(e,t,n,r,i){(i==null||i===``)&&(i=`nonzero`);let a=new H;e.boundingBox.getCenter(a);let o=l([new H(n,a.y),new H(r,a.y)],e.boundingBox,t);o.sort((e,t)=>e.point.x-t.point.x);let s=[],c=[];o.forEach(t=>{t.identifier===e.identifier?s.push(t):c.push(t)});let u=s[0].point.x,d=[],f=0;for(;f<c.length&&c[f].point.x<u;)d.length>0&&d[d.length-1]===c[f].identifier?d.pop():d.push(c[f].identifier),f++;if(d.push(e.identifier),i===`evenodd`){let t=d.length%2==0,n=d[d.length-2];return{identifier:e.identifier,isHole:t,for:n}}if(i===`nonzero`){let n=!0,r=null,i=null;for(let e=0;e<d.length;e++){let a=d[e];n?(i=t[a].isCW,n=!1,r=a):i!==t[a].isCW&&(i=t[a].isCW,n=!0)}return{identifier:e.identifier,isHole:n,for:r}}console.warn(`fill-rule: "`+i+`" is currently not implemented.`)}let d=t,f=-999999999,p=e.subPaths.map(e=>{let n=e.getPoints(),r=-999999999,i=t,o=-999999999,s=t;for(let e=0;e<n.length;e++){let t=n[e];t.y>r&&(r=t.y),t.y<i&&(i=t.y),t.x>o&&(o=t.x),t.x<s&&(s=t.x)}return f<=o&&(f=o+1),d>=s&&(d=s-1),{curves:e.curves,points:n,isCW:a.isClockWise(n),identifier:-1,boundingBox:new k(new H(s,i),new H(o,r))}});p=p.filter(e=>e.points.length>1);for(let e=0;e<p.length;e++)p[e].identifier=e;let m=p.map(t=>u(t,p,d,f,e.userData?e.userData.style.fillRule:void 0)),h=[];return p.forEach(e=>{if(!m[e.identifier].isHole){let t=new n;t.curves=e.curves,m.filter(t=>t.isHole&&t.for===e.identifier).forEach(e=>{let n=p[e.identifier],r=new y;r.curves=n.curves,t.holes.push(r)}),h.push(t)}}),h}static getStrokeStyle(e,t,n,r,i){return e=e===void 0?1:e,t=t===void 0?`#000`:t,n=n===void 0?`miter`:n,r=r===void 0?`butt`:r,i=i===void 0?4:i,{strokeColor:t,strokeWidth:e,strokeLineJoin:n,strokeLineCap:r,strokeMiterLimit:i}}static pointsToStroke(n,r,i,a){let o=[],s=[],c=[];if(e.pointsToStrokeWithBuffers(n,r,i,a,o,s,c)===0)return null;let l=new N;return l.setAttribute(`position`,new t(o,3)),l.setAttribute(`normal`,new t(s,3)),l.setAttribute(`uv`,new t(c,2)),l}static pointsToStrokeWithBuffers(e,t,n,r,i,a,o,s){let c=new H,l=new H,u=new H,d=new H,f=new H,p=new H,m=new H,h=new H,g=new H,_=new H,v=new H,y=new H,b=new H,x=new H,S=new H,C=new H,w=new H;n=n===void 0?12:n,r=r===void 0?.001:r,s=s===void 0?0:s,e=ae(e);let T=e.length;if(T<2)return 0;let E=e[0].equals(e[T-1]),D,ee=e[0],O,k=t.strokeWidth/2,A=1/(T-1),j=0,M,N,P,F,I=!1,L=0,R=s*3,z=s*2;B(e[0],e[1],c).multiplyScalar(k),h.copy(e[0]).sub(c),g.copy(e[0]).add(c),_.copy(h),v.copy(g);for(let n=1;n<T;n++){D=e[n],O=n===T-1?E?e[1]:void 0:e[n+1];let r=c;if(B(ee,D,r),u.copy(r).multiplyScalar(k),y.copy(D).sub(u),b.copy(D).add(u),M=j+A,N=!1,O!==void 0){B(D,O,l),u.copy(l).multiplyScalar(k),x.copy(D).sub(u),S.copy(D).add(u),P=!0,u.subVectors(O,ee),r.dot(u)<0&&(P=!1),n===1&&(I=P),u.subVectors(O,D),u.normalize();let e=Math.abs(r.dot(u));if(e>2**-52){let n=k/e;u.multiplyScalar(-n),d.subVectors(D,ee),f.copy(d).setLength(n).add(u),C.copy(f).negate();let r=f.length(),i=d.length();d.divideScalar(i),p.subVectors(O,D);let a=p.length();switch(p.divideScalar(a),d.dot(C)<i&&p.dot(C)<a&&(N=!0),w.copy(f).add(D),C.add(D),F=!1,N?P?(S.copy(C),b.copy(C)):(x.copy(C),y.copy(C)):ne(),t.strokeLineJoin){case`bevel`:re(P,N,M);break;case`round`:ie(P,N),P?te(D,y,x,M,0):te(D,S,b,M,1);break;default:let e=k*t.strokeMiterLimit/r;if(e<1){if(t.strokeLineJoin!==`miter-clip`){re(P,N,M);break}ie(P,N),P?(p.subVectors(w,y).multiplyScalar(e).add(y),m.subVectors(w,x).multiplyScalar(e).add(x),V(y,M,0),V(p,M,0),V(D,M,.5),V(D,M,.5),V(p,M,0),V(m,M,0),V(D,M,.5),V(m,M,0),V(x,M,0)):(p.subVectors(w,b).multiplyScalar(e).add(b),m.subVectors(w,S).multiplyScalar(e).add(S),V(b,M,1),V(p,M,1),V(D,M,.5),V(D,M,.5),V(p,M,1),V(m,M,1),V(D,M,.5),V(m,M,1),V(S,M,1))}else N?(P?(V(g,j,1),V(h,j,0),V(w,M,0),V(g,j,1),V(w,M,0),V(C,M,1)):(V(g,j,1),V(h,j,0),V(w,M,1),V(h,j,0),V(C,M,0),V(w,M,1)),P?x.copy(w):S.copy(w)):P?(V(y,M,0),V(w,M,0),V(D,M,.5),V(D,M,.5),V(w,M,0),V(x,M,0)):(V(b,M,1),V(w,M,1),V(D,M,.5),V(D,M,.5),V(w,M,1),V(S,M,1)),F=!0}}else ne()}else ne();!E&&n===T-1&&U(e[0],_,v,P,!0,j),j=M,ee=D,h.copy(x),g.copy(S)}if(!E)U(D,y,b,P,!1,M);else if(N&&i){let e=w,t=C;I!==P&&(e=C,t=w),P?(F||I)&&(t.toArray(i,0),t.toArray(i,9),F&&e.toArray(i,3)):(F||!I)&&(t.toArray(i,3),t.toArray(i,9),F&&e.toArray(i,0))}return L;function B(e,t,n){return n.subVectors(t,e),n.set(-n.y,n.x).normalize()}function V(e,t,n){i&&(i[R]=e.x,i[R+1]=e.y,i[R+2]=0,a&&(a[R]=0,a[R+1]=0,a[R+2]=1),R+=3,o&&(o[z]=t,o[z+1]=n,z+=2)),L+=3}function te(e,t,r,i,a){c.copy(t).sub(e).normalize(),l.copy(r).sub(e).normalize();let o=Math.PI,s=c.dot(l);Math.abs(s)<1&&(o=Math.abs(Math.acos(s))),o/=n,u.copy(t);for(let t=0,r=n-1;t<r;t++)d.copy(u).rotateAround(e,o),V(u,i,a),V(d,i,a),V(e,i,.5),u.copy(d);V(d,i,a),V(r,i,a),V(e,i,.5)}function ne(){V(g,j,1),V(h,j,0),V(y,M,0),V(g,j,1),V(y,M,0),V(b,M,1)}function re(e,t,n){t?e?(V(g,j,1),V(h,j,0),V(y,M,0),V(g,j,1),V(y,M,0),V(C,M,1),V(y,n,0),V(x,n,0),V(C,n,.5)):(V(g,j,1),V(h,j,0),V(b,M,1),V(h,j,0),V(C,M,0),V(b,M,1),V(b,n,1),V(C,n,0),V(S,n,1)):e?(V(y,n,0),V(x,n,0),V(D,n,.5)):(V(b,n,1),V(S,n,0),V(D,n,.5))}function ie(e,t){t&&(e?(V(g,j,1),V(h,j,0),V(y,M,0),V(g,j,1),V(y,M,0),V(C,M,1),V(y,j,0),V(D,M,.5),V(C,M,1),V(D,M,.5),V(x,j,0),V(C,M,1)):(V(g,j,1),V(h,j,0),V(b,M,1),V(h,j,0),V(C,M,0),V(b,M,1),V(b,j,1),V(C,M,0),V(D,M,.5),V(D,M,.5),V(C,M,0),V(S,j,1)))}function U(e,n,r,a,s,f){switch(t.strokeLineCap){case`round`:s?te(e,r,n,f,.5):te(e,n,r,f,.5);break;case`square`:if(s)c.subVectors(n,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e),a?(u.toArray(i,3),d.toArray(i,0),d.toArray(i,9)):(u.toArray(i,3),o[7]===1?d.toArray(i,9):u.toArray(i,9),d.toArray(i,0));else{c.subVectors(r,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e);let t=i.length;a?(u.toArray(i,t-3),d.toArray(i,t-6),d.toArray(i,t-12)):(d.toArray(i,t-6),u.toArray(i,t-3),d.toArray(i,t-12))}}}function ae(e){let t=!1;for(let n=1,i=e.length-1;n<i;n++)if(e[n].distanceTo(e[n+1])<r){t=!0;break}if(!t)return e;let n=[];n.push(e[0]);for(let t=1,i=e.length-1;t<i;t++)e[t].distanceTo(e[t+1])>=r&&n.push(e[t]);return n.push(e[e.length-1]),n}}};async function Ye(t,r,i){let a=new c;a.rotation.y=-Math.PI/2,a.position.set(1.55,0,0),t.add(a);let l={},u=new Map;function d(e){return typeof e==`number`?(u.has(e)||u.set(e,new P({color:e,roughness:.65})),u.get(e)):e}let m=e=>new oe({color:e});function h(e,t,n,r,i,a){let o=new re(t,d(n));return e.add(o),o.position.set(r,i,a),o}function g(e,t,n,i,a,o,s,c,l=0){return h(e,l?new Ue(o,s,c,r?1:2,l):new le(o,s,c),t,n,i,a)}function _(e,t,n,i,a,o,s,c=!1){let l=h(e,new ee(o,o,s,r?20:36),t,n,i,a);return c&&(l.rotation.x=Math.PI/2),l}function v(e,t,n,i=.003){let a=new te(n.map(e=>new W(...e)));return h(e,new ce(a,r?16:36,i,r?5:9,!1),t,0,0,0)}function x(e,t,n,r,i){let a=new c;return t.add(a),a.position.set(n,r,i),e&&(a.userData.id=e,l[e]=a),a}function T(e,t){let n=document.createElement(`canvas`);n.width=e,n.height=t;let i=n.getContext(`2d`),a=new ie(n);return a.colorSpace=o,a.anisotropy=r?1:4,{ctx:i,map:a,material:new oe({map:a})}}let E=855571,D=2960691,k=0xc31b10,A=new P({color:0xb8b3a5,metalness:.43,roughness:.24}),j=m(0xff673a),M=m(6328063),N=m(7339909),F=x(`lamp`,a,.29,.12,-.33),I=x(`bag`,t,-.54,-.453,-1.628);g(I,1974315,0,0,0,.265,.432,.197,.069),g(I,2763316,0,-.066,.099,.216,.177,.084,.036),v(I,1249818,[[-.067,.181,0],[-.049,.267,0],[.05,.267,0],[.067,.18,0]],.012),g(I,0x9a6e42,0,-.013,.142,.066,.028,.01);let L=x(`desk`,a,0,0,0);g(L,new P({color:1052692,roughness:.32,metalness:.18}),0,0,0,1.57,.04,.68,.007),g(L,E,0,.16,-.22,1.49,.025,.21,.005);for(let e of[-.694,.694])g(L,E,e,-.37,0,.06,.74,.57),g(L,E,e*.84,.09,-.22,.066,.15,.17);g(L,E,0,.09,-.23,.22,.14,.12);let R=x(`key`,L,0,-.086,.16);g(R,1775905,0,-.026,0,1.32,.022,.34,.005),g(R,E,0,.001,0,.446,.024,.15,.009),g(R,k,0,.001,.076,.435,.009,.002);let z=x(``,R,-.547,-.011,.036);z.rotation.y=-.23,g(z,E,0,0,0,.043,.012,.091,.005);for(let e=0;e<15;e++)_(z,e===0?k:e%2?D:0xbdb7b7,(e%3-1)*.012,.006,Math.floor(e/3)*.016-.032,.0037,.002);for(let e=0;e<2;e++){let t=x(``,R,.499+e*.08,.001,.079-e*.031);t.rotation.y=e?.017:-.17,g(t,e?0xe2dacb:9801573,0,0,0,.076,.026,.13,.002),g(t,0xf5ebdf,0,-.003,.002,.077,.016,.131)}let B=x(`mouse`,R,.357,.01,.015);h(B,new s(.041,20,14),D,0,.01,0).scale.set(.92,.63,1.42),_(B,A,0,.032,-.02,.013,.008).rotation.z=1.57;for(let e of[-1,1])v(B,1381914,[[e*.005,.035,-.007],[e*.009,.032,-.026],[e*.009,.023,-.046],[e*.011,.009,-.057]],74e-5),g(B,E,e*.031,.016,-.016,.005,.009,.021,.002);_(B,D,-.031,.02,.006,.008,.014).rotation.x=1.571;let V=x(`mac`,L,-.435,.036,.093);V.rotation.y=.148,g(V,A,0,0,0,.325,.016,.228,.008);let U=x(``,V,0,.009,-.106);U.rotation.x=-.19,g(U,E,0,.105,0,.325,.213,.008,.004),g(V,8947338,0,.009,.064,.148,.002,.081,.003);function se(e,t,n,r){for(let i=0;i<n;i++)for(let a=0;a<t;a++)g(e,n===20&&a===t-1&&i>4&&i<10?k:E,(i-n/2+.5)*r,.014,(a-t/2+.5)*r,r*.86,.011,r*.84),g(e,a===2&&n===20?M:0xd9d8e0,(i-n/2+.5)*r,.02,(a-t/2+.5)*r,r*.2,7e-4,.001)}se(x(``,V,0,-.004,-.04),6,16,.0186),se(R,6,20,.021);let G=x(`monitor`,L,0,.46,-.156);function K(e){let t=e.getAttribute(`position`),n=1.8;for(let e=0;e<t.count;e++){let r=t.getX(e);t.setZ(e,t.getZ(e)+n-Math.sqrt(n*n-r*r))}return e.computeVertexNormals(),e}h(G,K(new le(.627,.358,.026,40,1,1)),E,0,0,0),h(G,K(new le(.623,.008,.003,32,1,1)),1579035,0,-.174,.014),_(G,N,.29,-.174,.041,85e-5,.0015,!0),g(G,E,0,-.185,-.028,.036,.195,.037);for(let e of[-1,1])g(G,D,.072*e,-.281,-.017,.17,.008,.032).rotation.y=-.23*e;let J=T(710,425),de=T(1e3,556);g(U,J.material,0,.107,.005,.311,.189,.002),h(G,K(new q(.608,.336,48,1)),de.material,0,.002,.0139);for(let e of[-.148,.148])for(let t=0;t<38;t++)g(V,4474186,e,.009,-.092+t*.00262,.009,4e-4,89e-5);g(U,E,0,.2,.006,.034,.007,.001),_(U,2697794,0,.2,.007,.0013,9e-4,!0);function fe(e,t){for(let[n,r,i]of[[J,e,0],[de,t,1]]){let e=n.ctx,t=e.canvas.width,a=e.canvas.height;e.fillStyle=i?`#15131c`:`#0a1427`,e.fillRect(0,0,t,a),e.fillStyle=`#b9baca`,e.font=`20px monospace`,e.fillText(`CM   /   0`+(i+1),32,48),e.fillText(r.slice(0,36),32,a-36),e.strokeStyle=i?`#ff6e3c`:`#699eff`,e.lineWidth=2;for(let n=0;n<124;n++){if(e.beginPath(),i){let t=8+Math.abs(Math.sin(n*.22)*Math.cos(n*.072))*100+Math.cos(n*n)*12;e.moveTo(n*7+69,a/2-t),e.lineTo(n*7+69,a/2+t)}else e.ellipse(t/2,a/2,112,Math.abs(105*Math.sin(n/15)),n*.072,0,Math.PI*2);e.stroke()}n.map.needsUpdate=!0}}fe(`ARCHIVE`,`FILO DI RITORNO    /    080`);let pe=x(`adam`,L,.588,.359,-.219),he=[],_e=new P({color:2105638,roughness:.72,side:2}),ve=new P({color:1315864,roughness:.44,side:2}),ye=new P({color:0xc89650,roughness:.39,metalness:.51}),be=m(131588),Y=T(512,64);Y.ctx.textAlign=`center`,Y.ctx.fillStyle=`#cecabb`,Y.ctx.font=`600 42px sans-serif`,Y.ctx.fillText(`ADAM AUDIO`,256,46),Y.material.alphaTest=.4;for(let t of[-1,1]){let i=x(``,pe,.588*(t-1),0,0);i.rotation.y=-t*.2,g(i,E,0,0,-.021,.207,.344,.165,.006);let a=new n;a.moveTo(-.103,-.169),a.lineTo(.103,-.169),a.lineTo(.103,.14),a.lineTo(.074,.17),a.lineTo(-.074,.17),a.lineTo(-.103,.14),a.closePath();let o=new y;o.absarc(0,-.036,.084,0,Math.PI*2),a.holes.push(o);function s(e,t,n,r){let o=new y;o.moveTo(e-n,t-r),o.lineTo(e+n,t-r),o.lineTo(e+n,t+r),o.lineTo(e-n,t+r),o.closePath(),a.holes.push(o),g(i,be,e,t,.063,2*n,2*r,.002)}s(0,.098,.053,.031);for(let e of[-1,1])s(.049*e,-.145,.037,.011);h(i,new f(a,{depth:.038,curveSegments:r?10:17,bevelSegments:2,bevelSize:.003,bevelThickness:.003}),1381914,0,0,.063);function c(e,t,n){let a=new S(e.map(([e,t])=>new H(e,t)),r?40:76).rotateX(Math.PI/2);return h(i,a,t,0,-.036,n)}he.push(c([[0,.018],[.012,.017],[.02,.014],[.027,.007],[.031,.003],[.035,.004],[.045,.012],[.057,.022],[.067,.029],[.069,.03]],_e,.073)),c([[.066,-.002],[.068,.003],[.071,.006],[.074,.0065],[.077,.004],[.079,.001],[.082,0],[.085,.002],[.089,0]],ve,.104),h(i,new e(.09,.0014,6,56),E,0,-.036,.104);for(let e=0;e<8;e++){let t=e*Math.PI/4+.195;_(i,D,Math.sin(t)*.087,-.036+.087*Math.cos(t),.105,.0017,.001,!0)}for(let e=0;e<7;e++){let t=.078+e*.0066;g(i,ye,0,t,.089,.036,.0043,.002).rotation.x=.74,g(i,6570784,0,t+.002,.087,.036,.0025,.001).rotation.x=-.65}for(let e of[-1,1])g(i,723727,.038*e,.098,.091,.004,.061,.041).rotation.y=-e*1.04,g(i,1184538,0,.098+.027*e,.091,.098,.003,.022).rotation.x=e*.42,g(i,197380,.049*e,-.154,.088,.072,.002,.033).rotation.x=-.14;h(i,new q(.087,.011),Y.material,0,.054,.1045),_(i,N,0,.145,.105,.0025,.005,!0)}let X=x(`volt`,L,.015,.052,.054);g(X,A,0,0,0,.293,.059,.191,.006),g(X,5854551,0,.03,0,.276,.004,.17);let xe=[];for(let e=0;e<5;e++){let t=e===4?.071:e*.04-.11,n=e===4?.028:.014,r=x(``,X,t,.04,0);_(r,D,0,0,0,n,.024),g(r,0xe3e0d9,0,.0125,-n*.55,.0016,.001,.012),xe.push(r),_(X,E,t,-.002,.097,.012,.008,!0)}let Se=[];for(let e=0;e<8;e++)Se.push(g(X,e<5?N:j,.119,.034,.054-e*.014,.008,.002,.006));let Z=x(`push`,L,.435,.048,.045);Z.rotation.y=-.08,g(Z,E,0,0,0,.385,.052,.326,.012),g(Z,1119516,0,.027,-.094,.268,.002,.041);for(let e=0;e<9;e++)_(Z,D,e*.034-.133,.037,-.14,.011,.024);let Ce=[],we=[m(0xd0d5f3),m(5392218),m(0xff865b),m(6524415)];for(let e=0;e<64;e++){let t=g(Z,we[e%7==0?2:e%3==0?3:0],(e%8-3.5)*.032,.029,Math.floor(e/8)*.026-.052,.029,.006,.023,.002);t.userData.pad=e+1,Ce.push(t)}for(let e=0;e<8;e++)g(Z,e%2?D:M,-.162,.028,.13-e*.035,.024,.003,.012);let Te=x(`mic`,L,.338,.202,-.088);g(Te,E,0,-.021,-.054,.05,.016,.095,.005),g(Te,E,0,-.058,-.017,.044,.086,.013,.004),g(Te,D,0,-.101,-.051,.045,.009,.08,.002),_(Te,D,0,-.087,-.065,.005,.081),_(Te,E,0,-.061,-.065,.019,.005),_(Te,A,0,-.131,-.065,.007,.072).rotation.z=1.57;let Ee=x(``,Te,0,0,0),Q=(e,t,n)=>{e.rotation.z=n,g(e,E,0,t*.5,0,.053,t,.041,.01),v(e,k,[[.031,0,.015],[.035,t*.47,.019],[.026,t,.017]],.0036);for(let n of[.12,.76,.93])g(e,1973797,.004,t*n,.002,.07,.009,.051,.003);v(e,k,[[.026,t,.017],[.02,t+.025,.018],[-.008,t+.036,.018],[-.035,t+.012,.018]],.0036),_(e,D,0,0,0,.038,.06,!0),_(e,A,0,0,.03,.008,.008,!0)};Q(Ee,.45,-.295);let De=x(``,Ee,0,.45,0);Q(De,.402,1.48);let $=x(``,De,0,.402,0);$.rotation.z=.19,$.rotation.x=.39,_($,D,0,.085,0,.036,.165),_($,E,0,.144,0,.038,.073),h($,new e(.069,.003,8,30),E,0,.093,0).rotation.x=Math.PI/2;for(let e of[-1,1])v($,E,[[.06*e,.09,0],[.043*e,.04,0],[.072*e,.025,0],[.052*e,.17,0],[.015*e,.205,0]],.003);_($,new P({color:1052950,roughness:.99,opacity:.83,transparent:!0,side:2}),0,.211,.008,.081,.002),h($,new e(.081,.003,8,56),E,0,.211,.008).rotation.x=1.57;for(let e=0;e<20;e++){let t=e*Math.PI/10;_($,E,Math.cos(t)*.038,.144,Math.sin(t)*.038,57e-5,.071)}_($,D,0,.182,0,.038,.002),v($,k,[[0,-.037,.018],[.002,.008,.022],[0,.029,.006],[0,.045,0]],.0036),_($,E,0,.006,0,.011,.037);let Oe=(e,t,n=.0035)=>{let i=new te(t.map(e=>new W(...e))),a=t.length*(r?5:9),o=i.getPoints(a).map(e=>(e.y=Math.max(e.y,-.744+n),e.z=Math.max(e.z,-.37),e));h(L,new ce(new te(o),a,n,r?5:8),e,0,0,0)};Oe(k,[[.341,.212,-.069],[.315,.166,-.077],[.32,.08,-.28],[.28,.032,-.354],[.28,-.04,-.36],[.25,-.32,-.32],[.26,-.59,-.19],[.325,-.727,-.12],[.48,-.738,-.1],[.51,-.738,.08],[.439,-.738,.189],[.28,-.738,.12],[.39,-.737,-.1],[.52,-.72,-.16],[.441,-.735,-.285],[.242,-.738,-.306],[.118,-.72,-.19],[-.018,-.68,-.18],[-.064,-.38,-.333],[-.061,-.076,-.355],[-.071,.012,-.359],[-.079,.054,-.281],[-.106,.037,-.162],[-.122,.05,-.045]],.0042),Oe(E,[[-.58,.29,-.315],[-.534,.18,-.34],[-.485,.073,-.357],[-.451,-.095,-.36],[-.427,-.448,-.287],[-.367,-.703,-.21],[-.251,-.736,-.18],[-.204,-.701,-.137],[-.093,-.584,-.179],[-.047,-.63,-.173],[-.047,-.656,-.165]],.004),Oe(E,[[.588,.29,-.314],[.61,.12,-.362],[.55,.006,-.36],[.58,-.275,-.32],[.537,-.604,-.18],[.468,-.721,-.105],[.318,-.716,-.106],[.243,-.578,-.146],[.193,-.625,-.18],[.189,-.656,-.191]],.0041),Oe(E,[[0,.384,-.25],[.03,.22,-.336],[-.009,.12,-.361],[.017,-.02,-.358],[.014,-.35,-.34],[-.03,-.713,-.284],[-.167,-.729,-.254],[-.246,-.729,-.192],[-.236,-.728,-.079],[-.19,-.724,-.17],[-.24,-.695,-.233],[-.25,-.635,-.216],[-.214,-.623,-.165],[-.159,-.656,-.165]]),Oe(0xd0cec5,[[-.515,.037,-.003],[-.656,.032,.016],[-.783,.025,.201],[-.796,-.032,.22],[-.808,-.665,.235],[-.724,-.73,.385],[-.439,-.727,.315],[-.413,-.715,.218],[-.254,-.729,.238],[-.177,-.736,.08],[-.066,-.667,.06],[.01,-.527,-.061],[.084,-.605,-.168],[.077,-.656,-.191]],.0033),Oe(E,[[.105,-.72,-.191],[.295,-.739,-.215],[.322,-.715,-.335],[.481,-.727,-.356],[.705,-.735,-.315],[.897,-.738,-.268],[1.015,-.723,-.341],[1.03,-.53,-.393]],.005),Oe(E,[[-.131,-.72,-.165],[-.26,-.739,-.161],[-.385,-.731,-.265],[-.621,-.736,-.333],[-.831,-.739,-.18],[-1.11,-.72,-.233],[-1.145,-.482,-.382]],.0045);for(let[e,t]of[[`aiaiai`,-.302],[`ath`,-.153]]){let n=x(e,L,t,.21,-.184);n.rotation.x=-.84,v(n,E,[[-.052,.008,0],[-.055,.084,0],[0,.126,0],[.055,.084,0],[.052,.008,0]],.008);for(let t of[-1,1])_(n,e===`ath`?D:E,t*.047,0,0,.046,.032).rotation.z=1.57,_(n,E,t*.031,0,0,.043,.018).rotation.z=1.57}let ke=x(`buds`,L,.019,.19,-.144);g(ke,0xf5f2eb,0,0,0,.062,.032,.039,.014),_(ke,9868678,0,.001,.02,9e-4,.001,!0),g(ke,E,0,-.009,.019,.009,.002,.001,55e-5);let Ae=g(ke,0xe9e9ee,0,.015,-.004,.062,.014,.036,.006),je=x(`phone`,L,-.205,.031,.18);g(je,D,0,0,0,.078,.016,.158,.007);for(let e of[-.045,-.024])g(je,E,-.04,.002,e,.003,.004,.014,.0013);g(je,E,.04,.002,-.029,.003,.004,.021,.0013),g(je,E,0,0,.08,.012,.004,.001,75e-5);let Me=g(je,E,0,.008,0,.071,.002,.148,.002);g(je,E,0,.0092,-.064,.023,.001,.006,.001),_(je,2040626,.008,.01,-.064,.0017,7e-4);let Ne=x(`tape`,L,-.087,.0566,.242);g(Ne,0x9998a3,0,0,0,.111,.073,.018,.005),g(Ne,1513242,0,.003,0,.103,.057,.02);for(let e of[-1,1])_(Ne,A,e*.024,0,.011,.014,.002,!0),_(Ne,E,e*.024,0,.012,.007,.002,!0);g(Ne,j,0,-.02,.011,.09,.003,.002);let Pe=x(`ring`,L,.225,.1828,-.157),Fe=new P({color:0xb5b3aa,roughness:.27,metalness:.82}),Ie=new P({color:2237224,roughness:.38,metalness:.63}),Le=new q(1,1,r?48:100,8),Re=Le.attributes.position,ze=e=>.0036+.006*((1+Math.cos(e))*.5)**2,Be=[[.0095,-.87],[.0098,-1],[.0113,-1],[.0116,-.9],[.0116,.9],[.0113,1],[.0098,1],[.0095,.87],[.0095,-.87]];for(let e=0;e<Re.count;e++){let t=Re.getX(e)*Math.PI*2,[n,r]=Be[Math.round((Re.getY(e)+.5)*8)];Re.setXYZ(e,Math.sin(t)*n,r*ze(t),Math.cos(t)*n)}Le.computeVertexNormals();let Ve=Fe.clone();Ve.side=2,h(Pe,Le,Ve,0,0,0),g(Pe,Ie,0,0,.0101,.0189,.019,.005,.0024);for(let e of[-1,1]){let t=(t,n,r)=>[e*Math.sin(t)*r,ze(t)*n,r*Math.cos(t)];for(let e of[-1,1])v(Pe,Fe,Array.from({length:14},(n,r)=>t(.64+r*.159,e*.84,.01161)),45e-5),v(Pe,Ie,Array.from({length:13},(n,r)=>t(.68+r*.136,e*Math.sin(r*.83)*.57,.01169)),66e-5),v(Pe,Fe,Array.from({length:13},(n,r)=>t(.68+r*.136,e*Math.sin(r*.83)*.57,.01219)),27e-5);for(let e=0;e<3;e++){let n=t(.93+.51*e,0,.0117);h(Pe,new O(.00139),Fe,...n)}}let He=await new C().loadAsync(ge+`art/leon.webp`);He.colorSpace=o,He.repeat.set(.434,.485),He.offset.set(.208,.198),He.anisotropy=4;let Ke=new P({map:He,color:0xfff9ea,bumpMap:He,bumpScale:.0011,roughness:.38,metalness:.24,displacementMap:He,displacementScale:66e-5}),qe=new q(.0176,.0176,r?36:96,r?36:96),Ye=qe.attributes.position;for(let e=0;e<Ye.count;e++){let t=Ye.getX(e),n=Ye.getY(e),r=Math.min(1,.0088/Math.hypot(t,n));Ye.setXY(e,t*r,n*r),qe.attributes.uv.setXY(e,.5+t*r/.0176,.5+n*r/.0176)}h(Pe,qe,Ke,0,0,.01264),h(Pe,new e(.00884,49e-5,9,72),Fe,0,0,.0128);let Xe=x(`logo`,a,-.405,.68,-.14),Ze=await new Je().loadAsync(ge+`art/visionoir.svg`);for(let e of Ze.paths)for(let t of Je.createShapes(e)){let e=new f(t,{depth:51,bevelEnabled:!0,bevelSize:3,bevelThickness:4,bevelSegments:2});e.center(),e.scale(22e-5,-22e-5,22e-5),h(Xe,e,new P({color:0xf5cba1,emissive:9528138,metalness:.25,roughness:.27}),0,0,0)}let Qe=x(`mirror`,t,-1.03,-.15,-1.778);Qe.rotation.x=-.105;let $e=new P({color:0xe1c494,metalness:.18,roughness:.43});g(Qe,2169890,0,0,-.035,.689,1.188,.06,.016);for(let e of[-1,1])g(Qe,$e,e*.324,0,0,.039,1.192,.04,.008),g(Qe,$e,0,e*.578,0,.68,.039,.041,.008),g(Qe,A,e*.309,0,.022,.005,1.119,.005),g(Qe,A,0,e*.559,.022,.619,.005,.005);let et=Ge(Qe,r,i),tt=x(`sponsor`,t,1.87,.52,1.344);tt.rotation.y=-Math.PI/2,g(tt,526604,0,0,0,.434,.272,.092,.012);let nt=T(512,144);nt.ctx.fillStyle=`#21232a`,nt.ctx.fillRect(0,0,512,144),nt.ctx.font=`38px monospace`,nt.ctx.fillStyle=`#f7f0e5`,nt.ctx.fillText(`CM   /   +`,136,82),g(tt,nt.material,0,.004,.049,.35,.095,.006),x(`bed`,t,-1.17,.08,.05),x(`rack`,t,1.79,.032,1.68);let rt=await We(t,l,r,i),it=new b(0xff4801,.22,1.15),at=new b(601599,1.26,1.6);it.position.set(.29,.262,-.29),at.position.set(.12,-.35,-.1),a.add(it,at);let ot=x(``,L,0,0,0);g(ot,M,0,-.035,.12,1.26,.009,.009);let st=gt(525852,.59);st.blending=1,h(L,new q(1.96,1.18),st,0,-.17,-.398).renderOrder=-2,h(L,new q(2.37,1.18),st,0,-.7446,-.015).rotation.x=-Math.PI*.5;let ct=new p(0xffeee0,0x9c9bda,1.86),lt=new ue(0xffe6d6,1.27);lt.position.set(.366,1.46,-1.7),lt.castShadow=!0,lt.shadow.mapSize.set(r?1024:2048,r?1024:2048),Object.assign(lt.shadow.camera,{left:-2.75,right:2.75,top:2.25,bottom:-2.25,near:.05,far:6}),lt.shadow.camera.updateProjectionMatrix(),lt.shadow.bias=-2e-4,lt.shadow.normalBias=.003,t.add(ct,lt);let ut=T(1200,620),dt=ut.ctx;dt.fillStyle=`#575658`,dt.fillRect(0,0,1200,620),dt.font=`600 17px sans-serif`,dt.fillStyle=`#f9edce`,dt.textAlign=`center`;for(let e=0;e<5;e++){let t=e===4?908:122+e*174;dt.fillText(e===4?`MONITOR`:`INPUT   0`+(e+1),t,509);for(let n=0;n<21;n++){let r=(n/20-.5)*4.59;dt.beginPath(),dt.arc(t+Math.sin(r)*(e===4?137:78),310-Math.cos(r)*(e===4?137:78),n%5==0?4:2,0,Math.PI*2),dt.fill()}}dt.textAlign=`left`,dt.font=`bold 30px sans-serif`,dt.fillText(`VOLT    /    476P`,44,68),dt.font=`16px sans-serif`,dt.fillText(`STEREO    •    MONITOR`,809,67),g(X,new P({map:ut.map,roughness:.48}),0,.0321,0,.276,5e-4,.169);for(let e of[-.143,.143])g(X,8542532,e,0,0,.011,.061,.192,.003);for(let t=0;t<5;t++){let n=t===4?.071:t*.04-.11;h(X,new e(.012,.002,8,24),t===4?A:D,n,-.002,.102);for(let e of[0,2.1,4.2])_(X,0xaaa183,n+Math.cos(e)*.005,-.002+Math.sin(e)*.005,.101,.0015,.002,!0)}for(let e of[-.119,.12])for(let t of[-.019,.02])_(X,D,e,t,.095,.002,.003,!0);for(let e=0;e<2;e++){let t=.097+e*.025;_(X,A,t,-.007,.106,.007,.024,!0),_(X,E,t,-.007,.122,.006,.016,!0),v(L,E,[[.015+t,.045,.182],[.115+t*.22,.027,.217+e*.018],[.236,.028,.235+e*.018],[.203,.025,-.05],[.181,.037,-.147],[.091,.066,-.125],[.098,.041,-.044]],.0033)}Oe(E,[[-.573,.044,.014],[-.691,.038,.071],[-.77,.028,.24],[-.815,-.07,.2],[-.8,-.664,.073],[-.645,-.718,.264],[-.514,-.724,.09],[-.48,-.737,-.012],[-.392,-.73,-.112],[-.25,-.725,-.165]],.0038),v(L,D,[[-.179,.191,-.141],[-.191,.169,.025],[-.265,.042,.071],[-.136,.032,.144],[-.118,.032,.028]],.002),v(L,E,[[-.454,.032,.003],[-.291,.031,.065],[-.236,.043,-.043],[-.167,.05,.034],[-.128,.045,.042]],.003);for(let e of[-1,1]){let t=x(``,L,e<0?-.131:.105,-.723,e<0?-.165:-.191);g(t,E,0,0,0,.248,.041,.067,.013);for(let n=0;n<4;n++)_(t,D,(n-1.5)*.056,.022,0,.019,.003),n%2&&g(t,n===1&&e>0?0xe7e3dd:D,(n-1.5)*.056,.045,0,.029,.045,.031,.005);_(t,j,.113,.024,0,.003,.003)}let ft=new oe({color:new w(1,2.7,6.1)}),pt=[[-.88,.124,-.359],[-.28,.176,-.352],[.62,.31,-.354],[1.12,.47,-.35],[1.01,.739,-.353],[.48,1.26,-.357]];v(ot,5526106,pt,.0011);let mt=new te(pt.map(e=>new W(...e)));for(let e=0;e<=67;e++){let t=mt.getPointAt(e/67);_(ot,ft,t.x,t.y,t.z,.004,.006,!0)}v(F,E,[[.016,-.099,.129],[.022,-.05,.139],[.011,-.014,.14],[0,.01,.139]],.0033);let ht=x(``,F,0,.01,.14);ht.rotation.x=-.64,_(ht,E,0,0,0,.014,.025),_(ht,m(0xffb03f),0,.013,0,.011,.002);function gt(e,t){let n=T(128,128),r=n.ctx,i=r.createRadialGradient(64,64,0,64,64,64);for(let[e,t]of[[0,1],[.12,.84],[.36,.41],[.7,.095],[1,0]])i.addColorStop(e,`rgba(255,255,255,`+t+`)`);r.fillStyle=i,r.fillRect(0,0,128,128);let a=n.material;return a.color.setHex(e),a.transparent=!0,a.depthWrite=!1,a.blending=2,a.opacity=t,a.toneMapped=!1,a.userData.spill=!0,a}let _t=gt(0xff5707,.84),vt=gt(206586,.91);_t.blending=vt.blending=1,h(F,new q(.63,.43),_t,-.032,.073,-.066),h(ot,new q(1.37,1.08),vt,.061,-.312,-.396),h(ot,new q(1.26,.53),vt,.01,-.743,-.123).rotation.x=-Math.PI*.5;let yt=gt(3317503,.86),bt=[];for(let e=0;e<=67;e++){let t=mt.getPointAt(e/67);bt.push(new q(.038,.038).translate(t.x,t.y,t.z+.004))}h(ot,ne(bt),yt,0,0,0),bt.forEach(e=>e.dispose());for(let e of[-.588,.588])g(x(``,L,e,.178,-.219),2105641,0,0,0,.234,.022,.205,.004);let xt=T(1e3,470),St=xt.ctx;St.fillStyle=`#beb8a8`,St.fillRect(0,0,1e3,470),St.fillStyle=`#232329`,St.fillRect(0,326,1e3,148),St.font=`bold 57px monospace`,St.fillText(`ETNA SONICA`,42,82),St.font=`38px monospace`,St.fillText(`DATA SISMIC   #01`,533,84),St.fillStyle=`#ece4d3`,St.font=`32px monospace`,St.fillText(`A     /     MATTEO NASINI`,33,404),g(Ne,new P({map:xt.map,roughness:.37}),0,1e-4,.0104,.102,.056,6e-4);for(let t of[-1,1]){h(Ne,new e(.013,.0013,6,40),E,.024*t,0,.0127);for(let e=0;e<8;e++)g(Ne,D,.024*t+Math.cos(e*.785)*.009,Math.sin(e*.785)*.009,.013,.003,.003,9e-4);for(let e of[-.046,.046])_(Ne,E,e,.026*t,.011,.002,.002,!0)}let Ct=T(1e3,470),wt=Ct.ctx;wt.fillStyle=`#25242a`,wt.fillRect(0,0,1e3,470),wt.fillStyle=`#d5cec2`,wt.fillRect(18,16,964,296),wt.fillStyle=`#17181d`,wt.font=`600 55px monospace`,wt.fillText(`B`,46,80),wt.textAlign=`center`,wt.fillText(`3   1   4   2`,500,82),wt.fillStyle=`#efe8d4`,wt.font=`36px monospace`,wt.fillText(`ETNA SONICA   /   01`,500,412);let Tt=new P({map:Ct.map,roughness:.42});h(Ne,new q(.102,.056),Tt,0,0,-.0103).rotation.y=Math.PI;for(let t of[-1,1]){let n=t*.024;_(Ne,E,n,0,-.011,.0135,.001,!0),_(Ne,A,n,0,-.012,.007,.001,!0),_(Ne,E,n,0,-.013,.0035,.001,!0);for(let e=0;e<6;e++){let t=e*Math.PI/3;g(Ne,0xeee9dd,n+.005*Math.cos(t),.005*Math.sin(t),-.013,.0016,.0016,.001).rotation.z=t}h(Ne,new e(.013,7e-4,6,36),D,n,0,-.012);for(let e of[-.03,.03])_(Ne,D,n*1.97,e,-.009,.0018,.002,!0)}g(Ne,E,0,0,-.011,.016,.009,.002,.001);for(let e=-2;e<=2;e++)g(Ne,0xdbd6c6,e*.003,0,-.0121,38e-5,.004,2e-4);let Et=T(1120,146),Dt=Et.ctx;Dt.fillStyle=`#10141c`,Dt.fillRect(0,0,1120,146);for(let e=0;e<8;e++){Dt.fillStyle=[`#b8e4d8`,`#a6c8fe`,`#e7986c`][e%3],Dt.fillRect(11+136*e,12,124,10),Dt.font=`24px monospace`,Dt.fillText([`Kick`,`Bass`,`Tape`,`Air`,`Chord`,`LFO`,`Verb`,`Main`][e],18+136*e,56);for(let t=0;t<36;t++)Dt.fillRect(14+e*136+t*3,96,2,Math.sin(t*t*.34+e)*25)}g(Z,Et.material,0,.029,-.094,.268,.002,.041);for(let e=0;e<8;e++){for(let t of[-1,1])g(Z,e%4==0?0xc5c7aa:D,(e-3.5)*.032,.029,t<0?-.065:.148,.028,.004,.006,.001);for(let t=0;t<2;t++)g(Z,D,.147+t*.023,.029,.117-e*.025,.016,.004,.016,.004)}for(let t of[`ath`,`aiaiai`])for(let n of[-1,1]){let r=l[t],i=h(r,new e(.035,.011,10,36),2170918,.014*n,0,0);i.rotation.y=1.57,i.scale.y=1.08,v(r,D,[[.061*n,.018,-.024],[.072*n,.036,0],[.056*n,.103,.015],[0,.144,.012]],.004)}for(let t=0;t<14;t++)h($,new e(.038,75e-5,4,36),D,0,.114+t*.0048,0).rotation.x=1.57;for(let e=0;e<6;e++){let t=e*1.047,n=t+1.57;v($,D,[[Math.cos(t)*.069,.093,Math.sin(t)*.069],[.05*Math.cos(n),.15,.05*Math.sin(n)],[.05*Math.cos(t),.045,.05*Math.sin(t)]],.0018)}let Ot=T(128,128),kt=Ot.ctx.createRadialGradient(64,64,1,64,64,64);kt.addColorStop(0,`#000e`),kt.addColorStop(1,`#0000`),Ot.ctx.fillStyle=kt,Ot.ctx.fillRect(0,0,128,128),Ot.material.transparent=!0,Ot.material.depthWrite=!1,Ot.material.userData.spill=!0;for(let[e,t,n,r]of[[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51],[-.09,.24,.21,.08]])h(L,new q(n,r),Ot.material,e,.021,t).rotation.x=-1.57;for(let[e,t]of[[-.131,-.165],[.105,-.191]])h(L,new q(.505,.181),Ot.material,e,-.744,t).rotation.x=-Math.PI*.5;let At=h(L,new q(.048,.04),Ot.material,.225,.1728,-.157);At.rotation.x=-Math.PI*.5;let jt=new Set([...Object.values(l),Ee,De,$,U,Ae,Me,...he,...xe,...Se,...Ce,ot]),Mt=new Map;a.updateMatrixWorld(!0),a.traverse(e=>{if(e instanceof re&&e.material.userData?.spill&&e.layers.set(1),!(e instanceof re)||jt.has(e)||Array.isArray(e.material)||e.material.transparent)return;let t=e.parent;for(;t!==a&&!jt.has(t);)t=t.parent;Mt.has(t)||Mt.set(t,new Map);let n=Mt.get(t);n.has(e.material)||n.set(e.material,[]),n.get(e.material).push(e)}),Mt.forEach((e,t)=>e.forEach((e,n)=>{if(e.length<2)return;let r=t.matrixWorld.clone().invert(),i=e.map(e=>{let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();return t.applyMatrix4(r.clone().multiply(e.matrixWorld)),t}),a=ne(i);if(a){h(t,a,n,0,0,0);for(let t of e)t.removeFromParent(),t.geometry.dispose();i.forEach(e=>e.dispose())}})),a.traverse(e=>{e instanceof re&&!e.material.transparent&&(e.castShadow=!0,e.receiveShadow=!0)});let Nt=!1,Pt=!1,Ft=!1,It=!1,Lt=``,Rt=-1,zt=0,Bt=!1,Vt=0,Ht=0,Ut=.62;function Wt(e,t){(e===`desk`||e===`key`)&&(Pt=!Pt),(e===`lamp`||e===`bed`)&&(Nt=!Nt),e===`mic`&&(It=!It),e===`phone`&&(Ft=!Ft,Me.material=d(Ft?M:E)),e===`buds`&&(Bt=!Bt),e===`tape`&&(Vt+=Math.PI),e===`ring`&&(Ht+=Math.PI/3),e===`volt`&&t!==void 0&&(Ut=t),e===`push`&&t&&(Rt=t-1,zt=performance.now()+240),[`ath`,`aiaiai`,`mouse`].includes(e)&&(Lt=Lt===e?``:e),(e===`mac`||e===`monitor`)&&(J.material.color.setScalar(1.22),de.material.color.setScalar(1.22))}let Gt=(e,t,n)=>i?t:ae.damp(e,t,9,n);function Kt(e,t,n){let r=performance.now(),a=me()&&!i;!i&&n&&(Xe.rotation.y+=e*.46),ot.visible=!Nt,ct.intensity=Gt(ct.intensity,Nt?.56:1.86,e),lt.intensity=Nt?.28:1.27,_t.opacity=Nt?.37:.89,it.intensity=Nt?.22:.51,at.intensity=Nt?.35:2.52,R.position.z=Gt(R.position.z,Pt?.45:.16,e),Ee.rotation.z=Gt(Ee.rotation.z,It?-.065:-.295,e),De.rotation.z=Gt(De.rotation.z,It?1.41:1.48,e),Ae.rotation.x=Gt(Ae.rotation.x,Bt?-1.27:0,e),Ae.position.y=Bt?.031:.015,Ne.rotation.y=Gt(Ne.rotation.y,Vt,e),Pe.rotation.y=Gt(Pe.rotation.y,Ht,e);for(let t of[`ath`,`aiaiai`,`mouse`])l[t].position.y=Gt(l[t].position.y,t===Lt?.31:t===`mouse`?.01:.21,e);he.forEach(e=>e.scale.z=a?1+Math.sin(r*.041)*.048:1),xe.forEach(e=>e.rotation.y=Ut*-4.7),Se.forEach((e,t)=>e.visible=t<Ut*(a?7+Math.sin(r*.01):8)),Ce.forEach((e,t)=>{let n=t===Rt&&r<zt;e.position.y=n?.026:.029,e.material=n?N:we[t%7==0?2:t%3==0?3:0]}),et(e,t),rt(e,t,Nt)}return{targets:l,tick:Kt,act:Wt,preview:fe}}async function Xe(e,t,n){let r=matchMedia(`(prefers-reduced-motion: reduce)`).matches,a=innerWidth<800,o=1,s=!1,c=!1,l=document.createElement(`canvas`),u=l.getContext(`webgl2`,{antialias:!a,powerPreference:`high-performance`});if(!u)throw Error(t.error);let f=new T({canvas:l,context:u}),p=new _,m=new i(56,1,.012,16);m.layers.enable(1),f.toneMapping=6,f.toneMappingExposure=.97;let h,g=f.domElement,v=e.querySelector(`#world`),y=e.querySelector(`#tags`),b=e.querySelector(`#controls`),x;function S(){let e=new I(f),t=new ze;x?.dispose(),x=e.fromScene(t,.055),p.environment=x.texture,p.environmentIntensity=.34,t.dispose(),e.dispose()}S(),f.shadowMap.enabled=!a,f.shadowMap.type=1;let{targets:C,act:E,tick:D,preview:ee}=await Ye(p,a,r);v.append(g),p.background=new w(2630964);let O=document.createElement(`span`);O.id=`tip`,O.role=`status`,e.append(O);let k=0;function A(e){clearTimeout(k),O.textContent=e,k=window.setTimeout(()=>O.textContent=``,4500)}let j=(e,t,n)=>new W(e,t,n),M=j(.2,.52,0),N=j(1.63,.24,0),P=N.clone(),F=!1,L=!1,R=`home`,z=0,B=0,V=``,te=1,ne=new Set,ie=new d;function U(e){return C[e].getWorldPosition(new W)}let oe={ring:.085,tape:.26,volt:.58,push:.65,phone:.33,mac:.65,monitor:.89,mic:.87,buds:.28,mouse:.29,ath:.4,aiaiai:.4,key:.64,adam:.67,logo:.57};function ce(e){V=e,L=!1,R=e,Se();let t=U(e);if(e===`mic`&&t.add(j(0,.52,-.194)),e===`desk`||e===`lamp`)le(),e===`desk`&&(N.y=0);else{if(e===`mirror`)M.set(-1.03,.068,m.aspect<1?-.53:-.33);else if(e===`bag`)M.set(-.29,.19,-.99);else if(e===`bed`)M.set(.37,.71,.31);else if(e===`sponsor`||e===`rack`)M.set(.81,.21,1.12);else{let n=(oe[e]||.6)*(m.aspect<1?1.18:1);M.copy(t).add(j(-n*.84,n*([`push`,`volt`,`key`,`mouse`,`phone`].includes(e)?.96:.38),-.13*n))}N.copy(t),be()}}function le(){L=!1,V=``,R=`home`,Se(),M.set(m.aspect<1?-.59:.058,.445,-.022),N.set(1.6,m.aspect<1?.16:.249,0),be()}function G(){if(!L){let e=m.getWorldDirection(j(0,0,0));z=Math.atan2(e.z,e.x),B=Math.asin(e.y),M.copy(m.position),L=!0,R=`free`,V=``,be()}}function K(e,t){let n=document.createElement(`button`);return n.textContent=e,n.onclick=t,b.append(n),n}K(`⌂`,le).setAttribute(`aria-label`,t.home);let ue=K(t.free,()=>{L?le():(G(),A(t.drag))}),q=[`home`,`mac`,`push`,`ring`,`tape`,`logo`,`bag`,`mirror`],J=document.createElement(`div`);J.id=`scroll`,J.tabIndex=0,J.setAttribute(`aria-label`,t.guide),e.append(J);for(let e of q){let r=document.createElement(`button`);r.textContent=e===`home`?t.home:t[ve[e]]||ve[e],r.onclick=()=>e===`home`?de(0):n(e),J.append(r)}function de(e){let t=q[e];e===0?le():ce(t),R=`guide`,be()}J.onscroll=()=>{R===`guide`&&de(Math.min(q.length-1,Math.round(J.scrollTop/J.clientHeight)))};let fe=K(t.guide,()=>{R===`guide`?le():(de(0),J.scrollTop=0,J.focus(),A(t.guideStart+` ↓`))}),pe=K(a?t.light:t.fine,async()=>{if(!s){s=!0,pe.disabled=!0;try{a=!a,f.shadowMap.enabled=!a,f.shadowMap.needsUpdate=!0,p.traverse(e=>{e instanceof re&&(e.material.needsUpdate=!0)}),pe.textContent=a?t.light:t.fine,je()}catch{A(t.error)}finally{s=!1,pe.disabled=!1}}}),me=K(`⚙`,()=>n(`settings`));me.setAttribute(`aria-label`,t.settings);let ge=document.createElement(`div`);ge.id=`dpad`,e.append(ge);for(let[e,t]of[[`w`,`↑`],[`a`,`←`],[`s`,`↓`],[`d`,`→`]]){let n=document.createElement(`button`);n.textContent=t,n.onpointerdown=t=>{n.setPointerCapture(t.pointerId),ne.add(e)},n.onlostpointercapture=()=>ne.delete(e),ge.append(n)}function be(){J.hidden=R!==`guide`,ge.hidden=!L,ue.setAttribute(`aria-pressed`,String(L)),fe.setAttribute(`aria-pressed`,String(R===`guide`))}let Y=!1,X=null;function xe(e){Y&&e.beta!==null&&e.gamma!==null&&L&&(X||=[e.gamma,e.beta,z,B],z=X[2]+ae.clamp((e.gamma-X[0])*.012,-1.2,1.2),B=X[3]-ae.clamp((e.beta-X[1])*.012,-.86,.86))}function Se(){X=null,Y=!1,window.removeEventListener(`deviceorientation`,xe)}async function Z(){if(Y)return Se(),!1;try{if(!isSecureContext||!window.DeviceOrientationEvent)throw Error();let e=DeviceOrientationEvent;if(e.requestPermission&&await e.requestPermission()!==`granted`)throw Error();return G(),X=null,Y=!0,window.addEventListener(`deviceorientation`,xe),setTimeout(()=>{!X&&Y&&(Se(),A(t.motionFail))},2300),!0}catch{return A(t.motionFail),!1}}function Ce(n){e.classList.toggle(`clean`,n),n?(O.textContent=``,g.tabIndex=0,g.setAttribute(`aria-label`,t.hideUi),g.focus({preventScroll:!0})):(g.removeAttribute(`tabindex`),g.removeAttribute(`aria-label`),e.open&&me.focus({preventScroll:!0}))}e.addEventListener(`cancel`,t=>{e.classList.contains(`clean`)&&(t.preventDefault(),Ce(!1))}),e.addEventListener(`close`,()=>Ce(!1));let we=[`mac`,`push`,`monitor`,`mic`,`tape`,`logo`,`mirror`,`sponsor`,`bag`,`bed`,`adam`,`ring`],Te=we.map(e=>{let n=document.createElement(`button`);return n.type=`button`,n.dataset.id=e,n.title=t[ve[e]]||ve[e],n.setAttribute(`aria-label`,n.title),n.textContent=e===`mirror`?`◈`:e===`logo`?`↗`:`+`,n.onclick=()=>Ee(e),y.append(n),n});function Ee(e){e===`logo`?window.open(he,`_blank`,`noopener,noreferrer`):n(e)}let Q;g.onpointerdown=e=>{g.setPointerCapture(e.pointerId),Q={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,drag:!1}},g.onpointermove=e=>{if(Q&&(Math.hypot(e.clientX-Q.x,e.clientY-Q.y)>5&&(Q.drag=!0),Q.drag)){G();let t=se(e.clientX-Q.px,e.clientY-Q.py,te);z+=t.yaw,B=ae.clamp(B+t.pitch,-1.19,1.19),Q.px=e.clientX,Q.py=e.clientY}},g.onpointercancel=g.onlostpointercapture=()=>Q=void 0,g.onpointerup=t=>{if(!Q||Q.drag){Q=void 0;return}if(Q=void 0,e.classList.contains(`clean`)){Ce(!1);return}ie.setFromCamera(new H(t.clientX/innerWidth*2-1,1-t.clientY/innerHeight*2),m);let n=ie.intersectObjects(p.children,!0)[0];if(!n)return;let r=n.object;if(r.userData.pad){let e=r.userData.pad;E(`push`,e),_e(e),window.dispatchEvent(new CustomEvent(`cm:pad`,{detail:e}))}else{for(;r&&!r.userData.id;)r=r.parent;r&&Ee(r.userData.id)}};let De=[`w`,`a`,`s`,`d`,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`,`q`,`e`];e.onkeydown=t=>{let n=t.key.toLowerCase(),r=e.classList.contains(`clean`);!t.altKey&&!t.ctrlKey&&!t.metaKey&&(t.code===`KeyH`||r&&(t.code===`Enter`||t.code===`Space`))?(t.preventDefault(),t.repeat||Ce(!r)):De.includes(n)&&R!==`guide`&&(t.preventDefault(),G(),ne.add(n))},window.addEventListener(`keyup`,e=>ne.delete(e.key.toLowerCase())),window.addEventListener(`blur`,()=>ne.clear());let $=!1,Oe=0,ke=0,Ae=0;function je(){m.aspect=innerWidth/innerHeight,m.fov=m.aspect<1?74:55,m.updateProjectionMatrix(),o=Math.min(a?1:1.55,devicePixelRatio),f.setPixelRatio(o),f.setSize(innerWidth,innerHeight,!1),a||(h??=Re(f,p,m),h.resize(o)),R===`home`&&le()}let Me=j(0,0,0);function Ne(e){if(!$||document.hidden||c)return;let t=e-ke,n=Math.min(.06,t*.001||.016);if(ke=e,t>39&&t<300?Ae++:Ae=Math.max(0,Ae-1),Ae>16&&o>.69&&(o=Math.max(.65,o*.82),f.setPixelRatio(o),a||h?.resize(o),Ae=0),L){let e=(e,t)=>Number(ne.has(e)||!!t&&ne.has(t)),t=e(`w`,`arrowup`)-e(`s`,`arrowdown`),r=e(`d`)-e(`a`);if(z+=n*1.6*(e(`arrowright`)-e(`arrowleft`)),B=ae.clamp(B+n*(e(`e`)-e(`q`)),-1.19,1.19),M.x=ae.clamp(M.x+n*(Math.cos(z)*t-Math.sin(z)*r),-1.64,1.59),M.z=ae.clamp(M.z+n*(Math.sin(z)*t+Math.cos(z)*r),-1.58,1.5),t||r){Math.abs(M.z)<.83&&(M.x=Math.min(M.x,1.31));let e=M.x<-.8&&Math.abs(M.z)<.8?.64:.51;M.y=ae.damp(M.y,e,10,n)}N.copy(M).add(j(Math.cos(z)*Math.cos(B),Math.sin(B),Math.sin(z)*Math.cos(B)))}let i=r?1:1-Math.exp(-n*(L?24:F?8:6));m.position.lerp(M,i),P.lerp(N,L?1:i),m.lookAt(P),m.updateMatrixWorld();let s=e=>(C[e].getWorldPosition(Me),e===`mic`&&(Me.y+=.46,Me.z+=.1),Me.project(m)),l=s(`logo`);D(n,m,l.z<1&&Math.abs(l.x)<1&&Math.abs(l.y)<1);let u=[];Te.forEach((e,t)=>{let n=we[t],r=s(n),i=(r.x*.5+.5)*innerWidth,a=(.5-r.y*.5)*innerHeight;e.hidden=R===`guide`||r.z>1||r.z<0||i<26||i>innerWidth-26||a<85||a>innerHeight-106||u.some(([e,t])=>Math.hypot(i-e,a-t)<56)||V!==``&&V!==n,e.hidden||(u.push([i,a]),e.style.left=i+`px`,e.style.top=(n===`logo`?a+34:a)+`px`)}),Le?.draw(n,p.environment),!a&&h?h.render():f.render(p,m),Oe=requestAnimationFrame(Ne)}async function Pe(){if(!e.open||c||r)return;F=!0,Se(),L=!1,ne.clear(),e.classList.add(`through`);let t=U(`mirror`),n=j(-1.03,-.12,-.64);N.copy(t),M.copy(n),await new Promise(e=>setTimeout(e,480)),M.copy(t).add(j(0,.006,.052)),await new Promise(e=>setTimeout(e,720)),F=!1,e.classList.remove(`through`),ce(`mirror`)}function Fe(){$=!1,cancelAnimationFrame(Oe),ne.clear(),Se()}function Ie(){$||c||document.hidden||!e.open||($=!0,je(),ke=performance.now(),Oe=requestAnimationFrame(Ne))}let Le;function Be(e,t){let n=ye(f,C[e],t,r);return Le=n,{...n,close:()=>{Le===n&&(Le=void 0)}}}let Ve=()=>{document.hidden||document.querySelector(`#computer[open],#game[open]`)?Fe():Ie()};return document.addEventListener(`visibilitychange`,Ve),g.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),c=!0,Ce(!1),Fe(),A(t.lost)}),g.addEventListener(`webglcontextrestored`,()=>{S(),c=!1,O.textContent=``,Ve()}),window.addEventListener(`resize`,je),je(),le(),m.position.copy(M),P.copy(N),{resume:Ie,pause:Fe,cross:Pe,clean:Ce,focus:ce,inspect:Be,act:E,preview:ee,motion:Z,calibrate:()=>{X=null},hasMotion:()=>Y,light:()=>a,speed:e=>te=e,home:le}}export{Xe as createRoom};