import{$t as e,A as t,At as n,Bt as r,C as i,Ct as a,E as o,Et as s,F as c,Ft as l,G as u,Ht as d,Lt as f,M as p,Mt as m,N as h,Nt as g,O as _,P as v,Pt as y,Qt as b,S as x,St as S,Tt as C,Ut as w,Vt as T,_ as E,a as D,an as O,at as k,b as A,bt as ee,c as j,cn as M,ct as N,d as P,dn as F,en as te,f as I,gt as L,h as R,i as z,in as B,it as V,k as H,ln as U,lt as W,m as G,n as ne,nn as re,on as ie,ot as ae,p as K,pt as q,qt as oe,sn as J,st as Y,t as se,tt as X,u as ce,ut as le,v as ue,w as de,wt as fe,x as Z,xt as pe,z as me,zt as he}from"./look.C1pISEiN.js";import{a as ge,c as _e,d as ve,i as ye,l as be,o as xe,r as Se}from"./_...lang_.astro_astro_type_script_index_0_lang.CsD21BV0.js";import{t as Ce}from"./RoundedBoxGeometry.D8QMikFC.js";import{n as we,t as Te}from"./display-state.Cx78rjri.js";function Ee(e,t,n,r){let i=t.userData.id,a=i===`mic`,o=i===`ring`,s=i===`buds`,l=i===`ath`||i===`aiaiai`,u=new he,d=new h,f=new fe(33,1.58,.003,a?4:1),p=(t.getObjectByName(`headset`)??t).clone();p.position.set(a?.18:0,a?-.264:s?-.009:l?-.004:0,l?.037:0),p.rotation.set(0,0,0),d.add(p);let m=[];if(a){let e=(n,r)=>{n!==t&&n instanceof h&&m.push([n,r]),n.children.forEach((t,n)=>e(t,r.children[n]))};e(t,p)}let g=new de(0xffe6c6,2.4),_=new de(0x9abaff,3.8);g.position.set(-1,1,1.5),_.position.set(2,.5,-1),u.add(d,g,_,new c(0xfaf4f0,5463939,1.06)),u.background=new E(856087),f.position.z=a?1.84:o?.062:s?.127:l?.397:.182;let v=document.createElement(`canvas`),y=v.getContext(`2d`,{alpha:!1});v.width=790,v.height=500,v.className=`inspect3d`,v.setAttribute(`aria-label`,n),v.setAttribute(`role`,`img`);let b=l?1.19:s?.39:.129,x=b,S=l?-.72:0,C=!0;d.rotation.order=`YXZ`,d.rotation.x=x,d.rotation.y=S;let w,T=0,D=0;v.onpointerdown=e=>{w===void 0&&(w=e.pointerId,v.setPointerCapture(w),T=e.clientX,D=e.clientY)},v.onpointermove=e=>{e.pointerId===w&&(S+=(e.clientX-T)*.019,x=V.clamp(x+(e.clientY-D)*.016,-1.47,1.47),T=e.clientX,D=e.clientY,C=!0)},v.onlostpointercapture=v.onpointercancel=e=>{w===e.pointerId&&(w=void 0)};let O=new U;function k(t,n){for(let[e,t]of m)e.quaternion.equals(t.quaternion)||(t.quaternion.copy(e.quaternion),C=!0);if(!C&&u.environment===n)return;u.environment=n;let i=r||w!==void 0?1:1-Math.exp(-t*12);d.rotation.y+=(S-d.rotation.y)*i,d.rotation.x+=(x-d.rotation.x)*i,C=Math.abs(S-d.rotation.y)+Math.abs(x-d.rotation.x)>5e-4;let a=e.domElement,o=e.getPixelRatio(),s=Math.min(a.width,Math.floor(a.height*1.58),790),c=Math.floor(s/1.58);e.getViewport(O);try{e.setViewport(0,0,s/o,c/o),e.setScissor(0,0,s/o,c/o),e.setScissorTest(!0),e.render(u,f),y.drawImage(a,0,a.height-c,s,c,0,0,790,500)}finally{e.setScissorTest(!1),e.setViewport(O)}}return{canvas:v,draw:k,rotate:e=>{if(l||s||a){S+=Math.PI/3,x=b,C=!0;return}let t=e*(o?Math.PI/3:Math.PI);S=t+Math.round((S-t)/(2*Math.PI))*2*Math.PI,x=o?.18:.104,C=!0}}}var De={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},Oe=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},ke=new S(-1,1,1,-1,0,1),Q=new class extends I{constructor(){super(),this.setAttribute(`position`,new t([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new t([0,2,0,0,2,0],2))}},Ae=class{constructor(e){this._mesh=new Y(Q,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,ke)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},je=class extends Oe{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof r?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=B.clone(e.uniforms),this.material=new r({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Ae(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Me=class extends Oe{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},Ne=class extends Oe{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},Pe=class{constructor(t,n){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),n===void 0){let e=t.getSize(new J);this._width=e.width,this._height=e.height,n=new F(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:v}),n.texture.name=`EffectComposer.rt1`}else this._width=n.width,this._height=n.height;this.renderTarget1=n,this.renderTarget2=n.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new je(De),this.copyPass.material.blending=0,this.timer=new e}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}Me!==void 0&&(r instanceof Me?n=!0:r instanceof Ne&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new J);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},Fe=class extends Oe{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new E}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},Ie={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:`x`,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new J},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new ae},cameraProjectionMatrixInverse:{value:new ae},cameraWorldMatrix:{value:new ae},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new M(-1,-1,-1)},sceneBoxMax:{value:new M(1,1,1)}},vertexShader:`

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
		}`},Le={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},Re={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function $(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=ze(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new M(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new Z(i,t,t);return a.wrapS=l,a.wrapT=l,a.needsUpdate=!0,a}function ze(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var Be={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:Ve(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new J},cameraProjectionMatrixInverse:{value:new ae},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function Ve(e,t,n){let r=He(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function He(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new M(Math.cos(a),Math.sin(a),o))}return r}var Ue=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,A=v-w+2*d,ee=g-1+3*d,j=_-1+3*d,M=v-1+3*d,N=c&255,P=l&255,F=u&255,te=this.perm[N+this.perm[P+this.perm[F]]]%12,I=this.perm[N+y+this.perm[P+b+this.perm[F+x]]]%12,L=this.perm[N+S+this.perm[P+C+this.perm[F+w]]]%12,R=this.perm[N+1+this.perm[P+1+this.perm[F+1]]]%12,z=.6-g*g-_*_-v*v;z<0?r=0:(z*=z,r=z*z*this._dot3(this.grad3[te],g,_,v));let B=.6-T*T-E*E-D*D;B<0?i=0:(B*=B,i=B*B*this._dot3(this.grad3[I],T,E,D));let V=.6-O*O-k*k-A*A;V<0?a=0:(V*=V,a=V*V*this._dot3(this.grad3[L],O,k,A));let H=.6-ee*ee-j*j-M*M;return H<0?o=0:(H*=H,o=H*H*this._dot3(this.grad3[R],ee,j,M)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,A=T>E?8:0,ee=w>D?4:0,j=T>D?2:0,M=+(E>D),N=O+k+A+ee+j+M,P=+(a[N][0]>=3),F=+(a[N][1]>=3),te=+(a[N][2]>=3),I=+(a[N][3]>=3),L=+(a[N][0]>=2),R=+(a[N][1]>=2),z=+(a[N][2]>=2),B=+(a[N][3]>=2),V=+(a[N][0]>=1),H=+(a[N][1]>=1),U=+(a[N][2]>=1),W=+(a[N][3]>=1),G=w-P+c,ne=T-F+c,re=E-te+c,ie=D-I+c,ae=w-L+2*c,K=T-R+2*c,q=E-z+2*c,oe=D-B+2*c,J=w-V+3*c,Y=T-H+3*c,se=E-U+3*c,X=D-W+3*c,ce=w-1+4*c,le=T-1+4*c,ue=E-1+4*c,de=D-1+4*c,fe=h&255,Z=g&255,pe=_&255,me=v&255,he=o[fe+o[Z+o[pe+o[me]]]]%32,ge=o[fe+P+o[Z+F+o[pe+te+o[me+I]]]]%32,_e=o[fe+L+o[Z+R+o[pe+z+o[me+B]]]]%32,ve=o[fe+V+o[Z+H+o[pe+U+o[me+W]]]]%32,ye=o[fe+1+o[Z+1+o[pe+1+o[me+1]]]]%32,be=.6-w*w-T*T-E*E-D*D;be<0?l=0:(be*=be,l=be*be*this._dot4(i[he],w,T,E,D));let xe=.6-G*G-ne*ne-re*re-ie*ie;xe<0?u=0:(xe*=xe,u=xe*xe*this._dot4(i[ge],G,ne,re,ie));let Se=.6-ae*ae-K*K-q*q-oe*oe;Se<0?d=0:(Se*=Se,d=Se*Se*this._dot4(i[_e],ae,K,q,oe));let Ce=.6-J*J-Y*Y-se*se-X*X;Ce<0?f=0:(Ce*=Ce,f=Ce*Ce*this._dot4(i[ve],J,Y,se,X));let we=.6-ce*ce-le*le-ue*ue-de*de;return we<0?p=0:(we*=we,p=we*we*this._dot4(i[ye],ce,le,ue,de)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},We=class e extends Oe{constructor(e,t,n=512,i=512,a,o,s){super(),this.width=n,this.height=i,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=$(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new F(this.width,this.height,{type:v}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new r({defines:Object.assign({},Ie.defines),uniforms:B.clone(Ie.uniforms),vertexShader:Ie.vertexShader,fragmentShader:Ie.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new le,this.normalMaterial.blending=0,this.pdMaterial=new r({defines:Object.assign({},Be.defines),uniforms:B.clone(Be.uniforms),vertexShader:Be.vertexShader,fragmentShader:Be.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new r({defines:Object.assign({},Le.defines),uniforms:B.clone(Le.uniforms),vertexShader:Le.vertexShader,fragmentShader:Le.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new r({uniforms:B.clone(De.uniforms),vertexShader:De.vertexShader,fragmentShader:De.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new r({uniforms:B.clone(Re.uniforms),vertexShader:Re.vertexShader,fragmentShader:Re.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new Ae(null),this._originalClearColor=new E,this.setGBuffer(a?a.depthTexture:void 0,a?a.normalTexture:void 0),o!==void 0&&this.updateGtaoMaterial(o),s!==void 0&&this.updatePdMaterial(s)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e===void 0?(this.depthTexture=new i,this.depthTexture.format=x,this.depthTexture.type=ie,this.normalRenderTarget=new F(this.width,this.height,{minFilter:L,magFilter:L,type:v,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0):(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1);let n=+!!this.normalTexture,r=this.depthTexture===this.normalTexture?`w`:`x`;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.defines.DEPTH_SWIZZLING=r,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.defines.DEPTH_SWIZZLING=r,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Ve(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new Ue,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new Z(r,e,e,m,O);return i.wrapS=l,i.wrapT=l,i.needsUpdate=!0,i}};We.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Ge={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`},Ke=class extends Oe{constructor(){super(),this.isOutputPass=!0,this.uniforms=B.clone(Ge.uniforms),this.material=new g({name:Ge.name,uniforms:this.uniforms,vertexShader:Ge.vertexShader,fragmentShader:Ge.fragmentShader}),this._fsQuad=new Ae(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ue.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},qe={name:`FXAAShader`,uniforms:{tDiffuse:{value:null},resolution:{value:new J(1/1024,1/512)}},vertexShader:`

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

		}`};function Je(e,t,n){let r=new Pe(e);r.addPass(new Fe(t,n));let i=n.clone(),a=new We(t,i,innerWidth,innerHeight);a.updateGtaoMaterial({radius:.23,thickness:.42,distanceExponent:1.75,scale:1.6,samples:14,screenSpaceRadius:!1}),a.updatePdMaterial({radius:5,rings:2,samples:12}),a.blendIntensity=.96,r.addPass(a);let o=new je({uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
  uniform sampler2D tDiffuse;
  varying vec2 v;
  void main(){
   vec3 c=texture2D(tDiffuse,v).rgb;
   vec2 d=v-.5;
   c*=1.-.62*dot(d,d);
   c=mix(c,c*vec3(.92,.98,1.06),1.-smoothstep(.0,.42,dot(c,vec3(.21,.72,.07))));
   gl_FragColor=vec4(c,1.);
  }`});r.addPass(o),r.addPass(new Ke);let s=new je(qe);return r.addPass(s),{resize:e=>{r.setPixelRatio(e),r.setSize(innerWidth,innerHeight),s.uniforms.resolution.value.set(1/(innerWidth*e),1/(innerHeight*e))},render:()=>{i.copy(n,!1),i.layers.set(0),r.render()}}}var Ye=class extends he{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new ce;e.deleteAttribute(`uv`);let t=new q({side:1}),n=new q,r=new s(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new Y(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new me(e,n,6),o=new ee;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let c=new Y(e,Xe(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let l=new Y(e,Xe(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let u=new Y(e,Xe(17));u.position.set(14.904,12.198,-1.832),u.scale.set(.15,4.265,6.331),this.add(u);let d=new Y(e,Xe(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let f=new Y(e,Xe(20));f.position.set(3.235,11.486,-12.541),f.scale.set(2.5,2,.1),this.add(f);let p=new Y(e,Xe(100));p.position.set(0,20,0),p.scale.set(1,.1,1),this.add(p)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Xe(e){return new W({color:0,emissive:0xffffff,emissiveIntensity:e})}function Ze(e){let t=e?18:36;function n(e,t,n,r=0,i=0,a=0){let o=new Y(t,n);return e.add(o),o.position.set(r,i,a),o}function r(e,t=0,n=0,r=0){let i=new h;return e.add(i),i.position.set(t,n,r),i}function i(t,r,i,a,o,s,c,l,u=0){return n(t,u?new Ce(s,c,l,e?1:2,u):new ce(s,c,l),r,i,a,o)}function a(e,r,i,a,o,s,c,l=s){return n(e,new A(l,s,c,t),r,i,a,o)}function o(r,i,a,o,s,c,l){return n(r,new te(c,l,e?5:8,t),i,a,o,s)}function s(t,r,i,a,o=!1){let s=i.map(e=>new M(...e));return n(t,new re(new G(s),o?s.length-1:(e?3:6)*(s.length-1),a,e?5:8),r)}return{mesh:n,pivot:r,panel:i,disc:a,ring:o,curve:s}}function Qe(e,t,r,i,a){let s=i?5:9,c=a.length*(i?3:6),l=a.map(()=>new M),u=new G(l),d=new I,f=[],p=new P(new Float32Array(3*s*(c+1)),3).setUsage(o),m=new P(new Float32Array(p.array.length),3).setUsage(o),h=Array.from({length:s},(e,t)=>[Math.cos(2*Math.PI*t/s),Math.sin(2*Math.PI*t/s)]);for(let e=0;e<c;e++)for(let t=0;t<s;t++){let n=e*s+t,r=e*s+(t+1)%s;f.push(n,r,n+s,r,r+s,n+s)}d.setAttribute(`position`,p),d.setAttribute(`normal`,m),d.setIndex(f);let g=new Y(d,t);g.frustumCulled=!1,e.add(g);let _=new ae,v=new M,y=new M,b=new M,x=new M,S=new M,C=new n,w=new M,T=new M;function E(){e.updateWorldMatrix(!0,!1),_.copy(e.matrixWorld).invert();for(let e=0;e<a.length;e++){let[t,n,r,i]=a[e];t.updateWorldMatrix(!0,!1),l[e].set(n,r,i).applyMatrix4(t.matrixWorld).applyMatrix4(_)}u.getPoint(0,v);for(let e=0;e<=c;e++){e<c&&u.getPoint((e+1)/c,S),e===0?(x.subVectors(S,v).normalize(),y.set(1,0,0),Math.abs(x.x)>.95&&y.set(0,1,0),y.addScaledVector(x,-y.dot(x)).normalize()):(w.subVectors(e===c?v:S,T).normalize(),C.setFromUnitVectors(x,w),y.applyQuaternion(C),x.copy(w)),b.crossVectors(x,y);for(let t=0;t<s;t++){let[n,i]=h[t],a=e*s+t;w.copy(y).multiplyScalar(n).addScaledVector(b,i),m.setXYZ(a,w.x,w.y,w.z),w.multiplyScalar(r).add(v),p.setXYZ(a,w.x,w.y,w.z)}T.copy(v),v.copy(S)}p.needsUpdate=m.needsUpdate=!0,d.computeBoundingSphere()}return{wire:g,update:E}}function $e(e,t){let{mesh:n,pivot:r,panel:i,disc:a,ring:o,curve:s}=Ze(t),c=Math.PI*.5,u=Math.PI*2,d=(e,t,n=0)=>new q({color:e,roughness:t,metalness:n}),p=d(1644828,.39,.39);d(1052692,.89);let m=d(394761,.54),h=d(0x9a9896,.29,.7),g=d(3355191,.37,.45),_=d(0xad1212,.46),v=d(0xd0a157,.38,.55),y=d(526091,.45),b=r(e),x=r(b),S=r(x,0,.448),w=r(S,0,.41),T=r(w,-.054,-.009,.005),E=r(T);function D(e,n,r,i){let a=document.createElement(`canvas`);a.width=a.height=32;let o=a.getContext(`2d`);o.fillStyle=`#25262b`,o.fillRect(0,0,32,32);for(let e of[-1,1])for(let t=-1;t<=1;t++){o.beginPath(),o.moveTo(t*32,0),o.lineTo((t+e)*32,32);for(let[e,t]of[[8,`#676866`],[5,`#c7c7c9`],[2,`#eeefef`]])o.lineWidth=e,o.strokeStyle=t,o.stroke()}let s=new K(a);s.wrapS=s.wrapT=l,s.repeat.set(e,n),s.anisotropy=t?1:4;let c=d(r,i,.12);return c.map=s,t||(c.bumpMap=s,c.bumpScale=23e-5),c}let O=D(86,28,5461083,.49),k=D(23,180,2105380,.87),A=document.createElement(`canvas`);A.width=512,A.height=128;let ee=A.getContext(`2d`);ee.font=`900 117px Arial,sans-serif`,ee.fillStyle=`#f9f4e7`,ee.textAlign=`center`,ee.fillText(`RØDE`,256,105);let j=new K(A);j.colorSpace=f,j.anisotropy=4;let M=new q({map:j,roughness:.72,alphaTest:.47});i(e,p,0,-.0215,-.047,.048,.015,.099,.004),i(e,y,0,-.0285,-.061,.046,.002,.071),i(e,p,0,-.0635,-.025,.044,.086,.013,.004),i(e,p,0,-.103,-.045,.044,.01,.065,.003),a(e,h,0,-.105,-.061,.0044,.064),a(e,m,0,-.058,-.061,.018,.007),a(e,g,0,-.069,-.061,.012,.016,.018),a(e,p,0,-.135,-.061,.008,.019),a(e,h,0,-.136,-.061,.003,.069).rotation.z=c;for(let t of[-1,1])a(e,y,t*.034,-.136,-.061,.0045,.005).rotation.z=c;a(e,p,0,-.002,0,.027,.035,.017),a(e,g,0,-.011,0,.028,.002);function N(e,t,n,r){a(e,p,t,n,0,r,.05).rotation.x=c;for(let i of[-1,1])a(e,m,t,n,i*.025,r*.91,.0036).rotation.x=c,o(e,g,t,n,i*.027,r*.81,85e-5),a(e,h,t,n,i*.0275,r*.25,.0034).rotation.x=c,a(e,y,t,n,i*.029,r*.108,.001).rotation.x=c}function P(e,t,r){let a=r?.047:.046,o=r?.331:t-.041;N(e,0,0,.0325);for(let n of[-1,1])i(e,p,n*.013,t/2,0,.012,t-.012,.028,.003);i(e,k,0,(a+o)/2,0,.049,o-a,.043,.008),i(e,y,-.0237,(a+o)/2,-.003,.002,o-a-.006,.003);for(let t of[a,o])i(e,p,0,t,0,.05,.009,.044,.004),i(e,g,0,t+.004,0,.05,.0014,.044);let s=n(e,new C(.091,.027),M,0,r?.26:.307,.02175);s.rotation.z=r?-c:c;for(let t of r?[.076,.267,.322]:[.066,.252,.382])i(e,m,.023,t,.006,.015,.013,.031,.003),i(e,g,.029,t,.014,.013,.011,.014,.003),i(e,m,.031,t,.014,.002,.005,.015)}P(x,.448,!1),P(S,.41,!0),N(w,0,0,.026),a(w,h,-.029,-.004,0,.008,.056).rotation.z=c,a(w,m,-.049,-.004,.003,.013,.016).rotation.z=c,E.rotation.z=1.48;let F=r(E,0,.098,0);a(F,p,0,-.025,0,.026,.13,.0255),a(F,g,0,-.085,0,.0265,.006),a(F,y,0,-.076,0,.0262,.002),a(F,y,0,.051,0,.0235,.077),a(F,O,0,.053,0,.0258,.072),a(F,g,0,.09,0,.0255,.005,.022),a(F,O,0,.0924,0,.0218,.0016),a(F,p,0,.0165,0,.0266,.0045);for(let e of[-.025,.025])i(F,p,e,.054,0,.0018,.072,.003);a(F,v,0,.002,.0255,.0029,.0017).rotation.x=c;for(let e of[-.066,-.018])o(F,y,0,e,0,.028,.0035).rotation.x=c,o(F,p,0,e,0,.058,.0023).rotation.x=c;for(let e=0;e<8;e++){let t=e/8*u,n=Math.sin(t),r=Math.cos(t);a(F,p,.058*n,-.042,.058*r,.0017,.057);for(let e of[-1,1]){let i=t+e*.49;s(F,m,[[n*.058,-.067,r*.058],[Math.sin(i)*.029,-.042,Math.cos(i)*.029],[n*.058,-.016,r*.058]],.00124,!0)}}s(F,p,[[0,-.05,-.058],[0,-.08,-.061],[0,-.098,-.047],[0,-.098,0]],.005);for(let e of[-1,1])s(F,p,[[.045*e,-.067,-.036],[.036*e,-.094,-.028],[0,-.098,-.023]],.0033);a(F,g,0,-.096,0,.014,.016),a(F,p,0,-.124,0,.0105,.047),a(F,h,0,-.113,0,.0108,.004),a(F,m,0,-.149,0,.0108,.024,.008);for(let e=0;e<4;e++)a(F,p,0,-.143-.004*e,0,.0106-65e-5*e,.0014);let te=D(115,115,1381660,.97);Object.assign(te,{transparent:!0,opacity:.76,depthWrite:!1,side:2});let I=r(F,0,.045,.128);o(I,p,0,0,0,.078,.0035),o(I,y,0,0,.001,.074,.0018),n(I,new R(.076,t?36:72),te),s(F,p,[[0,-.043,.058],[0,-.055,.071],[0,-.055,.11],[0,-.049,.128],[0,-.031,.128]],.0035),i(I,p,0,-.077,0,.021,.013,.014,.003),a(I,g,0,-.09,0,.0078,.015);let L=Qe(e,_,.0039,t,[[e,.003,.01,.019],[e,.024,.013,.022],[x,.029,.066,.014],[x,.029,.252,.014],[x,.029,.382,.014],[x,.037,.433,.015],[x,.034,.466,.016],[S,.034,.012,.014],[S,.029,.076,.014],[S,.029,.267,.014],[S,.029,.322,.014],[S,.034,.393,.012],[w,-.018,.034,.017],[F,.014,-.186,.003],[F,0,-.179,0],[F,0,-.154,0]]),z=-1;function B(e){if(e===z)return;z=e,b.rotation.y=.087+.57*e,x.rotation.z=-.348+.245*e;let t=1.135+.174*e;S.rotation.z=t-x.rotation.z,w.rotation.z=-t,T.rotation.y=-1.047-.19*e,T.rotation.x=.033-.12*e,L.update()}return B(0),{pose:B,moving:[b,x,S,w,T,L.wire],head:F}}function et(e,n){let{panel:r,disc:i,pivot:a,mesh:o}=Ze(n),s=a(e);s.scale.setScalar(.001);let c=new q({color:0xe9e9ee,roughness:.245}),l=new q({color:0xc2c3c7,roughness:.41}),u=new q({color:0x9ea0a6,roughness:.28,metalness:.65}),d=new q({color:5132371,roughness:.54}),f=new q({color:723982,roughness:.59}),p=new q({color:8488578,emissive:3599992,emissiveIntensity:0}),m=(e,t,r,i,a,s,c,l)=>{let u=o(e,new oe(1,n?13:24,n?9:16),t,r,i,a);return u.scale.set(s,c,l),u};function h(e,r){let i=n?28:56,a=[],s=[],l=[],u=e=>Math.sign(e)*Math.abs(e)**.77;for(let[e,[t,n,o]]of r.entries())for(let c=0;c<i;c++){let d=2*Math.PI*c/i;a.push(t*u(Math.cos(d)),o,n*u(Math.sin(d))),s.push(c/i,e/r.length);let f=i*e+c,p=i*e+(c+1)%i;e&&l.push(f-i,f,p,p,p-i,f-i)}let d=new I;d.setAttribute(`position`,new t(a,3)),d.setAttribute(`uv`,new t(s,2)),d.setIndex(l),d.computeVertexNormals(),o(e,d,c)}h(s,[[0,0,-16],[18,6,-16],[23,8,-15.8],[26.8,9.3,-14.5],[29,10.38,-12],[30.1,10.99,-8],[30.3,11.3,-1],[30.25,11.2,9],[30,11,10],[28,9.7,10],[27,9.2,8],[0,0,7]]);let g=a(s,0,10,-11.45),_=a(g,0,-10,11.45);h(_,[[0,0,23.5],[17,5.75,23.5],[22,7.85,22.9],[25,8.88,20.78],[27.2,9.3,18.3],[27.7,9.45,12.5],[27.9,9.7,10.3],[29.8,11,10.3],[30.12,11.16,11],[29.92,10.99,17.4],[29,10.75,21],[26.4,9.38,24],[23,8.14,25.25],[19,6,25.82],[12,4,26],[0,0,26]]);for(let e of[-1,1]){let t=new oe(1,n?14:28,n?6:14,0,2*Math.PI,0,Math.PI/2);t.scale(11.9,10.96,9.13),t.scale(-1,1,1);let r=t.attributes.normal;for(let e=0;e<r.count;e++)r.setXYZ(e,-r.getX(e),-r.getY(e),-r.getZ(e));o(_,t,l,e*13.3,11.8,0)}m(_,c,0,17.4,0,2.1,5.6,8.7),r(s,u,0,9,-11.18,24,3.8,.87,.38),i(s,u,0,10,-11.45,1.1,24).rotation.z=Math.PI/2,m(s,l,0,8.2,0,29,1.93,10.2),m(s,d,0,9.25,11,9,.67,.34),m(s,p,0,1.7,11.26,.78,.78,.17),r(s,u,0,-15.9,0,10,.39,3.64,.17),r(s,f,0,-16.081,0,8.3,.16,2.52);let v=[];for(let e of[-1,1]){let t=a(s,13.3*e,9.3,-.25);v.push(t),m(s,d,e*13.4,9.76,0,11,.59,8.5),m(t,c,0,4,.5,8,7.36,8.1).rotation.z=-.49*e,m(t,c,e*3,-1,4,3.8,6,3.87),m(t,l,-6.8*e,3,-.45,4.7,4.8,5.6),m(t,f,-10*e,3,-.5,1.65,2.8,3.3),m(t,f,-e,10.9,1,1.24,.52,3).rotation.y=-.44*e,m(t,f,3.7*e,3.5,7.62,1.15,2.57,.54).rotation.z=-.43*e,m(t,u,-3.3*e,5.4,7.9,.8,.86,.27)}return{moving:[g,...v],pose:e=>{g.rotation.x=-1.87*e,p.emissiveIntensity=2.2*e;for(let[t,n]of v.entries()){let r=V.smoothstep(e,.7+.04*t,1);n.rotation.z=(t?1:-1)*r*.16,n.position.y=9.3+.64*r}}}}function tt(e,n,r){let i=n===`ath`,a=i?.074:.133,o=i?1.078:1,s=new h;s.scale.setScalar(.001),e.add(s);let c=(e,t,n=0)=>new q({color:e,roughness:t,metalness:n}),l=c(i?1908003:2237224,i?.32:.58),d=c(1381658,.86),f=c(i?2368297:1908001,i?.43:.7),p=c(3289399,.52),m=c(592141,.63),g=c(i?0xb5b0a7:6645105,.34,.61),_=c(4473673,.29,.26);function v(e,t,n,r=0,i=0,a=0){let o=new Y(t,n);return o.position.set(r,i,a),e.add(o),o}function y(e,t,n,i=r?7:14){let a=new G(e.map(e=>new M(...e)));v(s,new re(a,i,t,r?4:6,!1),n)}function b(e,t,n,i,a,o){v(s,new A(i,i,a,r?9:16),o,e,t,n).rotation.z=Math.PI/2}let x=41.45*o*(r?Math.cos(Math.PI/38):1)-37.5;function S(e,n,i,a,o=!1){let c=r?17:36,l=e.length,u=[],d=[],f=[];for(let t=0;t<=c;t++){let r=(2*t/c-1)*a,i=Math.sin(r),s=Math.cos(r),p=o?.35+.65*Math.sqrt(Math.max(0,1-(r/a)**4)):1;for(let r=0;r<l;r++){let[a,o]=e[r],m=n+a*p;if(u.push(m*i,x+o*p-9*s,-56-(m+5)*s),d.push(t/c,r/l),t===c)continue;let h=t*l+r,g=t*l+(r+1)%l;f.push(h,g,h+l,g,g+l,h+l)}}for(let e of[0,c*l])for(let t=1;t<l-1;t++)e?f.push(e,e+t,e+t+1):f.push(0,t+1,t);let p=new I;p.setAttribute(`position`,new t(u,3)),p.setAttribute(`uv`,new t(d,2)),p.setIndex(f),p.computeVertexNormals(),v(s,p,i)}let C=i?61:59,w=i?14:11;if(S([[3,-w+2],[3,w-2],[2,w],[0,w],[-2,w-2],[-2,2-w],[0,-w],[2,-w]],C,l,Math.PI/2),S([[1,-w+1],[1,w-1],[-1,w],[-5,w-1],[-8,w-5],[-9,0],[-8,5-w],[-5,1-w],[-1,-w]],C-2,f,i?1.24:1.04,!0),!r)for(let e of[-1,1])y(Array.from({length:15},(t,n)=>{let r=(n-7)*.208;return[(C+2.7)*Math.sin(r),x-9*Math.cos(r)+e*(w-2),-56-(C+7.7)*Math.cos(r)]}),.49,p,34);for(let e of[-1,1]){let t=new h;t.position.set(35*e,x,-2),t.rotation.y=(e<0?Math.PI:0)-e*a,s.add(t);function n(e,n,i=!1){let a=new u(e.map(([e,t])=>new J(e,t-35)),r?19:40);if(a.rotateZ(-Math.PI/2),i&&!r){let e=a.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getY(t),r=e.getZ(t),i=Math.atan2(n,r),a=.5+.5*Math.sin(16*i+Math.sin(7*i)+.11*e.getX(t)),o=1-.009*a**4*Math.cos(i)**2;e.setXYZ(t,e.getX(t)+.33*a,n*o,r*o)}}a.scale(1,o,1),v(t,a,n)}if(n([[0,25],[27,25],[30,27]],d),n(r?[[22,27],[21,11],[24,6],[32,5],[39,8],[41,14],[41,21],[38,27],[22,27]]:[[22,27],[21,23],[20,15],[21,10],[24,6],[28,4.7],[33,4.9],[37,6],[40,9],[41,13],[41,20],[40,24],[38,27],[22,27]],f,!0),n([[40,21],[41.45,22],[41.2,23],[40,23.5]],p),n([[38,25],[39,26],[39,29],[37,30]],m),n(i?[[36,29],[38,30],[38,32],[35,34],[34,42],[32,45],[28,46],[0,46]]:[[36,29],[38,30],[38,36],[37,39],[34,42],[28,44],[0,44]],l),i?(n([[33,42],[34,43],[33,45],[31,46],[29.5,46],[29,45]],g),n([[29,45],[29.6,46.6],[27,49],[19,51.4],[0,51.4]],l),n([[23,50],[23,51],[22.6,51.3],[22.1,51]],_)):(n([[26,43],[27,44],[26,45],[24,45],[24,44]],m),n([[20,44],[20,46],[18,47],[0,47]],l)),v(s,new ce(4,i?16:12,27),_,e*(C-.6),x,-48),v(s,new ce(7,i?23:18,13),m,e*C,x,-56),i){for(let t of[-1,1])y([[61*e,x,-36],[59*e,x+t*21,-30],[48*e,x+t*34,-19],[37*e,x+t*38,-3]],3.2,l),b(38*e,x+t*36,-4,4.9,12,_),b(44*e,x+t*36,-4,2.4,1.3,g);y([[59*e,x-8,-53],[52*e,x-12,-48],[46*e,x-10,-50],[41*e,x-8,-36]],1.18,m)}else y([[59*e,x,-43],[60*e,x,-27],[58*e,x,-6],[49*e,x,0]],5,l),b(53*e,x,0,13.3,16,l),b(61*e,x,0,9.3,1.2,_),b(62*e,x,0,7.7,1.3,l),y([[57*e,x-7,-50],[61*e,x-13,-34],[50*e,x-18,-18],[43*e,x-14,-28]],1.5,m);if(b(C*e,x,-56,3,8.5,_),!r)for(let t=0;t<4;t++)b((C+2)*e,x,-48+t*4,1.1,1,m)}let T=i?-47:-46,E=i?-10:-9,D=i?49:51;function O(e,t,n,i){v(s,new A(t,t,n,r?10:16),i,T,E,D-e).rotation.x=Math.PI/2}if(y([[-37,E,25],[-41,E,31],[T,E,35],[T,E,39]],4.8,l),O(13,5.25,14,l),O(6,4.35,2,g),O(3,3.8,6,m),i)O(.25,2.35,.8,_);else for(let e=0;e<3;e++)O(1.7+e*1.35,4,.65,l)}function nt(e,t){let n=new h;n.scale.setScalar(.001),n.position.y=-.025,e.add(n);let r=new q({color:2368810,roughness:.5}),i=new q({color:1513500,roughness:.84}),a=new q({color:460811,roughness:.62}),o=new q({color:8882058,metalness:.65,roughness:.29}),s=(e,t,r=0,i=0,a=0)=>{let o=new Y(e,t);return o.position.set(r,i,a),n.add(o),o},c=[[-60,1,3,5,0],[-58,1,18,16,0],[-53,1,27,19,0],[-37,0,30,26,2],[-16,0,30,35,7],[9,-1,31,45,13],[26,-1,31,44,12],[43,-2,28,34,8],[55,-4,20,19,3],[60,-5,2,7,0]],l=new G(c.map(([e,t,n])=>new M(t,n,e)),!1,`catmullrom`),u=new G(c.map(([e,,,t,n])=>new M(t,n,e)),!1,`catmullrom`);function d(e,t){let n=l.getPoint(e),r=u.getPoint(e),i=n.x+t*n.y,a=5+(r.x-5)*(1-.32*t**4-.156*t-.088*t*t);return new M(i,a,n.z)}function f(e,n){let r=t?12:26,i=t?28:52,a=[],o=[];for(let e=0;e<=i;e++)for(let t=0;t<=r;t++){let s=e*(r+1)+t;a.push(n(e/i,t/r)),e<i&&t<r&&o.push(s,s+r+1,s+1,s+1,s+r+1,s+r+2)}let c=new I().setFromPoints(a);return c.setIndex(o),c.setAttribute(`uv`,new P(new Float32Array(a.length*2),2)),c.computeVertexNormals(),s(c,e)}f(a,(e,t)=>d(e,t*2-1).add(new M(0,-1.7,0))),f(r,(e,t)=>d(.445+.555*e,t*2-1));for(let e of[-1,1])f(r,(t,n)=>d(.436*t,e<0?n*.977-1:.023+n*.977)),f(i,(t,n)=>{let r=d(t,e),i=e<0?1-n:n,a=e<0?u.getPoint(t).y:0;return r.x+=e*(a*i**5+1.6*Math.sin(i*Math.PI*2)),r.y=r.y*(1-i)+2*i,r});f(a,(e,t)=>{let n=d(e,1-t*2);return n.y=1.98,n.x-=t*u.getPoint(e).y,n});for(let e of[0,1])f(i,(t,n)=>{let r=d(e,e?1-2*n:2*n-1);return r.y=2+t*(r.y-2),r});function p(e,t,r,a,s,c=!1){let l=new h;n.add(l),l.position.set(e,t,r),c&&(l.rotation.y=Math.PI/2);let u=new Y(new A(a,a,s,32),o);u.rotation.z=Math.PI/2,l.add(u);for(let e=0;e<28;e++){let t=e*Math.PI/14,n=new Y(new ce(s-.5,.48,.68),i);n.position.set(0,Math.sin(t)*a,Math.cos(t)*a),n.rotation.x=-t,l.add(n)}}s(new Ce(11,7,23,2,3),a,0,24,-33).rotation.x=-.37,p(0,26,-32,7.3,8),p(-31,20,-17,5.3,19,!0),s(new Ce(8,3,7,2,1.4),a,0,36,-13).rotation.x=-.35;for(let e of[-19,-5])s(new Ce(4,4,12,2,1.5),a,-30,12,e);s(new Ce(12,2,11,2,1),r,-36,3,9);for(let e=0;e<8;e++){let t=[];for(let n=0;n<=12;n++){let r=d(.45+n*.019+e*.012,-1),i=.15+e*.075,a=u.getPoint(.45+n*.019+e*.012).y;r.x-=a*i**5+1.6*Math.sin(i*Math.PI*2)+.08,r.y=r.y*(1-i)+2*i,t.push(r)}s(new re(new G(t),14,.38,4,!1),r)}}var rt=[`esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◇ ▣`,`± 1 2 3 4 5 6 7 8 9 0 - = ⌫:2`,`tab:1.5 Q W E R T Y U I O P [ ] ↵:1.5`,`caps:1.8 A S D F G H J K L : ; enter:2.2`,`shift:2.3 Z X C V B N M , . / shift:2.7`,`fn ctrl alt ⌘:1.3 _:5.4 ⌘:1.3 alt ← ↑ ↓ →`],it=[`del end pg↑ pg↓`,`num / × −`,`7 8 9 +`,`4 5 6 =`,`1 2 3 ↵`,`0:2 . ↲`];function at(e,t,n){let r=[],i=t?.28:.424,a=t?.103:.129,o=i/(t?15:19.25),s=a/6,c=t?.0034:.009,l=t?.008:.013,u=document.createElement(`canvas`);u.width=n?1024:2048,u.height=Math.round(u.width*a/i);let d=u.width/i,p=u.getContext(`2d`);p.textBaseline=`middle`,p.textAlign=`center`;let m=new K(u);m.colorSpace=f,m.anisotropy=n?2:6;let g=new q({map:m,roughness:.48,metalness:.07,emissiveMap:m,emissive:0xffffff,emissiveIntensity:t?.19:.45}),_=[],v=new h;e.add(v);let y=(e,n,u,f,m,h)=>{let y=f*o,b=s,x=t?.0016:.0012,S=e===`_`,C=(n+i/2)*d,w=(u+a/2)*d,T=12+208*(.5+.5*Math.sin(13*n+.2*m));p.fillStyle=t?`#17161b`:`hsl(`+T+` 83% 56%)`,p.fillRect(C-y*d/2-1,w-b*d/2-1,y*d+2,b*d+2),p.fillStyle=S&&!t?`#bc1e15`:!t&&h===0&&m===0?`#ab1c1a`:t?`#131317`:`#17171b`;let E=(t?5e-4:.00135)*d;p.beginPath(),p.roundRect(C-y*d/2+E,w-b*d/2+E,y*d-2*E,b*d-2*E,d*.0018),p.fill(),p.fillStyle=t?`#d7d4ce`:`#f6efe5`,p.font=`600 `+Math.round(d*(e.length===1?.0053:.0037))+`px sans-serif`,S||p.fillText(e,C,w,y*d*.72);let D=new Ce(y-x,c,b-x,1,t?.0013:.0023),O=D.getAttribute(`position`),k=D.getAttribute(`uv`);for(let e=0;e<O.count;e++){let r=t?1:1-.09*(O.getY(e)/c+.5),o=O.getX(e),s=O.getZ(e);k.setXY(e,.5+(n+o*r)/i,.5-(u+s*r)/a);let l=Math.max(0,1-(o*o+s*s)*12e3);O.getY(e)>0&&O.setY(e,O.getY(e)-l*38e-5)}if(D.computeVertexNormals(),D.translate(n,l+c*.5,u),!t&&n<o*5.45&&m===3&&h>=1&&h<=8){let e=new Y(D,g);e.userData.note=r.length,v.add(e),r.push(e)}else _.push(D)};return rt.forEach((e,n)=>{let r=-i*.5,a=e=>e.split(` `).forEach((e,t)=>{let[i,a]=e===`:`?[`:`,`1`]:e.split(`:`),c=Number(a||1);y(i,r+o*c*.5,(n-2.5)*s,c,n,t),r+=o*c});a(e),t||(r=-i*.5+15.25*o,a(it[n]))}),v.add(new Y(ne(_),g)),_.forEach(e=>e.dispose()),r}function ot(){let e={value:1},t=new q({color:723727,roughness:.43,metalness:.1,envMapIntensity:.22});return t.onBeforeCompile=t=>{t.uniforms.benchLight=e,t.vertexShader=`varying vec3 bench;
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
   `)},{material:t,light:e}}var st=[`▤`,`›_`,`◎`,`♫`,`▧`,`☼`],ct=[`#ff926b`,`#6ed5ed`,`#92eba2`],lt=2*Math.PI;function ut(e,t,n,r,i,a,o){e.fillStyle=o,e.beginPath(),e.roundRect(t,n,r,i,a),e.fill()}function dt(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n.getContext(`2d`)}function ft(e,t){let n=t?496:816,r=n*9/16,i=dt(n,r),a=i.createImageData(n,r),o=a.data;for(let t=0,i=0;t<r;t++)for(let a=0;a<n;a++,i+=4){let s=a/n,c=t/r,l=c+(Math.sin(6*s-2.8*c+e)*.13+.28*s)+.07*Math.sin(c*4+s*5),u=l*4.3-Math.floor(l*4.3),d=Math.sin(a*77+t*17)*3,f=(.3+.7*s)*(.58*(1-u)**3+.36*(1-c)+.23*Math.cos(l*8.6)),p=Math.exp(-u*137)*(.4+.6*c);o[i]=d+18+(e?51:137)*f+69*p,o[i+1]=d+18+(e?72:62)*f+56*p,o[i+2]=d+30+(e?122:102)*f+48*p,o[i+3]=255}return i.putImageData(a,0,0),i.canvas}var pt=new Map;function mt(e,t,n,r,i){let a=r+`-`+i,o=pt.get(a);if(!o){let e=Math.ceil(r*1.35),t=dt(2*e,2*e);ht(t,e,e,r,i),o=t.canvas,pt.set(a,o)}e.drawImage(o,t-o.width/2,n-o.height/2)}function ht(e,t,n,r,i){e.save(),e.translate(t,n),e.strokeStyle=i;for(let t=0;t<52;t++){let n=r*(.29+.0123*t);e.beginPath(),e.globalAlpha=.44+.44*Math.cos(t*.17);for(let r=0;r<=180;r++){let i=r*lt/180,a=n*(1+.085*Math.cos(i*4+.032*t)+.14*Math.sin(i*2-.019*t));e.lineTo(a*Math.cos(i+.2),a*Math.sin(i+.2))}e.stroke()}e.restore()}var gt=[`27.seq`,`A-Z.txt`,`80.mid`,`León.webp`];function _t(e,t,n,r,i){let a=1120,o=ct[n?.theme??0],s=`#f3eee6`,c=`#92c6ff`,l=`#a3afbf`,u=(t,n,r,i=18,a=s,o=!1,c=1100)=>{e.fillStyle=a,e.font=(o?`650 `:``)+i+`px `+(o?`sans-serif`:`monospace`),e.fillText(t,n,r,c)};e.save(),e.scale(e.canvas.width/a,e.canvas.height/630),e.drawImage(r,0,0,a,630),e.fillStyle=`#11151cde`,e.fillRect(0,0,a,39),u(`S / 27`,19,26,21,o,!0),u(t?`B    GAWFOLK`:`A    MACBOOK`,128,26,16),u(`●    80 BPM     ◖◗    48 kHz`,802,26,16,s,!1,297);let d=n?n.windows.filter(e=>e.side===t):[{side:t,id:t?`player`:`files`,x:t?.58:.24,y:.41,title:t?`FILO DI RITORNO`:`CAMERA MIA`}];d.length||mt(e,540,308,216,t?c:o);let f=xe();for(let{id:t,title:r,x:a,y:p}of d){e.save();let d=26+Math.round(a*198),m=53+Math.round(p*79);if(e.translate(d,m),e.shadowBlur=24,e.shadowOffsetY=9,e.shadowColor=`#08051499`,ut(e,0,0,868,428,15,`#505363`),e.shadowBlur=e.shadowOffsetY=0,e.shadowColor=`transparent`,ut(e,1,1,866,426,14,n?.contrast?`#020305`:`#151820`),ut(e,2,2,864,44,13,`#30323b`),u(st[Te.indexOf(t)]+`   `+r,24,31,20,s,!0,620),u(`⇄    −    ×`,702,31,20,l),t===`files`){u(`04  /  04`,26,91,16,c),gt.forEach((t,r)=>{let i=114+63*r;(n?.file===t||!n&&!r)&&ut(e,17,i,249,51,9,`#354459`),ut(e,33,i+15,21,21,4,[o,c,`#a8cd85`,`#cf9cff`][r]),u(t,73,i+34,22)});for(let[t,n,r,i]of[[535,243,92,c],[684,151,46,`#83cf98`],[711,295,58,o],[410,133,52,`#d292e8`],[408,324,20,`#9cc0fc`]]){e.strokeStyle=i+`88`,e.beginPath(),e.moveTo(536,243),e.lineTo(t,n),e.stroke();for(let a=0;a<82;a++){let o=a*2.39996,s=r*Math.sqrt(a/81),c=t+Math.sin(o)*s,l=n+Math.cos(o)*s*.91;e.strokeStyle=i+`71`,e.beginPath(),e.moveTo(t,n),e.lineTo(c,l),e.stroke(),ut(e,c,l,a%9?3:7,a%9?3:7,2,i)}}u(n?.file||`S / 27`,25,398,19,o)}else if(t===`player`){ut(e,24,70,249,250,6,`#213044`),mt(e,149,193,113,o),u(`FGG   /   01`,306,107,17,c),u(`Filo di ritorno`,305,166,48,s,!0),u(`80 BPM    ·    00:48`,306,205,20,l);let t=f?.buffer.getChannelData(0),n=f?f.time/f.duration:0;for(let r=0;r<174;r++){let i=0;if(t){let e=Math.floor(t.length*r/174);for(let n=0;n<90;n++)i=Math.max(i,Math.abs(t[e+n*29]||0))}else i=.26*Math.abs(Math.sin(r*.154)*Math.cos(r*.088))+.045*Math.cos(r*r);let a=3+Math.min(.5,Math.abs(i))*100;e.fillStyle=r/174<n?s:o,e.fillRect(305+r*3.06,273-a,2,a*2)}ut(e,29,359,806,4,2,`#3b4454`),ut(e,29,359,806*n,4,2,o),ut(e,26+806*n,355,12,12,6,s),u((f?`Ⅱ`:`▷`)+`   00:`+String(Math.floor(n*48)).padStart(2,`0`),29,402,18),u(`D3     A3     E4     F4`,569,402,17,l)}else if(t===`gate`){let t=n?.stage||0;u(`S / 27     ›_`,37,115,31,o);for(let n=0;n<4;n++){let r=38+n*204;ut(e,r,158,180,123,8,n<t?`#315346`:`#222a35`),u(String(n+1).padStart(2,`0`),r+23,236,48,n<=t?o:l),ut(e,r,297,180,5,2,n<t?`#87e2bc`:`#39475b`)}u(`›   `+String(t)+` / 4    _`,38,385,25,c)}else if(t===`photos`){let t=i[n?.slide??0];if(t?.naturalWidth){let n=Math.min(804/t.naturalWidth,352/t.naturalHeight);e.drawImage(t,434-t.naturalWidth*n*.5,235-t.naturalHeight*n*.5,t.naturalWidth*n,t.naturalHeight*n)}u(n?.slide?`02  /  02`:`01  /  02`,29,399,16,s)}else if(t===`web`){u(`←    →    +`,36,94,23,c),u(n?.page||`Flavio Giorgio Guarini`,40,203,44,s,!0,785),u(`CAMERA MIA     /     VISIONOIR     /     NOCTURNE`,43,265,19,o);for(let t=0;t<4;t++)ut(e,41,306+18*t,670-t*t*48,6,3,`#454e5b`)}else u(`S / 27`,36,132,34,s,!0),ct.forEach((t,n)=>{ut(e,42+204*n,190,170,86,8,t),u(`0`+(n+1),42+204*n,320,25)}),u(`◐   `+(n?.contrast?`1`:`0`),42,382,24,o);e.restore()}ut(e,340,553,440,64,18,`#181c24e0`),Te.forEach((t,n)=>{let r=358+n*69;ut(e,r,559,52,48,12,[o,c,`#83c3b0`,`#fa956d`,`#b492eb`,`#ced0d5`][n]),u(st[n],r+13,592,24,`#1c2431`,!0,34),d.some(e=>e.id===t)&&ut(e,r+20,610,12,3,2,s)}),e.restore()}function vt(e,t){let n,r=!1,i=-1,a=!0,o=[],s=[0,1].map(t=>{let n=t===0?e?672:1008:e?896:1456,r=dt(n,Math.round(n*(t?.554:.606))),i=new K(r.canvas);return i.colorSpace=f,i.anisotropy=e?2:6,{material:new q({color:329224,metalness:.18,roughness:.22,emissive:0xffffff,emissiveMap:i,emissiveIntensity:1.04}),index:t,ctx:r,map:i,background:ft(t,e)}});function c(){let c=!!xe(),l=performance.now();if((we!==n||r!==c)&&(a=!0),!a&&(!c||t||l-i<(e?500:250)))return;let u=we;if(u?.windows.some(e=>e.id===`photos`)&&!o[u.slide]){let e=new Image;e.onload=()=>{a=!0},e.src=_e+`art/`+(u.slide?`leon`:`studio`)+`.webp`,o[u.slide]=e}for(let e of s){let{ctx:t,map:n,index:r,background:i}=e,s=u?u.windows.some(e=>e.side===r&&e.id===`player`):r===1;(a||s)&&(_t(t,r,u,i,o),n.needsUpdate=!0)}i=l,n=u,r=c,a=!1}return c(),{left:s[0].material,right:s[1].material,update:c}}async function yt(e,t,n,r){let i=new h;e.add(i);let a=new b;async function o(e,t,r){let i=await a.loadAsync(_e+`materials/`+e+`.webp`);return i.wrapS=i.wrapT=l,i.repeat.set(t,r),i.anisotropy=n?2:8,e.endsWith(`albedo`)&&(i.colorSpace=f),i}let[c,d,p,m,g,_,v,y]=await Promise.all([o(`oak-albedo`,1.96,2.1),o(`oak-normal`,1.96,2.1),o(`oak-roughness`,1.96,2.1),o(`lime-albedo`,2,1.3),o(`lime-normal`,2,1.3),o(`lime-roughness`,2,1.3),o(`weave-normal`,5,5),o(`weave-roughness`,5,5)]),x=(e,t={})=>new q({color:e,...t}),S=x(0xe4b098,{map:c,normalMap:d,normalScale:new J(.58,.58),roughness:.72,roughnessMap:p}),w=x(0xfffaf0,{map:m,normalMap:g,normalScale:new J(.12,.12),roughness:.95,roughnessMap:_}),T=e=>x(e,{normalMap:v,normalScale:new J(.44,.44),roughnessMap:y,roughness:.97}),E=T(0xe2d6c2),D=T(0xffeed9),O=T(2631992),k=T(9731436),ee=T(7575967),j=x(0xb9c2c2,{metalness:.78,roughness:.25}),P=x(0xf6ede5,{roughness:.3}),F=0xf2e5d1,I=1316121,L=0xe6e1d8,R=new Map,z=1057,B=()=>(z=Math.imul(z,1664525)+0x3c6ef35f>>>0)/4294967296;function H(e){return typeof e==`number`?(R.has(e)||R.set(e,x(e,{roughness:.66})),R.get(e)):e}function U(e,t,n,r,i,a){let o=new Y(t,H(n));return o.position.set(r,i,a),e.add(o),o.castShadow=o.receiveShadow=!0,o}let W=(e,t,r,i,a,o,s,c,l=0)=>U(e,l?new Ce(o,s,c,n?1:2,l):new ce(o,s,c),t,r,i,a),ie=(e,t,r,...i)=>U(e,new re(new G(i.map(e=>new M(...e))),n?13:24,r,8),t,0,0,0),ae=(e,t,n,r,i,a,o,s=a)=>U(e,new A(a,s,o,24),t,n,r,i),K=(e,t,n,r=0)=>{let a=new h;return i.add(a),a.position.set(e,t,n),a.rotation.y=r,a},se=e=>new N({color:e}),X=-.745,le=2.86,ue=.6849999999999999,de=U(i,new C(4.23,4.14),S,-.05,X,0);de.rotation.x=-Math.PI*.5,de.castShadow=!1,W(i,w,-.05,2.1149999999999998,0,4.2,.08,4.18);for(let e of[-2.129,1.989])W(i,w,e,ue,0,.08,le,4.03),W(i,L,e+(e>0?-.048:.048),-.699,0,.03,.095,4.02,.005);W(i,w,-.07,ue,2.01,4.1,le,.088),W(i,L,-.07,-.699,1.954,4.1,.095,.028,.006);let fe=(e,t,n,r)=>W(i,w,(e+t)/2,(n+r)/2,-2.015,t-e,r-n,.115);fe(-2.11,-.115,X,2.11),fe(1.184,1.965,X,2.11),fe(-.115,1.184,X,.115),fe(-.115,1.184,1.584,2.11),W(i,L,-.07,-.699,-1.944,4.05,.095,.027,.005);let Z=K(.535,.86,-1.997);W(Z,se(0xe0f3ff),0,0,-.061,1.305,1.47,.012).castShadow=!1;for(let e of[-.61,0,.61])W(Z,L,e,0,.018,.072,1.47,.085,.006),W(Z,P,e,0,.072,.036,1.46,.036,.005);for(let e of[-.699,.68])W(Z,L,0,e,.031,1.31,.102,.107,.009);W(Z,P,0,-.754,.08,1.39,.047,.259,.006);for(let e=0;e<8;e++)W(Z,0xa99e8d,0,.636-e*.031,.03,1.29,.032,.016,.004).rotation.x=.12;for(let e of[-.056,.056])W(Z,j,e,-.036,.138,.021,.132,.031,.009);let pe=new s(0xcce7ff,2.93,4.2,1.7);pe.position.set(.66,.83,-1.76),e.add(pe);let me=K(1.337,.316,1.92,Math.PI);W(me,L,0,0,0,.984,2.13,.066,.008);for(let e of[-.472,.472])W(me,P,e,0,.032,.079,2.18,.076,.008);W(me,P,0,1.078,.032,1.018,.086,.076,.007);for(let e of[-.56,.401])W(me,P,0,e,.033,.69,e<0?.65:1.04,.02,.01),W(me,L,0,e,.045,.643,e<0?.606:.992,.014,.006);W(me,j,.34,-.108,.05,.058,.202,.019,.008),ie(me,j,.014,[.347,-.06,.049],[.34,-.06,.115],[.296,-.059,.126],[.21,-.06,.126]);for(let e of[-1.94,1.93])for(let t of[-1.695,.803])W(i,L,t,.158,e,.116,.094,.035,.01),W(i,P,t,.158,e-Math.sign(e)*.021,.061,.048,.014,.006);let he=K(-1.04,1.03,-1.91);for(let[e,t,n,r,i]of[[-.24,.095,.22,.21,2322257],[.027,-.029,.38,.54,1522540],[.321,.071,.157,.298,2975661]]){W(he,i,e,t,0,n,r,.012);for(let i of[-1,1])ae(he,j,e+i*n*.41,t+r*.439,.012,.007,.012).rotation.x=1.57}ie(he,0xbe874b,.006,[-.11,.12,.021],[-.059,.165,.021],[-.065,-.151,.021],[.005,-.157,.021],[.011,.133,.021],[.079,.123,.021],[.086,-.158,.021],[.154,-.146,.021],[.151,.114,.021]);for(let e=0;e<4;e++)W(he,0xbb513b,.321,.019+e*.043,.015,.111-e*.022,.035,.016).rotation.z=e*.36;let ge=K(.53,-.738,-.948);W(ge,ee,0,0,0,1.726,.014,.75,.007);for(let e of[-1,1])for(let t=0;t<3;t++)W(ge,4745082,0,.008,(.36-t*.011)*e,1.71,.002,.003);for(let e=-3;e<=3;e++)for(let t=-1;t<2;t++)W(ge,6981258,e*.213,.008,t*.205,.053,.001,.083).rotation.y=.19;let ve=t.bed;ve.position.set(-1.086,-.231,0),ve.userData.id=`bed`,W(ve,O,-.015,-.298,0,1.935,.321,1.44,.05);for(let e of[-.82,.82])for(let t of[-.59,.59])W(ve,O,e,-.484,t,.088,.06,.088,.008);W(ve,E,0,-.124,0,1.957,.238,1.475,.093);let ye=new C(1.89,1.875,n?74:184,n?68:168).rotateX(-Math.PI/2),be=ye.attributes.position;for(let e=0;e<be.count;e++){let t=be.getX(e),n=be.getZ(e),r=Math.abs(n),i=Math.sin(6*t+Math.sin(7*n)*1.2),a=.127*Math.exp(-((t+.32)**2*3.1+(n+.14)**2*6)),o=.038*i*Math.sin(10*n+t*5)+.018*Math.cos(n*20+t*12+Math.sin(t*19))+.013*Math.sin(31*n-15*t+2*i),s=Math.max(0,r-.714),c=Math.max(0,t-.802),l=.006*Math.sin(81*n+13*t+Math.sin(t*39))+.0035*Math.sin(88*t-26*n);be.setXYZ(e,.113+t-c*.72,.112+a+o+l-1.42*(s+c),n-Math.sign(n)*s*.84)}ye.computeVertexNormals(),D.side=2,U(ve,ye,D,0,0,0);function xe(e,t,r,i,a,o,s,c,l){let u=new oe(1,n?26:52,n?18:32),d=u.attributes.position,f=e=>Math.sign(e)*Math.abs(e)**.52;for(let e=0;e<d.count;e++){let t=d.getX(e),n=d.getY(e),r=d.getZ(e);d.setXYZ(e,a*f(t),o*f(n)*(1-.11*Math.sin(17*t+12*r)*Math.cos(14*r)),s*f(r))}u.computeVertexNormals();let p=U(e,u,l,t,r,i);return p.rotation.z=c,p}for(let e of[-1,1])xe(ve,-.736,.203,.342*e,.239,.094,.316,-.42,D).rotation.x=.07*e;xe(ve,-.631,.343,.066,.19,.082,.304,-.72,E);let Se=K(-1.691,-.517,1.32);W(Se,L,0,0,0,.69,.434,.995,.012);for(let e of[-.24,.24])W(Se,P,.354,0,e,.016,.4,.466,.006),W(Se,j,.371,.12,e,.035,.021,.13,.006);let we=(e,t,n,r,i)=>{let a=U(e,new u([[0,0],[.041,.001],[.043,.056],[.038,.106],[.044,.182],[.043,.227],[.021,.27],[.016,.299],[0,.3]].map(([e,t])=>new J(e,t)),22),i,t,n,r);return ae(e,F,t,n+.147,r,.044,.065),ae(e,2571085,t,n+.3,r,.018,.018),a};for(let e=0;e<7;e++)W(Se,[3682090,F,4350557][e%3],.099,.226+.016*e,.134,.218,.015,.141,.003).rotation.y=e*.081;for(let e=0;e<3;e++)we(Se,-.12+e*.11,.217,-.328+e*.016,[1595481,5605267,2710073][e]);ae(Se,P,-.04,.272,.325,.075,.106);let Te=U(Se,new te(.124,.026,16,56),P,-.044,.503,.32);Te.rotation.y=1.33,Te.scale.y=1.46;let Ee=K(-1.78,-.31,-.85);W(Ee,F,0,0,0,.395,.039,.249,.012);for(let e of[-1,1])W(Ee,j,e*.161,-.211,0,.021,.416,.197);we(Ee,.065,.019,0,4093281);for(let e of[-1,1]){let t=e<0?K(-1.759,-.301,-1.467,1.45):K(.534,-.304,1.652,Math.PI);for(let e of[-.197,.197])ie(t,j,.013,[e,.326,-.19],[e,.028,-.176],[e,-.022,.19],[e,-.389,.218],[e,-.42,-.19]);if(W(t,6313550,0,0,0,.441,.049,.427,.02),W(t,L,0,.201,-.21,.43,.331,.049,.023).rotation.x=-.09,xe(t,0,.1,.049,.212,.1,.158,-.14,O),e<0)for(let e=0;e<8;e++)ie(t,k,.027,[-.161+e*.043,.051,-.098],[-.16+e*.043,.385,-.17],[-.16+e*.043,.392,-.248],[-.14+e*.043,.04,-.29])}let De=K(.51,-.607,-1.715);for(let[e,t,n,r,i,a]of[[0,0,0,1.18,.26,.409],[.071,.34,-.075,.91,.135,.264],[.56,.095,.134,.226,.459,.246]])W(De,O,e,t,n,r,i,a,.05),W(De,0xa75233,e,t+.012,n+a/2,r*.84,.014,.006),ie(De,I,.012,[e-.09,t+.09,n+.08],[e-.06,t+.161,n+.08],[e+.06,t+.161,n+.08],[e+.09,t+.09,n+.08]);let Oe=K(1.751,X,-1.346,-Math.PI/2);for(let e=0;e<4;e++)W(Oe,L,0,e*.155+.025,0,.596,.018,.283,.009);for(let e of[-1,1])for(let t of[-1,1])ae(Oe,j,.281*e,.255,.123*t,.01,.51);for(let e=0;e<14;e++){let t=e>=12?.34:0,n=e>=12?.325+(e-12)*.115:(e%4-1.51)*.136,r=e>=12?.023:.05+Math.floor(e/4)*.155;W(Oe,e>=12?I:L,n,r,t,.114,.028,.24,.013),xe(Oe,n,r+.041,t,.053,.047,.117,.02,e>=12?2829116:[I,7562584,5002595][e%3])}W(Oe,0xd3cbc0,0,.565,0,.4,.139,.24,.016);let ke=t.rack;ke.position.set(1.67,-.3879,1.642);for(let e of[-1,1])W(ke,I,0,e*.34,0,.091,.032,.485,.01),W(ke,I,.022*e,0,0,.024,.72,.027).rotation.x=.17*e;ae(i,8551803,1.611,-.609,.962,.109,.266,.085),ae(i,2434865,1.611,-.474,.962,.098,.006);for(let e=0;e<7;e++)W(i,F,1.57+B()*.067,-.515+B()*.051,.936+B()*.025,.055,.024,.038,.006).rotation.y=e*.45;let Q=K(.542,X,.79,-1.94);ae(Q,j,0,.26,0,.033,.355);for(let e=0;e<5;e++){let t=.305*Math.cos(e*Math.PI*.4),n=.305*Math.sin(e*Math.PI*.4);ie(Q,I,.021,[0,.15,0],[.69*t,.128,.69*n],[t,.068,n]),ae(Q,I,t,.044,n,.044,.044).rotation.z=1.57}let Ae=T(4802904);W(Q,Ae,0,.452,0,.521,.119,.48,.059),W(Q,Ae,0,.759,-.231,.538,.635,.143,.066).rotation.x=-.09;for(let e=0;e<6;e++)W(Q,O,0,.585+e*.075,-.157-e*.006,.432,.008,.01,.004);for(let e of[-1,1])ie(Q,I,.022,[.235*e,.441,.127],[.26*e,.654,.12],[.265*e,.665,-.11],[.228*e,.492,-.171]);let je=[i,Q,ve,ke];for(let e of je){e.updateWorldMatrix(!0,!0);let t=new Map;e.traverse(n=>{!(n instanceof Y)||Array.isArray(n.material)||!n.castShadow||e===i&&n.parent===Q||(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n))});for(let[n,r]of t){if(r.length<2)continue;let t=e.matrixWorld.clone().invert(),i=r.map(e=>(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(t.clone().multiply(e.matrixWorld))),a=ne(i);a&&(U(e,a,n,0,0,0),r.forEach(e=>{e.removeFromParent(),e.geometry.dispose()})),i.forEach(e=>e.dispose())}}let Me=!0;return(e,t,n)=>{let i=(t,n)=>r?n:V.damp(t,n,4,e);pe.intensity=i(pe.intensity,n?.25:3.88);let a=1-V.smoothstep(t.position.x,-1.03,-.31),o=-1.94+.45*a,s=.79+.223*a;Q.rotation.y=Me?o:i(Q.rotation.y,o),Q.position.z=Me?s:i(Q.position.z,s),Me=!1}}function bt(e,t,n){let i={value:.5},a={value:0},o=new r({uniforms:{time:i,approach:a},side:2,vertexShader:`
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
  }`}),c=new Y(new C(.611,1.12,t?25:55,t?45:92),o);c.position.z=.006,e.add(c);let l=new s(7462655,.34,1.7);return l.position.set(0,0,.19),e.add(l),(t,r)=>{let o=r.position.distanceTo(e.position);a.value=V.clamp((2.1-o)*.75,0,1),!n&&c.getWorldPosition(xt).project(r).z<1&&(i.value+=t*(1.17+.79*a.value)),l.intensity=.49+.16*Math.sin(i.value*1.53)}}var xt=new M,St=f,Ct=class e extends X{constructor(e){super(e),this.defaultDPI=90,this.defaultUnit=`px`}load(e,t,n,r){let i=this,a=new H(i.manager);a.setPath(i.path),a.setRequestHeader(i.requestHeader),a.setWithCredentials(i.withCredentials),a.load(e,function(n){try{t(i.parse(n))}catch(t){r?r(t):console.error(t),i.manager.itemError(e)}},n,r)}parse(e){let t=this;function n(e,t){if(e.nodeType!==1)return;let a=x(e),o=!1,s=null;switch(e.nodeName){case`svg`:t=h(e,t);break;case`style`:i(e);break;case`g`:t=h(e,t);break;case`path`:t=h(e,t),e.hasAttribute(`d`)&&(s=r(e));break;case`rect`:t=h(e,t),s=c(e);break;case`polygon`:t=h(e,t),s=l(e);break;case`polyline`:t=h(e,t),s=u(e);break;case`circle`:t=h(e,t),s=f(e);break;case`ellipse`:t=h(e,t),s=p(e);break;case`line`:t=h(e,t),s=m(e);break;case`defs`:o=!0;break;case`use`:t=h(e,t);let a=(e.getAttributeNS(`http://www.w3.org/1999/xlink`,`href`)||``).substring(1),d=e.viewportElement.getElementById(a);d?n(d,t):console.warn(`SVGLoader: 'use node' references non-existent node id: `+a)}s&&(t.fill!==void 0&&t.fill!==`none`&&s.color.setStyle(t.fill,St),C(s,R),A.push(s),s.userData={node:e,style:t});let d=e.childNodes;for(let e=0;e<d.length;e++){let r=d[e];o&&r.nodeName!==`style`&&r.nodeName!==`defs`||n(r,t)}a&&(j.pop(),j.length>0?R.copy(j[j.length-1]):R.identity())}function r(e){let t=new d,n=new J,r=new J,i=new J,a=!0,s=!1,c=e.getAttribute(`d`);if(c===``||c===`none`)return null;let l=c.match(/[a-df-z][^a-df-z]*/gi);for(let e=0,c=l.length;e<c;e++){let c=l[e],u=c.charAt(0),d=c.slice(1).trim();a===!0&&(s=!0,a=!1);let f;switch(u){case`M`:f=_(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`H`:f=_(d);for(let e=0,a=f.length;e<a;e++)n.x=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`V`:f=_(d);for(let e=0,a=f.length;e<a;e++)n.y=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`L`:f=_(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`C`:f=_(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(f[e+0],f[e+1],f[e+2],f[e+3],f[e+4],f[e+5]),r.x=f[e+2],r.y=f[e+3],n.x=f[e+4],n.y=f[e+5],e===0&&s===!0&&i.copy(n);break;case`S`:f=_(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(g(n.x,r.x),g(n.y,r.y),f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`Q`:f=_(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`T`:f=_(d);for(let e=0,a=f.length;e<a;e+=2){let a=g(n.x,r.x),o=g(n.y,r.y);t.quadraticCurveTo(a,o,f[e+0],f[e+1]),r.x=a,r.y=o,n.x=f[e+0],n.y=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`A`:f=_(d,[3,4],7);for(let e=0,a=f.length;e<a;e+=7){if(f[e+5]==n.x&&f[e+6]==n.y)continue;let a=n.clone();n.x=f[e+5],n.y=f[e+6],r.x=n.x,r.y=n.y,o(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],a,n),e===0&&s===!0&&i.copy(n)}break;case`m`:f=_(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`h`:f=_(d);for(let e=0,a=f.length;e<a;e++)n.x+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`v`:f=_(d);for(let e=0,a=f.length;e<a;e++)n.y+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`l`:f=_(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`c`:f=_(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3],n.x+f[e+4],n.y+f[e+5]),r.x=n.x+f[e+2],r.y=n.y+f[e+3],n.x+=f[e+4],n.y+=f[e+5],e===0&&s===!0&&i.copy(n);break;case`s`:f=_(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(g(n.x,r.x),g(n.y,r.y),n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`q`:f=_(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`t`:f=_(d);for(let e=0,a=f.length;e<a;e+=2){let a=g(n.x,r.x),o=g(n.y,r.y);t.quadraticCurveTo(a,o,n.x+f[e+0],n.y+f[e+1]),r.x=a,r.y=o,n.x+=f[e+0],n.y+=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`a`:f=_(d,[3,4],7);for(let e=0,a=f.length;e<a;e+=7){if(f[e+5]==0&&f[e+6]==0)continue;let a=n.clone();n.x+=f[e+5],n.y+=f[e+6],r.x=n.x,r.y=n.y,o(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],a,n),e===0&&s===!0&&i.copy(n)}break;case`Z`:case`z`:t.currentPath.autoClose=!0,t.currentPath.curves.length>0&&(n.copy(i),t.currentPath.currentPoint.copy(n),a=!0);break;default:console.warn(c)}s=!1}return t}function i(e){if(e.sheet&&e.sheet.cssRules&&e.sheet.cssRules.length)for(let t=0;t<e.sheet.cssRules.length;t++){let n=e.sheet.cssRules[t];if(n.type!==1)continue;let r=n.selectorText.split(/,/gm).filter(Boolean).map(e=>e.trim());for(let e=0;e<r.length;e++){let t=Object.fromEntries(Object.entries(n.style).filter(([,e])=>e!==``));ee[r[e]]=Object.assign(ee[r[e]]||{},t)}}}function o(e,t,n,r,i,a,o,c){if(t==0||n==0){e.lineTo(c.x,c.y);return}r=r*Math.PI/180,t=Math.abs(t),n=Math.abs(n);let l=(o.x-c.x)/2,u=(o.y-c.y)/2,d=Math.cos(r)*l+Math.sin(r)*u,f=-Math.sin(r)*l+Math.cos(r)*u,p=t*t,m=n*n,h=d*d,g=f*f,_=h/p+g/m;if(_>1){let e=Math.sqrt(_);t=e*t,n=e*n,p=t*t,m=n*n}let v=p*g+m*h,y=(p*m-v)/v,b=Math.sqrt(Math.max(0,y));i===a&&(b=-b);let x=b*t*f/n,S=-b*n*d/t,C=Math.cos(r)*x-Math.sin(r)*S+(o.x+c.x)/2,w=Math.sin(r)*x+Math.cos(r)*S+(o.y+c.y)/2,T=s(1,0,(d-x)/t,(f-S)/n),E=s((d-x)/t,(f-S)/n,(-d-x)/t,(-f-S)/n)%(Math.PI*2);e.currentPath.absellipse(C,w,t,n,T,T+E,a===0,r)}function s(e,t,n,r){let i=e*n+t*r,a=Math.sqrt(e*e+t*t)*Math.sqrt(n*n+r*r),o=Math.acos(Math.max(-1,Math.min(1,i/a)));return e*r-t*n<0&&(o=-o),o}function c(e){let t=b(e.getAttribute(`x`)||0),n=b(e.getAttribute(`y`)||0),r=b(e.getAttribute(`rx`)||e.getAttribute(`ry`)||0),i=b(e.getAttribute(`ry`)||e.getAttribute(`rx`)||0),a=b(e.getAttribute(`width`)),o=b(e.getAttribute(`height`)),s=.448084975506,c=new d;return c.moveTo(t+r,n),c.lineTo(t+a-r,n),(r!==0||i!==0)&&c.bezierCurveTo(t+a-r*s,n,t+a,n+i*s,t+a,n+i),c.lineTo(t+a,n+o-i),(r!==0||i!==0)&&c.bezierCurveTo(t+a,n+o-i*s,t+a-r*s,n+o,t+a-r,n+o),c.lineTo(t+r,n+o),(r!==0||i!==0)&&c.bezierCurveTo(t+r*s,n+o,t,n+o-i*s,t,n+o-i),c.lineTo(t,n+i),(r!==0||i!==0)&&c.bezierCurveTo(t,n+i*s,t+r*s,n,t+r,n),c}function l(e){function t(e,t,n){let a=b(t),o=b(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new d,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!0,r}function u(e){function t(e,t,n){let a=b(t),o=b(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new d,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!1,r}function f(e){let t=b(e.getAttribute(`cx`)||0),n=b(e.getAttribute(`cy`)||0),r=b(e.getAttribute(`r`)||0),i=new a;i.absarc(t,n,r,0,Math.PI*2);let o=new d;return o.subPaths.push(i),o}function p(e){let t=b(e.getAttribute(`cx`)||0),n=b(e.getAttribute(`cy`)||0),r=b(e.getAttribute(`rx`)||0),i=b(e.getAttribute(`ry`)||0),o=new a;o.absellipse(t,n,r,i,0,Math.PI*2);let s=new d;return s.subPaths.push(o),s}function m(e){let t=b(e.getAttribute(`x1`)||0),n=b(e.getAttribute(`y1`)||0),r=b(e.getAttribute(`x2`)||0),i=b(e.getAttribute(`y2`)||0),a=new d;return a.moveTo(t,n),a.lineTo(r,i),a.currentPath.autoClose=!1,a}function h(e,t){t=Object.assign({},t);let n={};if(e.hasAttribute(`class`)){let t=e.getAttribute(`class`).split(/\s/).filter(Boolean).map(e=>e.trim());for(let e=0;e<t.length;e++)n=Object.assign(n,ee[`.`+t[e]])}e.hasAttribute(`id`)&&(n=Object.assign(n,ee[`#`+e.getAttribute(`id`)]));function r(r,i,a){a===void 0&&(a=function(e){return e.startsWith(`url`)&&console.warn(`SVGLoader: url access in attributes is not implemented.`),e}),e.hasAttribute(r)&&(t[i]=a(e.getAttribute(r))),n[i]&&(t[i]=a(n[i])),e.style&&e.style[r]!==``&&(t[i]=a(e.style[r]))}function i(e){return Math.max(0,Math.min(1,b(e)))}function a(e){return Math.max(0,b(e))}return r(`fill`,`fill`),r(`fill-opacity`,`fillOpacity`,i),r(`fill-rule`,`fillRule`),r(`opacity`,`opacity`,i),r(`stroke`,`stroke`),r(`stroke-opacity`,`strokeOpacity`,i),r(`stroke-width`,`strokeWidth`,a),r(`stroke-linejoin`,`strokeLineJoin`),r(`stroke-linecap`,`strokeLineCap`),r(`stroke-miterlimit`,`strokeMiterLimit`,a),r(`visibility`,`visibility`),t}function g(e,t){return e-(t-e)}function _(e,t,n){if(typeof e!=`string`)throw TypeError(`Invalid input: `+typeof e);let r={SEPARATOR:/[ \t\r\n\,.\-+]/,WHITESPACE:/[ \t\r\n]/,DIGIT:/[\d]/,SIGN:/[-+]/,POINT:/\./,COMMA:/,/,EXP:/e/i,FLAGS:/[01]/},i=0,a=!0,o=``,s=``,c=[];function l(e,t,n){let r=SyntaxError(`Unexpected character "`+e+`" at index `+t+`.`);throw r.partial=n,r}function u(){o!==``&&(s===``?c.push(Number(o)):c.push(Number(o)*10**Number(s))),o=``,s=``}let d,f=e.length;for(let p=0;p<f;p++)if(d=e[p],Array.isArray(t)&&t.includes(c.length%n)&&r.FLAGS.test(d))i=1,o=d,u();else{if(i===0){if(r.WHITESPACE.test(d))continue;if(r.DIGIT.test(d)||r.SIGN.test(d)){i=1,o=d;continue}if(r.POINT.test(d)){i=2,o=d;continue}r.COMMA.test(d)&&(a&&l(d,p,c),a=!0)}if(i===1){if(r.DIGIT.test(d)){o+=d;continue}if(r.POINT.test(d)){o+=d,i=2;continue}if(r.EXP.test(d)){i=3;continue}r.SIGN.test(d)&&o.length===1&&r.SIGN.test(o[0])&&l(d,p,c)}if(i===2){if(r.DIGIT.test(d)){o+=d;continue}if(r.EXP.test(d)){i=3;continue}r.POINT.test(d)&&o[o.length-1]===`.`&&l(d,p,c)}if(i===3){if(r.DIGIT.test(d)){s+=d;continue}if(r.SIGN.test(d)){if(s===``){s+=d;continue}s.length===1&&r.SIGN.test(s)&&l(d,p,c)}}r.WHITESPACE.test(d)?(u(),i=0,a=!1):r.COMMA.test(d)?(u(),i=0,a=!0):r.SIGN.test(d)?(u(),i=1,o=d):r.POINT.test(d)?(u(),i=2,o=d):l(d,p,c)}return u(),c}let v=[`mm`,`cm`,`in`,`pt`,`pc`,`px`],y={mm:{mm:1,cm:.1,in:1/25.4,pt:72/25.4,pc:6/25.4,px:-1},cm:{mm:10,cm:1,in:1/2.54,pt:72/2.54,pc:6/2.54,px:-1},in:{mm:25.4,cm:2.54,in:1,pt:72,pc:6,px:-1},pt:{mm:25.4/72,cm:2.54/72,in:1/72,pt:1,pc:6/72,px:-1},pc:{mm:25.4/6,cm:2.54/6,in:1/6,pt:12,pc:1,px:-1},px:{px:1}};function b(e){let n=`px`;if(typeof e==`string`||e instanceof String)for(let t=0,r=v.length;t<r;t++){let r=v[t];if(e.endsWith(r)){n=r,e=e.substring(0,e.length-r.length);break}}let r;return n===`px`&&t.defaultUnit!==`px`?r=y.in[t.defaultUnit]/t.defaultDPI:(r=y[n][t.defaultUnit],r<0&&(r=y[n].in*t.defaultDPI)),r*parseFloat(e)}function x(e){if(!(e.hasAttribute(`transform`)||e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))))return null;let t=S(e);return j.length>0&&t.premultiply(j[j.length-1]),R.copy(t),j.push(t),t}function S(e){let t=new k,n=N;if(e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))){let n=b(e.getAttribute(`x`)||0),r=b(e.getAttribute(`y`)||0);t.translate(n,r)}if(e.hasAttribute(`transform`)){let r=e.getAttribute(`transform`).split(`)`);for(let e=r.length-1;e>=0;e--){let i=r[e].trim();if(i===``)continue;let a=i.indexOf(`(`),o=i.length;if(a>0&&a<o){let e=i.slice(0,a),t=_(i.slice(a+1));switch(n.identity(),e){case`translate`:if(t.length>=1){let e=t[0],r=0;t.length>=2&&(r=t[1]),n.translate(e,r)}break;case`rotate`:if(t.length>=1){let e=0,r=0,i=0;e=t[0]*Math.PI/180,t.length>=3&&(r=t[1],i=t[2]),P.makeTranslation(-r,-i),F.makeRotation(e),te.multiplyMatrices(F,P),P.makeTranslation(r,i),n.multiplyMatrices(P,te)}break;case`scale`:if(t.length>=1){let e=t[0],r=e;t.length>=2&&(r=t[1]),n.scale(e,r)}break;case`skewX`:t.length===1&&n.set(1,Math.tan(t[0]*Math.PI/180),0,0,1,0,0,0,1);break;case`skewY`:t.length===1&&n.set(1,0,0,Math.tan(t[0]*Math.PI/180),1,0,0,0,1);break;case`matrix`:t.length===6&&n.set(t[0],t[2],t[4],t[1],t[3],t[5],0,0,1)}}t.premultiply(n)}}return t}function C(e,t){function n(e){L.set(e.x,e.y,1).applyMatrix3(t),e.set(L.x,L.y)}function r(e){let n=e.xRadius,r=e.yRadius,i=Math.cos(e.aRotation),a=Math.sin(e.aRotation),o=new M(n*i,n*a,0),s=new M(-r*a,r*i,0),c=o.applyMatrix3(t),l=s.applyMatrix3(t),u=N.set(c.x,l.x,0,c.y,l.y,0,0,0,1),d=P.copy(u).invert(),f=F.copy(d).transpose().multiply(d).elements,p=O(f[0],f[1],f[4]),m=Math.sqrt(p.rt1),h=Math.sqrt(p.rt2);if(e.xRadius=1/m,e.yRadius=1/h,e.aRotation=Math.atan2(p.sn,p.cs),!((e.aEndAngle-e.aStartAngle)%(2*Math.PI)<2**-52)){let n=P.set(m,0,0,0,h,0,0,0,1),r=F.set(p.cs,p.sn,0,-p.sn,p.cs,0,0,0,1),i=n.multiply(r).multiply(u),a=e=>{let{x:t,y:n}=new M(Math.cos(e),Math.sin(e),0).applyMatrix3(i);return Math.atan2(n,t)};e.aStartAngle=a(e.aStartAngle),e.aEndAngle=a(e.aEndAngle),w(t)&&(e.aClockwise=!e.aClockwise)}}function i(e){let n=E(t),r=D(t);e.xRadius*=n,e.yRadius*=r;let i=n>2**-52?Math.atan2(t.elements[1],t.elements[0]):Math.atan2(-t.elements[3],t.elements[4]);e.aRotation+=i,w(t)&&(e.aStartAngle*=-1,e.aEndAngle*=-1,e.aClockwise=!e.aClockwise)}let a=e.subPaths;for(let e=0,o=a.length;e<o;e++){let o=a[e].curves;for(let e=0;e<o.length;e++){let a=o[e];a.isLineCurve?(n(a.v1),n(a.v2)):a.isCubicBezierCurve?(n(a.v0),n(a.v1),n(a.v2),n(a.v3)):a.isQuadraticBezierCurve?(n(a.v0),n(a.v1),n(a.v2)):a.isEllipseCurve&&(I.set(a.aX,a.aY),n(I),a.aX=I.x,a.aY=I.y,T(t)?r(a):i(a))}}}function w(e){let t=e.elements;return t[0]*t[4]-t[1]*t[3]<0}function T(e){let t=e.elements,n=t[0]*t[3]+t[1]*t[4];if(n===0)return!1;let r=E(e),i=D(e);return Math.abs(n/(r*i))>2**-52}function E(e){let t=e.elements;return Math.sqrt(t[0]*t[0]+t[1]*t[1])}function D(e){let t=e.elements;return Math.sqrt(t[3]*t[3]+t[4]*t[4])}function O(e,t,n){let r,i,a,o,s,c=e+n,l=e-n,u=Math.sqrt(l*l+4*t*t);return c>0?(r=.5*(c+u),s=1/r,i=e*s*n-t*s*t):c<0?i=.5*(c-u):(r=.5*u,i=-.5*u),a=l>0?l+u:l-u,Math.abs(a)>2*Math.abs(t)?(s=-2*t/a,o=1/Math.sqrt(1+s*s),a=s*o):Math.abs(t)===0?(a=1,o=0):(s=-.5*a/t,a=1/Math.sqrt(1+s*s),o=s*a),l>0&&(s=a,a=-o,o=s),{rt1:r,rt2:i,cs:a,sn:o}}let A=[],ee={},j=[],N=new k,P=new k,F=new k,te=new k,I=new J,L=new M,R=new k,z=new DOMParser().parseFromString(e,`image/svg+xml`);return n(z.documentElement,{fill:`#000`,fillOpacity:1,strokeOpacity:1,strokeWidth:1,strokeLineJoin:`miter`,strokeLineCap:`butt`,strokeMiterLimit:4}),{paths:A,xml:z.documentElement}}static createShapes(e){let t=999999999,n={ORIGIN:0,DESTINATION:1,BETWEEN:2,LEFT:3,RIGHT:4,BEHIND:5,BEYOND:6},r={loc:n.ORIGIN,t:0};function i(e,t,i,a){let s=e.x,c=t.x,l=i.x,u=a.x,d=e.y,f=t.y,p=i.y,m=a.y,h=(u-l)*(d-p)-(m-p)*(s-l),g=(c-s)*(d-p)-(f-d)*(s-l),_=(m-p)*(c-s)-(u-l)*(f-d),v=h/_,y=g/_;if(_===0&&h!==0||v<=0||v>=1||y<0||y>1)return null;if(h===0&&_===0){for(let l=0;l<2;l++){if(o(l===0?i:a,e,t),r.loc==n.ORIGIN){let e=l===0?i:a;return{x:e.x,y:e.y,t:r.t}}if(r.loc==n.BETWEEN)return{x:+(s+r.t*(c-s)).toPrecision(10),y:+(d+r.t*(f-d)).toPrecision(10),t:r.t}}return null}for(let s=0;s<2;s++)if(o(s===0?i:a,e,t),r.loc==n.ORIGIN){let e=s===0?i:a;return{x:e.x,y:e.y,t:r.t}}return{x:+(s+v*(c-s)).toPrecision(10),y:+(d+v*(f-d)).toPrecision(10),t:v}}function o(e,t,i){let a=i.x-t.x,o=i.y-t.y,s=e.x-t.x,c=e.y-t.y,l=a*c-s*o;if(e.x===t.x&&e.y===t.y){r.loc=n.ORIGIN,r.t=0;return}if(e.x===i.x&&e.y===i.y){r.loc=n.DESTINATION,r.t=1;return}if(l<-(2**-52)){r.loc=n.LEFT;return}if(l>2**-52){r.loc=n.RIGHT;return}if(a*s<0||o*c<0){r.loc=n.BEHIND;return}if(Math.sqrt(a*a+o*o)<Math.sqrt(s*s+c*c)){r.loc=n.BEYOND;return}let u;u=a===0?c/o:s/a,r.loc=n.BETWEEN,r.t=u}function s(e,t){let n=[],r=[];for(let a=1;a<e.length;a++){let o=e[a-1],s=e[a];for(let e=1;e<t.length;e++){let a=i(o,s,t[e-1],t[e]);a!==null&&n.find(e=>e.t<=a.t+2**-52&&e.t>=a.t-2**-52)===void 0&&(n.push(a),r.push(new J(a.x,a.y)))}}return r}function c(e,t,n){let r=new J;t.getCenter(r);let i=[];return n.forEach(t=>{t.boundingBox.containsPoint(r)&&s(e,t.points).forEach(e=>{i.push({identifier:t.identifier,isCW:t.isCW,point:e})})}),i.sort((e,t)=>e.point.x-t.point.x),i}function l(e,t,n,r,i){(i==null||i===``)&&(i=`nonzero`);let a=new J;e.boundingBox.getCenter(a);let o=c([new J(n,a.y),new J(r,a.y)],e.boundingBox,t);o.sort((e,t)=>e.point.x-t.point.x);let s=[],l=[];o.forEach(t=>{t.identifier===e.identifier?s.push(t):l.push(t)});let u=s[0].point.x,d=[],f=0;for(;f<l.length&&l[f].point.x<u;)d.length>0&&d[d.length-1]===l[f].identifier?d.pop():d.push(l[f].identifier),f++;if(d.push(e.identifier),i===`evenodd`){let t=d.length%2==0,n=d[d.length-2];return{identifier:e.identifier,isHole:t,for:n}}if(i===`nonzero`){let n=!0,r=null,i=null;for(let e=0;e<d.length;e++){let a=d[e];n?(i=t[a].isCW,n=!1,r=a):i!==t[a].isCW&&(i=t[a].isCW,n=!0)}return{identifier:e.identifier,isHole:n,for:r}}console.warn(`fill-rule: "`+i+`" is currently not implemented.`)}let u=t,d=-999999999,f=e.subPaths.map(e=>{let n=e.getPoints(),r=-999999999,i=t,a=-999999999,o=t;for(let e=0;e<n.length;e++){let t=n[e];t.y>r&&(r=t.y),t.y<i&&(i=t.y),t.x>a&&(a=t.x),t.x<o&&(o=t.x)}return d<=a&&(d=a+1),u>=o&&(u=o-1),{curves:e.curves,points:n,isCW:w.isClockWise(n),identifier:-1,boundingBox:new j(new J(o,i),new J(a,r))}});f=f.filter(e=>e.points.length>1);for(let e=0;e<f.length;e++)f[e].identifier=e;let p=f.map(t=>l(t,f,u,d,e.userData?e.userData.style.fillRule:void 0)),m=[];return f.forEach(e=>{if(!p[e.identifier].isHole){let t=new T;t.curves=e.curves,p.filter(t=>t.isHole&&t.for===e.identifier).forEach(e=>{let n=f[e.identifier],r=new a;r.curves=n.curves,t.holes.push(r)}),m.push(t)}}),m}static getStrokeStyle(e,t,n,r,i){return e=e===void 0?1:e,t=t===void 0?`#000`:t,n=n===void 0?`miter`:n,r=r===void 0?`butt`:r,i=i===void 0?4:i,{strokeColor:t,strokeWidth:e,strokeLineJoin:n,strokeLineCap:r,strokeMiterLimit:i}}static pointsToStroke(n,r,i,a){let o=[],s=[],c=[];if(e.pointsToStrokeWithBuffers(n,r,i,a,o,s,c)===0)return null;let l=new I;return l.setAttribute(`position`,new t(o,3)),l.setAttribute(`normal`,new t(s,3)),l.setAttribute(`uv`,new t(c,2)),l}static pointsToStrokeWithBuffers(e,t,n,r,i,a,o,s){let c=new J,l=new J,u=new J,d=new J,f=new J,p=new J,m=new J,h=new J,g=new J,_=new J,v=new J,y=new J,b=new J,x=new J,S=new J,C=new J,w=new J;n=n===void 0?12:n,r=r===void 0?.001:r,s=s===void 0?0:s,e=ne(e);let T=e.length;if(T<2)return 0;let E=e[0].equals(e[T-1]),D,O=e[0],k,A=t.strokeWidth/2,ee=1/(T-1),j=0,M,N,P,F,te=!1,I=0,L=s*3,R=s*2;z(e[0],e[1],c).multiplyScalar(A),h.copy(e[0]).sub(c),g.copy(e[0]).add(c),_.copy(h),v.copy(g);for(let n=1;n<T;n++){D=e[n],k=n===T-1?E?e[1]:void 0:e[n+1];let r=c;if(z(O,D,r),u.copy(r).multiplyScalar(A),y.copy(D).sub(u),b.copy(D).add(u),M=j+ee,N=!1,k!==void 0){z(D,k,l),u.copy(l).multiplyScalar(A),x.copy(D).sub(u),S.copy(D).add(u),P=!0,u.subVectors(k,O),r.dot(u)<0&&(P=!1),n===1&&(te=P),u.subVectors(k,D),u.normalize();let e=Math.abs(r.dot(u));if(e>2**-52){let n=A/e;u.multiplyScalar(-n),d.subVectors(D,O),f.copy(d).setLength(n).add(u),C.copy(f).negate();let r=f.length(),i=d.length();d.divideScalar(i),p.subVectors(k,D);let a=p.length();switch(p.divideScalar(a),d.dot(C)<i&&p.dot(C)<a&&(N=!0),w.copy(f).add(D),C.add(D),F=!1,N?P?(S.copy(C),b.copy(C)):(x.copy(C),y.copy(C)):H(),t.strokeLineJoin){case`bevel`:U(P,N,M);break;case`round`:W(P,N),P?V(D,y,x,M,0):V(D,S,b,M,1);break;default:let e=A*t.strokeMiterLimit/r;if(e<1){if(t.strokeLineJoin!==`miter-clip`){U(P,N,M);break}W(P,N),P?(p.subVectors(w,y).multiplyScalar(e).add(y),m.subVectors(w,x).multiplyScalar(e).add(x),B(y,M,0),B(p,M,0),B(D,M,.5),B(D,M,.5),B(p,M,0),B(m,M,0),B(D,M,.5),B(m,M,0),B(x,M,0)):(p.subVectors(w,b).multiplyScalar(e).add(b),m.subVectors(w,S).multiplyScalar(e).add(S),B(b,M,1),B(p,M,1),B(D,M,.5),B(D,M,.5),B(p,M,1),B(m,M,1),B(D,M,.5),B(m,M,1),B(S,M,1))}else N?(P?(B(g,j,1),B(h,j,0),B(w,M,0),B(g,j,1),B(w,M,0),B(C,M,1)):(B(g,j,1),B(h,j,0),B(w,M,1),B(h,j,0),B(C,M,0),B(w,M,1)),P?x.copy(w):S.copy(w)):P?(B(y,M,0),B(w,M,0),B(D,M,.5),B(D,M,.5),B(w,M,0),B(x,M,0)):(B(b,M,1),B(w,M,1),B(D,M,.5),B(D,M,.5),B(w,M,1),B(S,M,1)),F=!0}}else H()}else H();!E&&n===T-1&&G(e[0],_,v,P,!0,j),j=M,O=D,h.copy(x),g.copy(S)}if(!E)G(D,y,b,P,!1,M);else if(N&&i){let e=w,t=C;te!==P&&(e=C,t=w),P?(F||te)&&(t.toArray(i,0),t.toArray(i,9),F&&e.toArray(i,3)):(F||!te)&&(t.toArray(i,3),t.toArray(i,9),F&&e.toArray(i,0))}return I;function z(e,t,n){return n.subVectors(t,e),n.set(-n.y,n.x).normalize()}function B(e,t,n){i&&(i[L]=e.x,i[L+1]=e.y,i[L+2]=0,a&&(a[L]=0,a[L+1]=0,a[L+2]=1),L+=3,o&&(o[R]=t,o[R+1]=n,R+=2)),I+=3}function V(e,t,r,i,a){c.copy(t).sub(e).normalize(),l.copy(r).sub(e).normalize();let o=Math.PI,s=c.dot(l);Math.abs(s)<1&&(o=Math.abs(Math.acos(s))),o/=n,u.copy(t);for(let t=0,r=n-1;t<r;t++)d.copy(u).rotateAround(e,o),B(u,i,a),B(d,i,a),B(e,i,.5),u.copy(d);B(d,i,a),B(r,i,a),B(e,i,.5)}function H(){B(g,j,1),B(h,j,0),B(y,M,0),B(g,j,1),B(y,M,0),B(b,M,1)}function U(e,t,n){t?e?(B(g,j,1),B(h,j,0),B(y,M,0),B(g,j,1),B(y,M,0),B(C,M,1),B(y,n,0),B(x,n,0),B(C,n,.5)):(B(g,j,1),B(h,j,0),B(b,M,1),B(h,j,0),B(C,M,0),B(b,M,1),B(b,n,1),B(C,n,0),B(S,n,1)):e?(B(y,n,0),B(x,n,0),B(D,n,.5)):(B(b,n,1),B(S,n,0),B(D,n,.5))}function W(e,t){t&&(e?(B(g,j,1),B(h,j,0),B(y,M,0),B(g,j,1),B(y,M,0),B(C,M,1),B(y,j,0),B(D,M,.5),B(C,M,1),B(D,M,.5),B(x,j,0),B(C,M,1)):(B(g,j,1),B(h,j,0),B(b,M,1),B(h,j,0),B(C,M,0),B(b,M,1),B(b,j,1),B(C,M,0),B(D,M,.5),B(D,M,.5),B(C,M,0),B(S,j,1)))}function G(e,n,r,a,s,f){switch(t.strokeLineCap){case`round`:s?V(e,r,n,f,.5):V(e,n,r,f,.5);break;case`square`:if(s)c.subVectors(n,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e),a?(u.toArray(i,3),d.toArray(i,0),d.toArray(i,9)):(u.toArray(i,3),o[7]===1?d.toArray(i,9):u.toArray(i,9),d.toArray(i,0));else{c.subVectors(r,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e);let t=i.length;a?(u.toArray(i,t-3),d.toArray(i,t-6),d.toArray(i,t-12)):(d.toArray(i,t-6),u.toArray(i,t-3),d.toArray(i,t-12))}}}function ne(e){let t=!1;for(let n=1,i=e.length-1;n<i;n++)if(e[n].distanceTo(e[n+1])<r){t=!0;break}if(!t)return e;let n=[];n.push(e[0]);for(let t=1,i=e.length-1;t<i;t++)e[t].distanceTo(e[t+1])>=r&&n.push(e[t]);return n.push(e[e.length-1]),n}}};async function wt(e,t,n){let r=new h;r.rotation.y=-Math.PI/2,r.position.set(1.55,0,0),e.add(r);let i={},o=new Map;function l(e){return typeof e==`number`?(o.has(e)||o.set(e,new q({color:e,roughness:.65})),o.get(e)):e}let d=e=>new N({color:e});function m(e,t,n,r,i,a){let o=new Y(t,l(n));return e.add(o),o.position.set(r,i,a),o}function g(e,n,r,i,a,o,s,c,l=0){return m(e,l?new Ce(o,s,c,t?1:2,l):new ce(o,s,c),n,r,i,a)}function v(e,n,r,i,a,o,s,c=!1){let l=m(e,new A(o,o,s,t?20:36),n,r,i,a);return c&&(l.rotation.x=Math.PI/2),l}function y(e,n,r,i=.003){let a=new G(r.map(e=>new M(...e)));return m(e,new re(a,t?16:36,i,t?5:9,!1),n,0,0,0)}function x(e,t,n,r,a){let o=new h;return t.add(o),o.position.set(n,r,a),e&&(o.userData.id=e,i[e]=o),o}function S(e,n){let r=document.createElement(`canvas`);r.width=e,r.height=n;let i=r.getContext(`2d`),a=new K(r);return a.colorSpace=f,a.anisotropy=t?1:4,{ctx:i,map:a,material:new N({map:a})}}let w=855571,D=2960691,O=0xc31b10,k=new q({color:0xb8b3a5,metalness:.43,roughness:.24}),ee=d(0xff673a),j=d(6328063),P=d(7339909),F=x(`lamp`,r,.29,.12,-.33),I=x(`bag`,e,-.54,-.529,-1.628);g(I,1974315,0,0,0,.265,.432,.197,.069),g(I,2763316,0,-.066,.099,.216,.177,.084,.036),y(I,1249818,[[-.067,.181,0],[-.049,.267,0],[.05,.267,0],[.067,.18,0]],.012),g(I,0x9a6e42,0,-.013,.142,.066,.028,.01);let L=x(`desk`,r,0,0,0),R=ot();g(L,R.material,0,0,0,1.57,.04,.68,.007),g(L,w,0,.16,-.22,1.49,.025,.21,.005);for(let e of[-.694,.694])g(L,w,e,-.37,0,.06,.74,.57),g(L,w,e*.84,.09,-.22,.066,.15,.17);g(L,w,0,.09,-.23,.22,.14,.12);let z=x(`key`,L,0,-.086,.16);g(z,1775905,0,-.026,0,1.32,.022,.34,.005),g(z,w,0,.001,0,.446,.024,.15,.009),g(z,O,0,.001,.076,.435,.009,.002);let B=x(``,z,-.547,-.011,.036);B.rotation.y=-.23,g(B,w,0,0,0,.043,.012,.091,.005);for(let e=0;e<15;e++)v(B,e===0?O:e%2?D:0xbdb7b7,(e%3-1)*.012,.006,Math.floor(e/3)*.016-.032,.0037,.002);for(let e=0;e<2;e++){let t=x(``,z,.499+e*.08,.001,.079-e*.031);t.rotation.y=e?.017:-.17,g(t,e?0xe2dacb:9801573,0,0,0,.076,.026,.13,.002),g(t,0xf5ebdf,0,-.003,.002,.077,.016,.131)}let H=x(`mouse`,z,.357,.01,.015);nt(H,t);let U=x(`mac`,L,-.435,.036,.093);U.rotation.y=.148,g(U,k,0,0,0,.325,.016,.228,.008);let W=x(``,U,0,.009,-.106);W.rotation.x=-.19,g(W,w,0,.105,0,.325,.213,.008,.004),g(U,8947338,0,.009,.064,.148,.002,.081,.003),at(x(``,U,0,0,-.038),!0,t);let ie=at(z,!1,t),oe=-1,se=0,X=x(`monitor`,L,0,.46,-.156);function le(e){let t=e.getAttribute(`position`),n=1.8;for(let e=0;e<t.count;e++){let r=t.getX(e);t.setZ(e,t.getZ(e)+n-Math.sqrt(n*n-r*r))}return e.computeVertexNormals(),e}m(X,le(new ce(.627,.358,.026,40,1,1)),w,0,0,0),m(X,le(new ce(.623,.008,.003,32,1,1)),1579035,0,-.174,.014),v(X,P,.29,-.174,.041,85e-5,.0015,!0),g(X,w,0,-.185,-.028,.036,.195,.037);for(let e of[-1,1])g(X,D,(e<0?.045:.072)*e,-.281,-.013,e<0?.103:.17,.008,.029).rotation.y=-.23*e;let{left:ue,right:fe,update:Z}=vt(t,n),me=g(W,ue,0,.107,.005,.311,.189,.002),he=m(X,le(new C(.608,.336,48,1)),fe,0,.002,.0139);for(let e of[-.148,.148])for(let t=0;t<38;t++)g(U,4474186,e,.009,-.092+t*.00262,.009,4e-4,89e-5);g(W,w,0,.2,.006,.034,.007,.001),v(W,2697794,0,.2,.007,.0013,9e-4,!0);let ve=x(`adam`,L,.588,.359,-.219),ye=[],be=new q({color:2105638,roughness:.72,side:2}),xe=new q({color:1315864,roughness:.44,side:2}),Se=new q({color:0xc89650,roughness:.39,metalness:.51}),we=d(131588),Te=S(512,64);Te.ctx.textAlign=`center`,Te.ctx.fillStyle=`#cecabb`,Te.ctx.font=`600 42px sans-serif`,Te.ctx.fillText(`ADAM AUDIO`,256,46),Te.material.alphaTest=.4;for(let e of[-1,1]){let n=x(``,ve,.588*(e-1),0,0);n.rotation.y=-e*.2,g(n,w,0,0,-.021,.207,.344,.165,.006);let r=new T;r.moveTo(-.103,-.169),r.lineTo(.103,-.169),r.lineTo(.103,.14),r.lineTo(.074,.17),r.lineTo(-.074,.17),r.lineTo(-.103,.14),r.closePath();let i=new a;i.absarc(0,-.036,.084,0,Math.PI*2),r.holes.push(i);function o(e,t,i,o){let s=new a;s.moveTo(e-i,t-o),s.lineTo(e+i,t-o),s.lineTo(e+i,t+o),s.lineTo(e-i,t+o),s.closePath(),r.holes.push(s),g(n,we,e,t,.063,2*i,2*o,.002)}o(0,.098,.053,.031);for(let e of[-1,1])o(.049*e,-.145,.037,.011);m(n,new _(r,{depth:.038,curveSegments:t?10:17,bevelSegments:2,bevelSize:.003,bevelThickness:.003}),1381914,0,0,.063);function s(e,r,i){let a=new u(e.map(([e,t])=>new J(e,t)),t?40:76).rotateX(Math.PI/2);return m(n,a,r,0,-.036,i)}ye.push(s([[0,.018],[.012,.017],[.02,.014],[.027,.007],[.031,.003],[.035,.004],[.045,.012],[.057,.022],[.067,.029],[.069,.03]],be,.073)),s([[.066,-.002],[.068,.003],[.071,.006],[.074,.0065],[.077,.004],[.079,.001],[.082,0],[.085,.002],[.089,0]],xe,.104),m(n,new te(.09,.0014,6,56),w,0,-.036,.104);for(let e=0;e<8;e++){let t=e*Math.PI/4+.195;v(n,D,Math.sin(t)*.087,-.036+.087*Math.cos(t),.105,.0017,.001,!0)}for(let e=0;e<7;e++){let t=.078+e*.0066;g(n,Se,0,t,.089,.036,.0043,.002).rotation.x=.74,g(n,6570784,0,t+.002,.087,.036,.0025,.001).rotation.x=-.65}for(let e of[-1,1])g(n,723727,.038*e,.098,.091,.004,.061,.041).rotation.y=-e*1.04,g(n,1184538,0,.098+.027*e,.091,.098,.003,.022).rotation.x=e*.42,g(n,197380,.049*e,-.154,.088,.072,.002,.033).rotation.x=-.14;m(n,new C(.087,.011),Te.material,0,.054,.1045),v(n,P,0,.145,.105,.0025,.005,!0)}let Ee=x(`volt`,L,.015,.052,.054);g(Ee,k,0,0,0,.293,.059,.191,.006),g(Ee,5854551,0,.03,0,.276,.004,.17);let De=[];for(let e=0;e<5;e++){let t=e===4?.071:e*.04-.11,n=e===4?.028:.014,r=x(``,Ee,t,.04,0);v(r,D,0,0,0,n,.024),g(r,0xe3e0d9,0,.0125,-n*.55,.0016,.001,.012),De.push(r),v(Ee,w,t,-.002,.097,.012,.008,!0)}let Oe=[];for(let e=0;e<8;e++)Oe.push(g(Ee,e<5?P:ee,.119,.034,.054-e*.014,.008,.002,.006));let ke=x(`push`,L,.435,.048,.045);ke.rotation.y=-.08,g(ke,w,0,0,0,.385,.052,.326,.012),g(ke,1119516,0,.027,-.094,.268,.002,.041);for(let e=0;e<9;e++)v(ke,D,e*.034-.133,.037,-.14,.011,.024);let Q=[],Ae=[d(0xd0d5f3),d(5392218),d(0xff865b),d(6524415)];for(let e=0;e<64;e++){let t=g(ke,Ae[e%7==0?2:e%3==0?3:0],(e%8-3.5)*.032,.029,Math.floor(e/8)*.026-.052,.029,.006,.023,.002);t.userData.pad=e+1,Q.push(t)}for(let e=0;e<8;e++)g(ke,e%2?D:j,-.162,.028,.13-e*.035,.024,.003,.012);let je=$e(x(`mic`,L,.338,.202,-.081),t),Me=(e,n,r=.0035)=>{let i=new G(n.map(e=>new M(...e))),a=n.length*(t?5:9),o=i.getPoints(a).map(e=>(e.y=Math.max(e.y,-.744+r),e.z=Math.max(e.z,-.37),e));m(L,new re(new G(o),a,r,t?5:8),e,0,0,0)};Me(O,[[.341,.212,-.062],[.315,.166,-.077],[.32,.08,-.28],[.28,.032,-.354],[.28,-.04,-.36],[.25,-.32,-.32],[.26,-.59,-.19],[.325,-.727,-.12],[.48,-.738,-.1],[.51,-.738,.08],[.439,-.738,.189],[.28,-.738,.12],[.39,-.737,-.1],[.52,-.72,-.16],[.441,-.735,-.285],[.242,-.738,-.306],[.118,-.72,-.19],[-.018,-.68,-.18],[-.064,-.38,-.333],[-.061,-.076,-.355],[-.071,.012,-.359],[-.079,.054,-.281],[-.106,.037,-.162],[-.122,.05,-.045]],.0042),Me(w,[[-.58,.29,-.315],[-.534,.18,-.34],[-.485,.073,-.357],[-.451,-.095,-.36],[-.427,-.448,-.287],[-.367,-.703,-.21],[-.251,-.736,-.18],[-.204,-.701,-.137],[-.093,-.584,-.179],[-.047,-.63,-.173],[-.047,-.656,-.165]],.004),Me(w,[[.588,.29,-.314],[.61,.12,-.362],[.55,.006,-.36],[.58,-.275,-.32],[.537,-.604,-.18],[.468,-.721,-.105],[.318,-.716,-.106],[.243,-.578,-.146],[.193,-.625,-.18],[.189,-.656,-.191]],.0041),Me(w,[[0,.384,-.25],[.03,.22,-.336],[-.009,.12,-.361],[.017,-.02,-.358],[.014,-.35,-.34],[-.03,-.713,-.284],[-.167,-.729,-.254],[-.246,-.729,-.192],[-.236,-.728,-.079],[-.19,-.724,-.17],[-.24,-.695,-.233],[-.25,-.635,-.216],[-.214,-.623,-.165],[-.159,-.656,-.165]]),Me(0xd0cec5,[[-.515,.037,-.003],[-.656,.032,.016],[-.783,.025,.201],[-.796,-.032,.22],[-.808,-.665,.235],[-.724,-.73,.385],[-.439,-.727,.315],[-.413,-.715,.218],[-.254,-.729,.238],[-.177,-.736,.08],[-.066,-.667,.06],[.01,-.527,-.061],[.084,-.605,-.168],[.077,-.656,-.191]],.0033),Me(w,[[.105,-.72,-.191],[.295,-.739,-.215],[.322,-.715,-.335],[.481,-.727,-.356],[.705,-.735,-.315],[.897,-.738,-.268],[1.015,-.723,-.341],[1.03,-.53,-.393]],.005),Me(w,[[-.131,-.72,-.165],[-.26,-.739,-.161],[-.385,-.731,-.265],[-.621,-.736,-.333],[-.831,-.739,-.18],[-1.11,-.72,-.233],[-1.145,-.482,-.382]],.0045);let Ne=[`ath`,`aiaiai`].map((e,n)=>{let r=n?-.302:-.153,i=x(``,x(e,L,r,.21,-.184),0,0,0);return i.name=`headset`,tt(i,e,t),{id:e,pivot:i,x:r,progress:0}}),Pe=Ne[1].pivot,Fe=Qe(L,l(1447451),.00195,t,[[Pe,-.046,-.009,.049],[Pe,-.046,-.009,.061],[Pe,-.034,-.012,.075],[L,-.25,.182,-.104],[L,-.222,.153,-.049],[L,-.183,.041,.018],[L,-.158,.026,.089],[L,-.146,.025,.162],[L,-.085,.025,.19],[L,.014,.025,.192],[L,.089,.03,.203],[L,.112,.045,.181]]);Fe.update();let Ie=et(x(`buds`,L,.015,.1888,-.132),t),Le=x(`phone`,L,-.205,.031,.18);g(Le,D,0,0,0,.078,.016,.158,.007);for(let e of[-.045,-.024])g(Le,w,-.04,.002,e,.003,.004,.014,.0013);g(Le,w,.04,.002,-.029,.003,.004,.021,.0013),g(Le,w,0,0,.08,.012,.004,.001,75e-5);let Re=g(Le,w,0,.008,0,.071,.002,.148,.002);g(Le,w,0,.0092,-.064,.023,.001,.006,.001),v(Le,2040626,.008,.01,-.064,.0017,7e-4);let $=x(`tape`,L,-.087,.0566,.242);g($,0x9998a3,0,0,0,.111,.073,.018,.005),g($,1513242,0,.003,0,.103,.057,.02);for(let e of[-1,1])v($,k,e*.024,0,.011,.014,.002,!0),v($,w,e*.024,0,.012,.007,.002,!0);g($,ee,0,-.02,.011,.09,.003,.002);let ze=x(`ring`,L,.225,.1828,-.157),Be=new q({color:0xb5b3aa,roughness:.27,metalness:.82}),Ve=new q({color:2237224,roughness:.38,metalness:.63}),He=new C(1,1,t?48:100,8),Ue=He.attributes.position,We=e=>.0036+.006*((1+Math.cos(e))*.5)**2,Ge=[[.0095,-.87],[.0098,-1],[.0113,-1],[.0116,-.9],[.0116,.9],[.0113,1],[.0098,1],[.0095,.87],[.0095,-.87]];for(let e=0;e<Ue.count;e++){let t=Ue.getX(e)*Math.PI*2,[n,r]=Ge[Math.round((Ue.getY(e)+.5)*8)];Ue.setXYZ(e,Math.sin(t)*n,r*We(t),Math.cos(t)*n)}He.computeVertexNormals();let Ke=Be.clone();Ke.side=2,m(ze,He,Ke,0,0,0),g(ze,Ve,0,0,.0101,.0189,.019,.005,.0024);for(let e of[-1,1]){let t=(t,n,r)=>[e*Math.sin(t)*r,We(t)*n,r*Math.cos(t)];for(let e of[-1,1])y(ze,Be,Array.from({length:14},(n,r)=>t(.64+r*.159,e*.84,.01161)),45e-5),y(ze,Ve,Array.from({length:13},(n,r)=>t(.68+r*.136,e*Math.sin(r*.83)*.57,.01169)),66e-5),y(ze,Be,Array.from({length:13},(n,r)=>t(.68+r*.136,e*Math.sin(r*.83)*.57,.01219)),27e-5);for(let e=0;e<3;e++){let n=t(.93+.51*e,0,.0117);m(ze,new pe(.00139),Be,...n)}}let qe=await new b().loadAsync(_e+`art/leon.webp`);qe.colorSpace=f,qe.repeat.set(.434,.485),qe.offset.set(.208,.198),qe.anisotropy=4;let Je=new q({map:qe,color:0xfff9ea,bumpMap:qe,bumpScale:.0011,roughness:.38,metalness:.24,displacementMap:qe,displacementScale:66e-5}),Ye=new C(.0176,.0176,t?36:96,t?36:96),Xe=Ye.attributes.position;for(let e=0;e<Xe.count;e++){let t=Xe.getX(e),n=Xe.getY(e),r=Math.min(1,.0088/Math.hypot(t,n));Xe.setXY(e,t*r,n*r),Ye.attributes.uv.setXY(e,.5+t*r/.0176,.5+n*r/.0176)}m(ze,Ye,Je,0,0,.01264),m(ze,new te(.00884,49e-5,9,72),Be,0,0,.0128);let Ze=x(`logo`,r,-.405,.68,-.14),rt=await new Ct().loadAsync(_e+`art/visionoir.svg`);for(let e of rt.paths)for(let t of Ct.createShapes(e)){let e=new _(t,{depth:51,bevelEnabled:!0,bevelSize:3,bevelThickness:4,bevelSegments:2});e.center(),e.scale(22e-5,-22e-5,22e-5),m(Ze,e,new q({color:0xf5cba1,emissive:9528138,metalness:.25,roughness:.27}),0,0,0)}let it=x(`mirror`,e,-1.03,-.1491,-1.778);it.rotation.x=-.105;let st=new q({color:0xe1c494,metalness:.18,roughness:.43});g(it,2169890,0,0,-.035,.689,1.188,.06,.016);for(let e of[-1,1])g(it,st,e*.324,0,0,.039,1.192,.04,.008),g(it,st,0,e*.578,0,.68,.039,.041,.008),g(it,k,e*.309,0,.022,.005,1.119,.005),g(it,k,0,e*.559,.022,.619,.005,.005);let ct=bt(it,t,n),lt=x(`sponsor`,e,1.87,.52,1.344);lt.rotation.y=-Math.PI/2,g(lt,526604,0,0,0,.434,.272,.092,.012);let ut=S(512,144);ut.ctx.fillStyle=`#21232a`,ut.ctx.fillRect(0,0,512,144),ut.ctx.font=`38px monospace`,ut.ctx.fillStyle=`#f7f0e5`,ut.ctx.fillText(`CM   /   +`,136,82),g(lt,ut.material,0,.004,.049,.35,.095,.006),x(`bed`,e,-1.17,.08,.05),x(`rack`,e,1.79,.032,1.68);let dt=await yt(e,i,t,n),ft=new s(0xff4801,.22,1.15),pt=new s(601599,1.26,1.6);ft.position.set(.29,.262,-.29),pt.position.set(.12,-.35,-.1),r.add(ft,pt);let mt=x(``,L,0,0,0);g(mt,j,0,-.035,.12,1.26,.009,.009);let ht=Ot(394522,.82);ht.blending=1,m(L,new C(1.96,1.18),ht,0,-.17,-.398).renderOrder=-2,m(L,new C(2.37,1.18),ht,0,-.7446,-.015).rotation.x=-Math.PI*.5;let gt=new c(0xffeee0,0x9c9bda,1.86),_t=new de(0xffe6d6,1.27);_t.position.set(.366,1.46,-1.7),_t.castShadow=!0,_t.shadow.mapSize.set(t?1024:2048,t?1024:2048),Object.assign(_t.shadow.camera,{left:-2.75,right:2.75,top:2.25,bottom:-2.25,near:.05,far:6}),_t.shadow.camera.updateProjectionMatrix(),_t.shadow.bias=-2e-4,_t.shadow.normalBias=.003,e.add(gt,_t);let xt=S(1200,620),St=xt.ctx;St.fillStyle=`#575658`,St.fillRect(0,0,1200,620),St.font=`600 17px sans-serif`,St.fillStyle=`#f9edce`,St.textAlign=`center`;for(let e=0;e<5;e++){let t=e===4?908:122+e*174;St.fillText(e===4?`MONITOR`:`INPUT   0`+(e+1),t,509);for(let n=0;n<21;n++){let r=(n/20-.5)*4.59;St.beginPath(),St.arc(t+Math.sin(r)*(e===4?137:78),310-Math.cos(r)*(e===4?137:78),n%5==0?4:2,0,Math.PI*2),St.fill()}}St.textAlign=`left`,St.font=`bold 30px sans-serif`,St.fillText(`VOLT    /    476P`,44,68),St.font=`16px sans-serif`,St.fillText(`STEREO    •    MONITOR`,809,67),g(Ee,new q({map:xt.map,roughness:.48}),0,.0321,0,.276,5e-4,.169);for(let e of[-.143,.143])g(Ee,8542532,e,0,0,.011,.061,.192,.003);for(let e=0;e<5;e++){let t=e===4?.071:e*.04-.11;m(Ee,new te(.012,.002,8,24),e===4?k:D,t,-.002,.102);for(let e of[0,2.1,4.2])v(Ee,0xaaa183,t+Math.cos(e)*.005,-.002+Math.sin(e)*.005,.101,.0015,.002,!0)}for(let e of[-.119,.12])for(let t of[-.019,.02])v(Ee,D,e,t,.095,.002,.003,!0);for(let e=0;e<2;e++){let t=.097+e*.025;v(Ee,k,t,-.007,.106,.007,.024,!0),v(Ee,w,t,-.007,.122,.006,.016,!0)}y(L,w,[[.137,.045,.182],[.145,.027,.235],[.236,.028,.252],[.203,.025,-.05],[.181,.037,-.147],[.091,.066,-.125],[.098,.041,-.044]],.0033),Me(w,[[-.573,.044,.014],[-.691,.038,.071],[-.77,.028,.24],[-.815,-.07,.2],[-.8,-.664,.073],[-.645,-.718,.264],[-.514,-.724,.09],[-.48,-.737,-.012],[-.392,-.73,-.112],[-.25,-.725,-.165]],.0038),y(L,w,[[-.454,.032,.003],[-.291,.031,.065],[-.236,.043,-.043],[-.167,.05,.034],[-.128,.045,.042]],.003);for(let e of[-1,1]){let t=x(``,L,e<0?-.131:.105,-.723,e<0?-.165:-.191);g(t,w,0,0,0,.248,.041,.067,.013);for(let n=0;n<4;n++)v(t,D,(n-1.5)*.056,.022,0,.019,.003),n%2&&g(t,n===1&&e>0?0xe7e3dd:D,(n-1.5)*.056,.045,0,.029,.045,.031,.005);v(t,ee,.113,.024,0,.003,.003)}let wt=new N({color:new E(.48,2.8,9.3)}),Tt=[[-.88,.124,-.359],[-.28,.176,-.352],[.62,.31,-.354],[1.12,.47,-.35],[1.01,.739,-.353],[.48,1.26,-.357]];y(mt,5526106,Tt,.0011);let Et=new G(Tt.map(e=>new M(...e)));for(let e=0;e<=67;e++){let t=Et.getPointAt(e/67);v(mt,wt,t.x,t.y,t.z,.004,.006,!0)}y(F,w,[[.016,-.099,.129],[.022,-.05,.139],[.011,-.014,.14],[0,.01,.139]],.0033);let Dt=x(``,F,0,.01,.14);Dt.rotation.x=-.64,v(Dt,w,0,0,0,.014,.025),v(Dt,d(0xffb03f),0,.013,0,.011,.002);function Ot(e,t){let n=S(128,128),r=n.ctx,i=r.createRadialGradient(64,64,0,64,64,64);for(let[e,t]of[[0,1],[.12,.84],[.36,.41],[.7,.095],[1,0]])i.addColorStop(e,`rgba(255,255,255,`+t+`)`);r.fillStyle=i,r.fillRect(0,0,128,128);let a=n.material;return a.color.setHex(e),a.transparent=!0,a.depthWrite=!1,a.blending=2,a.opacity=t,a.toneMapped=!1,a.userData.spill=!0,a}let kt=Ot(0xff5707,.84),At=Ot(335097,.97);kt.blending=At.blending=1,m(F,new C(.63,.43),kt,-.032,.073,-.066),m(mt,new C(1.62,1.61),At,.061,-.29,-.396),m(mt,new C(1.26,.53),At,.01,-.743,-.123).rotation.x=-Math.PI*.5;let jt=S(224,256),Mt=jt.ctx;for(let e=0;e<256;e++){let t=e/255,n=108-88*t,r=Mt.createLinearGradient(112-n,0,112+n,0);for(let[e,n]of[[0,0],[.12,.43],[.37,.93],[.5,1],[.63,.93],[.88,.43],[1,0]])r.addColorStop(e,`rgba(255,255,255,`+n*Math.min(1,t*1.7,(1-t)*9)+`)`);Mt.fillStyle=r,Mt.fillRect(0,e,224,1)}Object.assign(jt.material,{transparent:!0,depthWrite:!1,toneMapped:!1}),jt.material.color.setHex(0xff6902),jt.material.userData.spill=!0,m(F,new C(.402,.37),jt.material,-.019,.143,-.064).renderOrder=1;let Nt=Ot(3317503,.86),Pt=[];for(let e=0;e<=67;e++){let t=Et.getPointAt(e/67);Pt.push(new C(.038,.038).translate(t.x,t.y,t.z+.004))}m(mt,ne(Pt),Nt,0,0,0),Pt.forEach(e=>e.dispose());for(let e of[-.588,.588])g(x(``,L,e,.178,-.219),2105641,0,0,0,.234,.022,.205,.004);let Ft=S(1e3,470),It=Ft.ctx;It.fillStyle=`#beb8a8`,It.fillRect(0,0,1e3,470),It.fillStyle=`#232329`,It.fillRect(0,326,1e3,148),It.font=`bold 57px monospace`,It.fillText(`ETNA SONICA`,42,82),It.font=`38px monospace`,It.fillText(`DATA SISMIC   #01`,533,84),It.fillStyle=`#ece4d3`,It.font=`32px monospace`,It.fillText(`A     /     MATTEO NASINI`,33,404),g($,new q({map:Ft.map,roughness:.37}),0,1e-4,.0104,.102,.056,6e-4);for(let e of[-1,1]){m($,new te(.013,.0013,6,40),w,.024*e,0,.0127);for(let t=0;t<8;t++)g($,D,.024*e+Math.cos(t*.785)*.009,Math.sin(t*.785)*.009,.013,.003,.003,9e-4);for(let t of[-.046,.046])v($,w,t,.026*e,.011,.002,.002,!0)}let Lt=S(1e3,470),Rt=Lt.ctx;Rt.fillStyle=`#25242a`,Rt.fillRect(0,0,1e3,470),Rt.fillStyle=`#d5cec2`,Rt.fillRect(18,16,964,296),Rt.fillStyle=`#17181d`,Rt.font=`600 55px monospace`,Rt.fillText(`B`,46,80),Rt.textAlign=`center`,Rt.fillText(`3   1   4   2`,500,82),Rt.fillStyle=`#efe8d4`,Rt.font=`36px monospace`,Rt.fillText(`ETNA SONICA   /   01`,500,412);let zt=new q({map:Lt.map,roughness:.42});m($,new C(.102,.056),zt,0,0,-.0103).rotation.y=Math.PI;for(let e of[-1,1]){let t=e*.024;v($,w,t,0,-.011,.0135,.001,!0),v($,k,t,0,-.012,.007,.001,!0),v($,w,t,0,-.013,.0035,.001,!0);for(let e=0;e<6;e++){let n=e*Math.PI/3;g($,0xeee9dd,t+.005*Math.cos(n),.005*Math.sin(n),-.013,.0016,.0016,.001).rotation.z=n}m($,new te(.013,7e-4,6,36),D,t,0,-.012);for(let e of[-.03,.03])v($,D,t*1.97,e,-.009,.0018,.002,!0)}g($,w,0,0,-.011,.016,.009,.002,.001);for(let e=-2;e<=2;e++)g($,0xdbd6c6,e*.003,0,-.0121,38e-5,.004,2e-4);let Bt=S(1120,146),Vt=Bt.ctx;Vt.fillStyle=`#10141c`,Vt.fillRect(0,0,1120,146);for(let e=0;e<8;e++){Vt.fillStyle=[`#b8e4d8`,`#a6c8fe`,`#e7986c`][e%3],Vt.fillRect(11+136*e,12,124,10),Vt.font=`24px monospace`,Vt.fillText([`Kick`,`Bass`,`Tape`,`Air`,`Chord`,`LFO`,`Verb`,`Main`][e],18+136*e,56);for(let t=0;t<36;t++)Vt.fillRect(14+e*136+t*3,96,2,Math.sin(t*t*.34+e)*25)}g(ke,Bt.material,0,.029,-.094,.268,.002,.041);for(let e=0;e<8;e++){for(let t of[-1,1])g(ke,e%4==0?0xc5c7aa:D,(e-3.5)*.032,.029,t<0?-.065:.148,.028,.004,.006,.001);for(let t=0;t<2;t++)g(ke,D,.147+t*.023,.029,.117-e*.025,.016,.004,.016,.004)}let Ht=S(128,128),Ut=Ht.ctx.createRadialGradient(64,64,1,64,64,64);Ut.addColorStop(0,`#000e`),Ut.addColorStop(1,`#0000`),Ht.ctx.fillStyle=Ut,Ht.ctx.fillRect(0,0,128,128),Ht.material.transparent=!0,Ht.material.depthWrite=!1,Ht.material.userData.spill=!0;for(let[e,t,n,r]of[[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51],[-.09,.24,.21,.08]])m(L,new C(n,r),Ht.material,e,.021,t).rotation.x=-1.57;for(let[e,t]of[[-.131,-.165],[.105,-.191]])m(L,new C(.505,.181),Ht.material,e,-.744,t).rotation.x=-Math.PI*.5;let Wt=m(L,new C(.048,.04),Ht.material,.225,.1728,-.157);Wt.rotation.x=-Math.PI*.5;for(let[e,t,n,r]of[[-.302,-.211,.192,.226],[-.153,-.211,.192,.226],[.015,-.132,.081,.047]])m(L,new C(n,r),Ht.material,e,.17286,t).rotation.x=-Math.PI*.5;let Gt=new Set([...Object.values(i),...je.moving,...Ie.moving,...Ne.map(e=>e.pivot),Fe.wire,W,Re,...ye,...De,...Oe,...Q,...ie,mt]),Kt=new Map;r.updateMatrixWorld(!0),r.traverse(e=>{if(e instanceof Y&&e.material.userData?.spill&&e.layers.set(1),!(e instanceof Y)||Gt.has(e)||Array.isArray(e.material)||e.material.transparent)return;let t=e.parent;for(;t!==r&&!Gt.has(t);)t=t.parent;Kt.has(t)||Kt.set(t,new Map);let n=Kt.get(t);n.has(e.material)||n.set(e.material,[]),n.get(e.material).push(e)}),Kt.forEach((e,t)=>e.forEach((e,n)=>{if(e.length<2)return;let r=t.matrixWorld.clone().invert(),i=e.map(e=>{let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();return t.applyMatrix4(r.clone().multiply(e.matrixWorld)),t}),a=ne(i);if(a){m(t,a,n,0,0,0);for(let t of e)t.removeFromParent(),t.geometry.dispose();i.forEach(e=>e.dispose())}})),r.traverse(e=>{e instanceof Y&&!e.material.transparent&&(e.castShadow=!0,e.receiveShadow=!0)});let qt=!1,Jt=!1,Yt=!1,Xt=0,Zt=0,Qt=0,$t=``,en=-1,tn=0,nn=!1,rn=0,an=0,on=.62;function sn(e,t){e===`note`&&t!==void 0&&(oe=t,se=performance.now()+165),(e===`desk`||e===`key`)&&(Jt=!Jt,!Jt&&$t===`mouse`&&($t=``)),e===`mouse`&&(Jt=!0),(e===`lamp`||e===`bed`)&&(qt=!qt),e===`mic`&&(Xt=t===void 0?Xt>.5?0:1:V.clamp(t,0,1)),e===`phone`&&(Yt=!Yt,Re.material=l(Yt?j:w)),e===`buds`&&(nn=!nn),e===`tape`&&(rn+=Math.PI),e===`ring`&&(an+=Math.PI/3),e===`volt`&&t!==void 0&&(on=t),e===`push`&&t&&(en=t-1,tn=performance.now()+240),[`ath`,`aiaiai`,`mouse`].includes(e)&&($t=$t===e?``:e),(e===`mac`||e===`monitor`)&&(ue.emissiveIntensity=1.22,fe.emissiveIntensity=1.22)}let cn=new p,ln=new ae,un=(e,t,r)=>n?t:V.damp(e,t,9,r);function dn(e,t,r){let a=performance.now(),o=ge()&&!n;!n&&r&&(Ze.rotation.y+=e*.46),mt.visible=!qt,gt.intensity=un(gt.intensity,qt?.56:1.86,e),_t.intensity=qt?.28:1.27,R.light.value=un(R.light.value,qt?.16:1,e),jt.material.opacity=.88*R.light.value,kt.opacity=qt?.37:.89,ft.intensity=qt?.22:.51,pt.intensity=qt?.35:2.52,ie.forEach((t,n)=>t.position.y=un(t.position.y,n===oe&&a<se?-.0038:0,e)),H.rotation.y=un(H.rotation.y,$t===`mouse`?.74:0,e),!n&&!$t&&H.position.y<.011&&(H.rotation.y=0);let s=$t===`mouse`&&(n||z.position.z>.433);H.position.y=un(H.position.y,s?.072:.01,e),z.position.z=un(z.position.z,Jt||H.position.y>.016?.45:.16,e),Zt=un(Zt,Xt,e),Math.abs(Zt-Xt)<1e-4&&(Zt=Xt),je.pose(Zt),Qt=un(Qt,+!!nn,e),Ie.pose(Qt),$.rotation.y=un($.rotation.y,rn,e),ze.rotation.y=un(ze.rotation.y,an,e);for(let t of Ne){let{id:r,pivot:a,progress:o}=t,s=+($t===r);if(s===o)continue;let c=t.progress=n?s:o+Math.sign(s-o)*Math.min(Math.abs(s-o),e*1.12);i[r].userData.progress=c;let l=(e,t)=>V.smoothstep(c,e,t),u=r===`aiaiai`,d=l(u?.42:0,u?.92:.69),f=l(u?.18:.44,u?.54:.89);a.position.set(u?-.091*l(0,.22)+.121*l(.66,1):.016*l(.69,1),.167*f,.327*d),a.rotation.set(.98*l(.68,1),-.74*l(.72,1),-.12*l(.74,1),`YXZ`),u&&Fe.update()}ye.forEach(e=>e.scale.z=o?1+Math.sin(a*.041)*.048:1),De.forEach(e=>e.rotation.y=on*-4.7),Oe.forEach((e,t)=>e.visible=t<on*(o?7+Math.sin(a*.01):8)),Q.forEach((e,t)=>{let n=t===en&&a<tn;e.position.y=n?.026:.029,e.material=n?P:Ae[t%7==0?2:t%3==0?3:0]}),cn.setFromProjectionMatrix(ln.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse)),(cn.intersectsObject(me)||cn.intersectsObject(he))&&Z(),ct(e,t),dt(e,t,qt)}return{targets:i,tick:dn,act:sn,armPosition:()=>Xt,engaged:e=>e===`buds`?nn:e===`mic`?Xt>.5:e===`desk`?Jt:$t===e,putDown:e=>{($t===`aiaiai`||$t===`ath`)&&$t!==e&&($t=``)},revealTray:()=>{Jt=!0}}}async function Tt(e,t,n){let r=matchMedia(`(prefers-reduced-motion: reduce)`).matches,i=innerWidth<800,a=1,o=!1,s=!1,c=document.createElement(`canvas`),l=c.getContext(`webgl2`,{antialias:!i,powerPreference:`high-performance`});if(!l)throw Error(t.error);let u=new D({canvas:c,context:l}),d=new he,f=new fe(56,1,.012,16);f.layers.enable(1),u.toneMapping=6,u.toneMappingExposure=.97;let p,m=u.domElement,h=e.querySelector(`#world`),g=e.querySelector(`#tags`),_=e.querySelector(`#controls`),v;function b(){let e=new z(u),t=new Ye;v?.dispose(),v=e.fromScene(t,.055),d.environment=v.texture,d.environmentIntensity=.34,t.dispose(),e.dispose()}b(),u.shadowMap.enabled=!i,u.shadowMap.type=1;let{targets:x,act:S,tick:C,revealTray:w,armPosition:T,engaged:O,putDown:k}=await wt(d,i,r);h.append(m),d.background=new E(2630964);let A=document.createElement(`span`);A.id=`tip`,A.role=`status`,e.append(A);let ee=0;function j(e){clearTimeout(ee),A.textContent=e,ee=window.setTimeout(()=>A.textContent=``,4500)}let N=(e,t,n)=>new M(e,t,n),P=N(.2,.52,0),F=N(1.63,.24,0),te=F.clone(),I=!1,L=!1,R=`home`,B=0,H=0,U=``,W=1,G=new Set,ne=new y;function re(e){return x[e].getWorldPosition(new M)}let ie={ring:.085,tape:.26,volt:.58,push:.65,phone:.33,mac:.65,monitor:.89,mouse:.29,key:.64,adam:.67,logo:.57},ae=N(.58,.68,0),K=!1;function q(e){let t=re(e),n=e===`aiaiai`,r=x[e].userData.progress||0,i=V.smoothstep(r,.13,.95);F.set(t.x-.327*i,t.y+.229*i,t.z+(n?.03:.016)*i),P.copy(F).add(N(-(f.aspect<1?.328:.273),.151-.118*i,(n?.113:.067)-.206*i))}function oe(e){K=!r&&L&&f.position.z>.4&&[`ring`,`mouse`,`tape`].includes(e),U=e,L=!1,R=e,Oe();let t=re(e);if(e===`mic`&&t.add(N(-.067,.515,-.247)),(e===`mouse`||e===`key`)&&(w(),t.x=e===`mouse`?1.085:1.1),e===`desk`||e===`lamp`)X(),e===`desk`&&(F.y=0);else{if(e===`mirror`)P.set(-1.03,.22,f.aspect<1?-.53:-.33);else if(e===`mic`)P.set(f.aspect<1?.49:.856,.794,-.129);else if(e===`buds`)t.y+=.012,P.copy(t).add(N(f.aspect<1?-.118:-.085,.057,-.018));else if(e===`ath`||e===`aiaiai`)q(e);else if(e===`bag`)P.set(-.29,.19,-.99);else if(e===`bed`)P.set(.37,.71,.31);else if(e===`sponsor`||e===`rack`)P.set(.73,.56,1.23);else{let n=(ie[e]||.6)*(f.aspect<1?1.18:1);P.copy(t).add(N(-n*.84,n*([`push`,`volt`,`key`,`mouse`,`phone`].includes(e)?.96:.38),-.13*n))}e!==`ath`&&e!==`aiaiai`&&F.copy(t),Ce()}}function X(){K=!1,L=!1,U=``,R=`home`,Oe();let e=f.aspect*Math.tan(f.fov*Math.PI/360),t=V.clamp(1.21-.841/e,-1.31,.058);P.set(t,.445,-.022),F.set(1.6,f.aspect<1?.16:.249,0),Ce()}function ce(){if(K=!1,!L){let e=f.getWorldDirection(N(0,0,0));B=Math.atan2(e.z,e.x),H=Math.asin(e.y),P.copy(f.position),L=!0,R=`free`,U=``,Ce()}}function le(e,t){let n=document.createElement(`button`);return n.textContent=e,n.onclick=t,_.append(n),n}le(`⌂`,X).setAttribute(`aria-label`,t.home);let ue=le(t.free,()=>{L?X():(ce(),j(t.drag))}),de=[`home`,`mac`,`push`,`ring`,`tape`,`logo`,`bag`,`mirror`],Z=document.createElement(`div`);Z.id=`scroll`,Z.tabIndex=0,Z.setAttribute(`aria-label`,t.guide),e.append(Z);for(let e of de){let r=document.createElement(`button`);r.textContent=e===`home`?t.home:t[be[e]]||be[e],r.onclick=()=>e===`home`?pe(0):n(e),Z.append(r)}function pe(e){let t=de[e];e===0?X():oe(t),R=`guide`,Ce()}Z.onscroll=()=>{R===`guide`&&pe(Math.min(de.length-1,Math.round(Z.scrollTop/Z.clientHeight)))};let me=le(t.guide,()=>{R===`guide`?X():(pe(0),Z.scrollTop=0,Z.focus(),j(t.guideStart+` ↓`))}),ge=le(i?t.light:t.fine,async()=>{if(!o){o=!0,ge.disabled=!0;try{i=!i,u.shadowMap.enabled=!i,u.shadowMap.needsUpdate=!0,d.traverse(e=>{e instanceof Y&&(e.material.needsUpdate=!0)}),ge.textContent=i?t.light:t.fine,$()}catch{j(t.error)}finally{o=!1,ge.disabled=!1}}}),_e=le(`⚙`,()=>n(`settings`));_e.setAttribute(`aria-label`,t.settings);let xe=document.createElement(`div`);xe.id=`dpad`,e.append(xe);for(let[e,t]of[[`w`,`↑`],[`a`,`←`],[`s`,`↓`],[`d`,`→`]]){let n=document.createElement(`button`);n.textContent=t,n.onpointerdown=t=>{n.setPointerCapture(t.pointerId),G.add(e)},n.onlostpointercapture=()=>G.delete(e),xe.append(n)}function Ce(){Z.hidden=R!==`guide`,xe.hidden=!L,ue.setAttribute(`aria-pressed`,String(L)),me.setAttribute(`aria-pressed`,String(R===`guide`))}let we=!1,Te=null;function De(e){we&&e.beta!==null&&e.gamma!==null&&L&&(Te||=[e.gamma,e.beta,B,H],B=Te[2]+V.clamp((e.gamma-Te[0])*.012,-1.2,1.2),H=Te[3]-V.clamp((e.beta-Te[1])*.012,-.86,.86))}function Oe(){Te=null,we=!1,window.removeEventListener(`deviceorientation`,De)}async function ke(){if(we)return Oe(),!1;try{if(!isSecureContext||!window.DeviceOrientationEvent)throw Error();let e=DeviceOrientationEvent;if(e.requestPermission&&await e.requestPermission()!==`granted`)throw Error();return ce(),Te=null,we=!0,window.addEventListener(`deviceorientation`,De),setTimeout(()=>{!Te&&we&&(Oe(),j(t.motionFail))},2300),!0}catch{return j(t.motionFail),!1}}function Q(n){e.classList.toggle(`clean`,n),n?(A.textContent=``,m.tabIndex=0,m.setAttribute(`aria-label`,t.hideUi),m.focus({preventScroll:!0})):(m.removeAttribute(`tabindex`),m.removeAttribute(`aria-label`),e.open&&_e.focus({preventScroll:!0}))}e.addEventListener(`cancel`,t=>{e.classList.contains(`clean`)&&(t.preventDefault(),Q(!1))}),e.addEventListener(`close`,()=>Q(!1));let Ae=[`mac`,`push`,`monitor`,`mic`,`tape`,`logo`,`mirror`,`sponsor`,`bag`,`bed`,`adam`,`ring`],je=Ae.map(e=>{let n=document.createElement(`button`);return n.type=`button`,n.dataset.id=e,n.title=t[be[e]]||be[e],n.setAttribute(`aria-label`,n.title),n.textContent=e===`mirror`?`◈`:e===`logo`?`↗`:`+`,n.onclick=()=>Me(e),g.append(n),n});function Me(e){e===`logo`?window.open(ve,`_blank`,`noopener,noreferrer`):n(e)}let Ne;m.onpointerdown=e=>{m.setPointerCapture(e.pointerId),Ne={x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,drag:!1}},m.onpointermove=e=>{if(Ne&&(Math.hypot(e.clientX-Ne.x,e.clientY-Ne.y)>5&&(Ne.drag=!0),Ne.drag)){ce();let t=se(e.clientX-Ne.px,e.clientY-Ne.py,W);B+=t.yaw,H=V.clamp(H+t.pitch,-1.19,1.19),Ne.px=e.clientX,Ne.py=e.clientY}},m.onpointercancel=m.onlostpointercapture=()=>Ne=void 0,m.onpointerup=t=>{if(!Ne||Ne.drag){Ne=void 0;return}if(Ne=void 0,e.classList.contains(`clean`)){Q(!1);return}ne.setFromCamera(new J(t.clientX/innerWidth*2-1,1-t.clientY/innerHeight*2),f);let n=ne.intersectObjects(d.children,!0)[0];if(!n)return;let r=n.object;if(r.userData.note!==void 0){let e=r.userData.note;S(`note`,e),Se(e)}else if(r.userData.pad){let e=r.userData.pad;S(`push`,e),ye(e),window.dispatchEvent(new CustomEvent(`cm:pad`,{detail:e}))}else{for(;r&&!r.userData.id;)r=r.parent;r&&Me(r.userData.id)}};let Pe=[`w`,`a`,`s`,`d`,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`,`q`,`e`];e.onkeydown=t=>{if(I)return;let n=t.key.toLowerCase(),r=e.classList.contains(`clean`);!t.altKey&&!t.ctrlKey&&!t.metaKey&&(t.code===`KeyH`||r&&(t.code===`Enter`||t.code===`Space`))?(t.preventDefault(),t.repeat||Q(!r)):Pe.includes(n)&&R!==`guide`&&(t.preventDefault(),ce(),G.add(n))},window.addEventListener(`keyup`,e=>G.delete(e.key.toLowerCase())),window.addEventListener(`blur`,()=>G.clear());let Fe=!1,Ie=0,Le=0,Re=0;function $(){f.aspect=innerWidth/innerHeight,f.fov=f.aspect<1?74:55,f.updateProjectionMatrix(),a=Math.min(i?1:1.55,devicePixelRatio),u.setPixelRatio(a),u.setSize(innerWidth,innerHeight,!1),i||(p??=Je(u,d,f),p.resize(a)),R===`home`&&X()}let ze=N(0,0,0);function Be(e){if(!Fe||document.hidden||s)return;let t=e-Le,n=Math.min(.06,t*.001||.016);if(Le=e,t>39&&t<300?Re++:Re=Math.max(0,Re-1),Re>16&&a>.69&&(a=Math.max(.65,a*.82),u.setPixelRatio(a),i||p?.resize(a),Re=0),L){let e=(e,t)=>Number(G.has(e)||!!t&&G.has(t)),t=e(`w`,`arrowup`)-e(`s`,`arrowdown`),r=e(`d`)-e(`a`);if(B+=n*1.6*(e(`arrowright`)-e(`arrowleft`)),H=V.clamp(H+n*(e(`e`)-e(`q`)),-1.19,1.19),t||r){let e=n/Math.hypot(t,r);P.z=V.clamp(P.z+e*(Math.sin(B)*t+Math.cos(B)*r),-1.58,1.5);let i=Math.abs(P.z)<.83?1.31:1.59,a=Math.max(i,P.x-2*n);P.x=V.clamp(P.x+e*(Math.cos(B)*t-Math.sin(B)*r),-1.64,a);let o=P.x<-.8&&Math.abs(P.z)<.8?.64:.51;P.y=V.damp(P.y,o,10,n)}F.copy(P).add(N(Math.cos(B)*Math.cos(H),Math.sin(H),Math.sin(B)*Math.cos(H)))}k(U),(U===`ath`||U===`aiaiai`)&&q(U),K&&f.position.distanceToSquared(ae)<.0025&&(K=!1);let o=r?1:1-Math.exp(-n*(L?24:I?8:K?11:6));f.position.lerp(K?ae:P,o),te.lerp(F,L?1:o),f.lookAt(te),f.updateMatrixWorld();let c=e=>(x[e].getWorldPosition(ze),e===`mic`&&(ze.y+=.46,ze.z+=.1),ze.project(f)),l=c(`logo`);C(n,f,l.z<1&&Math.abs(l.x)<1&&Math.abs(l.y)<1);let m=[];je.forEach((e,t)=>{let n=Ae[t],r=c(n),i=(r.x*.5+.5)*innerWidth,a=(.5-r.y*.5)*innerHeight;e.hidden=R===`guide`||r.z>1||r.z<0||i<26||i>innerWidth-26||a<85||a>innerHeight-106||m.some(([e,t])=>Math.hypot(i-e,a-t)<56)||U!==``&&U!==n,e.hidden||(m.push([i,a]),e.style.left=i+`px`,e.style.top=(n===`logo`?a+34:a)+`px`)}),We?.draw(n,d.environment),!i&&p?p.render():u.render(d,f),Ie=requestAnimationFrame(Be)}async function Ve(){if(!e.open||s||r)return;K=!1,I=!0,Oe(),L=!1,G.clear(),e.classList.add(`through`);let t=re(`mirror`),n=N(-1.03,.17,-.94);F.copy(t),P.copy(n),await new Promise(e=>setTimeout(e,480)),P.copy(t).add(N(0,.006,.052)),await new Promise(e=>setTimeout(e,720)),I=!1,e.classList.remove(`through`),oe(`mirror`)}function He(){Fe=!1,cancelAnimationFrame(Ie),G.clear(),Oe()}function Ue(){Fe||s||document.hidden||!e.open||(Fe=!0,$(),Le=performance.now(),Ie=requestAnimationFrame(Be))}let We;function Ge(e,t){let n=Ee(u,x[e],t,r);return We=n,{...n,close:()=>{We===n&&(We=void 0)}}}let Ke=()=>{document.hidden||document.querySelector(`#computer[open],#game[open]`)?He():Ue()};return document.addEventListener(`visibilitychange`,Ke),m.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),s=!0,Q(!1),He(),j(t.lost)}),m.addEventListener(`webglcontextrestored`,()=>{b(),s=!1,A.textContent=``,Ke()}),window.addEventListener(`resize`,$),$(),X(),f.position.copy(P),te.copy(F),{resume:Ue,pause:He,armPosition:T,engaged:O,cross:Ve,clean:Q,focus:oe,inspect:Ge,act:S,motion:ke,calibrate:()=>{Te=null},hasMotion:()=>we,light:()=>i,speed:e=>W=e,home:X}}export{Tt as createRoom};