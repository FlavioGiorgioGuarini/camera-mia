import{A as e,B as t,C as n,Ct as r,Dt as i,E as a,Et as o,F as s,Ft as c,Gt as l,Ht as u,K as d,Lt as f,M as p,N as m,Nt as h,O as g,P as _,Pt as v,Rt as y,S as b,St as x,Tt as S,Ut as C,Vt as w,Wt as T,Yt as E,_ as D,_t as O,a as k,at as A,b as ee,c as j,cn as M,ct as N,d as P,dn as F,dt as I,en as te,f as L,h as R,i as z,in as B,jt as V,k as H,ln as U,lt as ne,m as W,mt as G,n as re,nn as ie,nt as K,on as ae,ot as q,p as J,pn as oe,sn as se,st as ce,t as le,tn as ue,u as de,un as Y,ut as fe,v as pe,w as me,wt as he,x as ge,xt as _e,zt as X}from"./look.5RAFG19n.js";import{_ as ve,a as ye,d as be,f as xe,h as Se,i as Ce,m as we,n as Te,r as Ee,u as De,v as Oe}from"./_...lang_.astro_astro_type_script_index_0_lang.40lZRC4o.js";import{t as ke}from"./RoundedBoxGeometry.DtkDzM0B.js";import{n as Ae,t as je}from"./display-state.Cx78rjri.js";function Me(e,t,n,r){let i=t.userData.id,a=i===`mic`,o=i===`ring`,c=i===`buds`,l=i===`ath`||i===`aiaiai`,u=new w,d=new m,f=new S(33,1.58,.003,a?4:1),p=(t.getObjectByName(`headset`)??t).clone();p.position.set(a?.18:0,a?-.264:c?-.009:l?-.004:0,l?.037:0),p.rotation.set(0,0,0),d.add(p);let h=[];if(a){let e=(n,r)=>{n!==t&&n instanceof m&&h.push([n,r]),n.children.forEach((t,n)=>e(t,r.children[n]))};e(t,p)}let g=new me(0xffe6c6,2.4),_=new me(0x9abaff,3.8);g.position.set(-1,1,1.5),_.position.set(2,.5,-1),u.add(d,g,_,new s(0xfaf4f0,5463939,1.06)),u.background=new D(856087),f.position.z=a?1.84:o?.062:c?.127:l?.397:.182;let v=document.createElement(`canvas`),y=v.getContext(`2d`,{alpha:!1});v.width=790,v.height=500,v.className=`inspect3d`,v.setAttribute(`aria-label`,n),v.setAttribute(`role`,`img`);let b=l?1.19:c?.39:.129,x=b,C=l?-.72:0,T=!0;d.rotation.order=`YXZ`,d.rotation.x=x,d.rotation.y=C;let E,O=0,k=0;v.onpointerdown=e=>{E===void 0&&(E=e.pointerId,v.setPointerCapture(E),O=e.clientX,k=e.clientY)},v.onpointermove=e=>{e.pointerId===E&&(C+=(e.clientX-O)*.019,x=A.clamp(x+(e.clientY-k)*.016,-1.47,1.47),O=e.clientX,k=e.clientY,T=!0)},v.onlostpointercapture=v.onpointercancel=e=>{E===e.pointerId&&(E=void 0)};let ee=new F;function j(t,n){for(let[e,t]of h)e.quaternion.equals(t.quaternion)||(t.quaternion.copy(e.quaternion),T=!0);if(!T&&u.environment===n)return;u.environment=n;let i=r||E!==void 0?1:1-Math.exp(-t*12);d.rotation.y+=(C-d.rotation.y)*i,d.rotation.x+=(x-d.rotation.x)*i,T=Math.abs(C-d.rotation.y)+Math.abs(x-d.rotation.x)>5e-4;let a=e.domElement,o=e.getPixelRatio(),s=Math.min(a.width,Math.floor(a.height*1.58),790),c=Math.floor(s/1.58);e.getViewport(ee);try{e.setViewport(0,0,s/o,c/o),e.setScissor(0,0,s/o,c/o),e.setScissorTest(!0),e.render(u,f),y.drawImage(a,0,a.height-c,s,c,0,0,790,500)}finally{e.setScissorTest(!1),e.setViewport(ee)}}return{canvas:v,draw:j,rotate:e=>{if(l||c||a){C+=Math.PI/3,x=b,T=!0;return}let t=e*(o?Math.PI/3:Math.PI);C=t+Math.round((C-t)/(2*Math.PI))*2*Math.PI,x=o?.18:.104,T=!0}}}var Ne={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},Pe=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},Fe=new r(-1,1,1,-1,0,1),Ie=new class extends L{constructor(){super(),this.setAttribute(`position`,new e([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new e([0,2,0,0,2,0],2))}},Le=class{constructor(e){this._mesh=new N(Ie,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Fe)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},Re=class extends Pe{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof u?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ae.clone(e.uniforms),this.material=new u({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Le(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},ze=class extends Pe{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},Be=class extends Pe{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},Ve=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new U);this._width=n.width,this._height=n.height,t=new oe(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:_}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Re(Ne),this.copyPass.material.blending=0,this.timer=new ue}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}ze!==void 0&&(r instanceof ze?n=!0:r instanceof Be&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new U);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},Z=class extends Pe{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new D}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},He={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:`x`,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new U},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new ce},cameraProjectionMatrixInverse:{value:new ce},cameraWorldMatrix:{value:new ce},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new Y(-1,-1,-1)},sceneBoxMax:{value:new Y(1,1,1)}},vertexShader:`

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
		}`},Ue={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},We={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function Ge(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=Ke(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new Y(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new ge(i,t,t);return a.wrapS=f,a.wrapT=f,a.needsUpdate=!0,a}function Ke(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var qe={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:Je(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new U},cameraProjectionMatrixInverse:{value:new ce},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function Je(e,t,n){let r=Ye(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function Ye(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new Y(Math.cos(a),Math.sin(a),o))}return r}var Xe=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,A=v-w+2*d,ee=g-1+3*d,j=_-1+3*d,M=v-1+3*d,N=c&255,P=l&255,F=u&255,I=this.perm[N+this.perm[P+this.perm[F]]]%12,te=this.perm[N+y+this.perm[P+b+this.perm[F+x]]]%12,L=this.perm[N+S+this.perm[P+C+this.perm[F+w]]]%12,R=this.perm[N+1+this.perm[P+1+this.perm[F+1]]]%12,z=.6-g*g-_*_-v*v;z<0?r=0:(z*=z,r=z*z*this._dot3(this.grad3[I],g,_,v));let B=.6-T*T-E*E-D*D;B<0?i=0:(B*=B,i=B*B*this._dot3(this.grad3[te],T,E,D));let V=.6-O*O-k*k-A*A;V<0?a=0:(V*=V,a=V*V*this._dot3(this.grad3[L],O,k,A));let H=.6-ee*ee-j*j-M*M;return H<0?o=0:(H*=H,o=H*H*this._dot3(this.grad3[R],ee,j,M)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,A=T>E?8:0,ee=w>D?4:0,j=T>D?2:0,M=+(E>D),N=O+k+A+ee+j+M,P=+(a[N][0]>=3),F=+(a[N][1]>=3),I=+(a[N][2]>=3),te=+(a[N][3]>=3),L=+(a[N][0]>=2),R=+(a[N][1]>=2),z=+(a[N][2]>=2),B=+(a[N][3]>=2),V=+(a[N][0]>=1),H=+(a[N][1]>=1),U=+(a[N][2]>=1),ne=+(a[N][3]>=1),W=w-P+c,G=T-F+c,re=E-I+c,ie=D-te+c,K=w-L+2*c,ae=T-R+2*c,q=E-z+2*c,J=D-B+2*c,oe=w-V+3*c,se=T-H+3*c,ce=E-U+3*c,le=D-ne+3*c,ue=w-1+4*c,de=T-1+4*c,Y=E-1+4*c,fe=D-1+4*c,pe=h&255,me=g&255,he=_&255,ge=v&255,_e=o[pe+o[me+o[he+o[ge]]]]%32,X=o[pe+P+o[me+F+o[he+I+o[ge+te]]]]%32,ve=o[pe+L+o[me+R+o[he+z+o[ge+B]]]]%32,ye=o[pe+V+o[me+H+o[he+U+o[ge+ne]]]]%32,be=o[pe+1+o[me+1+o[he+1+o[ge+1]]]]%32,xe=.6-w*w-T*T-E*E-D*D;xe<0?l=0:(xe*=xe,l=xe*xe*this._dot4(i[_e],w,T,E,D));let Se=.6-W*W-G*G-re*re-ie*ie;Se<0?u=0:(Se*=Se,u=Se*Se*this._dot4(i[X],W,G,re,ie));let Ce=.6-K*K-ae*ae-q*q-J*J;Ce<0?d=0:(Ce*=Ce,d=Ce*Ce*this._dot4(i[ve],K,ae,q,J));let we=.6-oe*oe-se*se-ce*ce-le*le;we<0?f=0:(we*=we,f=we*we*this._dot4(i[ye],oe,se,ce,le));let Te=.6-ue*ue-de*de-Y*Y-fe*fe;return Te<0?p=0:(Te*=Te,p=Te*Te*this._dot4(i[be],ue,de,Y,fe)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},Ze=class e extends Pe{constructor(e,t,n=512,r=512,i,a,o){super(),this.width=n,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Ge(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new oe(this.width,this.height,{type:_}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new u({defines:Object.assign({},He.defines),uniforms:ae.clone(He.uniforms),vertexShader:He.vertexShader,fragmentShader:He.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new I,this.normalMaterial.blending=0,this.pdMaterial=new u({defines:Object.assign({},qe.defines),uniforms:ae.clone(qe.uniforms),vertexShader:qe.vertexShader,fragmentShader:qe.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new u({defines:Object.assign({},Ue.defines),uniforms:ae.clone(Ue.uniforms),vertexShader:Ue.vertexShader,fragmentShader:Ue.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new u({uniforms:ae.clone(Ne.uniforms),vertexShader:Ne.vertexShader,fragmentShader:Ne.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new u({uniforms:ae.clone(We.uniforms),vertexShader:We.vertexShader,fragmentShader:We.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new Le(null),this._originalClearColor=new D,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e===void 0?(this.depthTexture=new n,this.depthTexture.format=b,this.depthTexture.type=M,this.normalRenderTarget=new oe(this.width,this.height,{minFilter:O,magFilter:O,type:_,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0):(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1);let r=+!!this.normalTexture,i=this.depthTexture===this.normalTexture?`w`:`x`;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=r,this.gtaoMaterial.defines.DEPTH_SWIZZLING=i,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=r,this.pdMaterial.defines.DEPTH_SWIZZLING=i,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Je(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new Xe,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new ge(r,e,e,h,se);return i.wrapS=f,i.wrapT=f,i.needsUpdate=!0,i}};Ze.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Q={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`},Qe=class extends Pe{constructor(){super(),this.isOutputPass=!0,this.uniforms=ae.clone(Q.uniforms),this.material=new v({name:Q.name,uniforms:this.uniforms,vertexShader:Q.vertexShader,fragmentShader:Q.fragmentShader}),this._fsQuad=new Le(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},pe.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},$e={name:`FXAAShader`,uniforms:{tDiffuse:{value:null},resolution:{value:new U(1/1024,1/512)}},vertexShader:`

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

		}`};function et(e,t,n){let r=new Ve(e);r.addPass(new Z(t,n));let i=n.clone(),a=new Ze(t,i,innerWidth,innerHeight);a.updateGtaoMaterial({radius:.23,thickness:.42,distanceExponent:1.75,scale:1.6,samples:14,screenSpaceRadius:!1}),a.updatePdMaterial({radius:5,rings:2,samples:12}),a.blendIntensity=.96,r.addPass(a);let o=new Re({uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
  uniform sampler2D tDiffuse;
  varying vec2 v;
  void main(){
   vec3 c=texture2D(tDiffuse,v).rgb;
   vec2 d=v-.5;
   c*=1.-.62*dot(d,d);
   c=mix(c,c*vec3(.92,.98,1.06),1.-smoothstep(.0,.42,dot(c,vec3(.21,.72,.07))));
   gl_FragColor=vec4(c,1.);
  }`});r.addPass(o),r.addPass(new Qe);let s=new Re($e);return r.addPass(s),{resize:e=>{r.setPixelRatio(e),r.setSize(innerWidth,innerHeight),s.uniforms.resolution.value.set(1/(innerWidth*e),1/(innerHeight*e))},render:()=>{i.copy(n,!1),i.layers.set(0),r.render()}}}var tt=class extends w{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new de;e.deleteAttribute(`uv`);let n=new G({side:1}),r=new G,a=new i(0xffffff,900,28,2);a.position.set(.418,16.199,.3),this.add(a);let o=new N(e,n);o.position.set(-.757,13.219,.717),o.scale.set(31.713,28.305,28.591),this.add(o);let s=new t(e,r,6),c=new _e;c.position.set(-10.906,2.009,1.846),c.rotation.set(0,-.195,0),c.scale.set(2.328,7.905,4.651),c.updateMatrix(),s.setMatrixAt(0,c.matrix),c.position.set(-5.607,-.754,-.758),c.rotation.set(0,.994,0),c.scale.set(1.97,1.534,3.955),c.updateMatrix(),s.setMatrixAt(1,c.matrix),c.position.set(6.167,.857,7.803),c.rotation.set(0,.561,0),c.scale.set(3.927,6.285,3.687),c.updateMatrix(),s.setMatrixAt(2,c.matrix),c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),c.updateMatrix(),s.setMatrixAt(3,c.matrix),c.position.set(2.291,-.756,-2.621),c.rotation.set(0,-.286,0),c.scale.set(1.546,1.552,1.496),c.updateMatrix(),s.setMatrixAt(4,c.matrix),c.position.set(-2.193,-.369,-5.547),c.rotation.set(0,.516,0),c.scale.set(3.875,3.487,2.986),c.updateMatrix(),s.setMatrixAt(5,c.matrix),this.add(s);let l=new N(e,nt(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let u=new N(e,nt(50));u.position.set(-16.109,18.021,-8.207),u.scale.set(.1,2.425,2.751),this.add(u);let d=new N(e,nt(17));d.position.set(14.904,12.198,-1.832),d.scale.set(.15,4.265,6.331),this.add(d);let f=new N(e,nt(43));f.position.set(-.462,8.89,14.52),f.scale.set(4.38,5.441,.088),this.add(f);let p=new N(e,nt(20));p.position.set(3.235,11.486,-12.541),p.scale.set(2.5,2,.1),this.add(p);let m=new N(e,nt(100));m.position.set(0,20,0),m.scale.set(1,.1,1),this.add(m)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function nt(e){return new fe({color:0,emissive:0xffffff,emissiveIntensity:e})}function rt(e,t){let n=new m;e.add(n);let r=new d([[.004,-.003],[.056,-.003],[.136,-.003],[.137,-.002],[.137,.002],[.136,.003],[.133,.003],[.131,.0016],[.067,.0016],[.061,.0024],[.056,.0024],[.004,.0024],[.004,-.003]].map(([e,t])=>new U(e,t)),t?64:112);r.rotateX(Math.PI/2);let i=new u({uniforms:{phase:{value:0},sheen:{value:new D}},vertexShader:`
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
   }`,toneMapped:!1});n.add(new N(r,i));let a=document.createElement(`canvas`),o=a.getContext(`2d`);a.width=a.height=512;let s=new J(a);s.colorSpace=X;let c=new N(new y(.004,.059,80),new ne({map:s,toneMapped:!1}));c.position.z=.0029,n.add(c);let l=new N(new E(.0053,16,10),new G({color:0xffbc76,metalness:.8,roughness:.26}));l.position.z=.003,n.add(l);function f(e,t){if(n.visible=!!e,o.clearRect(0,0,512,512),e){let n=Oe[t];i.uniforms.sheen.value.set(n.base);let r=o.createLinearGradient(51,64,412,501);r.addColorStop(0,n.light),r.addColorStop(.4,n.base),r.addColorStop(1,n.edge),o.fillStyle=r,o.fillRect(0,0,512,512),o.strokeStyle=n.line,o.lineWidth=3;for(let e of[241,234,50])o.beginPath(),o.arc(256,256,e,0,Math.PI*2),o.stroke();o.fillStyle=`#24111a`,o.textAlign=`center`,o.direction=`inherit`,o.font=`800 79px "Manrope Variable", Arial, sans-serif`,o.fillText(e,256,178,382),o.font=`bold 34px monospace`,o.fillText(`CM   •   001   /   A`,256,361,362)}s.needsUpdate=!0}function p(e){i.uniforms.phase.value=e*1.41,n.position.set(.204,.006*Math.sin(e*1.3),.114),n.rotation.set(.115*Math.cos(e),-.16+.18*Math.sin(e),.31*Math.sin(e*.71)-.09)}return p(0),{print:f,pose:p}}function it(e,n,r,i){let a=e=>new ne({color:e,toneMapped:!1}),s=(t,n,r,i,a)=>{let o=new N(new ke(t,n,r,2,.014),a);o.position.z=i,e.add(o)};s(.769,.413,.104,-.022,new G({color:1972770,roughness:.29,metalness:.64}));let c=a(0xff754f);s(.755,.399,.034,.027,c),s(.748,.392,.032,.035,a(1314325));let l=document.createElement(`canvas`),u=l.getContext(`2d`);l.width=1536,l.height=768;let d=document.documentElement.dir===`rtl`;function f(e,t,n,r,i){u.fillStyle=r,u.font=`800 `+n+`px "Manrope Variable", Arial, sans-serif`;let a=Math.min(1,i/u.measureText(e).width);u.save(),u.translate(d?80+i:80,t),u.scale(a,Math.max(a,.8)),u.fillText(e,0,0),u.restore()}function p(e,t){let r=Oe[t];c.color.set(r.edge);let i=u.createRadialGradient(1275,388,10,1275,388,742);i.addColorStop(0,r.light),i.addColorStop(.24,r.edge),i.addColorStop(.59,r.wash),i.addColorStop(1,`#140e15`),u.fillStyle=i,u.fillRect(0,0,1536,768),u.direction=d?`rtl`:`ltr`,u.textAlign=d?`right`:`left`,e?(f(n.badge.toUpperCase()+`   /   `+n.proof.toUpperCase(),78,47,r.light,832),f(e,224,132,`#fff6df`,832)):f(n.badge.toUpperCase(),220,179,`#fff6df`,832),u.direction=`ltr`,u.textAlign=`left`,u.fillStyle=r.base,u.font=`800 216px "Manrope Variable", Arial, sans-serif`,u.fillText(`€50K+`,70,467,822),u.beginPath(),u.roundRect(75,538,827,157,79),u.fillStyle=r.base,u.fill(),u.direction=d?`rtl`:`ltr`,u.textAlign=d?`right`:`left`,u.translate(48,0),f(n.pitch,648,94,`#1c1120`,598),u.translate(-48,0),u.strokeStyle=`#1c1120`,u.lineWidth=15,u.beginPath(),u.moveTo(781,650),u.lineTo(847,584),u.lineTo(779,584),u.moveTo(847,584),u.lineTo(847,651),u.stroke()}p(``,`copper`);let m=new J(l);m.colorSpace=X,m.anisotropy=r?2:6;let h=new N(new o(.732,.366),new ne({map:m,toneMapped:!1}));h.position.z=.052,e.add(h);let g=new G({color:0xff863b,metalness:.7,roughness:.22,emissive:0xe93b0c,emissiveIntensity:.33,envMapIntensity:3.1}),_=new t(new ie(.098,.0049,r?6:10,r?48:80),g,21),v=new _e;for(let e=0;e<21;e++){let t=e/20-.5;v.position.set(0,0,.181*t),v.rotation.set(t*.95,t*2.7,t*3),v.scale.setScalar(.91+.14*Math.cos(t*6.28)),v.updateMatrix(),_.setMatrixAt(e,v.matrix),_.setColorAt(e,new D(e%4==0?0xfff9ea:0xffac55))}_.position.set(.199,0,.181),_.scale.setScalar(.85),e.add(_);let y=document.createElement(`canvas`);y.width=320,y.height=220;let b=y.getContext(`2d`);b.shadowColor=`#fff`,b.shadowBlur=28,b.fillStyle=`#fff`,b.fillRect(57,55,206,110);let x=new J(y);x.colorSpace=X;let S=new N(new o(1.19,.82),new ne({map:x,color:0xff521f,transparent:!0,opacity:.57,depthWrite:!1,blending:2}));S.position.z=-.064,S.raycast=()=>{},e.add(S);let C=new Y,w,T=0;function E(){_.visible||w?.pose(T),_.rotation.set(.35+.38*Math.sin(T*.91),.98+.43*Math.cos(T*.8),-.62+T*.34),_.position.y=.009*Math.sin(T*1.1),S.material.opacity=.56+.065*Math.sin(T*1.42)}E();function O(t,n){i||(e.getWorldPosition(C).project(n),C.z<0||C.z>1||Math.abs(C.x)>1.65||Math.abs(C.y)>1.45||(T+=t,E()))}let k;function A(t){if(t?.name===k?.name&&t?.ink===k?.ink)return;k=t;let{name:n,ink:i}=t??{name:``,ink:`copper`};p(n,i),m.needsUpdate=!0,S.material.color.set(Oe[i].edge),_.visible=!n,n&&(w??=rt(e,r)),w?.print(n,i),E()}return{animate:O,print:A,proof:()=>k}}function at(e){let t=e?18:36;function n(e,t,n,r=0,i=0,a=0){let o=new N(t,n);return e.add(o),o.position.set(r,i,a),o}function r(e,t=0,n=0,r=0){let i=new m;return e.add(i),i.position.set(t,n,r),i}function i(t,r,i,a,o,s,c,l,u=0){return n(t,u?new ke(s,c,l,e?1:2,u):new de(s,c,l),r,i,a,o)}function a(e,r,i,a,o,s,c,l=s){return n(e,new ee(l,s,c,t),r,i,a,o)}function o(r,i,a,o,s,c,l){return n(r,new ie(c,l,e?5:8,t),i,a,o,s)}function s(t,r,i,a,o=!1){let s=i.map(e=>new Y(...e));return n(t,new B(new W(s),o?s.length-1:(e?3:6)*(s.length-1),a,e?5:8),r)}return{mesh:n,pivot:r,panel:i,disc:a,ring:o,curve:s}}function ot(e,t,n,r,i){let o=r?5:9,s=i.length*(r?3:6),c=i.map(()=>new Y),l=new W(c),u=new L,d=[],f=new P(new Float32Array(3*o*(s+1)),3).setUsage(a),p=new P(new Float32Array(f.array.length),3).setUsage(a),m=Array.from({length:o},(e,t)=>[Math.cos(2*Math.PI*t/o),Math.sin(2*Math.PI*t/o)]);for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=e*o+t,r=e*o+(t+1)%o;d.push(n,r,n+o,r,r+o,n+o)}u.setAttribute(`position`,f),u.setAttribute(`normal`,p),u.setIndex(d);let h=new N(u,t);h.frustumCulled=!1,e.add(h);let g=new ce,_=new Y,v=new Y,y=new Y,b=new Y,x=new Y,S=new V,C=new Y,w=new Y;function T(){e.updateWorldMatrix(!0,!1),g.copy(e.matrixWorld).invert();for(let e=0;e<i.length;e++){let[t,n,r,a]=i[e];t.updateWorldMatrix(!0,!1),c[e].set(n,r,a).applyMatrix4(t.matrixWorld).applyMatrix4(g)}l.getPoint(0,_);for(let e=0;e<=s;e++){e<s&&l.getPoint((e+1)/s,x),e===0?(b.subVectors(x,_).normalize(),v.set(1,0,0),Math.abs(b.x)>.95&&v.set(0,1,0),v.addScaledVector(b,-v.dot(b)).normalize()):(C.subVectors(e===s?_:x,w).normalize(),S.setFromUnitVectors(b,C),v.applyQuaternion(S),b.copy(C)),y.crossVectors(b,v);for(let t=0;t<o;t++){let[r,i]=m[t],a=e*o+t;C.copy(v).multiplyScalar(r).addScaledVector(y,i),p.setXYZ(a,C.x,C.y,C.z),C.multiplyScalar(n).add(_),f.setXYZ(a,C.x,C.y,C.z)}w.copy(_),_.copy(x)}f.needsUpdate=p.needsUpdate=!0,u.computeBoundingSphere()}return{wire:h,update:T}}function st(e,t){let{mesh:n,pivot:r,panel:i,disc:a,ring:s,curve:c}=at(t),l=Math.PI*.5,u=Math.PI*2,d=(e,t,n=0)=>new G({color:e,roughness:t,metalness:n}),p=d(1644828,.39,.39);d(1052692,.89);let m=d(394761,.54),h=d(0x9a9896,.29,.7),g=d(3355191,.37,.45),_=d(0xad1212,.46),v=d(0xd0a157,.38,.55),y=d(526091,.45),b=r(e),x=r(b),S=r(x,0,.448),C=r(S,0,.41),w=r(C,-.054,-.009,.005),T=r(w);function E(e,n,r,i){let a=document.createElement(`canvas`);a.width=a.height=32;let o=a.getContext(`2d`);o.fillStyle=`#25262b`,o.fillRect(0,0,32,32);for(let e of[-1,1])for(let t=-1;t<=1;t++){o.beginPath(),o.moveTo(t*32,0),o.lineTo((t+e)*32,32);for(let[e,t]of[[8,`#676866`],[5,`#c7c7c9`],[2,`#eeefef`]])o.lineWidth=e,o.strokeStyle=t,o.stroke()}let s=new J(a);s.wrapS=s.wrapT=f,s.repeat.set(e,n),s.anisotropy=t?1:4;let c=d(r,i,.12);return c.map=s,t||(c.bumpMap=s,c.bumpScale=23e-5),c}let D=E(86,28,5461083,.49),O=E(23,180,2105380,.87),k=document.createElement(`canvas`);k.width=512,k.height=128;let A=k.getContext(`2d`);A.font=`900 117px Arial,sans-serif`,A.fillStyle=`#f9f4e7`,A.textAlign=`center`,A.fillText(`RØDE`,256,105);let ee=new J(k);ee.colorSpace=X,ee.anisotropy=4;let j=new G({map:ee,roughness:.72,alphaTest:.47});i(e,p,0,-.0215,-.047,.048,.015,.099,.004),i(e,y,0,-.0285,-.061,.046,.002,.071),i(e,p,0,-.0635,-.025,.044,.086,.013,.004),i(e,p,0,-.103,-.045,.044,.01,.065,.003),a(e,h,0,-.105,-.061,.0044,.064),a(e,m,0,-.058,-.061,.018,.007),a(e,g,0,-.069,-.061,.012,.016,.018),a(e,p,0,-.135,-.061,.008,.019),a(e,h,0,-.136,-.061,.003,.069).rotation.z=l;for(let t of[-1,1])a(e,y,t*.034,-.136,-.061,.0045,.005).rotation.z=l;a(e,p,0,-.002,0,.027,.035,.017),a(e,g,0,-.011,0,.028,.002);function M(e,t,n,r){a(e,p,t,n,0,r,.05).rotation.x=l;for(let i of[-1,1])a(e,m,t,n,i*.025,r*.91,.0036).rotation.x=l,s(e,g,t,n,i*.027,r*.81,85e-5),a(e,h,t,n,i*.0275,r*.25,.0034).rotation.x=l,a(e,y,t,n,i*.029,r*.108,.001).rotation.x=l}function N(e,t,r){let a=r?.047:.046,s=r?.331:t-.041;M(e,0,0,.0325);for(let n of[-1,1])i(e,p,n*.013,t/2,0,.012,t-.012,.028,.003);i(e,O,0,(a+s)/2,0,.049,s-a,.043,.008),i(e,y,-.0237,(a+s)/2,-.003,.002,s-a-.006,.003);for(let t of[a,s])i(e,p,0,t,0,.05,.009,.044,.004),i(e,g,0,t+.004,0,.05,.0014,.044);let c=n(e,new o(.091,.027),j,0,r?.26:.307,.02175);c.rotation.z=r?-l:l;for(let t of r?[.076,.267,.322]:[.066,.252,.382])i(e,m,.023,t,.006,.015,.013,.031,.003),i(e,g,.029,t,.014,.013,.011,.014,.003),i(e,m,.031,t,.014,.002,.005,.015)}N(x,.448,!1),N(S,.41,!0),M(C,0,0,.026),a(C,h,-.029,-.004,0,.008,.056).rotation.z=l,a(C,m,-.049,-.004,.003,.013,.016).rotation.z=l,T.rotation.z=1.48;let P=r(T,0,.098,0);a(P,p,0,-.025,0,.026,.13,.0255),a(P,g,0,-.085,0,.0265,.006),a(P,y,0,-.076,0,.0262,.002),a(P,y,0,.051,0,.0235,.077),a(P,D,0,.053,0,.0258,.072),a(P,g,0,.09,0,.0255,.005,.022),a(P,D,0,.0924,0,.0218,.0016),a(P,p,0,.0165,0,.0266,.0045);for(let e of[-.025,.025])i(P,p,e,.054,0,.0018,.072,.003);a(P,v,0,.002,.0255,.0029,.0017).rotation.x=l;for(let e of[-.066,-.018])s(P,y,0,e,0,.028,.0035).rotation.x=l,s(P,p,0,e,0,.058,.0023).rotation.x=l;for(let e=0;e<8;e++){let t=e/8*u,n=Math.sin(t),r=Math.cos(t);a(P,p,.058*n,-.042,.058*r,.0017,.057);for(let e of[-1,1]){let i=t+e*.49;c(P,m,[[n*.058,-.067,r*.058],[Math.sin(i)*.029,-.042,Math.cos(i)*.029],[n*.058,-.016,r*.058]],.00124,!0)}}c(P,p,[[0,-.05,-.058],[0,-.08,-.061],[0,-.098,-.047],[0,-.098,0]],.005);for(let e of[-1,1])c(P,p,[[.045*e,-.067,-.036],[.036*e,-.094,-.028],[0,-.098,-.023]],.0033);a(P,g,0,-.096,0,.014,.016),a(P,p,0,-.124,0,.0105,.047),a(P,h,0,-.113,0,.0108,.004),a(P,m,0,-.149,0,.0108,.024,.008);for(let e=0;e<4;e++)a(P,p,0,-.143-.004*e,0,.0106-65e-5*e,.0014);let F=E(115,115,1381660,.97);Object.assign(F,{transparent:!0,opacity:.76,depthWrite:!1,side:2});let I=r(P,0,.045,.128);s(I,p,0,0,0,.078,.0035),s(I,y,0,0,.001,.074,.0018),n(I,new R(.076,t?36:72),F),c(P,p,[[0,-.043,.058],[0,-.055,.071],[0,-.055,.11],[0,-.049,.128],[0,-.031,.128]],.0035),i(I,p,0,-.077,0,.021,.013,.014,.003),a(I,g,0,-.09,0,.0078,.015);let te=ot(e,_,.0039,t,[[e,.003,.01,.019],[e,.024,.013,.022],[x,.029,.066,.014],[x,.029,.252,.014],[x,.029,.382,.014],[x,.037,.433,.015],[x,.034,.466,.016],[S,.034,.012,.014],[S,.029,.076,.014],[S,.029,.267,.014],[S,.029,.322,.014],[S,.034,.393,.012],[C,-.018,.034,.017],[P,.014,-.186,.003],[P,0,-.179,0],[P,0,-.154,0]]),L=-1;function z(e){if(e===L)return;L=e,b.rotation.y=.087+.57*e,x.rotation.z=-.348+.245*e;let t=1.135+.174*e;S.rotation.z=t-x.rotation.z,C.rotation.z=-t,w.rotation.y=-1.047-.19*e,w.rotation.x=.033-.12*e,te.update()}return z(0),{pose:z,moving:[b,x,S,C,w,te.wire],head:P}}function ct(t,n){let{panel:r,disc:i,pivot:a,mesh:o}=at(n),s=a(t);s.scale.setScalar(.001);let c=new G({color:0xe9e9ee,roughness:.245}),l=new G({color:0xc2c3c7,roughness:.41}),u=new G({color:0x9ea0a6,roughness:.28,metalness:.65}),d=new G({color:5132371,roughness:.54}),f=new G({color:723982,roughness:.59}),p=new G({color:8488578,emissive:3599992,emissiveIntensity:0}),m=(e,t,r,i,a,s,c,l)=>{let u=o(e,new E(1,n?13:24,n?9:16),t,r,i,a);return u.scale.set(s,c,l),u};function h(t,r){let i=n?28:56,a=[],s=[],l=[],u=e=>Math.sign(e)*Math.abs(e)**.77;for(let[e,[t,n,o]]of r.entries())for(let c=0;c<i;c++){let d=2*Math.PI*c/i;a.push(t*u(Math.cos(d)),o,n*u(Math.sin(d))),s.push(c/i,e/r.length);let f=i*e+c,p=i*e+(c+1)%i;e&&l.push(f-i,f,p,p,p-i,f-i)}let d=new L;d.setAttribute(`position`,new e(a,3)),d.setAttribute(`uv`,new e(s,2)),d.setIndex(l),d.computeVertexNormals(),o(t,d,c)}h(s,[[0,0,-16],[18,6,-16],[23,8,-15.8],[26.8,9.3,-14.5],[29,10.38,-12],[30.1,10.99,-8],[30.3,11.3,-1],[30.25,11.2,9],[30,11,10],[28,9.7,10],[27,9.2,8],[0,0,7]]);let g=a(s,0,10,-11.45),_=a(g,0,-10,11.45);h(_,[[0,0,23.5],[17,5.75,23.5],[22,7.85,22.9],[25,8.88,20.78],[27.2,9.3,18.3],[27.7,9.45,12.5],[27.9,9.7,10.3],[29.8,11,10.3],[30.12,11.16,11],[29.92,10.99,17.4],[29,10.75,21],[26.4,9.38,24],[23,8.14,25.25],[19,6,25.82],[12,4,26],[0,0,26]]);for(let e of[-1,1]){let t=new E(1,n?14:28,n?6:14,0,2*Math.PI,0,Math.PI/2);t.scale(11.9,10.96,9.13),t.scale(-1,1,1);let r=t.attributes.normal;for(let e=0;e<r.count;e++)r.setXYZ(e,-r.getX(e),-r.getY(e),-r.getZ(e));o(_,t,l,e*13.3,11.8,0)}m(_,c,0,17.4,0,2.1,5.6,8.7),r(s,u,0,9,-11.18,24,3.8,.87,.38),i(s,u,0,10,-11.45,1.1,24).rotation.z=Math.PI/2,m(s,l,0,8.2,0,29,1.93,10.2),m(s,d,0,9.25,11,9,.67,.34),m(s,p,0,1.7,11.26,.78,.78,.17),r(s,u,0,-15.9,0,10,.39,3.64,.17),r(s,f,0,-16.081,0,8.3,.16,2.52);let v=[];for(let e of[-1,1]){let t=a(s,13.3*e,9.3,-.25);v.push(t),m(s,d,e*13.4,9.76,0,11,.59,8.5),m(t,c,0,4,.5,8,7.36,8.1).rotation.z=-.49*e,m(t,c,e*3,-1,4,3.8,6,3.87),m(t,l,-6.8*e,3,-.45,4.7,4.8,5.6),m(t,f,-10*e,3,-.5,1.65,2.8,3.3),m(t,f,-e,10.9,1,1.24,.52,3).rotation.y=-.44*e,m(t,f,3.7*e,3.5,7.62,1.15,2.57,.54).rotation.z=-.43*e,m(t,u,-3.3*e,5.4,7.9,.8,.86,.27)}return{moving:[g,...v],pose:e=>{g.rotation.x=-1.87*e,p.emissiveIntensity=2.2*e;for(let[t,n]of v.entries()){let r=A.smoothstep(e,.7+.04*t,1);n.rotation.z=(t?1:-1)*r*.16,n.position.y=9.3+.64*r}}}}function lt(t,n,r){let i=n===`ath`,a=i?.074:.133,o=i?1.078:1,s=new m;s.scale.setScalar(.001),t.add(s);let c=(e,t,n=0)=>new G({color:e,roughness:t,metalness:n}),l=c(i?1908003:2237224,i?.32:.58),u=c(1381658,.86),f=c(i?2368297:1908001,i?.43:.7),p=c(3289399,.52),h=c(592141,.63),g=c(i?0xb5b0a7:6645105,.34,.61),_=c(4473673,.29,.26);function v(e,t,n,r=0,i=0,a=0){let o=new N(t,n);return o.position.set(r,i,a),e.add(o),o}function y(e,t,n,i=r?7:14){let a=new W(e.map(e=>new Y(...e)));v(s,new B(a,i,t,r?4:6,!1),n)}function b(e,t,n,i,a,o){v(s,new ee(i,i,a,r?9:16),o,e,t,n).rotation.z=Math.PI/2}let x=41.45*o*(r?Math.cos(Math.PI/38):1)-37.5;function S(t,n,i,a,o=!1){let c=r?17:36,l=t.length,u=[],d=[],f=[];for(let e=0;e<=c;e++){let r=(2*e/c-1)*a,i=Math.sin(r),s=Math.cos(r),p=o?.35+.65*Math.sqrt(Math.max(0,1-(r/a)**4)):1;for(let r=0;r<l;r++){let[a,o]=t[r],m=n+a*p;if(u.push(m*i,x+o*p-9*s,-56-(m+5)*s),d.push(e/c,r/l),e===c)continue;let h=e*l+r,g=e*l+(r+1)%l;f.push(h,g,h+l,g,g+l,h+l)}}for(let e of[0,c*l])for(let t=1;t<l-1;t++)e?f.push(e,e+t,e+t+1):f.push(0,t+1,t);let p=new L;p.setAttribute(`position`,new e(u,3)),p.setAttribute(`uv`,new e(d,2)),p.setIndex(f),p.computeVertexNormals(),v(s,p,i)}let C=i?61:59,w=i?14:11;if(S([[3,-w+2],[3,w-2],[2,w],[0,w],[-2,w-2],[-2,2-w],[0,-w],[2,-w]],C,l,Math.PI/2),S([[1,-w+1],[1,w-1],[-1,w],[-5,w-1],[-8,w-5],[-9,0],[-8,5-w],[-5,1-w],[-1,-w]],C-2,f,i?1.24:1.04,!0),!r)for(let e of[-1,1])y(Array.from({length:15},(t,n)=>{let r=(n-7)*.208;return[(C+2.7)*Math.sin(r),x-9*Math.cos(r)+e*(w-2),-56-(C+7.7)*Math.cos(r)]}),.49,p,34);for(let e of[-1,1]){let t=new m;t.position.set(35*e,x,-2),t.rotation.y=(e<0?Math.PI:0)-e*a,s.add(t);function n(e,n,i=!1){let a=new d(e.map(([e,t])=>new U(e,t-35)),r?19:40);if(a.rotateZ(-Math.PI/2),i&&!r){let e=a.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getY(t),r=e.getZ(t),i=Math.atan2(n,r),a=.5+.5*Math.sin(16*i+Math.sin(7*i)+.11*e.getX(t)),o=1-.009*a**4*Math.cos(i)**2;e.setXYZ(t,e.getX(t)+.33*a,n*o,r*o)}}a.scale(1,o,1),v(t,a,n)}if(n([[0,25],[27,25],[30,27]],u),n(r?[[22,27],[21,11],[24,6],[32,5],[39,8],[41,14],[41,21],[38,27],[22,27]]:[[22,27],[21,23],[20,15],[21,10],[24,6],[28,4.7],[33,4.9],[37,6],[40,9],[41,13],[41,20],[40,24],[38,27],[22,27]],f,!0),n([[40,21],[41.45,22],[41.2,23],[40,23.5]],p),n([[38,25],[39,26],[39,29],[37,30]],h),n(i?[[36,29],[38,30],[38,32],[35,34],[34,42],[32,45],[28,46],[0,46]]:[[36,29],[38,30],[38,36],[37,39],[34,42],[28,44],[0,44]],l),i?(n([[33,42],[34,43],[33,45],[31,46],[29.5,46],[29,45]],g),n([[29,45],[29.6,46.6],[27,49],[19,51.4],[0,51.4]],l),n([[23,50],[23,51],[22.6,51.3],[22.1,51]],_)):(n([[26,43],[27,44],[26,45],[24,45],[24,44]],h),n([[20,44],[20,46],[18,47],[0,47]],l)),v(s,new de(4,i?16:12,27),_,e*(C-.6),x,-48),v(s,new de(7,i?23:18,13),h,e*C,x,-56),i){for(let t of[-1,1])y([[61*e,x,-36],[59*e,x+t*21,-30],[48*e,x+t*34,-19],[37*e,x+t*38,-3]],3.2,l),b(38*e,x+t*36,-4,4.9,12,_),b(44*e,x+t*36,-4,2.4,1.3,g);y([[59*e,x-8,-53],[52*e,x-12,-48],[46*e,x-10,-50],[41*e,x-8,-36]],1.18,h)}else y([[59*e,x,-43],[60*e,x,-27],[58*e,x,-6],[49*e,x,0]],5,l),b(53*e,x,0,13.3,16,l),b(61*e,x,0,9.3,1.2,_),b(62*e,x,0,7.7,1.3,l),y([[57*e,x-7,-50],[61*e,x-13,-34],[50*e,x-18,-18],[43*e,x-14,-28]],1.5,h);if(b(C*e,x,-56,3,8.5,_),!r)for(let t=0;t<4;t++)b((C+2)*e,x,-48+t*4,1.1,1,h)}let T=i?-47:-46,E=i?-10:-9,D=i?49:51;function O(e,t,n,i){v(s,new ee(t,t,n,r?10:16),i,T,E,D-e).rotation.x=Math.PI/2}if(y([[-37,E,25],[-41,E,31],[T,E,35],[T,E,39]],4.8,l),O(13,5.25,14,l),O(6,4.35,2,g),O(3,3.8,6,h),i)O(.25,2.35,.8,_);else for(let e=0;e<3;e++)O(1.7+e*1.35,4,.65,l)}function ut(e,t){let n=new m;n.scale.setScalar(.001),n.position.y=-.025,e.add(n);let r=new G({color:2368810,roughness:.5}),i=new G({color:1513500,roughness:.84}),a=new G({color:460811,roughness:.62}),o=new G({color:8882058,metalness:.65,roughness:.29}),s=(e,t,r=0,i=0,a=0)=>{let o=new N(e,t);return o.position.set(r,i,a),n.add(o),o},c=[[-60,1,3,5,0],[-58,1,18,16,0],[-53,1,27,19,0],[-37,0,30,26,2],[-16,0,30,35,7],[9,-1,31,45,13],[26,-1,31,44,12],[43,-2,28,34,8],[55,-4,20,19,3],[60,-5,2,7,0]],l=new W(c.map(([e,t,n])=>new Y(t,n,e)),!1,`catmullrom`),u=new W(c.map(([e,,,t,n])=>new Y(t,n,e)),!1,`catmullrom`);function d(e,t){let n=l.getPoint(e),r=u.getPoint(e),i=n.x+t*n.y,a=5+(r.x-5)*(1-.32*t**4-.156*t-.088*t*t);return new Y(i,a,n.z)}function f(e,n){let r=t?12:26,i=t?28:52,a=[],o=[];for(let e=0;e<=i;e++)for(let t=0;t<=r;t++){let s=e*(r+1)+t;a.push(n(e/i,t/r)),e<i&&t<r&&o.push(s,s+r+1,s+1,s+1,s+r+1,s+r+2)}let c=new L().setFromPoints(a);return c.setIndex(o),c.setAttribute(`uv`,new P(new Float32Array(a.length*2),2)),c.computeVertexNormals(),s(c,e)}f(a,(e,t)=>d(e,t*2-1).add(new Y(0,-1.7,0))),f(r,(e,t)=>d(.445+.555*e,t*2-1));for(let e of[-1,1])f(r,(t,n)=>d(.436*t,e<0?n*.977-1:.023+n*.977)),f(i,(t,n)=>{let r=d(t,e),i=e<0?1-n:n,a=e<0?u.getPoint(t).y:0;return r.x+=e*(a*i**5+1.6*Math.sin(i*Math.PI*2)),r.y=r.y*(1-i)+2*i,r});f(a,(e,t)=>{let n=d(e,1-t*2);return n.y=1.98,n.x-=t*u.getPoint(e).y,n});for(let e of[0,1])f(i,(t,n)=>{let r=d(e,e?1-2*n:2*n-1);return r.y=2+t*(r.y-2),r});function p(e,t,r,a,s,c=!1){let l=new m;n.add(l),l.position.set(e,t,r),c&&(l.rotation.y=Math.PI/2);let u=new N(new ee(a,a,s,32),o);u.rotation.z=Math.PI/2,l.add(u);for(let e=0;e<28;e++){let t=e*Math.PI/14,n=new N(new de(s-.5,.48,.68),i);n.position.set(0,Math.sin(t)*a,Math.cos(t)*a),n.rotation.x=-t,l.add(n)}}s(new ke(11,7,23,2,3),a,0,24,-33).rotation.x=-.37,p(0,26,-32,7.3,8),p(-31,20,-17,5.3,19,!0),s(new ke(8,3,7,2,1.4),a,0,36,-13).rotation.x=-.35;for(let e of[-19,-5])s(new ke(4,4,12,2,1.5),a,-30,12,e);s(new ke(12,2,11,2,1),r,-36,3,9);for(let e=0;e<8;e++){let t=[];for(let n=0;n<=12;n++){let r=d(.45+n*.019+e*.012,-1),i=.15+e*.075,a=u.getPoint(.45+n*.019+e*.012).y;r.x-=a*i**5+1.6*Math.sin(i*Math.PI*2)+.08,r.y=r.y*(1-i)+2*i,t.push(r)}s(new B(new W(t),14,.38,4,!1),r)}}var dt=[`esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◇ ▣`,`± 1 2 3 4 5 6 7 8 9 0 - = ⌫:2`,`tab:1.5 Q W E R T Y U I O P [ ] ↵:1.5`,`caps:1.8 A S D F G H J K L : ; enter:2.2`,`shift:2.3 Z X C V B N M , . / shift:2.7`,`fn ctrl alt ⌘:1.3 _:5.4 ⌘:1.3 alt ← ↑ ↓ →`],ft=[`del end pg↑ pg↓`,`num / × −`,`7 8 9 +`,`4 5 6 =`,`1 2 3 ↵`,`0:2 . ↲`];function pt(e,t,n){let r=[],i=t?.28:.424,a=t?.103:.129,o=i/(t?15:19.25),s=a/6,c=t?.0034:.009,l=t?.008:.013,u=document.createElement(`canvas`);u.width=n?1024:2048,u.height=Math.round(u.width*a/i);let d=u.width/i,f=u.getContext(`2d`);f.textBaseline=`middle`,f.textAlign=`center`;let p=new J(u);p.colorSpace=X,p.anisotropy=n?2:6;let h=new G({map:p,roughness:.48,metalness:.07,emissiveMap:p,emissive:0xffffff,emissiveIntensity:t?.19:.45}),g=[],_=new m;e.add(_);let v=(e,n,u,p,m,v)=>{let y=p*o,b=s,x=t?.0016:.0012,S=e===`_`,C=(n+i/2)*d,w=(u+a/2)*d,T=12+208*(.5+.5*Math.sin(13*n+.2*m));f.fillStyle=t?`#17161b`:`hsl(`+T+` 83% 56%)`,f.fillRect(C-y*d/2-1,w-b*d/2-1,y*d+2,b*d+2),f.fillStyle=S&&!t?`#bc1e15`:!t&&v===0&&m===0?`#ab1c1a`:t?`#131317`:`#17171b`;let E=(t?5e-4:.00135)*d;f.beginPath(),f.roundRect(C-y*d/2+E,w-b*d/2+E,y*d-2*E,b*d-2*E,d*.0018),f.fill(),f.fillStyle=t?`#d7d4ce`:`#f6efe5`,f.font=`600 `+Math.round(d*(e.length===1?.0053:.0037))+`px sans-serif`,S||f.fillText(e,C,w,y*d*.72);let D=new ke(y-x,c,b-x,1,t?.0013:.0023),O=D.getAttribute(`position`),k=D.getAttribute(`uv`);for(let e=0;e<O.count;e++){let r=t?1:1-.09*(O.getY(e)/c+.5),o=O.getX(e),s=O.getZ(e);k.setXY(e,.5+(n+o*r)/i,.5-(u+s*r)/a);let l=Math.max(0,1-(o*o+s*s)*12e3);O.getY(e)>0&&O.setY(e,O.getY(e)-l*38e-5)}if(D.computeVertexNormals(),D.translate(n,l+c*.5,u),!t&&n<o*5.45&&m===3&&v>=1&&v<=8){let e=new N(D,h);e.userData.note=r.length,_.add(e),r.push(e)}else g.push(D)};return dt.forEach((e,n)=>{let r=-i*.5,a=e=>e.split(` `).forEach((e,t)=>{let[i,a]=e===`:`?[`:`,`1`]:e.split(`:`),c=Number(a||1);v(i,r+o*c*.5,(n-2.5)*s,c,n,t),r+=o*c});a(e),t||(r=-i*.5+15.25*o,a(ft[n]))}),_.add(new N(re(g),h)),g.forEach(e=>e.dispose()),r}function mt(){let e={value:1},t=new G({color:723727,roughness:.43,metalness:.1,envMapIntensity:.22});return t.onBeforeCompile=t=>{t.uniforms.benchLight=e,t.vertexShader=`varying vec3 bench;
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
   `)},{material:t,light:e}}var ht=[`▤`,`›_`,`◎`,`♫`,`▧`,`☼`],gt=[`#ff926b`,`#6ed5ed`,`#92eba2`],_t=2*Math.PI;function vt(e,t,n,r,i,a,o){e.fillStyle=o,e.beginPath(),e.roundRect(t,n,r,i,a),e.fill()}function yt(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n.getContext(`2d`)}function bt(e,t){let n=t?496:816,r=n*9/16,i=yt(n,r),a=i.createImageData(n,r),o=a.data;for(let t=0,i=0;t<r;t++)for(let a=0;a<n;a++,i+=4){let s=a/n,c=t/r,l=c+(Math.sin(6*s-2.8*c+e)*.13+.28*s)+.07*Math.sin(c*4+s*5),u=l*4.3-Math.floor(l*4.3),d=Math.sin(a*77+t*17)*3,f=(.3+.7*s)*(.58*(1-u)**3+.36*(1-c)+.23*Math.cos(l*8.6)),p=Math.exp(-u*137)*(.4+.6*c);o[i]=d+18+(e?51:137)*f+69*p,o[i+1]=d+18+(e?72:62)*f+56*p,o[i+2]=d+30+(e?122:102)*f+48*p,o[i+3]=255}return i.putImageData(a,0,0),i.canvas}var xt=new Map;function St(e,t,n,r,i){let a=r+`-`+i,o=xt.get(a);if(!o){let e=Math.ceil(r*1.35),t=yt(2*e,2*e);Ct(t,e,e,r,i),o=t.canvas,xt.set(a,o)}e.drawImage(o,t-o.width/2,n-o.height/2)}function Ct(e,t,n,r,i){e.save(),e.translate(t,n),e.strokeStyle=i;for(let t=0;t<52;t++){let n=r*(.29+.0123*t);e.beginPath(),e.globalAlpha=.44+.44*Math.cos(t*.17);for(let r=0;r<=180;r++){let i=r*_t/180,a=n*(1+.085*Math.cos(i*4+.032*t)+.14*Math.sin(i*2-.019*t));e.lineTo(a*Math.cos(i+.2),a*Math.sin(i+.2))}e.stroke()}e.restore()}var wt=[`27.seq`,`A-Z.txt`,`80.mid`,`León.webp`];function Tt(e,t,n,r,i){let a=1120,o=gt[n?.theme??0],s=`#f3eee6`,c=`#92c6ff`,l=`#a3afbf`,u=(t,n,r,i=18,a=s,o=!1,c=1100)=>{e.fillStyle=a,e.font=(o?`650 `:``)+i+`px `+(o?`sans-serif`:`monospace`),e.fillText(t,n,r,c)};e.save(),e.scale(e.canvas.width/a,e.canvas.height/630),e.drawImage(r,0,0,a,630),e.fillStyle=`#11151cde`,e.fillRect(0,0,a,39),u(`S / 27`,19,26,21,o,!0),u(t?`B    GAWFOLK`:`A    MACBOOK`,128,26,16),u(`●    80 BPM     ◖◗    48 kHz`,802,26,16,s,!1,297);let d=n?n.windows.filter(e=>e.side===t):[{side:t,id:t?`player`:`files`,x:t?.58:.24,y:.41,title:t?`FILO DI RITORNO`:`CAMERA MIA`}];d.length||St(e,540,308,216,t?c:o);let f=xe();for(let{id:t,title:r,x:a,y:p}of d){e.save();let d=26+Math.round(a*198),m=53+Math.round(p*79);if(e.translate(d,m),e.shadowBlur=24,e.shadowOffsetY=9,e.shadowColor=`#08051499`,vt(e,0,0,868,428,15,`#505363`),e.shadowBlur=e.shadowOffsetY=0,e.shadowColor=`transparent`,vt(e,1,1,866,426,14,n?.contrast?`#020305`:`#151820`),vt(e,2,2,864,44,13,`#30323b`),u(ht[je.indexOf(t)]+`   `+r,24,31,20,s,!0,620),u(`⇄    −    ×`,702,31,20,l),t===`files`){u(`04  /  04`,26,91,16,c),wt.forEach((t,r)=>{let i=114+63*r;(n?.file===t||!n&&!r)&&vt(e,17,i,249,51,9,`#354459`),vt(e,33,i+15,21,21,4,[o,c,`#a8cd85`,`#cf9cff`][r]),u(t,73,i+34,22)});for(let[t,n,r,i]of[[535,243,92,c],[684,151,46,`#83cf98`],[711,295,58,o],[410,133,52,`#d292e8`],[408,324,20,`#9cc0fc`]]){e.strokeStyle=i+`88`,e.beginPath(),e.moveTo(536,243),e.lineTo(t,n),e.stroke();for(let a=0;a<82;a++){let o=a*2.39996,s=r*Math.sqrt(a/81),c=t+Math.sin(o)*s,l=n+Math.cos(o)*s*.91;e.strokeStyle=i+`71`,e.beginPath(),e.moveTo(t,n),e.lineTo(c,l),e.stroke(),vt(e,c,l,a%9?3:7,a%9?3:7,2,i)}}u(n?.file||`S / 27`,25,398,19,o)}else if(t===`player`){vt(e,24,70,249,250,6,`#213044`),St(e,149,193,113,o),u(`FGG   /   01`,306,107,17,c),u(`Filo di ritorno`,305,166,48,s,!0),u(`80 BPM    ·    00:48`,306,205,20,l);let t=f?.buffer.getChannelData(0),n=f?f.time/f.duration:0;for(let r=0;r<174;r++){let i=0;if(t){let e=Math.floor(t.length*r/174);for(let n=0;n<90;n++)i=Math.max(i,Math.abs(t[e+n*29]||0))}else i=.26*Math.abs(Math.sin(r*.154)*Math.cos(r*.088))+.045*Math.cos(r*r);let a=3+Math.min(.5,Math.abs(i))*100;e.fillStyle=r/174<n?s:o,e.fillRect(305+r*3.06,273-a,2,a*2)}vt(e,29,359,806,4,2,`#3b4454`),vt(e,29,359,806*n,4,2,o),vt(e,26+806*n,355,12,12,6,s),u((f?`Ⅱ`:`▷`)+`   00:`+String(Math.floor(n*48)).padStart(2,`0`),29,402,18),u(`D3     A3     E4     F4`,569,402,17,l)}else if(t===`gate`){let t=n?.stage||0;u(`S / 27     ›_`,37,115,31,o);for(let n=0;n<4;n++){let r=38+n*204;vt(e,r,158,180,123,8,n<t?`#315346`:`#222a35`),u(String(n+1).padStart(2,`0`),r+23,236,48,n<=t?o:l),vt(e,r,297,180,5,2,n<t?`#87e2bc`:`#39475b`)}u(`›   `+String(t)+` / 4    _`,38,385,25,c)}else if(t===`photos`){let t=i[n?.slide??0];if(t?.naturalWidth){let n=Math.min(804/t.naturalWidth,352/t.naturalHeight);e.drawImage(t,434-t.naturalWidth*n*.5,235-t.naturalHeight*n*.5,t.naturalWidth*n,t.naturalHeight*n)}u(n?.slide?`02  /  02`:`01  /  02`,29,399,16,s)}else if(t===`web`){u(`←    →    +`,36,94,23,c),u(n?.page||`Flavio Giorgio Guarini`,40,203,44,s,!0,785),u(`CAMERA MIA     /     VISIONOIR     /     NOCTURNE`,43,265,19,o);for(let t=0;t<4;t++)vt(e,41,306+18*t,670-t*t*48,6,3,`#454e5b`)}else u(`S / 27`,36,132,34,s,!0),gt.forEach((t,n)=>{vt(e,42+204*n,190,170,86,8,t),u(`0`+(n+1),42+204*n,320,25)}),u(`◐   `+(n?.contrast?`1`:`0`),42,382,24,o);e.restore()}vt(e,340,553,440,64,18,`#181c24e0`),je.forEach((t,n)=>{let r=358+n*69;vt(e,r,559,52,48,12,[o,c,`#83c3b0`,`#fa956d`,`#b492eb`,`#ced0d5`][n]),u(ht[n],r+13,592,24,`#1c2431`,!0,34),d.some(e=>e.id===t)&&vt(e,r+20,610,12,3,2,s)}),e.restore()}function Et(e,t){let n,r=!1,i=-1,a=!0,o=[],s=[0,1].map(t=>{let n=t===0?e?672:1008:e?896:1456,r=yt(n,Math.round(n*(t?.554:.606))),i=new J(r.canvas);return i.colorSpace=X,i.anisotropy=e?2:6,{material:new G({color:329224,metalness:.18,roughness:.22,emissive:0xffffff,emissiveMap:i,emissiveIntensity:1.04}),index:t,ctx:r,map:i,background:bt(t,e)}});function c(){let c=!!xe(),l=performance.now();if((Ae!==n||r!==c)&&(a=!0),!a&&(!c||t||l-i<(e?500:250)))return;let u=Ae;if(u?.windows.some(e=>e.id===`photos`)&&!o[u.slide]){let e=new Image;e.onload=()=>{a=!0},e.src=we+`art/`+(u.slide?`leon`:`studio`)+`.webp`,o[u.slide]=e}for(let e of s){let{ctx:t,map:n,index:r,background:i}=e,s=u?u.windows.some(e=>e.side===r&&e.id===`player`):r===1;(a||s)&&(Tt(t,r,u,i,o),n.needsUpdate=!0)}i=l,n=u,r=c,a=!1}return c(),{left:s[0].material,right:s[1].material,update:c}}async function Dt(e,t,n,r){let a=new m;e.add(a);let s=new te;async function c(e,t,r){let i=await s.loadAsync(we+`materials/`+e+`.webp`);return i.wrapS=i.wrapT=f,i.repeat.set(t,r),i.anisotropy=n?2:8,e.endsWith(`albedo`)&&(i.colorSpace=X),i}let[l,u,p,h,g,_,v,y]=await Promise.all([c(`oak-albedo`,1.96,2.1),c(`oak-normal`,1.96,2.1),c(`oak-roughness`,1.96,2.1),c(`lime-albedo`,2,1.3),c(`lime-normal`,2,1.3),c(`lime-roughness`,2,1.3),c(`weave-normal`,5,5),c(`weave-roughness`,5,5)]),b=(e,t={})=>new G({color:e,...t}),x=b(0xe4b098,{map:l,normalMap:u,normalScale:new U(.58,.58),roughness:.72,roughnessMap:p}),S=b(0xfffaf0,{map:h,normalMap:g,normalScale:new U(.12,.12),roughness:.95,roughnessMap:_}),C=e=>b(e,{normalMap:v,normalScale:new U(.44,.44),roughnessMap:y,roughness:.97}),w=C(0xe2d6c2),T=C(0xffeed9),D=C(2631992),O=C(9731436),k=C(7575967),j=b(0xb9c2c2,{metalness:.78,roughness:.25}),M=b(0xf6ede5,{roughness:.3}),P=0xf2e5d1,F=1316121,I=0xe6e1d8,L=new Map,R=1057,z=()=>(R=Math.imul(R,1664525)+0x3c6ef35f>>>0)/4294967296;function V(e){return typeof e==`number`?(L.has(e)||L.set(e,b(e,{roughness:.66})),L.get(e)):e}function H(e,t,n,r,i,a){let o=new N(t,V(n));return o.position.set(r,i,a),e.add(o),o.castShadow=o.receiveShadow=!0,o}let K=(e,t,r,i,a,o,s,c,l=0)=>H(e,l?new ke(o,s,c,n?1:2,l):new de(o,s,c),t,r,i,a),ae=(e,t,r,...i)=>H(e,new B(new W(i.map(e=>new Y(...e))),n?13:24,r,8),t,0,0,0),q=(e,t,n,r,i,a,o,s=a)=>H(e,new ee(a,s,o,24),t,n,r,i),J=(e,t,n,r=0)=>{let i=new m;return a.add(i),i.position.set(e,t,n),i.rotation.y=r,i},oe=e=>new ne({color:e}),se=-.745,ce=2.86,le=.6849999999999999,ue=H(a,new o(4.23,4.14),x,-.05,se,0);ue.rotation.x=-Math.PI*.5,ue.castShadow=!1,K(a,S,-.05,2.1149999999999998,0,4.2,.08,4.18);for(let e of[-2.129,1.989])K(a,S,e,le,0,.08,ce,4.03),K(a,I,e+(e>0?-.048:.048),-.699,0,.03,.095,4.02,.005);K(a,S,-.07,le,2.01,4.1,ce,.088),K(a,I,-.07,-.699,1.954,4.1,.095,.028,.006);let fe=(e,t,n,r)=>K(a,S,(e+t)/2,(n+r)/2,-2.015,t-e,r-n,.115);fe(-2.11,-.115,se,2.11),fe(1.184,1.965,se,2.11),fe(-.115,1.184,se,.115),fe(-.115,1.184,1.584,2.11),K(a,I,-.07,-.699,-1.944,4.05,.095,.027,.005);let pe=J(.535,.86,-1.997);K(pe,oe(0xe0f3ff),0,0,-.061,1.305,1.47,.012).castShadow=!1;for(let e of[-.61,0,.61])K(pe,I,e,0,.018,.072,1.47,.085,.006),K(pe,M,e,0,.072,.036,1.46,.036,.005);for(let e of[-.699,.68])K(pe,I,0,e,.031,1.31,.102,.107,.009);K(pe,M,0,-.754,.08,1.39,.047,.259,.006);for(let e=0;e<8;e++)K(pe,0xa99e8d,0,.636-e*.031,.03,1.29,.032,.016,.004).rotation.x=.12;for(let e of[-.056,.056])K(pe,j,e,-.036,.138,.021,.132,.031,.009);let me=new i(0xcce7ff,2.93,4.2,1.7);me.position.set(.66,.83,-1.76),e.add(me);let he=J(1.337,.316,1.92,Math.PI);K(he,I,0,0,0,.984,2.13,.066,.008);for(let e of[-.472,.472])K(he,M,e,0,.032,.079,2.18,.076,.008);K(he,M,0,1.078,.032,1.018,.086,.076,.007);for(let e of[-.56,.401])K(he,M,0,e,.033,.69,e<0?.65:1.04,.02,.01),K(he,I,0,e,.045,.643,e<0?.606:.992,.014,.006);K(he,j,.34,-.108,.05,.058,.202,.019,.008),ae(he,j,.014,[.347,-.06,.049],[.34,-.06,.115],[.296,-.059,.126],[.21,-.06,.126]);for(let e of[-1.94,1.93])for(let t of[-1.695,.803])K(a,I,t,.158,e,.116,.094,.035,.01),K(a,M,t,.158,e-Math.sign(e)*.021,.061,.048,.014,.006);let ge=J(-1.04,1.03,-1.91);for(let[e,t,n,r,i]of[[-.24,.095,.22,.21,2322257],[.027,-.029,.38,.54,1522540],[.321,.071,.157,.298,2975661]]){K(ge,i,e,t,0,n,r,.012);for(let i of[-1,1])q(ge,j,e+i*n*.41,t+r*.439,.012,.007,.012).rotation.x=1.57}ae(ge,0xbe874b,.006,[-.11,.12,.021],[-.059,.165,.021],[-.065,-.151,.021],[.005,-.157,.021],[.011,.133,.021],[.079,.123,.021],[.086,-.158,.021],[.154,-.146,.021],[.151,.114,.021]);for(let e=0;e<4;e++)K(ge,0xbb513b,.321,.019+e*.043,.015,.111-e*.022,.035,.016).rotation.z=e*.36;let _e=J(.53,-.738,-.948);K(_e,k,0,0,0,1.726,.014,.75,.007);for(let e of[-1,1])for(let t=0;t<3;t++)K(_e,4745082,0,.008,(.36-t*.011)*e,1.71,.002,.003);for(let e=-3;e<=3;e++)for(let t=-1;t<2;t++)K(_e,6981258,e*.213,.008,t*.205,.053,.001,.083).rotation.y=.19;let ve=t.bed;ve.position.set(-1.086,-.231,0),ve.userData.id=`bed`,K(ve,D,-.015,-.298,0,1.935,.321,1.44,.05);for(let e of[-.82,.82])for(let t of[-.59,.59])K(ve,D,e,-.484,t,.088,.06,.088,.008);K(ve,w,0,-.124,0,1.957,.238,1.475,.093);let ye=new o(1.89,1.875,n?74:184,n?68:168).rotateX(-Math.PI/2),be=ye.attributes.position;for(let e=0;e<be.count;e++){let t=be.getX(e),n=be.getZ(e),r=Math.abs(n),i=Math.sin(6*t+Math.sin(7*n)*1.2),a=.127*Math.exp(-((t+.32)**2*3.1+(n+.14)**2*6)),o=.038*i*Math.sin(10*n+t*5)+.018*Math.cos(n*20+t*12+Math.sin(t*19))+.013*Math.sin(31*n-15*t+2*i),s=Math.max(0,r-.714),c=Math.max(0,t-.802),l=.006*Math.sin(81*n+13*t+Math.sin(t*39))+.0035*Math.sin(88*t-26*n);be.setXYZ(e,.113+t-c*.72,.112+a+o+l-1.42*(s+c),n-Math.sign(n)*s*.84)}ye.computeVertexNormals(),T.side=2,H(ve,ye,T,0,0,0);function xe(e,t,r,i,a,o,s,c,l){let u=new E(1,n?26:52,n?18:32),d=u.attributes.position,f=e=>Math.sign(e)*Math.abs(e)**.52;for(let e=0;e<d.count;e++){let t=d.getX(e),n=d.getY(e),r=d.getZ(e);d.setXYZ(e,a*f(t),o*f(n)*(1-.11*Math.sin(17*t+12*r)*Math.cos(14*r)),s*f(r))}u.computeVertexNormals();let p=H(e,u,l,t,r,i);return p.rotation.z=c,p}for(let e of[-1,1])xe(ve,-.736,.203,.342*e,.239,.094,.316,-.42,T).rotation.x=.07*e;xe(ve,-.631,.343,.066,.19,.082,.304,-.72,w);let Se=J(-1.691,-.517,1.32);K(Se,I,0,0,0,.69,.434,.995,.012);for(let e of[-.24,.24])K(Se,M,.354,0,e,.016,.4,.466,.006),K(Se,j,.371,.12,e,.035,.021,.13,.006);let Ce=(e,t,n,r,i)=>{let a=H(e,new d([[0,0],[.041,.001],[.043,.056],[.038,.106],[.044,.182],[.043,.227],[.021,.27],[.016,.299],[0,.3]].map(([e,t])=>new U(e,t)),22),i,t,n,r);return q(e,P,t,n+.147,r,.044,.065),q(e,2571085,t,n+.3,r,.018,.018),a};for(let e=0;e<7;e++)K(Se,[3682090,P,4350557][e%3],.099,.226+.016*e,.134,.218,.015,.141,.003).rotation.y=e*.081;for(let e=0;e<3;e++)Ce(Se,-.12+e*.11,.217,-.328+e*.016,[1595481,5605267,2710073][e]);q(Se,M,-.04,.272,.325,.075,.106);let Te=H(Se,new ie(.124,.026,16,56),M,-.044,.503,.32);Te.rotation.y=1.33,Te.scale.y=1.46;let Ee=J(-1.78,-.31,-.85);K(Ee,P,0,0,0,.395,.039,.249,.012);for(let e of[-1,1])K(Ee,j,e*.161,-.211,0,.021,.416,.197);Ce(Ee,.065,.019,0,4093281);for(let e of[-1,1]){let t=e<0?J(-1.759,-.301,-1.467,1.45):J(.534,-.304,1.652,Math.PI);for(let e of[-.197,.197])ae(t,j,.013,[e,.326,-.19],[e,.028,-.176],[e,-.022,.19],[e,-.389,.218],[e,-.42,-.19]);if(K(t,6313550,0,0,0,.441,.049,.427,.02),K(t,I,0,.201,-.21,.43,.331,.049,.023).rotation.x=-.09,xe(t,0,.1,.049,.212,.1,.158,-.14,D),e<0)for(let e=0;e<8;e++)ae(t,O,.027,[-.161+e*.043,.051,-.098],[-.16+e*.043,.385,-.17],[-.16+e*.043,.392,-.248],[-.14+e*.043,.04,-.29])}let De=J(.51,-.607,-1.715);for(let[e,t,n,r,i,a]of[[0,0,0,1.18,.26,.409],[.071,.34,-.075,.91,.135,.264],[.56,.095,.134,.226,.459,.246]])K(De,D,e,t,n,r,i,a,.05),K(De,0xa75233,e,t+.012,n+a/2,r*.84,.014,.006),ae(De,F,.012,[e-.09,t+.09,n+.08],[e-.06,t+.161,n+.08],[e+.06,t+.161,n+.08],[e+.09,t+.09,n+.08]);let Oe=J(1.751,se,-1.346,-Math.PI/2);for(let e=0;e<4;e++)K(Oe,I,0,e*.155+.025,0,.596,.018,.283,.009);for(let e of[-1,1])for(let t of[-1,1])q(Oe,j,.281*e,.255,.123*t,.01,.51);for(let e=0;e<14;e++){let t=e>=12?.34:0,n=e>=12?.325+(e-12)*.115:(e%4-1.51)*.136,r=e>=12?.023:.05+Math.floor(e/4)*.155;K(Oe,e>=12?F:I,n,r,t,.114,.028,.24,.013),xe(Oe,n,r+.041,t,.053,.047,.117,.02,e>=12?2829116:[F,7562584,5002595][e%3])}K(Oe,0xd3cbc0,0,.565,0,.4,.139,.24,.016);let Ae=t.rack;Ae.position.set(1.67,-.3879,1.642);for(let e of[-1,1])K(Ae,F,0,e*.34,0,.091,.032,.485,.01),K(Ae,F,.022*e,0,0,.024,.72,.027).rotation.x=.17*e;q(a,8551803,1.611,-.609,.962,.109,.266,.085),q(a,2434865,1.611,-.474,.962,.098,.006);for(let e=0;e<7;e++)K(a,P,1.57+z()*.067,-.515+z()*.051,.936+z()*.025,.055,.024,.038,.006).rotation.y=e*.45;let je=J(.542,se,.79,-1.94);q(je,j,0,.26,0,.033,.355);for(let e=0;e<5;e++){let t=.305*Math.cos(e*Math.PI*.4),n=.305*Math.sin(e*Math.PI*.4);ae(je,F,.021,[0,.15,0],[.69*t,.128,.69*n],[t,.068,n]),q(je,F,t,.044,n,.044,.044).rotation.z=1.57}let Me=C(4802904);K(je,Me,0,.452,0,.521,.119,.48,.059),K(je,Me,0,.759,-.231,.538,.635,.143,.066).rotation.x=-.09;for(let e=0;e<6;e++)K(je,D,0,.585+e*.075,-.157-e*.006,.432,.008,.01,.004);for(let e of[-1,1])ae(je,F,.022,[.235*e,.441,.127],[.26*e,.654,.12],[.265*e,.665,-.11],[.228*e,.492,-.171]);let Ne=[a,je,ve,Ae];for(let e of Ne){e.updateWorldMatrix(!0,!0);let t=new Map;e.traverse(n=>{!(n instanceof N)||Array.isArray(n.material)||!n.castShadow||e===a&&n.parent===je||(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n))});for(let[n,r]of t){if(r.length<2)continue;let t=e.matrixWorld.clone().invert(),i=r.map(e=>(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(t.clone().multiply(e.matrixWorld))),a=re(i);a&&(H(e,a,n,0,0,0),r.forEach(e=>{e.removeFromParent(),e.geometry.dispose()})),i.forEach(e=>e.dispose())}}let Pe=!0;return(e,t,n)=>{let i=(t,n)=>r?n:A.damp(t,n,4,e);me.intensity=i(me.intensity,n?.25:3.88);let a=1-A.smoothstep(t.position.x,-1.03,-.31),o=-1.94+.45*a,s=.79+.223*a;je.rotation.y=Pe?o:i(je.rotation.y,o),je.position.z=Pe?s:i(je.position.z,s),Pe=!1}}var Ot=`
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
}`;function kt(e,t,n){let r={value:.5},a={value:0},s={value:0},c={value:new Y(0,0,9)},l=new u({uniforms:{time:r,approach:a,dive:s,ripple:c},defines:t?{LIGHT:1}:{},side:2,vertexShader:`
  varying vec2 st;varying vec3 world;uniform float time,approach,dive;
  void main(){
   st=uv*2.-1.;vec3 p=position;
   // Lowest point -10 mm, back plate -23 mm. Flatten at the frame and on entry.
   p.z+=.008*(1.+approach)*(1.-dive)*sin(st.x*8.+time)*cos(st.y*13.+time)*(1.-st.x*st.x)*(1.-st.y*st.y);
   world=(modelMatrix*vec4(p,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  }`,fragmentShader:Ot}),d=new N(new o(.612,1.12,t?25:55,t?45:92),l);d.position.z=.006,d.userData.liquid=!0,e.add(d);let f=new i(7462655,.34,1.7);f.position.set(0,0,.19),e.add(f);let m=new p,h=new ce;return{tick(t,i){m.setFromProjectionMatrix(h.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse)).intersectsObject(d)&&(a.value=1-A.smoothstep(i.position.distanceTo(e.position),1.2,2.95),n||(r.value+=t,c.value.z=Math.min(9,c.value.z+t),f.intensity=.44+.12*Math.sin(r.value*1.53)))},touch(e){n||c.value.set(2*e.x-1,(2*e.y-1)*1.83,0)},dive(e){s.value=e}}}var At=X,jt=class t extends K{constructor(e){super(e),this.defaultDPI=90,this.defaultUnit=`px`}load(e,t,n,r){let i=this,a=new H(i.manager);a.setPath(i.path),a.setRequestHeader(i.requestHeader),a.setWithCredentials(i.withCredentials),a.load(e,function(n){try{t(i.parse(n))}catch(t){r?r(t):console.error(t),i.manager.itemError(e)}},n,r)}parse(e){let t=this;function n(e,t){if(e.nodeType!==1)return;let a=y(e),o=!1,m=null;switch(e.nodeName){case`svg`:t=p(e,t);break;case`style`:i(e);break;case`g`:t=p(e,t);break;case`path`:t=p(e,t),e.hasAttribute(`d`)&&(m=r(e));break;case`rect`:t=p(e,t),m=s(e);break;case`polygon`:t=p(e,t),m=c(e);break;case`polyline`:t=p(e,t),m=l(e);break;case`circle`:t=p(e,t),m=u(e);break;case`ellipse`:t=p(e,t),m=d(e);break;case`line`:t=p(e,t),m=f(e);break;case`defs`:o=!0;break;case`use`:t=p(e,t);let a=(e.getAttributeNS(`http://www.w3.org/1999/xlink`,`href`)||``).substring(1),h=e.viewportElement.getElementById(a);h?n(h,t):console.warn(`SVGLoader: 'use node' references non-existent node id: `+a)}m&&(t.fill!==void 0&&t.fill!==`none`&&m.color.setStyle(t.fill,At),x(m,I),O.push(m),m.userData={node:e,style:t});let h=e.childNodes;for(let e=0;e<h.length;e++){let r=h[e];o&&r.nodeName!==`style`&&r.nodeName!==`defs`||n(r,t)}a&&(A.pop(),A.length>0?I.copy(A[A.length-1]):I.identity())}function r(e){let t=new T,n=new U,r=new U,i=new U,o=!0,s=!1,c=e.getAttribute(`d`);if(c===``||c===`none`)return null;let l=c.match(/[a-df-z][^a-df-z]*/gi);for(let e=0,c=l.length;e<c;e++){let c=l[e],u=c.charAt(0),d=c.slice(1).trim();o===!0&&(s=!0,o=!1);let f;switch(u){case`M`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`H`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.x=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`V`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.y=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`L`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`C`:f=h(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(f[e+0],f[e+1],f[e+2],f[e+3],f[e+4],f[e+5]),r.x=f[e+2],r.y=f[e+3],n.x=f[e+4],n.y=f[e+5],e===0&&s===!0&&i.copy(n);break;case`S`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(m(n.x,r.x),m(n.y,r.y),f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`Q`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`T`:f=h(d);for(let e=0,a=f.length;e<a;e+=2){let a=m(n.x,r.x),o=m(n.y,r.y);t.quadraticCurveTo(a,o,f[e+0],f[e+1]),r.x=a,r.y=o,n.x=f[e+0],n.y=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`A`:f=h(d,[3,4],7);for(let e=0,o=f.length;e<o;e+=7){if(f[e+5]==n.x&&f[e+6]==n.y)continue;let o=n.clone();n.x=f[e+5],n.y=f[e+6],r.x=n.x,r.y=n.y,a(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],o,n),e===0&&s===!0&&i.copy(n)}break;case`m`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`h`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.x+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`v`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.y+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`l`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`c`:f=h(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3],n.x+f[e+4],n.y+f[e+5]),r.x=n.x+f[e+2],r.y=n.y+f[e+3],n.x+=f[e+4],n.y+=f[e+5],e===0&&s===!0&&i.copy(n);break;case`s`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(m(n.x,r.x),m(n.y,r.y),n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`q`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`t`:f=h(d);for(let e=0,a=f.length;e<a;e+=2){let a=m(n.x,r.x),o=m(n.y,r.y);t.quadraticCurveTo(a,o,n.x+f[e+0],n.y+f[e+1]),r.x=a,r.y=o,n.x+=f[e+0],n.y+=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`a`:f=h(d,[3,4],7);for(let e=0,o=f.length;e<o;e+=7){if(f[e+5]==0&&f[e+6]==0)continue;let o=n.clone();n.x+=f[e+5],n.y+=f[e+6],r.x=n.x,r.y=n.y,a(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],o,n),e===0&&s===!0&&i.copy(n)}break;case`Z`:case`z`:t.currentPath.autoClose=!0,t.currentPath.curves.length>0&&(n.copy(i),t.currentPath.currentPoint.copy(n),o=!0);break;default:console.warn(c)}s=!1}return t}function i(e){if(e.sheet&&e.sheet.cssRules&&e.sheet.cssRules.length)for(let t=0;t<e.sheet.cssRules.length;t++){let n=e.sheet.cssRules[t];if(n.type!==1)continue;let r=n.selectorText.split(/,/gm).filter(Boolean).map(e=>e.trim());for(let e=0;e<r.length;e++){let t=Object.fromEntries(Object.entries(n.style).filter(([,e])=>e!==``));k[r[e]]=Object.assign(k[r[e]]||{},t)}}}function a(e,t,n,r,i,a,s,c){if(t==0||n==0){e.lineTo(c.x,c.y);return}r=r*Math.PI/180,t=Math.abs(t),n=Math.abs(n);let l=(s.x-c.x)/2,u=(s.y-c.y)/2,d=Math.cos(r)*l+Math.sin(r)*u,f=-Math.sin(r)*l+Math.cos(r)*u,p=t*t,m=n*n,h=d*d,g=f*f,_=h/p+g/m;if(_>1){let e=Math.sqrt(_);t=e*t,n=e*n,p=t*t,m=n*n}let v=p*g+m*h,y=(p*m-v)/v,b=Math.sqrt(Math.max(0,y));i===a&&(b=-b);let x=b*t*f/n,S=-b*n*d/t,C=Math.cos(r)*x-Math.sin(r)*S+(s.x+c.x)/2,w=Math.sin(r)*x+Math.cos(r)*S+(s.y+c.y)/2,T=o(1,0,(d-x)/t,(f-S)/n),E=o((d-x)/t,(f-S)/n,(-d-x)/t,(-f-S)/n)%(Math.PI*2);e.currentPath.absellipse(C,w,t,n,T,T+E,a===0,r)}function o(e,t,n,r){let i=e*n+t*r,a=Math.sqrt(e*e+t*t)*Math.sqrt(n*n+r*r),o=Math.acos(Math.max(-1,Math.min(1,i/a)));return e*r-t*n<0&&(o=-o),o}function s(e){let t=v(e.getAttribute(`x`)||0),n=v(e.getAttribute(`y`)||0),r=v(e.getAttribute(`rx`)||e.getAttribute(`ry`)||0),i=v(e.getAttribute(`ry`)||e.getAttribute(`rx`)||0),a=v(e.getAttribute(`width`)),o=v(e.getAttribute(`height`)),s=.448084975506,c=new T;return c.moveTo(t+r,n),c.lineTo(t+a-r,n),(r!==0||i!==0)&&c.bezierCurveTo(t+a-r*s,n,t+a,n+i*s,t+a,n+i),c.lineTo(t+a,n+o-i),(r!==0||i!==0)&&c.bezierCurveTo(t+a,n+o-i*s,t+a-r*s,n+o,t+a-r,n+o),c.lineTo(t+r,n+o),(r!==0||i!==0)&&c.bezierCurveTo(t+r*s,n+o,t,n+o-i*s,t,n+o-i),c.lineTo(t,n+i),(r!==0||i!==0)&&c.bezierCurveTo(t,n+i*s,t+r*s,n,t+r,n),c}function c(e){function t(e,t,n){let a=v(t),o=v(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new T,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!0,r}function l(e){function t(e,t,n){let a=v(t),o=v(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new T,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!1,r}function u(e){let t=v(e.getAttribute(`cx`)||0),n=v(e.getAttribute(`cy`)||0),r=v(e.getAttribute(`r`)||0),i=new he;i.absarc(t,n,r,0,Math.PI*2);let a=new T;return a.subPaths.push(i),a}function d(e){let t=v(e.getAttribute(`cx`)||0),n=v(e.getAttribute(`cy`)||0),r=v(e.getAttribute(`rx`)||0),i=v(e.getAttribute(`ry`)||0),a=new he;a.absellipse(t,n,r,i,0,Math.PI*2);let o=new T;return o.subPaths.push(a),o}function f(e){let t=v(e.getAttribute(`x1`)||0),n=v(e.getAttribute(`y1`)||0),r=v(e.getAttribute(`x2`)||0),i=v(e.getAttribute(`y2`)||0),a=new T;return a.moveTo(t,n),a.lineTo(r,i),a.currentPath.autoClose=!1,a}function p(e,t){t=Object.assign({},t);let n={};if(e.hasAttribute(`class`)){let t=e.getAttribute(`class`).split(/\s/).filter(Boolean).map(e=>e.trim());for(let e=0;e<t.length;e++)n=Object.assign(n,k[`.`+t[e]])}e.hasAttribute(`id`)&&(n=Object.assign(n,k[`#`+e.getAttribute(`id`)]));function r(r,i,a){a===void 0&&(a=function(e){return e.startsWith(`url`)&&console.warn(`SVGLoader: url access in attributes is not implemented.`),e}),e.hasAttribute(r)&&(t[i]=a(e.getAttribute(r))),n[i]&&(t[i]=a(n[i])),e.style&&e.style[r]!==``&&(t[i]=a(e.style[r]))}function i(e){return Math.max(0,Math.min(1,v(e)))}function a(e){return Math.max(0,v(e))}return r(`fill`,`fill`),r(`fill-opacity`,`fillOpacity`,i),r(`fill-rule`,`fillRule`),r(`opacity`,`opacity`,i),r(`stroke`,`stroke`),r(`stroke-opacity`,`strokeOpacity`,i),r(`stroke-width`,`strokeWidth`,a),r(`stroke-linejoin`,`strokeLineJoin`),r(`stroke-linecap`,`strokeLineCap`),r(`stroke-miterlimit`,`strokeMiterLimit`,a),r(`visibility`,`visibility`),t}function m(e,t){return e-(t-e)}function h(e,t,n){if(typeof e!=`string`)throw TypeError(`Invalid input: `+typeof e);let r={SEPARATOR:/[ \t\r\n\,.\-+]/,WHITESPACE:/[ \t\r\n]/,DIGIT:/[\d]/,SIGN:/[-+]/,POINT:/\./,COMMA:/,/,EXP:/e/i,FLAGS:/[01]/},i=0,a=!0,o=``,s=``,c=[];function l(e,t,n){let r=SyntaxError(`Unexpected character "`+e+`" at index `+t+`.`);throw r.partial=n,r}function u(){o!==``&&(s===``?c.push(Number(o)):c.push(Number(o)*10**Number(s))),o=``,s=``}let d,f=e.length;for(let p=0;p<f;p++)if(d=e[p],Array.isArray(t)&&t.includes(c.length%n)&&r.FLAGS.test(d))i=1,o=d,u();else{if(i===0){if(r.WHITESPACE.test(d))continue;if(r.DIGIT.test(d)||r.SIGN.test(d)){i=1,o=d;continue}if(r.POINT.test(d)){i=2,o=d;continue}r.COMMA.test(d)&&(a&&l(d,p,c),a=!0)}if(i===1){if(r.DIGIT.test(d)){o+=d;continue}if(r.POINT.test(d)){o+=d,i=2;continue}if(r.EXP.test(d)){i=3;continue}r.SIGN.test(d)&&o.length===1&&r.SIGN.test(o[0])&&l(d,p,c)}if(i===2){if(r.DIGIT.test(d)){o+=d;continue}if(r.EXP.test(d)){i=3;continue}r.POINT.test(d)&&o[o.length-1]===`.`&&l(d,p,c)}if(i===3){if(r.DIGIT.test(d)){s+=d;continue}if(r.SIGN.test(d)){if(s===``){s+=d;continue}s.length===1&&r.SIGN.test(s)&&l(d,p,c)}}r.WHITESPACE.test(d)?(u(),i=0,a=!1):r.COMMA.test(d)?(u(),i=0,a=!0):r.SIGN.test(d)?(u(),i=1,o=d):r.POINT.test(d)?(u(),i=2,o=d):l(d,p,c)}return u(),c}let g=[`mm`,`cm`,`in`,`pt`,`pc`,`px`],_={mm:{mm:1,cm:.1,in:1/25.4,pt:72/25.4,pc:6/25.4,px:-1},cm:{mm:10,cm:1,in:1/2.54,pt:72/2.54,pc:6/2.54,px:-1},in:{mm:25.4,cm:2.54,in:1,pt:72,pc:6,px:-1},pt:{mm:25.4/72,cm:2.54/72,in:1/72,pt:1,pc:6/72,px:-1},pc:{mm:25.4/6,cm:2.54/6,in:1/6,pt:12,pc:1,px:-1},px:{px:1}};function v(e){let n=`px`;if(typeof e==`string`||e instanceof String)for(let t=0,r=g.length;t<r;t++){let r=g[t];if(e.endsWith(r)){n=r,e=e.substring(0,e.length-r.length);break}}let r;return n===`px`&&t.defaultUnit!==`px`?r=_.in[t.defaultUnit]/t.defaultDPI:(r=_[n][t.defaultUnit],r<0&&(r=_[n].in*t.defaultDPI)),r*parseFloat(e)}function y(e){if(!(e.hasAttribute(`transform`)||e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))))return null;let t=b(e);return A.length>0&&t.premultiply(A[A.length-1]),I.copy(t),A.push(t),t}function b(e){let t=new q,n=ee;if(e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))){let n=v(e.getAttribute(`x`)||0),r=v(e.getAttribute(`y`)||0);t.translate(n,r)}if(e.hasAttribute(`transform`)){let r=e.getAttribute(`transform`).split(`)`);for(let e=r.length-1;e>=0;e--){let i=r[e].trim();if(i===``)continue;let a=i.indexOf(`(`),o=i.length;if(a>0&&a<o){let e=i.slice(0,a),t=h(i.slice(a+1));switch(n.identity(),e){case`translate`:if(t.length>=1){let e=t[0],r=0;t.length>=2&&(r=t[1]),n.translate(e,r)}break;case`rotate`:if(t.length>=1){let e=0,r=0,i=0;e=t[0]*Math.PI/180,t.length>=3&&(r=t[1],i=t[2]),j.makeTranslation(-r,-i),M.makeRotation(e),N.multiplyMatrices(M,j),j.makeTranslation(r,i),n.multiplyMatrices(j,N)}break;case`scale`:if(t.length>=1){let e=t[0],r=e;t.length>=2&&(r=t[1]),n.scale(e,r)}break;case`skewX`:t.length===1&&n.set(1,Math.tan(t[0]*Math.PI/180),0,0,1,0,0,0,1);break;case`skewY`:t.length===1&&n.set(1,0,0,Math.tan(t[0]*Math.PI/180),1,0,0,0,1);break;case`matrix`:t.length===6&&n.set(t[0],t[2],t[4],t[1],t[3],t[5],0,0,1)}}t.premultiply(n)}}return t}function x(e,t){function n(e){F.set(e.x,e.y,1).applyMatrix3(t),e.set(F.x,F.y)}function r(e){let n=e.xRadius,r=e.yRadius,i=Math.cos(e.aRotation),a=Math.sin(e.aRotation),o=new Y(n*i,n*a,0),s=new Y(-r*a,r*i,0),c=o.applyMatrix3(t),l=s.applyMatrix3(t),u=ee.set(c.x,l.x,0,c.y,l.y,0,0,0,1),d=j.copy(u).invert(),f=M.copy(d).transpose().multiply(d).elements,p=D(f[0],f[1],f[4]),m=Math.sqrt(p.rt1),h=Math.sqrt(p.rt2);if(e.xRadius=1/m,e.yRadius=1/h,e.aRotation=Math.atan2(p.sn,p.cs),!((e.aEndAngle-e.aStartAngle)%(2*Math.PI)<2**-52)){let n=j.set(m,0,0,0,h,0,0,0,1),r=M.set(p.cs,p.sn,0,-p.sn,p.cs,0,0,0,1),i=n.multiply(r).multiply(u),a=e=>{let{x:t,y:n}=new Y(Math.cos(e),Math.sin(e),0).applyMatrix3(i);return Math.atan2(n,t)};e.aStartAngle=a(e.aStartAngle),e.aEndAngle=a(e.aEndAngle),S(t)&&(e.aClockwise=!e.aClockwise)}}function i(e){let n=w(t),r=E(t);e.xRadius*=n,e.yRadius*=r;let i=n>2**-52?Math.atan2(t.elements[1],t.elements[0]):Math.atan2(-t.elements[3],t.elements[4]);e.aRotation+=i,S(t)&&(e.aStartAngle*=-1,e.aEndAngle*=-1,e.aClockwise=!e.aClockwise)}let a=e.subPaths;for(let e=0,o=a.length;e<o;e++){let o=a[e].curves;for(let e=0;e<o.length;e++){let a=o[e];a.isLineCurve?(n(a.v1),n(a.v2)):a.isCubicBezierCurve?(n(a.v0),n(a.v1),n(a.v2),n(a.v3)):a.isQuadraticBezierCurve?(n(a.v0),n(a.v1),n(a.v2)):a.isEllipseCurve&&(P.set(a.aX,a.aY),n(P),a.aX=P.x,a.aY=P.y,C(t)?r(a):i(a))}}}function S(e){let t=e.elements;return t[0]*t[4]-t[1]*t[3]<0}function C(e){let t=e.elements,n=t[0]*t[3]+t[1]*t[4];if(n===0)return!1;let r=w(e),i=E(e);return Math.abs(n/(r*i))>2**-52}function w(e){let t=e.elements;return Math.sqrt(t[0]*t[0]+t[1]*t[1])}function E(e){let t=e.elements;return Math.sqrt(t[3]*t[3]+t[4]*t[4])}function D(e,t,n){let r,i,a,o,s,c=e+n,l=e-n,u=Math.sqrt(l*l+4*t*t);return c>0?(r=.5*(c+u),s=1/r,i=e*s*n-t*s*t):c<0?i=.5*(c-u):(r=.5*u,i=-.5*u),a=l>0?l+u:l-u,Math.abs(a)>2*Math.abs(t)?(s=-2*t/a,o=1/Math.sqrt(1+s*s),a=s*o):Math.abs(t)===0?(a=1,o=0):(s=-.5*a/t,a=1/Math.sqrt(1+s*s),o=s*a),l>0&&(s=a,a=-o,o=s),{rt1:r,rt2:i,cs:a,sn:o}}let O=[],k={},A=[],ee=new q,j=new q,M=new q,N=new q,P=new U,F=new Y,I=new q,te=new DOMParser().parseFromString(e,`image/svg+xml`);return n(te.documentElement,{fill:`#000`,fillOpacity:1,strokeOpacity:1,strokeWidth:1,strokeLineJoin:`miter`,strokeLineCap:`butt`,strokeMiterLimit:4}),{paths:O,xml:te.documentElement}}static createShapes(e){let t=999999999,n={ORIGIN:0,DESTINATION:1,BETWEEN:2,LEFT:3,RIGHT:4,BEHIND:5,BEYOND:6},r={loc:n.ORIGIN,t:0};function i(e,t,i,o){let s=e.x,c=t.x,l=i.x,u=o.x,d=e.y,f=t.y,p=i.y,m=o.y,h=(u-l)*(d-p)-(m-p)*(s-l),g=(c-s)*(d-p)-(f-d)*(s-l),_=(m-p)*(c-s)-(u-l)*(f-d),v=h/_,y=g/_;if(_===0&&h!==0||v<=0||v>=1||y<0||y>1)return null;if(h===0&&_===0){for(let l=0;l<2;l++){if(a(l===0?i:o,e,t),r.loc==n.ORIGIN){let e=l===0?i:o;return{x:e.x,y:e.y,t:r.t}}if(r.loc==n.BETWEEN)return{x:+(s+r.t*(c-s)).toPrecision(10),y:+(d+r.t*(f-d)).toPrecision(10),t:r.t}}return null}for(let s=0;s<2;s++)if(a(s===0?i:o,e,t),r.loc==n.ORIGIN){let e=s===0?i:o;return{x:e.x,y:e.y,t:r.t}}return{x:+(s+v*(c-s)).toPrecision(10),y:+(d+v*(f-d)).toPrecision(10),t:v}}function a(e,t,i){let a=i.x-t.x,o=i.y-t.y,s=e.x-t.x,c=e.y-t.y,l=a*c-s*o;if(e.x===t.x&&e.y===t.y){r.loc=n.ORIGIN,r.t=0;return}if(e.x===i.x&&e.y===i.y){r.loc=n.DESTINATION,r.t=1;return}if(l<-(2**-52)){r.loc=n.LEFT;return}if(l>2**-52){r.loc=n.RIGHT;return}if(a*s<0||o*c<0){r.loc=n.BEHIND;return}if(Math.sqrt(a*a+o*o)<Math.sqrt(s*s+c*c)){r.loc=n.BEYOND;return}let u;u=a===0?c/o:s/a,r.loc=n.BETWEEN,r.t=u}function o(e,t){let n=[],r=[];for(let a=1;a<e.length;a++){let o=e[a-1],s=e[a];for(let e=1;e<t.length;e++){let a=i(o,s,t[e-1],t[e]);a!==null&&n.find(e=>e.t<=a.t+2**-52&&e.t>=a.t-2**-52)===void 0&&(n.push(a),r.push(new U(a.x,a.y)))}}return r}function s(e,t,n){let r=new U;t.getCenter(r);let i=[];return n.forEach(t=>{t.boundingBox.containsPoint(r)&&o(e,t.points).forEach(e=>{i.push({identifier:t.identifier,isCW:t.isCW,point:e})})}),i.sort((e,t)=>e.point.x-t.point.x),i}function c(e,t,n,r,i){(i==null||i===``)&&(i=`nonzero`);let a=new U;e.boundingBox.getCenter(a);let o=s([new U(n,a.y),new U(r,a.y)],e.boundingBox,t);o.sort((e,t)=>e.point.x-t.point.x);let c=[],l=[];o.forEach(t=>{t.identifier===e.identifier?c.push(t):l.push(t)});let u=c[0].point.x,d=[],f=0;for(;f<l.length&&l[f].point.x<u;)d.length>0&&d[d.length-1]===l[f].identifier?d.pop():d.push(l[f].identifier),f++;if(d.push(e.identifier),i===`evenodd`){let t=d.length%2==0,n=d[d.length-2];return{identifier:e.identifier,isHole:t,for:n}}if(i===`nonzero`){let n=!0,r=null,i=null;for(let e=0;e<d.length;e++){let a=d[e];n?(i=t[a].isCW,n=!1,r=a):i!==t[a].isCW&&(i=t[a].isCW,n=!0)}return{identifier:e.identifier,isHole:n,for:r}}console.warn(`fill-rule: "`+i+`" is currently not implemented.`)}let u=t,d=-999999999,f=e.subPaths.map(e=>{let n=e.getPoints(),r=-999999999,i=t,a=-999999999,o=t;for(let e=0;e<n.length;e++){let t=n[e];t.y>r&&(r=t.y),t.y<i&&(i=t.y),t.x>a&&(a=t.x),t.x<o&&(o=t.x)}return d<=a&&(d=a+1),u>=o&&(u=o-1),{curves:e.curves,points:n,isCW:l.isClockWise(n),identifier:-1,boundingBox:new j(new U(o,i),new U(a,r))}});f=f.filter(e=>e.points.length>1);for(let e=0;e<f.length;e++)f[e].identifier=e;let p=f.map(t=>c(t,f,u,d,e.userData?e.userData.style.fillRule:void 0)),m=[];return f.forEach(e=>{if(!p[e.identifier].isHole){let t=new C;t.curves=e.curves,p.filter(t=>t.isHole&&t.for===e.identifier).forEach(e=>{let n=f[e.identifier],r=new he;r.curves=n.curves,t.holes.push(r)}),m.push(t)}}),m}static getStrokeStyle(e,t,n,r,i){return e=e===void 0?1:e,t=t===void 0?`#000`:t,n=n===void 0?`miter`:n,r=r===void 0?`butt`:r,i=i===void 0?4:i,{strokeColor:t,strokeWidth:e,strokeLineJoin:n,strokeLineCap:r,strokeMiterLimit:i}}static pointsToStroke(n,r,i,a){let o=[],s=[],c=[];if(t.pointsToStrokeWithBuffers(n,r,i,a,o,s,c)===0)return null;let l=new L;return l.setAttribute(`position`,new e(o,3)),l.setAttribute(`normal`,new e(s,3)),l.setAttribute(`uv`,new e(c,2)),l}static pointsToStrokeWithBuffers(e,t,n,r,i,a,o,s){let c=new U,l=new U,u=new U,d=new U,f=new U,p=new U,m=new U,h=new U,g=new U,_=new U,v=new U,y=new U,b=new U,x=new U,S=new U,C=new U,w=new U;n=n===void 0?12:n,r=r===void 0?.001:r,s=s===void 0?0:s,e=re(e);let T=e.length;if(T<2)return 0;let E=e[0].equals(e[T-1]),D,O=e[0],k,A=t.strokeWidth/2,ee=1/(T-1),j=0,M,N,P,F,I=!1,te=0,L=s*3,R=s*2;z(e[0],e[1],c).multiplyScalar(A),h.copy(e[0]).sub(c),g.copy(e[0]).add(c),_.copy(h),v.copy(g);for(let n=1;n<T;n++){D=e[n],k=n===T-1?E?e[1]:void 0:e[n+1];let r=c;if(z(O,D,r),u.copy(r).multiplyScalar(A),y.copy(D).sub(u),b.copy(D).add(u),M=j+ee,N=!1,k!==void 0){z(D,k,l),u.copy(l).multiplyScalar(A),x.copy(D).sub(u),S.copy(D).add(u),P=!0,u.subVectors(k,O),r.dot(u)<0&&(P=!1),n===1&&(I=P),u.subVectors(k,D),u.normalize();let e=Math.abs(r.dot(u));if(e>2**-52){let n=A/e;u.multiplyScalar(-n),d.subVectors(D,O),f.copy(d).setLength(n).add(u),C.copy(f).negate();let r=f.length(),i=d.length();d.divideScalar(i),p.subVectors(k,D);let a=p.length();switch(p.divideScalar(a),d.dot(C)<i&&p.dot(C)<a&&(N=!0),w.copy(f).add(D),C.add(D),F=!1,N?P?(S.copy(C),b.copy(C)):(x.copy(C),y.copy(C)):H(),t.strokeLineJoin){case`bevel`:ne(P,N,M);break;case`round`:W(P,N),P?V(D,y,x,M,0):V(D,S,b,M,1);break;default:let e=A*t.strokeMiterLimit/r;if(e<1){if(t.strokeLineJoin!==`miter-clip`){ne(P,N,M);break}W(P,N),P?(p.subVectors(w,y).multiplyScalar(e).add(y),m.subVectors(w,x).multiplyScalar(e).add(x),B(y,M,0),B(p,M,0),B(D,M,.5),B(D,M,.5),B(p,M,0),B(m,M,0),B(D,M,.5),B(m,M,0),B(x,M,0)):(p.subVectors(w,b).multiplyScalar(e).add(b),m.subVectors(w,S).multiplyScalar(e).add(S),B(b,M,1),B(p,M,1),B(D,M,.5),B(D,M,.5),B(p,M,1),B(m,M,1),B(D,M,.5),B(m,M,1),B(S,M,1))}else N?(P?(B(g,j,1),B(h,j,0),B(w,M,0),B(g,j,1),B(w,M,0),B(C,M,1)):(B(g,j,1),B(h,j,0),B(w,M,1),B(h,j,0),B(C,M,0),B(w,M,1)),P?x.copy(w):S.copy(w)):P?(B(y,M,0),B(w,M,0),B(D,M,.5),B(D,M,.5),B(w,M,0),B(x,M,0)):(B(b,M,1),B(w,M,1),B(D,M,.5),B(D,M,.5),B(w,M,1),B(S,M,1)),F=!0}}else H()}else H();!E&&n===T-1&&G(e[0],_,v,P,!0,j),j=M,O=D,h.copy(x),g.copy(S)}if(!E)G(D,y,b,P,!1,M);else if(N&&i){let e=w,t=C;I!==P&&(e=C,t=w),P?(F||I)&&(t.toArray(i,0),t.toArray(i,9),F&&e.toArray(i,3)):(F||!I)&&(t.toArray(i,3),t.toArray(i,9),F&&e.toArray(i,0))}return te;function z(e,t,n){return n.subVectors(t,e),n.set(-n.y,n.x).normalize()}function B(e,t,n){i&&(i[L]=e.x,i[L+1]=e.y,i[L+2]=0,a&&(a[L]=0,a[L+1]=0,a[L+2]=1),L+=3,o&&(o[R]=t,o[R+1]=n,R+=2)),te+=3}function V(e,t,r,i,a){c.copy(t).sub(e).normalize(),l.copy(r).sub(e).normalize();let o=Math.PI,s=c.dot(l);Math.abs(s)<1&&(o=Math.abs(Math.acos(s))),o/=n,u.copy(t);for(let t=0,r=n-1;t<r;t++)d.copy(u).rotateAround(e,o),B(u,i,a),B(d,i,a),B(e,i,.5),u.copy(d);B(d,i,a),B(r,i,a),B(e,i,.5)}function H(){B(g,j,1),B(h,j,0),B(y,M,0),B(g,j,1),B(y,M,0),B(b,M,1)}function ne(e,t,n){t?e?(B(g,j,1),B(h,j,0),B(y,M,0),B(g,j,1),B(y,M,0),B(C,M,1),B(y,n,0),B(x,n,0),B(C,n,.5)):(B(g,j,1),B(h,j,0),B(b,M,1),B(h,j,0),B(C,M,0),B(b,M,1),B(b,n,1),B(C,n,0),B(S,n,1)):e?(B(y,n,0),B(x,n,0),B(D,n,.5)):(B(b,n,1),B(S,n,0),B(D,n,.5))}function W(e,t){t&&(e?(B(g,j,1),B(h,j,0),B(y,M,0),B(g,j,1),B(y,M,0),B(C,M,1),B(y,j,0),B(D,M,.5),B(C,M,1),B(D,M,.5),B(x,j,0),B(C,M,1)):(B(g,j,1),B(h,j,0),B(b,M,1),B(h,j,0),B(C,M,0),B(b,M,1),B(b,j,1),B(C,M,0),B(D,M,.5),B(D,M,.5),B(C,M,0),B(S,j,1)))}function G(e,n,r,a,s,f){switch(t.strokeLineCap){case`round`:s?V(e,r,n,f,.5):V(e,n,r,f,.5);break;case`square`:if(s)c.subVectors(n,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e),a?(u.toArray(i,3),d.toArray(i,0),d.toArray(i,9)):(u.toArray(i,3),o[7]===1?d.toArray(i,9):u.toArray(i,9),d.toArray(i,0));else{c.subVectors(r,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e);let t=i.length;a?(u.toArray(i,t-3),d.toArray(i,t-6),d.toArray(i,t-12)):(d.toArray(i,t-6),u.toArray(i,t-3),d.toArray(i,t-12))}}}function re(e){let t=!1;for(let n=1,i=e.length-1;n<i;n++)if(e[n].distanceTo(e[n+1])<r){t=!0;break}if(!t)return e;let n=[];n.push(e[0]);for(let t=1,i=e.length-1;t<i;t++)e[t].distanceTo(e[t+1])>=r&&n.push(e[t]);return n.push(e[e.length-1]),n}}},Mt=[-113,-76,-39,-2],Nt=[97,122],Pt=[`IN 3-4`,`IN 1-2`,`OUT 3-4`,`OUT 1-2`],Ft=[31,42.3,53.6,64.9,89.1,100.4,111.7,123],It=e=>22+Math.max(0,-2-e)*.19;function Lt(e){let t=document.createElement(`canvas`),n=e?3:6;t.width=300*n,t.height=200*n;let r=t.getContext(`2d`);r.scale(n,n),r.translate(150,0),r.textAlign=`center`,r.textBaseline=`middle`;let i=`#fff5de`,a=`#302d2c`,o=(e,t,n,a=2.9,o=i)=>{r.fillStyle=o,r.font=`bold `+a+`px Arial, sans-serif`,r.fillText(e,t,n)},s=(e,t,n)=>{let i=r.createRadialGradient(e,t,0,e,t,n);i.addColorStop(0,`rgba(9,8,7,.94)`),i.addColorStop(.75,`rgba(9,8,7,.54)`),i.addColorStop(1,`rgba(9,8,7,0)`),r.fillStyle=i,r.fillRect(e-n,t-n,2*n,2*n)},c=(e,t,n,a=i)=>{r.fillStyle=a,r.beginPath(),r.arc(e,t,n,0,Math.PI*2),r.fill()},l=r.createLinearGradient(-150,0,150,0);l.addColorStop(0,`#beb6a9`),l.addColorStop(.43,`#e1dbcb`),l.addColorStop(1,`#c9bfb0`),r.fillStyle=l,r.fillRect(-150,0,300,200),r.fillStyle=`#48484b`,r.fillRect(-150,34,300,79),r.fillStyle=`#555354`,r.fillRect(-150,0,300,33.85),r.fillStyle=`#2d2b2c`,r.fillRect(-150,33.8,300,.48),r.fillRect(-150,112.8,300,.46);let u=476,d=()=>(u=Math.imul(u,1664525)+0x3c6ef35f>>>0)/4294967296;for(let e=0;e<7e3;e++)r.fillStyle=d()<.5?`rgba(75,58,39,.047)`:`rgba(255,253,239,.049)`,r.fillRect(d()*355-205,d()*200,d()*76,.13);o(`UNIVERSAL AUDIO`,-102,16,5.1),o(`INPUT`,48,6.6,3.2),o(`OUTPUT`,106,6.6,3.2),o(`HOST`,77,29,2.4);for(let e of Ft)for(let t=0;t<5;t++)r.fillStyle=`#252225`,r.fillRect(e-4.45,24.3-t*3.7,8.9,2.05);for(let[e,t]of Mt.entries()){for(let[e,n]of[`VOC`,`GTR`,`FAST`].entries()){let i=t+(e-1)*7.5;o(n,i,38.6,2.2),r.fillStyle=`#201f21`,r.fillRect(i-2.55,40.5,5.1,1.3)}s(t,51.3,6.7),s(t,68.3,6.7),s(t,94.7,17),o(`76 COMPRESSOR`,t,59.7,2.78),o(`VINTAGE`,t,76.8,2.87),o(`GAIN `+(e+1),t,110,3.1);for(let e of[-1,1])c(t+e*7.3,106,.55);s(t,168,16),o(`INPUT `+(e+1),t,153,3,a)}for(let[e,t]of[-129,-97,-60,-23,14].entries())s(t,146.5,6.8),o(e?`INST`:`48V`,t,139.8,2.63,a);for(let e of Nt){s(e,147.2,7.2),s(e,164.4,7);for(let t of[-1,1])c(e+t*3.3,153,.42,a)}o(`VOLUME`,109.5,140,2.9,a),o(`HEADPHONES`,109.5,157.5,2.8,a),r.strokeStyle=a,r.lineWidth=.6,r.beginPath(),r.arc(109.5,152,2.6,-Math.PI,0),r.stroke(),r.fillStyle=a;for(let e of[106.5,111.4])r.fillRect(e,151.6,1.1,1.7);o(`MONITOR`,121,37.9,2.72),o(`SOURCE`,121,41.1,2.72);for(let e=0;e<4;e++)s(121,51.4+17*e,6.8),o(Pt[e],121,59.5+17*e,2.74);s(44,102,6.8),o(`MONO`,44,110,2.9),s(77,78.6,26),o(`MONITOR`,77,99.9,3.32);for(let e of[-1,1])c(77+e*11.3,95.7,.58);o(`VOLT`,68,46.6,8.4),r.strokeStyle=i,r.lineWidth=.5,r.strokeRect(81,43.2,16.9,6.9),r.fillStyle=i,r.fillRect(81,43.2,5.4,6.9),o(`4`,83.7,46.9,5.4,a),o(`76P`,92.2,46.9,5.4);let f=new J(t);return f.colorSpace=X,f.anisotropy=e?2:6,f}function Rt(e,t){let n=new C;n.moveTo(35,-27),n.lineTo(35,25.9),n.quadraticCurveTo(35,28.27,33,27.89),n.lineTo(2,22),n.lineTo(-77,22),n.lineTo(-82,21.5),n.lineTo(-93.1,20.45),n.quadraticCurveTo(-95,20.3,-95,18.6),n.lineTo(-95,-26),n.quadraticCurveTo(-95,-28,-93,-28),n.lineTo(34,-28),n.closePath();let r=e?5.5:284,i=new g(n,{depth:r,steps:1,bevelEnabled:e,bevelSize:.72,bevelThickness:.7,bevelSegments:t?1:3,curveSegments:t?2:4});i.rotateY(Math.PI/2),i.translate(-r/2,0,0);let a=i.attributes.position,o=i.attributes.uv;for(let t=0;t<a.count;t++){let n=a.getX(t),r=a.getY(t),i=a.getZ(t);e?o.setXY(t,(i+35+n*.76)/135,(r+31+n*.42)/61):o.setXY(t,(n+150)/300,1-(i>94.99?157-r:36+i)/200)}return i.scale(.001,.001,.001)}function zt(){let e=document.createElement(`canvas`);e.width=384,e.height=176;let t=e.getContext(`2d`);t.fillStyle=`#a57550`,t.fillRect(0,0,384,176);for(let e=0;e<400;e++){let n=e*.46-3;t.strokeStyle=e%3?`rgba(92,45,24,.24)`:`rgba(242,183,120,.27)`,t.lineWidth=.7+.46*Math.sin(e*81.3),t.beginPath();for(let r=0;r<=384;r+=8)t.lineTo(r,n+1.9*Math.sin(r*.021+n*.09)+.72*Math.sin(e*13.9+r*.055));t.stroke()}let n=new J(e);return n.colorSpace=X,new G({map:n,roughness:.48})}function Bt(t,n,r){let i=r?48:112,a=[],o=[],s=[],c=(e,t,n,r)=>{a.push(e*.001,t*.001,n*.001),o.push(r.r,r.g,r.b)},l=new D(4473928),u=new D(2236966),d=new D(9210246),f=new D(5394773),p=new D(0xfff8e6),m=[0,n-.68,n-.14,n];for(let e=0;e<4;e++)for(let n=0;n<i;n++){let r=n*2*Math.PI/i,a=e<2?t-e*.38-n%2*.21:t-(e===2?.71:1);c(a*Math.sin(r),m[e],a*Math.cos(r),e<2?n%2?u:l:e===2?d:f);let o=e*i+n,p=e*i+(n+1)%i;e<3&&s.push(o,p,p+i,o,p+i,o+i)}for(let e=0;e<i;e++){let r=e*2*Math.PI/i;c((t-1)*Math.sin(r),n,(t-1)*Math.cos(r),f),s.push(5*i,4*i+e,4*i+(e+1)%i)}c(0,n,0,f);let h=5*i+1;for(let e of[-.54,.54])c(e,n+.095,-t*.15,p),c(e,n+.095,-t+.53,p);s.push(h,h+2,h+3,h,h+3,h+1);let g=new L;return g.setAttribute(`position`,new e(a,3)),g.setAttribute(`color`,new e(o,3)),g.setIndex(s),g.computeVertexNormals(),g}function Vt(e,n){let{mesh:r,pivot:i,panel:o}=at(n),s=new G({map:Lt(n),metalness:.24,roughness:.39}),c=zt(),l=new G({color:0xd9d3c7,metalness:.59,roughness:.23}),u=new G({color:1118483,roughness:.75}),f=new G({color:3289397,metalness:.25,roughness:.32}),p=new G({color:0xa9a6a0,metalness:.32,roughness:.29}),m=new G({vertexColors:!0,metalness:.3,roughness:.31});r(e,Rt(!1,n),s);for(let t of[-1,1])r(e,Rt(!0,n),c,t*.1455);function h(t,i,a,o,s,c=!1,l=n?16:28){let u=[];for(let e=0;e<s.length;e+=2)u.push(new U(s[e]*.001,s[e+1]*.001));let f=r(e,new d(u,l),t,i*.001,a*.001,o*.001);c&&(f.rotation.x=Math.PI/2)}for(let e of[-118,118])for(let t of[-20,80])h(u,e,-31,t,[0,0,7,0,8,3.5]);for(let t of[-1,1])for(let n of[-23,83])for(let i of[-17,10]){let a=r(e,new ee(.0025,.0029,9e-4,12),l,t*.149,i*.001,n*.001);a.rotation.z=-t*Math.PI/2,o(e,u,t*.1495,i*.001,n*.001,11e-5,55e-5,.003).rotation.x=.64}function g(e,t,n,r=!1,i=!1){h(f,e,t,n,[5.45,0,5.35,.55,4.7,1,3.68,1],r),h(l,e,t,n,[4.7,.95,4.54,1.15,3.85,1.15],r),h(i?l:p,e,t,n,[3.57,.82,3.53,3.55,3.15,3.96,0,3.96],r)}for(let e of[-129,-97,-60,-23,14])g(e,10.5,95,!0);for(let t of Mt){g(t,22,15.3),g(t,22,32.3),h(u,t,-11,95,[13.4,0,13.2,1.06,12.2,1.48,10.99,1.48,10.85,.29,0,.29],!0),h(f,t,-11,95,[11.7,1.47,11.4,1.63,11.1,1.54,10.85,.5],!0),h(f,t,-11,95,[9.18,.23,9.12,1.09,8.74,1.46,3.43,1.46,3.09,.39],!0);for(let[e,n]of[[-4.42,0],[4.42,0],[0,-4.42]])h(u,t+e,-11+n,95,[1.73,1.24,1.6,1.56,0,1.56],!0,12);o(e,u,t*.001,-.0025,.09665,.0025,.0013,9e-4)}for(let e=0;e<4;e++)g(121,22,15.4+17*e,!1,e===3);g(44,22,66);for(let t of Nt){h(f,t,9.8,95,[6.36,0,6.1,.9,0,.9],!0),r(e,Bt(5.85,14,n),m,t*.001,.0098,.0959).rotation.set(Math.PI/2,t===97?.52:-.14,0),h(u,t,-7,95,[6.75,0,6.6,.72,5.48,1.19,0,1.19],!0),h(l,t,-7,95,[5.75,.65,5.61,1.83,4.16,1.83,4.16,3,5.3,3.4,5.24,17.5,4.75,18.3,0,18.3],!0),h(f,t,-7,95,[5.31,5,5.31,6.1,5.21,6.2,5.21,14.4,5.31,14.4,5.31,15.42],!0),h(u,t,-7,95,[4.71,18,4.87,18.7,4.87,26.8,3.52,34,0,34],!0);for(let e=0;e<3;e++)h(f,t,-7,95,[4.65,20+2*e,5,20.3+2*e,5,21+2*e,4.7,21.3+2*e],!0)}let _=[];for(let[t,a]of[...Mt,77].entries()){let o=t===4,s=o?41:58,c=o?20:13;h(u,a,22,s,[c+.27,0,c,.76,0,.76]);let l=i(e,a*.001,.02272,s*.001);l.userData.input=t,l.name=o?`MONITOR`:`GAIN `+(t+1),r(l,Bt(c,o?15.6:13.3,n),m),_.push(l)}let v=new t(new de(.008,36e-5,.00138),new ne({toneMapped:!1}),42),y=new _e,b=new D(3156777);function x(e,t,n){y.rotation.x=Math.atan(.19),y.position.set(t*.001,(It(n)+.21)*.001,n*.001),y.updateMatrix(),v.setMatrixAt(e,y.matrix),v.setColorAt(e,b)}for(let e=0;e<8;e++)for(let t=0;t<5;t++)x(e*5+t,Ft[e],-10.7-t*3.7);x(40,77,-10.7),v.setColorAt(40,new D(5423359).multiplyScalar(2)),y.position.set(.121,.02605,.0664),y.rotation.x=0,y.scale.set(.6,1,1),y.updateMatrix(),v.setMatrixAt(41,y.matrix),v.setColorAt(41,new D(0xffac43).multiplyScalar(2)),v.instanceColor.setUsage(a),e.add(v);let S=[..._,v],C=[.012,.07,.25,.6,.96],w=[9632368,0xb9f74f,0xffd447,0xff981c,0xff2a10].map(e=>new D(e).multiplyScalar(2.4)),T=new Float32Array(6),E=new Int8Array(6),O=!0,k=0;function j(e,t,n,r,i,a){k+=e;let o=O||i?1:1-Math.exp(-e*20);for(let e=0;e<5;e++){let n=(.5-A.clamp(t[e]??0,0,1))*Math.PI*5/3;_[e].rotation.y+=(n-_[e].rotation.y)*o}let s=O||!i||k>=.26;O=!1,s&&(k=0);let c=!1,l=Math.exp(-e*(i?3:5));for(let e=0;e<6;e++){let t=e<4?a[e+2]:e===4?n:r;if(T[e]=Math.max(T[e]*l,t),!s)continue;let i=0;for(;i<5&&T[e]>=C[i];)i++;if(i!==E[e]){E[e]=i,c=!0;for(let t=0;t<5;t++)v.setColorAt(e*5+t,t<i?w[t]:b)}}c&&(v.instanceColor.needsUpdate=!0)}return{moving:S,knobs:_,update:j}}var $=.001,Ht=1,Ut=29.125,Wt=21.875,Gt=e=>-103+Ut*e,Kt=e=>-16.625+Wt*e;function qt(e,t){let n=Math.round((e/$-Gt(0))/Ut),r=Math.round((t/$-Kt(0))/Wt);return n>=0&&n<8&&r>=0&&r<8?1+r*8+n:0}var Jt=e=>Math.min(1,Math.max(0,e)),Yt=2*Math.PI,Xt=[0xff8561,0xffbc59,0xffdf8a,8055499,5689332,9088255,0xb599ff,0xfa86be],Zt=1316377,Qt=2631722,$t=3749946,en=592140,tn=`#e6e5df`,nn=`#bfbdbc`,rn=`#99feda`;function an(e){let t=document.createElement(`canvas`),n=e?.625:1;t.width=1280*n,t.height=224*n;let r=t.getContext(`2d`,{alpha:!1});r.scale(n,n);let i=new J(t);i.colorSpace=X,i.anisotropy=e?2:6;let a=new Int16Array(8),o=new Int16Array(8),s=new Int16Array(8),c=Xt.map(e=>`#`+e.toString(16).padStart(6,`0`)),l=1,u=-1,d=-2;function f(t,n,f,p,m,h){if(l+=t,l<1/(e?10:16))return;let g=u!==h||d!==p;for(let e=0;e<8;e++){let t=0,r=0;for(let n=0;n<8;n++){let i=e*8+n;t=Math.max(t,m[i]||0),f.has(i+1)&&(r|=1<<n)}let i=Math.round(Jt(n[e]??.75)*100),c=Math.round(Jt(t)*12);(a[e]!==i||o[e]!==c||s[e]!==r)&&(g=!0),a[e]=i,o[e]=c,s[e]=r}if(g){u=h,d=p,l=0,r.fillStyle=`#080a10`,r.fillRect(0,0,1280,224),r.textBaseline=`middle`,r.textAlign=`left`,r.font=`bold 22px monospace`,r.fillStyle=tn,r.fillText(`CAMERA MIA`,14,17),r.fillStyle=p<0?`#aaaeb9`:rn,r.fillText(p<0?`■  STOP`:`▶  1.`+(p+1),1033,17),r.fillStyle=tn,r.fillText(Math.round(h)+` BPM`,1160,17);for(let e=0;e<8;e++){let t=e*160,n=c[e],i=a[e]/100,l=o[e];r.fillStyle=`#151821`,r.fillRect(t+4,41,152,174),r.fillStyle=n,r.fillRect(t+4,41,152,6),r.font=`bold 21px monospace`,r.fillText(`0`+(e+1),t+13,68),r.fillStyle=tn,r.fillText(a[e]+`%`,t+75,68),r.fillStyle=`#383d49`,r.fillRect(t+12,91,112,5),r.fillStyle=n,r.fillRect(t+12,91,112*i,5);for(let e=0;e<12;e++)r.fillStyle=e>=l?`#384251`:e>9?`#ffbf5b`:rn,r.fillRect(t+135,175-8*e,10,6);r.fillStyle=n;for(let n=0;n<38;n++){let a=Math.sin(n*.84+e)*.56+Math.cos(n*(e+3)*.131)*.44,o=1+Math.abs(a)*(.56+.44*Math.sin(n*.34))*i*(26+l*.68);r.fillRect(t+12+3*n,140-o,2,o*2)}for(let i=0;i<8;i++)r.fillStyle=p===i?tn:s[e]&1<<i?n:`#343746`,r.fillRect(t+12+i*17,190,13,12)}i.needsUpdate=!0}}return{map:i,redraw:f}}function on(n,r){let i=[],s=[],c=new G({vertexColors:!0,roughness:.48,metalness:.27}),l=new G({vertexColors:!0,roughness:.77,metalness:.038}),u=new ne({vertexColors:!0});function d(e,t,n,r,i,a,o=l){let s=new D(a),c=t.getAttribute(`position`),d=t.getAttribute(`normal`),f=new Float32Array(c.count*3);for(let e=0;e<c.count;e++){let t=o===u?1:.86+.14*d.getY(e);f[3*e]=s.r*t,f[3*e+1]=s.g*t,f[3*e+2]=s.b*t}t.setAttribute(`color`,new P(f,3)),t.deleteAttribute(`uv`);let p=new N(t,o);return p.position.set(n*$,r*$,i*$),e.add(p),p}function f(e,t,r,i,a,o,s,c=0,u=l,f=n){return d(f,c?new ke(a*$,o*$,s*$,1,c*$):new de(a*$,o*$,s*$),t,r,i,e,u)}function p(e,t,i,a,o,s,c=l,u=n){return d(u,new ee(o*$,o*$,s*$,r?16:32),t,i,a,e,c)}f(Zt,0,-15,0,376,21,314,3.8,c),f(en,0,-5,0,378,1.9,316,.8),f(2565932,0,-1.7,0,380,5.4,318,2.4,c),f(2171174,0,.7,0,377,.62,315,.25);for(let e of[-1,1]){for(let t of[-137,137])p(en,168*e,-26.75,t,11,2.5);for(let t=0;t<18;t++)f(en,188.03*e,-14,-115+t*6,.26,6,2.6);for(let t of[-141,141])p(3552825,180*e,1.08,t,1.43,.22,c)}for(let e=0;e<8;e++){let t=-137+e*19;for(let[e,n,r]of[[en,6.7,1.7],[7829626,5.3,1.95],[en,3.4,2.1]])p(e,t,-13,-157,n,r,c).rotation.x=Math.PI/2}for(let e of[51,72,93,135,156])f(en,e,-13,-157,13,6,1.8,.53);let h=document.createElement(`canvas`),g=r?3:6;h.width=380*g,h.height=318*g;let _=h.getContext(`2d`);_.scale(g,g),_.translate(190,159),_.textBaseline=`middle`,_.textAlign=`center`;let v=new J(h);v.colorSpace=X,v.anisotropy=r?2:6;let y=new ne({map:v,alphaTest:.16}),b=[],x=[],S=[];function C(e,t,n,r,i,a,o=3.1,s=tn){let c=b.length/3;for(let[a,o]of[[-1,-1],[-1,1],[1,1],[1,-1]]){let s=e+a*r*.5,c=t+o*i*.5;b.push(s*$,n*$,c*$),x.push(.5+s/380,.5-c/318)}S.push(c,c+1,c+2,c,c+2,c+3),_.font=`600 `+o+`px Arial, sans-serif`,_.fillStyle=s;let l=a.split(`|`);l.forEach((n,i)=>_.fillText(n,e,t+(i-.5*(l.length-1))*o*1.14,r-1))}function w(e,t,n,i,a=``,o=3.1,s=tn){f(en,e,1.11,t,n+.68,.24,i+.68),f(Qt,e,1.88,t,n,1.76,i,r?0:.66),a&&C(e,t,2.84,n-.4,i-.3,a,o,s)}f(723983,-1,1.14,-78,239,.36,48,.15);let T=an(r),E=new N(new o(.232,.0415),new ne({map:T.map}));E.rotation.x=-Math.PI/2,E.position.set(-.001,.00142,-.078),n.add(E);for(let e=0;e<8;e++){let t=Gt(e);for(let n of[-1,1]){let r=-78+37.8*n;w(t,r,26.8,12.7),f(n>0?Xt[e]:e===0?0xf9dfaa:6120816,t,2.79,r-n*3,20.8,.17,1.3,0,u)}}f(en,-136.9,1.26,59.7,21.2,.64,174,.31),f(1973794,-137,1.65,59.7,19,.49,172,.2);for(let e=0;e<31;e++)f(e===15?0xf7dfc7:7898260,-131.6,1.961,-21+e*5.36,.98,.15,3.96,0,u);for(let[e,t]of[`Sets`,`Setup`,`Learn`,`User`].entries())w(-176.1+e*14.35,-115.7,13.8,12.5,t,2.52,nn);w(-132.9,-93,12.7,12.8,`Undo`,2.4),w(-132.9,-63.5,12.7,12.8,`Save`,2.4);for(let[e,t]of[`▣`,`□`,`M`,`S`].entries())w(-176.1+e*14.35,-40.2,13.8,12.5,t,3.6);for(let[e,t,n]of[[4.5,17,`Tap|Tempo`],[19.8,12.5,`● ○`],[31.4,10,`Quantize`],[54.5,10.7,`Fixed Length`],[66,10.7,`Automate`],[88.7,10,`New`],[100.1,10.9,`⌗`],[115.1,17.4,`◎`],[136.4,19.1,`▶`]])w(-169.4,e,27.5,t,n,e===136.4?7:e===115.1?6:n===`⌗`?4:2.9,e===136.4?rn:e===115.1?`#ff8979`:tn);for(let[e,t]of[`◠`,`▥`,`▣`,`|||`].entries())w(131+e*14.3,-115.7,13.7,12.5,t,4.2);w(130.5,-93,12.7,12.8,`+`,5.9),w(130.5,-63.5,12.7,12.8,`⇄`,5.9),w(130.5,-40.2,12.7,12.7),f(0xfaf1c6,130.5,2.8,-43,9.3,.16,1.2,0,u);for(let e=0;e<8;e++)w(130.5,Kt(e),12.7,19.55,[`1/32t`,`1/32`,`1/16t`,`1/16`,`1/8t`,`1/8`,`1/4t`,`1/4`][e]+`|▷`,2.8,e===3?rn:nn);let O=163.2;w(O,-26.9,39.6,39.6);for(let[e,t,n]of[[0,-13,`⌃`],[-14,0,`‹`],[14,0,`›`],[0,13,`⌄`]])C(O+e,-26.9+t,2.86,8,8,n,5.8);w(O,-26.9,13,13,`·`,5.4);for(let[e,t,n,r]of[[4.9,19.4,`⠿`,`▥`],[21.25,12.1,`Scale`,`Layout`],[48.6,18.3,`Repeat`,`Accent`],[68.1,14.4,`Double|Loop`,`Duplicate`],[83.6,14.7,`Convert`,`Delete`],[141,9.1,`Shift`,`Select`]])w(153.2,e,19.45,t,n,e===4.9?6.6:2.83),w(173.2,e,19.45,t,r,e===4.9?6.6:2.83);w(O,113.5,39.6,39.5),C(O,101.4,2.84,16,10,`Octave|⌃`,3),C(O,125.45,2.84,16,10,`⌄|Octave`,3),C(153.2,113.5,2.84,17,7,`Page  ‹`,3),C(173.2,113.5,2.84,17,7,`›  Page`,3);let k=new L;k.setAttribute(`position`,new e(b,3)),k.setAttribute(`uv`,new e(x,2)),k.setIndex(S),k.computeVertexNormals(),n.add(new N(k,y));function A(t,a,o,u,h=-1){let g=new m;g.position.set(t*$,Ht*$,a*$),n.add(g),h>=0&&(g.userData.encoder=h,s.push(g),i.push(g)),p(en,t,1.19,a,o+1.55,.37),p(5329237,t,1.4,a,o+.8,.22,c);let _=o>14?r?40:76:r?20:44,v=[[.91,.56],[1,1.07],[1,u-1.42],[.98,u-.55],[.905,u-.1],[.831,u],[.784,u-.32],[.008,u-.28]],y=[],b=[];for(let e=0;e<v.length;e++){let[t,n]=v[e];for(let r=0;r<_;r++){let i=r*Yt/_,a=o*t-(r&1&&e>0&&e<3?.265:0);if(y.push(a*Math.sin(i)*$,n*$,a*Math.cos(i)*$),e){let t=e*_+r,n=e*_+(r+1)%_;b.push(t-_,n-_,t,n-_,n,t)}}}let x=new L;x.setAttribute(`position`,new e(y,3)),x.setIndex(b),x.computeVertexNormals(),d(g,x,0,0,0,$t),p(2368810,0,u-.215,0,o*.78,.18,l,g),o>14?(p(en,0,u-.095,-o*.535,3.54,.1,l,g),p(3355191,0,u-.04,-o*.535,3.06,.09,l,g)):f(0xd0cec5,0,u-.035,-o*.517,1.06,.17,o*.441,0,l,g)}for(let e=0;e<8;e++)A(Gt(e),-137,6.42,15.46,e);A(-169.4,-78,12.41,12.6),A(-169.4,-18,8.2,12.8),A(163.25,-78,19.22,8.2),f(en,-1.06,1.21,59.94,234,.54,175.8,.26);let j=new ke(.02675,.00385,.01966,r?1:2,.00138),M=j.getAttribute(`normal`),F=new Float32Array(3*M.count);for(let e=0;e<M.count;e++){let t=.36+.64*Math.max(0,M.getY(e));F.set([t,t,t],3*e)}j.setAttribute(`color`,new P(F,3));let I=new t(j,new ne({vertexColors:!0}),64);I.userData.matrix=!0,I.instanceMatrix.setUsage(a),i.push(I),n.add(I);let te=new ce,R=new D,z=new D(0xffefd7),B=Xt.map(e=>new D(e)),V=B.map(e=>new D(0xbebed9).lerp(e,.13)),H=new Int16Array(64).fill(-1),U=new Int16Array(64).fill(-1);function W(e,t,n,r,i,a,o){let c=!1,l=!1;for(let n=0;n<8;n++){let r=s[n],i=(.5-Jt(t[n]??.75))*4.79,a=i-r.rotation.y;Math.abs(a)>1e-5&&(r.rotation.y=o||Math.abs(a)<.001?i:r.rotation.y+a*(1-Math.exp(-e*21)))}for(let e=0;e<64;e++){let t=e>>3,a=e&7,s=Math.round(32*Jt(i[e]||0)),u=n.has(e+1),d=r===a,f=s+(u?64:0)+(d?128:0);if(f!==H[e]){H[e]=f;let n=u?B[t]:V[t];R.copy(n).multiplyScalar((u?1.03:.7)*(.962+e*37%11*.006)),d&&R.lerp(z,u?.46:.28),s&&R.lerp(u?z:B[t],s/34).multiplyScalar(1+s*.014),I.setColorAt(e,R),l=!0}let p=o?0:s;p!==U[e]&&(U[e]=p,te.makeTranslation(Gt(a)*$,(3.59-p*.04)*$,Kt(t)*$),I.setMatrixAt(e,te),c=!0)}c&&(I.instanceMatrix.needsUpdate=!0),l&&I.instanceColor&&(I.instanceColor.needsUpdate=!0),T.redraw(e,t,n,r,i,a)}return W(0,[],new Set,-1,[],96,!0),I.instanceColor?.setUsage(a),I.computeBoundingSphere(),I.boundingSphere&&(I.boundingSphere.radius+=.0013),{moving:i,encoders:s,pads:I,update:W}}async function sn(e,n,r,a){let c=new m;c.rotation.y=-Math.PI/2,c.position.set(1.55,0,0),e.add(c);let l={},u=new Map;function f(e){return typeof e==`number`?(u.has(e)||u.set(e,new G({color:e,roughness:.65})),u.get(e)):e}let h=e=>new ne({color:e});function _(e,t,n,r,i,a){let o=new N(t,f(n));return e.add(o),o.position.set(r,i,a),o}function v(e,t,r,i,a,o,s,c,l=0){return _(e,l?new ke(o,s,c,n?1:2,l):new de(o,s,c),t,r,i,a)}function y(e,t,r,i,a,o,s,c=!1){let l=_(e,new ee(o,o,s,n?20:36),t,r,i,a);return c&&(l.rotation.x=Math.PI/2),l}function b(e,t,r,i=.003){let a=new W(r.map(e=>new Y(...e)));return _(e,new B(a,n?16:36,i,n?5:9,!1),t,0,0,0)}function S(e,t,n,r,i){let a=new m;return t.add(a),a.position.set(n,r,i),e&&(a.userData.id=e,l[e]=a),a}function w(e,t){let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`),a=new J(r);return a.colorSpace=X,a.anisotropy=n?1:4,{ctx:i,map:a,material:new ne({map:a})}}let T=855571,E=2960691,O=0xc31b10,k=new G({color:0xb8b3a5,metalness:.43,roughness:.24}),j=h(0xff673a),M=h(6328063),P=h(7339909),F=S(`lamp`,c,.29,.12,-.33),I=S(`bag`,e,-.54,-.529,-1.628);v(I,1974315,0,0,0,.265,.432,.197,.069),v(I,2763316,0,-.066,.099,.216,.177,.084,.036),b(I,1249818,[[-.067,.181,0],[-.049,.267,0],[.05,.267,0],[.067,.18,0]],.012),v(I,0x9a6e42,0,-.013,.142,.066,.028,.01);let L=S(`desk`,c,0,0,0),R=mt();v(L,R.material,0,0,0,1.57,.04,.68,.007),v(L,T,0,.16,-.22,1.49,.025,.21,.005);for(let e of[-.694,.694])v(L,T,e,-.37,0,.06,.74,.57),v(L,T,e*.84,.09,-.22,.066,.15,.17);v(L,T,0,.09,-.23,.22,.14,.12);let z=S(`key`,L,0,-.086,.16);v(z,1775905,0,-.026,0,1.32,.022,.34,.005),v(z,T,0,.001,0,.446,.024,.15,.009),v(z,O,0,.001,.076,.435,.009,.002);let V=S(``,z,-.547,-.011,.036);V.rotation.y=-.23,v(V,T,0,0,0,.043,.012,.091,.005);for(let e=0;e<15;e++)y(V,e===0?O:e%2?E:0xbdb7b7,(e%3-1)*.012,.006,Math.floor(e/3)*.016-.032,.0037,.002);for(let e=0;e<2;e++){let t=S(``,z,.499+e*.08,.001,.079-e*.031);t.rotation.y=e?.017:-.17,v(t,e?0xe2dacb:9801573,0,0,0,.076,.026,.13,.002),v(t,0xf5ebdf,0,-.003,.002,.077,.016,.131)}let H=S(`mouse`,z,.357,.01,.015);ut(H,n);let K=S(`mac`,L,-.435,.036,.093);K.rotation.y=.148,v(K,k,0,0,0,.325,.016,.228,.008);let ae=S(``,K,0,.009,-.106);ae.rotation.x=-.19,v(ae,T,0,.105,0,.325,.213,.008,.004),v(K,8947338,0,.009,.064,.148,.002,.081,.003),pt(S(``,K,0,0,-.038),!0,n);let q=pt(z,!1,n),oe=-1,se=0,le=S(`monitor`,L,0,.46,-.156);function ue(e){let t=e.getAttribute(`position`),n=1.8;for(let e=0;e<t.count;e++){let r=t.getX(e);t.setZ(e,t.getZ(e)+n-Math.sqrt(n*n-r*r))}return e.computeVertexNormals(),e}_(le,ue(new de(.627,.358,.026,40,1,1)),T,0,0,0),_(le,ue(new de(.623,.008,.003,32,1,1)),1579035,0,-.174,.014),y(le,P,.29,-.174,.041,85e-5,.0015,!0),v(le,T,0,-.185,-.028,.036,.195,.037);for(let e of[-1,1])v(le,E,(e<0?.045:.072)*e,-.281,-.013,e<0?.103:.17,.008,.029).rotation.y=-.23*e;let{left:fe,right:pe,update:ge}=Et(n,r),_e=v(ae,fe,0,.107,.005,.311,.189,.002),ve=_(le,ue(new o(.608,.336,48,1)),pe,0,.002,.0139);for(let e of[-.148,.148])for(let t=0;t<38;t++)v(K,4474186,e,.009,-.092+t*.00262,.009,4e-4,89e-5);v(ae,T,0,.2,.006,.034,.007,.001),y(ae,2697794,0,.2,.007,.0013,9e-4,!0);let ye=S(`adam`,L,.588,.359,-.219),xe=[],Se=new G({color:2105638,roughness:.72,side:2}),Te=new G({color:1315864,roughness:.44,side:2}),De=new G({color:0xc89650,roughness:.39,metalness:.51}),Oe=h(131588),Ae=w(512,64);Ae.ctx.textAlign=`center`,Ae.ctx.fillStyle=`#cecabb`,Ae.ctx.font=`600 42px sans-serif`,Ae.ctx.fillText(`ADAM AUDIO`,256,46),Ae.material.alphaTest=.4;for(let e of[-1,1]){let t=S(``,ye,.588*(e-1),0,0);t.rotation.y=-e*.2,v(t,T,0,0,-.021,.207,.344,.165,.006);let r=new C;r.moveTo(-.103,-.169),r.lineTo(.103,-.169),r.lineTo(.103,.14),r.lineTo(.074,.17),r.lineTo(-.074,.17),r.lineTo(-.103,.14),r.closePath();let i=new he;i.absarc(0,-.036,.084,0,Math.PI*2),r.holes.push(i);function a(e,n,i,a){let o=new he;o.moveTo(e-i,n-a),o.lineTo(e+i,n-a),o.lineTo(e+i,n+a),o.lineTo(e-i,n+a),o.closePath(),r.holes.push(o),v(t,Oe,e,n,.063,2*i,2*a,.002)}a(0,.098,.053,.031);for(let e of[-1,1])a(.049*e,-.145,.037,.011);_(t,new g(r,{depth:.038,curveSegments:n?10:17,bevelSegments:2,bevelSize:.003,bevelThickness:.003}),1381914,0,0,.063);function s(e,r,i){let a=new d(e.map(([e,t])=>new U(e,t)),n?40:76).rotateX(Math.PI/2);return _(t,a,r,0,-.036,i)}xe.push(s([[0,.018],[.012,.017],[.02,.014],[.027,.007],[.031,.003],[.035,.004],[.045,.012],[.057,.022],[.067,.029],[.069,.03]],Se,.073)),s([[.066,-.002],[.068,.003],[.071,.006],[.074,.0065],[.077,.004],[.079,.001],[.082,0],[.085,.002],[.089,0]],Te,.104),_(t,new ie(.09,.0014,6,56),T,0,-.036,.104);for(let e=0;e<8;e++){let n=e*Math.PI/4+.195;y(t,E,Math.sin(n)*.087,-.036+.087*Math.cos(n),.105,.0017,.001,!0)}for(let e=0;e<7;e++){let n=.078+e*.0066;v(t,De,0,n,.089,.036,.0043,.002).rotation.x=.74,v(t,6570784,0,n+.002,.087,.036,.0025,.001).rotation.x=-.65}for(let e of[-1,1])v(t,723727,.038*e,.098,.091,.004,.061,.041).rotation.y=-e*1.04,v(t,1184538,0,.098+.027*e,.091,.098,.003,.022).rotation.x=e*.42,v(t,197380,.049*e,-.154,.088,.072,.002,.033).rotation.x=-.14;_(t,new o(.087,.011),Ae.material,0,.054,.1045),y(t,P,0,.145,.105,.0025,.005,!0)}let je=Vt(S(`volt`,L,.015,.052,.054),n),Me=S(`push`,L,.435,.048,.045);Me.rotation.y=-.08;let Ne=on(Me,n),Pe=st(S(`mic`,L,.338,.202,-.081),n),Fe=(e,t,r=.0035)=>{let i=new W(t.map(e=>new Y(...e))),a=t.length*(n?5:9),o=i.getPoints(a).map(e=>(e.y=Math.max(e.y,-.744+r),e.z=Math.max(e.z,-.37),e));_(L,new B(new W(o),a,r,n?5:8),e,0,0,0)};Fe(O,[[.341,.212,-.062],[.315,.166,-.077],[.32,.08,-.28],[.28,.032,-.354],[.28,-.04,-.36],[.25,-.32,-.32],[.26,-.59,-.19],[.325,-.727,-.12],[.48,-.738,-.1],[.51,-.738,.08],[.439,-.738,.189],[.28,-.738,.12],[.39,-.737,-.1],[.52,-.72,-.16],[.441,-.735,-.285],[.242,-.738,-.306],[.118,-.72,-.19],[-.018,-.68,-.18],[-.064,-.38,-.333],[-.061,-.076,-.355],[-.071,.012,-.359],[-.079,.054,-.281],[-.106,.037,-.162],[-.118,.052,-.057],[-.118,.052,.025]],.0042),Fe(T,[[-.58,.29,-.315],[-.534,.18,-.34],[-.485,.073,-.357],[-.451,-.095,-.36],[-.427,-.448,-.287],[-.367,-.703,-.21],[-.251,-.736,-.18],[-.204,-.701,-.137],[-.093,-.584,-.179],[-.047,-.63,-.173],[-.047,-.656,-.165]],.004),Fe(T,[[.588,.29,-.314],[.61,.12,-.362],[.55,.006,-.36],[.58,-.275,-.32],[.537,-.604,-.18],[.468,-.721,-.105],[.318,-.716,-.106],[.243,-.578,-.146],[.193,-.625,-.18],[.189,-.656,-.191]],.0041),Fe(T,[[0,.384,-.25],[.03,.22,-.336],[-.009,.12,-.361],[.017,-.02,-.358],[.014,-.35,-.34],[-.03,-.713,-.284],[-.167,-.729,-.254],[-.246,-.729,-.192],[-.236,-.728,-.079],[-.19,-.724,-.17],[-.24,-.695,-.233],[-.25,-.635,-.216],[-.214,-.623,-.165],[-.159,-.656,-.165]]),Fe(0xd0cec5,[[-.515,.037,-.003],[-.656,.032,.016],[-.783,.025,.201],[-.796,-.032,.22],[-.808,-.665,.235],[-.724,-.73,.385],[-.439,-.727,.315],[-.413,-.715,.218],[-.254,-.729,.238],[-.177,-.736,.08],[-.066,-.667,.06],[.01,-.527,-.061],[.084,-.605,-.168],[.077,-.656,-.191]],.0033),Fe(T,[[.105,-.72,-.191],[.295,-.739,-.215],[.322,-.715,-.335],[.481,-.727,-.356],[.705,-.735,-.315],[.897,-.738,-.268],[1.015,-.723,-.341],[1.03,-.53,-.393]],.005),Fe(T,[[-.131,-.72,-.165],[-.26,-.739,-.161],[-.385,-.731,-.265],[-.621,-.736,-.333],[-.831,-.739,-.18],[-1.11,-.72,-.233],[-1.145,-.482,-.382]],.0045);let Ie=[`ath`,`aiaiai`].map((e,t)=>{let r=t?-.302:-.153,i=S(``,S(e,L,r,.21,-.184),0,0,0);return i.name=`headset`,lt(i,e,n),{id:e,pivot:i,x:r,progress:0}}),Le=Ie[1].pivot,Re=ot(L,f(1447451),.00195,n,[[Le,-.046,-.009,.049],[Le,-.046,-.009,.061],[Le,-.034,-.012,.075],[L,-.25,.182,-.104],[L,-.222,.153,-.049],[L,-.183,.041,.018],[L,-.158,.026,.089],[L,-.146,.025,.162],[L,-.085,.025,.19],[L,.014,.025,.192],[L,.089,.03,.203],[L,.112,.045,.181]]);Re.update();let ze=ct(S(`buds`,L,.015,.1888,-.132),n),Be=S(`phone`,L,-.205,.031,.18);v(Be,E,0,0,0,.078,.016,.158,.007);for(let e of[-.045,-.024])v(Be,T,-.04,.002,e,.003,.004,.014,.0013);v(Be,T,.04,.002,-.029,.003,.004,.021,.0013),v(Be,T,0,0,.08,.012,.004,.001,75e-5);let Ve=v(Be,T,0,.008,0,.071,.002,.148,.002);v(Be,T,0,.0092,-.064,.023,.001,.006,.001),y(Be,2040626,.008,.01,-.064,.0017,7e-4);let Z=S(`tape`,L,-.087,.0566,.242);v(Z,0x9998a3,0,0,0,.111,.073,.018,.005),v(Z,1513242,0,.003,0,.103,.057,.02);for(let e of[-1,1])y(Z,k,e*.024,0,.011,.014,.002,!0),y(Z,T,e*.024,0,.012,.007,.002,!0);v(Z,j,0,-.02,.011,.09,.003,.002);let He=S(`ring`,L,.225,.1828,-.157),Ue=new G({color:0xb5b3aa,roughness:.27,metalness:.82}),We=new G({color:2237224,roughness:.38,metalness:.63}),Ge=new o(1,1,n?48:100,8),Ke=Ge.attributes.position,qe=e=>.0036+.006*((1+Math.cos(e))*.5)**2,Je=[[.0095,-.87],[.0098,-1],[.0113,-1],[.0116,-.9],[.0116,.9],[.0113,1],[.0098,1],[.0095,.87],[.0095,-.87]];for(let e=0;e<Ke.count;e++){let t=Ke.getX(e)*Math.PI*2,[n,r]=Je[Math.round((Ke.getY(e)+.5)*8)];Ke.setXYZ(e,Math.sin(t)*n,r*qe(t),Math.cos(t)*n)}Ge.computeVertexNormals();let Ye=Ue.clone();Ye.side=2,_(He,Ge,Ye,0,0,0),v(He,We,0,0,.0101,.0189,.019,.005,.0024);for(let e of[-1,1]){let t=(t,n,r)=>[e*Math.sin(t)*r,qe(t)*n,r*Math.cos(t)];for(let e of[-1,1])b(He,Ue,Array.from({length:14},(n,r)=>t(.64+r*.159,e*.84,.01161)),45e-5),b(He,We,Array.from({length:13},(n,r)=>t(.68+r*.136,e*Math.sin(r*.83)*.57,.01169)),66e-5),b(He,Ue,Array.from({length:13},(n,r)=>t(.68+r*.136,e*Math.sin(r*.83)*.57,.01219)),27e-5);for(let e=0;e<3;e++){let n=t(.93+.51*e,0,.0117);_(He,new x(.00139),Ue,...n)}}let Xe=await new te().loadAsync(we+`art/leon.webp`);Xe.colorSpace=X,Xe.repeat.set(.434,.485),Xe.offset.set(.208,.198),Xe.anisotropy=4;let Ze=new G({map:Xe,color:0xfff9ea,bumpMap:Xe,bumpScale:.0011,roughness:.38,metalness:.24,displacementMap:Xe,displacementScale:66e-5}),Q=new o(.0176,.0176,n?36:96,n?36:96),Qe=Q.attributes.position;for(let e=0;e<Qe.count;e++){let t=Qe.getX(e),n=Qe.getY(e),r=Math.min(1,.0088/Math.hypot(t,n));Qe.setXY(e,t*r,n*r),Q.attributes.uv.setXY(e,.5+t*r/.0176,.5+n*r/.0176)}_(He,Q,Ze,0,0,.01264),_(He,new ie(.00884,49e-5,9,72),Ue,0,0,.0128);let $e=S(`logo`,c,-.405,.68,-.14),et=await new jt().loadAsync(we+`art/visionoir.svg`);for(let e of et.paths)for(let t of jt.createShapes(e)){let e=new g(t,{depth:51,bevelEnabled:!0,bevelSize:3,bevelThickness:4,bevelSegments:2});e.center(),e.scale(22e-5,-22e-5,22e-5),_($e,e,new G({color:0xf5cba1,emissive:9528138,metalness:.25,roughness:.27}),0,0,0)}let tt=S(`mirror`,e,-1.03,-.1491,-1.778);tt.rotation.x=-.105;let nt=new G({color:0xe1c494,metalness:.18,roughness:.43}),rt=new G({color:4532772,metalness:.7,roughness:.29});v(tt,2169890,0,0,-.048,.689,1.188,.05,.016);for(let e of[-1,1])v(tt,nt,e*.324,0,0,.039,1.192,.04,.008),v(tt,nt,0,e*.578,0,.68,.039,.041,.008),v(tt,rt,e*.312,0,.019,.016,1.128,.01,.002),v(tt,rt,0,e*.564,.634,.014,.01,.002),v(tt,k,e*.309,0,.022,.005,1.119,.005),v(tt,k,0,e*.559,.022,.619,.005,.005);let at=kt(tt,n,r),dt=S(`sponsor`,e,1.87,.55,1.288);dt.rotation.y=-Math.PI/2;let ft=it(dt,a,n,r);S(`bed`,e,-1.17,.08,.05),S(`rack`,e,1.79,.032,1.68);let ht=await Dt(e,l,n,r),gt=new i(0xff4801,.22,1.15),_t=new i(601599,1.26,1.6);gt.position.set(.29,.262,-.29),_t.position.set(.12,-.35,-.1),c.add(gt,_t);let vt=S(``,L,0,0,0);v(vt,M,0,-.035,.12,1.26,.009,.009);let yt=Ot(394522,.82);yt.blending=1,_(L,new o(1.96,1.18),yt,0,-.17,-.398).renderOrder=-2,_(L,new o(2.37,1.18),yt,0,-.7446,-.015).rotation.x=-Math.PI*.5;let bt=new s(0xffeee0,0x9c9bda,1.86),xt=new me(0xffe6d6,1.27);xt.position.set(.366,1.46,-1.7),xt.castShadow=!0,xt.shadow.mapSize.set(n?1024:2048,n?1024:2048),Object.assign(xt.shadow.camera,{left:-2.75,right:2.75,top:2.25,bottom:-2.25,near:.05,far:6}),xt.shadow.camera.updateProjectionMatrix(),xt.shadow.bias=-2e-4,xt.shadow.normalBias=.003,e.add(bt,xt),b(L,T,[[.137,.045,.182],[.145,.027,.235],[.236,.028,.252],[.203,.025,-.05],[.181,.037,-.147],[.091,.046,-.125],[.095,.043,-.021],[.095,.043,.024]],.0033),Fe(T,[[-.573,.044,.014],[-.691,.038,.071],[-.77,.028,.24],[-.815,-.07,.2],[-.8,-.664,.073],[-.645,-.718,.264],[-.514,-.724,.09],[-.48,-.737,-.012],[-.392,-.73,-.112],[-.25,-.725,-.165]],.0038);for(let e of[-.118,.095])y(L,E,e,.048,-.001,e<0?.009:.007,.044,!0),y(L,k,e,.048,.015,e<0?.0096:.0076,.012,!0);b(L,T,[[-.454,.032,.003],[-.291,.031,.065],[-.236,.043,-.043],[-.167,.05,.034],[-.128,.045,.042]],.003);for(let e of[-1,1]){let t=S(``,L,e<0?-.131:.105,-.723,e<0?-.165:-.191);v(t,T,0,0,0,.248,.041,.067,.013);for(let n=0;n<4;n++)y(t,E,(n-1.5)*.056,.022,0,.019,.003),n%2&&v(t,n===1&&e>0?0xe7e3dd:E,(n-1.5)*.056,.045,0,.029,.045,.031,.005);y(t,j,.113,.024,0,.003,.003)}let St=new ne({color:new D(.48,2.8,9.3)}),Ct=[[-.88,.124,-.359],[-.28,.176,-.352],[.62,.31,-.354],[1.12,.47,-.35],[1.01,.739,-.353],[.48,1.26,-.357]];b(vt,5526106,Ct,.0011);let wt=new W(Ct.map(e=>new Y(...e)));for(let e=0;e<=67;e++){let t=wt.getPointAt(e/67);y(vt,St,t.x,t.y,t.z,.004,.006,!0)}b(F,T,[[.016,-.099,.129],[.022,-.05,.139],[.011,-.014,.14],[0,.01,.139]],.0033);let Tt=S(``,F,0,.01,.14);Tt.rotation.x=-.64,y(Tt,T,0,0,0,.014,.025),y(Tt,h(0xffb03f),0,.013,0,.011,.002);function Ot(e,t){let n=w(128,128),r=n.ctx,i=r.createRadialGradient(64,64,0,64,64,64);for(let[e,t]of[[0,1],[.12,.84],[.36,.41],[.7,.095],[1,0]])i.addColorStop(e,`rgba(255,255,255,`+t+`)`);r.fillStyle=i,r.fillRect(0,0,128,128);let a=n.material;return a.color.setHex(e),a.transparent=!0,a.depthWrite=!1,a.blending=2,a.opacity=t,a.toneMapped=!1,a.userData.spill=!0,a}let At=Ot(0xff5707,.84),Mt=Ot(335097,.97);At.blending=Mt.blending=1,_(F,new o(.63,.43),At,-.032,.073,-.066),_(vt,new o(1.62,1.61),Mt,.061,-.29,-.396),_(vt,new o(1.26,.53),Mt,.01,-.743,-.123).rotation.x=-Math.PI*.5;let Nt=w(224,256),Pt=Nt.ctx;for(let e=0;e<256;e++){let t=e/255,n=108-88*t,r=Pt.createLinearGradient(112-n,0,112+n,0);for(let[e,n]of[[0,0],[.12,.43],[.37,.93],[.5,1],[.63,.93],[.88,.43],[1,0]])r.addColorStop(e,`rgba(255,255,255,`+n*Math.min(1,t*1.7,(1-t)*9)+`)`);Pt.fillStyle=r,Pt.fillRect(0,e,224,1)}Object.assign(Nt.material,{transparent:!0,depthWrite:!1,toneMapped:!1}),Nt.material.color.setHex(0xff6902),Nt.material.userData.spill=!0,_(F,new o(.402,.37),Nt.material,-.019,.143,-.064).renderOrder=1;let Ft=Ot(3317503,.86),It=[];for(let e=0;e<=67;e++){let t=wt.getPointAt(e/67);It.push(new o(.038,.038).translate(t.x,t.y,t.z+.004))}_(vt,re(It),Ft,0,0,0),It.forEach(e=>e.dispose());for(let e of[-.588,.588])v(S(``,L,e,.178,-.219),2105641,0,0,0,.234,.022,.205,.004);let Lt=w(1e3,470),Rt=Lt.ctx;Rt.fillStyle=`#beb8a8`,Rt.fillRect(0,0,1e3,470),Rt.fillStyle=`#232329`,Rt.fillRect(0,326,1e3,148),Rt.font=`bold 57px monospace`,Rt.fillText(`ETNA SONICA`,42,82),Rt.font=`38px monospace`,Rt.fillText(`DATA SISMIC   #01`,533,84),Rt.fillStyle=`#ece4d3`,Rt.font=`32px monospace`,Rt.fillText(`A     /     MATTEO NASINI`,33,404),v(Z,new G({map:Lt.map,roughness:.37}),0,1e-4,.0104,.102,.056,6e-4);for(let e of[-1,1]){_(Z,new ie(.013,.0013,6,40),T,.024*e,0,.0127);for(let t=0;t<8;t++)v(Z,E,.024*e+Math.cos(t*.785)*.009,Math.sin(t*.785)*.009,.013,.003,.003,9e-4);for(let t of[-.046,.046])y(Z,T,t,.026*e,.011,.002,.002,!0)}let zt=w(1e3,470),Bt=zt.ctx;Bt.fillStyle=`#25242a`,Bt.fillRect(0,0,1e3,470),Bt.fillStyle=`#d5cec2`,Bt.fillRect(18,16,964,296),Bt.fillStyle=`#17181d`,Bt.font=`600 55px monospace`,Bt.fillText(`B`,46,80),Bt.textAlign=`center`,Bt.fillText(`3   1   4   2`,500,82),Bt.fillStyle=`#efe8d4`,Bt.font=`36px monospace`,Bt.fillText(`ETNA SONICA   /   01`,500,412);let $=new G({map:zt.map,roughness:.42});_(Z,new o(.102,.056),$,0,0,-.0103).rotation.y=Math.PI;for(let e of[-1,1]){let t=e*.024;y(Z,T,t,0,-.011,.0135,.001,!0),y(Z,k,t,0,-.012,.007,.001,!0),y(Z,T,t,0,-.013,.0035,.001,!0);for(let e=0;e<6;e++){let n=e*Math.PI/3;v(Z,0xeee9dd,t+.005*Math.cos(n),.005*Math.sin(n),-.013,.0016,.0016,.001).rotation.z=n}_(Z,new ie(.013,7e-4,6,36),E,t,0,-.012);for(let e of[-.03,.03])y(Z,E,t*1.97,e,-.009,.0018,.002,!0)}v(Z,T,0,0,-.011,.016,.009,.002,.001);for(let e=-2;e<=2;e++)v(Z,0xdbd6c6,e*.003,0,-.0121,38e-5,.004,2e-4);let Ht=w(128,128),Ut=Ht.ctx.createRadialGradient(64,64,1,64,64,64);Ut.addColorStop(0,`#000e`),Ut.addColorStop(1,`#0000`),Ht.ctx.fillStyle=Ut,Ht.ctx.fillRect(0,0,128,128),Ht.material.transparent=!0,Ht.material.depthWrite=!1,Ht.material.userData.spill=!0;for(let[e,t,n,r]of[[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51],[-.09,.24,.21,.08]])_(L,new o(n,r),Ht.material,e,.021,t).rotation.x=-1.57;for(let[e,t]of[[-.131,-.165],[.105,-.191]])_(L,new o(.505,.181),Ht.material,e,-.744,t).rotation.x=-Math.PI*.5;let Wt=_(L,new o(.048,.04),Ht.material,.225,.1728,-.157);Wt.rotation.x=-Math.PI*.5;for(let[e,t,n,r]of[[-.302,-.211,.192,.226],[-.153,-.211,.192,.226],[.015,-.132,.081,.047]])_(L,new o(n,r),Ht.material,e,.17286,t).rotation.x=-Math.PI*.5;let Gt=new Set([...Object.values(l),...Pe.moving,...ze.moving,...Ie.map(e=>e.pivot),Re.wire,ae,Ve,...xe,...je.moving,...Ne.moving,...q,vt]),Kt=new Map;c.updateMatrixWorld(!0),c.traverse(e=>{if(e instanceof N&&e.material.userData?.spill&&e.layers.set(1),!(e instanceof N)||e instanceof t||Gt.has(e)||Array.isArray(e.material)||e.material.transparent)return;let n=e.parent;for(;n!==c&&!Gt.has(n);)n=n.parent;Kt.has(n)||Kt.set(n,new Map);let r=Kt.get(n);r.has(e.material)||r.set(e.material,[]),r.get(e.material).push(e)}),Kt.forEach((e,t)=>e.forEach((e,n)=>{if(e.length<2)return;let r=t.matrixWorld.clone().invert(),i=e.map(e=>{let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();return t.applyMatrix4(r.clone().multiply(e.matrixWorld)),t}),a=re(i);if(a){_(t,a,n,0,0,0);for(let t of e)t.removeFromParent(),t.geometry.dispose();i.forEach(e=>e.dispose())}})),c.traverse(e=>{e instanceof N&&!e.material.transparent&&(e.castShadow=!0,e.receiveShadow=!0)});let qt=!1,Jt=!1,Yt=!1,Xt=0,Zt=0,Qt=0,$t=``,en=!1,tn=0,nn=0;function rn(e,t){e===`note`&&t!==void 0&&(oe=t,se=performance.now()+165),(e===`desk`||e===`key`)&&(Jt=!Jt,!Jt&&$t===`mouse`&&($t=``)),e===`mouse`&&(Jt=!0),(e===`lamp`||e===`bed`)&&(qt=!qt),e===`mic`&&(Xt=t===void 0?Xt>.5?0:1:A.clamp(t,0,1)),e===`phone`&&(Yt=!Yt,Ve.material=f(Yt?M:T)),e===`buds`&&(en=!en),e===`tape`&&(tn+=Math.PI),e===`ring`&&(nn+=Math.PI/3),[`ath`,`aiaiai`,`mouse`].includes(e)&&($t=$t===e?``:e),(e===`mac`||e===`monitor`)&&(fe.emissiveIntensity=1.22,pe.emissiveIntensity=1.22)}let an=new p,sn=new ce,cn=(e,t,n)=>r?t:A.damp(e,t,9,n);function ln(e,t,n){let i=performance.now();ft.animate(e,t),!r&&n&&($e.rotation.y+=e*.46),vt.visible=!qt,bt.intensity=cn(bt.intensity,qt?.56:1.86,e),xt.intensity=qt?.28:1.27,R.light.value=cn(R.light.value,qt?.16:1,e),Nt.material.opacity=.88*R.light.value,At.opacity=qt?.37:.89,gt.intensity=qt?.22:.51,_t.intensity=qt?.35:2.52,q.forEach((t,n)=>t.position.y=cn(t.position.y,n===oe&&i<se?-.0038:0,e)),H.rotation.y=cn(H.rotation.y,$t===`mouse`?.74:0,e),!r&&!$t&&H.position.y<.011&&(H.rotation.y=0);let a=$t===`mouse`&&(r||z.position.z>.433);H.position.y=cn(H.position.y,a?.072:.01,e),z.position.z=cn(z.position.z,Jt||H.position.y>.016?.45:.16,e),Zt=cn(Zt,Xt,e),Math.abs(Zt-Xt)<1e-4&&(Zt=Xt),Pe.pose(Zt),Qt=cn(Qt,+!!en,e),ze.pose(Qt),Z.rotation.y=cn(Z.rotation.y,tn,e),He.rotation.y=cn(He.rotation.y,nn,e);for(let t of Ie){let{id:n,pivot:i,progress:a}=t,o=+($t===n);if(o===a)continue;let s=t.progress=r?o:a+Math.sign(o-a)*Math.min(Math.abs(o-a),e*1.12);l[n].userData.progress=s;let c=(e,t)=>A.smoothstep(s,e,t),u=n===`aiaiai`,d=c(u?.42:0,u?.92:.69),f=c(u?.18:.44,u?.54:.89);i.position.set(u?-.091*c(0,.22)+.121*c(.66,1):.016*c(.69,1),.167*f,.327*d),i.rotation.set(.98*c(.68,1),-.74*c(.72,1),-.12*c(.74,1),`YXZ`),u&&Re.update()}let o=be();xe.forEach((e,t)=>e.scale.z=r?1:1+o[t]*.095),je.update(e,Ce.levels,o[0],o[1],r,o),Ne.update(e,Ce.rows,Ce.steps,Ce.column,Ce.velocity,Ce.tempo,r),Ee(e),an.setFromProjectionMatrix(sn.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse)),(an.intersectsObject(_e)||an.intersectsObject(ve))&&ge(),at.tick(e,t),ht(e,t,qt)}return{ripple:at,proof:ft.proof,printSign:ft.print,targets:l,tick:ln,act:rn,armPosition:()=>Xt,engaged:e=>e===`buds`?en:e===`mic`?Xt>.5:e===`desk`?Jt:$t===e,putDown:e=>{($t===`aiaiai`||$t===`ath`)&&$t!==e&&($t=``)},revealTray:()=>{Jt=!0}}}async function cn(e,t,n){let r=matchMedia(`(prefers-reduced-motion: reduce)`).matches,i=innerWidth<800,a=1,o=!1,s=!1,l=document.createElement(`canvas`),u=l.getContext(`webgl2`,{antialias:!i,powerPreference:`high-performance`});if(!u)throw Error(t.error);let d=new k({canvas:l,context:u}),f=new w,p=new S(56,1,.012,16);p.layers.enable(1),d.toneMapping=6,d.toneMappingExposure=.97;let m,h=d.domElement,g=e.querySelector(`#world`),_=e.querySelector(`#tags`),v=e.querySelector(`#controls`),y;function b(){let e=new z(d),t=new tt;y?.dispose(),y=e.fromScene(t,.055),f.environment=y.texture,f.environmentIntensity=.34,t.dispose(),e.dispose()}b(),d.shadowMap.enabled=!i,d.shadowMap.type=1;let{ripple:x,proof:C,printSign:T,targets:E,act:O,tick:ee,revealTray:j,armPosition:M,engaged:P,putDown:F}=await sn(f,i,r,t);g.append(h),f.background=new D(2630964);let I=document.createElement(`span`);I.id=`tip`,I.role=`status`,e.append(I);let te=0;function L(e){clearTimeout(te),I.textContent=e,te=window.setTimeout(()=>I.textContent=``,4500)}let R=(e,t,n)=>new Y(e,t,n),B=R(.2,.52,0),V=R(1.63,.24,0),H=V.clone(),ne=!1,W=!1,G=`home`,re=0,ie=0,K=``,ae=1,q=new Set,J=new c;function oe(e){return E[e].getWorldPosition(new Y)}let se={ring:.085,tape:.26,phone:.33,mac:.65,monitor:.89,mouse:.29,key:.64,adam:.67,logo:.57},ce=R(.58,.68,0),ue=!1;function de(e){let t=oe(e),n=e===`aiaiai`,r=E[e].userData.progress||0,i=A.smoothstep(r,.13,.95);V.set(t.x-.327*i,t.y+.229*i,t.z+(n?.03:.016)*i),B.copy(V).add(R(-(p.aspect<1?.328:.273),.151-.118*i,(n?.113:.067)-.206*i))}function fe(e){ue=!r&&W&&p.position.z>.4&&[`ring`,`mouse`,`tape`].includes(e),K=e,W=!1,G=e,Pe();let t=oe(e);if(e===`mic`&&t.add(R(-.067,.515,-.247)),(e===`mouse`||e===`key`)&&(j(),t.x=e===`mouse`?1.085:1.1),e===`desk`||e===`lamp`)pe(),e===`desk`&&(V.y=0);else{if(e===`mirror`){let e=Math.tan(p.fov*Math.PI/360);B.copy(t).add(R(0,p.aspect<1?.224:.39,Math.max(.764/e,.417/(e*p.aspect))))}else if(e===`mic`)B.set(p.aspect<1?.49:.856,.794,-.129);else if(e===`buds`)t.y+=.012,B.copy(t).add(R(p.aspect<1?-.118:-.085,.057,-.018));else if(e===`ath`||e===`aiaiai`)de(e);else if(e===`bag`)B.set(-.29,.19,-.99);else if(e===`bed`)B.set(.37,.71,.31);else if(e===`push`||e===`volt`){let n=e===`push`,r=Math.tan(p.fov*Math.PI/360),i=Math.max((n?.234:.165)/r,(n?.245:.189)/(r*p.aspect));n||(t.x-=.03),B.copy(t).add(R(-i*.557,i*.83,n?-.041:0))}else if(e===`sponsor`)B.copy(t).add(R(-Math.max(.82,.49/(p.aspect*Math.tan(p.fov*Math.PI/360))),.025,0));else if(e===`rack`)B.set(.73,.56,1.23);else{let n=(se[e]||.6)*(p.aspect<1?1.18:1);B.copy(t).add(R(-n*.84,n*([`key`,`mouse`,`phone`].includes(e)?.96:.38),-.13*n))}e!==`ath`&&e!==`aiaiai`&&V.copy(t),ke()}}function pe(){ue=!1,W=!1,K=``,G=`home`,Pe();let e=p.aspect*Math.tan(p.fov*Math.PI/360),t=A.clamp(1.21-.841/e,-1.31,.058);B.set(t,p.aspect<1?.646:.445,-.022),V.set(1.6,p.aspect<1?.232:.249,0),ke()}function me(){if(ue=!1,!W){let e=p.getWorldDirection(R(0,0,0));re=Math.atan2(e.z,e.x),ie=Math.asin(e.y),B.copy(p.position),W=!0,G=`free`,K=``,ke()}}function he(e,t){let n=document.createElement(`button`);return n.textContent=e,n.onclick=t,v.append(n),n}he(`⌂`,pe).setAttribute(`aria-label`,t.home);let ge=he(t.free,()=>{W?pe():(me(),L(t.drag))}),_e=[`home`,`mac`,`push`,`ring`,`tape`,`logo`,`bag`,`mirror`],X=document.createElement(`div`);X.id=`scroll`,X.tabIndex=0,X.setAttribute(`aria-label`,t.guide),e.append(X);for(let e of _e){let r=document.createElement(`button`);r.textContent=e===`home`?t.home:t[Se[e]]||Se[e],r.onclick=()=>e===`home`?be(0):n(e),X.append(r)}function be(e){let t=_e[e];e===0?pe():fe(t),G=`guide`,ke()}X.onscroll=()=>{G===`guide`&&be(Math.min(_e.length-1,Math.round(X.scrollTop/X.clientHeight)))};let xe=he(t.guide,()=>{G===`guide`?pe():(be(0),X.scrollTop=0,X.focus(),L(t.guideStart+` ↓`))}),we=he(i?t.light:t.fine,async()=>{if(!o){o=!0,we.disabled=!0;try{i=!i,d.shadowMap.enabled=!i,d.shadowMap.needsUpdate=!0,f.traverse(e=>{e instanceof N&&(e.material.needsUpdate=!0)}),we.textContent=i?t.light:t.fine,Ze()}catch{L(t.error)}finally{o=!1,we.disabled=!1}}}),Ee=he(`⚙`,()=>n(`settings`));Ee.setAttribute(`aria-label`,t.settings);let Oe=document.createElement(`div`);Oe.id=`dpad`,e.append(Oe);for(let[e,t]of[[`w`,`↑`],[`a`,`←`],[`s`,`↓`],[`d`,`→`]]){let n=document.createElement(`button`);n.textContent=t,n.onpointerdown=t=>{n.setPointerCapture(t.pointerId),q.add(e)},n.onlostpointercapture=()=>q.delete(e),Oe.append(n)}function ke(){X.hidden=G!==`guide`,Oe.hidden=!W,ge.setAttribute(`aria-pressed`,String(W)),xe.setAttribute(`aria-pressed`,String(G===`guide`))}let Ae=!1,je=null;function Ne(e){Ae&&e.beta!==null&&e.gamma!==null&&W&&(je||=[e.gamma,e.beta,re,ie],re=je[2]+A.clamp((e.gamma-je[0])*.012,-1.2,1.2),ie=je[3]-A.clamp((e.beta-je[1])*.012,-.86,.86))}function Pe(){je=null,Ae=!1,window.removeEventListener(`deviceorientation`,Ne)}async function Fe(){if(Ae)return Pe(),!1;try{if(!isSecureContext||!window.DeviceOrientationEvent)throw Error();let e=DeviceOrientationEvent;if(e.requestPermission&&await e.requestPermission()!==`granted`)throw Error();return me(),je=null,Ae=!0,window.addEventListener(`deviceorientation`,Ne),setTimeout(()=>{!je&&Ae&&(Pe(),L(t.motionFail))},2300),!0}catch{return L(t.motionFail),!1}}function Ie(n){e.classList.toggle(`clean`,n),n?(I.textContent=``,h.tabIndex=0,h.setAttribute(`aria-label`,t.hideUi),h.focus({preventScroll:!0})):(h.removeAttribute(`tabindex`),h.removeAttribute(`aria-label`),e.open&&Ee.focus({preventScroll:!0}))}e.addEventListener(`cancel`,t=>{e.classList.contains(`clean`)&&(t.preventDefault(),Ie(!1))}),e.addEventListener(`close`,()=>Ie(!1));let Le=[`mac`,`push`,`monitor`,`mic`,`tape`,`logo`,`mirror`,`sponsor`,`bag`,`bed`,`adam`,`ring`],Re=Le.map(e=>{let n=document.createElement(`button`);if(n.type=`button`,n.dataset.id=e,n.title=t[Se[e]]||Se[e],n.setAttribute(`aria-label`,n.title),e===`sponsor`){let e=document.createElement(`span`),r=document.createElement(`bdi`);r.dir=`ltr`,r.textContent=`€50K+ ↗`,e.append(t.badge,r),n.append(e),n.setAttribute(`aria-label`,n.title+` · €50K+`)}else n.textContent=e===`mirror`?`◈`:e===`logo`?`↗`:`+`;return n.onclick=()=>{e===`mirror`&&x.touch(new U(.5,.15)),ze(e)},_.append(n),n});function ze(e){e===`logo`?window.open(ve,`_blank`,`noopener,noreferrer`):n(e)}function Be(e){let t=h.getBoundingClientRect();return J.setFromCamera(new U((e.clientX-t.left)/t.width*2-1,1-(e.clientY-t.top)/t.height*2),p),J.intersectObjects(f.children,!0)[0]}function Ve(e){if(!e)return 0;if(e.object.userData.matrix&&e.instanceId!==void 0)return e.instanceId+1;if(e.object.parent!==E.push)return 0;let t=E.push.worldToLocal(e.point.clone());return t.y>=-.001?qt(t.x,t.z):0}let Z,He=new Map;h.onpointerdown=t=>{if(h.setPointerCapture(t.pointerId),!e.classList.contains(`clean`)){let e=Be(t),n=Ve(e);if(e?.object.userData.liquid&&e.uv&&(x.touch(e.uv),K===`mirror`&&!Z)){Z={id:t.pointerId,x:t.clientX,y:t.clientY,px:t.clientX,py:t.clientY,drag:!1,water:!0};return}if(n){He.set(t.pointerId,{n}),ye(n);return}for(let n=e?.object;n;n=n.parent){let e=typeof n.userData.input==`number`,r=e?n.userData.input:n.userData.encoder;if(typeof r==`number`){He.set(t.pointerId,{input:e,index:r,x:t.clientX,y:t.clientY,v:(e?Ce.levels:Ce.rows)[r]});return}}}Z||={id:t.pointerId,x:t.clientX,y:t.clientY,px:t.clientX,py:t.clientY,drag:!1}},h.onpointermove=e=>{let t=He.get(e.pointerId);if(t){if(`n`in t){let n=Ve(Be(e));n&&n!==t.n&&ye(t.n=n)}else{let{x:n,y:r,input:i,index:a}=t;Te(i,a,t.v+(e.clientX-n+r-e.clientY)/155);let o=(i?Ce.levels:Ce.rows)[a];L((i&&a===4?`Monitor`:(i?`IN `:`Push `)+(a+1))+` · `+Math.round(o*100)+`%`)}}else if(Z&&Z.id===e.pointerId){if(Math.hypot(e.clientX-Z.x,e.clientY-Z.y)>5&&(Z.drag=!0),Z.drag&&Z.water){let t=Be(e);t?.object.userData.liquid&&t.uv&&x.touch(t.uv)}else if(Z.drag){me();let t=le(e.clientX-Z.px,e.clientY-Z.py,ae);re+=t.yaw,ie=A.clamp(ie+t.pitch,-1.19,1.19),Z.px=e.clientX,Z.py=e.clientY}}},h.onpointercancel=h.onlostpointercapture=e=>{He.delete(e.pointerId),Z?.id===e.pointerId&&(Z=void 0)},h.onpointerup=t=>{if(He.delete(t.pointerId)||Z?.id!==t.pointerId)return;let{drag:n}=Z;if(Z=void 0,n)return;if(e.classList.contains(`clean`)){Ie(!1);return}let r=Be(t);if(!r)return;let i=r.object;if(i.userData.note!==void 0){let e=i.userData.note;O(`note`,e),De(e)}else{for(;i&&!i.userData.id;)i=i.parent;i&&ze(i.userData.id)}};let Ue=[`w`,`a`,`s`,`d`,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`,`q`,`e`];e.onkeydown=t=>{if(ne)return;let n=t.key.toLowerCase(),r=e.classList.contains(`clean`);!t.altKey&&!t.ctrlKey&&!t.metaKey&&(t.code===`KeyH`||r&&(t.code===`Enter`||t.code===`Space`))?(t.preventDefault(),t.repeat||Ie(!r)):Ue.includes(n)&&G!==`guide`&&(t.preventDefault(),me(),q.add(n))},window.addEventListener(`keyup`,e=>q.delete(e.key.toLowerCase())),window.addEventListener(`blur`,()=>q.clear());let We=document.getElementById(`card`),Ge=0,Ke=1,qe=!1,Je=0,Ye=0,Xe=0;function Ze(){p.aspect=innerWidth/innerHeight,p.fov=p.aspect<1?74:55,p.updateProjectionMatrix(),a=Math.min(i?1:1.55,devicePixelRatio),d.setPixelRatio(a),d.setSize(innerWidth,innerHeight,!1),i||(m??=et(d,f,p),m.resize(a)),G===`home`?pe():!ne&&[`sponsor`,`push`,`volt`,`mirror`].includes(G)&&fe(G)}let Q=R(0,0,0);function Qe(e){if(!qe||document.hidden||s)return;let t=e-Ye,n=Math.min(.06,t*.001||.016);if(Ye=e,t>39&&t<300?Xe++:Xe=Math.max(0,Xe-1),Xe>16&&a>.69&&(a=Math.max(.65,a*.82),d.setPixelRatio(a),i||m?.resize(a),Xe=0),W){let e=(e,t)=>Number(q.has(e)||!!t&&q.has(t)),t=e(`w`,`arrowup`)-e(`s`,`arrowdown`),r=e(`d`)-e(`a`);if(re+=n*1.6*(e(`arrowright`)-e(`arrowleft`)),ie=A.clamp(ie+n*(e(`e`)-e(`q`)),-1.19,1.19),t||r){let e=n/Math.hypot(t,r);B.z=A.clamp(B.z+e*(Math.sin(re)*t+Math.cos(re)*r),-1.58,1.5);let i=Math.abs(B.z)<.83?1.31:1.59,a=Math.max(i,B.x-2*n);B.x=A.clamp(B.x+e*(Math.cos(re)*t-Math.sin(re)*r),-1.64,a);let o=B.x<-.8&&Math.abs(B.z)<.8?.64:.51;B.y=A.damp(B.y,o,10,n)}V.copy(B).add(R(Math.cos(re)*Math.cos(ie),Math.sin(ie),Math.sin(re)*Math.cos(ie)))}F(K),(K===`ath`||K===`aiaiai`)&&de(K),ue&&p.position.distanceToSquared(ce)<.0025&&(ue=!1);let o=innerWidth>=1050&&We.open&&[`push`,`volt`,`sponsor`,`mirror`].includes(G),c=o?(We.offsetWidth/2+innerWidth*.015)*(document.documentElement.dir===`rtl`?-1:1):0,l=o?Math.min(1,p.aspect*(G===`sponsor`?.57:.53)):1,u=A.damp(Ke,l,13,n);if((c!==Ge||l!==Ke)&&(Ge=c,Ke=p.zoom=r||Math.abs(u-l)<.001?l:u,c?p.setViewOffset(innerWidth,innerHeight,c,0,innerWidth,innerHeight):p.clearViewOffset()),ne){let t=A.clamp((e-$e)/1700,0,1),n=A.lerp(1.05,Math.min(.102,.24/p.aspect),A.smoothstep(t,.13,.98));B.copy(E.mirror.localToWorld(Q.set(0,0,n))),V.copy(E.mirror.position),x.dive(A.smoothstep(t,.23,.96))}let h=r?1:1-Math.exp(-n*(W?24:ne?12:ue?11:6));p.position.lerp(ue?ce:B,h),H.lerp(V,W?1:h),p.lookAt(H),p.updateMatrixWorld();let g=e=>(E[e].getWorldPosition(Q),e===`mirror`&&(Q.y-=.406),e===`sponsor`&&(Q.x-=.056,Q.y-=.11,Q.z-=.137),e===`mic`&&(Q.y+=.46,Q.z+=.1),Q.project(p)),_=g(`logo`);ee(n,p,_.z<1&&Math.abs(_.x)<1&&Math.abs(_.y)<1);let v=e=>{if(!W)return;let{x:t,y:n,z:r}=E.sponsor.getWorldPosition(Q);if(t-p.position.x<.18||(Q.x-=.056,Q.project(p),Q.z<0||Q.z>1||Math.abs(Q.x)>.92||Math.abs(Q.y)>.9))return;let i=(Q.x*.5+.5)*innerWidth,a=Q.set(t-.056,n,r-.366).project(p).x,o=Q.set(t-.056,n,r+.366).project(p).x;if(Math.abs(o-a)*innerWidth*.5>Math.max(203,.225*innerHeight)+(e.hasAttribute(`data-far`)?20:0))return;let s=(.5-Q.set(t-.056,n-.207,r).project(p).y*.5)*innerHeight+32,c=A.clamp(i,104,innerWidth-104);if(!(s<104||s>innerHeight-106||c<275&&s>innerHeight-(innerHeight<515?204:267)))return[c,s]},y=[];Re.forEach((e,t)=>{let n=Le[t],r=n===`sponsor`?v(e):void 0,i=g(n),a=r?.[0]??(i.x*.5+.5)*innerWidth,o=r?.[1]??(.5-i.y*.5)*innerHeight;n===`sponsor`&&e.toggleAttribute(`data-far`,!!r),e.hidden=n===`push`&&K===`push`||G===`guide`||i.z>1||i.z<0||a<26||a>innerWidth-26||o<85||o>innerHeight-106||y.some(([e,t,n])=>r||n?Math.abs(o-t)<54&&Math.abs(a-e)<(r?100:24)+(n||24):Math.hypot(a-e,o-t)<56)||K!==``&&K!==n,e.hidden||(y.push([a,o,r?100:0]),e.style.left=a+`px`,e.style.top=(n===`logo`?o+34:o)+`px`)}),ot?.draw(n,f.environment),!i&&m?m.render():d.render(f,p),Je=requestAnimationFrame(Qe)}let $e=0;function nt(){if(!(!e.open||s||r))return fe(`mirror`),ue=!1,ne=!0,$e=performance.now(),Z=void 0,He.clear(),q.clear(),e.classList.add(`through`),new Promise(e=>setTimeout(e,1770))}function rt(){ne&&(ne=!1,x.dive(0),e.classList.remove(`through`),fe(`mirror`),p.position.copy(B),H.copy(V))}function it(){qe=!1,cancelAnimationFrame(Je),q.clear(),Pe()}function at(){qe||s||document.hidden||!e.open||(qe=!0,Ze(),Ye=performance.now(),Je=requestAnimationFrame(Qe))}let ot;function st(e,t){let n=Me(d,E[e],t,r);return ot=n,{...n,close:()=>{ot===n&&(ot=void 0)}}}let ct=()=>{document.hidden||document.querySelector(`#computer[open],#game[open]:not(.diving)`)?it():at()};return document.addEventListener(`visibilitychange`,ct),h.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),s=!0,Ie(!1),it(),L(t.lost)}),h.addEventListener(`webglcontextrestored`,()=>{b(),s=!1,I.textContent=``,ct()}),window.addEventListener(`resize`,Ze),Ze(),pe(),p.position.copy(B),H.copy(V),{printSign:T,proof:C,leaveWater:rt,resume:at,pause:it,armPosition:M,engaged:P,cross:nt,clean:Ie,focus:fe,inspect:st,act:O,motion:Fe,calibrate:()=>{je=null},hasMotion:()=>Ae,light:()=>i,speed:e=>ae=e,home:pe}}export{cn as createRoom};