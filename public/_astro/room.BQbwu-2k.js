import{_ as e,a as t,b as n,d as r,h as i,i as a,l as o,m as s,n as c,p as l,r as u,u as d,v as f,x as p}from"./_...lang_.astro_astro_type_script_index_0_lang.BzhH0hru.js";import{A as m,B as h,C as g,Ct as _,Dt as v,E as y,Et as b,F as x,Ft as S,Gt as C,Ht as w,K as T,Kt as E,Lt as D,M as O,N as k,Nt as A,O as j,P as M,Pt as N,Rt as P,S as F,St as I,Tt as L,Ut as ee,Vt as R,Wt as z,Xt as B,_ as V,_t as te,a as H,an as ne,at as U,b as W,c as G,cn as re,ct as K,d as ie,dn as q,dt as ae,f as J,fn as Y,h as oe,i as se,jt as ce,k as le,ln as ue,lt as de,m as fe,mn as pe,mt as X,n as me,nn as he,nt as ge,ot as _e,p as Z,rn as ve,sn as ye,st as be,t as xe,tn as Se,u as Q,un as $,ut as Ce,v as we,w as Te,wt as Ee,x as De,xt as Oe,zt as ke}from"./look.BFNBEuWY.js";import{t as Ae}from"./RoundedBoxGeometry.BM_n0pku.js";import{n as je,t as Me}from"./display-state.Cx78rjri.js";function Ne(e,t,n,i){let a=t.userData.id,o=a===`mic`,s=a===`ring`,c=a===`buds`,l=a===`ath`||a===`aiaiai`,u=new R,d=new k,f=new L(33,1.58,.003,o?4:1),p=(t.getObjectByName(`headset`)??t).clone();p.position.set(o?.18:0,o?-.264:c?-.009:l?-.004:0,l?.037:0),p.rotation.set(0,0,0),d.add(p);let m=[];if(a===`tape`)for(let e of[`supply`,`takeup`])m.push([t.getObjectByName(e),p.getObjectByName(e)]);if(o){let e=(n,r)=>{n!==t&&n instanceof k&&m.push([n,r]),n.children.forEach((t,n)=>e(t,r.children[n]))};e(t,p)}let h=new Te(0xffe6c6,2.4),g=new Te(0x9abaff,3.8);h.position.set(-1,1,1.5),g.position.set(2,.5,-1),u.add(d,h,g,new x(0xfaf4f0,5463939,1.06)),u.background=new V(856087),f.position.z=o?1.84:s?.059:c?.127:l?.397:.174;let _=document.createElement(`canvas`),v=_.getContext(`2d`,{alpha:!1});_.width=790,_.height=500,_.className=`inspect3d`,_.setAttribute(`aria-label`,n),_.setAttribute(`role`,`img`);let y=l?1.19:c?.39:s?.189:.107,b=y,S=l?-.72:(t.userData.turn??0)*r(a),C=!0;d.rotation.order=`YXZ`,d.rotation.x=b,d.rotation.y=S;let w,T=0,E=0;_.onpointerdown=e=>{w===void 0&&(w=e.pointerId,_.setPointerCapture(w),T=e.clientX,E=e.clientY)},_.onpointermove=e=>{e.pointerId===w&&(S+=(e.clientX-T)*.019,b=U.clamp(b+(e.clientY-E)*.016,-1.47,1.47),T=e.clientX,E=e.clientY,C=!0)},_.onlostpointercapture=_.onpointercancel=e=>{w===e.pointerId&&(w=void 0)},(a===`tape`||s)&&(_.tabIndex=0,_.setAttribute(`aria-keyshortcuts`,`ArrowLeft ArrowRight ArrowDown ArrowUp`),_.onkeydown=e=>{if(e.key===`ArrowLeft`||e.key===`ArrowRight`)S+=e.key===`ArrowLeft`?-.21:.21;else if(e.key===`ArrowDown`||e.key===`ArrowUp`)b=U.clamp(b+(e.key===`ArrowDown`?.15:-.15),-1.47,1.47);else return;e.stopPropagation(),e.preventDefault(),C=!0});let D=new Y;function O(t,n){for(let[e,t]of m)e.quaternion.equals(t.quaternion)||(t.quaternion.copy(e.quaternion),C=!0);if(!C&&u.environment===n)return;u.environment=n;let r=i||w!==void 0?1:1-Math.exp(-t*12);d.rotation.y+=(S-d.rotation.y)*r,d.rotation.x+=(b-d.rotation.x)*r,C=Math.abs(S-d.rotation.y)+Math.abs(b-d.rotation.x)>5e-4;let a=e.domElement,o=e.getPixelRatio(),s=Math.min(a.width,Math.floor(a.height*1.58),790),c=Math.floor(s/1.58);e.getViewport(D);try{e.setViewport(0,0,s/o,c/o),e.setScissor(0,0,s/o,c/o),e.setScissorTest(!0),e.render(u,f),v.drawImage(a,0,a.height-c,s,c,0,0,790,500)}finally{e.setScissorTest(!1),e.setViewport(D)}}return{canvas:_,draw:O,rotate:e=>{if(l||c||o){S+=Math.PI/3,b=y,C=!0;return}let t=e*r(a);S=t+Math.round((S-t)/(2*Math.PI))*2*Math.PI,b=y,C=!0}}}var Pe={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},Fe=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},Ie=new _(-1,1,1,-1,0,1),Le=new class extends J{constructor(){super(),this.setAttribute(`position`,new m([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new m([0,2,0,0,2,0],2))}},Re=class{constructor(e){this._mesh=new K(Le,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Ie)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},ze=class extends Fe{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof w?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ye.clone(e.uniforms),this.material=new w({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Re(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Be=class extends Fe{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},Ve=class extends Fe{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},He=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new $);this._width=n.width,this._height=n.height,t=new pe(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:M}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ze(Pe),this.copyPass.material.blending=0,this.timer=new he}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}Be!==void 0&&(r instanceof Be?n=!0:r instanceof Ve&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new $);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},Ue=class extends Fe{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new V}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},We={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:`x`,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new $},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new be},cameraProjectionMatrixInverse:{value:new be},cameraWorldMatrix:{value:new be},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new q(-1,-1,-1)},sceneBoxMax:{value:new q(1,1,1)}},vertexShader:`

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
		}`},Ge={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},Ke={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function qe(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=Je(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new q(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new De(i,t,t);return a.wrapS=D,a.wrapT=D,a.needsUpdate=!0,a}function Je(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var Ye={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:Xe(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new $},cameraProjectionMatrixInverse:{value:new be},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function Xe(e,t,n){let r=Ze(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function Ze(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new q(Math.cos(a),Math.sin(a),o))}return r}var Qe=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,A=v-w+2*d,j=g-1+3*d,M=_-1+3*d,N=v-1+3*d,P=c&255,F=l&255,I=u&255,L=this.perm[P+this.perm[F+this.perm[I]]]%12,ee=this.perm[P+y+this.perm[F+b+this.perm[I+x]]]%12,R=this.perm[P+S+this.perm[F+C+this.perm[I+w]]]%12,z=this.perm[P+1+this.perm[F+1+this.perm[I+1]]]%12,B=.6-g*g-_*_-v*v;B<0?r=0:(B*=B,r=B*B*this._dot3(this.grad3[L],g,_,v));let V=.6-T*T-E*E-D*D;V<0?i=0:(V*=V,i=V*V*this._dot3(this.grad3[ee],T,E,D));let te=.6-O*O-k*k-A*A;te<0?a=0:(te*=te,a=te*te*this._dot3(this.grad3[R],O,k,A));let H=.6-j*j-M*M-N*N;return H<0?o=0:(H*=H,o=H*H*this._dot3(this.grad3[z],j,M,N)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,A=T>E?8:0,j=w>D?4:0,M=T>D?2:0,N=+(E>D),P=O+k+A+j+M+N,F=+(a[P][0]>=3),I=+(a[P][1]>=3),L=+(a[P][2]>=3),ee=+(a[P][3]>=3),R=+(a[P][0]>=2),z=+(a[P][1]>=2),B=+(a[P][2]>=2),V=+(a[P][3]>=2),te=+(a[P][0]>=1),H=+(a[P][1]>=1),ne=+(a[P][2]>=1),U=+(a[P][3]>=1),W=w-F+c,G=T-I+c,re=E-L+c,K=D-ee+c,ie=w-R+2*c,q=T-z+2*c,ae=E-B+2*c,J=D-V+2*c,Y=w-te+3*c,oe=T-H+3*c,se=E-ne+3*c,ce=D-U+3*c,le=w-1+4*c,ue=T-1+4*c,de=E-1+4*c,fe=D-1+4*c,pe=h&255,X=g&255,me=_&255,he=v&255,ge=o[pe+o[X+o[me+o[he]]]]%32,_e=o[pe+F+o[X+I+o[me+L+o[he+ee]]]]%32,Z=o[pe+R+o[X+z+o[me+B+o[he+V]]]]%32,ve=o[pe+te+o[X+H+o[me+ne+o[he+U]]]]%32,ye=o[pe+1+o[X+1+o[me+1+o[he+1]]]]%32,be=.6-w*w-T*T-E*E-D*D;be<0?l=0:(be*=be,l=be*be*this._dot4(i[ge],w,T,E,D));let xe=.6-W*W-G*G-re*re-K*K;xe<0?u=0:(xe*=xe,u=xe*xe*this._dot4(i[_e],W,G,re,K));let Se=.6-ie*ie-q*q-ae*ae-J*J;Se<0?d=0:(Se*=Se,d=Se*Se*this._dot4(i[Z],ie,q,ae,J));let Q=.6-Y*Y-oe*oe-se*se-ce*ce;Q<0?f=0:(Q*=Q,f=Q*Q*this._dot4(i[ve],Y,oe,se,ce));let $=.6-le*le-ue*ue-de*de-fe*fe;return $<0?p=0:($*=$,p=$*$*this._dot4(i[ye],le,ue,de,fe)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},$e=class e extends Fe{constructor(e,t,n=512,r=512,i,a,o){super(),this.width=n,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=qe(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new pe(this.width,this.height,{type:M}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new w({defines:Object.assign({},We.defines),uniforms:ye.clone(We.uniforms),vertexShader:We.vertexShader,fragmentShader:We.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new ae,this.normalMaterial.blending=0,this.pdMaterial=new w({defines:Object.assign({},Ye.defines),uniforms:ye.clone(Ye.uniforms),vertexShader:Ye.vertexShader,fragmentShader:Ye.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new w({defines:Object.assign({},Ge.defines),uniforms:ye.clone(Ge.uniforms),vertexShader:Ge.vertexShader,fragmentShader:Ge.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new w({uniforms:ye.clone(Pe.uniforms),vertexShader:Pe.vertexShader,fragmentShader:Pe.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new w({uniforms:ye.clone(Ke.uniforms),vertexShader:Ke.vertexShader,fragmentShader:Ke.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new Re(null),this._originalClearColor=new V,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e===void 0?(this.depthTexture=new g,this.depthTexture.format=F,this.depthTexture.type=ue,this.normalRenderTarget=new pe(this.width,this.height,{minFilter:te,magFilter:te,type:M,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0):(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1);let n=+!!this.normalTexture,r=this.depthTexture===this.normalTexture?`w`:`x`;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.defines.DEPTH_SWIZZLING=r,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.defines.DEPTH_SWIZZLING=r,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Xe(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new Qe,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new De(r,e,e,A,re);return i.wrapS=D,i.wrapT=D,i.needsUpdate=!0,i}};$e.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var et={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`},tt=class extends Fe{constructor(){super(),this.isOutputPass=!0,this.uniforms=ye.clone(et.uniforms),this.material=new N({name:et.name,uniforms:this.uniforms,vertexShader:et.vertexShader,fragmentShader:et.fragmentShader}),this._fsQuad=new Re(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},we.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},nt={name:`FXAAShader`,uniforms:{tDiffuse:{value:null},resolution:{value:new $(1/1024,1/512)}},vertexShader:`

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

		}`};function rt(e,t,n){let r=new He(e);r.addPass(new Ue(t,n));let i=n.clone(),a=new $e(t,i,innerWidth,innerHeight);a.updateGtaoMaterial({radius:.23,thickness:.42,distanceExponent:1.75,scale:1.6,samples:14,screenSpaceRadius:!1}),a.updatePdMaterial({radius:5,rings:2,samples:12}),a.blendIntensity=.96,r.addPass(a);let o=new ze({uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
  uniform sampler2D tDiffuse;
  varying vec2 v;
  void main(){
   vec3 c=texture2D(tDiffuse,v).rgb;
   vec2 d=v-.5;
   c*=1.-.62*dot(d,d);
   c=mix(c,c*vec3(.92,.98,1.06),1.-smoothstep(.0,.42,dot(c,vec3(.21,.72,.07))));
   gl_FragColor=vec4(c,1.);
  }`});r.addPass(o),r.addPass(new tt);let s=new ze(nt);return r.addPass(s),{resize:e=>{r.setPixelRatio(e),r.setSize(innerWidth,innerHeight),s.uniforms.resolution.value.set(1/(innerWidth*e),1/(innerHeight*e))},render:()=>{i.copy(n,!1),i.layers.set(0),r.render()}}}var it=class extends R{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new Q;e.deleteAttribute(`uv`);let t=new X({side:1}),n=new X,r=new v(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new K(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new h(e,n,6),o=new Oe;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new K(e,at(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new K(e,at(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new K(e,at(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new K(e,at(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new K(e,at(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new K(e,at(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function at(e){return new Ce({color:0,emissive:0xffffff,emissiveIntensity:e})}var{PI:ot,cos:st,sin:ct}=Math,lt=2*ot;function ut(e,t){let n=document.createElement(`canvas`),r=t?10:16;n.width=96*r,n.height=56*r;let i=n.getContext(`2d`);i.scale(r,r),i.direction=`ltr`;let a=`#14131a`,o=`#dcd6c7`,s=`#c6441e`;i.fillStyle=o,i.fillRect(0,0,96,56),i.fillStyle=a,i.fillRect(0,40.5,96,16);function c(e,t,n,a,o,s){i.font=`bold `+n*r+`px "IBM Plex Mono",monospace`,i.fillStyle=o,i.save(),i.scale(1/r,1/r),i.fillText(a,e*r,t*r,s*r),i.restore()}i.fillStyle=e?a:s,i.fillRect(3,2,8,7.8),c(5,8.4,6.6,e?`B`:`A`,o,5),c(13,7.9,5.75,e?`3   1   4   2`:`ETNA SONICA`,a,45),c(59,7.8,3.55,`DATA SISMIC #01`,a,35),i.fillStyle=a,i.fillRect(3,11,90,.38);for(let e of[25.5,70.5])i.beginPath(),i.arc(e,26,14.18,0,lt),i.fill(),i.strokeStyle=o,i.lineWidth=.2,i.beginPath(),i.arc(e,26,13.66,0,lt),i.stroke();for(let e=0;e<5;e++)i.fillRect(2.8+e*1.35,14,.62,14-e*2.35);for(let e=0;e<8;e++)i.fillRect(86+e*.97,28-e*.95,.4,10+e*.95);i.fillStyle=s,i.fillRect(40,16,16,1.3),c(41,36.3,2.38,`OS / 01`,a,14),c(3,47.6,3.9,e?`OPERA FESTIVAL`:`MATTEO NASINI`,o,35),c(3,52.3,2.6,`ETNASONICA`,o,28);for(let t=0;t<3;t++){i.beginPath(),i.strokeStyle=t?`#ef7842`:o,i.lineWidth=t?.19:.36;for(let n=0;n<=790;n++){let r=n*6/790,a=p(+!!e,r)*5.5*(ct(r*113+t)*.45+st(57*r+t*3)*.47+ct(r*357)*.14);i.lineTo(39+n*54/790,48+a+t*.51)}i.stroke()}let l=23,u=()=>(l=Math.imul(l,48271)>>>0)/4294967296;for(let e=0;e<32e3;e++)i.fillStyle=e%3?`#3a25131c`:`#fff9e42d`,i.fillRect(96*u(),56*u(),.04+.19*u(),.04+.13*u());let d=new Z(n);return d.colorSpace=ke,d.anisotropy=4,new X({map:d,roughness:.83,metalness:0})}function dt(e,t,n){let r=new ee,i=e/2,a=t/2;return r.moveTo(-i+n,-a),r.lineTo(i-n,-a),r.quadraticCurveTo(i,-a,i,-a+n),r.lineTo(i,a-n),r.quadraticCurveTo(i,a,i-n,a),r.lineTo(-i+n,a),r.quadraticCurveTo(-i,a,-i,a-n),r.lineTo(-i,-a+n),r.quadraticCurveTo(-i,-a,-i+n,-a),r}function ft(e){for(let t of[-22.5,22.5]){let n=new Ee;n.absarc(t,2,12.95,0,lt,!0),e.holes.push(n)}let t=new Ee;t.moveTo(-7,-3.5),t.lineTo(-7,7.5),t.lineTo(7,7.5),t.lineTo(7,-3.5),t.closePath(),e.holes.push(t)}function pt(e,t){let n=new k;n.scale.setScalar(.001),e.add(n);let r=(e,t,n=0)=>new X({color:e,roughness:t,metalness:n}),i=r(2631473,.33),a=r(9210256,.24,.25),o=r(854800,.59),s=r(0xc3b7a3,.28,.84),c=r(2561554,.36,.15),l=r(0xf3edda,.46),u=r(0xe65a31,.48),d=t?28:56;function f(e,t,n,r,i,a){let o=new K(t,n);return e.add(o),o.position.set(r,i,a),o}function p(e,t,n,r,i,a,o,s,c=0){return f(e,c?new Ae(a,o,s,1,c):new Q(a,o,s),t,n,r,i)}function m(e,t,n,r,i,a,o){return f(e,new ve(a,o,5,d),t,n,r,i)}let h=dt(108,69,3.1);ft(h),f(n,new j(h,{depth:12,bevelEnabled:!0,bevelSegments:2,bevelSize:.55,bevelThickness:.6,curveSegments:t?8:14}),a,0,0,-6);for(let e of[-54.3,54.3])p(n,i,e,0,0,.62,62,.72);for(let e of[-34.5,34.5])p(n,i,0,e,0,102,.6,.72);let g=[];for(let e of[-1,1]){let t=new k;t.name=e<0?`supply`:`takeup`,t.position.set(e*22.5,2,0),n.add(t),g.push(t);let r=(e,n,r)=>f(t,new W(e,e,n,d).rotateX(ot/2),r,0,0,0);r(12.88,6,c),r(8.15,7.7,i),r(6.6,8.3,l),r(5.18,8.42,o);for(let e of[-1,1]){m(t,l,0,0,e*4.05,6.28,.55);for(let n=0;n<6;n++){let r=lt*n/6;p(t,l,4.84*st(r),4.84*ct(r),e*4.53,2.43,1.75,1.03,.22).rotation.z=r,p(t,n===0?u:a,8.48*st(r+.37),8.48*ct(r+.37),e*3.23,1.63,.98,.44).rotation.z=r+.37}for(let n=0;n<4;n++)m(t,n%2?o:c,0,0,e*3.07,9.78+.8*n,.2)}}let _=new X({color:0xbad5fc,roughness:.12,transparent:!0,opacity:.105,depthWrite:!1});for(let e of[-1,1]){let r=new k;r.rotation.y=e<0?ot:0,n.add(r);let u=dt(96,56,1.25);ft(u);let h=new z(u,t?9:16),g=h.attributes.position;for(let e=0;e<g.count;e++)h.attributes.uv.setXY(e,.5+g.getX(e)/96,.5+g.getY(e)/56);f(r,h,ut(e<0,t),0,0,6.72),p(r,o,0,2,2.6,14.1,11.1,1);for(let e of[-1,1]){p(r,c,e*5.2,2,4.6,3.59,10.96,.32);for(let t=0;t<5;t++)p(r,i,e*(4+t*.61),2,4.9,.26,11,.2);m(r,a,e*22.5,2,6.47,12.96,.39),m(r,i,e*22.5,2,5.2,12.6,.33);for(let t of[-1,1]){let n=e*49.76,a=t*29.84;m(r,i,n,a,6.6,2.07,.35),f(r,new W(1.76,1.88,.5,14).rotateX(ot/2),s,n,a,6.76);for(let e of[0,ot/2])p(r,o,n,a,7.06,2.36,.44,.12).rotation.z=e+t*.31}for(let t of[-1,1])p(r,i,e*51.41,t*15,6.69,.55,23,.21);p(r,s,0,e*32.64,6.66,91,.38,.28);for(let t=0;t<8;t++)p(r,i,e*(40-t*1.4),-30.5,6.66,.56,2.85,.29)}for(let e=-2;e<=2;e++)p(r,l,2.16*e,2,5.63,.35,e?3.4:5.74,.44);p(r,_,0,2,6.04,13.92,10.74,.27);for(let e of[-1,1])f(r,new P(7.21,12.73,d),_,e*22.5,2,5.53)}return g}var{PI:mt,sin:ht,cos:gt,abs:_t}=Math,vt=2*mt;function yt(e,t){let n=new k;n.scale.setScalar(.001),e.add(n);let r=21347,i=()=>(r=Math.imul(r,48271)>>>0)/4294967296,a=document.createElement(`canvas`),o=a.getContext(`2d`);a.width=a.height=256,o.fillStyle=`#ccc`,o.fillRect(0,0,256,256);for(let e=0;e<32e3;e++)o.fillStyle=e%3?`#1e120c26`:`#ffffff65`,o.fillRect(256*i(),256*i(),2.3*i(),2.1*i());for(let e=0;e<82;e++){let e=256*i(),t=256*i();o.beginPath(),o.moveTo(e,t),o.lineTo(e+28*i(),t+(i()-.5)*16),o.lineWidth=.6,o.strokeStyle=`#4836215f`,o.stroke()}let s=new Z(a);s.wrapS=s.wrapT=D;let c=(e,t,n=.89)=>new X({color:e,roughness:t,metalness:n,map:s,roughnessMap:s,bumpMap:s,bumpScale:42e-6,side:2}),l=c(0xdcd9bf,.39),u=c(0x9a998e,.47,.86),d=c(2170401,.59,.63),f=c(1117714,.63,.54),p=t?64:112;function m(e,t,r=0,i=0){let a=e.attributes.position;for(let t=0;t<a.count;t++)e.attributes.uv.setXY(t,(a.getX(t)+.69*a.getZ(t))/15,(a.getY(t)+.25*a.getZ(t))/15);let o=new K(e,t);o.position.z=r,o.rotation.z=i,n.add(o)}let h=e=>3.38+6.78*(1-U.smoothstep(_t(e),.51,2.36));function g(e,t,n){let r=U.smoothstep(_t(e),.43,1.06),i=U.lerp(12.37-.47*t*t,11.67*gt(e),r),a=U.lerp(14.86,11.67,r)*ht(e);return new q(a+ht(e)*n,t*h(e),i+gt(e)*n)}let _=[[0,-.88,0],[0,.88,0],[0,.975,.18],[.2,1,-.04],[.92,1,-.04],[1,.96,-.12],[1,.91,.05],[1,.68,.12],[1,.36,.19],[1,0,.24],[1,-.36,.19],[1,-.68,.12],[1,-.91,.05],[1,-.96,-.12],[.92,-1,-.04],[.2,-1,-.04],[0,-.975,.18],[0,-.88,0]],v=new b(1,1,p,_.length-1),y=v.attributes.position;for(let e=0;e<_.length;e++){let[t,n,r]=_[e];for(let i=0;i<=p;i++){let a=(i/p-.5)*vt,o=new q((9.46+r)*ht(a),.97*n*h(a),(9.46+r)*gt(a));o.lerp(g(a,n,r),t),y.setXYZ(i+e*(p+1),o.x,o.y,o.z)}}v.computeVertexNormals(),m(v,u);function x(e,n,r,i=0){let a=new fe(e);m(new ne(a,(t?2:4)*e.length,n,t?5:7),r,0,i)}for(let e of[-1,1]){let t=(t,n,r,i,a)=>Array.from({length:r},(o,s)=>g(e*U.lerp(t,n,s/(r-1)),i(s/(r-1)),a(s/(r-1))));for(let e of[-1,1]){x(t(.17,2.28,24,()=>e*.903,()=>.074),.29,l);let n=t=>e*.57*ht(t*mt*3.16+.2);x(t(.753,2.309,36,n,()=>.145),.92,d),x(t(.775,2.27,36,n,t=>.73+.24*e*gt(t*mt*3.16)),.43,l),x(t(.369,.827,8,t=>e*(.863-.478*t),()=>.074),.57,d),x(t(.38,.812,8,t=>e*(.86-.47*t),()=>.482),.24,l)}for(let t of[.807,1.352,1.913]){let n=g(e*t,0,.6);m(new I(t<1.5?1.31:.87).scale(.7,1.27,.39).rotateY(t*e).translate(n.x,n.y,n.z),l)}}m(new T([[0,12.33],[8.95,12.33],[9.54,12.56],[9.46,12.91],[9.23,13.07],[8.78,13.12],[8.46,12.81],[0,12.81]].map(([e,t])=>new $(e,t)),p).rotateX(mt/2),f);for(let[e,n,r]of[[9.34,.27,u],[8.98,.406,l],[8.56,.171,d]])m(new ve(e,n,t?7:12,p),r,13.04);function S(e,n,r){let i=e=>new fe(e.map(([e,t])=>new q(e,t,0))),a=i(e),o=i(n),s=t?15:32,c=[[-.01,-.36],[0,-.17],[.038,.017],[.117,.076],[.283,.14],[.5,.165],[.717,.14],[.883,.076],[.962,.017],[1,-.17],[1.01,-.36]],u=new b(1,1,s,c.length-1);for(let e=0;e<=s;e++){let t=e/s,n=a.getPointAt(t),r=o.getPointAt(t),i=13+.65*Math.sin(mt*(.03+.965*t))-.54*U.smoothstep(t,.76,1),l=U.smoothstep(t,0,.07);for(let t=0;t<c.length;t++){let[a,o]=c[t];u.attributes.position.setXYZ(t*(s+1)+e,U.lerp(n.x,r.x,a),U.lerp(n.y,r.y,a),i+o-.32*(1-l))}}u.computeVertexNormals(),m(u,l,0,r)}for(let e=0;e<3;e++){let t=-e*vt/3;S([[-3.63,4.38],[-2.15,3.98],[-.83,3.19],[.31,2.08],[1.14,.6],[1.45,-.58]],[[-3.85,2.49],[-2.76,2.24],[-1.78,1.71],[-1.06,1.12],[-.56,.31],[-.16,-.58]],t),S([[.4,3.19],[2.65,3.36],[4.74,2.67],[6.26,1.09],[6.83,-.93],[6.61,-3.12]],[[1.45,1.69],[2.84,1.72],[4.22,1.09],[5.49,-.13],[6.12,-1.47],[6.52,-3.05]],t);for(let e of[-1,1])x(Array.from({length:23},(t,n)=>{let r=n/22,i=r*9.425;return new q(-2.44+8.74*r,5.93-8*(r-.35)**2+e*.66*ht(i),12.76+.41*ht(mt*r)+.25*e*gt(i)*ht(mt*r))}),.209,l,t);x(Array.from({length:11},(e,t)=>{let n=t/10;return new q(-.25+3.03*n,5.59+1.4*ht(n*mt),12.69+.66*ht(mt*n))}),.213,u,t)}}function bt(e,t){let n=new k;e.add(n);let r=new T([[.004,-.003],[.056,-.003],[.136,-.003],[.137,-.002],[.137,.002],[.136,.003],[.133,.003],[.131,.0016],[.067,.0016],[.061,.0024],[.056,.0024],[.004,.0024],[.004,-.003]].map(([e,t])=>new $(e,t)),t?64:112);r.rotateX(Math.PI/2);let i=new w({uniforms:{phase:{value:0},sheen:{value:new V}},vertexShader:`
   varying vec2 uvDisc;
   varying vec3 eye;
   void main(){
    uvDisc=position.xy/.137;
    vec4 view=modelViewMatrix*vec4(position,1.);
    eye=-view.xyz;gl_Position=projectionMatrix*view;
   }`,fragmentShader:`
   varying vec2 uvDisc;
   varying vec3 eye;
   uniform float phase;
   uniform vec3 sheen;
   void main(){
    float r=length(uvDisc);
    vec2 p=normalize(uvDisc);
    vec3 e=normalize(eye);
    float a=.75+.32*sin(phase)+e.x*.66;
    float d=dot(p,vec2(cos(a),sin(a)));
    float shine=pow(abs(d),14.)*.46+pow(abs(d),95.)*.51;
    float width=fwidth(r);
    float grooves=.5+.5*cos(r*440.);
    float detail=1.-smoothstep(.004,.016,width);
    float cut=mix(.76,.38+.62*grooves,detail);
    for(int i=0;i<4;i++){
     float gap=abs(r-(.491+float(i)*.138));
     cut*=.5+.5*smoothstep(.002,.011+width,gap);
    }
    vec3 tint=mix(.38*sheen+.09,.76*sheen+.21,.5+.5*d);
    vec3 body=vec3(.014,.007,.024)+(.046+.89*shine)*cut*tint;
    body+=vec3(.13,.15,.23)*pow(max(0.,1.-abs(d)),5.);
    body+=sheen*(1.-smoothstep(.003,.012+width,abs(r-.987)));
    gl_FragColor=vec4(body,1.);
    #include <colorspace_fragment>
   }`,toneMapped:!1});n.add(new K(r,i));let a=document.createElement(`canvas`),s=a.getContext(`2d`);a.width=a.height=512;let c=new Z(a);c.colorSpace=ke;let l=new K(new P(.004,.059,80),new de({map:c,toneMapped:!1}));l.position.z=.0029,n.add(l);let u=new K(new B(.0053,16,10),new X({color:0xffbc76,metalness:.8,roughness:.26}));u.position.z=.003,n.add(u);function d(e,t){if(n.visible=!!e,s.clearRect(0,0,512,512),e){let n=o[t];i.uniforms.sheen.value.set(n.base);let r=s.createLinearGradient(51,64,412,501);r.addColorStop(0,n.light),r.addColorStop(.4,n.base),r.addColorStop(1,n.edge),s.fillStyle=r,s.fillRect(0,0,512,512),s.strokeStyle=n.line,s.lineWidth=3;for(let e of[241,234,50])s.beginPath(),s.arc(256,256,e,0,Math.PI*2),s.stroke();s.fillStyle=`#24111a`,s.textAlign=`center`,s.direction=`inherit`,s.font=`800 79px "Manrope Variable", Arial, sans-serif`,s.fillText(e,256,178,382),s.font=`bold 34px monospace`,s.fillText(`CM   •   001   /   A`,256,361,362)}c.needsUpdate=!0}function f(e){i.uniforms.phase.value=e*1.41,n.position.set(.204,.006*Math.sin(e*1.3),.114),n.rotation.set(.115*Math.cos(e),-.16+.18*Math.sin(e),.31*Math.sin(e*.71)-.09)}return f(0),{print:d,pose:f}}function xt(e,t,n,r){let i=e=>new de({color:e,toneMapped:!1}),a=(t,n,r,i,a)=>{let o=new K(new Ae(t,n,r,2,.014),a);o.position.z=i,e.add(o)};a(.769,.413,.104,-.022,new X({color:1972770,roughness:.29,metalness:.64}));let s=i(0xff754f);a(.755,.399,.034,.027,s),a(.748,.392,.032,.035,i(1314325));let c=document.createElement(`canvas`),l=c.getContext(`2d`);c.width=1536,c.height=768;let u=document.documentElement.dir===`rtl`;function d(e,t,n,r,i){l.fillStyle=r,l.font=`800 `+n+`px "Manrope Variable", Arial, sans-serif`;let a=Math.min(1,i/l.measureText(e).width);l.save(),l.translate(u?80+i:80,t),l.scale(a,Math.max(a,.8)),l.fillText(e,0,0),l.restore()}function f(e,n){let r=o[n];s.color.set(r.edge);let i=l.createRadialGradient(1275,388,10,1275,388,742);i.addColorStop(0,e?r.light:`#ed4914`),i.addColorStop(.24,e?r.edge:`#7b2027`),i.addColorStop(.59,e?r.wash:`#360f22`),i.addColorStop(1,`#140e15`),l.fillStyle=i,l.fillRect(0,0,1536,768),l.direction=u?`rtl`:`ltr`,l.textAlign=u?`right`:`left`,e?(d(t.badge.toUpperCase()+`   /   `+t.proof.toUpperCase(),78,47,r.light,832),d(e,224,132,`#fff6df`,832)):(d(t.sponsor.toUpperCase(),91,70,r.light,832),d(t.yourBrand,240,143,`#fff6df`,832)),l.direction=`ltr`,l.textAlign=`left`,l.fillStyle=r.base,l.font=`800 216px "Manrope Variable", Arial, sans-serif`,l.fillText(`€50K+`,70,467,822),l.beginPath(),l.roundRect(75,538,827,157,79),l.fillStyle=r.base,l.fill(),l.direction=u?`rtl`:`ltr`,l.textAlign=u?`right`:`left`,l.translate(48,0),d(t.pitch,648,94,`#1c1120`,598),l.translate(-48,0),l.strokeStyle=`#1c1120`,l.lineWidth=15,l.beginPath(),l.moveTo(781,650),l.lineTo(847,584),l.lineTo(779,584),l.moveTo(847,584),l.lineTo(847,651),l.stroke()}f(``,`copper`);let p=new Z(c);p.colorSpace=ke,p.anisotropy=n?2:6;let m=new K(new b(.732,.366),new de({map:p,toneMapped:!1}));m.position.z=.052,e.add(m);let g=new w({toneMapped:!1,vertexShader:`
   varying vec3 axis;
   varying vec3 surface;
   varying vec3 tint;
   void main(){
    vec4 pos=vec4(position,1.);
    vec3 n=normal;
    tint=vec3(1.);
    #ifdef USE_INSTANCING
     pos=instanceMatrix*pos;
     n=mat3(instanceMatrix)*normal;
    #endif
    #ifdef USE_INSTANCING_COLOR
     tint=instanceColor;
    #endif
    axis=normalize(normalMatrix*n);
    vec4 eye=modelViewMatrix*pos;
    surface=-eye.xyz;
    gl_Position=projectionMatrix*eye;
   }`,fragmentShader:`
   varying vec3 axis;
   varying vec3 surface;
   varying vec3 tint;
   void main(){
    vec3 n=normalize(axis);
    vec3 v=normalize(surface);
    vec3 key=normalize(vec3(-.6,.81,.39));
    float diffuse=clamp(.5+.5*dot(key,n),0.,1.);
    float edge=pow(1.-clamp(dot(n,v),0.,1.),2.);
    float gleam=pow(max(0.,dot(n,normalize(key+v))),10.);
    #ifndef SOLAR_CORE
     vec3 metal=mix(vec3(.4,.014,.006),vec3(1.,.51,.17),diffuse)*tint;
     vec3 c=metal+vec3(1.,.64,.36)*(1.55*gleam+.62*edge);
    #else
     vec3 c=mix(vec3(.96,.034,.002),vec3(1.,.66,.08),diffuse*diffuse);
     c+=vec3(1.,.72,.35)*(edge+.5*gleam);
    #endif
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}),_=new h(new ve(.098,.0049,n?6:10,n?48:80),g,21),v=new Oe;for(let e=0;e<21;e++){let t=e/20-.5;v.position.set(0,0,.181*t),v.rotation.set(t*.95,t*2.7,t*3),v.scale.setScalar(.91+.14*Math.cos(t*6.28)),v.updateMatrix(),_.setMatrixAt(e,v.matrix),_.setColorAt(e,new V(e%4==0?0xfff9ea:0xffac55))}_.position.set(.184,0,.196),_.scale.setScalar(.76),e.add(_);let y=g.clone();y.defines={SOLAR_CORE:1};let x=new K(new B(.056,n?20:36,n?12:24),y);_.add(x);let S=document.createElement(`canvas`);S.width=320,S.height=220;let C=S.getContext(`2d`);C.shadowColor=`#fff`,C.shadowBlur=28,C.fillStyle=`#fff`,C.fillRect(57,55,206,110);let T=new Z(S);T.colorSpace=ke;let E=new K(new b(1.19,.82),new de({map:T,color:0xff521f,transparent:!0,opacity:.57,depthWrite:!1,blending:2}));E.position.z=-.064,E.raycast=()=>{},e.add(E);let D=new q,O,k=0;function A(){_.visible||O?.pose(k),_.rotation.set(.35+.38*Math.sin(k*.91),.98+.43*Math.cos(k*.8),-.62+k*.34),_.position.y=.009*Math.sin(k*1.1),E.material.opacity=.56+.065*Math.sin(k*1.42)}A();function j(t,n){r||(e.getWorldPosition(D).project(n),D.z<0||D.z>1||Math.abs(D.x)>1.65||Math.abs(D.y)>1.45||(k+=t,A()))}let M;function N(t){if(t?.name===M?.name&&t?.ink===M?.ink)return;M=t;let{name:r,ink:i}=t??{name:``,ink:`copper`};f(r,i),p.needsUpdate=!0,E.material.color.set(o[i].edge),_.visible=!r,r&&(O??=bt(e,n)),O?.print(r,i),A()}return{animate:j,print:N,proof:()=>M}}function St(e){let t=e?18:36;function n(e,t,n,r=0,i=0,a=0){let o=new K(t,n);return e.add(o),o.position.set(r,i,a),o}function r(e,t=0,n=0,r=0){let i=new k;return e.add(i),i.position.set(t,n,r),i}function i(t,r,i,a,o,s,c,l,u=0){return n(t,u?new Ae(s,c,l,e?1:2,u):new Q(s,c,l),r,i,a,o)}function a(e,r,i,a,o,s,c,l=s){return n(e,new W(l,s,c,t),r,i,a,o)}function o(r,i,a,o,s,c,l){return n(r,new ve(c,l,e?5:8,t),i,a,o,s)}function s(t,r,i,a,o=!1){let s=i.map(e=>new q(...e));return n(t,new ne(new fe(s),o?s.length-1:(e?3:6)*(s.length-1),a,e?5:8),r)}return{mesh:n,pivot:r,panel:i,disc:a,ring:o,curve:s}}function Ct(e,t,n,r,i){let a=r?5:9,o=i.length*(r?3:6),s=i.map(()=>new q),c=new fe(s),l=new J,u=[],d=new ie(new Float32Array(3*a*(o+1)),3).setUsage(y),f=new ie(new Float32Array(d.array.length),3).setUsage(y),p=Array.from({length:a},(e,t)=>[Math.cos(2*Math.PI*t/a),Math.sin(2*Math.PI*t/a)]);for(let e=0;e<o;e++)for(let t=0;t<a;t++){let n=e*a+t,r=e*a+(t+1)%a;u.push(n,r,n+a,r,r+a,n+a)}l.setAttribute(`position`,d),l.setAttribute(`normal`,f),l.setIndex(u);let m=new K(l,t);m.frustumCulled=!1,e.add(m);let h=new be,g=new q,_=new q,v=new q,b=new q,x=new q,S=new ce,C=new q,w=new q;function T(){e.updateWorldMatrix(!0,!1),h.copy(e.matrixWorld).invert();for(let e=0;e<i.length;e++){let[t,n,r,a]=i[e];t.updateWorldMatrix(!0,!1),s[e].set(n,r,a).applyMatrix4(t.matrixWorld).applyMatrix4(h)}c.getPoint(0,g);for(let e=0;e<=o;e++){e<o&&c.getPoint((e+1)/o,x),e===0?(b.subVectors(x,g).normalize(),_.set(1,0,0),Math.abs(b.x)>.95&&_.set(0,1,0),_.addScaledVector(b,-_.dot(b)).normalize()):(C.subVectors(e===o?g:x,w).normalize(),S.setFromUnitVectors(b,C),_.applyQuaternion(S),b.copy(C)),v.crossVectors(b,_);for(let t=0;t<a;t++){let[r,i]=p[t],o=e*a+t;C.copy(_).multiplyScalar(r).addScaledVector(v,i),f.setXYZ(o,C.x,C.y,C.z),C.multiplyScalar(n).add(g),d.setXYZ(o,C.x,C.y,C.z)}w.copy(g),g.copy(x)}d.needsUpdate=f.needsUpdate=!0,l.computeBoundingSphere()}return{wire:m,update:T}}function wt(e,t){let{mesh:n,pivot:r,panel:i,disc:a,ring:o,curve:s}=St(t),c=Math.PI*.5,l=Math.PI*2,u=(e,t,n=0)=>new X({color:e,roughness:t,metalness:n}),d=u(1644828,.39,.39);u(1052692,.89);let f=u(394761,.54),p=u(0x9a9896,.29,.7),m=u(3355191,.37,.45),h=u(0xad1212,.46),g=u(0xd0a157,.38,.55),_=u(526091,.45),v=r(e),y=r(v),x=r(y,0,.448),S=r(x,0,.41),C=r(S,-.054,-.009,.005),w=r(C);function T(e,n,r,i){let a=document.createElement(`canvas`);a.width=a.height=32;let o=a.getContext(`2d`);o.fillStyle=`#25262b`,o.fillRect(0,0,32,32);for(let e of[-1,1])for(let t=-1;t<=1;t++){o.beginPath(),o.moveTo(t*32,0),o.lineTo((t+e)*32,32);for(let[e,t]of[[8,`#676866`],[5,`#c7c7c9`],[2,`#eeefef`]])o.lineWidth=e,o.strokeStyle=t,o.stroke()}let s=new Z(a);s.wrapS=s.wrapT=D,s.repeat.set(e,n),s.anisotropy=t?1:4;let c=u(r,i,.12);return c.map=s,t||(c.bumpMap=s,c.bumpScale=23e-5),c}let E=T(86,28,5461083,.49),O=T(23,180,2105380,.87),k=document.createElement(`canvas`);k.width=512,k.height=128;let A=k.getContext(`2d`);A.font=`900 117px Arial,sans-serif`,A.fillStyle=`#f9f4e7`,A.textAlign=`center`,A.fillText(`RØDE`,256,105);let j=new Z(k);j.colorSpace=ke,j.anisotropy=4;let M=new X({map:j,roughness:.72,alphaTest:.47});i(e,d,0,-.0215,-.047,.048,.015,.099,.004),i(e,_,0,-.0285,-.061,.046,.002,.071),i(e,d,0,-.0635,-.025,.044,.086,.013,.004),i(e,d,0,-.103,-.045,.044,.01,.065,.003),a(e,p,0,-.105,-.061,.0044,.064),a(e,f,0,-.058,-.061,.018,.007),a(e,m,0,-.069,-.061,.012,.016,.018),a(e,d,0,-.135,-.061,.008,.019),a(e,p,0,-.136,-.061,.003,.069).rotation.z=c;for(let t of[-1,1])a(e,_,t*.034,-.136,-.061,.0045,.005).rotation.z=c;a(e,d,0,-.002,0,.027,.035,.017),a(e,m,0,-.011,0,.028,.002);function N(e,t,n,r){a(e,d,t,n,0,r,.05).rotation.x=c;for(let i of[-1,1])a(e,f,t,n,i*.025,r*.91,.0036).rotation.x=c,o(e,m,t,n,i*.027,r*.81,85e-5),a(e,p,t,n,i*.0275,r*.25,.0034).rotation.x=c,a(e,_,t,n,i*.029,r*.108,.001).rotation.x=c}function P(e,t,r){let a=r?.047:.046,o=r?.331:t-.041;N(e,0,0,.0325);for(let n of[-1,1])i(e,d,n*.013,t/2,0,.012,t-.012,.028,.003);i(e,O,0,(a+o)/2,0,.049,o-a,.043,.008),i(e,_,-.0237,(a+o)/2,-.003,.002,o-a-.006,.003);for(let t of[a,o])i(e,d,0,t,0,.05,.009,.044,.004),i(e,m,0,t+.004,0,.05,.0014,.044);let s=n(e,new b(.091,.027),M,0,r?.26:.307,.02175);s.rotation.z=r?-c:c;for(let t of r?[.076,.267,.322]:[.066,.252,.382])i(e,f,.023,t,.006,.015,.013,.031,.003),i(e,m,.029,t,.014,.013,.011,.014,.003),i(e,f,.031,t,.014,.002,.005,.015)}P(y,.448,!1),P(x,.41,!0),N(S,0,0,.026),a(S,p,-.029,-.004,0,.008,.056).rotation.z=c,a(S,f,-.049,-.004,.003,.013,.016).rotation.z=c,w.rotation.z=1.48;let F=r(w,0,.098,0);a(F,d,0,-.025,0,.026,.13,.0255),a(F,m,0,-.085,0,.0265,.006),a(F,_,0,-.076,0,.0262,.002),a(F,_,0,.051,0,.0235,.077),a(F,E,0,.053,0,.0258,.072),a(F,m,0,.09,0,.0255,.005,.022),a(F,E,0,.0924,0,.0218,.0016),a(F,d,0,.0165,0,.0266,.0045);for(let e of[-.025,.025])i(F,d,e,.054,0,.0018,.072,.003);a(F,g,0,.002,.0255,.0029,.0017).rotation.x=c;for(let e of[-.066,-.018])o(F,_,0,e,0,.028,.0035).rotation.x=c,o(F,d,0,e,0,.058,.0023).rotation.x=c;for(let e=0;e<8;e++){let t=e/8*l,n=Math.sin(t),r=Math.cos(t);a(F,d,.058*n,-.042,.058*r,.0017,.057);for(let e of[-1,1]){let i=t+e*.49;s(F,f,[[n*.058,-.067,r*.058],[Math.sin(i)*.029,-.042,Math.cos(i)*.029],[n*.058,-.016,r*.058]],.00124,!0)}}s(F,d,[[0,-.05,-.058],[0,-.08,-.061],[0,-.098,-.047],[0,-.098,0]],.005);for(let e of[-1,1])s(F,d,[[.045*e,-.067,-.036],[.036*e,-.094,-.028],[0,-.098,-.023]],.0033);a(F,m,0,-.096,0,.014,.016),a(F,d,0,-.124,0,.0105,.047),a(F,p,0,-.113,0,.0108,.004),a(F,f,0,-.149,0,.0108,.024,.008);for(let e=0;e<4;e++)a(F,d,0,-.143-.004*e,0,.0106-65e-5*e,.0014);let I=T(115,115,1381660,.97);Object.assign(I,{transparent:!0,opacity:.76,depthWrite:!1,side:2});let L=r(F,0,.045,.128);o(L,d,0,0,0,.078,.0035),o(L,_,0,0,.001,.074,.0018),n(L,new oe(.076,t?36:72),I),s(F,d,[[0,-.043,.058],[0,-.055,.071],[0,-.055,.11],[0,-.049,.128],[0,-.031,.128]],.0035),i(L,d,0,-.077,0,.021,.013,.014,.003),a(L,m,0,-.09,0,.0078,.015);let ee=Ct(e,h,.0039,t,[[e,.003,.01,.019],[e,.024,.013,.022],[y,.029,.066,.014],[y,.029,.252,.014],[y,.029,.382,.014],[y,.037,.433,.015],[y,.034,.466,.016],[x,.034,.012,.014],[x,.029,.076,.014],[x,.029,.267,.014],[x,.029,.322,.014],[x,.034,.393,.012],[S,-.018,.034,.017],[F,.014,-.186,.003],[F,0,-.179,0],[F,0,-.154,0]]),R=-1;function z(e){if(e===R)return;R=e,v.rotation.y=.087+.57*e,y.rotation.z=-.348+.245*e;let t=1.135+.174*e;x.rotation.z=t-y.rotation.z,S.rotation.z=-t,C.rotation.y=-1.047-.19*e,C.rotation.x=.033-.12*e,ee.update()}return z(0),{pose:z,moving:[v,y,x,S,C,ee.wire],head:F}}function Tt(e,t){let{panel:n,disc:r,pivot:i,mesh:a}=St(t),o=i(e);o.scale.setScalar(.001);let s=new X({color:0xe9e9ee,roughness:.245}),c=new X({color:0xc2c3c7,roughness:.41}),l=new X({color:0x9ea0a6,roughness:.28,metalness:.65}),u=new X({color:5132371,roughness:.54}),d=new X({color:723982,roughness:.59}),f=new X({color:8488578,emissive:3599992,emissiveIntensity:0}),p=(e,n,r,i,o,s,c,l)=>{let u=a(e,new B(1,t?13:24,t?9:16),n,r,i,o);return u.scale.set(s,c,l),u};function h(e,n){let r=t?28:56,i=[],o=[],c=[],l=e=>Math.sign(e)*Math.abs(e)**.77;for(let[e,[t,a,s]]of n.entries())for(let u=0;u<r;u++){let d=2*Math.PI*u/r;i.push(t*l(Math.cos(d)),s,a*l(Math.sin(d))),o.push(u/r,e/n.length);let f=r*e+u,p=r*e+(u+1)%r;e&&c.push(f-r,f,p,p,p-r,f-r)}let u=new J;u.setAttribute(`position`,new m(i,3)),u.setAttribute(`uv`,new m(o,2)),u.setIndex(c),u.computeVertexNormals(),a(e,u,s)}h(o,[[0,0,-16],[18,6,-16],[23,8,-15.8],[26.8,9.3,-14.5],[29,10.38,-12],[30.1,10.99,-8],[30.3,11.3,-1],[30.25,11.2,9],[30,11,10],[28,9.7,10],[27,9.2,8],[0,0,7]]);let g=i(o,0,10,-11.45),_=i(g,0,-10,11.45);h(_,[[0,0,23.5],[17,5.75,23.5],[22,7.85,22.9],[25,8.88,20.78],[27.2,9.3,18.3],[27.7,9.45,12.5],[27.9,9.7,10.3],[29.8,11,10.3],[30.12,11.16,11],[29.92,10.99,17.4],[29,10.75,21],[26.4,9.38,24],[23,8.14,25.25],[19,6,25.82],[12,4,26],[0,0,26]]);for(let e of[-1,1]){let n=new B(1,t?14:28,t?6:14,0,2*Math.PI,0,Math.PI/2);n.scale(11.9,10.96,9.13),n.scale(-1,1,1);let r=n.attributes.normal;for(let e=0;e<r.count;e++)r.setXYZ(e,-r.getX(e),-r.getY(e),-r.getZ(e));a(_,n,c,e*13.3,11.8,0)}p(_,s,0,17.4,0,2.1,5.6,8.7),n(o,l,0,9,-11.18,24,3.8,.87,.38),r(o,l,0,10,-11.45,1.1,24).rotation.z=Math.PI/2,p(o,c,0,8.2,0,29,1.93,10.2),p(o,u,0,9.25,11,9,.67,.34),p(o,f,0,1.7,11.26,.78,.78,.17),n(o,l,0,-15.9,0,10,.39,3.64,.17),n(o,d,0,-16.081,0,8.3,.16,2.52);let v=[];for(let e of[-1,1]){let t=i(o,13.3*e,9.3,-.25);v.push(t),p(o,u,e*13.4,9.76,0,11,.59,8.5),p(t,s,0,4,.5,8,7.36,8.1).rotation.z=-.49*e,p(t,s,e*3,-1,4,3.8,6,3.87),p(t,c,-6.8*e,3,-.45,4.7,4.8,5.6),p(t,d,-10*e,3,-.5,1.65,2.8,3.3),p(t,d,-e,10.9,1,1.24,.52,3).rotation.y=-.44*e,p(t,d,3.7*e,3.5,7.62,1.15,2.57,.54).rotation.z=-.43*e,p(t,l,-3.3*e,5.4,7.9,.8,.86,.27)}return{moving:[g,...v],pose:e=>{g.rotation.x=-1.87*e,f.emissiveIntensity=2.2*e;for(let[t,n]of v.entries()){let r=U.smoothstep(e,.7+.04*t,1);n.rotation.z=(t?1:-1)*r*.16,n.position.y=9.3+.64*r}}}}function Et(e,t,n){let r=t===`ath`,i=r?.074:.133,a=r?1.078:1,o=new k;o.scale.setScalar(.001),e.add(o);let s=(e,t,n=0)=>new X({color:e,roughness:t,metalness:n}),c=s(r?1908003:2237224,r?.32:.58),l=s(1381658,.86),u=s(r?2368297:1908001,r?.43:.7),d=s(3289399,.52),f=s(592141,.63),p=s(r?0xb5b0a7:6645105,.34,.61),h=s(4473673,.29,.26);function g(e,t,n,r=0,i=0,a=0){let o=new K(t,n);return o.position.set(r,i,a),e.add(o),o}function _(e,t,r,i=n?7:14){let a=new fe(e.map(e=>new q(...e)));g(o,new ne(a,i,t,n?4:6,!1),r)}function v(e,t,r,i,a,s){g(o,new W(i,i,a,n?9:16),s,e,t,r).rotation.z=Math.PI/2}let y=41.45*a*(n?Math.cos(Math.PI/38):1)-37.5;function b(e,t,r,i,a=!1){let s=n?17:36,c=e.length,l=[],u=[],d=[];for(let n=0;n<=s;n++){let r=(2*n/s-1)*i,o=Math.sin(r),f=Math.cos(r),p=a?.35+.65*Math.sqrt(Math.max(0,1-(r/i)**4)):1;for(let r=0;r<c;r++){let[i,a]=e[r],m=t+i*p;if(l.push(m*o,y+a*p-9*f,-56-(m+5)*f),u.push(n/s,r/c),n===s)continue;let h=n*c+r,g=n*c+(r+1)%c;d.push(h,g,h+c,g,g+c,h+c)}}for(let e of[0,s*c])for(let t=1;t<c-1;t++)e?d.push(e,e+t,e+t+1):d.push(0,t+1,t);let f=new J;f.setAttribute(`position`,new m(l,3)),f.setAttribute(`uv`,new m(u,2)),f.setIndex(d),f.computeVertexNormals(),g(o,f,r)}let x=r?61:59,S=r?14:11;if(b([[3,-S+2],[3,S-2],[2,S],[0,S],[-2,S-2],[-2,2-S],[0,-S],[2,-S]],x,c,Math.PI/2),b([[1,-S+1],[1,S-1],[-1,S],[-5,S-1],[-8,S-5],[-9,0],[-8,5-S],[-5,1-S],[-1,-S]],x-2,u,r?1.24:1.04,!0),!n)for(let e of[-1,1])_(Array.from({length:15},(t,n)=>{let r=(n-7)*.208;return[(x+2.7)*Math.sin(r),y-9*Math.cos(r)+e*(S-2),-56-(x+7.7)*Math.cos(r)]}),.49,d,34);for(let e of[-1,1]){let t=new k;t.position.set(35*e,y,-2),t.rotation.y=(e<0?Math.PI:0)-e*i,o.add(t);function s(e,r,i=!1){let o=new T(e.map(([e,t])=>new $(e,t-35)),n?19:40);if(o.rotateZ(-Math.PI/2),i&&!n){let e=o.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getY(t),r=e.getZ(t),i=Math.atan2(n,r),a=.5+.5*Math.sin(16*i+Math.sin(7*i)+.11*e.getX(t)),o=1-.009*a**4*Math.cos(i)**2;e.setXYZ(t,e.getX(t)+.33*a,n*o,r*o)}}o.scale(1,a,1),g(t,o,r)}if(s([[0,25],[27,25],[30,27]],l),s(n?[[22,27],[21,11],[24,6],[32,5],[39,8],[41,14],[41,21],[38,27],[22,27]]:[[22,27],[21,23],[20,15],[21,10],[24,6],[28,4.7],[33,4.9],[37,6],[40,9],[41,13],[41,20],[40,24],[38,27],[22,27]],u,!0),s([[40,21],[41.45,22],[41.2,23],[40,23.5]],d),s([[38,25],[39,26],[39,29],[37,30]],f),s(r?[[36,29],[38,30],[38,32],[35,34],[34,42],[32,45],[28,46],[0,46]]:[[36,29],[38,30],[38,36],[37,39],[34,42],[28,44],[0,44]],c),r?(s([[33,42],[34,43],[33,45],[31,46],[29.5,46],[29,45]],p),s([[29,45],[29.6,46.6],[27,49],[19,51.4],[0,51.4]],c),s([[23,50],[23,51],[22.6,51.3],[22.1,51]],h)):(s([[26,43],[27,44],[26,45],[24,45],[24,44]],f),s([[20,44],[20,46],[18,47],[0,47]],c)),g(o,new Q(4,r?16:12,27),h,e*(x-.6),y,-48),g(o,new Q(7,r?23:18,13),f,e*x,y,-56),r){for(let t of[-1,1])_([[61*e,y,-36],[59*e,y+t*21,-30],[48*e,y+t*34,-19],[37*e,y+t*38,-3]],3.2,c),v(38*e,y+t*36,-4,4.9,12,h),v(44*e,y+t*36,-4,2.4,1.3,p);_([[59*e,y-8,-53],[52*e,y-12,-48],[46*e,y-10,-50],[41*e,y-8,-36]],1.18,f)}else _([[59*e,y,-43],[60*e,y,-27],[58*e,y,-6],[49*e,y,0]],5,c),v(53*e,y,0,13.3,16,c),v(61*e,y,0,9.3,1.2,h),v(62*e,y,0,7.7,1.3,c),_([[57*e,y-7,-50],[61*e,y-13,-34],[50*e,y-18,-18],[43*e,y-14,-28]],1.5,f);if(v(x*e,y,-56,3,8.5,h),!n)for(let t=0;t<4;t++)v((x+2)*e,y,-48+t*4,1.1,1,f)}let C=r?-47:-46,w=r?-10:-9,E=r?49:51;function D(e,t,r,i){g(o,new W(t,t,r,n?10:16),i,C,w,E-e).rotation.x=Math.PI/2}if(_([[-37,w,25],[-41,w,31],[C,w,35],[C,w,39]],4.8,c),D(13,5.25,14,c),D(6,4.35,2,p),D(3,3.8,6,f),r)D(.25,2.35,.8,h);else for(let e=0;e<3;e++)D(1.7+e*1.35,4,.65,c)}function Dt(e,t){let n=new k;n.scale.setScalar(.001),n.position.y=-.025,e.add(n);let r=new X({color:2368810,roughness:.5}),i=new X({color:1513500,roughness:.84}),a=new X({color:460811,roughness:.62}),o=new X({color:8882058,metalness:.65,roughness:.29}),s=(e,t,r=0,i=0,a=0)=>{let o=new K(e,t);return o.position.set(r,i,a),n.add(o),o},c=[[-60,1,3,5,0],[-58,1,18,16,0],[-53,1,27,19,0],[-37,0,30,26,2],[-16,0,30,35,7],[9,-1,31,45,13],[26,-1,31,44,12],[43,-2,28,34,8],[55,-4,20,19,3],[60,-5,2,7,0]],l=new fe(c.map(([e,t,n])=>new q(t,n,e)),!1,`catmullrom`),u=new fe(c.map(([e,,,t,n])=>new q(t,n,e)),!1,`catmullrom`);function d(e,t){let n=l.getPoint(e),r=u.getPoint(e),i=n.x+t*n.y,a=5+(r.x-5)*(1-.32*t**4-.156*t-.088*t*t);return new q(i,a,n.z)}function f(e,n){let r=t?12:26,i=t?28:52,a=[],o=[];for(let e=0;e<=i;e++)for(let t=0;t<=r;t++){let s=e*(r+1)+t;a.push(n(e/i,t/r)),e<i&&t<r&&o.push(s,s+r+1,s+1,s+1,s+r+1,s+r+2)}let c=new J().setFromPoints(a);return c.setIndex(o),c.setAttribute(`uv`,new ie(new Float32Array(a.length*2),2)),c.computeVertexNormals(),s(c,e)}f(a,(e,t)=>d(e,t*2-1).add(new q(0,-1.7,0))),f(r,(e,t)=>d(.445+.555*e,t*2-1));for(let e of[-1,1])f(r,(t,n)=>d(.436*t,e<0?n*.977-1:.023+n*.977)),f(i,(t,n)=>{let r=d(t,e),i=e<0?1-n:n,a=e<0?u.getPoint(t).y:0;return r.x+=e*(a*i**5+1.6*Math.sin(i*Math.PI*2)),r.y=r.y*(1-i)+2*i,r});f(a,(e,t)=>{let n=d(e,1-t*2);return n.y=1.98,n.x-=t*u.getPoint(e).y,n});for(let e of[0,1])f(i,(t,n)=>{let r=d(e,e?1-2*n:2*n-1);return r.y=2+t*(r.y-2),r});function p(e,t,r,a,s,c=!1){let l=new k;n.add(l),l.position.set(e,t,r),c&&(l.rotation.y=Math.PI/2);let u=new K(new W(a,a,s,32),o);u.rotation.z=Math.PI/2,l.add(u);for(let e=0;e<28;e++){let t=e*Math.PI/14,n=new K(new Q(s-.5,.48,.68),i);n.position.set(0,Math.sin(t)*a,Math.cos(t)*a),n.rotation.x=-t,l.add(n)}}s(new Ae(11,7,23,2,3),a,0,24,-33).rotation.x=-.37,p(0,26,-32,7.3,8),p(-31,20,-17,5.3,19,!0),s(new Ae(8,3,7,2,1.4),a,0,36,-13).rotation.x=-.35;for(let e of[-19,-5])s(new Ae(4,4,12,2,1.5),a,-30,12,e);s(new Ae(12,2,11,2,1),r,-36,3,9);for(let e=0;e<8;e++){let t=[];for(let n=0;n<=12;n++){let r=d(.45+n*.019+e*.012,-1),i=.15+e*.075,a=u.getPoint(.45+n*.019+e*.012).y;r.x-=a*i**5+1.6*Math.sin(i*Math.PI*2)+.08,r.y=r.y*(1-i)+2*i,t.push(r)}s(new ne(new fe(t),14,.38,4,!1),r)}}var Ot=[`esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◇ ▣`,`± 1 2 3 4 5 6 7 8 9 0 - = ⌫:2`,`tab:1.5 Q W E R T Y U I O P [ ] ↵:1.5`,`caps:1.8 A S D F G H J K L : ; enter:2.2`,`shift:2.3 Z X C V B N M , . / shift:2.7`,`fn ctrl alt ⌘:1.3 _:5.4 ⌘:1.3 alt ← ↑ ↓ →`],kt=[`del end pg↑ pg↓`,`num / × −`,`7 8 9 +`,`4 5 6 =`,`1 2 3 ↵`,`0:2 . ↲`];function At(e,t,n){let r=[],i=t?.28:.424,a=t?.103:.129,o=i/(t?15:19.25),s=a/6,c=t?.0034:.009,l=t?.008:.013,u=document.createElement(`canvas`);u.width=n?1024:2048,u.height=Math.round(u.width*a/i);let d=u.width/i,f=u.getContext(`2d`);f.textBaseline=`middle`,f.textAlign=`center`;let p=new Z(u);p.colorSpace=ke,p.anisotropy=n?2:6;let m=new X({map:p,roughness:.48,metalness:.07,emissiveMap:p,emissive:0xffffff,emissiveIntensity:t?.19:.45}),h=[],g=new k;e.add(g);let _=(e,n,u,p,_,v)=>{let y=p*o,b=s,x=t?.0016:.0012,S=e===`_`,C=(n+i/2)*d,w=(u+a/2)*d,T=12+208*(.5+.5*Math.sin(13*n+.2*_));f.fillStyle=t?`#17161b`:`hsl(`+T+` 83% 56%)`,f.fillRect(C-y*d/2-1,w-b*d/2-1,y*d+2,b*d+2),f.fillStyle=S&&!t?`#bc1e15`:!t&&v===0&&_===0?`#ab1c1a`:t?`#131317`:`#17171b`;let E=(t?5e-4:.00135)*d;f.beginPath(),f.roundRect(C-y*d/2+E,w-b*d/2+E,y*d-2*E,b*d-2*E,d*.0018),f.fill(),f.fillStyle=t?`#d7d4ce`:`#f6efe5`,f.font=`600 `+Math.round(d*(e.length===1?.0053:.0037))+`px sans-serif`,S||f.fillText(e,C,w,y*d*.72);let D=new Ae(y-x,c,b-x,1,t?.0013:.0023),O=D.getAttribute(`position`),k=D.getAttribute(`uv`);for(let e=0;e<O.count;e++){let r=t?1:1-.09*(O.getY(e)/c+.5),o=O.getX(e),s=O.getZ(e);k.setXY(e,.5+(n+o*r)/i,.5-(u+s*r)/a);let l=Math.max(0,1-(o*o+s*s)*12e3);O.getY(e)>0&&O.setY(e,O.getY(e)-l*38e-5)}if(D.computeVertexNormals(),D.translate(n,l+c*.5,u),!t&&n<o*5.45&&_===3&&v>=1&&v<=8){let e=new K(D,m);e.userData.note=r.length,g.add(e),r.push(e)}else h.push(D)};return Ot.forEach((e,n)=>{let r=-i*.5,a=e=>e.split(` `).forEach((e,t)=>{let[i,a]=e===`:`?[`:`,`1`]:e.split(`:`),c=Number(a||1);_(i,r+o*c*.5,(n-2.5)*s,c,n,t),r+=o*c});a(e),t||(r=-i*.5+15.25*o,a(kt[n]))}),g.add(new K(me(h),m)),h.forEach(e=>e.dispose()),r}function jt(){let e={value:1},t=new X({color:723727,roughness:.43,metalness:.1,envMapIntensity:.22});return t.onBeforeCompile=t=>{t.uniforms.benchLight=e,t.vertexShader=`varying vec3 bench;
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
   `)},{material:t,light:e}}var Mt=[`▤`,`›_`,`◎`,`♫`,`▧`,`☼`],Nt=[`#ff926b`,`#6ed5ed`,`#92eba2`],Pt=2*Math.PI;function Ft(e,t,n,r,i,a,o){e.fillStyle=o,e.beginPath(),e.roundRect(t,n,r,i,a),e.fill()}function It(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n.getContext(`2d`)}function Lt(e,t){let n=t?496:816,r=n*9/16,i=It(n,r),a=i.createImageData(n,r),o=a.data;for(let t=0,i=0;t<r;t++)for(let a=0;a<n;a++,i+=4){let s=a/n,c=t/r,l=c+(Math.sin(6*s-2.8*c+e)*.13+.28*s)+.07*Math.sin(c*4+s*5),u=l*4.3-Math.floor(l*4.3),d=Math.sin(a*77+t*17)*3,f=(.3+.7*s)*(.58*(1-u)**3+.36*(1-c)+.23*Math.cos(l*8.6)),p=Math.exp(-u*137)*(.4+.6*c);o[i]=d+18+(e?51:137)*f+69*p,o[i+1]=d+18+(e?72:62)*f+56*p,o[i+2]=d+30+(e?122:102)*f+48*p,o[i+3]=255}return i.putImageData(a,0,0),i.canvas}var Rt=new Map;function zt(e,t,n,r,i){let a=r+`-`+i,o=Rt.get(a);if(!o){let e=Math.ceil(r*1.35),t=It(2*e,2*e);Bt(t,e,e,r,i),o=t.canvas,Rt.set(a,o)}e.drawImage(o,t-o.width/2,n-o.height/2)}function Bt(e,t,n,r,i){e.save(),e.translate(t,n),e.strokeStyle=i;for(let t=0;t<52;t++){let n=r*(.29+.0123*t);e.beginPath(),e.globalAlpha=.44+.44*Math.cos(t*.17);for(let r=0;r<=180;r++){let i=r*Pt/180,a=n*(1+.085*Math.cos(i*4+.032*t)+.14*Math.sin(i*2-.019*t));e.lineTo(a*Math.cos(i+.2),a*Math.sin(i+.2))}e.stroke()}e.restore()}var Vt=[`27.seq`,`A-Z.txt`,`80.mid`,`León.webp`];function Ht(e,t,n,r,a){let o=1120,s=Nt[n?.theme??0],c=`#f3eee6`,l=`#92c6ff`,u=`#a3afbf`,d=(t,n,r,i=18,a=c,o=!1,s=1100)=>{e.fillStyle=a,e.font=(o?`650 `:``)+i+`px `+(o?`sans-serif`:`monospace`),e.fillText(t,n,r,s)};e.save(),e.scale(e.canvas.width/o,e.canvas.height/630),e.drawImage(r,0,0,o,630),e.fillStyle=`#11151cde`,e.fillRect(0,0,o,39),d(`S / 27`,19,26,21,s,!0),d(t?`B    GAWFOLK`:`A    MACBOOK`,128,26,16),d(`●    80 BPM     ◖◗    48 kHz`,802,26,16,c,!1,297);let f=n?n.windows.filter(e=>e.side===t):[{side:t,id:t?`player`:`files`,x:t?.58:.24,y:.41,title:t?`FILO DI RITORNO`:`CAMERA MIA`}];f.length||zt(e,540,308,216,t?l:s);let p=i();for(let{id:t,title:r,x:i,y:o}of f){e.save();let f=26+Math.round(i*198),m=53+Math.round(o*79);if(e.translate(f,m),e.shadowBlur=24,e.shadowOffsetY=9,e.shadowColor=`#08051499`,Ft(e,0,0,868,428,15,`#505363`),e.shadowBlur=e.shadowOffsetY=0,e.shadowColor=`transparent`,Ft(e,1,1,866,426,14,n?.contrast?`#020305`:`#151820`),Ft(e,2,2,864,44,13,`#30323b`),d(Mt[Me.indexOf(t)]+`   `+r,24,31,20,c,!0,620),d(`⇄    −    ×`,702,31,20,u),t===`files`){d(`04  /  04`,26,91,16,l),Vt.forEach((t,r)=>{let i=114+63*r;(n?.file===t||!n&&!r)&&Ft(e,17,i,249,51,9,`#354459`),Ft(e,33,i+15,21,21,4,[s,l,`#a8cd85`,`#cf9cff`][r]),d(t,73,i+34,22)});for(let[t,n,r,i]of[[535,243,92,l],[684,151,46,`#83cf98`],[711,295,58,s],[410,133,52,`#d292e8`],[408,324,20,`#9cc0fc`]]){e.strokeStyle=i+`88`,e.beginPath(),e.moveTo(536,243),e.lineTo(t,n),e.stroke();for(let a=0;a<82;a++){let o=a*2.39996,s=r*Math.sqrt(a/81),c=t+Math.sin(o)*s,l=n+Math.cos(o)*s*.91;e.strokeStyle=i+`71`,e.beginPath(),e.moveTo(t,n),e.lineTo(c,l),e.stroke(),Ft(e,c,l,a%9?3:7,a%9?3:7,2,i)}}d(n?.file||`S / 27`,25,398,19,s)}else if(t===`player`){Ft(e,24,70,249,250,6,`#213044`),zt(e,149,193,113,s),d(`FGG   /   01`,306,107,17,l),d(`Filo di ritorno`,305,166,48,c,!0),d(`80 BPM    ·    00:48`,306,205,20,u);let t=p?.buffer.getChannelData(0),n=p?p.time/p.duration:0;for(let r=0;r<174;r++){let i=0;if(t){let e=Math.floor(t.length*r/174);for(let n=0;n<90;n++)i=Math.max(i,Math.abs(t[e+n*29]||0))}else i=.26*Math.abs(Math.sin(r*.154)*Math.cos(r*.088))+.045*Math.cos(r*r);let a=3+Math.min(.5,Math.abs(i))*100;e.fillStyle=r/174<n?c:s,e.fillRect(305+r*3.06,273-a,2,a*2)}Ft(e,29,359,806,4,2,`#3b4454`),Ft(e,29,359,806*n,4,2,s),Ft(e,26+806*n,355,12,12,6,c),d((p?`Ⅱ`:`▷`)+`   00:`+String(Math.floor(n*48)).padStart(2,`0`),29,402,18),d(`D3     A3     E4     F4`,569,402,17,u)}else if(t===`gate`){let t=n?.stage||0;d(`S / 27     ›_`,37,115,31,s);for(let n=0;n<4;n++){let r=38+n*204;Ft(e,r,158,180,123,8,n<t?`#315346`:`#222a35`),d(String(n+1).padStart(2,`0`),r+23,236,48,n<=t?s:u),Ft(e,r,297,180,5,2,n<t?`#87e2bc`:`#39475b`)}d(`›   `+String(t)+` / 4    _`,38,385,25,l)}else if(t===`photos`){let t=a[n?.slide??0];if(t?.naturalWidth){let n=Math.min(804/t.naturalWidth,352/t.naturalHeight);e.drawImage(t,434-t.naturalWidth*n*.5,235-t.naturalHeight*n*.5,t.naturalWidth*n,t.naturalHeight*n)}d(n?.slide?`02  /  02`:`01  /  02`,29,399,16,c)}else if(t===`web`){d(`←    →    +`,36,94,23,l),d(n?.page||`Flavio Giorgio Guarini`,40,203,44,c,!0,785),d(`CAMERA MIA     /     VISIONOIR     /     NOCTURNE`,43,265,19,s);for(let t=0;t<4;t++)Ft(e,41,306+18*t,670-t*t*48,6,3,`#454e5b`)}else d(`S / 27`,36,132,34,c,!0),Nt.forEach((t,n)=>{Ft(e,42+204*n,190,170,86,8,t),d(`0`+(n+1),42+204*n,320,25)}),d(`◐   `+(n?.contrast?`1`:`0`),42,382,24,s);e.restore()}Ft(e,340,553,440,64,18,`#181c24e0`),Me.forEach((t,n)=>{let r=358+n*69;Ft(e,r,559,52,48,12,[s,l,`#83c3b0`,`#fa956d`,`#b492eb`,`#ced0d5`][n]),d(Mt[n],r+13,592,24,`#1c2431`,!0,34),f.some(e=>e.id===t)&&Ft(e,r+20,610,12,3,2,c)}),e.restore()}function Ut(t,n){let r,a=!1,o=-1,s=!0,c=[],l=[0,1].map(e=>{let n=e===0?t?672:1008:t?896:1456,r=It(n,Math.round(n*(e?.554:.606))),i=new Z(r.canvas);return i.colorSpace=ke,i.anisotropy=t?2:6,{material:new X({color:329224,metalness:.18,roughness:.22,emissive:0xffffff,emissiveMap:i,emissiveIntensity:1.04}),index:e,ctx:r,map:i,background:Lt(e,t)}});function u(){let u=!!i(),d=performance.now();if((je!==r||a!==u)&&(s=!0),!s&&(!u||n||d-o<(t?500:250)))return;let f=je;if(f?.windows.some(e=>e.id===`photos`)&&!c[f.slide]){let t=new Image;t.onload=()=>{s=!0},t.src=e+`art/`+(f.slide?`leon`:`studio`)+`.webp`,c[f.slide]=t}for(let e of l){let{ctx:t,map:n,index:r,background:i}=e,a=f?f.windows.some(e=>e.side===r&&e.id===`player`):r===1;(s||a)&&(Ht(t,r,f,i,c),n.needsUpdate=!0)}o=d,r=f,a=u,s=!1}return u(),{left:l[0].material,right:l[1].material,update:u}}async function Wt(t,n,r,i){let a=new k;t.add(a);let o=new Se;async function s(t,n,i){let a=await o.loadAsync(e+`materials/`+t+`.webp`);return a.wrapS=a.wrapT=D,a.repeat.set(n,i),a.anisotropy=r?2:8,t.endsWith(`albedo`)&&(a.colorSpace=ke),a}let[c,l,u,d,f,p,m,h]=await Promise.all([s(`oak-albedo`,1.96,2.1),s(`oak-normal`,1.96,2.1),s(`oak-roughness`,1.96,2.1),s(`lime-albedo`,2,1.3),s(`lime-normal`,2,1.3),s(`lime-roughness`,2,1.3),s(`weave-normal`,5,5),s(`weave-roughness`,5,5)]),g=(e,t={})=>new X({color:e,...t}),_=g(0xe4b098,{map:c,normalMap:l,normalScale:new $(.58,.58),roughness:.72,roughnessMap:u}),y=g(0xfffaf0,{map:d,normalMap:f,normalScale:new $(.12,.12),roughness:.95,roughnessMap:p}),x=e=>g(e,{normalMap:m,normalScale:new $(.44,.44),roughnessMap:h,roughness:.97}),S=x(0xe2d6c2),C=x(0xffeed9),w=x(2631992),E=x(9731436),O=x(7575967),A=g(0xb9c2c2,{metalness:.78,roughness:.25}),j=g(0xf6ede5,{roughness:.3}),M=0xf2e5d1,N=1316121,P=0xe6e1d8,F=new Map,I=1057,L=()=>(I=Math.imul(I,1664525)+0x3c6ef35f>>>0)/4294967296;function ee(e){return typeof e==`number`?(F.has(e)||F.set(e,g(e,{roughness:.66})),F.get(e)):e}function R(e,t,n,r,i,a){let o=new K(t,ee(n));return o.position.set(r,i,a),e.add(o),o.castShadow=o.receiveShadow=!0,o}let z=(e,t,n,i,a,o,s,c,l=0)=>R(e,l?new Ae(o,s,c,r?1:2,l):new Q(o,s,c),t,n,i,a),V=(e,t,n,...i)=>R(e,new ne(new fe(i.map(e=>new q(...e))),r?13:24,n,8),t,0,0,0),te=(e,t,n,r,i,a,o,s=a)=>R(e,new W(a,s,o,24),t,n,r,i),H=(e,t,n,r=0)=>{let i=new k;return a.add(i),i.position.set(e,t,n),i.rotation.y=r,i},G=e=>new de({color:e}),re=-.745,ie=2.86,ae=.6849999999999999,J=R(a,new b(4.23,4.14),_,-.05,re,0);J.rotation.x=-Math.PI*.5,J.castShadow=!1,z(a,y,-.05,2.1149999999999998,0,4.2,.08,4.18);for(let e of[-2.129,1.989])z(a,y,e,ae,0,.08,ie,4.03),z(a,P,e+(e>0?-.048:.048),-.699,0,.03,.095,4.02,.005);z(a,y,-.07,ae,2.01,4.1,ie,.088),z(a,P,-.07,-.699,1.954,4.1,.095,.028,.006);let Y=(e,t,n,r)=>z(a,y,(e+t)/2,(n+r)/2,-2.015,t-e,r-n,.115);Y(-2.11,-.115,re,2.11),Y(1.184,1.965,re,2.11),Y(-.115,1.184,re,.115),Y(-.115,1.184,1.584,2.11),z(a,P,-.07,-.699,-1.944,4.05,.095,.027,.005);let oe=H(.535,.86,-1.997);z(oe,G(0xe0f3ff),0,0,-.061,1.305,1.47,.012).castShadow=!1;for(let e of[-.61,0,.61])z(oe,P,e,0,.018,.072,1.47,.085,.006),z(oe,j,e,0,.072,.036,1.46,.036,.005);for(let e of[-.699,.68])z(oe,P,0,e,.031,1.31,.102,.107,.009);z(oe,j,0,-.754,.08,1.39,.047,.259,.006);for(let e=0;e<8;e++)z(oe,0xa99e8d,0,.636-e*.031,.03,1.29,.032,.016,.004).rotation.x=.12;for(let e of[-.056,.056])z(oe,A,e,-.036,.138,.021,.132,.031,.009);let se=new v(0xcce7ff,2.93,4.2,1.7);se.position.set(.66,.83,-1.76),t.add(se);let ce=H(1.337,.316,1.92,Math.PI);z(ce,P,0,0,0,.984,2.13,.066,.008);for(let e of[-.472,.472])z(ce,j,e,0,.032,.079,2.18,.076,.008);z(ce,j,0,1.078,.032,1.018,.086,.076,.007);for(let e of[-.56,.401])z(ce,j,0,e,.033,.69,e<0?.65:1.04,.02,.01),z(ce,P,0,e,.045,.643,e<0?.606:.992,.014,.006);z(ce,A,.34,-.108,.05,.058,.202,.019,.008),V(ce,A,.014,[.347,-.06,.049],[.34,-.06,.115],[.296,-.059,.126],[.21,-.06,.126]);for(let e of[-1.94,1.93])for(let t of[-1.695,.803])z(a,P,t,.158,e,.116,.094,.035,.01),z(a,j,t,.158,e-Math.sign(e)*.021,.061,.048,.014,.006);let le=H(-1.04,1.03,-1.91);for(let[e,t,n,r,i]of[[-.24,.095,.22,.21,2322257],[.027,-.029,.38,.54,1522540],[.321,.071,.157,.298,2975661]]){z(le,i,e,t,0,n,r,.012);for(let i of[-1,1])te(le,A,e+i*n*.41,t+r*.439,.012,.007,.012).rotation.x=1.57}V(le,0xbe874b,.006,[-.11,.12,.021],[-.059,.165,.021],[-.065,-.151,.021],[.005,-.157,.021],[.011,.133,.021],[.079,.123,.021],[.086,-.158,.021],[.154,-.146,.021],[.151,.114,.021]);for(let e=0;e<4;e++)z(le,0xbb513b,.321,.019+e*.043,.015,.111-e*.022,.035,.016).rotation.z=e*.36;let ue=H(.53,-.738,-.948);z(ue,O,0,0,0,1.726,.014,.75,.007);for(let e of[-1,1])for(let t=0;t<3;t++)z(ue,4745082,0,.008,(.36-t*.011)*e,1.71,.002,.003);for(let e=-3;e<=3;e++)for(let t=-1;t<2;t++)z(ue,6981258,e*.213,.008,t*.205,.053,.001,.083).rotation.y=.19;let pe=n.bed;pe.position.set(-1.086,-.231,0),pe.userData.id=`bed`,z(pe,w,-.015,-.298,0,1.935,.321,1.44,.05);for(let e of[-.82,.82])for(let t of[-.59,.59])z(pe,w,e,-.484,t,.088,.06,.088,.008);z(pe,S,0,-.124,0,1.957,.238,1.475,.093);let he=new b(1.89,1.875,r?74:184,r?68:168).rotateX(-Math.PI/2),ge=he.attributes.position;for(let e=0;e<ge.count;e++){let t=ge.getX(e),n=ge.getZ(e),r=Math.abs(n),i=Math.sin(6*t+Math.sin(7*n)*1.2),a=.127*Math.exp(-((t+.32)**2*3.1+(n+.14)**2*6)),o=.038*i*Math.sin(10*n+t*5)+.018*Math.cos(n*20+t*12+Math.sin(t*19))+.013*Math.sin(31*n-15*t+2*i),s=Math.max(0,r-.714),c=Math.max(0,t-.802),l=.006*Math.sin(81*n+13*t+Math.sin(t*39))+.0035*Math.sin(88*t-26*n);ge.setXYZ(e,.113+t-c*.72,.112+a+o+l-1.42*(s+c),n-Math.sign(n)*s*.84)}he.computeVertexNormals(),C.side=2,R(pe,he,C,0,0,0);function _e(e,t,n,i,a,o,s,c,l){let u=new B(1,r?26:52,r?18:32),d=u.attributes.position,f=e=>Math.sign(e)*Math.abs(e)**.52;for(let e=0;e<d.count;e++){let t=d.getX(e),n=d.getY(e),r=d.getZ(e);d.setXYZ(e,a*f(t),o*f(n)*(1-.11*Math.sin(17*t+12*r)*Math.cos(14*r)),s*f(r))}u.computeVertexNormals();let p=R(e,u,l,t,n,i);return p.rotation.z=c,p}for(let e of[-1,1])_e(pe,-.736,.203,.342*e,.239,.094,.316,-.42,C).rotation.x=.07*e;_e(pe,-.631,.343,.066,.19,.082,.304,-.72,S);let Z=H(-1.691,-.517,1.32);z(Z,P,0,0,0,.69,.434,.995,.012);for(let e of[-.24,.24])z(Z,j,.354,0,e,.016,.4,.466,.006),z(Z,A,.371,.12,e,.035,.021,.13,.006);let ye=(e,t,n,r,i)=>{let a=R(e,new T([[0,0],[.041,.001],[.043,.056],[.038,.106],[.044,.182],[.043,.227],[.021,.27],[.016,.299],[0,.3]].map(([e,t])=>new $(e,t)),22),i,t,n,r);return te(e,M,t,n+.147,r,.044,.065),te(e,2571085,t,n+.3,r,.018,.018),a};for(let e=0;e<7;e++)z(Z,[3682090,M,4350557][e%3],.099,.226+.016*e,.134,.218,.015,.141,.003).rotation.y=e*.081;for(let e=0;e<3;e++)ye(Z,-.12+e*.11,.217,-.328+e*.016,[1595481,5605267,2710073][e]);te(Z,j,-.04,.272,.325,.075,.106);let be=R(Z,new ve(.124,.026,16,56),j,-.044,.503,.32);be.rotation.y=1.33,be.scale.y=1.46;let xe=H(-1.78,-.31,-.85);z(xe,M,0,0,0,.395,.039,.249,.012);for(let e of[-1,1])z(xe,A,e*.161,-.211,0,.021,.416,.197);ye(xe,.065,.019,0,4093281);for(let e of[-1,1]){let t=e<0?H(-1.759,-.301,-1.467,1.45):H(.534,-.304,1.652,Math.PI);for(let e of[-.197,.197])V(t,A,.013,[e,.326,-.19],[e,.028,-.176],[e,-.022,.19],[e,-.389,.218],[e,-.42,-.19]);if(z(t,6313550,0,0,0,.441,.049,.427,.02),z(t,P,0,.201,-.21,.43,.331,.049,.023).rotation.x=-.09,_e(t,0,.1,.049,.212,.1,.158,-.14,w),e<0)for(let e=0;e<8;e++)V(t,E,.027,[-.161+e*.043,.051,-.098],[-.16+e*.043,.385,-.17],[-.16+e*.043,.392,-.248],[-.14+e*.043,.04,-.29])}let Ce=H(.51,-.607,-1.715);for(let[e,t,n,r,i,a]of[[0,0,0,1.18,.26,.409],[.071,.34,-.075,.91,.135,.264],[.56,.095,.134,.226,.459,.246]])z(Ce,w,e,t,n,r,i,a,.05),z(Ce,0xa75233,e,t+.012,n+a/2,r*.84,.014,.006),V(Ce,N,.012,[e-.09,t+.09,n+.08],[e-.06,t+.161,n+.08],[e+.06,t+.161,n+.08],[e+.09,t+.09,n+.08]);let we=H(1.751,re,-1.346,-Math.PI/2);for(let e=0;e<4;e++)z(we,P,0,e*.155+.025,0,.596,.018,.283,.009);for(let e of[-1,1])for(let t of[-1,1])te(we,A,.281*e,.255,.123*t,.01,.51);for(let e=0;e<14;e++){let t=e>=12?.34:0,n=e>=12?.325+(e-12)*.115:(e%4-1.51)*.136,r=e>=12?.023:.05+Math.floor(e/4)*.155;z(we,e>=12?N:P,n,r,t,.114,.028,.24,.013),_e(we,n,r+.041,t,.053,.047,.117,.02,e>=12?2829116:[N,7562584,5002595][e%3])}z(we,0xd3cbc0,0,.565,0,.4,.139,.24,.016);let Te=n.rack;Te.position.set(1.67,-.3879,1.642);for(let e of[-1,1])z(Te,N,0,e*.34,0,.091,.032,.485,.01),z(Te,N,.022*e,0,0,.024,.72,.027).rotation.x=.17*e;te(a,8551803,1.611,-.609,.962,.109,.266,.085),te(a,2434865,1.611,-.474,.962,.098,.006);for(let e=0;e<7;e++)z(a,M,1.57+L()*.067,-.515+L()*.051,.936+L()*.025,.055,.024,.038,.006).rotation.y=e*.45;let Ee=H(.542,re,.79,-1.94);te(Ee,A,0,.26,0,.033,.355);for(let e=0;e<5;e++){let t=.305*Math.cos(e*Math.PI*.4),n=.305*Math.sin(e*Math.PI*.4);V(Ee,N,.021,[0,.15,0],[.69*t,.128,.69*n],[t,.068,n]),te(Ee,N,t,.044,n,.044,.044).rotation.z=1.57}let De=x(4802904);z(Ee,De,0,.452,0,.521,.119,.48,.059),z(Ee,De,0,.759,-.231,.538,.635,.143,.066).rotation.x=-.09;for(let e=0;e<6;e++)z(Ee,w,0,.585+e*.075,-.157-e*.006,.432,.008,.01,.004);for(let e of[-1,1])V(Ee,N,.022,[.235*e,.441,.127],[.26*e,.654,.12],[.265*e,.665,-.11],[.228*e,.492,-.171]);let Oe=[a,Ee,pe,Te];for(let e of Oe){e.updateWorldMatrix(!0,!0);let t=new Map;e.traverse(n=>{!(n instanceof K)||Array.isArray(n.material)||!n.castShadow||e===a&&n.parent===Ee||(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n))});for(let[n,r]of t){if(r.length<2)continue;let t=e.matrixWorld.clone().invert(),i=r.map(e=>(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(t.clone().multiply(e.matrixWorld))),a=me(i);a&&(R(e,a,n,0,0,0),r.forEach(e=>{e.removeFromParent(),e.geometry.dispose()})),i.forEach(e=>e.dispose())}}let je=!0;return(e,t,n)=>{let r=(t,n)=>i?n:U.damp(t,n,4,e);se.intensity=r(se.intensity,n?.25:3.88);let a=1-U.smoothstep(t.position.x,-1.03,-.31),o=-1.94+.45*a,s=.79+.223*a;Ee.rotation.y=je?o:r(Ee.rotation.y,o),Ee.position.z=je?s:r(Ee.position.z,s),je=!1}}var Gt=`
varying vec2 st;
varying vec3 world;
uniform float time,approach,dive;
uniform vec3 ripple;
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise2(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
            mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
}
float weather(vec2 p){
 mat2 m=mat2(1.72,1.18,-1.18,1.72);
 float f=.5*noise2(p);p=m*p;
 f+=.25*noise2(p);p=m*p;
 f+=.125*noise2(p);p=m*p;
 f+=.0625*noise2(p);
 #ifndef LIGHT
 f+=.03125*noise2(m*p);
 #endif
 return f;
}
vec3 passage(vec2 p){
 float t=time*.12;
 float h=p.y+.058;
 vec2 beam=p-vec2(-.18,.064);
 float d=length(beam);
 float glow=exp(-d*3.8);
 vec3 sun=vec3(1.,.51,.21);
 vec3 fog=vec3(.32,.54,.65)*.7+sun*glow*1.65;
 vec3 sky=mix(fog,vec3(.016,.054,.099),smoothstep(.0,.68,h));
 vec2 wind=vec2(t*.3,t*.15);
 float cloud=weather(p*vec2(2.4,6.1)+wind);
 cloud+=.24*weather(p*vec2(8.,25.)-wind);
 float shade=smoothstep(.35,.68,cloud)*smoothstep(.03,.31,h);
 sky=mix(sky,vec3(.013,.029,.048)+.16*sun*glow,shade);
 sky+=sun*(.048/(.007+d)+2.4*(1.-smoothstep(.04,.053,d)))*(1.-shade);
 if(h>.025)return sky;
 float z=max(.006,-h),v=1./(z+.12);
 vec2 q=vec2(p.x*7.*v,7.8*v);
 float w=weather(q+vec2(0.,-t*3.5));
 float glints=noise2(q*vec2(5.,3.)+vec2(w*7.,t*7.));
 float shine=exp(-abs(beam.x+.13*(w-.47))*4.5/(z+.25));
 vec3 sea=mix(vec3(.006,.021,.033),fog*.74,smoothstep(.34,.79,w));
 sea+=sun*shine*(.68+4.3*smoothstep(.54,.87,glints))*smoothstep(.25,.55,w);
 sea+=vec3(.35,.59,.65)*smoothstep(.77,1.13,w+.28*glints);
 return mix(sea,sky,smoothstep(-.009,.008,h+(w-.5)*.041));
}
float field(vec2 p){
 float t=time*.65;
 float a=length(p);
 float impact=length(p-ripple.xy)-.84*ripple.z;
 float wake=cos(impact*43.)*exp(-impact*impact*22.-ripple.z*1.67);
 p=mat2(1.,.17,-.17,1.)*p;
 p.x+=.065*sin(p.y*8.+t);
 p.y+=.056*cos(p.x*8.-t);
 float turn=sin(17.*a-3.1*t+p.x*4.+cos(p.y*6.-t))*.073;
 float swell=.23*sin(dot(p,vec2(5.,4.7))+t)+.113*cos(dot(p,vec2(-6.,10.))-t*1.63);
 float vein=sin(24.*p.y+sin(11.*p.x+2.*t)*1.5+t)*.022;
 return swell+turn+vein+.005*cos(57.*p.y+sin(18.*p.x+t)*1.6+3.*t)+.11*wake;
}
void main(){
 vec2 p=st*vec2(1.,1.83);
 float r=length(p);
 float f=field(p);
 vec2 g=(vec2(field(p+vec2(.004,0.)),field(p+vec2(0.,.004)))-f)*250.;
 vec3 normal=normalize(vec3(-g*.45,1.));
 vec3 ray=reflect(normalize(world-cameraPosition),normal);
 float y=ray.y+.09*sin(ray.x*6.+time*.22);
 vec3 ice=vec3(.44,.67,.91),gold=vec3(1.,.61,.3);
 vec3 metal=mix(vec3(.009,.021,.039),ice,smoothstep(-.14,.28,y));
 metal*=.23+.82*smoothstep(.0,.22,abs(ray.x+.18));
 metal+=vec3(1.52,1.72,1.93)*exp(-abs(y-.24)*42.);
 metal+=gold*1.97*exp(-abs(y+.37+.22*ray.x)*28.);
 metal+=ice*.41*smoothstep(.77,1.,abs(ray.x));
 float edge=max(abs(st.x),abs(st.y));
 metal+=ice*(.35+.3*sin(time+8.*p.y))*pow(edge,54.);
 float rim=length(p*vec2(1.,.85))-.115-approach*.5-1.42*dive;
 rim+=.078*f+.023*sin(r*21.-time*2.7+g.x*.32);
 vec3 color=metal;
 if(rim<.19){
  vec2 vista=p*mix(1.13,3.98,dive)+g*.022*(1.-dive);
  vec3 horizon=passage(vista);
  float mask=1.-smoothstep(-.049,.042,rim);
  color=mix(metal,horizon,mask);
  color+=vec3(.26,.94,1.)*(.105*exp(-abs(rim)*11.)+1.6*exp(-abs(rim)*105.));
  color+=gold*.78*exp(-abs(rim-.073)*123.);
 }
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;function Kt(e,t,n){let r={value:.5},i={value:0},a={value:0},o={value:new q(0,0,9)},s=new w({uniforms:{time:r,approach:i,dive:a,ripple:o},defines:t?{LIGHT:1}:{},side:2,vertexShader:`
  varying vec2 st;varying vec3 world;uniform float time,approach,dive;
  void main(){
   st=uv*2.-1.;vec3 p=position;
   // Lowest point -10 mm, back plate -23 mm. Flatten at the frame and on entry.
   p.z+=.008*(1.+approach)*(1.-dive)*sin(st.x*8.+time)*cos(st.y*13.+time)*(1.-st.x*st.x)*(1.-st.y*st.y);
   world=(modelMatrix*vec4(p,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,fragmentShader:Gt}),c=new K(new b(.612,1.12,t?25:55,t?45:92),s);c.position.z=.006,c.userData.liquid=!0,e.add(c);let l=new v(7462655,.34,1.7);l.position.set(0,0,.19),e.add(l);let u=new O,d=new be;return{tick(t,a){u.setFromProjectionMatrix(d.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse)).intersectsObject(c)&&(i.value=1-U.smoothstep(a.position.distanceTo(e.position),1.2,2.95),n||(r.value+=t,o.value.z=Math.min(9,o.value.z+t),l.intensity=.44+.12*Math.sin(r.value*1.53)))},touch(e){n||o.value.set(2*e.x-1,(2*e.y-1)*1.83,0)},dive(e){a.value=e}}}var qt=ke,Jt=class e extends ge{constructor(e){super(e),this.defaultDPI=90,this.defaultUnit=`px`}load(e,t,n,r){let i=this,a=new le(i.manager);a.setPath(i.path),a.setRequestHeader(i.requestHeader),a.setWithCredentials(i.withCredentials),a.load(e,function(n){try{t(i.parse(n))}catch(t){r?r(t):console.error(t),i.manager.itemError(e)}},n,r)}parse(e){let t=this;function n(e,t){if(e.nodeType!==1)return;let a=y(e),o=!1,m=null;switch(e.nodeName){case`svg`:t=p(e,t);break;case`style`:i(e);break;case`g`:t=p(e,t);break;case`path`:t=p(e,t),e.hasAttribute(`d`)&&(m=r(e));break;case`rect`:t=p(e,t),m=s(e);break;case`polygon`:t=p(e,t),m=c(e);break;case`polyline`:t=p(e,t),m=l(e);break;case`circle`:t=p(e,t),m=u(e);break;case`ellipse`:t=p(e,t),m=d(e);break;case`line`:t=p(e,t),m=f(e);break;case`defs`:o=!0;break;case`use`:t=p(e,t);let a=(e.getAttributeNS(`http://www.w3.org/1999/xlink`,`href`)||``).substring(1),h=e.viewportElement.getElementById(a);h?n(h,t):console.warn(`SVGLoader: 'use node' references non-existent node id: `+a)}m&&(t.fill!==void 0&&t.fill!==`none`&&m.color.setStyle(t.fill,qt),x(m,L),O.push(m),m.userData={node:e,style:t});let h=e.childNodes;for(let e=0;e<h.length;e++){let r=h[e];o&&r.nodeName!==`style`&&r.nodeName!==`defs`||n(r,t)}a&&(A.pop(),A.length>0?L.copy(A[A.length-1]):L.identity())}function r(e){let t=new C,n=new $,r=new $,i=new $,o=!0,s=!1,c=e.getAttribute(`d`);if(c===``||c===`none`)return null;let l=c.match(/[a-df-z][^a-df-z]*/gi);for(let e=0,c=l.length;e<c;e++){let c=l[e],u=c.charAt(0),d=c.slice(1).trim();o===!0&&(s=!0,o=!1);let f;switch(u){case`M`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`H`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.x=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`V`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.y=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`L`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`C`:f=h(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(f[e+0],f[e+1],f[e+2],f[e+3],f[e+4],f[e+5]),r.x=f[e+2],r.y=f[e+3],n.x=f[e+4],n.y=f[e+5],e===0&&s===!0&&i.copy(n);break;case`S`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(m(n.x,r.x),m(n.y,r.y),f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`Q`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`T`:f=h(d);for(let e=0,a=f.length;e<a;e+=2){let a=m(n.x,r.x),o=m(n.y,r.y);t.quadraticCurveTo(a,o,f[e+0],f[e+1]),r.x=a,r.y=o,n.x=f[e+0],n.y=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`A`:f=h(d,[3,4],7);for(let e=0,o=f.length;e<o;e+=7){if(f[e+5]==n.x&&f[e+6]==n.y)continue;let o=n.clone();n.x=f[e+5],n.y=f[e+6],r.x=n.x,r.y=n.y,a(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],o,n),e===0&&s===!0&&i.copy(n)}break;case`m`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`h`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.x+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`v`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.y+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`l`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`c`:f=h(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3],n.x+f[e+4],n.y+f[e+5]),r.x=n.x+f[e+2],r.y=n.y+f[e+3],n.x+=f[e+4],n.y+=f[e+5],e===0&&s===!0&&i.copy(n);break;case`s`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(m(n.x,r.x),m(n.y,r.y),n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`q`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`t`:f=h(d);for(let e=0,a=f.length;e<a;e+=2){let a=m(n.x,r.x),o=m(n.y,r.y);t.quadraticCurveTo(a,o,n.x+f[e+0],n.y+f[e+1]),r.x=a,r.y=o,n.x+=f[e+0],n.y+=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`a`:f=h(d,[3,4],7);for(let e=0,o=f.length;e<o;e+=7){if(f[e+5]==0&&f[e+6]==0)continue;let o=n.clone();n.x+=f[e+5],n.y+=f[e+6],r.x=n.x,r.y=n.y,a(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],o,n),e===0&&s===!0&&i.copy(n)}break;case`Z`:case`z`:t.currentPath.autoClose=!0,t.currentPath.curves.length>0&&(n.copy(i),t.currentPath.currentPoint.copy(n),o=!0);break;default:console.warn(c)}s=!1}return t}function i(e){if(e.sheet&&e.sheet.cssRules&&e.sheet.cssRules.length)for(let t=0;t<e.sheet.cssRules.length;t++){let n=e.sheet.cssRules[t];if(n.type!==1)continue;let r=n.selectorText.split(/,/gm).filter(Boolean).map(e=>e.trim());for(let e=0;e<r.length;e++){let t=Object.fromEntries(Object.entries(n.style).filter(([,e])=>e!==``));k[r[e]]=Object.assign(k[r[e]]||{},t)}}}function a(e,t,n,r,i,a,s,c){if(t==0||n==0){e.lineTo(c.x,c.y);return}r=r*Math.PI/180,t=Math.abs(t),n=Math.abs(n);let l=(s.x-c.x)/2,u=(s.y-c.y)/2,d=Math.cos(r)*l+Math.sin(r)*u,f=-Math.sin(r)*l+Math.cos(r)*u,p=t*t,m=n*n,h=d*d,g=f*f,_=h/p+g/m;if(_>1){let e=Math.sqrt(_);t=e*t,n=e*n,p=t*t,m=n*n}let v=p*g+m*h,y=(p*m-v)/v,b=Math.sqrt(Math.max(0,y));i===a&&(b=-b);let x=b*t*f/n,S=-b*n*d/t,C=Math.cos(r)*x-Math.sin(r)*S+(s.x+c.x)/2,w=Math.sin(r)*x+Math.cos(r)*S+(s.y+c.y)/2,T=o(1,0,(d-x)/t,(f-S)/n),E=o((d-x)/t,(f-S)/n,(-d-x)/t,(-f-S)/n)%(Math.PI*2);e.currentPath.absellipse(C,w,t,n,T,T+E,a===0,r)}function o(e,t,n,r){let i=e*n+t*r,a=Math.sqrt(e*e+t*t)*Math.sqrt(n*n+r*r),o=Math.acos(Math.max(-1,Math.min(1,i/a)));return e*r-t*n<0&&(o=-o),o}function s(e){let t=v(e.getAttribute(`x`)||0),n=v(e.getAttribute(`y`)||0),r=v(e.getAttribute(`rx`)||e.getAttribute(`ry`)||0),i=v(e.getAttribute(`ry`)||e.getAttribute(`rx`)||0),a=v(e.getAttribute(`width`)),o=v(e.getAttribute(`height`)),s=.448084975506,c=new C;return c.moveTo(t+r,n),c.lineTo(t+a-r,n),(r!==0||i!==0)&&c.bezierCurveTo(t+a-r*s,n,t+a,n+i*s,t+a,n+i),c.lineTo(t+a,n+o-i),(r!==0||i!==0)&&c.bezierCurveTo(t+a,n+o-i*s,t+a-r*s,n+o,t+a-r,n+o),c.lineTo(t+r,n+o),(r!==0||i!==0)&&c.bezierCurveTo(t+r*s,n+o,t,n+o-i*s,t,n+o-i),c.lineTo(t,n+i),(r!==0||i!==0)&&c.bezierCurveTo(t,n+i*s,t+r*s,n,t+r,n),c}function c(e){function t(e,t,n){let a=v(t),o=v(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new C,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!0,r}function l(e){function t(e,t,n){let a=v(t),o=v(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new C,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!1,r}function u(e){let t=v(e.getAttribute(`cx`)||0),n=v(e.getAttribute(`cy`)||0),r=v(e.getAttribute(`r`)||0),i=new Ee;i.absarc(t,n,r,0,Math.PI*2);let a=new C;return a.subPaths.push(i),a}function d(e){let t=v(e.getAttribute(`cx`)||0),n=v(e.getAttribute(`cy`)||0),r=v(e.getAttribute(`rx`)||0),i=v(e.getAttribute(`ry`)||0),a=new Ee;a.absellipse(t,n,r,i,0,Math.PI*2);let o=new C;return o.subPaths.push(a),o}function f(e){let t=v(e.getAttribute(`x1`)||0),n=v(e.getAttribute(`y1`)||0),r=v(e.getAttribute(`x2`)||0),i=v(e.getAttribute(`y2`)||0),a=new C;return a.moveTo(t,n),a.lineTo(r,i),a.currentPath.autoClose=!1,a}function p(e,t){t=Object.assign({},t);let n={};if(e.hasAttribute(`class`)){let t=e.getAttribute(`class`).split(/\s/).filter(Boolean).map(e=>e.trim());for(let e=0;e<t.length;e++)n=Object.assign(n,k[`.`+t[e]])}e.hasAttribute(`id`)&&(n=Object.assign(n,k[`#`+e.getAttribute(`id`)]));function r(r,i,a){a===void 0&&(a=function(e){return e.startsWith(`url`)&&console.warn(`SVGLoader: url access in attributes is not implemented.`),e}),e.hasAttribute(r)&&(t[i]=a(e.getAttribute(r))),n[i]&&(t[i]=a(n[i])),e.style&&e.style[r]!==``&&(t[i]=a(e.style[r]))}function i(e){return Math.max(0,Math.min(1,v(e)))}function a(e){return Math.max(0,v(e))}return r(`fill`,`fill`),r(`fill-opacity`,`fillOpacity`,i),r(`fill-rule`,`fillRule`),r(`opacity`,`opacity`,i),r(`stroke`,`stroke`),r(`stroke-opacity`,`strokeOpacity`,i),r(`stroke-width`,`strokeWidth`,a),r(`stroke-linejoin`,`strokeLineJoin`),r(`stroke-linecap`,`strokeLineCap`),r(`stroke-miterlimit`,`strokeMiterLimit`,a),r(`visibility`,`visibility`),t}function m(e,t){return e-(t-e)}function h(e,t,n){if(typeof e!=`string`)throw TypeError(`Invalid input: `+typeof e);let r={SEPARATOR:/[ \t\r\n\,.\-+]/,WHITESPACE:/[ \t\r\n]/,DIGIT:/[\d]/,SIGN:/[-+]/,POINT:/\./,COMMA:/,/,EXP:/e/i,FLAGS:/[01]/},i=0,a=!0,o=``,s=``,c=[];function l(e,t,n){let r=SyntaxError(`Unexpected character "`+e+`" at index `+t+`.`);throw r.partial=n,r}function u(){o!==``&&(s===``?c.push(Number(o)):c.push(Number(o)*10**Number(s))),o=``,s=``}let d,f=e.length;for(let p=0;p<f;p++)if(d=e[p],Array.isArray(t)&&t.includes(c.length%n)&&r.FLAGS.test(d))i=1,o=d,u();else{if(i===0){if(r.WHITESPACE.test(d))continue;if(r.DIGIT.test(d)||r.SIGN.test(d)){i=1,o=d;continue}if(r.POINT.test(d)){i=2,o=d;continue}r.COMMA.test(d)&&(a&&l(d,p,c),a=!0)}if(i===1){if(r.DIGIT.test(d)){o+=d;continue}if(r.POINT.test(d)){o+=d,i=2;continue}if(r.EXP.test(d)){i=3;continue}r.SIGN.test(d)&&o.length===1&&r.SIGN.test(o[0])&&l(d,p,c)}if(i===2){if(r.DIGIT.test(d)){o+=d;continue}if(r.EXP.test(d)){i=3;continue}r.POINT.test(d)&&o[o.length-1]===`.`&&l(d,p,c)}if(i===3){if(r.DIGIT.test(d)){s+=d;continue}if(r.SIGN.test(d)){if(s===``){s+=d;continue}s.length===1&&r.SIGN.test(s)&&l(d,p,c)}}r.WHITESPACE.test(d)?(u(),i=0,a=!1):r.COMMA.test(d)?(u(),i=0,a=!0):r.SIGN.test(d)?(u(),i=1,o=d):r.POINT.test(d)?(u(),i=2,o=d):l(d,p,c)}return u(),c}let g=[`mm`,`cm`,`in`,`pt`,`pc`,`px`],_={mm:{mm:1,cm:.1,in:1/25.4,pt:72/25.4,pc:6/25.4,px:-1},cm:{mm:10,cm:1,in:1/2.54,pt:72/2.54,pc:6/2.54,px:-1},in:{mm:25.4,cm:2.54,in:1,pt:72,pc:6,px:-1},pt:{mm:25.4/72,cm:2.54/72,in:1/72,pt:1,pc:6/72,px:-1},pc:{mm:25.4/6,cm:2.54/6,in:1/6,pt:12,pc:1,px:-1},px:{px:1}};function v(e){let n=`px`;if(typeof e==`string`||e instanceof String)for(let t=0,r=g.length;t<r;t++){let r=g[t];if(e.endsWith(r)){n=r,e=e.substring(0,e.length-r.length);break}}let r;return n===`px`&&t.defaultUnit!==`px`?r=_.in[t.defaultUnit]/t.defaultDPI:(r=_[n][t.defaultUnit],r<0&&(r=_[n].in*t.defaultDPI)),r*parseFloat(e)}function y(e){if(!(e.hasAttribute(`transform`)||e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))))return null;let t=b(e);return A.length>0&&t.premultiply(A[A.length-1]),L.copy(t),A.push(t),t}function b(e){let t=new _e,n=j;if(e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))){let n=v(e.getAttribute(`x`)||0),r=v(e.getAttribute(`y`)||0);t.translate(n,r)}if(e.hasAttribute(`transform`)){let r=e.getAttribute(`transform`).split(`)`);for(let e=r.length-1;e>=0;e--){let i=r[e].trim();if(i===``)continue;let a=i.indexOf(`(`),o=i.length;if(a>0&&a<o){let e=i.slice(0,a),t=h(i.slice(a+1));switch(n.identity(),e){case`translate`:if(t.length>=1){let e=t[0],r=0;t.length>=2&&(r=t[1]),n.translate(e,r)}break;case`rotate`:if(t.length>=1){let e=0,r=0,i=0;e=t[0]*Math.PI/180,t.length>=3&&(r=t[1],i=t[2]),M.makeTranslation(-r,-i),N.makeRotation(e),P.multiplyMatrices(N,M),M.makeTranslation(r,i),n.multiplyMatrices(M,P)}break;case`scale`:if(t.length>=1){let e=t[0],r=e;t.length>=2&&(r=t[1]),n.scale(e,r)}break;case`skewX`:t.length===1&&n.set(1,Math.tan(t[0]*Math.PI/180),0,0,1,0,0,0,1);break;case`skewY`:t.length===1&&n.set(1,0,0,Math.tan(t[0]*Math.PI/180),1,0,0,0,1);break;case`matrix`:t.length===6&&n.set(t[0],t[2],t[4],t[1],t[3],t[5],0,0,1)}}t.premultiply(n)}}return t}function x(e,t){function n(e){I.set(e.x,e.y,1).applyMatrix3(t),e.set(I.x,I.y)}function r(e){let n=e.xRadius,r=e.yRadius,i=Math.cos(e.aRotation),a=Math.sin(e.aRotation),o=new q(n*i,n*a,0),s=new q(-r*a,r*i,0),c=o.applyMatrix3(t),l=s.applyMatrix3(t),u=j.set(c.x,l.x,0,c.y,l.y,0,0,0,1),d=M.copy(u).invert(),f=N.copy(d).transpose().multiply(d).elements,p=D(f[0],f[1],f[4]),m=Math.sqrt(p.rt1),h=Math.sqrt(p.rt2);if(e.xRadius=1/m,e.yRadius=1/h,e.aRotation=Math.atan2(p.sn,p.cs),!((e.aEndAngle-e.aStartAngle)%(2*Math.PI)<2**-52)){let n=M.set(m,0,0,0,h,0,0,0,1),r=N.set(p.cs,p.sn,0,-p.sn,p.cs,0,0,0,1),i=n.multiply(r).multiply(u),a=e=>{let{x:t,y:n}=new q(Math.cos(e),Math.sin(e),0).applyMatrix3(i);return Math.atan2(n,t)};e.aStartAngle=a(e.aStartAngle),e.aEndAngle=a(e.aEndAngle),S(t)&&(e.aClockwise=!e.aClockwise)}}function i(e){let n=T(t),r=E(t);e.xRadius*=n,e.yRadius*=r;let i=n>2**-52?Math.atan2(t.elements[1],t.elements[0]):Math.atan2(-t.elements[3],t.elements[4]);e.aRotation+=i,S(t)&&(e.aStartAngle*=-1,e.aEndAngle*=-1,e.aClockwise=!e.aClockwise)}let a=e.subPaths;for(let e=0,o=a.length;e<o;e++){let o=a[e].curves;for(let e=0;e<o.length;e++){let a=o[e];a.isLineCurve?(n(a.v1),n(a.v2)):a.isCubicBezierCurve?(n(a.v0),n(a.v1),n(a.v2),n(a.v3)):a.isQuadraticBezierCurve?(n(a.v0),n(a.v1),n(a.v2)):a.isEllipseCurve&&(F.set(a.aX,a.aY),n(F),a.aX=F.x,a.aY=F.y,w(t)?r(a):i(a))}}}function S(e){let t=e.elements;return t[0]*t[4]-t[1]*t[3]<0}function w(e){let t=e.elements,n=t[0]*t[3]+t[1]*t[4];if(n===0)return!1;let r=T(e),i=E(e);return Math.abs(n/(r*i))>2**-52}function T(e){let t=e.elements;return Math.sqrt(t[0]*t[0]+t[1]*t[1])}function E(e){let t=e.elements;return Math.sqrt(t[3]*t[3]+t[4]*t[4])}function D(e,t,n){let r,i,a,o,s,c=e+n,l=e-n,u=Math.sqrt(l*l+4*t*t);return c>0?(r=.5*(c+u),s=1/r,i=e*s*n-t*s*t):c<0?i=.5*(c-u):(r=.5*u,i=-.5*u),a=l>0?l+u:l-u,Math.abs(a)>2*Math.abs(t)?(s=-2*t/a,o=1/Math.sqrt(1+s*s),a=s*o):Math.abs(t)===0?(a=1,o=0):(s=-.5*a/t,a=1/Math.sqrt(1+s*s),o=s*a),l>0&&(s=a,a=-o,o=s),{rt1:r,rt2:i,cs:a,sn:o}}let O=[],k={},A=[],j=new _e,M=new _e,N=new _e,P=new _e,F=new $,I=new q,L=new _e,ee=new DOMParser().parseFromString(e,`image/svg+xml`);return n(ee.documentElement,{fill:`#000`,fillOpacity:1,strokeOpacity:1,strokeWidth:1,strokeLineJoin:`miter`,strokeLineCap:`butt`,strokeMiterLimit:4}),{paths:O,xml:ee.documentElement}}static createShapes(e){let t=999999999,n={ORIGIN:0,DESTINATION:1,BETWEEN:2,LEFT:3,RIGHT:4,BEHIND:5,BEYOND:6},r={loc:n.ORIGIN,t:0};function i(e,t,i,o){let s=e.x,c=t.x,l=i.x,u=o.x,d=e.y,f=t.y,p=i.y,m=o.y,h=(u-l)*(d-p)-(m-p)*(s-l),g=(c-s)*(d-p)-(f-d)*(s-l),_=(m-p)*(c-s)-(u-l)*(f-d),v=h/_,y=g/_;if(_===0&&h!==0||v<=0||v>=1||y<0||y>1)return null;if(h===0&&_===0){for(let l=0;l<2;l++){if(a(l===0?i:o,e,t),r.loc==n.ORIGIN){let e=l===0?i:o;return{x:e.x,y:e.y,t:r.t}}if(r.loc==n.BETWEEN)return{x:+(s+r.t*(c-s)).toPrecision(10),y:+(d+r.t*(f-d)).toPrecision(10),t:r.t}}return null}for(let s=0;s<2;s++)if(a(s===0?i:o,e,t),r.loc==n.ORIGIN){let e=s===0?i:o;return{x:e.x,y:e.y,t:r.t}}return{x:+(s+v*(c-s)).toPrecision(10),y:+(d+v*(f-d)).toPrecision(10),t:v}}function a(e,t,i){let a=i.x-t.x,o=i.y-t.y,s=e.x-t.x,c=e.y-t.y,l=a*c-s*o;if(e.x===t.x&&e.y===t.y){r.loc=n.ORIGIN,r.t=0;return}if(e.x===i.x&&e.y===i.y){r.loc=n.DESTINATION,r.t=1;return}if(l<-(2**-52)){r.loc=n.LEFT;return}if(l>2**-52){r.loc=n.RIGHT;return}if(a*s<0||o*c<0){r.loc=n.BEHIND;return}if(Math.sqrt(a*a+o*o)<Math.sqrt(s*s+c*c)){r.loc=n.BEYOND;return}let u;u=a===0?c/o:s/a,r.loc=n.BETWEEN,r.t=u}function o(e,t){let n=[],r=[];for(let a=1;a<e.length;a++){let o=e[a-1],s=e[a];for(let e=1;e<t.length;e++){let a=i(o,s,t[e-1],t[e]);a!==null&&n.find(e=>e.t<=a.t+2**-52&&e.t>=a.t-2**-52)===void 0&&(n.push(a),r.push(new $(a.x,a.y)))}}return r}function s(e,t,n){let r=new $;t.getCenter(r);let i=[];return n.forEach(t=>{t.boundingBox.containsPoint(r)&&o(e,t.points).forEach(e=>{i.push({identifier:t.identifier,isCW:t.isCW,point:e})})}),i.sort((e,t)=>e.point.x-t.point.x),i}function c(e,t,n,r,i){(i==null||i===``)&&(i=`nonzero`);let a=new $;e.boundingBox.getCenter(a);let o=s([new $(n,a.y),new $(r,a.y)],e.boundingBox,t);o.sort((e,t)=>e.point.x-t.point.x);let c=[],l=[];o.forEach(t=>{t.identifier===e.identifier?c.push(t):l.push(t)});let u=c[0].point.x,d=[],f=0;for(;f<l.length&&l[f].point.x<u;)d.length>0&&d[d.length-1]===l[f].identifier?d.pop():d.push(l[f].identifier),f++;if(d.push(e.identifier),i===`evenodd`){let t=d.length%2==0,n=d[d.length-2];return{identifier:e.identifier,isHole:t,for:n}}if(i===`nonzero`){let n=!0,r=null,i=null;for(let e=0;e<d.length;e++){let a=d[e];n?(i=t[a].isCW,n=!1,r=a):i!==t[a].isCW&&(i=t[a].isCW,n=!0)}return{identifier:e.identifier,isHole:n,for:r}}console.warn(`fill-rule: "`+i+`" is currently not implemented.`)}let l=t,u=-999999999,d=e.subPaths.map(e=>{let n=e.getPoints(),r=-999999999,i=t,a=-999999999,o=t;for(let e=0;e<n.length;e++){let t=n[e];t.y>r&&(r=t.y),t.y<i&&(i=t.y),t.x>a&&(a=t.x),t.x<o&&(o=t.x)}return u<=a&&(u=a+1),l>=o&&(l=o-1),{curves:e.curves,points:n,isCW:E.isClockWise(n),identifier:-1,boundingBox:new G(new $(o,i),new $(a,r))}});d=d.filter(e=>e.points.length>1);for(let e=0;e<d.length;e++)d[e].identifier=e;let f=d.map(t=>c(t,d,l,u,e.userData?e.userData.style.fillRule:void 0)),p=[];return d.forEach(e=>{if(!f[e.identifier].isHole){let t=new ee;t.curves=e.curves,f.filter(t=>t.isHole&&t.for===e.identifier).forEach(e=>{let n=d[e.identifier],r=new Ee;r.curves=n.curves,t.holes.push(r)}),p.push(t)}}),p}static getStrokeStyle(e,t,n,r,i){return e=e===void 0?1:e,t=t===void 0?`#000`:t,n=n===void 0?`miter`:n,r=r===void 0?`butt`:r,i=i===void 0?4:i,{strokeColor:t,strokeWidth:e,strokeLineJoin:n,strokeLineCap:r,strokeMiterLimit:i}}static pointsToStroke(t,n,r,i){let a=[],o=[],s=[];if(e.pointsToStrokeWithBuffers(t,n,r,i,a,o,s)===0)return null;let c=new J;return c.setAttribute(`position`,new m(a,3)),c.setAttribute(`normal`,new m(o,3)),c.setAttribute(`uv`,new m(s,2)),c}static pointsToStrokeWithBuffers(e,t,n,r,i,a,o,s){let c=new $,l=new $,u=new $,d=new $,f=new $,p=new $,m=new $,h=new $,g=new $,_=new $,v=new $,y=new $,b=new $,x=new $,S=new $,C=new $,w=new $;n=n===void 0?12:n,r=r===void 0?.001:r,s=s===void 0?0:s,e=G(e);let T=e.length;if(T<2)return 0;let E=e[0].equals(e[T-1]),D,O=e[0],k,A=t.strokeWidth/2,j=1/(T-1),M=0,N,P,F,I,L=!1,ee=0,R=s*3,z=s*2;B(e[0],e[1],c).multiplyScalar(A),h.copy(e[0]).sub(c),g.copy(e[0]).add(c),_.copy(h),v.copy(g);for(let n=1;n<T;n++){D=e[n],k=n===T-1?E?e[1]:void 0:e[n+1];let r=c;if(B(O,D,r),u.copy(r).multiplyScalar(A),y.copy(D).sub(u),b.copy(D).add(u),N=M+j,P=!1,k!==void 0){B(D,k,l),u.copy(l).multiplyScalar(A),x.copy(D).sub(u),S.copy(D).add(u),F=!0,u.subVectors(k,O),r.dot(u)<0&&(F=!1),n===1&&(L=F),u.subVectors(k,D),u.normalize();let e=Math.abs(r.dot(u));if(e>2**-52){let n=A/e;u.multiplyScalar(-n),d.subVectors(D,O),f.copy(d).setLength(n).add(u),C.copy(f).negate();let r=f.length(),i=d.length();d.divideScalar(i),p.subVectors(k,D);let a=p.length();switch(p.divideScalar(a),d.dot(C)<i&&p.dot(C)<a&&(P=!0),w.copy(f).add(D),C.add(D),I=!1,P?F?(S.copy(C),b.copy(C)):(x.copy(C),y.copy(C)):H(),t.strokeLineJoin){case`bevel`:ne(F,P,N);break;case`round`:U(F,P),F?te(D,y,x,N,0):te(D,S,b,N,1);break;default:let e=A*t.strokeMiterLimit/r;if(e<1){if(t.strokeLineJoin!==`miter-clip`){ne(F,P,N);break}U(F,P),F?(p.subVectors(w,y).multiplyScalar(e).add(y),m.subVectors(w,x).multiplyScalar(e).add(x),V(y,N,0),V(p,N,0),V(D,N,.5),V(D,N,.5),V(p,N,0),V(m,N,0),V(D,N,.5),V(m,N,0),V(x,N,0)):(p.subVectors(w,b).multiplyScalar(e).add(b),m.subVectors(w,S).multiplyScalar(e).add(S),V(b,N,1),V(p,N,1),V(D,N,.5),V(D,N,.5),V(p,N,1),V(m,N,1),V(D,N,.5),V(m,N,1),V(S,N,1))}else P?(F?(V(g,M,1),V(h,M,0),V(w,N,0),V(g,M,1),V(w,N,0),V(C,N,1)):(V(g,M,1),V(h,M,0),V(w,N,1),V(h,M,0),V(C,N,0),V(w,N,1)),F?x.copy(w):S.copy(w)):F?(V(y,N,0),V(w,N,0),V(D,N,.5),V(D,N,.5),V(w,N,0),V(x,N,0)):(V(b,N,1),V(w,N,1),V(D,N,.5),V(D,N,.5),V(w,N,1),V(S,N,1)),I=!0}}else H()}else H();!E&&n===T-1&&W(e[0],_,v,F,!0,M),M=N,O=D,h.copy(x),g.copy(S)}if(!E)W(D,y,b,F,!1,N);else if(P&&i){let e=w,t=C;L!==F&&(e=C,t=w),F?(I||L)&&(t.toArray(i,0),t.toArray(i,9),I&&e.toArray(i,3)):(I||!L)&&(t.toArray(i,3),t.toArray(i,9),I&&e.toArray(i,0))}return ee;function B(e,t,n){return n.subVectors(t,e),n.set(-n.y,n.x).normalize()}function V(e,t,n){i&&(i[R]=e.x,i[R+1]=e.y,i[R+2]=0,a&&(a[R]=0,a[R+1]=0,a[R+2]=1),R+=3,o&&(o[z]=t,o[z+1]=n,z+=2)),ee+=3}function te(e,t,r,i,a){c.copy(t).sub(e).normalize(),l.copy(r).sub(e).normalize();let o=Math.PI,s=c.dot(l);Math.abs(s)<1&&(o=Math.abs(Math.acos(s))),o/=n,u.copy(t);for(let t=0,r=n-1;t<r;t++)d.copy(u).rotateAround(e,o),V(u,i,a),V(d,i,a),V(e,i,.5),u.copy(d);V(d,i,a),V(r,i,a),V(e,i,.5)}function H(){V(g,M,1),V(h,M,0),V(y,N,0),V(g,M,1),V(y,N,0),V(b,N,1)}function ne(e,t,n){t?e?(V(g,M,1),V(h,M,0),V(y,N,0),V(g,M,1),V(y,N,0),V(C,N,1),V(y,n,0),V(x,n,0),V(C,n,.5)):(V(g,M,1),V(h,M,0),V(b,N,1),V(h,M,0),V(C,N,0),V(b,N,1),V(b,n,1),V(C,n,0),V(S,n,1)):e?(V(y,n,0),V(x,n,0),V(D,n,.5)):(V(b,n,1),V(S,n,0),V(D,n,.5))}function U(e,t){t&&(e?(V(g,M,1),V(h,M,0),V(y,N,0),V(g,M,1),V(y,N,0),V(C,N,1),V(y,M,0),V(D,N,.5),V(C,N,1),V(D,N,.5),V(x,M,0),V(C,N,1)):(V(g,M,1),V(h,M,0),V(b,N,1),V(h,M,0),V(C,N,0),V(b,N,1),V(b,M,1),V(C,N,0),V(D,N,.5),V(D,N,.5),V(C,N,0),V(S,M,1)))}function W(e,n,r,a,s,f){switch(t.strokeLineCap){case`round`:s?te(e,r,n,f,.5):te(e,n,r,f,.5);break;case`square`:if(s)c.subVectors(n,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e),a?(u.toArray(i,3),d.toArray(i,0),d.toArray(i,9)):(u.toArray(i,3),o[7]===1?d.toArray(i,9):u.toArray(i,9),d.toArray(i,0));else{c.subVectors(r,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e);let t=i.length;a?(u.toArray(i,t-3),d.toArray(i,t-6),d.toArray(i,t-12)):(d.toArray(i,t-6),u.toArray(i,t-3),d.toArray(i,t-12))}}}function G(e){let t=!1;for(let n=1,i=e.length-1;n<i;n++)if(e[n].distanceTo(e[n+1])<r){t=!0;break}if(!t)return e;let n=[];n.push(e[0]);for(let t=1,i=e.length-1;t<i;t++)e[t].distanceTo(e[t+1])>=r&&n.push(e[t]);return n.push(e[e.length-1]),n}}},Yt=[-113,-76,-39,-2],Xt=[97,122],Zt=[`IN 3-4`,`IN 1-2`,`OUT 3-4`,`OUT 1-2`],Qt=[31,42.3,53.6,64.9,89.1,100.4,111.7,123],$t=e=>22+Math.max(0,-2-e)*.19;function en(e){let t=document.createElement(`canvas`),n=e?3:6;t.width=300*n,t.height=200*n;let r=t.getContext(`2d`);r.scale(n,n),r.translate(150,0),r.textAlign=`center`,r.textBaseline=`middle`;let i=`#fff5de`,a=`#302d2c`,o=(e,t,n,a=2.9,o=i)=>{r.fillStyle=o,r.font=`bold `+a+`px Arial, sans-serif`,r.fillText(e,t,n)},s=(e,t,n)=>{let i=r.createRadialGradient(e,t,0,e,t,n);i.addColorStop(0,`rgba(9,8,7,.94)`),i.addColorStop(.75,`rgba(9,8,7,.54)`),i.addColorStop(1,`rgba(9,8,7,0)`),r.fillStyle=i,r.fillRect(e-n,t-n,2*n,2*n)},c=(e,t,n,a=i)=>{r.fillStyle=a,r.beginPath(),r.arc(e,t,n,0,Math.PI*2),r.fill()},l=r.createLinearGradient(-150,0,150,0);l.addColorStop(0,`#beb6a9`),l.addColorStop(.43,`#e1dbcb`),l.addColorStop(1,`#c9bfb0`),r.fillStyle=l,r.fillRect(-150,0,300,200),r.fillStyle=`#48484b`,r.fillRect(-150,34,300,79),r.fillStyle=`#555354`,r.fillRect(-150,0,300,33.85),r.fillStyle=`#2d2b2c`,r.fillRect(-150,33.8,300,.48),r.fillRect(-150,112.8,300,.46);let u=476,d=()=>(u=Math.imul(u,1664525)+0x3c6ef35f>>>0)/4294967296;for(let e=0;e<7e3;e++)r.fillStyle=d()<.5?`rgba(75,58,39,.047)`:`rgba(255,253,239,.049)`,r.fillRect(d()*355-205,d()*200,d()*76,.13);o(`UNIVERSAL AUDIO`,-102,16,5.1),o(`INPUT`,48,6.6,3.2),o(`OUTPUT`,106,6.6,3.2),o(`HOST`,77,29,2.4);for(let e of Qt)for(let t=0;t<5;t++)r.fillStyle=`#252225`,r.fillRect(e-4.45,24.3-t*3.7,8.9,2.05);for(let[e,t]of Yt.entries()){for(let[e,n]of[`VOC`,`GTR`,`FAST`].entries()){let i=t+(e-1)*7.5;o(n,i,38.6,2.2),r.fillStyle=`#201f21`,r.fillRect(i-2.55,40.5,5.1,1.3)}s(t,51.3,6.7),s(t,68.3,6.7),s(t,94.7,17),o(`76 COMPRESSOR`,t,59.7,2.78),o(`VINTAGE`,t,76.8,2.87),o(`GAIN `+(e+1),t,110,3.1);for(let e of[-1,1])c(t+e*7.3,106,.55);s(t,168,16),o(`INPUT `+(e+1),t,153,3,a)}for(let[e,t]of[-129,-97,-60,-23,14].entries())s(t,146.5,6.8),o(e?`INST`:`48V`,t,139.8,2.63,a);for(let e of Xt){s(e,147.2,7.2),s(e,164.4,7);for(let t of[-1,1])c(e+t*3.3,153,.42,a)}o(`VOLUME`,109.5,140,2.9,a),o(`HEADPHONES`,109.5,157.5,2.8,a),r.strokeStyle=a,r.lineWidth=.6,r.beginPath(),r.arc(109.5,152,2.6,-Math.PI,0),r.stroke(),r.fillStyle=a;for(let e of[106.5,111.4])r.fillRect(e,151.6,1.1,1.7);o(`MONITOR`,121,37.9,2.72),o(`SOURCE`,121,41.1,2.72);for(let e=0;e<4;e++)s(121,51.4+17*e,6.8),o(Zt[e],121,59.5+17*e,2.74);s(44,102,6.8),o(`MONO`,44,110,2.9),s(77,78.6,26),o(`MONITOR`,77,99.9,3.32);for(let e of[-1,1])c(77+e*11.3,95.7,.58);o(`VOLT`,68,46.6,8.4),r.strokeStyle=i,r.lineWidth=.5,r.strokeRect(81,43.2,16.9,6.9),r.fillStyle=i,r.fillRect(81,43.2,5.4,6.9),o(`4`,83.7,46.9,5.4,a),o(`76P`,92.2,46.9,5.4);let f=new Z(t);return f.colorSpace=ke,f.anisotropy=e?2:6,f}function tn(e,t){let n=new ee;n.moveTo(35,-27),n.lineTo(35,25.9),n.quadraticCurveTo(35,28.27,33,27.89),n.lineTo(2,22),n.lineTo(-77,22),n.lineTo(-82,21.5),n.lineTo(-93.1,20.45),n.quadraticCurveTo(-95,20.3,-95,18.6),n.lineTo(-95,-26),n.quadraticCurveTo(-95,-28,-93,-28),n.lineTo(34,-28),n.closePath();let r=e?5.5:284,i=new j(n,{depth:r,steps:1,bevelEnabled:e,bevelSize:.72,bevelThickness:.7,bevelSegments:t?1:3,curveSegments:t?2:4});i.rotateY(Math.PI/2),i.translate(-r/2,0,0);let a=i.attributes.position,o=i.attributes.uv;for(let t=0;t<a.count;t++){let n=a.getX(t),r=a.getY(t),i=a.getZ(t);e?o.setXY(t,(i+35+n*.76)/135,(r+31+n*.42)/61):o.setXY(t,(n+150)/300,1-(i>94.99?157-r:36+i)/200)}return i.scale(.001,.001,.001)}function nn(){let e=document.createElement(`canvas`);e.width=384,e.height=176;let t=e.getContext(`2d`);t.fillStyle=`#a57550`,t.fillRect(0,0,384,176);for(let e=0;e<400;e++){let n=e*.46-3;t.strokeStyle=e%3?`rgba(92,45,24,.24)`:`rgba(242,183,120,.27)`,t.lineWidth=.7+.46*Math.sin(e*81.3),t.beginPath();for(let r=0;r<=384;r+=8)t.lineTo(r,n+1.9*Math.sin(r*.021+n*.09)+.72*Math.sin(e*13.9+r*.055));t.stroke()}let n=new Z(e);return n.colorSpace=ke,new X({map:n,roughness:.48})}function rn(e,t,n){let r=n?48:112,i=[],a=[],o=[],s=(e,t,n,r)=>{i.push(e*.001,t*.001,n*.001),a.push(r.r,r.g,r.b)},c=new V(4473928),l=new V(2236966),u=new V(9210246),d=new V(5394773),f=new V(0xfff8e6),p=[0,t-.68,t-.14,t];for(let t=0;t<4;t++)for(let n=0;n<r;n++){let i=n*2*Math.PI/r,a=t<2?e-t*.38-n%2*.21:e-(t===2?.71:1);s(a*Math.sin(i),p[t],a*Math.cos(i),t<2?n%2?l:c:t===2?u:d);let f=t*r+n,m=t*r+(n+1)%r;t<3&&o.push(f,m,m+r,f,m+r,f+r)}for(let n=0;n<r;n++){let i=n*2*Math.PI/r;s((e-1)*Math.sin(i),t,(e-1)*Math.cos(i),d),o.push(5*r,4*r+n,4*r+(n+1)%r)}s(0,t,0,d);let h=5*r+1;for(let n of[-.54,.54])s(n,t+.095,-e*.15,f),s(n,t+.095,-e+.53,f);o.push(h,h+2,h+3,h,h+3,h+1);let g=new J;return g.setAttribute(`position`,new m(i,3)),g.setAttribute(`color`,new m(a,3)),g.setIndex(o),g.computeVertexNormals(),g}function an(e,t){let{mesh:n,pivot:r,panel:i}=St(t),a=new X({map:en(t),metalness:.24,roughness:.39}),o=nn(),s=new X({color:0xd9d3c7,metalness:.59,roughness:.23}),c=new X({color:1118483,roughness:.75}),l=new X({color:3289397,metalness:.25,roughness:.32}),u=new X({color:0xa9a6a0,metalness:.32,roughness:.29}),d=new X({vertexColors:!0,metalness:.3,roughness:.31});n(e,tn(!1,t),a);for(let r of[-1,1])n(e,tn(!0,t),o,r*.1455);function f(r,i,a,o,s,c=!1,l=t?16:28){let u=[];for(let e=0;e<s.length;e+=2)u.push(new $(s[e]*.001,s[e+1]*.001));let d=n(e,new T(u,l),r,i*.001,a*.001,o*.001);c&&(d.rotation.x=Math.PI/2)}for(let e of[-118,118])for(let t of[-20,80])f(c,e,-31,t,[0,0,7,0,8,3.5]);for(let t of[-1,1])for(let r of[-23,83])for(let a of[-17,10]){let o=n(e,new W(.0025,.0029,9e-4,12),s,t*.149,a*.001,r*.001);o.rotation.z=-t*Math.PI/2,i(e,c,t*.1495,a*.001,r*.001,11e-5,55e-5,.003).rotation.x=.64}function p(e,t,n,r=!1,i=!1){f(l,e,t,n,[5.45,0,5.35,.55,4.7,1,3.68,1],r),f(s,e,t,n,[4.7,.95,4.54,1.15,3.85,1.15],r),f(i?s:u,e,t,n,[3.57,.82,3.53,3.55,3.15,3.96,0,3.96],r)}for(let e of[-129,-97,-60,-23,14])p(e,10.5,95,!0);for(let t of Yt){p(t,22,15.3),p(t,22,32.3),f(c,t,-11,95,[13.4,0,13.2,1.06,12.2,1.48,10.99,1.48,10.85,.29,0,.29],!0),f(l,t,-11,95,[11.7,1.47,11.4,1.63,11.1,1.54,10.85,.5],!0),f(l,t,-11,95,[9.18,.23,9.12,1.09,8.74,1.46,3.43,1.46,3.09,.39],!0);for(let[e,n]of[[-4.42,0],[4.42,0],[0,-4.42]])f(c,t+e,-11+n,95,[1.73,1.24,1.6,1.56,0,1.56],!0,12);i(e,c,t*.001,-.0025,.09665,.0025,.0013,9e-4)}for(let e=0;e<4;e++)p(121,22,15.4+17*e,!1,e===3);p(44,22,66);for(let r of Xt){f(l,r,9.8,95,[6.36,0,6.1,.9,0,.9],!0),n(e,rn(5.85,14,t),d,r*.001,.0098,.0959).rotation.set(Math.PI/2,r===97?.52:-.14,0),f(c,r,-7,95,[6.75,0,6.6,.72,5.48,1.19,0,1.19],!0),f(s,r,-7,95,[5.75,.65,5.61,1.83,4.16,1.83,4.16,3,5.3,3.4,5.24,17.5,4.75,18.3,0,18.3],!0),f(l,r,-7,95,[5.31,5,5.31,6.1,5.21,6.2,5.21,14.4,5.31,14.4,5.31,15.42],!0),f(c,r,-7,95,[4.71,18,4.87,18.7,4.87,26.8,3.52,34,0,34],!0);for(let e=0;e<3;e++)f(l,r,-7,95,[4.65,20+2*e,5,20.3+2*e,5,21+2*e,4.7,21.3+2*e],!0)}let m=[];for(let[i,a]of[...Yt,77].entries()){let o=i===4,s=o?41:58,l=o?20:13;f(c,a,22,s,[l+.27,0,l,.76,0,.76]);let u=r(e,a*.001,.02272,s*.001);u.userData.input=i,u.name=o?`MONITOR`:`GAIN `+(i+1),n(u,rn(l,o?15.6:13.3,t),d),m.push(u)}let g=new h(new Q(.008,36e-5,.00138),new de({toneMapped:!1}),42),_=new Oe,v=new V(3156777);function b(e,t,n){_.rotation.x=Math.atan(.19),_.position.set(t*.001,($t(n)+.21)*.001,n*.001),_.updateMatrix(),g.setMatrixAt(e,_.matrix),g.setColorAt(e,v)}for(let e=0;e<8;e++)for(let t=0;t<5;t++)b(e*5+t,Qt[e],-10.7-t*3.7);b(40,77,-10.7),g.setColorAt(40,new V(5423359).multiplyScalar(2)),_.position.set(.121,.02605,.0664),_.rotation.x=0,_.scale.set(.6,1,1),_.updateMatrix(),g.setMatrixAt(41,_.matrix),g.setColorAt(41,new V(0xffac43).multiplyScalar(2)),g.instanceColor.setUsage(y),e.add(g);let x=[...m,g],S=[.012,.07,.25,.6,.96],C=[9632368,0xb9f74f,0xffd447,0xff981c,0xff2a10].map(e=>new V(e).multiplyScalar(2.4)),w=new Float32Array(6),E=new Int8Array(6),D=!0,O=0;function k(e,t,n,r,i,a){O+=e;let o=D||i?1:1-Math.exp(-e*20);for(let e=0;e<5;e++){let n=(.5-U.clamp(t[e]??0,0,1))*Math.PI*5/3;m[e].rotation.y+=(n-m[e].rotation.y)*o}let s=D||!i||O>=.26;D=!1,s&&(O=0);let c=!1,l=Math.exp(-e*(i?3:5));for(let e=0;e<6;e++){let t=e<4?a[e+2]:e===4?n:r;if(w[e]=Math.max(w[e]*l,t),!s)continue;let i=0;for(;i<5&&w[e]>=S[i];)i++;if(i!==E[e]){E[e]=i,c=!0;for(let t=0;t<5;t++)g.setColorAt(e*5+t,t<i?C[t]:v)}}c&&(g.instanceColor.needsUpdate=!0)}return{moving:x,knobs:m,update:k}}var on=.001,sn=1,cn=29.125,ln=21.875,un=e=>-103+cn*e,dn=e=>-16.625+ln*e;function fn(e,t){let n=Math.round((e/on-un(0))/cn),r=Math.round((t/on-dn(0))/ln);return n>=0&&n<8&&r>=0&&r<8?1+r*8+n:0}var pn=e=>Math.min(1,Math.max(0,e)),mn=2*Math.PI,hn=[0xff8561,0xffbc59,0xffdf8a,8055499,5689332,9088255,0xb599ff,0xfa86be],gn=1316377,_n=2631722,vn=3749946,yn=592140,bn=`#e6e5df`,xn=`#bfbdbc`,Sn=`#99feda`;function Cn(e){let t=document.createElement(`canvas`),n=e?.625:1;t.width=1280*n,t.height=224*n;let r=t.getContext(`2d`,{alpha:!1});r.scale(n,n);let i=new Z(t);i.colorSpace=ke,i.anisotropy=e?2:6;let a=new Int16Array(8),o=new Int16Array(8),s=new Int16Array(8),c=hn.map(e=>`#`+e.toString(16).padStart(6,`0`)),l=1,u=-1,d=-2;function f(t,n,f,p,m,h){if(l+=t,l<1/(e?10:16))return;let g=u!==h||d!==p;for(let e=0;e<8;e++){let t=0,r=0;for(let n=0;n<8;n++){let i=e*8+n;t=Math.max(t,m[i]||0),f.has(i+1)&&(r|=1<<n)}let i=Math.round(pn(n[e]??.75)*100),c=Math.round(pn(t)*12);(a[e]!==i||o[e]!==c||s[e]!==r)&&(g=!0),a[e]=i,o[e]=c,s[e]=r}if(g){u=h,d=p,l=0,r.fillStyle=`#080a10`,r.fillRect(0,0,1280,224),r.textBaseline=`middle`,r.textAlign=`left`,r.font=`bold 22px monospace`,r.fillStyle=bn,r.fillText(`CAMERA MIA`,14,17),r.fillStyle=p<0?`#aaaeb9`:Sn,r.fillText(p<0?`■  STOP`:`▶  1.`+(p+1),1033,17),r.fillStyle=bn,r.fillText(Math.round(h)+` BPM`,1160,17);for(let e=0;e<8;e++){let t=e*160,n=c[e],i=a[e]/100,l=o[e];r.fillStyle=`#151821`,r.fillRect(t+4,41,152,174),r.fillStyle=n,r.fillRect(t+4,41,152,6),r.font=`bold 21px monospace`,r.fillText(`0`+(e+1),t+13,68),r.fillStyle=bn,r.fillText(a[e]+`%`,t+75,68),r.fillStyle=`#383d49`,r.fillRect(t+12,91,112,5),r.fillStyle=n,r.fillRect(t+12,91,112*i,5);for(let e=0;e<12;e++)r.fillStyle=e>=l?`#384251`:e>9?`#ffbf5b`:Sn,r.fillRect(t+135,175-8*e,10,6);r.fillStyle=n;for(let n=0;n<38;n++){let a=Math.sin(n*.84+e)*.56+Math.cos(n*(e+3)*.131)*.44,o=1+Math.abs(a)*(.56+.44*Math.sin(n*.34))*i*(26+l*.68);r.fillRect(t+12+3*n,140-o,2,o*2)}for(let i=0;i<8;i++)r.fillStyle=p===i?bn:s[e]&1<<i?n:`#343746`,r.fillRect(t+12+i*17,190,13,12)}i.needsUpdate=!0}}return{map:i,redraw:f}}function wn(e,t){let n=[],r=[],i=new X({vertexColors:!0,roughness:.48,metalness:.27}),a=new X({vertexColors:!0,roughness:.77,metalness:.038}),o=new de({vertexColors:!0});function s(e,t,n,r,i,s,c=a){let l=new V(s),u=t.getAttribute(`position`),d=t.getAttribute(`normal`),f=new Float32Array(u.count*3);for(let e=0;e<u.count;e++){let t=c===o?1:.86+.14*d.getY(e);f[3*e]=l.r*t,f[3*e+1]=l.g*t,f[3*e+2]=l.b*t}t.setAttribute(`color`,new ie(f,3)),t.deleteAttribute(`uv`);let p=new K(t,c);return p.position.set(n*on,r*on,i*on),e.add(p),p}function c(t,n,r,i,o,c,l,u=0,d=a,f=e){return s(f,u?new Ae(o*on,c*on,l*on,1,u*on):new Q(o*on,c*on,l*on),n,r,i,t,d)}function l(n,r,i,o,c,l,u=a,d=e){return s(d,new W(c*on,c*on,l*on,t?16:32),r,i,o,n,u)}c(gn,0,-15,0,376,21,314,3.8,i),c(yn,0,-5,0,378,1.9,316,.8),c(2565932,0,-1.7,0,380,5.4,318,2.4,i),c(2171174,0,.7,0,377,.62,315,.25);for(let e of[-1,1]){for(let t of[-137,137])l(yn,168*e,-26.75,t,11,2.5);for(let t=0;t<18;t++)c(yn,188.03*e,-14,-115+t*6,.26,6,2.6);for(let t of[-141,141])l(3552825,180*e,1.08,t,1.43,.22,i)}for(let e=0;e<8;e++){let t=-137+e*19;for(let[e,n,r]of[[yn,6.7,1.7],[7829626,5.3,1.95],[yn,3.4,2.1]])l(e,t,-13,-157,n,r,i).rotation.x=Math.PI/2}for(let e of[51,72,93,135,156])c(yn,e,-13,-157,13,6,1.8,.53);let u=document.createElement(`canvas`),d=t?3:6;u.width=380*d,u.height=318*d;let f=u.getContext(`2d`);f.scale(d,d),f.translate(190,159),f.textBaseline=`middle`,f.textAlign=`center`;let p=new Z(u);p.colorSpace=ke,p.anisotropy=t?2:6;let g=new de({map:p,alphaTest:.16}),_=[],v=[],x=[];function S(e,t,n,r,i,a,o=3.1,s=bn){let c=_.length/3;for(let[a,o]of[[-1,-1],[-1,1],[1,1],[1,-1]]){let s=e+a*r*.5,c=t+o*i*.5;_.push(s*on,n*on,c*on),v.push(.5+s/380,.5-c/318)}x.push(c,c+1,c+2,c,c+2,c+3),f.font=`600 `+o+`px Arial, sans-serif`,f.fillStyle=s;let l=a.split(`|`);l.forEach((n,i)=>f.fillText(n,e,t+(i-.5*(l.length-1))*o*1.14,r-1))}function C(e,n,r,i,a=``,o=3.1,s=bn){c(yn,e,1.11,n,r+.68,.24,i+.68),c(_n,e,1.88,n,r,1.76,i,t?0:.66),a&&S(e,n,2.84,r-.4,i-.3,a,o,s)}c(723983,-1,1.14,-78,239,.36,48,.15);let w=Cn(t),T=new K(new b(.232,.0415),new de({map:w.map}));T.rotation.x=-Math.PI/2,T.position.set(-.001,.00142,-.078),e.add(T);for(let e=0;e<8;e++){let t=un(e);for(let n of[-1,1]){let r=-78+37.8*n;C(t,r,26.8,12.7),c(n>0?hn[e]:e===0?0xf9dfaa:6120816,t,2.79,r-n*3,20.8,.17,1.3,0,o)}}c(yn,-136.9,1.26,59.7,21.2,.64,174,.31),c(1973794,-137,1.65,59.7,19,.49,172,.2);for(let e=0;e<31;e++)c(e===15?0xf7dfc7:7898260,-131.6,1.961,-21+e*5.36,.98,.15,3.96,0,o);for(let[e,t]of[`Sets`,`Setup`,`Learn`,`User`].entries())C(-176.1+e*14.35,-115.7,13.8,12.5,t,2.52,xn);C(-132.9,-93,12.7,12.8,`Undo`,2.4),C(-132.9,-63.5,12.7,12.8,`Save`,2.4);for(let[e,t]of[`▣`,`□`,`M`,`S`].entries())C(-176.1+e*14.35,-40.2,13.8,12.5,t,3.6);for(let[e,t,n]of[[4.5,17,`Tap|Tempo`],[19.8,12.5,`● ○`],[31.4,10,`Quantize`],[54.5,10.7,`Fixed Length`],[66,10.7,`Automate`],[88.7,10,`New`],[100.1,10.9,`⌗`],[115.1,17.4,`◎`],[136.4,19.1,`▶`]])C(-169.4,e,27.5,t,n,e===136.4?7:e===115.1?6:n===`⌗`?4:2.9,e===136.4?Sn:e===115.1?`#ff8979`:bn);for(let[e,t]of[`◠`,`▥`,`▣`,`|||`].entries())C(131+e*14.3,-115.7,13.7,12.5,t,4.2);C(130.5,-93,12.7,12.8,`+`,5.9),C(130.5,-63.5,12.7,12.8,`⇄`,5.9),C(130.5,-40.2,12.7,12.7),c(0xfaf1c6,130.5,2.8,-43,9.3,.16,1.2,0,o);for(let e=0;e<8;e++)C(130.5,dn(e),12.7,19.55,[`1/32t`,`1/32`,`1/16t`,`1/16`,`1/8t`,`1/8`,`1/4t`,`1/4`][e]+`|▷`,2.8,e===3?Sn:xn);let E=163.2;C(E,-26.9,39.6,39.6);for(let[e,t,n]of[[0,-13,`⌃`],[-14,0,`‹`],[14,0,`›`],[0,13,`⌄`]])S(E+e,-26.9+t,2.86,8,8,n,5.8);C(E,-26.9,13,13,`·`,5.4);for(let[e,t,n,r]of[[4.9,19.4,`⠿`,`▥`],[21.25,12.1,`Scale`,`Layout`],[48.6,18.3,`Repeat`,`Accent`],[68.1,14.4,`Double|Loop`,`Duplicate`],[83.6,14.7,`Convert`,`Delete`],[141,9.1,`Shift`,`Select`]])C(153.2,e,19.45,t,n,e===4.9?6.6:2.83),C(173.2,e,19.45,t,r,e===4.9?6.6:2.83);C(E,113.5,39.6,39.5),S(E,101.4,2.84,16,10,`Octave|⌃`,3),S(E,125.45,2.84,16,10,`⌄|Octave`,3),S(153.2,113.5,2.84,17,7,`Page  ‹`,3),S(173.2,113.5,2.84,17,7,`›  Page`,3);let D=new J;D.setAttribute(`position`,new m(_,3)),D.setAttribute(`uv`,new m(v,2)),D.setIndex(x),D.computeVertexNormals(),e.add(new K(D,g));function O(o,u,d,f,p=-1){let h=new k;h.position.set(o*on,sn*on,u*on),e.add(h),p>=0&&(h.userData.encoder=p,r.push(h),n.push(h)),l(yn,o,1.19,u,d+1.55,.37),l(5329237,o,1.4,u,d+.8,.22,i);let g=d>14?t?40:76:t?20:44,_=[[.91,.56],[1,1.07],[1,f-1.42],[.98,f-.55],[.905,f-.1],[.831,f],[.784,f-.32],[.008,f-.28]],v=[],y=[];for(let e=0;e<_.length;e++){let[t,n]=_[e];for(let r=0;r<g;r++){let i=r*mn/g,a=d*t-(r&1&&e>0&&e<3?.265:0);if(v.push(a*Math.sin(i)*on,n*on,a*Math.cos(i)*on),e){let t=e*g+r,n=e*g+(r+1)%g;y.push(t-g,n-g,t,n-g,n,t)}}}let b=new J;b.setAttribute(`position`,new m(v,3)),b.setIndex(y),b.computeVertexNormals(),s(h,b,0,0,0,vn),l(2368810,0,f-.215,0,d*.78,.18,a,h),d>14?(l(yn,0,f-.095,-d*.535,3.54,.1,a,h),l(3355191,0,f-.04,-d*.535,3.06,.09,a,h)):c(0xd0cec5,0,f-.035,-d*.517,1.06,.17,d*.441,0,a,h)}for(let e=0;e<8;e++)O(un(e),-137,6.42,15.46,e);O(-169.4,-78,12.41,12.6),O(-169.4,-18,8.2,12.8),O(163.25,-78,19.22,8.2),c(yn,-1.06,1.21,59.94,234,.54,175.8,.26);let A=new Ae(.02675,.00385,.01966,t?1:2,.00138),j=A.getAttribute(`normal`),M=new Float32Array(3*j.count);for(let e=0;e<j.count;e++){let t=.36+.64*Math.max(0,j.getY(e));M.set([t,t,t],3*e)}A.setAttribute(`color`,new ie(M,3));let N=new h(A,new de({vertexColors:!0}),64);N.userData.matrix=!0,N.instanceMatrix.setUsage(y),n.push(N),e.add(N);let P=new be,F=new V,I=new V(0xffefd7),L=hn.map(e=>new V(e)),ee=L.map(e=>new V(0xbebed9).lerp(e,.13)),R=new Int16Array(64).fill(-1),z=new Int16Array(64).fill(-1);function B(e,t,n,i,a,o,s){let c=!1,l=!1;for(let n=0;n<8;n++){let i=r[n],a=(.5-pn(t[n]??.75))*4.79,o=a-i.rotation.y;Math.abs(o)>1e-5&&(i.rotation.y=s||Math.abs(o)<.001?a:i.rotation.y+o*(1-Math.exp(-e*21)))}for(let e=0;e<64;e++){let t=e>>3,r=e&7,o=Math.round(32*pn(a[e]||0)),u=n.has(e+1),d=i===r,f=o+(u?64:0)+(d?128:0);if(f!==R[e]){R[e]=f;let n=u?L[t]:ee[t];F.copy(n).multiplyScalar((u?1.03:.7)*(.962+e*37%11*.006)),d&&F.lerp(I,u?.46:.28),o&&F.lerp(u?I:L[t],o/34).multiplyScalar(1+o*.014),N.setColorAt(e,F),l=!0}let p=s?0:o;p!==z[e]&&(z[e]=p,P.makeTranslation(un(r)*on,(3.59-p*.04)*on,dn(t)*on),N.setMatrixAt(e,P),c=!0)}c&&(N.instanceMatrix.needsUpdate=!0),l&&N.instanceColor&&(N.instanceColor.needsUpdate=!0),w.redraw(e,t,n,i,a,o)}return B(0,[],new Set,-1,[],96,!0),N.instanceColor?.setUsage(y),N.computeBoundingSphere(),N.boundingSphere&&(N.boundingSphere.radius+=.0013),{moving:n,encoders:r,pads:N,update:B}}async function Tn(t,n,i,o){let c=new k;c.rotation.y=-Math.PI/2,c.position.set(1.55,0,0),t.add(c);let l={},f=new Map;function p(e){return typeof e==`number`?(f.has(e)||f.set(e,new X({color:e,roughness:.65})),f.get(e)):e}let m=e=>new de({color:e});function g(e,t,n,r,i,a){let o=new K(t,p(n));return e.add(o),o.position.set(r,i,a),o}function _(e,t,r,i,a,o,s,c,l=0){return g(e,l?new Ae(o,s,c,n?1:2,l):new Q(o,s,c),t,r,i,a)}function y(e,t,r,i,a,o,s,c=!1){let l=g(e,new W(o,o,s,n?20:36),t,r,i,a);return c&&(l.rotation.x=Math.PI/2),l}function S(e,t,r,i=.003){let a=new fe(r.map(e=>new q(...e)));return g(e,new ne(a,n?16:36,i,n?5:9,!1),t,0,0,0)}function C(e,t,n,r,i){let a=new k;return t.add(a),a.position.set(n,r,i),e&&(a.userData.id=e,l[e]=a),a}function w(e,t){let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`),a=new Z(r);return a.colorSpace=ke,a.anisotropy=n?1:4,{ctx:i,map:a,material:new de({map:a})}}let E=855571,D=2960691,A=0xc31b10,M=new X({color:0xb8b3a5,metalness:.43,roughness:.24}),N=m(0xff673a),P=m(6328063),F=m(7339909),I=C(`lamp`,c,.29,.12,-.33),L=C(`bag`,t,-.54,-.529,-1.628);_(L,1974315,0,0,0,.265,.432,.197,.069),_(L,2763316,0,-.066,.099,.216,.177,.084,.036),S(L,1249818,[[-.067,.181,0],[-.049,.267,0],[.05,.267,0],[.067,.18,0]],.012),_(L,0x9a6e42,0,-.013,.142,.066,.028,.01);let R=C(`desk`,c,0,0,0),z=jt();_(R,z.material,0,0,0,1.57,.04,.68,.007),_(R,E,0,.16,-.22,1.49,.025,.21,.005);for(let e of[-.694,.694])_(R,E,e,-.37,0,.06,.74,.57),_(R,E,e*.84,.09,-.22,.066,.15,.17);_(R,E,0,.09,-.23,.22,.14,.12);let B=C(`key`,R,0,-.086,.16);_(B,1775905,0,-.026,0,1.32,.022,.34,.005),_(B,E,0,.001,0,.446,.024,.15,.009),_(B,A,0,.001,.076,.435,.009,.002);let te=C(``,B,-.547,-.011,.036);te.rotation.y=-.23,_(te,E,0,0,0,.043,.012,.091,.005);for(let e=0;e<15;e++)y(te,e===0?A:e%2?D:0xbdb7b7,(e%3-1)*.012,.006,Math.floor(e/3)*.016-.032,.0037,.002);for(let e=0;e<2;e++){let t=C(``,B,.499+e*.08,.001,.079-e*.031);t.rotation.y=e?.017:-.17,_(t,e?0xe2dacb:9801573,0,0,0,.076,.026,.13,.002),_(t,0xf5ebdf,0,-.003,.002,.077,.016,.131)}let H=C(`mouse`,B,.357,.01,.015);Dt(H,n);let G=C(`mac`,R,-.435,.036,.093);G.rotation.y=.148,_(G,M,0,0,0,.325,.016,.228,.008);let re=C(``,G,0,.009,-.106);re.rotation.x=-.19,_(re,E,0,.105,0,.325,.213,.008,.004),_(G,8947338,0,.009,.064,.148,.002,.081,.003),At(C(``,G,0,0,-.038),!0,n);let ie=At(B,!1,n),ae=-1,J=0,Y=C(`monitor`,R,0,.46,-.156);function oe(e){let t=e.getAttribute(`position`),n=1.8;for(let e=0;e<t.count;e++){let r=t.getX(e);t.setZ(e,t.getZ(e)+n-Math.sqrt(n*n-r*r))}return e.computeVertexNormals(),e}g(Y,oe(new Q(.627,.358,.026,40,1,1)),E,0,0,0),g(Y,oe(new Q(.623,.008,.003,32,1,1)),1579035,0,-.174,.014),y(Y,F,.29,-.174,.041,85e-5,.0015,!0),_(Y,E,0,-.185,-.028,.036,.195,.037);for(let e of[-1,1])_(Y,D,(e<0?.045:.072)*e,-.281,-.013,e<0?.103:.17,.008,.029).rotation.y=-.23*e;let{left:se,right:ce,update:le}=Ut(n,i),ue=_(re,se,0,.107,.005,.311,.189,.002),pe=g(Y,oe(new b(.608,.336,48,1)),ce,0,.002,.0139);for(let e of[-.148,.148])for(let t=0;t<38;t++)_(G,4474186,e,.009,-.092+t*.00262,.009,4e-4,89e-5);_(re,E,0,.2,.006,.034,.007,.001),y(re,2697794,0,.2,.007,.0013,9e-4,!0);let he=C(`adam`,R,.588,.359,-.219),ge=[],_e=new X({color:2105638,roughness:.72,side:2}),ye=new X({color:1315864,roughness:.44,side:2}),xe=new X({color:0xc89650,roughness:.39,metalness:.51}),Se=m(131588),Ce=w(512,64);Ce.ctx.textAlign=`center`,Ce.ctx.fillStyle=`#cecabb`,Ce.ctx.font=`600 42px sans-serif`,Ce.ctx.fillText(`ADAM AUDIO`,256,46),Ce.material.alphaTest=.4;for(let e of[-1,1]){let t=C(``,he,.588*(e-1),0,0);t.rotation.y=-e*.2,_(t,E,0,0,-.021,.207,.344,.165,.006);let r=new ee;r.moveTo(-.103,-.169),r.lineTo(.103,-.169),r.lineTo(.103,.14),r.lineTo(.074,.17),r.lineTo(-.074,.17),r.lineTo(-.103,.14),r.closePath();let i=new Ee;i.absarc(0,-.036,.084,0,Math.PI*2),r.holes.push(i);function a(e,n,i,a){let o=new Ee;o.moveTo(e-i,n-a),o.lineTo(e+i,n-a),o.lineTo(e+i,n+a),o.lineTo(e-i,n+a),o.closePath(),r.holes.push(o),_(t,Se,e,n,.063,2*i,2*a,.002)}a(0,.098,.053,.031);for(let e of[-1,1])a(.049*e,-.145,.037,.011);g(t,new j(r,{depth:.038,curveSegments:n?10:17,bevelSegments:2,bevelSize:.003,bevelThickness:.003}),1381914,0,0,.063);function o(e,r,i){let a=new T(e.map(([e,t])=>new $(e,t)),n?40:76).rotateX(Math.PI/2);return g(t,a,r,0,-.036,i)}ge.push(o([[0,.018],[.012,.017],[.02,.014],[.027,.007],[.031,.003],[.035,.004],[.045,.012],[.057,.022],[.067,.029],[.069,.03]],_e,.073)),o([[.066,-.002],[.068,.003],[.071,.006],[.074,.0065],[.077,.004],[.079,.001],[.082,0],[.085,.002],[.089,0]],ye,.104),g(t,new ve(.09,.0014,6,56),E,0,-.036,.104);for(let e=0;e<8;e++){let n=e*Math.PI/4+.195;y(t,D,Math.sin(n)*.087,-.036+.087*Math.cos(n),.105,.0017,.001,!0)}for(let e=0;e<7;e++){let n=.078+e*.0066;_(t,xe,0,n,.089,.036,.0043,.002).rotation.x=.74,_(t,6570784,0,n+.002,.087,.036,.0025,.001).rotation.x=-.65}for(let e of[-1,1])_(t,723727,.038*e,.098,.091,.004,.061,.041).rotation.y=-e*1.04,_(t,1184538,0,.098+.027*e,.091,.098,.003,.022).rotation.x=e*.42,_(t,197380,.049*e,-.154,.088,.072,.002,.033).rotation.x=-.14;g(t,new b(.087,.011),Ce.material,0,.054,.1045),y(t,F,0,.145,.105,.0025,.005,!0)}let we=an(C(`volt`,R,.015,.052,.054),n),De=C(`push`,R,.435,.048,.045);De.rotation.y=-.08;let Oe=wn(De,n),je=wt(C(`mic`,R,.338,.202,-.081),n),Me=(e,t,r=.0035)=>{let i=new fe(t.map(e=>new q(...e))),a=t.length*(n?5:9),o=i.getPoints(a).map(e=>(e.y=Math.max(e.y,-.744+r),e.z=Math.max(e.z,-.37),e));g(R,new ne(new fe(o),a,r,n?5:8),e,0,0,0)};Me(A,[[.341,.212,-.062],[.315,.166,-.077],[.32,.08,-.28],[.28,.032,-.354],[.28,-.04,-.36],[.25,-.32,-.32],[.26,-.59,-.19],[.325,-.727,-.12],[.48,-.738,-.1],[.51,-.738,.08],[.439,-.738,.189],[.28,-.738,.12],[.39,-.737,-.1],[.52,-.72,-.16],[.441,-.735,-.285],[.242,-.738,-.306],[.118,-.72,-.19],[-.018,-.68,-.18],[-.064,-.38,-.333],[-.061,-.076,-.355],[-.071,.012,-.359],[-.079,.054,-.281],[-.106,.037,-.162],[-.118,.052,-.057],[-.118,.052,.025]],.0042),Me(E,[[-.58,.29,-.315],[-.534,.18,-.34],[-.485,.073,-.357],[-.451,-.095,-.36],[-.427,-.448,-.287],[-.367,-.703,-.21],[-.251,-.736,-.18],[-.204,-.701,-.137],[-.093,-.584,-.179],[-.047,-.63,-.173],[-.047,-.656,-.165]],.004),Me(E,[[.588,.29,-.314],[.61,.12,-.362],[.55,.006,-.36],[.58,-.275,-.32],[.537,-.604,-.18],[.468,-.721,-.105],[.318,-.716,-.106],[.243,-.578,-.146],[.193,-.625,-.18],[.189,-.656,-.191]],.0041),Me(E,[[0,.384,-.25],[.03,.22,-.336],[-.009,.12,-.361],[.017,-.02,-.358],[.014,-.35,-.34],[-.03,-.713,-.284],[-.167,-.729,-.254],[-.246,-.729,-.192],[-.236,-.728,-.079],[-.19,-.724,-.17],[-.24,-.695,-.233],[-.25,-.635,-.216],[-.214,-.623,-.165],[-.159,-.656,-.165]]),Me(0xd0cec5,[[-.515,.037,-.003],[-.656,.032,.016],[-.783,.025,.201],[-.796,-.032,.22],[-.808,-.665,.235],[-.724,-.73,.385],[-.439,-.727,.315],[-.413,-.715,.218],[-.254,-.729,.238],[-.177,-.736,.08],[-.066,-.667,.06],[.01,-.527,-.061],[.084,-.605,-.168],[.077,-.656,-.191]],.0033),Me(E,[[.105,-.72,-.191],[.295,-.739,-.215],[.322,-.715,-.335],[.481,-.727,-.356],[.705,-.735,-.315],[.897,-.738,-.268],[1.015,-.723,-.341],[1.03,-.53,-.393]],.005),Me(E,[[-.131,-.72,-.165],[-.26,-.739,-.161],[-.385,-.731,-.265],[-.621,-.736,-.333],[-.831,-.739,-.18],[-1.11,-.72,-.233],[-1.145,-.482,-.382]],.0045);let Ne=[`ath`,`aiaiai`].map((e,t)=>{let r=t?-.302:-.153,i=C(``,C(e,R,r,.21,-.184),0,0,0);return i.name=`headset`,Et(i,e,n),{id:e,pivot:i,x:r,progress:0}}),Pe=Ne[1].pivot,Fe=Ct(R,p(1447451),.00195,n,[[Pe,-.046,-.009,.049],[Pe,-.046,-.009,.061],[Pe,-.034,-.012,.075],[R,-.25,.182,-.104],[R,-.222,.153,-.049],[R,-.183,.041,.018],[R,-.158,.026,.089],[R,-.146,.025,.162],[R,-.085,.025,.19],[R,.014,.025,.192],[R,.089,.03,.203],[R,.112,.045,.181]]);Fe.update();let Ie=Tt(C(`buds`,R,.015,.1888,-.132),n),Le=C(`phone`,R,-.205,.031,.18);_(Le,D,0,0,0,.078,.016,.158,.007);for(let e of[-.045,-.024])_(Le,E,-.04,.002,e,.003,.004,.014,.0013);_(Le,E,.04,.002,-.029,.003,.004,.021,.0013),_(Le,E,0,0,.08,.012,.004,.001,75e-5);let Re=_(Le,E,0,.008,0,.071,.002,.148,.002);_(Le,E,0,.0092,-.064,.023,.001,.006,.001),y(Le,2040626,.008,.01,-.064,.0017,7e-4);let ze=C(`tape`,R,-.087,.05515,.242),Be=pt(ze,n),Ve=C(`ring`,R,.225,.18275,-.157);yt(Ve,n);let He=C(`logo`,c,-.405,.68,-.14),Ue=await new Jt().loadAsync(e+`art/visionoir.svg`);for(let e of Ue.paths)for(let t of Jt.createShapes(e)){let e=new j(t,{depth:51,bevelEnabled:!0,bevelSize:3,bevelThickness:4,bevelSegments:2});e.center(),e.scale(22e-5,-22e-5,22e-5),g(He,e,new X({color:0xf5cba1,emissive:9528138,metalness:.25,roughness:.27}),0,0,0)}let We=C(`mirror`,t,-1.03,-.1491,-1.778);We.rotation.x=-.105;let Ge=new X({color:0xe1c494,metalness:.18,roughness:.43}),Ke=new X({color:4532772,metalness:.7,roughness:.29});_(We,2169890,0,0,-.048,.689,1.188,.05,.016);for(let e of[-1,1])_(We,Ge,e*.324,0,0,.039,1.192,.04,.008),_(We,Ge,0,e*.578,0,.68,.039,.041,.008),_(We,Ke,e*.312,0,.019,.016,1.128,.01,.002),_(We,Ke,0,e*.564,.634,.014,.01,.002),_(We,M,e*.309,0,.022,.005,1.119,.005),_(We,M,0,e*.559,.022,.619,.005,.005);let qe=Kt(We,n,i),Je=C(`sponsor`,t,1.87,.55,1.288);Je.rotation.y=-Math.PI/2;let Ye=xt(Je,o,n,i);C(`bed`,t,-1.17,.08,.05),C(`rack`,t,1.79,.032,1.68);let Xe=await Wt(t,l,n,i),Ze=new v(0xff4801,.22,1.15),Qe=new v(601599,1.26,1.6);Ze.position.set(.29,.262,-.29),Qe.position.set(.12,-.35,-.1),c.add(Ze,Qe);let $e=C(``,R,0,0,0);_($e,P,0,-.035,.12,1.26,.009,.009);let et=st(394522,.82);et.blending=1,g(R,new b(1.96,1.18),et,0,-.17,-.398).renderOrder=-2,g(R,new b(2.37,1.18),et,0,-.7446,-.015).rotation.x=-Math.PI*.5;let tt=new x(0xffeee0,0x9c9bda,1.86),nt=new Te(0xffe6d6,1.27);nt.position.set(.366,1.46,-1.7),nt.castShadow=!0,nt.shadow.mapSize.set(n?1024:2048,n?1024:2048),Object.assign(nt.shadow.camera,{left:-2.75,right:2.75,top:2.25,bottom:-2.25,near:.05,far:6}),nt.shadow.camera.updateProjectionMatrix(),nt.shadow.bias=-2e-4,nt.shadow.normalBias=.003,t.add(tt,nt),S(R,E,[[.137,.045,.182],[.145,.027,.235],[.236,.028,.252],[.203,.025,-.05],[.181,.037,-.147],[.091,.046,-.125],[.095,.043,-.021],[.095,.043,.024]],.0033),Me(E,[[-.573,.044,.014],[-.691,.038,.071],[-.77,.028,.24],[-.815,-.07,.2],[-.8,-.664,.073],[-.645,-.718,.264],[-.514,-.724,.09],[-.48,-.737,-.012],[-.392,-.73,-.112],[-.25,-.725,-.165]],.0038);for(let e of[-.118,.095])y(R,D,e,.048,-.001,e<0?.009:.007,.044,!0),y(R,M,e,.048,.015,e<0?.0096:.0076,.012,!0);S(R,E,[[-.454,.032,.003],[-.291,.031,.065],[-.236,.043,-.043],[-.167,.05,.034],[-.128,.045,.042]],.003);for(let e of[-1,1]){let t=C(``,R,e<0?-.131:.105,-.723,e<0?-.165:-.191);_(t,E,0,0,0,.248,.041,.067,.013);for(let n=0;n<4;n++)y(t,D,(n-1.5)*.056,.022,0,.019,.003),n%2&&_(t,n===1&&e>0?0xe7e3dd:D,(n-1.5)*.056,.045,0,.029,.045,.031,.005);y(t,N,.113,.024,0,.003,.003)}let rt=new de({color:new V(.48,2.8,9.3)}),it=[[-.88,.124,-.359],[-.28,.176,-.352],[.62,.31,-.354],[1.12,.47,-.35],[1.01,.739,-.353],[.48,1.26,-.357]];S($e,5526106,it,.0011);let at=new fe(it.map(e=>new q(...e)));for(let e=0;e<=67;e++){let t=at.getPointAt(e/67);y($e,rt,t.x,t.y,t.z,.004,.006,!0)}S(I,E,[[.016,-.099,.129],[.022,-.05,.139],[.011,-.014,.14],[0,.01,.139]],.0033);let ot=C(``,I,0,.01,.14);ot.rotation.x=-.64,y(ot,E,0,0,0,.014,.025),y(ot,m(0xffb03f),0,.013,0,.011,.002);function st(e,t){let n=w(128,128),r=n.ctx,i=r.createRadialGradient(64,64,0,64,64,64);for(let[e,t]of[[0,1],[.12,.84],[.36,.41],[.7,.095],[1,0]])i.addColorStop(e,`rgba(255,255,255,`+t+`)`);r.fillStyle=i,r.fillRect(0,0,128,128);let a=n.material;return a.color.setHex(e),a.transparent=!0,a.depthWrite=!1,a.blending=2,a.opacity=t,a.toneMapped=!1,a.userData.spill=!0,a}let ct=st(0xff5707,.84),lt=st(335097,.97);ct.blending=lt.blending=1,g(I,new b(.63,.43),ct,-.032,.073,-.066),g($e,new b(1.62,1.61),lt,.061,-.29,-.396),g($e,new b(1.26,.53),lt,.01,-.743,-.123).rotation.x=-Math.PI*.5;let ut=w(224,256),dt=ut.ctx;for(let e=0;e<256;e++){let t=e/255,n=108-88*t,r=dt.createLinearGradient(112-n,0,112+n,0);for(let[e,n]of[[0,0],[.12,.43],[.37,.93],[.5,1],[.63,.93],[.88,.43],[1,0]])r.addColorStop(e,`rgba(255,255,255,`+n*Math.min(1,t*1.7,(1-t)*9)+`)`);dt.fillStyle=r,dt.fillRect(0,e,224,1)}Object.assign(ut.material,{transparent:!0,depthWrite:!1,toneMapped:!1}),ut.material.color.setHex(0xff6902),ut.material.userData.spill=!0,g(I,new b(.402,.37),ut.material,-.019,.143,-.064).renderOrder=1;let ft=st(3317503,.86),mt=[];for(let e=0;e<=67;e++){let t=at.getPointAt(e/67);mt.push(new b(.038,.038).translate(t.x,t.y,t.z+.004))}g($e,me(mt),ft,0,0,0),mt.forEach(e=>e.dispose());for(let e of[-.588,.588])_(C(``,R,e,.178,-.219),2105641,0,0,0,.234,.022,.205,.004);let ht=w(128,128),gt=ht.ctx.createRadialGradient(64,64,1,64,64,64);gt.addColorStop(0,`#000e`),gt.addColorStop(1,`#0000`),ht.ctx.fillStyle=gt,ht.ctx.fillRect(0,0,128,128),ht.material.transparent=!0,ht.material.depthWrite=!1,ht.material.userData.spill=!0;for(let[e,t,n,r]of[[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51]])g(R,new b(n,r),ht.material,e,.021,t).rotation.x=-1.57;for(let[e,t]of[[-.131,-.165],[.105,-.191]])g(R,new b(.505,.181),ht.material,e,-.744,t).rotation.x=-Math.PI*.5;function _t(e,t,n,a,o){let s=g(R,new b(n,a),ht.material.clone(),t.position.x,o,t.position.z);s.rotation.x=-Math.PI*.5;let c=t.position.clone(),l=0,u=0,f=-1/0;function p(n){let r=d(e,l,u,i?1:(n-f)/1e3);t.rotation.set(r.x,r.yaw,r.tilt,`YXZ`),t.position.set(c.x,c.y+r.y,c.z+r.z),s.rotation.z=r.yaw,s.material.opacity=r.opacity,s.position.z=c.z+r.z,(i||n-f>=756)&&(f=-1/0)}return{turn(n){f=performance.now(),l=t.rotation.y,u=n*r(e),t.userData.turn=n,i&&p(f)},tick(e){f!==-1/0&&p(e)}}}let vt={ring:_t(`ring`,Ve,.048,.04,.1728),tape:_t(`tape`,ze,.19,.064,.0206)},bt=0,St=e=>{i||(bt=e,Be[0].rotation.z=e*2.88,Be[1].rotation.z=e*3.71)};for(let[e,t,n,r]of[[-.302,-.211,.192,.226],[-.153,-.211,.192,.226],[.015,-.132,.081,.047]])g(R,new b(n,r),ht.material,e,.17286,t).rotation.x=-Math.PI*.5;let Ot=new Set([...Object.values(l),...Be,...je.moving,...Ie.moving,...Ne.map(e=>e.pivot),Fe.wire,re,Re,...ge,...we.moving,...Oe.moving,...ie,$e]),kt=new Map;c.updateMatrixWorld(!0),c.traverse(e=>{if(e instanceof K&&e.material.userData?.spill&&e.layers.set(1),!(e instanceof K)||e instanceof h||Ot.has(e)||Array.isArray(e.material)||e.material.transparent)return;let t=e.parent;for(;t!==c&&!Ot.has(t);)t=t.parent;kt.has(t)||kt.set(t,new Map);let n=kt.get(t);n.has(e.material)||n.set(e.material,[]),n.get(e.material).push(e)}),kt.forEach((e,t)=>e.forEach((e,n)=>{if(e.length<2)return;let r=t.matrixWorld.clone().invert(),i=e.map(e=>{let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();return t.applyMatrix4(r.clone().multiply(e.matrixWorld)),t}),a=me(i);if(a){g(t,a,n,0,0,0);for(let t of e)t.removeFromParent(),t.geometry.dispose();i.forEach(e=>e.dispose())}})),c.traverse(e=>{e instanceof K&&!e.material.transparent&&(e.castShadow=!0,e.receiveShadow=!0)});let Mt=!1,Nt=!1,Pt=!1,Ft=0,It=0,Lt=0,Rt=``,zt=!1;function Bt(e,t){e===`note`&&t!==void 0&&(ae=t,J=performance.now()+165),(e===`desk`||e===`key`)&&(Nt=!Nt,!Nt&&Rt===`mouse`&&(Rt=``)),e===`mouse`&&(Nt=!0),(e===`lamp`||e===`bed`)&&(Mt=!Mt),e===`mic`&&(Ft=t===void 0?Ft>.5?0:1:U.clamp(t,0,1)),e===`phone`&&(Pt=!Pt,Re.material=p(Pt?P:E)),e===`buds`&&(zt=!zt),(e===`tape`||e===`ring`)&&vt[e].turn(t??(l[e].userData.turn??0)+1),[`ath`,`aiaiai`,`mouse`].includes(e)&&(Rt=Rt===e?``:e),(e===`mac`||e===`monitor`)&&(se.emissiveIntensity=1.22,ce.emissiveIntensity=1.22)}let Vt=new O,Ht=new be,Gt=(e,t,n)=>i?t:U.damp(e,t,9,n);function qt(e,t,n){let r=performance.now();Ye.animate(e,t),!i&&n&&(He.rotation.y+=e*.46),$e.visible=!Mt,tt.intensity=Gt(tt.intensity,Mt?.56:1.86,e),nt.intensity=Mt?.28:1.27,z.light.value=Gt(z.light.value,Mt?.16:1,e),ut.material.opacity=.88*z.light.value,ct.opacity=Mt?.37:.89,Ze.intensity=Mt?.22:.51,Qe.intensity=Mt?.35:2.52,ie.forEach((t,n)=>t.position.y=Gt(t.position.y,n===ae&&r<J?-.0038:0,e)),H.rotation.y=Gt(H.rotation.y,Rt===`mouse`?.74:0,e),!i&&!Rt&&H.position.y<.011&&(H.rotation.y=0);let o=Rt===`mouse`&&(i||B.position.z>.433);H.position.y=Gt(H.position.y,o?.072:.01,e),B.position.z=Gt(B.position.z,Nt||H.position.y>.016?.45:.16,e),It=Gt(It,Ft,e),Math.abs(It-Ft)<1e-4&&(It=Ft),je.pose(It),Lt=Gt(Lt,+!!zt,e),Ie.pose(Lt),vt.tape.tick(r),vt.ring.tick(r);for(let t of Ne){let{id:n,pivot:r,progress:a}=t,o=+(Rt===n);if(o===a)continue;let s=t.progress=i?o:a+Math.sign(o-a)*Math.min(Math.abs(o-a),e*1.12);l[n].userData.progress=s;let c=(e,t)=>U.smoothstep(s,e,t),u=n===`aiaiai`,d=c(u?.42:0,u?.92:.69),f=c(u?.18:.44,u?.54:.89);r.position.set(u?-.091*c(0,.22)+.121*c(.66,1):.016*c(.69,1),.167*f,.327*d),r.rotation.set(.98*c(.68,1),-.74*c(.72,1),-.12*c(.74,1),`YXZ`),u&&Fe.update()}let c=s();ge.forEach((e,t)=>e.scale.z=i?1:1+c[t]*.095),we.update(e,a.levels,c[0],c[1],i,c),Oe.update(e,a.rows,a.steps,a.column,a.velocity,a.tempo,i),u(e),Vt.setFromProjectionMatrix(Ht.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse)),(Vt.intersectsObject(ue)||Vt.intersectsObject(pe))&&le(),qe.tick(e,t),Xe(e,t,Mt)}return{ripple:qe,spool:St,wound:()=>bt,proof:Ye.proof,printSign:Ye.print,targets:l,tick:qt,act:Bt,armPosition:()=>Ft,engaged:e=>e===`buds`?zt:e===`mic`?Ft>.5:e===`desk`?Nt:Rt===e,putDown:e=>{(Rt===`aiaiai`||Rt===`ath`)&&Rt!==e&&(Rt=``)},revealTray:()=>{Nt=!0}}}async function En(e,r,i){let o=matchMedia(`(prefers-reduced-motion: reduce)`).matches,s=innerWidth<800,u=1,d=!1,p=!1,m=document.createElement(`canvas`),h=m.getContext(`webgl2`,{antialias:!s,powerPreference:`high-performance`});if(!h)throw Error(r.error);let g=new H({canvas:m,context:h}),_=new R,v=new L(56,1,.012,16);v.layers.enable(1),g.toneMapping=6,g.toneMappingExposure=.97;let y,b=g.domElement,x=e.querySelector(`#world`),C=e.querySelector(`#tags`),w=e.querySelector(`#controls`),T;function E(){let e=new se(g),t=new it;T?.dispose(),T=e.fromScene(t,.055),_.environment=T.texture,_.environmentIntensity=.34,t.dispose(),e.dispose()}E(),g.shadowMap.enabled=!s,g.shadowMap.type=1;let{ripple:D,spool:O,wound:k,proof:A,printSign:j,targets:M,act:N,tick:P,revealTray:F,armPosition:I,engaged:ee,putDown:z}=await Tn(_,s,o,r);x.append(b),_.background=new V(2630964);let B=document.createElement(`span`);B.id=`tip`,B.role=`status`,e.append(B);let te=0;function ne(e){clearTimeout(te),B.textContent=e,te=window.setTimeout(()=>B.textContent=``,4500)}let W=(e,t,n)=>new q(e,t,n),G=W(.2,.52,0),re=W(1.63,.24,0),ie=re.clone(),ae=!1,J=!1,Y=`home`,oe=0,ce=0,le=``,ue=1,de=new Set,fe=new S;function pe(e){return M[e].getWorldPosition(new q)}let X={ring:.085,tape:.26,phone:.33,mac:.65,monitor:.89,mouse:.29,key:.64,adam:.67,logo:.57},me=W(.58,.68,0),he=!1;function ge(e){let t=pe(e),n=e===`aiaiai`,r=M[e].userData.progress||0,i=U.smoothstep(r,.13,.95);re.set(t.x-.327*i,t.y+.229*i,t.z+(n?.03:.016)*i),G.copy(re).add(W(-(v.aspect<1?.328:.273),.151-.118*i,(n?.113:.067)-.206*i))}function _e(e){he=!o&&J&&v.position.z>.4&&[`ring`,`mouse`,`tape`].includes(e),le=e,J=!1,Y=e,Me();let t=pe(e);if(e===`mic`&&t.add(W(-.067,.515,-.247)),(e===`mouse`||e===`key`)&&(F(),t.x=e===`mouse`?1.085:1.1),e===`desk`||e===`lamp`)Z(),e===`desk`&&(re.y=0);else{if(e===`mirror`){let e=Math.tan(v.fov*Math.PI/360);G.copy(t).add(W(0,v.aspect<1?.224:.39,Math.max(.764/e,.417/(e*v.aspect))))}else if(e===`mic`)G.set(v.aspect<1?.49:.856,.794,-.129);else if(e===`buds`)t.y+=.012,G.copy(t).add(W(v.aspect<1?-.118:-.085,.057,-.018));else if(e===`ath`||e===`aiaiai`)ge(e);else if(e===`bag`)G.set(-.29,.19,-.99);else if(e===`bed`)G.set(.37,.71,.31);else if(e===`push`||e===`volt`){let n=e===`push`,r=Math.tan(v.fov*Math.PI/360),i=Math.max((n?.234:.165)/r,(n?.245:.189)/(r*v.aspect));n||(t.x-=.03),G.copy(t).add(W(-i*.557,i*.83,n?-.041:0))}else if(e===`tape`||e===`ring`){let n=e===`tape`,r=Math.tan(v.fov*Math.PI/360),i=Math.max(n?.189:.061,(n?.082:.022)/(r*v.aspect));t.y+=n?.015:.008,G.copy(t).add(W(-i,i*.245,-i*.13))}else if(e===`sponsor`)G.copy(t).add(W(-Math.max(.82,.49/(v.aspect*Math.tan(v.fov*Math.PI/360))),.025,0));else if(e===`rack`)G.set(.73,.56,1.23);else{let n=(X[e]||.6)*(v.aspect<1?1.18:1);G.copy(t).add(W(-n*.84,n*([`key`,`mouse`,`phone`].includes(e)?.96:.38),-.13*n))}e!==`ath`&&e!==`aiaiai`&&re.copy(t),Oe()}}function Z(){he=!1,J=!1,le=``,Y=`home`,Me();let e=v.aspect*Math.tan(v.fov*Math.PI/360),t=U.clamp(1.21-.841/e,-1.31,.058);G.set(t,v.aspect<1?.646:.445,-.022),re.set(1.6,v.aspect<1?.232:.249,0),Oe()}function ve(){if(he=!1,!J){let e=v.getWorldDirection(W(0,0,0));oe=Math.atan2(e.z,e.x),ce=Math.asin(e.y),G.copy(v.position),J=!0,Y=`free`,le=``,Oe()}}function ye(e,t){let n=document.createElement(`button`);return n.textContent=e,n.onclick=t,w.append(n),n}ye(`⌂`,Z).setAttribute(`aria-label`,r.home);let be=ye(r.free,()=>{J?Z():(ve(),ne(r.drag))}),Se=[`home`,`mac`,`push`,`ring`,`tape`,`logo`,`bag`,`mirror`],Q=document.createElement(`div`);Q.id=`scroll`,Q.tabIndex=0,Q.setAttribute(`aria-label`,r.guide),e.append(Q);for(let e of Se){let t=document.createElement(`button`);t.textContent=e===`home`?r.home:r[f[e]]||f[e],t.onclick=()=>e===`home`?Ce(0):i(e),Q.append(t)}function Ce(e){let t=Se[e];e===0?Z():_e(t),Y=`guide`,Oe()}Q.onscroll=()=>{Y===`guide`&&Ce(Math.min(Se.length-1,Math.round(Q.scrollTop/Q.clientHeight)))};let we=ye(r.guide,()=>{Y===`guide`?Z():(Ce(0),Q.scrollTop=0,Q.focus(),ne(r.guideStart+` ↓`))}),Te=ye(s?r.light:r.fine,async()=>{if(!d){d=!0,Te.disabled=!0;try{s=!s,g.shadowMap.enabled=!s,g.shadowMap.needsUpdate=!0,_.traverse(e=>{e instanceof K&&(e.material.needsUpdate=!0)}),Te.textContent=s?r.light:r.fine,Ze()}catch{ne(r.error)}finally{d=!1,Te.disabled=!1}}}),Ee=ye(`⚙`,()=>i(`settings`));Ee.setAttribute(`aria-label`,r.settings);let De=document.createElement(`div`);De.id=`dpad`,e.append(De);for(let[e,t]of[[`w`,`↑`],[`a`,`←`],[`s`,`↓`],[`d`,`→`]]){let n=document.createElement(`button`);n.textContent=t,n.onpointerdown=t=>{n.setPointerCapture(t.pointerId),de.add(e)},n.onlostpointercapture=()=>de.delete(e),De.append(n)}function Oe(){Q.hidden=Y!==`guide`,De.hidden=!J,be.setAttribute(`aria-pressed`,String(J)),we.setAttribute(`aria-pressed`,String(Y===`guide`))}let ke=!1,Ae=null;function je(e){ke&&e.beta!==null&&e.gamma!==null&&J&&(Ae||=[e.gamma,e.beta,oe,ce],oe=Ae[2]+U.clamp((e.gamma-Ae[0])*.012,-1.2,1.2),ce=Ae[3]-U.clamp((e.beta-Ae[1])*.012,-.86,.86))}function Me(){Ae=null,ke=!1,window.removeEventListener(`deviceorientation`,je)}async function Pe(){if(ke)return Me(),!1;try{if(!isSecureContext||!window.DeviceOrientationEvent)throw Error();let e=DeviceOrientationEvent;if(e.requestPermission&&await e.requestPermission()!==`granted`)throw Error();return ve(),Ae=null,ke=!0,window.addEventListener(`deviceorientation`,je),setTimeout(()=>{!Ae&&ke&&(Me(),ne(r.motionFail))},2300),!0}catch{return ne(r.motionFail),!1}}function Fe(t){e.classList.toggle(`clean`,t),t?(B.textContent=``,b.tabIndex=0,b.setAttribute(`aria-label`,r.hideUi),b.focus({preventScroll:!0})):(b.removeAttribute(`tabindex`),b.removeAttribute(`aria-label`),e.open&&Ee.focus({preventScroll:!0}))}e.addEventListener(`cancel`,t=>{e.classList.contains(`clean`)&&(t.preventDefault(),Fe(!1))}),e.addEventListener(`close`,()=>Fe(!1));let Ie=[`mac`,`push`,`monitor`,`mic`,`tape`,`logo`,`mirror`,`sponsor`,`bag`,`bed`,`adam`,`ring`],Le=Ie.map(e=>{let t=document.createElement(`button`);if(t.type=`button`,t.dataset.id=e,t.title=r[f[e]]||f[e],t.setAttribute(`aria-label`,t.title),e===`sponsor`){let e=document.createElement(`span`),n=document.createElement(`bdi`);n.dir=`ltr`,n.textContent=`€50K+ ↗`,e.append(r.badge,n),t.append(e),t.setAttribute(`aria-label`,t.title+` · €50K+`)}else t.textContent=e===`mirror`?`◈`:e===`logo`?`↗`:`+`;return t.onclick=()=>{e===`mirror`&&D.touch(new $(.5,.15)),Re(e)},C.append(t),t});function Re(e){e===`logo`?window.open(n,`_blank`,`noopener,noreferrer`):i(e)}function ze(e){let t=b.getBoundingClientRect();return fe.setFromCamera(new $((e.clientX-t.left)/t.width*2-1,1-(e.clientY-t.top)/t.height*2),v),fe.intersectObjects(_.children,!0)[0]}function Be(e){if(!e)return 0;if(e.object.userData.matrix&&e.instanceId!==void 0)return e.instanceId+1;if(e.object.parent!==M.push)return 0;let t=M.push.worldToLocal(e.point.clone());return t.y>=-.001?fn(t.x,t.z):0}let Ve,He=new Map;b.onpointerdown=n=>{if(b.setPointerCapture(n.pointerId),!e.classList.contains(`clean`)){let e=ze(n),r=Be(e);if(e?.object.userData.liquid&&e.uv&&(D.touch(e.uv),le===`mirror`&&!Ve)){Ve={id:n.pointerId,x:n.clientX,y:n.clientY,px:n.clientX,py:n.clientY,drag:!1,water:!0};return}if(r){He.set(n.pointerId,{n:r}),t(r);return}for(let t=e?.object;t;t=t.parent){let e=typeof t.userData.input==`number`,r=e?t.userData.input:t.userData.encoder;if(typeof r==`number`){He.set(n.pointerId,{input:e,index:r,x:n.clientX,y:n.clientY,v:(e?a.levels:a.rows)[r]});return}}}Ve||={id:n.pointerId,x:n.clientX,y:n.clientY,px:n.clientX,py:n.clientY,drag:!1}},b.onpointermove=e=>{let n=He.get(e.pointerId);if(n){if(`n`in n){let r=Be(ze(e));r&&r!==n.n&&t(n.n=r)}else{let{x:t,y:r,input:i,index:o}=n;c(i,o,n.v+(e.clientX-t+r-e.clientY)/155);let s=(i?a.levels:a.rows)[o];ne((i&&o===4?`Monitor`:(i?`IN `:`Push `)+(o+1))+` · `+Math.round(s*100)+`%`)}}else if(Ve&&Ve.id===e.pointerId){if(Math.hypot(e.clientX-Ve.x,e.clientY-Ve.y)>5&&(Ve.drag=!0),Ve.drag&&Ve.water){let t=ze(e);t?.object.userData.liquid&&t.uv&&D.touch(t.uv)}else if(Ve.drag){ve();let t=xe(e.clientX-Ve.px,e.clientY-Ve.py,ue);oe+=t.yaw,ce=U.clamp(ce+t.pitch,-1.19,1.19),Ve.px=e.clientX,Ve.py=e.clientY}}},b.onpointercancel=b.onlostpointercapture=e=>{He.delete(e.pointerId),Ve?.id===e.pointerId&&(Ve=void 0)},b.onpointerup=t=>{if(He.delete(t.pointerId)||Ve?.id!==t.pointerId)return;let{drag:n}=Ve;if(Ve=void 0,n)return;if(e.classList.contains(`clean`)){Fe(!1);return}let r=ze(t);if(!r)return;let i=r.object;if(i.userData.note!==void 0){let e=i.userData.note;N(`note`,e),l(e)}else{for(;i&&!i.userData.id;)i=i.parent;i&&Re(i.userData.id)}};let Ue=[`w`,`a`,`s`,`d`,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`,`q`,`e`];e.onkeydown=t=>{if(ae)return;let n=t.key.toLowerCase(),r=e.classList.contains(`clean`);!t.altKey&&!t.ctrlKey&&!t.metaKey&&(t.code===`KeyH`||r&&(t.code===`Enter`||t.code===`Space`))?(t.preventDefault(),t.repeat||Fe(!r)):Ue.includes(n)&&Y!==`guide`&&(t.preventDefault(),ve(),de.add(n))},window.addEventListener(`keyup`,e=>de.delete(e.key.toLowerCase())),window.addEventListener(`blur`,()=>de.clear());let We=document.getElementById(`card`),Ge=0,Ke=1,qe=!1,Je=0,Ye=0,Xe=0;function Ze(){v.aspect=innerWidth/innerHeight,v.fov=v.aspect<1?74:55,v.updateProjectionMatrix(),u=Math.min(s?1:1.55,devicePixelRatio),g.setPixelRatio(u),g.setSize(innerWidth,innerHeight,!1),s||(y??=rt(g,_,v),y.resize(u)),Y===`home`?Z():!ae&&[`sponsor`,`push`,`volt`,`mirror`,`ring`,`tape`].includes(Y)&&_e(Y)}let Qe=W(0,0,0);function $e(e){if(!qe||document.hidden||p)return;let t=e-Ye,n=Math.min(.06,t*.001||.016);if(Ye=e,t>39&&t<300?Xe++:Xe=Math.max(0,Xe-1),Xe>16&&u>.69&&(u=Math.max(.65,u*.82),g.setPixelRatio(u),s||y?.resize(u),Xe=0),J){let e=(e,t)=>Number(de.has(e)||!!t&&de.has(t)),t=e(`w`,`arrowup`)-e(`s`,`arrowdown`),r=e(`d`)-e(`a`);if(oe+=n*1.6*(e(`arrowright`)-e(`arrowleft`)),ce=U.clamp(ce+n*(e(`e`)-e(`q`)),-1.19,1.19),t||r){let e=n/Math.hypot(t,r);G.z=U.clamp(G.z+e*(Math.sin(oe)*t+Math.cos(oe)*r),-1.58,1.5);let i=Math.abs(G.z)<.83?1.31:1.59,a=Math.max(i,G.x-2*n);G.x=U.clamp(G.x+e*(Math.cos(oe)*t-Math.sin(oe)*r),-1.64,a);let o=G.x<-.8&&Math.abs(G.z)<.8?.64:.51;G.y=U.damp(G.y,o,10,n)}re.copy(G).add(W(Math.cos(oe)*Math.cos(ce),Math.sin(ce),Math.sin(oe)*Math.cos(ce)))}z(le),(le===`ath`||le===`aiaiai`)&&ge(le),he&&v.position.distanceToSquared(me)<.0025&&(he=!1);let r=innerWidth>=1050&&We.open&&[`push`,`volt`,`sponsor`,`mirror`,`ring`,`tape`].includes(Y),i=r?(We.offsetWidth/2+innerWidth*.015)*(document.documentElement.dir===`rtl`?-1:1):0,a=r?Math.min(1,v.aspect*(Y===`sponsor`?.57:.53)):1,c=U.damp(Ke,a,13,n);if((i!==Ge||a!==Ke)&&(Ge=i,Ke=v.zoom=o||Math.abs(c-a)<.001?a:c,i?v.setViewOffset(innerWidth,innerHeight,i,0,innerWidth,innerHeight):v.clearViewOffset()),ae){let t=U.clamp((e-et)/1700,0,1),n=U.lerp(1.05,Math.min(.102,.24/v.aspect),U.smoothstep(t,.13,.98));G.copy(M.mirror.localToWorld(Qe.set(0,0,n))),re.copy(M.mirror.position),D.dive(U.smoothstep(t,.23,.96))}let l=o?1:1-Math.exp(-n*(J?24:ae?12:he?11:6));v.position.lerp(he?me:G,l),ie.lerp(re,J?1:l),v.lookAt(ie),v.updateMatrixWorld();let d=e=>(M[e].getWorldPosition(Qe),e===`mirror`&&(Qe.y-=.406),e===`sponsor`&&(Qe.x-=.056,Qe.y-=.11,Qe.z-=.137),e===`mic`&&(Qe.y+=.46,Qe.z+=.1),Qe.project(v)),f=d(`logo`);P(n,v,f.z<1&&Math.abs(f.x)<1&&Math.abs(f.y)<1);let m=e=>{if(!J)return;let{x:t,y:n,z:r}=M.sponsor.getWorldPosition(Qe);if(t-v.position.x<.18||(Qe.x-=.056,Qe.project(v),Qe.z<0||Qe.z>1||Math.abs(Qe.x)>.92||Math.abs(Qe.y)>.9))return;let i=(Qe.x*.5+.5)*innerWidth,a=Qe.set(t-.056,n,r-.366).project(v).x,o=Qe.set(t-.056,n,r+.366).project(v).x;if(Math.abs(o-a)*innerWidth*.5>Math.max(203,.225*innerHeight)+(e.hasAttribute(`data-far`)?20:0))return;let s=(.5-Qe.set(t-.056,n-.207,r).project(v).y*.5)*innerHeight+32,c=U.clamp(i,104,innerWidth-104);if(!(s<104||s>innerHeight-106||c<275&&s>innerHeight-(innerHeight<515?204:267)))return[c,s]},h=[];Le.forEach((e,t)=>{let n=Ie[t],r=n===`sponsor`?m(e):void 0,i=d(n),a=r?.[0]??(i.x*.5+.5)*innerWidth,o=r?.[1]??(.5-i.y*.5)*innerHeight;n===`sponsor`&&e.toggleAttribute(`data-far`,!!r),e.hidden=n===`push`&&le===`push`||Y===`guide`||i.z>1||i.z<0||a<26||a>innerWidth-26||o<85||o>innerHeight-106||h.some(([e,t,n])=>r||n?Math.abs(o-t)<54&&Math.abs(a-e)<(r?100:24)+(n||24):Math.hypot(a-e,o-t)<56)||le!==``&&le!==n,e.hidden||(h.push([a,o,r?100:0]),e.style.left=a+`px`,e.style.top=(n===`logo`?o+34:o)+`px`)}),st?.draw(n,_.environment),!s&&y?y.render():g.render(_,v),Je=requestAnimationFrame($e)}let et=0;function tt(){if(!(!e.open||p||o))return _e(`mirror`),he=!1,ae=!0,et=performance.now(),Ve=void 0,He.clear(),de.clear(),e.classList.add(`through`),new Promise(e=>setTimeout(e,1770))}function nt(){ae&&(ae=!1,D.dive(0),e.classList.remove(`through`),_e(`mirror`),v.position.copy(G),ie.copy(re))}function at(){qe=!1,cancelAnimationFrame(Je),de.clear(),Me()}function ot(){qe||p||document.hidden||!e.open||(qe=!0,Ze(),Ye=performance.now(),Je=requestAnimationFrame($e))}let st;function ct(e,t){let n=Ne(g,M[e],t,o);st=n;let r=0,i=performance.now();function a(e){st!==n||qe||(!p&&!document.hidden&&n.draw(Math.min(.06,(e-i)/1e3),_.environment),i=e,r=requestAnimationFrame(a))}return qe||(r=requestAnimationFrame(a)),{...n,close:()=>{cancelAnimationFrame(r),st===n&&(st=void 0)}}}let lt=()=>{document.hidden||document.querySelector(`#computer[open],#game[open]:not(.diving)`)?at():ot()};return document.addEventListener(`visibilitychange`,lt),b.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),p=!0,Fe(!1),at(),ne(r.lost)}),b.addEventListener(`webglcontextrestored`,()=>{E(),p=!1,B.textContent=``,lt()}),window.addEventListener(`resize`,Ze),Ze(),Z(),v.position.copy(G),ie.copy(re),{turns:e=>Number(M[e].userData.turn??0),printSign:j,proof:A,spool:O,wound:k,leaveWater:nt,resume:ot,pause:at,armPosition:I,engaged:ee,cross:tt,clean:Fe,focus:_e,inspect:ct,act:N,motion:Pe,calibrate:()=>{Ae=null},hasMotion:()=>ke,light:()=>s,speed:e=>ue=e,home:Z}}export{En as createRoom};