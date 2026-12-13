import{$t as e,A as t,At as n,Bt as r,C as i,Ct as a,E as o,Et as s,F as c,G as l,Ht as u,It as d,Jt as f,M as p,Mt as m,N as h,Nt as g,O as _,P as v,Pt as y,Rt as b,S as x,St as S,Tt as C,Ut as w,Vt as T,Wt as E,_ as D,a as O,an as k,at as A,b as ee,bt as j,c as M,cn as N,ct as P,d as F,en as I,f as L,fn as R,gt as z,h as B,i as te,it as V,k as H,ln as U,lt as W,m as G,n as ne,on as K,ot as q,p as J,pt as Y,rn as re,sn as ie,st as X,t as ae,tn as oe,tt as se,u as ce,un as le,ut as ue,v as de,w as fe,wt as pe,x as me,xt as he,z as ge}from"./look.Bmo-eZEX.js";import{_ as _e,a as ve,d as ye,f as be,h as xe,i as Se,m as Ce,n as we,r as Te,u as Ee}from"./_...lang_.astro_astro_type_script_index_0_lang.FOaxg5nj.js";import{t as De}from"./RoundedBoxGeometry.DwfTIpab.js";import{n as Oe,t as ke}from"./display-state.Cx78rjri.js";function Ae(e,t,n,i){let a=t.userData.id,o=a===`mic`,s=a===`ring`,l=a===`buds`,u=a===`ath`||a===`aiaiai`,d=new r,f=new h,p=new pe(33,1.58,.003,o?4:1),m=(t.getObjectByName(`headset`)??t).clone();m.position.set(o?.18:0,o?-.264:l?-.009:u?-.004:0,u?.037:0),m.rotation.set(0,0,0),f.add(m);let g=[];if(o){let e=(n,r)=>{n!==t&&n instanceof h&&g.push([n,r]),n.children.forEach((t,n)=>e(t,r.children[n]))};e(t,m)}let _=new fe(0xffe6c6,2.4),v=new fe(0x9abaff,3.8);_.position.set(-1,1,1.5),v.position.set(2,.5,-1),d.add(f,_,v,new c(0xfaf4f0,5463939,1.06)),d.background=new D(856087),p.position.z=o?1.84:s?.062:l?.127:u?.397:.182;let y=document.createElement(`canvas`),b=y.getContext(`2d`,{alpha:!1});y.width=790,y.height=500,y.className=`inspect3d`,y.setAttribute(`aria-label`,n),y.setAttribute(`role`,`img`);let x=u?1.19:l?.39:.129,S=x,C=u?-.72:0,w=!0;f.rotation.order=`YXZ`,f.rotation.x=S,f.rotation.y=C;let T,E=0,O=0;y.onpointerdown=e=>{T===void 0&&(T=e.pointerId,y.setPointerCapture(T),E=e.clientX,O=e.clientY)},y.onpointermove=e=>{e.pointerId===T&&(C+=(e.clientX-E)*.019,S=V.clamp(S+(e.clientY-O)*.016,-1.47,1.47),E=e.clientX,O=e.clientY,w=!0)},y.onlostpointercapture=y.onpointercancel=e=>{T===e.pointerId&&(T=void 0)};let k=new le;function A(t,n){for(let[e,t]of g)e.quaternion.equals(t.quaternion)||(t.quaternion.copy(e.quaternion),w=!0);if(!w&&d.environment===n)return;d.environment=n;let r=i||T!==void 0?1:1-Math.exp(-t*12);f.rotation.y+=(C-f.rotation.y)*r,f.rotation.x+=(S-f.rotation.x)*r,w=Math.abs(C-f.rotation.y)+Math.abs(S-f.rotation.x)>5e-4;let a=e.domElement,o=e.getPixelRatio(),s=Math.min(a.width,Math.floor(a.height*1.58),790),c=Math.floor(s/1.58);e.getViewport(k);try{e.setViewport(0,0,s/o,c/o),e.setScissor(0,0,s/o,c/o),e.setScissorTest(!0),e.render(d,p),b.drawImage(a,0,a.height-c,s,c,0,0,790,500)}finally{e.setScissorTest(!1),e.setViewport(k)}}return{canvas:y,draw:A,rotate:e=>{if(u||l||o){C+=Math.PI/3,S=x,w=!0;return}let t=e*(s?Math.PI/3:Math.PI);C=t+Math.round((C-t)/(2*Math.PI))*2*Math.PI,S=s?.18:.104,w=!0}}}var je={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},Me=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},Ne=new S(-1,1,1,-1,0,1),Pe=new class extends L{constructor(){super(),this.setAttribute(`position`,new t([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new t([0,2,0,0,2,0],2))}},Fe=class{constructor(e){this._mesh=new X(Pe,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Ne)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},Ie=class extends Me{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof T?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=k.clone(e.uniforms),this.material=new T({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Fe(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Le=class extends Me{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},Re=class extends Me{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},ze=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new N);this._width=n.width,this._height=n.height,t=new R(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:v}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Ie(je),this.copyPass.material.blending=0,this.timer=new I}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}Le!==void 0&&(r instanceof Le?n=!0:r instanceof Re&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new N);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},Z=class extends Me{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new D}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},Be={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:`x`,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new N},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new q},cameraProjectionMatrixInverse:{value:new q},cameraWorldMatrix:{value:new q},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new U(-1,-1,-1)},sceneBoxMax:{value:new U(1,1,1)}},vertexShader:`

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
		}`},Q={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},Ve={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function He(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=Ue(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new U(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new me(i,t,t);return a.wrapS=d,a.wrapT=d,a.needsUpdate=!0,a}function Ue(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var We={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:Ge(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new N},cameraProjectionMatrixInverse:{value:new q},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function Ge(e,t,n){let r=Ke(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function Ke(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new U(Math.cos(a),Math.sin(a),o))}return r}var qe=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,A=v-w+2*d,ee=g-1+3*d,j=_-1+3*d,M=v-1+3*d,N=c&255,P=l&255,F=u&255,I=this.perm[N+this.perm[P+this.perm[F]]]%12,L=this.perm[N+y+this.perm[P+b+this.perm[F+x]]]%12,R=this.perm[N+S+this.perm[P+C+this.perm[F+w]]]%12,z=this.perm[N+1+this.perm[P+1+this.perm[F+1]]]%12,B=.6-g*g-_*_-v*v;B<0?r=0:(B*=B,r=B*B*this._dot3(this.grad3[I],g,_,v));let te=.6-T*T-E*E-D*D;te<0?i=0:(te*=te,i=te*te*this._dot3(this.grad3[L],T,E,D));let V=.6-O*O-k*k-A*A;V<0?a=0:(V*=V,a=V*V*this._dot3(this.grad3[R],O,k,A));let H=.6-ee*ee-j*j-M*M;return H<0?o=0:(H*=H,o=H*H*this._dot3(this.grad3[z],ee,j,M)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,A=T>E?8:0,ee=w>D?4:0,j=T>D?2:0,M=+(E>D),N=O+k+A+ee+j+M,P=+(a[N][0]>=3),F=+(a[N][1]>=3),I=+(a[N][2]>=3),L=+(a[N][3]>=3),R=+(a[N][0]>=2),z=+(a[N][1]>=2),B=+(a[N][2]>=2),te=+(a[N][3]>=2),V=+(a[N][0]>=1),H=+(a[N][1]>=1),U=+(a[N][2]>=1),W=+(a[N][3]>=1),G=w-P+c,ne=T-F+c,K=E-I+c,q=D-L+c,J=w-R+2*c,Y=T-z+2*c,re=E-B+2*c,ie=D-te+2*c,X=w-V+3*c,ae=T-H+3*c,oe=E-U+3*c,se=D-W+3*c,ce=w-1+4*c,le=T-1+4*c,ue=E-1+4*c,de=D-1+4*c,fe=h&255,pe=g&255,me=_&255,he=v&255,ge=o[fe+o[pe+o[me+o[he]]]]%32,_e=o[fe+P+o[pe+F+o[me+I+o[he+L]]]]%32,ve=o[fe+R+o[pe+z+o[me+B+o[he+te]]]]%32,ye=o[fe+V+o[pe+H+o[me+U+o[he+W]]]]%32,be=o[fe+1+o[pe+1+o[me+1+o[he+1]]]]%32,xe=.6-w*w-T*T-E*E-D*D;xe<0?l=0:(xe*=xe,l=xe*xe*this._dot4(i[ge],w,T,E,D));let Se=.6-G*G-ne*ne-K*K-q*q;Se<0?u=0:(Se*=Se,u=Se*Se*this._dot4(i[_e],G,ne,K,q));let Ce=.6-J*J-Y*Y-re*re-ie*ie;Ce<0?d=0:(Ce*=Ce,d=Ce*Ce*this._dot4(i[ve],J,Y,re,ie));let we=.6-X*X-ae*ae-oe*oe-se*se;we<0?f=0:(we*=we,f=we*we*this._dot4(i[ye],X,ae,oe,se));let Te=.6-ce*ce-le*le-ue*ue-de*de;return Te<0?p=0:(Te*=Te,p=Te*Te*this._dot4(i[be],ce,le,ue,de)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},Je=class e extends Me{constructor(e,t,n=512,r=512,i,a,o){super(),this.width=n,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=He(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new R(this.width,this.height,{type:v}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new T({defines:Object.assign({},Be.defines),uniforms:k.clone(Be.uniforms),vertexShader:Be.vertexShader,fragmentShader:Be.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new ue,this.normalMaterial.blending=0,this.pdMaterial=new T({defines:Object.assign({},We.defines),uniforms:k.clone(We.uniforms),vertexShader:We.vertexShader,fragmentShader:We.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new T({defines:Object.assign({},Q.defines),uniforms:k.clone(Q.uniforms),vertexShader:Q.vertexShader,fragmentShader:Q.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new T({uniforms:k.clone(je.uniforms),vertexShader:je.vertexShader,fragmentShader:je.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new T({uniforms:k.clone(Ve.uniforms),vertexShader:Ve.vertexShader,fragmentShader:Ve.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new Fe(null),this._originalClearColor=new D,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e===void 0?(this.depthTexture=new i,this.depthTexture.format=x,this.depthTexture.type=ie,this.normalRenderTarget=new R(this.width,this.height,{minFilter:z,magFilter:z,type:v,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0):(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1);let n=+!!this.normalTexture,r=this.depthTexture===this.normalTexture?`w`:`x`;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.defines.DEPTH_SWIZZLING=r,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.defines.DEPTH_SWIZZLING=r,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Ge(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new qe,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new me(r,e,e,m,K);return i.wrapS=d,i.wrapT=d,i.needsUpdate=!0,i}};Je.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Ye={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`},Xe=class extends Me{constructor(){super(),this.isOutputPass=!0,this.uniforms=k.clone(Ye.uniforms),this.material=new g({name:Ye.name,uniforms:this.uniforms,vertexShader:Ye.vertexShader,fragmentShader:Ye.fragmentShader}),this._fsQuad=new Fe(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},de.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Ze={name:`FXAAShader`,uniforms:{tDiffuse:{value:null},resolution:{value:new N(1/1024,1/512)}},vertexShader:`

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

		}`};function Qe(e,t,n){let r=new ze(e);r.addPass(new Z(t,n));let i=n.clone(),a=new Je(t,i,innerWidth,innerHeight);a.updateGtaoMaterial({radius:.23,thickness:.42,distanceExponent:1.75,scale:1.6,samples:14,screenSpaceRadius:!1}),a.updatePdMaterial({radius:5,rings:2,samples:12}),a.blendIntensity=.96,r.addPass(a);let o=new Ie({uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
  uniform sampler2D tDiffuse;
  varying vec2 v;
  void main(){
   vec3 c=texture2D(tDiffuse,v).rgb;
   vec2 d=v-.5;
   c*=1.-.62*dot(d,d);
   c=mix(c,c*vec3(.92,.98,1.06),1.-smoothstep(.0,.42,dot(c,vec3(.21,.72,.07))));
   gl_FragColor=vec4(c,1.);
  }`});r.addPass(o),r.addPass(new Xe);let s=new Ie(Ze);return r.addPass(s),{resize:e=>{r.setPixelRatio(e),r.setSize(innerWidth,innerHeight),s.uniforms.resolution.value.set(1/(innerWidth*e),1/(innerHeight*e))},render:()=>{i.copy(n,!1),i.layers.set(0),r.render()}}}var $e=class extends r{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new ce;e.deleteAttribute(`uv`);let t=new Y({side:1}),n=new Y,r=new s(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new X(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new ge(e,n,6),o=new j;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let c=new X(e,et(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let l=new X(e,et(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let u=new X(e,et(17));u.position.set(14.904,12.198,-1.832),u.scale.set(.15,4.265,6.331),this.add(u);let d=new X(e,et(43));d.position.set(-.462,8.89,14.52),d.scale.set(4.38,5.441,.088),this.add(d);let f=new X(e,et(20));f.position.set(3.235,11.486,-12.541),f.scale.set(2.5,2,.1),this.add(f);let p=new X(e,et(100));p.position.set(0,20,0),p.scale.set(1,.1,1),this.add(p)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function et(e){return new W({color:0,emissive:0xffffff,emissiveIntensity:e})}function tt(e,t,n,r){let i=e=>new P({color:e,toneMapped:!1}),a=(t,n,r,i,a)=>{let o=new X(new De(t,n,r,2,.014),a);o.position.z=i,e.add(o)};a(.769,.413,.104,-.022,new Y({color:1972770,roughness:.29,metalness:.64})),a(.755,.399,.034,.027,i(0xff754f)),a(.748,.392,.032,.035,i(1314325));let o=document.createElement(`canvas`),s=o.getContext(`2d`);o.width=1536,o.height=768;let c=document.documentElement.dir===`rtl`,l=s.createRadialGradient(1275,388,10,1275,388,742);l.addColorStop(0,`#ffb961`),l.addColorStop(.24,`#e83e15`),l.addColorStop(.59,`#572037`),l.addColorStop(1,`#140e15`),s.fillStyle=l,s.fillRect(0,0,1536,768),s.direction=c?`rtl`:`ltr`,s.textAlign=c?`right`:`left`;function u(e,t,n,r,i){s.fillStyle=r,s.font=`800 `+n+`px "Manrope Variable", Arial, sans-serif`;let a=Math.min(1,i/s.measureText(e).width);s.save(),s.translate(c?80+i:80,t),s.scale(a,Math.max(a,.8)),s.fillText(e,0,0),s.restore()}function d(e){s.save(),s.beginPath(),s.rect(48,4,914,270),s.clip(),s.fillStyle=l,s.fillRect(0,0,1536,272),s.direction=c?`rtl`:`ltr`,s.textAlign=c?`right`:`left`,e?(u(t.badge.toUpperCase()+`   /   `+t.proof.toUpperCase(),78,47,`#ffa167`,832),u(e,224,132,`#fff6df`,832)):u(t.badge.toUpperCase(),220,179,`#fff6df`,832),s.restore()}d(``),s.direction=`ltr`,s.textAlign=`left`,s.fillStyle=`#ff8b57`,s.font=`800 216px "Manrope Variable", Arial, sans-serif`,s.fillText(`€50K+`,70,467,822),s.beginPath(),s.roundRect(75,538,827,157,79),s.fillStyle=`#ff784b`,s.fill(),s.direction=c?`rtl`:`ltr`,s.textAlign=c?`right`:`left`,s.translate(48,0),u(t.pitch,648,94,`#1c1120`,598),s.translate(-48,0),s.strokeStyle=`#1c1120`,s.lineWidth=15,s.beginPath(),s.moveTo(781,650),s.lineTo(847,584),s.lineTo(779,584),s.moveTo(847,584),s.lineTo(847,651),s.stroke();let f=new J(o);f.colorSpace=b,f.anisotropy=n?2:6;let p=new X(new C(.732,.366),new P({map:f,toneMapped:!1}));p.position.z=.052,e.add(p);let m=new Y({color:0xff863b,metalness:.7,roughness:.22,emissive:0xe93b0c,emissiveIntensity:.33,envMapIntensity:3.1}),h=new ge(new oe(.098,.0049,n?6:10,n?48:80),m,21),g=new j;for(let e=0;e<21;e++){let t=e/20-.5;g.position.set(0,0,.181*t),g.rotation.set(t*.95,t*2.7,t*3),g.scale.setScalar(.91+.14*Math.cos(t*6.28)),g.updateMatrix(),h.setMatrixAt(e,g.matrix),h.setColorAt(e,new D(e%4==0?0xfff9ea:0xffac55))}h.position.set(.199,0,.181),h.scale.setScalar(.85),e.add(h);let _=document.createElement(`canvas`);_.width=320,_.height=220;let v=_.getContext(`2d`);v.shadowColor=`#ff6422`,v.shadowBlur=28,v.fillStyle=`#ff461f`,v.fillRect(57,55,206,110);let y=new J(_);y.colorSpace=b;let x=new X(new C(1.19,.82),new P({map:y,transparent:!0,opacity:.57,depthWrite:!1,blending:2}));x.position.z=-.064,x.raycast=()=>{},e.add(x);let S=new U,w=0;function T(){h.rotation.set(.35+.38*Math.sin(w*.91),.98+.43*Math.cos(w*.8),-.62+w*.34),h.position.y=.009*Math.sin(w*1.1),x.material.opacity=.56+.065*Math.sin(w*1.42)}T();function E(t,n){r||(e.getWorldPosition(S).project(n),S.z<0||S.z>1||Math.abs(S.x)>1.65||Math.abs(S.y)>1.45||(w+=t,T()))}let O=``;function k(e){e!==O&&(O=e,d(O),f.needsUpdate=!0)}return{animate:E,print:k}}function nt(e){let t=e?18:36;function n(e,t,n,r=0,i=0,a=0){let o=new X(t,n);return e.add(o),o.position.set(r,i,a),o}function r(e,t=0,n=0,r=0){let i=new h;return e.add(i),i.position.set(t,n,r),i}function i(t,r,i,a,o,s,c,l,u=0){return n(t,u?new De(s,c,l,e?1:2,u):new ce(s,c,l),r,i,a,o)}function a(e,r,i,a,o,s,c,l=s){return n(e,new ee(l,s,c,t),r,i,a,o)}function o(r,i,a,o,s,c,l){return n(r,new oe(c,l,e?5:8,t),i,a,o,s)}function s(t,r,i,a,o=!1){let s=i.map(e=>new U(...e));return n(t,new re(new G(s),o?s.length-1:(e?3:6)*(s.length-1),a,e?5:8),r)}return{mesh:n,pivot:r,panel:i,disc:a,ring:o,curve:s}}function rt(e,t,r,i,a){let s=i?5:9,c=a.length*(i?3:6),l=a.map(()=>new U),u=new G(l),d=new L,f=[],p=new F(new Float32Array(3*s*(c+1)),3).setUsage(o),m=new F(new Float32Array(p.array.length),3).setUsage(o),h=Array.from({length:s},(e,t)=>[Math.cos(2*Math.PI*t/s),Math.sin(2*Math.PI*t/s)]);for(let e=0;e<c;e++)for(let t=0;t<s;t++){let n=e*s+t,r=e*s+(t+1)%s;f.push(n,r,n+s,r,r+s,n+s)}d.setAttribute(`position`,p),d.setAttribute(`normal`,m),d.setIndex(f);let g=new X(d,t);g.frustumCulled=!1,e.add(g);let _=new q,v=new U,y=new U,b=new U,x=new U,S=new U,C=new n,w=new U,T=new U;function E(){e.updateWorldMatrix(!0,!1),_.copy(e.matrixWorld).invert();for(let e=0;e<a.length;e++){let[t,n,r,i]=a[e];t.updateWorldMatrix(!0,!1),l[e].set(n,r,i).applyMatrix4(t.matrixWorld).applyMatrix4(_)}u.getPoint(0,v);for(let e=0;e<=c;e++){e<c&&u.getPoint((e+1)/c,S),e===0?(x.subVectors(S,v).normalize(),y.set(1,0,0),Math.abs(x.x)>.95&&y.set(0,1,0),y.addScaledVector(x,-y.dot(x)).normalize()):(w.subVectors(e===c?v:S,T).normalize(),C.setFromUnitVectors(x,w),y.applyQuaternion(C),x.copy(w)),b.crossVectors(x,y);for(let t=0;t<s;t++){let[n,i]=h[t],a=e*s+t;w.copy(y).multiplyScalar(n).addScaledVector(b,i),m.setXYZ(a,w.x,w.y,w.z),w.multiplyScalar(r).add(v),p.setXYZ(a,w.x,w.y,w.z)}T.copy(v),v.copy(S)}p.needsUpdate=m.needsUpdate=!0,d.computeBoundingSphere()}return{wire:g,update:E}}function it(e,t){let{mesh:n,pivot:r,panel:i,disc:a,ring:o,curve:s}=nt(t),c=Math.PI*.5,l=Math.PI*2,u=(e,t,n=0)=>new Y({color:e,roughness:t,metalness:n}),f=u(1644828,.39,.39);u(1052692,.89);let p=u(394761,.54),m=u(0x9a9896,.29,.7),h=u(3355191,.37,.45),g=u(0xad1212,.46),_=u(0xd0a157,.38,.55),v=u(526091,.45),y=r(e),x=r(y),S=r(x,0,.448),w=r(S,0,.41),T=r(w,-.054,-.009,.005),E=r(T);function D(e,n,r,i){let a=document.createElement(`canvas`);a.width=a.height=32;let o=a.getContext(`2d`);o.fillStyle=`#25262b`,o.fillRect(0,0,32,32);for(let e of[-1,1])for(let t=-1;t<=1;t++){o.beginPath(),o.moveTo(t*32,0),o.lineTo((t+e)*32,32);for(let[e,t]of[[8,`#676866`],[5,`#c7c7c9`],[2,`#eeefef`]])o.lineWidth=e,o.strokeStyle=t,o.stroke()}let s=new J(a);s.wrapS=s.wrapT=d,s.repeat.set(e,n),s.anisotropy=t?1:4;let c=u(r,i,.12);return c.map=s,t||(c.bumpMap=s,c.bumpScale=23e-5),c}let O=D(86,28,5461083,.49),k=D(23,180,2105380,.87),A=document.createElement(`canvas`);A.width=512,A.height=128;let ee=A.getContext(`2d`);ee.font=`900 117px Arial,sans-serif`,ee.fillStyle=`#f9f4e7`,ee.textAlign=`center`,ee.fillText(`RØDE`,256,105);let j=new J(A);j.colorSpace=b,j.anisotropy=4;let M=new Y({map:j,roughness:.72,alphaTest:.47});i(e,f,0,-.0215,-.047,.048,.015,.099,.004),i(e,v,0,-.0285,-.061,.046,.002,.071),i(e,f,0,-.0635,-.025,.044,.086,.013,.004),i(e,f,0,-.103,-.045,.044,.01,.065,.003),a(e,m,0,-.105,-.061,.0044,.064),a(e,p,0,-.058,-.061,.018,.007),a(e,h,0,-.069,-.061,.012,.016,.018),a(e,f,0,-.135,-.061,.008,.019),a(e,m,0,-.136,-.061,.003,.069).rotation.z=c;for(let t of[-1,1])a(e,v,t*.034,-.136,-.061,.0045,.005).rotation.z=c;a(e,f,0,-.002,0,.027,.035,.017),a(e,h,0,-.011,0,.028,.002);function N(e,t,n,r){a(e,f,t,n,0,r,.05).rotation.x=c;for(let i of[-1,1])a(e,p,t,n,i*.025,r*.91,.0036).rotation.x=c,o(e,h,t,n,i*.027,r*.81,85e-5),a(e,m,t,n,i*.0275,r*.25,.0034).rotation.x=c,a(e,v,t,n,i*.029,r*.108,.001).rotation.x=c}function P(e,t,r){let a=r?.047:.046,o=r?.331:t-.041;N(e,0,0,.0325);for(let n of[-1,1])i(e,f,n*.013,t/2,0,.012,t-.012,.028,.003);i(e,k,0,(a+o)/2,0,.049,o-a,.043,.008),i(e,v,-.0237,(a+o)/2,-.003,.002,o-a-.006,.003);for(let t of[a,o])i(e,f,0,t,0,.05,.009,.044,.004),i(e,h,0,t+.004,0,.05,.0014,.044);let s=n(e,new C(.091,.027),M,0,r?.26:.307,.02175);s.rotation.z=r?-c:c;for(let t of r?[.076,.267,.322]:[.066,.252,.382])i(e,p,.023,t,.006,.015,.013,.031,.003),i(e,h,.029,t,.014,.013,.011,.014,.003),i(e,p,.031,t,.014,.002,.005,.015)}P(x,.448,!1),P(S,.41,!0),N(w,0,0,.026),a(w,m,-.029,-.004,0,.008,.056).rotation.z=c,a(w,p,-.049,-.004,.003,.013,.016).rotation.z=c,E.rotation.z=1.48;let F=r(E,0,.098,0);a(F,f,0,-.025,0,.026,.13,.0255),a(F,h,0,-.085,0,.0265,.006),a(F,v,0,-.076,0,.0262,.002),a(F,v,0,.051,0,.0235,.077),a(F,O,0,.053,0,.0258,.072),a(F,h,0,.09,0,.0255,.005,.022),a(F,O,0,.0924,0,.0218,.0016),a(F,f,0,.0165,0,.0266,.0045);for(let e of[-.025,.025])i(F,f,e,.054,0,.0018,.072,.003);a(F,_,0,.002,.0255,.0029,.0017).rotation.x=c;for(let e of[-.066,-.018])o(F,v,0,e,0,.028,.0035).rotation.x=c,o(F,f,0,e,0,.058,.0023).rotation.x=c;for(let e=0;e<8;e++){let t=e/8*l,n=Math.sin(t),r=Math.cos(t);a(F,f,.058*n,-.042,.058*r,.0017,.057);for(let e of[-1,1]){let i=t+e*.49;s(F,p,[[n*.058,-.067,r*.058],[Math.sin(i)*.029,-.042,Math.cos(i)*.029],[n*.058,-.016,r*.058]],.00124,!0)}}s(F,f,[[0,-.05,-.058],[0,-.08,-.061],[0,-.098,-.047],[0,-.098,0]],.005);for(let e of[-1,1])s(F,f,[[.045*e,-.067,-.036],[.036*e,-.094,-.028],[0,-.098,-.023]],.0033);a(F,h,0,-.096,0,.014,.016),a(F,f,0,-.124,0,.0105,.047),a(F,m,0,-.113,0,.0108,.004),a(F,p,0,-.149,0,.0108,.024,.008);for(let e=0;e<4;e++)a(F,f,0,-.143-.004*e,0,.0106-65e-5*e,.0014);let I=D(115,115,1381660,.97);Object.assign(I,{transparent:!0,opacity:.76,depthWrite:!1,side:2});let L=r(F,0,.045,.128);o(L,f,0,0,0,.078,.0035),o(L,v,0,0,.001,.074,.0018),n(L,new B(.076,t?36:72),I),s(F,f,[[0,-.043,.058],[0,-.055,.071],[0,-.055,.11],[0,-.049,.128],[0,-.031,.128]],.0035),i(L,f,0,-.077,0,.021,.013,.014,.003),a(L,h,0,-.09,0,.0078,.015);let R=rt(e,g,.0039,t,[[e,.003,.01,.019],[e,.024,.013,.022],[x,.029,.066,.014],[x,.029,.252,.014],[x,.029,.382,.014],[x,.037,.433,.015],[x,.034,.466,.016],[S,.034,.012,.014],[S,.029,.076,.014],[S,.029,.267,.014],[S,.029,.322,.014],[S,.034,.393,.012],[w,-.018,.034,.017],[F,.014,-.186,.003],[F,0,-.179,0],[F,0,-.154,0]]),z=-1;function te(e){if(e===z)return;z=e,y.rotation.y=.087+.57*e,x.rotation.z=-.348+.245*e;let t=1.135+.174*e;S.rotation.z=t-x.rotation.z,w.rotation.z=-t,T.rotation.y=-1.047-.19*e,T.rotation.x=.033-.12*e,R.update()}return te(0),{pose:te,moving:[y,x,S,w,T,R.wire],head:F}}function at(e,n){let{panel:r,disc:i,pivot:a,mesh:o}=nt(n),s=a(e);s.scale.setScalar(.001);let c=new Y({color:0xe9e9ee,roughness:.245}),l=new Y({color:0xc2c3c7,roughness:.41}),u=new Y({color:0x9ea0a6,roughness:.28,metalness:.65}),d=new Y({color:5132371,roughness:.54}),p=new Y({color:723982,roughness:.59}),m=new Y({color:8488578,emissive:3599992,emissiveIntensity:0}),h=(e,t,r,i,a,s,c,l)=>{let u=o(e,new f(1,n?13:24,n?9:16),t,r,i,a);return u.scale.set(s,c,l),u};function g(e,r){let i=n?28:56,a=[],s=[],l=[],u=e=>Math.sign(e)*Math.abs(e)**.77;for(let[e,[t,n,o]]of r.entries())for(let c=0;c<i;c++){let d=2*Math.PI*c/i;a.push(t*u(Math.cos(d)),o,n*u(Math.sin(d))),s.push(c/i,e/r.length);let f=i*e+c,p=i*e+(c+1)%i;e&&l.push(f-i,f,p,p,p-i,f-i)}let d=new L;d.setAttribute(`position`,new t(a,3)),d.setAttribute(`uv`,new t(s,2)),d.setIndex(l),d.computeVertexNormals(),o(e,d,c)}g(s,[[0,0,-16],[18,6,-16],[23,8,-15.8],[26.8,9.3,-14.5],[29,10.38,-12],[30.1,10.99,-8],[30.3,11.3,-1],[30.25,11.2,9],[30,11,10],[28,9.7,10],[27,9.2,8],[0,0,7]]);let _=a(s,0,10,-11.45),v=a(_,0,-10,11.45);g(v,[[0,0,23.5],[17,5.75,23.5],[22,7.85,22.9],[25,8.88,20.78],[27.2,9.3,18.3],[27.7,9.45,12.5],[27.9,9.7,10.3],[29.8,11,10.3],[30.12,11.16,11],[29.92,10.99,17.4],[29,10.75,21],[26.4,9.38,24],[23,8.14,25.25],[19,6,25.82],[12,4,26],[0,0,26]]);for(let e of[-1,1]){let t=new f(1,n?14:28,n?6:14,0,2*Math.PI,0,Math.PI/2);t.scale(11.9,10.96,9.13),t.scale(-1,1,1);let r=t.attributes.normal;for(let e=0;e<r.count;e++)r.setXYZ(e,-r.getX(e),-r.getY(e),-r.getZ(e));o(v,t,l,e*13.3,11.8,0)}h(v,c,0,17.4,0,2.1,5.6,8.7),r(s,u,0,9,-11.18,24,3.8,.87,.38),i(s,u,0,10,-11.45,1.1,24).rotation.z=Math.PI/2,h(s,l,0,8.2,0,29,1.93,10.2),h(s,d,0,9.25,11,9,.67,.34),h(s,m,0,1.7,11.26,.78,.78,.17),r(s,u,0,-15.9,0,10,.39,3.64,.17),r(s,p,0,-16.081,0,8.3,.16,2.52);let y=[];for(let e of[-1,1]){let t=a(s,13.3*e,9.3,-.25);y.push(t),h(s,d,e*13.4,9.76,0,11,.59,8.5),h(t,c,0,4,.5,8,7.36,8.1).rotation.z=-.49*e,h(t,c,e*3,-1,4,3.8,6,3.87),h(t,l,-6.8*e,3,-.45,4.7,4.8,5.6),h(t,p,-10*e,3,-.5,1.65,2.8,3.3),h(t,p,-e,10.9,1,1.24,.52,3).rotation.y=-.44*e,h(t,p,3.7*e,3.5,7.62,1.15,2.57,.54).rotation.z=-.43*e,h(t,u,-3.3*e,5.4,7.9,.8,.86,.27)}return{moving:[_,...y],pose:e=>{_.rotation.x=-1.87*e,m.emissiveIntensity=2.2*e;for(let[t,n]of y.entries()){let r=V.smoothstep(e,.7+.04*t,1);n.rotation.z=(t?1:-1)*r*.16,n.position.y=9.3+.64*r}}}}function ot(e,n,r){let i=n===`ath`,a=i?.074:.133,o=i?1.078:1,s=new h;s.scale.setScalar(.001),e.add(s);let c=(e,t,n=0)=>new Y({color:e,roughness:t,metalness:n}),u=c(i?1908003:2237224,i?.32:.58),d=c(1381658,.86),f=c(i?2368297:1908001,i?.43:.7),p=c(3289399,.52),m=c(592141,.63),g=c(i?0xb5b0a7:6645105,.34,.61),_=c(4473673,.29,.26);function v(e,t,n,r=0,i=0,a=0){let o=new X(t,n);return o.position.set(r,i,a),e.add(o),o}function y(e,t,n,i=r?7:14){let a=new G(e.map(e=>new U(...e)));v(s,new re(a,i,t,r?4:6,!1),n)}function b(e,t,n,i,a,o){v(s,new ee(i,i,a,r?9:16),o,e,t,n).rotation.z=Math.PI/2}let x=41.45*o*(r?Math.cos(Math.PI/38):1)-37.5;function S(e,n,i,a,o=!1){let c=r?17:36,l=e.length,u=[],d=[],f=[];for(let t=0;t<=c;t++){let r=(2*t/c-1)*a,i=Math.sin(r),s=Math.cos(r),p=o?.35+.65*Math.sqrt(Math.max(0,1-(r/a)**4)):1;for(let r=0;r<l;r++){let[a,o]=e[r],m=n+a*p;if(u.push(m*i,x+o*p-9*s,-56-(m+5)*s),d.push(t/c,r/l),t===c)continue;let h=t*l+r,g=t*l+(r+1)%l;f.push(h,g,h+l,g,g+l,h+l)}}for(let e of[0,c*l])for(let t=1;t<l-1;t++)e?f.push(e,e+t,e+t+1):f.push(0,t+1,t);let p=new L;p.setAttribute(`position`,new t(u,3)),p.setAttribute(`uv`,new t(d,2)),p.setIndex(f),p.computeVertexNormals(),v(s,p,i)}let C=i?61:59,w=i?14:11;if(S([[3,-w+2],[3,w-2],[2,w],[0,w],[-2,w-2],[-2,2-w],[0,-w],[2,-w]],C,u,Math.PI/2),S([[1,-w+1],[1,w-1],[-1,w],[-5,w-1],[-8,w-5],[-9,0],[-8,5-w],[-5,1-w],[-1,-w]],C-2,f,i?1.24:1.04,!0),!r)for(let e of[-1,1])y(Array.from({length:15},(t,n)=>{let r=(n-7)*.208;return[(C+2.7)*Math.sin(r),x-9*Math.cos(r)+e*(w-2),-56-(C+7.7)*Math.cos(r)]}),.49,p,34);for(let e of[-1,1]){let t=new h;t.position.set(35*e,x,-2),t.rotation.y=(e<0?Math.PI:0)-e*a,s.add(t);function n(e,n,i=!1){let a=new l(e.map(([e,t])=>new N(e,t-35)),r?19:40);if(a.rotateZ(-Math.PI/2),i&&!r){let e=a.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getY(t),r=e.getZ(t),i=Math.atan2(n,r),a=.5+.5*Math.sin(16*i+Math.sin(7*i)+.11*e.getX(t)),o=1-.009*a**4*Math.cos(i)**2;e.setXYZ(t,e.getX(t)+.33*a,n*o,r*o)}}a.scale(1,o,1),v(t,a,n)}if(n([[0,25],[27,25],[30,27]],d),n(r?[[22,27],[21,11],[24,6],[32,5],[39,8],[41,14],[41,21],[38,27],[22,27]]:[[22,27],[21,23],[20,15],[21,10],[24,6],[28,4.7],[33,4.9],[37,6],[40,9],[41,13],[41,20],[40,24],[38,27],[22,27]],f,!0),n([[40,21],[41.45,22],[41.2,23],[40,23.5]],p),n([[38,25],[39,26],[39,29],[37,30]],m),n(i?[[36,29],[38,30],[38,32],[35,34],[34,42],[32,45],[28,46],[0,46]]:[[36,29],[38,30],[38,36],[37,39],[34,42],[28,44],[0,44]],u),i?(n([[33,42],[34,43],[33,45],[31,46],[29.5,46],[29,45]],g),n([[29,45],[29.6,46.6],[27,49],[19,51.4],[0,51.4]],u),n([[23,50],[23,51],[22.6,51.3],[22.1,51]],_)):(n([[26,43],[27,44],[26,45],[24,45],[24,44]],m),n([[20,44],[20,46],[18,47],[0,47]],u)),v(s,new ce(4,i?16:12,27),_,e*(C-.6),x,-48),v(s,new ce(7,i?23:18,13),m,e*C,x,-56),i){for(let t of[-1,1])y([[61*e,x,-36],[59*e,x+t*21,-30],[48*e,x+t*34,-19],[37*e,x+t*38,-3]],3.2,u),b(38*e,x+t*36,-4,4.9,12,_),b(44*e,x+t*36,-4,2.4,1.3,g);y([[59*e,x-8,-53],[52*e,x-12,-48],[46*e,x-10,-50],[41*e,x-8,-36]],1.18,m)}else y([[59*e,x,-43],[60*e,x,-27],[58*e,x,-6],[49*e,x,0]],5,u),b(53*e,x,0,13.3,16,u),b(61*e,x,0,9.3,1.2,_),b(62*e,x,0,7.7,1.3,u),y([[57*e,x-7,-50],[61*e,x-13,-34],[50*e,x-18,-18],[43*e,x-14,-28]],1.5,m);if(b(C*e,x,-56,3,8.5,_),!r)for(let t=0;t<4;t++)b((C+2)*e,x,-48+t*4,1.1,1,m)}let T=i?-47:-46,E=i?-10:-9,D=i?49:51;function O(e,t,n,i){v(s,new ee(t,t,n,r?10:16),i,T,E,D-e).rotation.x=Math.PI/2}if(y([[-37,E,25],[-41,E,31],[T,E,35],[T,E,39]],4.8,u),O(13,5.25,14,u),O(6,4.35,2,g),O(3,3.8,6,m),i)O(.25,2.35,.8,_);else for(let e=0;e<3;e++)O(1.7+e*1.35,4,.65,u)}function st(e,t){let n=new h;n.scale.setScalar(.001),n.position.y=-.025,e.add(n);let r=new Y({color:2368810,roughness:.5}),i=new Y({color:1513500,roughness:.84}),a=new Y({color:460811,roughness:.62}),o=new Y({color:8882058,metalness:.65,roughness:.29}),s=(e,t,r=0,i=0,a=0)=>{let o=new X(e,t);return o.position.set(r,i,a),n.add(o),o},c=[[-60,1,3,5,0],[-58,1,18,16,0],[-53,1,27,19,0],[-37,0,30,26,2],[-16,0,30,35,7],[9,-1,31,45,13],[26,-1,31,44,12],[43,-2,28,34,8],[55,-4,20,19,3],[60,-5,2,7,0]],l=new G(c.map(([e,t,n])=>new U(t,n,e)),!1,`catmullrom`),u=new G(c.map(([e,,,t,n])=>new U(t,n,e)),!1,`catmullrom`);function d(e,t){let n=l.getPoint(e),r=u.getPoint(e),i=n.x+t*n.y,a=5+(r.x-5)*(1-.32*t**4-.156*t-.088*t*t);return new U(i,a,n.z)}function f(e,n){let r=t?12:26,i=t?28:52,a=[],o=[];for(let e=0;e<=i;e++)for(let t=0;t<=r;t++){let s=e*(r+1)+t;a.push(n(e/i,t/r)),e<i&&t<r&&o.push(s,s+r+1,s+1,s+1,s+r+1,s+r+2)}let c=new L().setFromPoints(a);return c.setIndex(o),c.setAttribute(`uv`,new F(new Float32Array(a.length*2),2)),c.computeVertexNormals(),s(c,e)}f(a,(e,t)=>d(e,t*2-1).add(new U(0,-1.7,0))),f(r,(e,t)=>d(.445+.555*e,t*2-1));for(let e of[-1,1])f(r,(t,n)=>d(.436*t,e<0?n*.977-1:.023+n*.977)),f(i,(t,n)=>{let r=d(t,e),i=e<0?1-n:n,a=e<0?u.getPoint(t).y:0;return r.x+=e*(a*i**5+1.6*Math.sin(i*Math.PI*2)),r.y=r.y*(1-i)+2*i,r});f(a,(e,t)=>{let n=d(e,1-t*2);return n.y=1.98,n.x-=t*u.getPoint(e).y,n});for(let e of[0,1])f(i,(t,n)=>{let r=d(e,e?1-2*n:2*n-1);return r.y=2+t*(r.y-2),r});function p(e,t,r,a,s,c=!1){let l=new h;n.add(l),l.position.set(e,t,r),c&&(l.rotation.y=Math.PI/2);let u=new X(new ee(a,a,s,32),o);u.rotation.z=Math.PI/2,l.add(u);for(let e=0;e<28;e++){let t=e*Math.PI/14,n=new X(new ce(s-.5,.48,.68),i);n.position.set(0,Math.sin(t)*a,Math.cos(t)*a),n.rotation.x=-t,l.add(n)}}s(new De(11,7,23,2,3),a,0,24,-33).rotation.x=-.37,p(0,26,-32,7.3,8),p(-31,20,-17,5.3,19,!0),s(new De(8,3,7,2,1.4),a,0,36,-13).rotation.x=-.35;for(let e of[-19,-5])s(new De(4,4,12,2,1.5),a,-30,12,e);s(new De(12,2,11,2,1),r,-36,3,9);for(let e=0;e<8;e++){let t=[];for(let n=0;n<=12;n++){let r=d(.45+n*.019+e*.012,-1),i=.15+e*.075,a=u.getPoint(.45+n*.019+e*.012).y;r.x-=a*i**5+1.6*Math.sin(i*Math.PI*2)+.08,r.y=r.y*(1-i)+2*i,t.push(r)}s(new re(new G(t),14,.38,4,!1),r)}}var ct=[`esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◇ ▣`,`± 1 2 3 4 5 6 7 8 9 0 - = ⌫:2`,`tab:1.5 Q W E R T Y U I O P [ ] ↵:1.5`,`caps:1.8 A S D F G H J K L : ; enter:2.2`,`shift:2.3 Z X C V B N M , . / shift:2.7`,`fn ctrl alt ⌘:1.3 _:5.4 ⌘:1.3 alt ← ↑ ↓ →`],lt=[`del end pg↑ pg↓`,`num / × −`,`7 8 9 +`,`4 5 6 =`,`1 2 3 ↵`,`0:2 . ↲`];function ut(e,t,n){let r=[],i=t?.28:.424,a=t?.103:.129,o=i/(t?15:19.25),s=a/6,c=t?.0034:.009,l=t?.008:.013,u=document.createElement(`canvas`);u.width=n?1024:2048,u.height=Math.round(u.width*a/i);let d=u.width/i,f=u.getContext(`2d`);f.textBaseline=`middle`,f.textAlign=`center`;let p=new J(u);p.colorSpace=b,p.anisotropy=n?2:6;let m=new Y({map:p,roughness:.48,metalness:.07,emissiveMap:p,emissive:0xffffff,emissiveIntensity:t?.19:.45}),g=[],_=new h;e.add(_);let v=(e,n,u,p,h,v)=>{let y=p*o,b=s,x=t?.0016:.0012,S=e===`_`,C=(n+i/2)*d,w=(u+a/2)*d,T=12+208*(.5+.5*Math.sin(13*n+.2*h));f.fillStyle=t?`#17161b`:`hsl(`+T+` 83% 56%)`,f.fillRect(C-y*d/2-1,w-b*d/2-1,y*d+2,b*d+2),f.fillStyle=S&&!t?`#bc1e15`:!t&&v===0&&h===0?`#ab1c1a`:t?`#131317`:`#17171b`;let E=(t?5e-4:.00135)*d;f.beginPath(),f.roundRect(C-y*d/2+E,w-b*d/2+E,y*d-2*E,b*d-2*E,d*.0018),f.fill(),f.fillStyle=t?`#d7d4ce`:`#f6efe5`,f.font=`600 `+Math.round(d*(e.length===1?.0053:.0037))+`px sans-serif`,S||f.fillText(e,C,w,y*d*.72);let D=new De(y-x,c,b-x,1,t?.0013:.0023),O=D.getAttribute(`position`),k=D.getAttribute(`uv`);for(let e=0;e<O.count;e++){let r=t?1:1-.09*(O.getY(e)/c+.5),o=O.getX(e),s=O.getZ(e);k.setXY(e,.5+(n+o*r)/i,.5-(u+s*r)/a);let l=Math.max(0,1-(o*o+s*s)*12e3);O.getY(e)>0&&O.setY(e,O.getY(e)-l*38e-5)}if(D.computeVertexNormals(),D.translate(n,l+c*.5,u),!t&&n<o*5.45&&h===3&&v>=1&&v<=8){let e=new X(D,m);e.userData.note=r.length,_.add(e),r.push(e)}else g.push(D)};return ct.forEach((e,n)=>{let r=-i*.5,a=e=>e.split(` `).forEach((e,t)=>{let[i,a]=e===`:`?[`:`,`1`]:e.split(`:`),c=Number(a||1);v(i,r+o*c*.5,(n-2.5)*s,c,n,t),r+=o*c});a(e),t||(r=-i*.5+15.25*o,a(lt[n]))}),_.add(new X(ne(g),m)),g.forEach(e=>e.dispose()),r}function dt(){let e={value:1},t=new Y({color:723727,roughness:.43,metalness:.1,envMapIntensity:.22});return t.onBeforeCompile=t=>{t.uniforms.benchLight=e,t.vertexShader=`varying vec3 bench;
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
   `)},{material:t,light:e}}var ft=[`▤`,`›_`,`◎`,`♫`,`▧`,`☼`],pt=[`#ff926b`,`#6ed5ed`,`#92eba2`],mt=2*Math.PI;function ht(e,t,n,r,i,a,o){e.fillStyle=o,e.beginPath(),e.roundRect(t,n,r,i,a),e.fill()}function gt(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n.getContext(`2d`)}function _t(e,t){let n=t?496:816,r=n*9/16,i=gt(n,r),a=i.createImageData(n,r),o=a.data;for(let t=0,i=0;t<r;t++)for(let a=0;a<n;a++,i+=4){let s=a/n,c=t/r,l=c+(Math.sin(6*s-2.8*c+e)*.13+.28*s)+.07*Math.sin(c*4+s*5),u=l*4.3-Math.floor(l*4.3),d=Math.sin(a*77+t*17)*3,f=(.3+.7*s)*(.58*(1-u)**3+.36*(1-c)+.23*Math.cos(l*8.6)),p=Math.exp(-u*137)*(.4+.6*c);o[i]=d+18+(e?51:137)*f+69*p,o[i+1]=d+18+(e?72:62)*f+56*p,o[i+2]=d+30+(e?122:102)*f+48*p,o[i+3]=255}return i.putImageData(a,0,0),i.canvas}var vt=new Map;function yt(e,t,n,r,i){let a=r+`-`+i,o=vt.get(a);if(!o){let e=Math.ceil(r*1.35),t=gt(2*e,2*e);bt(t,e,e,r,i),o=t.canvas,vt.set(a,o)}e.drawImage(o,t-o.width/2,n-o.height/2)}function bt(e,t,n,r,i){e.save(),e.translate(t,n),e.strokeStyle=i;for(let t=0;t<52;t++){let n=r*(.29+.0123*t);e.beginPath(),e.globalAlpha=.44+.44*Math.cos(t*.17);for(let r=0;r<=180;r++){let i=r*mt/180,a=n*(1+.085*Math.cos(i*4+.032*t)+.14*Math.sin(i*2-.019*t));e.lineTo(a*Math.cos(i+.2),a*Math.sin(i+.2))}e.stroke()}e.restore()}var xt=[`27.seq`,`A-Z.txt`,`80.mid`,`León.webp`];function St(e,t,n,r,i){let a=1120,o=pt[n?.theme??0],s=`#f3eee6`,c=`#92c6ff`,l=`#a3afbf`,u=(t,n,r,i=18,a=s,o=!1,c=1100)=>{e.fillStyle=a,e.font=(o?`650 `:``)+i+`px `+(o?`sans-serif`:`monospace`),e.fillText(t,n,r,c)};e.save(),e.scale(e.canvas.width/a,e.canvas.height/630),e.drawImage(r,0,0,a,630),e.fillStyle=`#11151cde`,e.fillRect(0,0,a,39),u(`S / 27`,19,26,21,o,!0),u(t?`B    GAWFOLK`:`A    MACBOOK`,128,26,16),u(`●    80 BPM     ◖◗    48 kHz`,802,26,16,s,!1,297);let d=n?n.windows.filter(e=>e.side===t):[{side:t,id:t?`player`:`files`,x:t?.58:.24,y:.41,title:t?`FILO DI RITORNO`:`CAMERA MIA`}];d.length||yt(e,540,308,216,t?c:o);let f=be();for(let{id:t,title:r,x:a,y:p}of d){e.save();let d=26+Math.round(a*198),m=53+Math.round(p*79);if(e.translate(d,m),e.shadowBlur=24,e.shadowOffsetY=9,e.shadowColor=`#08051499`,ht(e,0,0,868,428,15,`#505363`),e.shadowBlur=e.shadowOffsetY=0,e.shadowColor=`transparent`,ht(e,1,1,866,426,14,n?.contrast?`#020305`:`#151820`),ht(e,2,2,864,44,13,`#30323b`),u(ft[ke.indexOf(t)]+`   `+r,24,31,20,s,!0,620),u(`⇄    −    ×`,702,31,20,l),t===`files`){u(`04  /  04`,26,91,16,c),xt.forEach((t,r)=>{let i=114+63*r;(n?.file===t||!n&&!r)&&ht(e,17,i,249,51,9,`#354459`),ht(e,33,i+15,21,21,4,[o,c,`#a8cd85`,`#cf9cff`][r]),u(t,73,i+34,22)});for(let[t,n,r,i]of[[535,243,92,c],[684,151,46,`#83cf98`],[711,295,58,o],[410,133,52,`#d292e8`],[408,324,20,`#9cc0fc`]]){e.strokeStyle=i+`88`,e.beginPath(),e.moveTo(536,243),e.lineTo(t,n),e.stroke();for(let a=0;a<82;a++){let o=a*2.39996,s=r*Math.sqrt(a/81),c=t+Math.sin(o)*s,l=n+Math.cos(o)*s*.91;e.strokeStyle=i+`71`,e.beginPath(),e.moveTo(t,n),e.lineTo(c,l),e.stroke(),ht(e,c,l,a%9?3:7,a%9?3:7,2,i)}}u(n?.file||`S / 27`,25,398,19,o)}else if(t===`player`){ht(e,24,70,249,250,6,`#213044`),yt(e,149,193,113,o),u(`FGG   /   01`,306,107,17,c),u(`Filo di ritorno`,305,166,48,s,!0),u(`80 BPM    ·    00:48`,306,205,20,l);let t=f?.buffer.getChannelData(0),n=f?f.time/f.duration:0;for(let r=0;r<174;r++){let i=0;if(t){let e=Math.floor(t.length*r/174);for(let n=0;n<90;n++)i=Math.max(i,Math.abs(t[e+n*29]||0))}else i=.26*Math.abs(Math.sin(r*.154)*Math.cos(r*.088))+.045*Math.cos(r*r);let a=3+Math.min(.5,Math.abs(i))*100;e.fillStyle=r/174<n?s:o,e.fillRect(305+r*3.06,273-a,2,a*2)}ht(e,29,359,806,4,2,`#3b4454`),ht(e,29,359,806*n,4,2,o),ht(e,26+806*n,355,12,12,6,s),u((f?`Ⅱ`:`▷`)+`   00:`+String(Math.floor(n*48)).padStart(2,`0`),29,402,18),u(`D3     A3     E4     F4`,569,402,17,l)}else if(t===`gate`){let t=n?.stage||0;u(`S / 27     ›_`,37,115,31,o);for(let n=0;n<4;n++){let r=38+n*204;ht(e,r,158,180,123,8,n<t?`#315346`:`#222a35`),u(String(n+1).padStart(2,`0`),r+23,236,48,n<=t?o:l),ht(e,r,297,180,5,2,n<t?`#87e2bc`:`#39475b`)}u(`›   `+String(t)+` / 4    _`,38,385,25,c)}else if(t===`photos`){let t=i[n?.slide??0];if(t?.naturalWidth){let n=Math.min(804/t.naturalWidth,352/t.naturalHeight);e.drawImage(t,434-t.naturalWidth*n*.5,235-t.naturalHeight*n*.5,t.naturalWidth*n,t.naturalHeight*n)}u(n?.slide?`02  /  02`:`01  /  02`,29,399,16,s)}else if(t===`web`){u(`←    →    +`,36,94,23,c),u(n?.page||`Flavio Giorgio Guarini`,40,203,44,s,!0,785),u(`CAMERA MIA     /     VISIONOIR     /     NOCTURNE`,43,265,19,o);for(let t=0;t<4;t++)ht(e,41,306+18*t,670-t*t*48,6,3,`#454e5b`)}else u(`S / 27`,36,132,34,s,!0),pt.forEach((t,n)=>{ht(e,42+204*n,190,170,86,8,t),u(`0`+(n+1),42+204*n,320,25)}),u(`◐   `+(n?.contrast?`1`:`0`),42,382,24,o);e.restore()}ht(e,340,553,440,64,18,`#181c24e0`),ke.forEach((t,n)=>{let r=358+n*69;ht(e,r,559,52,48,12,[o,c,`#83c3b0`,`#fa956d`,`#b492eb`,`#ced0d5`][n]),u(ft[n],r+13,592,24,`#1c2431`,!0,34),d.some(e=>e.id===t)&&ht(e,r+20,610,12,3,2,s)}),e.restore()}function Ct(e,t){let n,r=!1,i=-1,a=!0,o=[],s=[0,1].map(t=>{let n=t===0?e?672:1008:e?896:1456,r=gt(n,Math.round(n*(t?.554:.606))),i=new J(r.canvas);return i.colorSpace=b,i.anisotropy=e?2:6,{material:new Y({color:329224,metalness:.18,roughness:.22,emissive:0xffffff,emissiveMap:i,emissiveIntensity:1.04}),index:t,ctx:r,map:i,background:_t(t,e)}});function c(){let c=!!be(),l=performance.now();if((Oe!==n||r!==c)&&(a=!0),!a&&(!c||t||l-i<(e?500:250)))return;let u=Oe;if(u?.windows.some(e=>e.id===`photos`)&&!o[u.slide]){let e=new Image;e.onload=()=>{a=!0},e.src=Ce+`art/`+(u.slide?`leon`:`studio`)+`.webp`,o[u.slide]=e}for(let e of s){let{ctx:t,map:n,index:r,background:i}=e,s=u?u.windows.some(e=>e.side===r&&e.id===`player`):r===1;(a||s)&&(St(t,r,u,i,o),n.needsUpdate=!0)}i=l,n=u,r=c,a=!1}return c(),{left:s[0].material,right:s[1].material,update:c}}async function wt(t,n,r,i){let a=new h;t.add(a);let o=new e;async function c(e,t,n){let i=await o.loadAsync(Ce+`materials/`+e+`.webp`);return i.wrapS=i.wrapT=d,i.repeat.set(t,n),i.anisotropy=r?2:8,e.endsWith(`albedo`)&&(i.colorSpace=b),i}let[u,p,m,g,_,v,y,x]=await Promise.all([c(`oak-albedo`,1.96,2.1),c(`oak-normal`,1.96,2.1),c(`oak-roughness`,1.96,2.1),c(`lime-albedo`,2,1.3),c(`lime-normal`,2,1.3),c(`lime-roughness`,2,1.3),c(`weave-normal`,5,5),c(`weave-roughness`,5,5)]),S=(e,t={})=>new Y({color:e,...t}),w=S(0xe4b098,{map:u,normalMap:p,normalScale:new N(.58,.58),roughness:.72,roughnessMap:m}),T=S(0xfffaf0,{map:g,normalMap:_,normalScale:new N(.12,.12),roughness:.95,roughnessMap:v}),E=e=>S(e,{normalMap:y,normalScale:new N(.44,.44),roughnessMap:x,roughness:.97}),D=E(0xe2d6c2),O=E(0xffeed9),k=E(2631992),A=E(9731436),j=E(7575967),M=S(0xb9c2c2,{metalness:.78,roughness:.25}),F=S(0xf6ede5,{roughness:.3}),I=0xf2e5d1,L=1316121,R=0xe6e1d8,z=new Map,B=1057,te=()=>(B=Math.imul(B,1664525)+0x3c6ef35f>>>0)/4294967296;function H(e){return typeof e==`number`?(z.has(e)||z.set(e,S(e,{roughness:.66})),z.get(e)):e}function W(e,t,n,r,i,a){let o=new X(t,H(n));return o.position.set(r,i,a),e.add(o),o.castShadow=o.receiveShadow=!0,o}let K=(e,t,n,i,a,o,s,c,l=0)=>W(e,l?new De(o,s,c,r?1:2,l):new ce(o,s,c),t,n,i,a),q=(e,t,n,...i)=>W(e,new re(new G(i.map(e=>new U(...e))),r?13:24,n,8),t,0,0,0),J=(e,t,n,r,i,a,o,s=a)=>W(e,new ee(a,s,o,24),t,n,r,i),ie=(e,t,n,r=0)=>{let i=new h;return a.add(i),i.position.set(e,t,n),i.rotation.y=r,i},ae=e=>new P({color:e}),se=-.745,le=2.86,ue=.6849999999999999,de=W(a,new C(4.23,4.14),w,-.05,se,0);de.rotation.x=-Math.PI*.5,de.castShadow=!1,K(a,T,-.05,2.1149999999999998,0,4.2,.08,4.18);for(let e of[-2.129,1.989])K(a,T,e,ue,0,.08,le,4.03),K(a,R,e+(e>0?-.048:.048),-.699,0,.03,.095,4.02,.005);K(a,T,-.07,ue,2.01,4.1,le,.088),K(a,R,-.07,-.699,1.954,4.1,.095,.028,.006);let fe=(e,t,n,r)=>K(a,T,(e+t)/2,(n+r)/2,-2.015,t-e,r-n,.115);fe(-2.11,-.115,se,2.11),fe(1.184,1.965,se,2.11),fe(-.115,1.184,se,.115),fe(-.115,1.184,1.584,2.11),K(a,R,-.07,-.699,-1.944,4.05,.095,.027,.005);let pe=ie(.535,.86,-1.997);K(pe,ae(0xe0f3ff),0,0,-.061,1.305,1.47,.012).castShadow=!1;for(let e of[-.61,0,.61])K(pe,R,e,0,.018,.072,1.47,.085,.006),K(pe,F,e,0,.072,.036,1.46,.036,.005);for(let e of[-.699,.68])K(pe,R,0,e,.031,1.31,.102,.107,.009);K(pe,F,0,-.754,.08,1.39,.047,.259,.006);for(let e=0;e<8;e++)K(pe,0xa99e8d,0,.636-e*.031,.03,1.29,.032,.016,.004).rotation.x=.12;for(let e of[-.056,.056])K(pe,M,e,-.036,.138,.021,.132,.031,.009);let me=new s(0xcce7ff,2.93,4.2,1.7);me.position.set(.66,.83,-1.76),t.add(me);let he=ie(1.337,.316,1.92,Math.PI);K(he,R,0,0,0,.984,2.13,.066,.008);for(let e of[-.472,.472])K(he,F,e,0,.032,.079,2.18,.076,.008);K(he,F,0,1.078,.032,1.018,.086,.076,.007);for(let e of[-.56,.401])K(he,F,0,e,.033,.69,e<0?.65:1.04,.02,.01),K(he,R,0,e,.045,.643,e<0?.606:.992,.014,.006);K(he,M,.34,-.108,.05,.058,.202,.019,.008),q(he,M,.014,[.347,-.06,.049],[.34,-.06,.115],[.296,-.059,.126],[.21,-.06,.126]);for(let e of[-1.94,1.93])for(let t of[-1.695,.803])K(a,R,t,.158,e,.116,.094,.035,.01),K(a,F,t,.158,e-Math.sign(e)*.021,.061,.048,.014,.006);let ge=ie(-1.04,1.03,-1.91);for(let[e,t,n,r,i]of[[-.24,.095,.22,.21,2322257],[.027,-.029,.38,.54,1522540],[.321,.071,.157,.298,2975661]]){K(ge,i,e,t,0,n,r,.012);for(let i of[-1,1])J(ge,M,e+i*n*.41,t+r*.439,.012,.007,.012).rotation.x=1.57}q(ge,0xbe874b,.006,[-.11,.12,.021],[-.059,.165,.021],[-.065,-.151,.021],[.005,-.157,.021],[.011,.133,.021],[.079,.123,.021],[.086,-.158,.021],[.154,-.146,.021],[.151,.114,.021]);for(let e=0;e<4;e++)K(ge,0xbb513b,.321,.019+e*.043,.015,.111-e*.022,.035,.016).rotation.z=e*.36;let _e=ie(.53,-.738,-.948);K(_e,j,0,0,0,1.726,.014,.75,.007);for(let e of[-1,1])for(let t=0;t<3;t++)K(_e,4745082,0,.008,(.36-t*.011)*e,1.71,.002,.003);for(let e=-3;e<=3;e++)for(let t=-1;t<2;t++)K(_e,6981258,e*.213,.008,t*.205,.053,.001,.083).rotation.y=.19;let ve=n.bed;ve.position.set(-1.086,-.231,0),ve.userData.id=`bed`,K(ve,k,-.015,-.298,0,1.935,.321,1.44,.05);for(let e of[-.82,.82])for(let t of[-.59,.59])K(ve,k,e,-.484,t,.088,.06,.088,.008);K(ve,D,0,-.124,0,1.957,.238,1.475,.093);let ye=new C(1.89,1.875,r?74:184,r?68:168).rotateX(-Math.PI/2),be=ye.attributes.position;for(let e=0;e<be.count;e++){let t=be.getX(e),n=be.getZ(e),r=Math.abs(n),i=Math.sin(6*t+Math.sin(7*n)*1.2),a=.127*Math.exp(-((t+.32)**2*3.1+(n+.14)**2*6)),o=.038*i*Math.sin(10*n+t*5)+.018*Math.cos(n*20+t*12+Math.sin(t*19))+.013*Math.sin(31*n-15*t+2*i),s=Math.max(0,r-.714),c=Math.max(0,t-.802),l=.006*Math.sin(81*n+13*t+Math.sin(t*39))+.0035*Math.sin(88*t-26*n);be.setXYZ(e,.113+t-c*.72,.112+a+o+l-1.42*(s+c),n-Math.sign(n)*s*.84)}ye.computeVertexNormals(),O.side=2,W(ve,ye,O,0,0,0);function xe(e,t,n,i,a,o,s,c,l){let u=new f(1,r?26:52,r?18:32),d=u.attributes.position,p=e=>Math.sign(e)*Math.abs(e)**.52;for(let e=0;e<d.count;e++){let t=d.getX(e),n=d.getY(e),r=d.getZ(e);d.setXYZ(e,a*p(t),o*p(n)*(1-.11*Math.sin(17*t+12*r)*Math.cos(14*r)),s*p(r))}u.computeVertexNormals();let m=W(e,u,l,t,n,i);return m.rotation.z=c,m}for(let e of[-1,1])xe(ve,-.736,.203,.342*e,.239,.094,.316,-.42,O).rotation.x=.07*e;xe(ve,-.631,.343,.066,.19,.082,.304,-.72,D);let Se=ie(-1.691,-.517,1.32);K(Se,R,0,0,0,.69,.434,.995,.012);for(let e of[-.24,.24])K(Se,F,.354,0,e,.016,.4,.466,.006),K(Se,M,.371,.12,e,.035,.021,.13,.006);let we=(e,t,n,r,i)=>{let a=W(e,new l([[0,0],[.041,.001],[.043,.056],[.038,.106],[.044,.182],[.043,.227],[.021,.27],[.016,.299],[0,.3]].map(([e,t])=>new N(e,t)),22),i,t,n,r);return J(e,I,t,n+.147,r,.044,.065),J(e,2571085,t,n+.3,r,.018,.018),a};for(let e=0;e<7;e++)K(Se,[3682090,I,4350557][e%3],.099,.226+.016*e,.134,.218,.015,.141,.003).rotation.y=e*.081;for(let e=0;e<3;e++)we(Se,-.12+e*.11,.217,-.328+e*.016,[1595481,5605267,2710073][e]);J(Se,F,-.04,.272,.325,.075,.106);let Te=W(Se,new oe(.124,.026,16,56),F,-.044,.503,.32);Te.rotation.y=1.33,Te.scale.y=1.46;let Ee=ie(-1.78,-.31,-.85);K(Ee,I,0,0,0,.395,.039,.249,.012);for(let e of[-1,1])K(Ee,M,e*.161,-.211,0,.021,.416,.197);we(Ee,.065,.019,0,4093281);for(let e of[-1,1]){let t=e<0?ie(-1.759,-.301,-1.467,1.45):ie(.534,-.304,1.652,Math.PI);for(let e of[-.197,.197])q(t,M,.013,[e,.326,-.19],[e,.028,-.176],[e,-.022,.19],[e,-.389,.218],[e,-.42,-.19]);if(K(t,6313550,0,0,0,.441,.049,.427,.02),K(t,R,0,.201,-.21,.43,.331,.049,.023).rotation.x=-.09,xe(t,0,.1,.049,.212,.1,.158,-.14,k),e<0)for(let e=0;e<8;e++)q(t,A,.027,[-.161+e*.043,.051,-.098],[-.16+e*.043,.385,-.17],[-.16+e*.043,.392,-.248],[-.14+e*.043,.04,-.29])}let Oe=ie(.51,-.607,-1.715);for(let[e,t,n,r,i,a]of[[0,0,0,1.18,.26,.409],[.071,.34,-.075,.91,.135,.264],[.56,.095,.134,.226,.459,.246]])K(Oe,k,e,t,n,r,i,a,.05),K(Oe,0xa75233,e,t+.012,n+a/2,r*.84,.014,.006),q(Oe,L,.012,[e-.09,t+.09,n+.08],[e-.06,t+.161,n+.08],[e+.06,t+.161,n+.08],[e+.09,t+.09,n+.08]);let ke=ie(1.751,se,-1.346,-Math.PI/2);for(let e=0;e<4;e++)K(ke,R,0,e*.155+.025,0,.596,.018,.283,.009);for(let e of[-1,1])for(let t of[-1,1])J(ke,M,.281*e,.255,.123*t,.01,.51);for(let e=0;e<14;e++){let t=e>=12?.34:0,n=e>=12?.325+(e-12)*.115:(e%4-1.51)*.136,r=e>=12?.023:.05+Math.floor(e/4)*.155;K(ke,e>=12?L:R,n,r,t,.114,.028,.24,.013),xe(ke,n,r+.041,t,.053,.047,.117,.02,e>=12?2829116:[L,7562584,5002595][e%3])}K(ke,0xd3cbc0,0,.565,0,.4,.139,.24,.016);let Ae=n.rack;Ae.position.set(1.67,-.3879,1.642);for(let e of[-1,1])K(Ae,L,0,e*.34,0,.091,.032,.485,.01),K(Ae,L,.022*e,0,0,.024,.72,.027).rotation.x=.17*e;J(a,8551803,1.611,-.609,.962,.109,.266,.085),J(a,2434865,1.611,-.474,.962,.098,.006);for(let e=0;e<7;e++)K(a,I,1.57+te()*.067,-.515+te()*.051,.936+te()*.025,.055,.024,.038,.006).rotation.y=e*.45;let je=ie(.542,se,.79,-1.94);J(je,M,0,.26,0,.033,.355);for(let e=0;e<5;e++){let t=.305*Math.cos(e*Math.PI*.4),n=.305*Math.sin(e*Math.PI*.4);q(je,L,.021,[0,.15,0],[.69*t,.128,.69*n],[t,.068,n]),J(je,L,t,.044,n,.044,.044).rotation.z=1.57}let Me=E(4802904);K(je,Me,0,.452,0,.521,.119,.48,.059),K(je,Me,0,.759,-.231,.538,.635,.143,.066).rotation.x=-.09;for(let e=0;e<6;e++)K(je,k,0,.585+e*.075,-.157-e*.006,.432,.008,.01,.004);for(let e of[-1,1])q(je,L,.022,[.235*e,.441,.127],[.26*e,.654,.12],[.265*e,.665,-.11],[.228*e,.492,-.171]);let Ne=[a,je,ve,Ae];for(let e of Ne){e.updateWorldMatrix(!0,!0);let t=new Map;e.traverse(n=>{!(n instanceof X)||Array.isArray(n.material)||!n.castShadow||e===a&&n.parent===je||(t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n))});for(let[n,r]of t){if(r.length<2)continue;let t=e.matrixWorld.clone().invert(),i=r.map(e=>(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(t.clone().multiply(e.matrixWorld))),a=ne(i);a&&(W(e,a,n,0,0,0),r.forEach(e=>{e.removeFromParent(),e.geometry.dispose()})),i.forEach(e=>e.dispose())}}let Pe=!0;return(e,t,n)=>{let r=(t,n)=>i?n:V.damp(t,n,4,e);me.intensity=r(me.intensity,n?.25:3.88);let a=1-V.smoothstep(t.position.x,-1.03,-.31),o=-1.94+.45*a,s=.79+.223*a;je.rotation.y=Pe?o:r(je.rotation.y,o),je.position.z=Pe?s:r(je.position.z,s),Pe=!1}}function Tt(e,t,n){let r={value:.5},i={value:0},a=new T({uniforms:{time:r,approach:i},side:2,vertexShader:`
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
  }`}),o=new X(new C(.611,1.12,t?25:55,t?45:92),a);o.position.z=.006,e.add(o);let c=new s(7462655,.34,1.7);return c.position.set(0,0,.19),e.add(c),(t,a)=>{let s=a.position.distanceTo(e.position);i.value=V.clamp((2.1-s)*.75,0,1),!n&&o.getWorldPosition(Et).project(a).z<1&&(r.value+=t*(1.17+.79*i.value)),c.intensity=.49+.16*Math.sin(r.value*1.53)}}var Et=new U,Dt=b,Ot=class e extends se{constructor(e){super(e),this.defaultDPI=90,this.defaultUnit=`px`}load(e,t,n,r){let i=this,a=new H(i.manager);a.setPath(i.path),a.setRequestHeader(i.requestHeader),a.setWithCredentials(i.withCredentials),a.load(e,function(n){try{t(i.parse(n))}catch(t){r?r(t):console.error(t),i.manager.itemError(e)}},n,r)}parse(e){let t=this;function n(e,t){if(e.nodeType!==1)return;let a=b(e),o=!1,s=null;switch(e.nodeName){case`svg`:t=m(e,t);break;case`style`:i(e);break;case`g`:t=m(e,t);break;case`path`:t=m(e,t),e.hasAttribute(`d`)&&(s=r(e));break;case`rect`:t=m(e,t),s=c(e);break;case`polygon`:t=m(e,t),s=l(e);break;case`polyline`:t=m(e,t),s=u(e);break;case`circle`:t=m(e,t),s=d(e);break;case`ellipse`:t=m(e,t),s=f(e);break;case`line`:t=m(e,t),s=p(e);break;case`defs`:o=!0;break;case`use`:t=m(e,t);let a=(e.getAttributeNS(`http://www.w3.org/1999/xlink`,`href`)||``).substring(1),h=e.viewportElement.getElementById(a);h?n(h,t):console.warn(`SVGLoader: 'use node' references non-existent node id: `+a)}s&&(t.fill!==void 0&&t.fill!==`none`&&s.color.setStyle(t.fill,Dt),S(s,z),k.push(s),s.userData={node:e,style:t});let h=e.childNodes;for(let e=0;e<h.length;e++){let r=h[e];o&&r.nodeName!==`style`&&r.nodeName!==`defs`||n(r,t)}a&&(j.pop(),j.length>0?z.copy(j[j.length-1]):z.identity())}function r(e){let t=new w,n=new N,r=new N,i=new N,a=!0,s=!1,c=e.getAttribute(`d`);if(c===``||c===`none`)return null;let l=c.match(/[a-df-z][^a-df-z]*/gi);for(let e=0,c=l.length;e<c;e++){let c=l[e],u=c.charAt(0),d=c.slice(1).trim();a===!0&&(s=!0,a=!1);let f;switch(u){case`M`:f=g(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`H`:f=g(d);for(let e=0,a=f.length;e<a;e++)n.x=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`V`:f=g(d);for(let e=0,a=f.length;e<a;e++)n.y=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`L`:f=g(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`C`:f=g(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(f[e+0],f[e+1],f[e+2],f[e+3],f[e+4],f[e+5]),r.x=f[e+2],r.y=f[e+3],n.x=f[e+4],n.y=f[e+5],e===0&&s===!0&&i.copy(n);break;case`S`:f=g(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(h(n.x,r.x),h(n.y,r.y),f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`Q`:f=g(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`T`:f=g(d);for(let e=0,a=f.length;e<a;e+=2){let a=h(n.x,r.x),o=h(n.y,r.y);t.quadraticCurveTo(a,o,f[e+0],f[e+1]),r.x=a,r.y=o,n.x=f[e+0],n.y=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`A`:f=g(d,[3,4],7);for(let e=0,a=f.length;e<a;e+=7){if(f[e+5]==n.x&&f[e+6]==n.y)continue;let a=n.clone();n.x=f[e+5],n.y=f[e+6],r.x=n.x,r.y=n.y,o(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],a,n),e===0&&s===!0&&i.copy(n)}break;case`m`:f=g(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`h`:f=g(d);for(let e=0,a=f.length;e<a;e++)n.x+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`v`:f=g(d);for(let e=0,a=f.length;e<a;e++)n.y+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`l`:f=g(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`c`:f=g(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3],n.x+f[e+4],n.y+f[e+5]),r.x=n.x+f[e+2],r.y=n.y+f[e+3],n.x+=f[e+4],n.y+=f[e+5],e===0&&s===!0&&i.copy(n);break;case`s`:f=g(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(h(n.x,r.x),h(n.y,r.y),n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`q`:f=g(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`t`:f=g(d);for(let e=0,a=f.length;e<a;e+=2){let a=h(n.x,r.x),o=h(n.y,r.y);t.quadraticCurveTo(a,o,n.x+f[e+0],n.y+f[e+1]),r.x=a,r.y=o,n.x+=f[e+0],n.y+=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`a`:f=g(d,[3,4],7);for(let e=0,a=f.length;e<a;e+=7){if(f[e+5]==0&&f[e+6]==0)continue;let a=n.clone();n.x+=f[e+5],n.y+=f[e+6],r.x=n.x,r.y=n.y,o(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],a,n),e===0&&s===!0&&i.copy(n)}break;case`Z`:case`z`:t.currentPath.autoClose=!0,t.currentPath.curves.length>0&&(n.copy(i),t.currentPath.currentPoint.copy(n),a=!0);break;default:console.warn(c)}s=!1}return t}function i(e){if(e.sheet&&e.sheet.cssRules&&e.sheet.cssRules.length)for(let t=0;t<e.sheet.cssRules.length;t++){let n=e.sheet.cssRules[t];if(n.type!==1)continue;let r=n.selectorText.split(/,/gm).filter(Boolean).map(e=>e.trim());for(let e=0;e<r.length;e++){let t=Object.fromEntries(Object.entries(n.style).filter(([,e])=>e!==``));ee[r[e]]=Object.assign(ee[r[e]]||{},t)}}}function o(e,t,n,r,i,a,o,c){if(t==0||n==0){e.lineTo(c.x,c.y);return}r=r*Math.PI/180,t=Math.abs(t),n=Math.abs(n);let l=(o.x-c.x)/2,u=(o.y-c.y)/2,d=Math.cos(r)*l+Math.sin(r)*u,f=-Math.sin(r)*l+Math.cos(r)*u,p=t*t,m=n*n,h=d*d,g=f*f,_=h/p+g/m;if(_>1){let e=Math.sqrt(_);t=e*t,n=e*n,p=t*t,m=n*n}let v=p*g+m*h,y=(p*m-v)/v,b=Math.sqrt(Math.max(0,y));i===a&&(b=-b);let x=b*t*f/n,S=-b*n*d/t,C=Math.cos(r)*x-Math.sin(r)*S+(o.x+c.x)/2,w=Math.sin(r)*x+Math.cos(r)*S+(o.y+c.y)/2,T=s(1,0,(d-x)/t,(f-S)/n),E=s((d-x)/t,(f-S)/n,(-d-x)/t,(-f-S)/n)%(Math.PI*2);e.currentPath.absellipse(C,w,t,n,T,T+E,a===0,r)}function s(e,t,n,r){let i=e*n+t*r,a=Math.sqrt(e*e+t*t)*Math.sqrt(n*n+r*r),o=Math.acos(Math.max(-1,Math.min(1,i/a)));return e*r-t*n<0&&(o=-o),o}function c(e){let t=y(e.getAttribute(`x`)||0),n=y(e.getAttribute(`y`)||0),r=y(e.getAttribute(`rx`)||e.getAttribute(`ry`)||0),i=y(e.getAttribute(`ry`)||e.getAttribute(`rx`)||0),a=y(e.getAttribute(`width`)),o=y(e.getAttribute(`height`)),s=.448084975506,c=new w;return c.moveTo(t+r,n),c.lineTo(t+a-r,n),(r!==0||i!==0)&&c.bezierCurveTo(t+a-r*s,n,t+a,n+i*s,t+a,n+i),c.lineTo(t+a,n+o-i),(r!==0||i!==0)&&c.bezierCurveTo(t+a,n+o-i*s,t+a-r*s,n+o,t+a-r,n+o),c.lineTo(t+r,n+o),(r!==0||i!==0)&&c.bezierCurveTo(t+r*s,n+o,t,n+o-i*s,t,n+o-i),c.lineTo(t,n+i),(r!==0||i!==0)&&c.bezierCurveTo(t,n+i*s,t+r*s,n,t+r,n),c}function l(e){function t(e,t,n){let a=y(t),o=y(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new w,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!0,r}function u(e){function t(e,t,n){let a=y(t),o=y(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new w,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!1,r}function d(e){let t=y(e.getAttribute(`cx`)||0),n=y(e.getAttribute(`cy`)||0),r=y(e.getAttribute(`r`)||0),i=new a;i.absarc(t,n,r,0,Math.PI*2);let o=new w;return o.subPaths.push(i),o}function f(e){let t=y(e.getAttribute(`cx`)||0),n=y(e.getAttribute(`cy`)||0),r=y(e.getAttribute(`rx`)||0),i=y(e.getAttribute(`ry`)||0),o=new a;o.absellipse(t,n,r,i,0,Math.PI*2);let s=new w;return s.subPaths.push(o),s}function p(e){let t=y(e.getAttribute(`x1`)||0),n=y(e.getAttribute(`y1`)||0),r=y(e.getAttribute(`x2`)||0),i=y(e.getAttribute(`y2`)||0),a=new w;return a.moveTo(t,n),a.lineTo(r,i),a.currentPath.autoClose=!1,a}function m(e,t){t=Object.assign({},t);let n={};if(e.hasAttribute(`class`)){let t=e.getAttribute(`class`).split(/\s/).filter(Boolean).map(e=>e.trim());for(let e=0;e<t.length;e++)n=Object.assign(n,ee[`.`+t[e]])}e.hasAttribute(`id`)&&(n=Object.assign(n,ee[`#`+e.getAttribute(`id`)]));function r(r,i,a){a===void 0&&(a=function(e){return e.startsWith(`url`)&&console.warn(`SVGLoader: url access in attributes is not implemented.`),e}),e.hasAttribute(r)&&(t[i]=a(e.getAttribute(r))),n[i]&&(t[i]=a(n[i])),e.style&&e.style[r]!==``&&(t[i]=a(e.style[r]))}function i(e){return Math.max(0,Math.min(1,y(e)))}function a(e){return Math.max(0,y(e))}return r(`fill`,`fill`),r(`fill-opacity`,`fillOpacity`,i),r(`fill-rule`,`fillRule`),r(`opacity`,`opacity`,i),r(`stroke`,`stroke`),r(`stroke-opacity`,`strokeOpacity`,i),r(`stroke-width`,`strokeWidth`,a),r(`stroke-linejoin`,`strokeLineJoin`),r(`stroke-linecap`,`strokeLineCap`),r(`stroke-miterlimit`,`strokeMiterLimit`,a),r(`visibility`,`visibility`),t}function h(e,t){return e-(t-e)}function g(e,t,n){if(typeof e!=`string`)throw TypeError(`Invalid input: `+typeof e);let r={SEPARATOR:/[ \t\r\n\,.\-+]/,WHITESPACE:/[ \t\r\n]/,DIGIT:/[\d]/,SIGN:/[-+]/,POINT:/\./,COMMA:/,/,EXP:/e/i,FLAGS:/[01]/},i=0,a=!0,o=``,s=``,c=[];function l(e,t,n){let r=SyntaxError(`Unexpected character "`+e+`" at index `+t+`.`);throw r.partial=n,r}function u(){o!==``&&(s===``?c.push(Number(o)):c.push(Number(o)*10**Number(s))),o=``,s=``}let d,f=e.length;for(let p=0;p<f;p++)if(d=e[p],Array.isArray(t)&&t.includes(c.length%n)&&r.FLAGS.test(d))i=1,o=d,u();else{if(i===0){if(r.WHITESPACE.test(d))continue;if(r.DIGIT.test(d)||r.SIGN.test(d)){i=1,o=d;continue}if(r.POINT.test(d)){i=2,o=d;continue}r.COMMA.test(d)&&(a&&l(d,p,c),a=!0)}if(i===1){if(r.DIGIT.test(d)){o+=d;continue}if(r.POINT.test(d)){o+=d,i=2;continue}if(r.EXP.test(d)){i=3;continue}r.SIGN.test(d)&&o.length===1&&r.SIGN.test(o[0])&&l(d,p,c)}if(i===2){if(r.DIGIT.test(d)){o+=d;continue}if(r.EXP.test(d)){i=3;continue}r.POINT.test(d)&&o[o.length-1]===`.`&&l(d,p,c)}if(i===3){if(r.DIGIT.test(d)){s+=d;continue}if(r.SIGN.test(d)){if(s===``){s+=d;continue}s.length===1&&r.SIGN.test(s)&&l(d,p,c)}}r.WHITESPACE.test(d)?(u(),i=0,a=!1):r.COMMA.test(d)?(u(),i=0,a=!0):r.SIGN.test(d)?(u(),i=1,o=d):r.POINT.test(d)?(u(),i=2,o=d):l(d,p,c)}return u(),c}let _=[`mm`,`cm`,`in`,`pt`,`pc`,`px`],v={mm:{mm:1,cm:.1,in:1/25.4,pt:72/25.4,pc:6/25.4,px:-1},cm:{mm:10,cm:1,in:1/2.54,pt:72/2.54,pc:6/2.54,px:-1},in:{mm:25.4,cm:2.54,in:1,pt:72,pc:6,px:-1},pt:{mm:25.4/72,cm:2.54/72,in:1/72,pt:1,pc:6/72,px:-1},pc:{mm:25.4/6,cm:2.54/6,in:1/6,pt:12,pc:1,px:-1},px:{px:1}};function y(e){let n=`px`;if(typeof e==`string`||e instanceof String)for(let t=0,r=_.length;t<r;t++){let r=_[t];if(e.endsWith(r)){n=r,e=e.substring(0,e.length-r.length);break}}let r;return n===`px`&&t.defaultUnit!==`px`?r=v.in[t.defaultUnit]/t.defaultDPI:(r=v[n][t.defaultUnit],r<0&&(r=v[n].in*t.defaultDPI)),r*parseFloat(e)}function b(e){if(!(e.hasAttribute(`transform`)||e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))))return null;let t=x(e);return j.length>0&&t.premultiply(j[j.length-1]),z.copy(t),j.push(t),t}function x(e){let t=new A,n=M;if(e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))){let n=y(e.getAttribute(`x`)||0),r=y(e.getAttribute(`y`)||0);t.translate(n,r)}if(e.hasAttribute(`transform`)){let r=e.getAttribute(`transform`).split(`)`);for(let e=r.length-1;e>=0;e--){let i=r[e].trim();if(i===``)continue;let a=i.indexOf(`(`),o=i.length;if(a>0&&a<o){let e=i.slice(0,a),t=g(i.slice(a+1));switch(n.identity(),e){case`translate`:if(t.length>=1){let e=t[0],r=0;t.length>=2&&(r=t[1]),n.translate(e,r)}break;case`rotate`:if(t.length>=1){let e=0,r=0,i=0;e=t[0]*Math.PI/180,t.length>=3&&(r=t[1],i=t[2]),P.makeTranslation(-r,-i),F.makeRotation(e),I.multiplyMatrices(F,P),P.makeTranslation(r,i),n.multiplyMatrices(P,I)}break;case`scale`:if(t.length>=1){let e=t[0],r=e;t.length>=2&&(r=t[1]),n.scale(e,r)}break;case`skewX`:t.length===1&&n.set(1,Math.tan(t[0]*Math.PI/180),0,0,1,0,0,0,1);break;case`skewY`:t.length===1&&n.set(1,0,0,Math.tan(t[0]*Math.PI/180),1,0,0,0,1);break;case`matrix`:t.length===6&&n.set(t[0],t[2],t[4],t[1],t[3],t[5],0,0,1)}}t.premultiply(n)}}return t}function S(e,t){function n(e){R.set(e.x,e.y,1).applyMatrix3(t),e.set(R.x,R.y)}function r(e){let n=e.xRadius,r=e.yRadius,i=Math.cos(e.aRotation),a=Math.sin(e.aRotation),o=new U(n*i,n*a,0),s=new U(-r*a,r*i,0),c=o.applyMatrix3(t),l=s.applyMatrix3(t),u=M.set(c.x,l.x,0,c.y,l.y,0,0,0,1),d=P.copy(u).invert(),f=F.copy(d).transpose().multiply(d).elements,p=O(f[0],f[1],f[4]),m=Math.sqrt(p.rt1),h=Math.sqrt(p.rt2);if(e.xRadius=1/m,e.yRadius=1/h,e.aRotation=Math.atan2(p.sn,p.cs),!((e.aEndAngle-e.aStartAngle)%(2*Math.PI)<2**-52)){let n=P.set(m,0,0,0,h,0,0,0,1),r=F.set(p.cs,p.sn,0,-p.sn,p.cs,0,0,0,1),i=n.multiply(r).multiply(u),a=e=>{let{x:t,y:n}=new U(Math.cos(e),Math.sin(e),0).applyMatrix3(i);return Math.atan2(n,t)};e.aStartAngle=a(e.aStartAngle),e.aEndAngle=a(e.aEndAngle),C(t)&&(e.aClockwise=!e.aClockwise)}}function i(e){let n=E(t),r=D(t);e.xRadius*=n,e.yRadius*=r;let i=n>2**-52?Math.atan2(t.elements[1],t.elements[0]):Math.atan2(-t.elements[3],t.elements[4]);e.aRotation+=i,C(t)&&(e.aStartAngle*=-1,e.aEndAngle*=-1,e.aClockwise=!e.aClockwise)}let a=e.subPaths;for(let e=0,o=a.length;e<o;e++){let o=a[e].curves;for(let e=0;e<o.length;e++){let a=o[e];a.isLineCurve?(n(a.v1),n(a.v2)):a.isCubicBezierCurve?(n(a.v0),n(a.v1),n(a.v2),n(a.v3)):a.isQuadraticBezierCurve?(n(a.v0),n(a.v1),n(a.v2)):a.isEllipseCurve&&(L.set(a.aX,a.aY),n(L),a.aX=L.x,a.aY=L.y,T(t)?r(a):i(a))}}}function C(e){let t=e.elements;return t[0]*t[4]-t[1]*t[3]<0}function T(e){let t=e.elements,n=t[0]*t[3]+t[1]*t[4];if(n===0)return!1;let r=E(e),i=D(e);return Math.abs(n/(r*i))>2**-52}function E(e){let t=e.elements;return Math.sqrt(t[0]*t[0]+t[1]*t[1])}function D(e){let t=e.elements;return Math.sqrt(t[3]*t[3]+t[4]*t[4])}function O(e,t,n){let r,i,a,o,s,c=e+n,l=e-n,u=Math.sqrt(l*l+4*t*t);return c>0?(r=.5*(c+u),s=1/r,i=e*s*n-t*s*t):c<0?i=.5*(c-u):(r=.5*u,i=-.5*u),a=l>0?l+u:l-u,Math.abs(a)>2*Math.abs(t)?(s=-2*t/a,o=1/Math.sqrt(1+s*s),a=s*o):Math.abs(t)===0?(a=1,o=0):(s=-.5*a/t,a=1/Math.sqrt(1+s*s),o=s*a),l>0&&(s=a,a=-o,o=s),{rt1:r,rt2:i,cs:a,sn:o}}let k=[],ee={},j=[],M=new A,P=new A,F=new A,I=new A,L=new N,R=new U,z=new A,B=new DOMParser().parseFromString(e,`image/svg+xml`);return n(B.documentElement,{fill:`#000`,fillOpacity:1,strokeOpacity:1,strokeWidth:1,strokeLineJoin:`miter`,strokeLineCap:`butt`,strokeMiterLimit:4}),{paths:k,xml:B.documentElement}}static createShapes(e){let t=999999999,n={ORIGIN:0,DESTINATION:1,BETWEEN:2,LEFT:3,RIGHT:4,BEHIND:5,BEYOND:6},r={loc:n.ORIGIN,t:0};function i(e,t,i,a){let s=e.x,c=t.x,l=i.x,u=a.x,d=e.y,f=t.y,p=i.y,m=a.y,h=(u-l)*(d-p)-(m-p)*(s-l),g=(c-s)*(d-p)-(f-d)*(s-l),_=(m-p)*(c-s)-(u-l)*(f-d),v=h/_,y=g/_;if(_===0&&h!==0||v<=0||v>=1||y<0||y>1)return null;if(h===0&&_===0){for(let l=0;l<2;l++){if(o(l===0?i:a,e,t),r.loc==n.ORIGIN){let e=l===0?i:a;return{x:e.x,y:e.y,t:r.t}}if(r.loc==n.BETWEEN)return{x:+(s+r.t*(c-s)).toPrecision(10),y:+(d+r.t*(f-d)).toPrecision(10),t:r.t}}return null}for(let s=0;s<2;s++)if(o(s===0?i:a,e,t),r.loc==n.ORIGIN){let e=s===0?i:a;return{x:e.x,y:e.y,t:r.t}}return{x:+(s+v*(c-s)).toPrecision(10),y:+(d+v*(f-d)).toPrecision(10),t:v}}function o(e,t,i){let a=i.x-t.x,o=i.y-t.y,s=e.x-t.x,c=e.y-t.y,l=a*c-s*o;if(e.x===t.x&&e.y===t.y){r.loc=n.ORIGIN,r.t=0;return}if(e.x===i.x&&e.y===i.y){r.loc=n.DESTINATION,r.t=1;return}if(l<-(2**-52)){r.loc=n.LEFT;return}if(l>2**-52){r.loc=n.RIGHT;return}if(a*s<0||o*c<0){r.loc=n.BEHIND;return}if(Math.sqrt(a*a+o*o)<Math.sqrt(s*s+c*c)){r.loc=n.BEYOND;return}let u;u=a===0?c/o:s/a,r.loc=n.BETWEEN,r.t=u}function s(e,t){let n=[],r=[];for(let a=1;a<e.length;a++){let o=e[a-1],s=e[a];for(let e=1;e<t.length;e++){let a=i(o,s,t[e-1],t[e]);a!==null&&n.find(e=>e.t<=a.t+2**-52&&e.t>=a.t-2**-52)===void 0&&(n.push(a),r.push(new N(a.x,a.y)))}}return r}function c(e,t,n){let r=new N;t.getCenter(r);let i=[];return n.forEach(t=>{t.boundingBox.containsPoint(r)&&s(e,t.points).forEach(e=>{i.push({identifier:t.identifier,isCW:t.isCW,point:e})})}),i.sort((e,t)=>e.point.x-t.point.x),i}function l(e,t,n,r,i){(i==null||i===``)&&(i=`nonzero`);let a=new N;e.boundingBox.getCenter(a);let o=c([new N(n,a.y),new N(r,a.y)],e.boundingBox,t);o.sort((e,t)=>e.point.x-t.point.x);let s=[],l=[];o.forEach(t=>{t.identifier===e.identifier?s.push(t):l.push(t)});let u=s[0].point.x,d=[],f=0;for(;f<l.length&&l[f].point.x<u;)d.length>0&&d[d.length-1]===l[f].identifier?d.pop():d.push(l[f].identifier),f++;if(d.push(e.identifier),i===`evenodd`){let t=d.length%2==0,n=d[d.length-2];return{identifier:e.identifier,isHole:t,for:n}}if(i===`nonzero`){let n=!0,r=null,i=null;for(let e=0;e<d.length;e++){let a=d[e];n?(i=t[a].isCW,n=!1,r=a):i!==t[a].isCW&&(i=t[a].isCW,n=!0)}return{identifier:e.identifier,isHole:n,for:r}}console.warn(`fill-rule: "`+i+`" is currently not implemented.`)}let d=t,f=-999999999,p=e.subPaths.map(e=>{let n=e.getPoints(),r=-999999999,i=t,a=-999999999,o=t;for(let e=0;e<n.length;e++){let t=n[e];t.y>r&&(r=t.y),t.y<i&&(i=t.y),t.x>a&&(a=t.x),t.x<o&&(o=t.x)}return f<=a&&(f=a+1),d>=o&&(d=o-1),{curves:e.curves,points:n,isCW:E.isClockWise(n),identifier:-1,boundingBox:new M(new N(o,i),new N(a,r))}});p=p.filter(e=>e.points.length>1);for(let e=0;e<p.length;e++)p[e].identifier=e;let m=p.map(t=>l(t,p,d,f,e.userData?e.userData.style.fillRule:void 0)),h=[];return p.forEach(e=>{if(!m[e.identifier].isHole){let t=new u;t.curves=e.curves,m.filter(t=>t.isHole&&t.for===e.identifier).forEach(e=>{let n=p[e.identifier],r=new a;r.curves=n.curves,t.holes.push(r)}),h.push(t)}}),h}static getStrokeStyle(e,t,n,r,i){return e=e===void 0?1:e,t=t===void 0?`#000`:t,n=n===void 0?`miter`:n,r=r===void 0?`butt`:r,i=i===void 0?4:i,{strokeColor:t,strokeWidth:e,strokeLineJoin:n,strokeLineCap:r,strokeMiterLimit:i}}static pointsToStroke(n,r,i,a){let o=[],s=[],c=[];if(e.pointsToStrokeWithBuffers(n,r,i,a,o,s,c)===0)return null;let l=new L;return l.setAttribute(`position`,new t(o,3)),l.setAttribute(`normal`,new t(s,3)),l.setAttribute(`uv`,new t(c,2)),l}static pointsToStrokeWithBuffers(e,t,n,r,i,a,o,s){let c=new N,l=new N,u=new N,d=new N,f=new N,p=new N,m=new N,h=new N,g=new N,_=new N,v=new N,y=new N,b=new N,x=new N,S=new N,C=new N,w=new N;n=n===void 0?12:n,r=r===void 0?.001:r,s=s===void 0?0:s,e=K(e);let T=e.length;if(T<2)return 0;let E=e[0].equals(e[T-1]),D,O=e[0],k,A=t.strokeWidth/2,ee=1/(T-1),j=0,M,P,F,I,L=!1,R=0,z=s*3,B=s*2;te(e[0],e[1],c).multiplyScalar(A),h.copy(e[0]).sub(c),g.copy(e[0]).add(c),_.copy(h),v.copy(g);for(let n=1;n<T;n++){D=e[n],k=n===T-1?E?e[1]:void 0:e[n+1];let r=c;if(te(O,D,r),u.copy(r).multiplyScalar(A),y.copy(D).sub(u),b.copy(D).add(u),M=j+ee,P=!1,k!==void 0){te(D,k,l),u.copy(l).multiplyScalar(A),x.copy(D).sub(u),S.copy(D).add(u),F=!0,u.subVectors(k,O),r.dot(u)<0&&(F=!1),n===1&&(L=F),u.subVectors(k,D),u.normalize();let e=Math.abs(r.dot(u));if(e>2**-52){let n=A/e;u.multiplyScalar(-n),d.subVectors(D,O),f.copy(d).setLength(n).add(u),C.copy(f).negate();let r=f.length(),i=d.length();d.divideScalar(i),p.subVectors(k,D);let a=p.length();switch(p.divideScalar(a),d.dot(C)<i&&p.dot(C)<a&&(P=!0),w.copy(f).add(D),C.add(D),I=!1,P?F?(S.copy(C),b.copy(C)):(x.copy(C),y.copy(C)):U(),t.strokeLineJoin){case`bevel`:W(F,P,M);break;case`round`:G(F,P),F?H(D,y,x,M,0):H(D,S,b,M,1);break;default:let e=A*t.strokeMiterLimit/r;if(e<1){if(t.strokeLineJoin!==`miter-clip`){W(F,P,M);break}G(F,P),F?(p.subVectors(w,y).multiplyScalar(e).add(y),m.subVectors(w,x).multiplyScalar(e).add(x),V(y,M,0),V(p,M,0),V(D,M,.5),V(D,M,.5),V(p,M,0),V(m,M,0),V(D,M,.5),V(m,M,0),V(x,M,0)):(p.subVectors(w,b).multiplyScalar(e).add(b),m.subVectors(w,S).multiplyScalar(e).add(S),V(b,M,1),V(p,M,1),V(D,M,.5),V(D,M,.5),V(p,M,1),V(m,M,1),V(D,M,.5),V(m,M,1),V(S,M,1))}else P?(F?(V(g,j,1),V(h,j,0),V(w,M,0),V(g,j,1),V(w,M,0),V(C,M,1)):(V(g,j,1),V(h,j,0),V(w,M,1),V(h,j,0),V(C,M,0),V(w,M,1)),F?x.copy(w):S.copy(w)):F?(V(y,M,0),V(w,M,0),V(D,M,.5),V(D,M,.5),V(w,M,0),V(x,M,0)):(V(b,M,1),V(w,M,1),V(D,M,.5),V(D,M,.5),V(w,M,1),V(S,M,1)),I=!0}}else U()}else U();!E&&n===T-1&&ne(e[0],_,v,F,!0,j),j=M,O=D,h.copy(x),g.copy(S)}if(!E)ne(D,y,b,F,!1,M);else if(P&&i){let e=w,t=C;L!==F&&(e=C,t=w),F?(I||L)&&(t.toArray(i,0),t.toArray(i,9),I&&e.toArray(i,3)):(I||!L)&&(t.toArray(i,3),t.toArray(i,9),I&&e.toArray(i,0))}return R;function te(e,t,n){return n.subVectors(t,e),n.set(-n.y,n.x).normalize()}function V(e,t,n){i&&(i[z]=e.x,i[z+1]=e.y,i[z+2]=0,a&&(a[z]=0,a[z+1]=0,a[z+2]=1),z+=3,o&&(o[B]=t,o[B+1]=n,B+=2)),R+=3}function H(e,t,r,i,a){c.copy(t).sub(e).normalize(),l.copy(r).sub(e).normalize();let o=Math.PI,s=c.dot(l);Math.abs(s)<1&&(o=Math.abs(Math.acos(s))),o/=n,u.copy(t);for(let t=0,r=n-1;t<r;t++)d.copy(u).rotateAround(e,o),V(u,i,a),V(d,i,a),V(e,i,.5),u.copy(d);V(d,i,a),V(r,i,a),V(e,i,.5)}function U(){V(g,j,1),V(h,j,0),V(y,M,0),V(g,j,1),V(y,M,0),V(b,M,1)}function W(e,t,n){t?e?(V(g,j,1),V(h,j,0),V(y,M,0),V(g,j,1),V(y,M,0),V(C,M,1),V(y,n,0),V(x,n,0),V(C,n,.5)):(V(g,j,1),V(h,j,0),V(b,M,1),V(h,j,0),V(C,M,0),V(b,M,1),V(b,n,1),V(C,n,0),V(S,n,1)):e?(V(y,n,0),V(x,n,0),V(D,n,.5)):(V(b,n,1),V(S,n,0),V(D,n,.5))}function G(e,t){t&&(e?(V(g,j,1),V(h,j,0),V(y,M,0),V(g,j,1),V(y,M,0),V(C,M,1),V(y,j,0),V(D,M,.5),V(C,M,1),V(D,M,.5),V(x,j,0),V(C,M,1)):(V(g,j,1),V(h,j,0),V(b,M,1),V(h,j,0),V(C,M,0),V(b,M,1),V(b,j,1),V(C,M,0),V(D,M,.5),V(D,M,.5),V(C,M,0),V(S,j,1)))}function ne(e,n,r,a,s,f){switch(t.strokeLineCap){case`round`:s?H(e,r,n,f,.5):H(e,n,r,f,.5);break;case`square`:if(s)c.subVectors(n,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e),a?(u.toArray(i,3),d.toArray(i,0),d.toArray(i,9)):(u.toArray(i,3),o[7]===1?d.toArray(i,9):u.toArray(i,9),d.toArray(i,0));else{c.subVectors(r,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e);let t=i.length;a?(u.toArray(i,t-3),d.toArray(i,t-6),d.toArray(i,t-12)):(d.toArray(i,t-6),u.toArray(i,t-3),d.toArray(i,t-12))}}}function K(e){let t=!1;for(let n=1,i=e.length-1;n<i;n++)if(e[n].distanceTo(e[n+1])<r){t=!0;break}if(!t)return e;let n=[];n.push(e[0]);for(let t=1,i=e.length-1;t<i;t++)e[t].distanceTo(e[t+1])>=r&&n.push(e[t]);return n.push(e[e.length-1]),n}}},kt=[-113,-76,-39,-2],At=[97,122],jt=[`IN 3-4`,`IN 1-2`,`OUT 3-4`,`OUT 1-2`],Mt=[31,42.3,53.6,64.9,89.1,100.4,111.7,123],Nt=e=>22+Math.max(0,-2-e)*.19;function Pt(e){let t=document.createElement(`canvas`),n=e?3:6;t.width=300*n,t.height=200*n;let r=t.getContext(`2d`);r.scale(n,n),r.translate(150,0),r.textAlign=`center`,r.textBaseline=`middle`;let i=`#fff5de`,a=`#302d2c`,o=(e,t,n,a=2.9,o=i)=>{r.fillStyle=o,r.font=`bold `+a+`px Arial, sans-serif`,r.fillText(e,t,n)},s=(e,t,n)=>{let i=r.createRadialGradient(e,t,0,e,t,n);i.addColorStop(0,`rgba(9,8,7,.94)`),i.addColorStop(.75,`rgba(9,8,7,.54)`),i.addColorStop(1,`rgba(9,8,7,0)`),r.fillStyle=i,r.fillRect(e-n,t-n,2*n,2*n)},c=(e,t,n,a=i)=>{r.fillStyle=a,r.beginPath(),r.arc(e,t,n,0,Math.PI*2),r.fill()},l=r.createLinearGradient(-150,0,150,0);l.addColorStop(0,`#beb6a9`),l.addColorStop(.43,`#e1dbcb`),l.addColorStop(1,`#c9bfb0`),r.fillStyle=l,r.fillRect(-150,0,300,200),r.fillStyle=`#48484b`,r.fillRect(-150,34,300,79),r.fillStyle=`#555354`,r.fillRect(-150,0,300,33.85),r.fillStyle=`#2d2b2c`,r.fillRect(-150,33.8,300,.48),r.fillRect(-150,112.8,300,.46);let u=476,d=()=>(u=Math.imul(u,1664525)+0x3c6ef35f>>>0)/4294967296;for(let e=0;e<7e3;e++)r.fillStyle=d()<.5?`rgba(75,58,39,.047)`:`rgba(255,253,239,.049)`,r.fillRect(d()*355-205,d()*200,d()*76,.13);o(`UNIVERSAL AUDIO`,-102,16,5.1),o(`INPUT`,48,6.6,3.2),o(`OUTPUT`,106,6.6,3.2),o(`HOST`,77,29,2.4);for(let e of Mt)for(let t=0;t<5;t++)r.fillStyle=`#252225`,r.fillRect(e-4.45,24.3-t*3.7,8.9,2.05);for(let[e,t]of kt.entries()){for(let[e,n]of[`VOC`,`GTR`,`FAST`].entries()){let i=t+(e-1)*7.5;o(n,i,38.6,2.2),r.fillStyle=`#201f21`,r.fillRect(i-2.55,40.5,5.1,1.3)}s(t,51.3,6.7),s(t,68.3,6.7),s(t,94.7,17),o(`76 COMPRESSOR`,t,59.7,2.78),o(`VINTAGE`,t,76.8,2.87),o(`GAIN `+(e+1),t,110,3.1);for(let e of[-1,1])c(t+e*7.3,106,.55);s(t,168,16),o(`INPUT `+(e+1),t,153,3,a)}for(let[e,t]of[-129,-97,-60,-23,14].entries())s(t,146.5,6.8),o(e?`INST`:`48V`,t,139.8,2.63,a);for(let e of At){s(e,147.2,7.2),s(e,164.4,7);for(let t of[-1,1])c(e+t*3.3,153,.42,a)}o(`VOLUME`,109.5,140,2.9,a),o(`HEADPHONES`,109.5,157.5,2.8,a),r.strokeStyle=a,r.lineWidth=.6,r.beginPath(),r.arc(109.5,152,2.6,-Math.PI,0),r.stroke(),r.fillStyle=a;for(let e of[106.5,111.4])r.fillRect(e,151.6,1.1,1.7);o(`MONITOR`,121,37.9,2.72),o(`SOURCE`,121,41.1,2.72);for(let e=0;e<4;e++)s(121,51.4+17*e,6.8),o(jt[e],121,59.5+17*e,2.74);s(44,102,6.8),o(`MONO`,44,110,2.9),s(77,78.6,26),o(`MONITOR`,77,99.9,3.32);for(let e of[-1,1])c(77+e*11.3,95.7,.58);o(`VOLT`,68,46.6,8.4),r.strokeStyle=i,r.lineWidth=.5,r.strokeRect(81,43.2,16.9,6.9),r.fillStyle=i,r.fillRect(81,43.2,5.4,6.9),o(`4`,83.7,46.9,5.4,a),o(`76P`,92.2,46.9,5.4);let f=new J(t);return f.colorSpace=b,f.anisotropy=e?2:6,f}function Ft(e,t){let n=new u;n.moveTo(35,-27),n.lineTo(35,25.9),n.quadraticCurveTo(35,28.27,33,27.89),n.lineTo(2,22),n.lineTo(-77,22),n.lineTo(-82,21.5),n.lineTo(-93.1,20.45),n.quadraticCurveTo(-95,20.3,-95,18.6),n.lineTo(-95,-26),n.quadraticCurveTo(-95,-28,-93,-28),n.lineTo(34,-28),n.closePath();let r=e?5.5:284,i=new _(n,{depth:r,steps:1,bevelEnabled:e,bevelSize:.72,bevelThickness:.7,bevelSegments:t?1:3,curveSegments:t?2:4});i.rotateY(Math.PI/2),i.translate(-r/2,0,0);let a=i.attributes.position,o=i.attributes.uv;for(let t=0;t<a.count;t++){let n=a.getX(t),r=a.getY(t),i=a.getZ(t);e?o.setXY(t,(i+35+n*.76)/135,(r+31+n*.42)/61):o.setXY(t,(n+150)/300,1-(i>94.99?157-r:36+i)/200)}return i.scale(.001,.001,.001)}function It(){let e=document.createElement(`canvas`);e.width=384,e.height=176;let t=e.getContext(`2d`);t.fillStyle=`#a57550`,t.fillRect(0,0,384,176);for(let e=0;e<400;e++){let n=e*.46-3;t.strokeStyle=e%3?`rgba(92,45,24,.24)`:`rgba(242,183,120,.27)`,t.lineWidth=.7+.46*Math.sin(e*81.3),t.beginPath();for(let r=0;r<=384;r+=8)t.lineTo(r,n+1.9*Math.sin(r*.021+n*.09)+.72*Math.sin(e*13.9+r*.055));t.stroke()}let n=new J(e);return n.colorSpace=b,new Y({map:n,roughness:.48})}function Lt(e,n,r){let i=r?48:112,a=[],o=[],s=[],c=(e,t,n,r)=>{a.push(e*.001,t*.001,n*.001),o.push(r.r,r.g,r.b)},l=new D(4473928),u=new D(2236966),d=new D(9210246),f=new D(5394773),p=new D(0xfff8e6),m=[0,n-.68,n-.14,n];for(let t=0;t<4;t++)for(let n=0;n<i;n++){let r=n*2*Math.PI/i,a=t<2?e-t*.38-n%2*.21:e-(t===2?.71:1);c(a*Math.sin(r),m[t],a*Math.cos(r),t<2?n%2?u:l:t===2?d:f);let o=t*i+n,p=t*i+(n+1)%i;t<3&&s.push(o,p,p+i,o,p+i,o+i)}for(let t=0;t<i;t++){let r=t*2*Math.PI/i;c((e-1)*Math.sin(r),n,(e-1)*Math.cos(r),f),s.push(5*i,4*i+t,4*i+(t+1)%i)}c(0,n,0,f);let h=5*i+1;for(let t of[-.54,.54])c(t,n+.095,-e*.15,p),c(t,n+.095,-e+.53,p);s.push(h,h+2,h+3,h,h+3,h+1);let g=new L;return g.setAttribute(`position`,new t(a,3)),g.setAttribute(`color`,new t(o,3)),g.setIndex(s),g.computeVertexNormals(),g}function Rt(e,t){let{mesh:n,pivot:r,panel:i}=nt(t),a=new Y({map:Pt(t),metalness:.24,roughness:.39}),s=It(),c=new Y({color:0xd9d3c7,metalness:.59,roughness:.23}),u=new Y({color:1118483,roughness:.75}),d=new Y({color:3289397,metalness:.25,roughness:.32}),f=new Y({color:0xa9a6a0,metalness:.32,roughness:.29}),p=new Y({vertexColors:!0,metalness:.3,roughness:.31});n(e,Ft(!1,t),a);for(let r of[-1,1])n(e,Ft(!0,t),s,r*.1455);function m(r,i,a,o,s,c=!1,u=t?16:28){let d=[];for(let e=0;e<s.length;e+=2)d.push(new N(s[e]*.001,s[e+1]*.001));let f=n(e,new l(d,u),r,i*.001,a*.001,o*.001);c&&(f.rotation.x=Math.PI/2)}for(let e of[-118,118])for(let t of[-20,80])m(u,e,-31,t,[0,0,7,0,8,3.5]);for(let t of[-1,1])for(let r of[-23,83])for(let a of[-17,10]){let o=n(e,new ee(.0025,.0029,9e-4,12),c,t*.149,a*.001,r*.001);o.rotation.z=-t*Math.PI/2,i(e,u,t*.1495,a*.001,r*.001,11e-5,55e-5,.003).rotation.x=.64}function h(e,t,n,r=!1,i=!1){m(d,e,t,n,[5.45,0,5.35,.55,4.7,1,3.68,1],r),m(c,e,t,n,[4.7,.95,4.54,1.15,3.85,1.15],r),m(i?c:f,e,t,n,[3.57,.82,3.53,3.55,3.15,3.96,0,3.96],r)}for(let e of[-129,-97,-60,-23,14])h(e,10.5,95,!0);for(let t of kt){h(t,22,15.3),h(t,22,32.3),m(u,t,-11,95,[13.4,0,13.2,1.06,12.2,1.48,10.99,1.48,10.85,.29,0,.29],!0),m(d,t,-11,95,[11.7,1.47,11.4,1.63,11.1,1.54,10.85,.5],!0),m(d,t,-11,95,[9.18,.23,9.12,1.09,8.74,1.46,3.43,1.46,3.09,.39],!0);for(let[e,n]of[[-4.42,0],[4.42,0],[0,-4.42]])m(u,t+e,-11+n,95,[1.73,1.24,1.6,1.56,0,1.56],!0,12);i(e,u,t*.001,-.0025,.09665,.0025,.0013,9e-4)}for(let e=0;e<4;e++)h(121,22,15.4+17*e,!1,e===3);h(44,22,66);for(let r of At){m(d,r,9.8,95,[6.36,0,6.1,.9,0,.9],!0),n(e,Lt(5.85,14,t),p,r*.001,.0098,.0959).rotation.set(Math.PI/2,r===97?.52:-.14,0),m(u,r,-7,95,[6.75,0,6.6,.72,5.48,1.19,0,1.19],!0),m(c,r,-7,95,[5.75,.65,5.61,1.83,4.16,1.83,4.16,3,5.3,3.4,5.24,17.5,4.75,18.3,0,18.3],!0),m(d,r,-7,95,[5.31,5,5.31,6.1,5.21,6.2,5.21,14.4,5.31,14.4,5.31,15.42],!0),m(u,r,-7,95,[4.71,18,4.87,18.7,4.87,26.8,3.52,34,0,34],!0);for(let e=0;e<3;e++)m(d,r,-7,95,[4.65,20+2*e,5,20.3+2*e,5,21+2*e,4.7,21.3+2*e],!0)}let g=[];for(let[i,a]of[...kt,77].entries()){let o=i===4,s=o?41:58,c=o?20:13;m(u,a,22,s,[c+.27,0,c,.76,0,.76]);let l=r(e,a*.001,.02272,s*.001);l.userData.input=i,l.name=o?`MONITOR`:`GAIN `+(i+1),n(l,Lt(c,o?15.6:13.3,t),p),g.push(l)}let _=new ge(new ce(.008,36e-5,.00138),new P({toneMapped:!1}),42),v=new j,y=new D(3156777);function b(e,t,n){v.rotation.x=Math.atan(.19),v.position.set(t*.001,(Nt(n)+.21)*.001,n*.001),v.updateMatrix(),_.setMatrixAt(e,v.matrix),_.setColorAt(e,y)}for(let e=0;e<8;e++)for(let t=0;t<5;t++)b(e*5+t,Mt[e],-10.7-t*3.7);b(40,77,-10.7),_.setColorAt(40,new D(5423359).multiplyScalar(2)),v.position.set(.121,.02605,.0664),v.rotation.x=0,v.scale.set(.6,1,1),v.updateMatrix(),_.setMatrixAt(41,v.matrix),_.setColorAt(41,new D(0xffac43).multiplyScalar(2)),_.instanceColor.setUsage(o),e.add(_);let x=[...g,_],S=[.012,.07,.25,.6,.96],C=[9632368,0xb9f74f,0xffd447,0xff981c,0xff2a10].map(e=>new D(e).multiplyScalar(2.4)),w=new Float32Array(6),T=new Int8Array(6),E=!0,O=0;function k(e,t,n,r,i,a){O+=e;let o=E||i?1:1-Math.exp(-e*20);for(let e=0;e<5;e++){let n=(.5-V.clamp(t[e]??0,0,1))*Math.PI*5/3;g[e].rotation.y+=(n-g[e].rotation.y)*o}let s=E||!i||O>=.26;E=!1,s&&(O=0);let c=!1,l=Math.exp(-e*(i?3:5));for(let e=0;e<6;e++){let t=e<4?a[e+2]:e===4?n:r;if(w[e]=Math.max(w[e]*l,t),!s)continue;let i=0;for(;i<5&&w[e]>=S[i];)i++;if(i!==T[e]){T[e]=i,c=!0;for(let t=0;t<5;t++)_.setColorAt(e*5+t,t<i?C[t]:y)}}c&&(_.instanceColor.needsUpdate=!0)}return{moving:x,knobs:g,update:k}}var $=.001,zt=1,Bt=29.125,Vt=21.875,Ht=e=>-103+Bt*e,Ut=e=>-16.625+Vt*e;function Wt(e,t){let n=Math.round((e/$-Ht(0))/Bt),r=Math.round((t/$-Ut(0))/Vt);return n>=0&&n<8&&r>=0&&r<8?1+r*8+n:0}var Gt=e=>Math.min(1,Math.max(0,e)),Kt=2*Math.PI,qt=[0xff8561,0xffbc59,0xffdf8a,8055499,5689332,9088255,0xb599ff,0xfa86be],Jt=1316377,Yt=2631722,Xt=3749946,Zt=592140,Qt=`#e6e5df`,$t=`#bfbdbc`,en=`#99feda`;function tn(e){let t=document.createElement(`canvas`),n=e?.625:1;t.width=1280*n,t.height=224*n;let r=t.getContext(`2d`,{alpha:!1});r.scale(n,n);let i=new J(t);i.colorSpace=b,i.anisotropy=e?2:6;let a=new Int16Array(8),o=new Int16Array(8),s=new Int16Array(8),c=qt.map(e=>`#`+e.toString(16).padStart(6,`0`)),l=1,u=-1,d=-2;function f(t,n,f,p,m,h){if(l+=t,l<1/(e?10:16))return;let g=u!==h||d!==p;for(let e=0;e<8;e++){let t=0,r=0;for(let n=0;n<8;n++){let i=e*8+n;t=Math.max(t,m[i]||0),f.has(i+1)&&(r|=1<<n)}let i=Math.round(Gt(n[e]??.75)*100),c=Math.round(Gt(t)*12);(a[e]!==i||o[e]!==c||s[e]!==r)&&(g=!0),a[e]=i,o[e]=c,s[e]=r}if(g){u=h,d=p,l=0,r.fillStyle=`#080a10`,r.fillRect(0,0,1280,224),r.textBaseline=`middle`,r.textAlign=`left`,r.font=`bold 22px monospace`,r.fillStyle=Qt,r.fillText(`CAMERA MIA`,14,17),r.fillStyle=p<0?`#aaaeb9`:en,r.fillText(p<0?`■  STOP`:`▶  1.`+(p+1),1033,17),r.fillStyle=Qt,r.fillText(Math.round(h)+` BPM`,1160,17);for(let e=0;e<8;e++){let t=e*160,n=c[e],i=a[e]/100,l=o[e];r.fillStyle=`#151821`,r.fillRect(t+4,41,152,174),r.fillStyle=n,r.fillRect(t+4,41,152,6),r.font=`bold 21px monospace`,r.fillText(`0`+(e+1),t+13,68),r.fillStyle=Qt,r.fillText(a[e]+`%`,t+75,68),r.fillStyle=`#383d49`,r.fillRect(t+12,91,112,5),r.fillStyle=n,r.fillRect(t+12,91,112*i,5);for(let e=0;e<12;e++)r.fillStyle=e>=l?`#384251`:e>9?`#ffbf5b`:en,r.fillRect(t+135,175-8*e,10,6);r.fillStyle=n;for(let n=0;n<38;n++){let a=Math.sin(n*.84+e)*.56+Math.cos(n*(e+3)*.131)*.44,o=1+Math.abs(a)*(.56+.44*Math.sin(n*.34))*i*(26+l*.68);r.fillRect(t+12+3*n,140-o,2,o*2)}for(let i=0;i<8;i++)r.fillStyle=p===i?Qt:s[e]&1<<i?n:`#343746`,r.fillRect(t+12+i*17,190,13,12)}i.needsUpdate=!0}}return{map:i,redraw:f}}function nn(e,n){let r=[],i=[],a=new Y({vertexColors:!0,roughness:.48,metalness:.27}),s=new Y({vertexColors:!0,roughness:.77,metalness:.038}),c=new P({vertexColors:!0});function l(e,t,n,r,i,a,o=s){let l=new D(a),u=t.getAttribute(`position`),d=t.getAttribute(`normal`),f=new Float32Array(u.count*3);for(let e=0;e<u.count;e++){let t=o===c?1:.86+.14*d.getY(e);f[3*e]=l.r*t,f[3*e+1]=l.g*t,f[3*e+2]=l.b*t}t.setAttribute(`color`,new F(f,3)),t.deleteAttribute(`uv`);let p=new X(t,o);return p.position.set(n*$,r*$,i*$),e.add(p),p}function u(t,n,r,i,a,o,c,u=0,d=s,f=e){return l(f,u?new De(a*$,o*$,c*$,1,u*$):new ce(a*$,o*$,c*$),n,r,i,t,d)}function d(t,r,i,a,o,c,u=s,d=e){return l(d,new ee(o*$,o*$,c*$,n?16:32),r,i,a,t,u)}u(Jt,0,-15,0,376,21,314,3.8,a),u(Zt,0,-5,0,378,1.9,316,.8),u(2565932,0,-1.7,0,380,5.4,318,2.4,a),u(2171174,0,.7,0,377,.62,315,.25);for(let e of[-1,1]){for(let t of[-137,137])d(Zt,168*e,-26.75,t,11,2.5);for(let t=0;t<18;t++)u(Zt,188.03*e,-14,-115+t*6,.26,6,2.6);for(let t of[-141,141])d(3552825,180*e,1.08,t,1.43,.22,a)}for(let e=0;e<8;e++){let t=-137+e*19;for(let[e,n,r]of[[Zt,6.7,1.7],[7829626,5.3,1.95],[Zt,3.4,2.1]])d(e,t,-13,-157,n,r,a).rotation.x=Math.PI/2}for(let e of[51,72,93,135,156])u(Zt,e,-13,-157,13,6,1.8,.53);let f=document.createElement(`canvas`),p=n?3:6;f.width=380*p,f.height=318*p;let m=f.getContext(`2d`);m.scale(p,p),m.translate(190,159),m.textBaseline=`middle`,m.textAlign=`center`;let g=new J(f);g.colorSpace=b,g.anisotropy=n?2:6;let _=new P({map:g,alphaTest:.16}),v=[],y=[],x=[];function S(e,t,n,r,i,a,o=3.1,s=Qt){let c=v.length/3;for(let[a,o]of[[-1,-1],[-1,1],[1,1],[1,-1]]){let s=e+a*r*.5,c=t+o*i*.5;v.push(s*$,n*$,c*$),y.push(.5+s/380,.5-c/318)}x.push(c,c+1,c+2,c,c+2,c+3),m.font=`600 `+o+`px Arial, sans-serif`,m.fillStyle=s;let l=a.split(`|`);l.forEach((n,i)=>m.fillText(n,e,t+(i-.5*(l.length-1))*o*1.14,r-1))}function w(e,t,r,i,a=``,o=3.1,s=Qt){u(Zt,e,1.11,t,r+.68,.24,i+.68),u(Yt,e,1.88,t,r,1.76,i,n?0:.66),a&&S(e,t,2.84,r-.4,i-.3,a,o,s)}u(723983,-1,1.14,-78,239,.36,48,.15);let T=tn(n),E=new X(new C(.232,.0415),new P({map:T.map}));E.rotation.x=-Math.PI/2,E.position.set(-.001,.00142,-.078),e.add(E);for(let e=0;e<8;e++){let t=Ht(e);for(let n of[-1,1]){let r=-78+37.8*n;w(t,r,26.8,12.7),u(n>0?qt[e]:e===0?0xf9dfaa:6120816,t,2.79,r-n*3,20.8,.17,1.3,0,c)}}u(Zt,-136.9,1.26,59.7,21.2,.64,174,.31),u(1973794,-137,1.65,59.7,19,.49,172,.2);for(let e=0;e<31;e++)u(e===15?0xf7dfc7:7898260,-131.6,1.961,-21+e*5.36,.98,.15,3.96,0,c);for(let[e,t]of[`Sets`,`Setup`,`Learn`,`User`].entries())w(-176.1+e*14.35,-115.7,13.8,12.5,t,2.52,$t);w(-132.9,-93,12.7,12.8,`Undo`,2.4),w(-132.9,-63.5,12.7,12.8,`Save`,2.4);for(let[e,t]of[`▣`,`□`,`M`,`S`].entries())w(-176.1+e*14.35,-40.2,13.8,12.5,t,3.6);for(let[e,t,n]of[[4.5,17,`Tap|Tempo`],[19.8,12.5,`● ○`],[31.4,10,`Quantize`],[54.5,10.7,`Fixed Length`],[66,10.7,`Automate`],[88.7,10,`New`],[100.1,10.9,`⌗`],[115.1,17.4,`◎`],[136.4,19.1,`▶`]])w(-169.4,e,27.5,t,n,e===136.4?7:e===115.1?6:n===`⌗`?4:2.9,e===136.4?en:e===115.1?`#ff8979`:Qt);for(let[e,t]of[`◠`,`▥`,`▣`,`|||`].entries())w(131+e*14.3,-115.7,13.7,12.5,t,4.2);w(130.5,-93,12.7,12.8,`+`,5.9),w(130.5,-63.5,12.7,12.8,`⇄`,5.9),w(130.5,-40.2,12.7,12.7),u(0xfaf1c6,130.5,2.8,-43,9.3,.16,1.2,0,c);for(let e=0;e<8;e++)w(130.5,Ut(e),12.7,19.55,[`1/32t`,`1/32`,`1/16t`,`1/16`,`1/8t`,`1/8`,`1/4t`,`1/4`][e]+`|▷`,2.8,e===3?en:$t);let O=163.2;w(O,-26.9,39.6,39.6);for(let[e,t,n]of[[0,-13,`⌃`],[-14,0,`‹`],[14,0,`›`],[0,13,`⌄`]])S(O+e,-26.9+t,2.86,8,8,n,5.8);w(O,-26.9,13,13,`·`,5.4);for(let[e,t,n,r]of[[4.9,19.4,`⠿`,`▥`],[21.25,12.1,`Scale`,`Layout`],[48.6,18.3,`Repeat`,`Accent`],[68.1,14.4,`Double|Loop`,`Duplicate`],[83.6,14.7,`Convert`,`Delete`],[141,9.1,`Shift`,`Select`]])w(153.2,e,19.45,t,n,e===4.9?6.6:2.83),w(173.2,e,19.45,t,r,e===4.9?6.6:2.83);w(O,113.5,39.6,39.5),S(O,101.4,2.84,16,10,`Octave|⌃`,3),S(O,125.45,2.84,16,10,`⌄|Octave`,3),S(153.2,113.5,2.84,17,7,`Page  ‹`,3),S(173.2,113.5,2.84,17,7,`›  Page`,3);let k=new L;k.setAttribute(`position`,new t(v,3)),k.setAttribute(`uv`,new t(y,2)),k.setIndex(x),k.computeVertexNormals(),e.add(new X(k,_));function A(o,c,f,p,m=-1){let g=new h;g.position.set(o*$,zt*$,c*$),e.add(g),m>=0&&(g.userData.encoder=m,i.push(g),r.push(g)),d(Zt,o,1.19,c,f+1.55,.37),d(5329237,o,1.4,c,f+.8,.22,a);let _=f>14?n?40:76:n?20:44,v=[[.91,.56],[1,1.07],[1,p-1.42],[.98,p-.55],[.905,p-.1],[.831,p],[.784,p-.32],[.008,p-.28]],y=[],b=[];for(let e=0;e<v.length;e++){let[t,n]=v[e];for(let r=0;r<_;r++){let i=r*Kt/_,a=f*t-(r&1&&e>0&&e<3?.265:0);if(y.push(a*Math.sin(i)*$,n*$,a*Math.cos(i)*$),e){let t=e*_+r,n=e*_+(r+1)%_;b.push(t-_,n-_,t,n-_,n,t)}}}let x=new L;x.setAttribute(`position`,new t(y,3)),x.setIndex(b),x.computeVertexNormals(),l(g,x,0,0,0,Xt),d(2368810,0,p-.215,0,f*.78,.18,s,g),f>14?(d(Zt,0,p-.095,-f*.535,3.54,.1,s,g),d(3355191,0,p-.04,-f*.535,3.06,.09,s,g)):u(0xd0cec5,0,p-.035,-f*.517,1.06,.17,f*.441,0,s,g)}for(let e=0;e<8;e++)A(Ht(e),-137,6.42,15.46,e);A(-169.4,-78,12.41,12.6),A(-169.4,-18,8.2,12.8),A(163.25,-78,19.22,8.2),u(Zt,-1.06,1.21,59.94,234,.54,175.8,.26);let j=new De(.02675,.00385,.01966,n?1:2,.00138),M=j.getAttribute(`normal`),N=new Float32Array(3*M.count);for(let e=0;e<M.count;e++){let t=.36+.64*Math.max(0,M.getY(e));N.set([t,t,t],3*e)}j.setAttribute(`color`,new F(N,3));let I=new ge(j,new P({vertexColors:!0}),64);I.userData.matrix=!0,I.instanceMatrix.setUsage(o),r.push(I),e.add(I);let R=new q,z=new D,B=new D(0xffefd7),te=qt.map(e=>new D(e)),V=te.map(e=>new D(0xbebed9).lerp(e,.13)),H=new Int16Array(64).fill(-1),U=new Int16Array(64).fill(-1);function W(e,t,n,r,a,o,s){let c=!1,l=!1;for(let n=0;n<8;n++){let r=i[n],a=(.5-Gt(t[n]??.75))*4.79,o=a-r.rotation.y;Math.abs(o)>1e-5&&(r.rotation.y=s||Math.abs(o)<.001?a:r.rotation.y+o*(1-Math.exp(-e*21)))}for(let e=0;e<64;e++){let t=e>>3,i=e&7,o=Math.round(32*Gt(a[e]||0)),u=n.has(e+1),d=r===i,f=o+(u?64:0)+(d?128:0);if(f!==H[e]){H[e]=f;let n=u?te[t]:V[t];z.copy(n).multiplyScalar((u?1.03:.7)*(.962+e*37%11*.006)),d&&z.lerp(B,u?.46:.28),o&&z.lerp(u?B:te[t],o/34).multiplyScalar(1+o*.014),I.setColorAt(e,z),l=!0}let p=s?0:o;p!==U[e]&&(U[e]=p,R.makeTranslation(Ht(i)*$,(3.59-p*.04)*$,Ut(t)*$),I.setMatrixAt(e,R),c=!0)}c&&(I.instanceMatrix.needsUpdate=!0),l&&I.instanceColor&&(I.instanceColor.needsUpdate=!0),T.redraw(e,t,n,r,a,o)}return W(0,[],new Set,-1,[],96,!0),I.instanceColor?.setUsage(o),I.computeBoundingSphere(),I.boundingSphere&&(I.boundingSphere.radius+=.0013),{moving:r,encoders:i,pads:I,update:W}}async function rn(t,n,r,i){let o=new h;o.rotation.y=-Math.PI/2,o.position.set(1.55,0,0),t.add(o);let d={},f=new Map;function m(e){return typeof e==`number`?(f.has(e)||f.set(e,new Y({color:e,roughness:.65})),f.get(e)):e}let g=e=>new P({color:e});function v(e,t,n,r,i,a){let o=new X(t,m(n));return e.add(o),o.position.set(r,i,a),o}function y(e,t,r,i,a,o,s,c,l=0){return v(e,l?new De(o,s,c,n?1:2,l):new ce(o,s,c),t,r,i,a)}function x(e,t,r,i,a,o,s,c=!1){let l=v(e,new ee(o,o,s,n?20:36),t,r,i,a);return c&&(l.rotation.x=Math.PI/2),l}function S(e,t,r,i=.003){let a=new G(r.map(e=>new U(...e)));return v(e,new re(a,n?16:36,i,n?5:9,!1),t,0,0,0)}function w(e,t,n,r,i){let a=new h;return t.add(a),a.position.set(n,r,i),e&&(a.userData.id=e,d[e]=a),a}function T(e,t){let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`),a=new J(r);return a.colorSpace=b,a.anisotropy=n?1:4,{ctx:i,map:a,material:new P({map:a})}}let E=855571,O=2960691,k=0xc31b10,A=new Y({color:0xb8b3a5,metalness:.43,roughness:.24}),j=g(0xff673a),M=g(6328063),F=g(7339909),I=w(`lamp`,o,.29,.12,-.33),L=w(`bag`,t,-.54,-.529,-1.628);y(L,1974315,0,0,0,.265,.432,.197,.069),y(L,2763316,0,-.066,.099,.216,.177,.084,.036),S(L,1249818,[[-.067,.181,0],[-.049,.267,0],[.05,.267,0],[.067,.18,0]],.012),y(L,0x9a6e42,0,-.013,.142,.066,.028,.01);let R=w(`desk`,o,0,0,0),z=dt();y(R,z.material,0,0,0,1.57,.04,.68,.007),y(R,E,0,.16,-.22,1.49,.025,.21,.005);for(let e of[-.694,.694])y(R,E,e,-.37,0,.06,.74,.57),y(R,E,e*.84,.09,-.22,.066,.15,.17);y(R,E,0,.09,-.23,.22,.14,.12);let B=w(`key`,R,0,-.086,.16);y(B,1775905,0,-.026,0,1.32,.022,.34,.005),y(B,E,0,.001,0,.446,.024,.15,.009),y(B,k,0,.001,.076,.435,.009,.002);let te=w(``,B,-.547,-.011,.036);te.rotation.y=-.23,y(te,E,0,0,0,.043,.012,.091,.005);for(let e=0;e<15;e++)x(te,e===0?k:e%2?O:0xbdb7b7,(e%3-1)*.012,.006,Math.floor(e/3)*.016-.032,.0037,.002);for(let e=0;e<2;e++){let t=w(``,B,.499+e*.08,.001,.079-e*.031);t.rotation.y=e?.017:-.17,y(t,e?0xe2dacb:9801573,0,0,0,.076,.026,.13,.002),y(t,0xf5ebdf,0,-.003,.002,.077,.016,.131)}let H=w(`mouse`,B,.357,.01,.015);st(H,n);let W=w(`mac`,R,-.435,.036,.093);W.rotation.y=.148,y(W,A,0,0,0,.325,.016,.228,.008);let K=w(``,W,0,.009,-.106);K.rotation.x=-.19,y(K,E,0,.105,0,.325,.213,.008,.004),y(W,8947338,0,.009,.064,.148,.002,.081,.003),ut(w(``,W,0,0,-.038),!0,n);let ie=ut(B,!1,n),ae=-1,se=0,le=w(`monitor`,R,0,.46,-.156);function ue(e){let t=e.getAttribute(`position`),n=1.8;for(let e=0;e<t.count;e++){let r=t.getX(e);t.setZ(e,t.getZ(e)+n-Math.sqrt(n*n-r*r))}return e.computeVertexNormals(),e}v(le,ue(new ce(.627,.358,.026,40,1,1)),E,0,0,0),v(le,ue(new ce(.623,.008,.003,32,1,1)),1579035,0,-.174,.014),x(le,F,.29,-.174,.041,85e-5,.0015,!0),y(le,E,0,-.185,-.028,.036,.195,.037);for(let e of[-1,1])y(le,O,(e<0?.045:.072)*e,-.281,-.013,e<0?.103:.17,.008,.029).rotation.y=-.23*e;let{left:de,right:pe,update:me}=Ct(n,r),_e=y(K,de,0,.107,.005,.311,.189,.002),ve=v(le,ue(new C(.608,.336,48,1)),pe,0,.002,.0139);for(let e of[-.148,.148])for(let t=0;t<38;t++)y(W,4474186,e,.009,-.092+t*.00262,.009,4e-4,89e-5);y(K,E,0,.2,.006,.034,.007,.001),x(K,2697794,0,.2,.007,.0013,9e-4,!0);let be=w(`adam`,R,.588,.359,-.219),xe=[],we=new Y({color:2105638,roughness:.72,side:2}),Ee=new Y({color:1315864,roughness:.44,side:2}),Oe=new Y({color:0xc89650,roughness:.39,metalness:.51}),ke=g(131588),Ae=T(512,64);Ae.ctx.textAlign=`center`,Ae.ctx.fillStyle=`#cecabb`,Ae.ctx.font=`600 42px sans-serif`,Ae.ctx.fillText(`ADAM AUDIO`,256,46),Ae.material.alphaTest=.4;for(let e of[-1,1]){let t=w(``,be,.588*(e-1),0,0);t.rotation.y=-e*.2,y(t,E,0,0,-.021,.207,.344,.165,.006);let r=new u;r.moveTo(-.103,-.169),r.lineTo(.103,-.169),r.lineTo(.103,.14),r.lineTo(.074,.17),r.lineTo(-.074,.17),r.lineTo(-.103,.14),r.closePath();let i=new a;i.absarc(0,-.036,.084,0,Math.PI*2),r.holes.push(i);function o(e,n,i,o){let s=new a;s.moveTo(e-i,n-o),s.lineTo(e+i,n-o),s.lineTo(e+i,n+o),s.lineTo(e-i,n+o),s.closePath(),r.holes.push(s),y(t,ke,e,n,.063,2*i,2*o,.002)}o(0,.098,.053,.031);for(let e of[-1,1])o(.049*e,-.145,.037,.011);v(t,new _(r,{depth:.038,curveSegments:n?10:17,bevelSegments:2,bevelSize:.003,bevelThickness:.003}),1381914,0,0,.063);function s(e,r,i){let a=new l(e.map(([e,t])=>new N(e,t)),n?40:76).rotateX(Math.PI/2);return v(t,a,r,0,-.036,i)}xe.push(s([[0,.018],[.012,.017],[.02,.014],[.027,.007],[.031,.003],[.035,.004],[.045,.012],[.057,.022],[.067,.029],[.069,.03]],we,.073)),s([[.066,-.002],[.068,.003],[.071,.006],[.074,.0065],[.077,.004],[.079,.001],[.082,0],[.085,.002],[.089,0]],Ee,.104),v(t,new oe(.09,.0014,6,56),E,0,-.036,.104);for(let e=0;e<8;e++){let n=e*Math.PI/4+.195;x(t,O,Math.sin(n)*.087,-.036+.087*Math.cos(n),.105,.0017,.001,!0)}for(let e=0;e<7;e++){let n=.078+e*.0066;y(t,Oe,0,n,.089,.036,.0043,.002).rotation.x=.74,y(t,6570784,0,n+.002,.087,.036,.0025,.001).rotation.x=-.65}for(let e of[-1,1])y(t,723727,.038*e,.098,.091,.004,.061,.041).rotation.y=-e*1.04,y(t,1184538,0,.098+.027*e,.091,.098,.003,.022).rotation.x=e*.42,y(t,197380,.049*e,-.154,.088,.072,.002,.033).rotation.x=-.14;v(t,new C(.087,.011),Ae.material,0,.054,.1045),x(t,F,0,.145,.105,.0025,.005,!0)}let je=Rt(w(`volt`,R,.015,.052,.054),n),Me=w(`push`,R,.435,.048,.045);Me.rotation.y=-.08;let Ne=nn(Me,n),Pe=it(w(`mic`,R,.338,.202,-.081),n),Fe=(e,t,r=.0035)=>{let i=new G(t.map(e=>new U(...e))),a=t.length*(n?5:9),o=i.getPoints(a).map(e=>(e.y=Math.max(e.y,-.744+r),e.z=Math.max(e.z,-.37),e));v(R,new re(new G(o),a,r,n?5:8),e,0,0,0)};Fe(k,[[.341,.212,-.062],[.315,.166,-.077],[.32,.08,-.28],[.28,.032,-.354],[.28,-.04,-.36],[.25,-.32,-.32],[.26,-.59,-.19],[.325,-.727,-.12],[.48,-.738,-.1],[.51,-.738,.08],[.439,-.738,.189],[.28,-.738,.12],[.39,-.737,-.1],[.52,-.72,-.16],[.441,-.735,-.285],[.242,-.738,-.306],[.118,-.72,-.19],[-.018,-.68,-.18],[-.064,-.38,-.333],[-.061,-.076,-.355],[-.071,.012,-.359],[-.079,.054,-.281],[-.106,.037,-.162],[-.118,.052,-.057],[-.118,.052,.025]],.0042),Fe(E,[[-.58,.29,-.315],[-.534,.18,-.34],[-.485,.073,-.357],[-.451,-.095,-.36],[-.427,-.448,-.287],[-.367,-.703,-.21],[-.251,-.736,-.18],[-.204,-.701,-.137],[-.093,-.584,-.179],[-.047,-.63,-.173],[-.047,-.656,-.165]],.004),Fe(E,[[.588,.29,-.314],[.61,.12,-.362],[.55,.006,-.36],[.58,-.275,-.32],[.537,-.604,-.18],[.468,-.721,-.105],[.318,-.716,-.106],[.243,-.578,-.146],[.193,-.625,-.18],[.189,-.656,-.191]],.0041),Fe(E,[[0,.384,-.25],[.03,.22,-.336],[-.009,.12,-.361],[.017,-.02,-.358],[.014,-.35,-.34],[-.03,-.713,-.284],[-.167,-.729,-.254],[-.246,-.729,-.192],[-.236,-.728,-.079],[-.19,-.724,-.17],[-.24,-.695,-.233],[-.25,-.635,-.216],[-.214,-.623,-.165],[-.159,-.656,-.165]]),Fe(0xd0cec5,[[-.515,.037,-.003],[-.656,.032,.016],[-.783,.025,.201],[-.796,-.032,.22],[-.808,-.665,.235],[-.724,-.73,.385],[-.439,-.727,.315],[-.413,-.715,.218],[-.254,-.729,.238],[-.177,-.736,.08],[-.066,-.667,.06],[.01,-.527,-.061],[.084,-.605,-.168],[.077,-.656,-.191]],.0033),Fe(E,[[.105,-.72,-.191],[.295,-.739,-.215],[.322,-.715,-.335],[.481,-.727,-.356],[.705,-.735,-.315],[.897,-.738,-.268],[1.015,-.723,-.341],[1.03,-.53,-.393]],.005),Fe(E,[[-.131,-.72,-.165],[-.26,-.739,-.161],[-.385,-.731,-.265],[-.621,-.736,-.333],[-.831,-.739,-.18],[-1.11,-.72,-.233],[-1.145,-.482,-.382]],.0045);let Ie=[`ath`,`aiaiai`].map((e,t)=>{let r=t?-.302:-.153,i=w(``,w(e,R,r,.21,-.184),0,0,0);return i.name=`headset`,ot(i,e,n),{id:e,pivot:i,x:r,progress:0}}),Le=Ie[1].pivot,Re=rt(R,m(1447451),.00195,n,[[Le,-.046,-.009,.049],[Le,-.046,-.009,.061],[Le,-.034,-.012,.075],[R,-.25,.182,-.104],[R,-.222,.153,-.049],[R,-.183,.041,.018],[R,-.158,.026,.089],[R,-.146,.025,.162],[R,-.085,.025,.19],[R,.014,.025,.192],[R,.089,.03,.203],[R,.112,.045,.181]]);Re.update();let ze=at(w(`buds`,R,.015,.1888,-.132),n),Z=w(`phone`,R,-.205,.031,.18);y(Z,O,0,0,0,.078,.016,.158,.007);for(let e of[-.045,-.024])y(Z,E,-.04,.002,e,.003,.004,.014,.0013);y(Z,E,.04,.002,-.029,.003,.004,.021,.0013),y(Z,E,0,0,.08,.012,.004,.001,75e-5);let Be=y(Z,E,0,.008,0,.071,.002,.148,.002);y(Z,E,0,.0092,-.064,.023,.001,.006,.001),x(Z,2040626,.008,.01,-.064,.0017,7e-4);let Q=w(`tape`,R,-.087,.0566,.242);y(Q,0x9998a3,0,0,0,.111,.073,.018,.005),y(Q,1513242,0,.003,0,.103,.057,.02);for(let e of[-1,1])x(Q,A,e*.024,0,.011,.014,.002,!0),x(Q,E,e*.024,0,.012,.007,.002,!0);y(Q,j,0,-.02,.011,.09,.003,.002);let Ve=w(`ring`,R,.225,.1828,-.157),He=new Y({color:0xb5b3aa,roughness:.27,metalness:.82}),Ue=new Y({color:2237224,roughness:.38,metalness:.63}),We=new C(1,1,n?48:100,8),Ge=We.attributes.position,Ke=e=>.0036+.006*((1+Math.cos(e))*.5)**2,qe=[[.0095,-.87],[.0098,-1],[.0113,-1],[.0116,-.9],[.0116,.9],[.0113,1],[.0098,1],[.0095,.87],[.0095,-.87]];for(let e=0;e<Ge.count;e++){let t=Ge.getX(e)*Math.PI*2,[n,r]=qe[Math.round((Ge.getY(e)+.5)*8)];Ge.setXYZ(e,Math.sin(t)*n,r*Ke(t),Math.cos(t)*n)}We.computeVertexNormals();let Je=He.clone();Je.side=2,v(Ve,We,Je,0,0,0),y(Ve,Ue,0,0,.0101,.0189,.019,.005,.0024);for(let e of[-1,1]){let t=(t,n,r)=>[e*Math.sin(t)*r,Ke(t)*n,r*Math.cos(t)];for(let e of[-1,1])S(Ve,He,Array.from({length:14},(n,r)=>t(.64+r*.159,e*.84,.01161)),45e-5),S(Ve,Ue,Array.from({length:13},(n,r)=>t(.68+r*.136,e*Math.sin(r*.83)*.57,.01169)),66e-5),S(Ve,He,Array.from({length:13},(n,r)=>t(.68+r*.136,e*Math.sin(r*.83)*.57,.01219)),27e-5);for(let e=0;e<3;e++){let n=t(.93+.51*e,0,.0117);v(Ve,new he(.00139),He,...n)}}let Ye=await new e().loadAsync(Ce+`art/leon.webp`);Ye.colorSpace=b,Ye.repeat.set(.434,.485),Ye.offset.set(.208,.198),Ye.anisotropy=4;let Xe=new Y({map:Ye,color:0xfff9ea,bumpMap:Ye,bumpScale:.0011,roughness:.38,metalness:.24,displacementMap:Ye,displacementScale:66e-5}),Ze=new C(.0176,.0176,n?36:96,n?36:96),Qe=Ze.attributes.position;for(let e=0;e<Qe.count;e++){let t=Qe.getX(e),n=Qe.getY(e),r=Math.min(1,.0088/Math.hypot(t,n));Qe.setXY(e,t*r,n*r),Ze.attributes.uv.setXY(e,.5+t*r/.0176,.5+n*r/.0176)}v(Ve,Ze,Xe,0,0,.01264),v(Ve,new oe(.00884,49e-5,9,72),He,0,0,.0128);let $e=w(`logo`,o,-.405,.68,-.14),et=await new Ot().loadAsync(Ce+`art/visionoir.svg`);for(let e of et.paths)for(let t of Ot.createShapes(e)){let e=new _(t,{depth:51,bevelEnabled:!0,bevelSize:3,bevelThickness:4,bevelSegments:2});e.center(),e.scale(22e-5,-22e-5,22e-5),v($e,e,new Y({color:0xf5cba1,emissive:9528138,metalness:.25,roughness:.27}),0,0,0)}let nt=w(`mirror`,t,-1.03,-.1491,-1.778);nt.rotation.x=-.105;let ct=new Y({color:0xe1c494,metalness:.18,roughness:.43});y(nt,2169890,0,0,-.035,.689,1.188,.06,.016);for(let e of[-1,1])y(nt,ct,e*.324,0,0,.039,1.192,.04,.008),y(nt,ct,0,e*.578,0,.68,.039,.041,.008),y(nt,A,e*.309,0,.022,.005,1.119,.005),y(nt,A,0,e*.559,.022,.619,.005,.005);let lt=Tt(nt,n,r),ft=w(`sponsor`,t,1.87,.55,1.288);ft.rotation.y=-Math.PI/2;let pt=tt(ft,i,n,r);w(`bed`,t,-1.17,.08,.05),w(`rack`,t,1.79,.032,1.68);let mt=await wt(t,d,n,r),ht=new s(0xff4801,.22,1.15),gt=new s(601599,1.26,1.6);ht.position.set(.29,.262,-.29),gt.position.set(.12,-.35,-.1),o.add(ht,gt);let _t=w(``,R,0,0,0);y(_t,M,0,-.035,.12,1.26,.009,.009);let vt=kt(394522,.82);vt.blending=1,v(R,new C(1.96,1.18),vt,0,-.17,-.398).renderOrder=-2,v(R,new C(2.37,1.18),vt,0,-.7446,-.015).rotation.x=-Math.PI*.5;let yt=new c(0xffeee0,0x9c9bda,1.86),bt=new fe(0xffe6d6,1.27);bt.position.set(.366,1.46,-1.7),bt.castShadow=!0,bt.shadow.mapSize.set(n?1024:2048,n?1024:2048),Object.assign(bt.shadow.camera,{left:-2.75,right:2.75,top:2.25,bottom:-2.25,near:.05,far:6}),bt.shadow.camera.updateProjectionMatrix(),bt.shadow.bias=-2e-4,bt.shadow.normalBias=.003,t.add(yt,bt),S(R,E,[[.137,.045,.182],[.145,.027,.235],[.236,.028,.252],[.203,.025,-.05],[.181,.037,-.147],[.091,.046,-.125],[.095,.043,-.021],[.095,.043,.024]],.0033),Fe(E,[[-.573,.044,.014],[-.691,.038,.071],[-.77,.028,.24],[-.815,-.07,.2],[-.8,-.664,.073],[-.645,-.718,.264],[-.514,-.724,.09],[-.48,-.737,-.012],[-.392,-.73,-.112],[-.25,-.725,-.165]],.0038);for(let e of[-.118,.095])x(R,O,e,.048,-.001,e<0?.009:.007,.044,!0),x(R,A,e,.048,.015,e<0?.0096:.0076,.012,!0);S(R,E,[[-.454,.032,.003],[-.291,.031,.065],[-.236,.043,-.043],[-.167,.05,.034],[-.128,.045,.042]],.003);for(let e of[-1,1]){let t=w(``,R,e<0?-.131:.105,-.723,e<0?-.165:-.191);y(t,E,0,0,0,.248,.041,.067,.013);for(let n=0;n<4;n++)x(t,O,(n-1.5)*.056,.022,0,.019,.003),n%2&&y(t,n===1&&e>0?0xe7e3dd:O,(n-1.5)*.056,.045,0,.029,.045,.031,.005);x(t,j,.113,.024,0,.003,.003)}let xt=new P({color:new D(.48,2.8,9.3)}),St=[[-.88,.124,-.359],[-.28,.176,-.352],[.62,.31,-.354],[1.12,.47,-.35],[1.01,.739,-.353],[.48,1.26,-.357]];S(_t,5526106,St,.0011);let Et=new G(St.map(e=>new U(...e)));for(let e=0;e<=67;e++){let t=Et.getPointAt(e/67);x(_t,xt,t.x,t.y,t.z,.004,.006,!0)}S(I,E,[[.016,-.099,.129],[.022,-.05,.139],[.011,-.014,.14],[0,.01,.139]],.0033);let Dt=w(``,I,0,.01,.14);Dt.rotation.x=-.64,x(Dt,E,0,0,0,.014,.025),x(Dt,g(0xffb03f),0,.013,0,.011,.002);function kt(e,t){let n=T(128,128),r=n.ctx,i=r.createRadialGradient(64,64,0,64,64,64);for(let[e,t]of[[0,1],[.12,.84],[.36,.41],[.7,.095],[1,0]])i.addColorStop(e,`rgba(255,255,255,`+t+`)`);r.fillStyle=i,r.fillRect(0,0,128,128);let a=n.material;return a.color.setHex(e),a.transparent=!0,a.depthWrite=!1,a.blending=2,a.opacity=t,a.toneMapped=!1,a.userData.spill=!0,a}let At=kt(0xff5707,.84),jt=kt(335097,.97);At.blending=jt.blending=1,v(I,new C(.63,.43),At,-.032,.073,-.066),v(_t,new C(1.62,1.61),jt,.061,-.29,-.396),v(_t,new C(1.26,.53),jt,.01,-.743,-.123).rotation.x=-Math.PI*.5;let Mt=T(224,256),Nt=Mt.ctx;for(let e=0;e<256;e++){let t=e/255,n=108-88*t,r=Nt.createLinearGradient(112-n,0,112+n,0);for(let[e,n]of[[0,0],[.12,.43],[.37,.93],[.5,1],[.63,.93],[.88,.43],[1,0]])r.addColorStop(e,`rgba(255,255,255,`+n*Math.min(1,t*1.7,(1-t)*9)+`)`);Nt.fillStyle=r,Nt.fillRect(0,e,224,1)}Object.assign(Mt.material,{transparent:!0,depthWrite:!1,toneMapped:!1}),Mt.material.color.setHex(0xff6902),Mt.material.userData.spill=!0,v(I,new C(.402,.37),Mt.material,-.019,.143,-.064).renderOrder=1;let Pt=kt(3317503,.86),Ft=[];for(let e=0;e<=67;e++){let t=Et.getPointAt(e/67);Ft.push(new C(.038,.038).translate(t.x,t.y,t.z+.004))}v(_t,ne(Ft),Pt,0,0,0),Ft.forEach(e=>e.dispose());for(let e of[-.588,.588])y(w(``,R,e,.178,-.219),2105641,0,0,0,.234,.022,.205,.004);let It=T(1e3,470),Lt=It.ctx;Lt.fillStyle=`#beb8a8`,Lt.fillRect(0,0,1e3,470),Lt.fillStyle=`#232329`,Lt.fillRect(0,326,1e3,148),Lt.font=`bold 57px monospace`,Lt.fillText(`ETNA SONICA`,42,82),Lt.font=`38px monospace`,Lt.fillText(`DATA SISMIC   #01`,533,84),Lt.fillStyle=`#ece4d3`,Lt.font=`32px monospace`,Lt.fillText(`A     /     MATTEO NASINI`,33,404),y(Q,new Y({map:It.map,roughness:.37}),0,1e-4,.0104,.102,.056,6e-4);for(let e of[-1,1]){v(Q,new oe(.013,.0013,6,40),E,.024*e,0,.0127);for(let t=0;t<8;t++)y(Q,O,.024*e+Math.cos(t*.785)*.009,Math.sin(t*.785)*.009,.013,.003,.003,9e-4);for(let t of[-.046,.046])x(Q,E,t,.026*e,.011,.002,.002,!0)}let $=T(1e3,470),zt=$.ctx;zt.fillStyle=`#25242a`,zt.fillRect(0,0,1e3,470),zt.fillStyle=`#d5cec2`,zt.fillRect(18,16,964,296),zt.fillStyle=`#17181d`,zt.font=`600 55px monospace`,zt.fillText(`B`,46,80),zt.textAlign=`center`,zt.fillText(`3   1   4   2`,500,82),zt.fillStyle=`#efe8d4`,zt.font=`36px monospace`,zt.fillText(`ETNA SONICA   /   01`,500,412);let Bt=new Y({map:$.map,roughness:.42});v(Q,new C(.102,.056),Bt,0,0,-.0103).rotation.y=Math.PI;for(let e of[-1,1]){let t=e*.024;x(Q,E,t,0,-.011,.0135,.001,!0),x(Q,A,t,0,-.012,.007,.001,!0),x(Q,E,t,0,-.013,.0035,.001,!0);for(let e=0;e<6;e++){let n=e*Math.PI/3;y(Q,0xeee9dd,t+.005*Math.cos(n),.005*Math.sin(n),-.013,.0016,.0016,.001).rotation.z=n}v(Q,new oe(.013,7e-4,6,36),O,t,0,-.012);for(let e of[-.03,.03])x(Q,O,t*1.97,e,-.009,.0018,.002,!0)}y(Q,E,0,0,-.011,.016,.009,.002,.001);for(let e=-2;e<=2;e++)y(Q,0xdbd6c6,e*.003,0,-.0121,38e-5,.004,2e-4);let Vt=T(128,128),Ht=Vt.ctx.createRadialGradient(64,64,1,64,64,64);Ht.addColorStop(0,`#000e`),Ht.addColorStop(1,`#0000`),Vt.ctx.fillStyle=Ht,Vt.ctx.fillRect(0,0,128,128),Vt.material.transparent=!0,Vt.material.depthWrite=!1,Vt.material.userData.spill=!0;for(let[e,t,n,r]of[[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51],[-.09,.24,.21,.08]])v(R,new C(n,r),Vt.material,e,.021,t).rotation.x=-1.57;for(let[e,t]of[[-.131,-.165],[.105,-.191]])v(R,new C(.505,.181),Vt.material,e,-.744,t).rotation.x=-Math.PI*.5;let Ut=v(R,new C(.048,.04),Vt.material,.225,.1728,-.157);Ut.rotation.x=-Math.PI*.5;for(let[e,t,n,r]of[[-.302,-.211,.192,.226],[-.153,-.211,.192,.226],[.015,-.132,.081,.047]])v(R,new C(n,r),Vt.material,e,.17286,t).rotation.x=-Math.PI*.5;let Wt=new Set([...Object.values(d),...Pe.moving,...ze.moving,...Ie.map(e=>e.pivot),Re.wire,K,Be,...xe,...je.moving,...Ne.moving,...ie,_t]),Gt=new Map;o.updateMatrixWorld(!0),o.traverse(e=>{if(e instanceof X&&e.material.userData?.spill&&e.layers.set(1),!(e instanceof X)||e instanceof ge||Wt.has(e)||Array.isArray(e.material)||e.material.transparent)return;let t=e.parent;for(;t!==o&&!Wt.has(t);)t=t.parent;Gt.has(t)||Gt.set(t,new Map);let n=Gt.get(t);n.has(e.material)||n.set(e.material,[]),n.get(e.material).push(e)}),Gt.forEach((e,t)=>e.forEach((e,n)=>{if(e.length<2)return;let r=t.matrixWorld.clone().invert(),i=e.map(e=>{let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();return t.applyMatrix4(r.clone().multiply(e.matrixWorld)),t}),a=ne(i);if(a){v(t,a,n,0,0,0);for(let t of e)t.removeFromParent(),t.geometry.dispose();i.forEach(e=>e.dispose())}})),o.traverse(e=>{e instanceof X&&!e.material.transparent&&(e.castShadow=!0,e.receiveShadow=!0)});let Kt=!1,qt=!1,Jt=!1,Yt=0,Xt=0,Zt=0,Qt=``,$t=!1,en=0,tn=0;function rn(e,t){e===`note`&&t!==void 0&&(ae=t,se=performance.now()+165),(e===`desk`||e===`key`)&&(qt=!qt,!qt&&Qt===`mouse`&&(Qt=``)),e===`mouse`&&(qt=!0),(e===`lamp`||e===`bed`)&&(Kt=!Kt),e===`mic`&&(Yt=t===void 0?Yt>.5?0:1:V.clamp(t,0,1)),e===`phone`&&(Jt=!Jt,Be.material=m(Jt?M:E)),e===`buds`&&($t=!$t),e===`tape`&&(en+=Math.PI),e===`ring`&&(tn+=Math.PI/3),[`ath`,`aiaiai`,`mouse`].includes(e)&&(Qt=Qt===e?``:e),(e===`mac`||e===`monitor`)&&(de.emissiveIntensity=1.22,pe.emissiveIntensity=1.22)}let an=new p,on=new q,sn=(e,t,n)=>r?t:V.damp(e,t,9,n);function cn(e,t,n){let i=performance.now();pt.animate(e,t),!r&&n&&($e.rotation.y+=e*.46),_t.visible=!Kt,yt.intensity=sn(yt.intensity,Kt?.56:1.86,e),bt.intensity=Kt?.28:1.27,z.light.value=sn(z.light.value,Kt?.16:1,e),Mt.material.opacity=.88*z.light.value,At.opacity=Kt?.37:.89,ht.intensity=Kt?.22:.51,gt.intensity=Kt?.35:2.52,ie.forEach((t,n)=>t.position.y=sn(t.position.y,n===ae&&i<se?-.0038:0,e)),H.rotation.y=sn(H.rotation.y,Qt===`mouse`?.74:0,e),!r&&!Qt&&H.position.y<.011&&(H.rotation.y=0);let a=Qt===`mouse`&&(r||B.position.z>.433);H.position.y=sn(H.position.y,a?.072:.01,e),B.position.z=sn(B.position.z,qt||H.position.y>.016?.45:.16,e),Xt=sn(Xt,Yt,e),Math.abs(Xt-Yt)<1e-4&&(Xt=Yt),Pe.pose(Xt),Zt=sn(Zt,+!!$t,e),ze.pose(Zt),Q.rotation.y=sn(Q.rotation.y,en,e),Ve.rotation.y=sn(Ve.rotation.y,tn,e);for(let t of Ie){let{id:n,pivot:i,progress:a}=t,o=+(Qt===n);if(o===a)continue;let s=t.progress=r?o:a+Math.sign(o-a)*Math.min(Math.abs(o-a),e*1.12);d[n].userData.progress=s;let c=(e,t)=>V.smoothstep(s,e,t),l=n===`aiaiai`,u=c(l?.42:0,l?.92:.69),f=c(l?.18:.44,l?.54:.89);i.position.set(l?-.091*c(0,.22)+.121*c(.66,1):.016*c(.69,1),.167*f,.327*u),i.rotation.set(.98*c(.68,1),-.74*c(.72,1),-.12*c(.74,1),`YXZ`),l&&Re.update()}let o=ye();xe.forEach((e,t)=>e.scale.z=r?1:1+o[t]*.095),je.update(e,Se.levels,o[0],o[1],r,o),Ne.update(e,Se.rows,Se.steps,Se.column,Se.velocity,Se.tempo,r),Te(e),an.setFromProjectionMatrix(on.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse)),(an.intersectsObject(_e)||an.intersectsObject(ve))&&me(),lt(e,t),mt(e,t,Kt)}return{printSign:pt.print,targets:d,tick:cn,act:rn,armPosition:()=>Yt,engaged:e=>e===`buds`?$t:e===`mic`?Yt>.5:e===`desk`?qt:Qt===e,putDown:e=>{(Qt===`aiaiai`||Qt===`ath`)&&Qt!==e&&(Qt=``)},revealTray:()=>{qt=!0}}}async function an(e,t,n){let i=matchMedia(`(prefers-reduced-motion: reduce)`).matches,a=innerWidth<800,o=1,s=!1,c=!1,l=document.createElement(`canvas`),u=l.getContext(`webgl2`,{antialias:!a,powerPreference:`high-performance`});if(!u)throw Error(t.error);let d=new O({canvas:l,context:u}),f=new r,p=new pe(56,1,.012,16);p.layers.enable(1),d.toneMapping=6,d.toneMappingExposure=.97;let m,h=d.domElement,g=e.querySelector(`#world`),_=e.querySelector(`#tags`),v=e.querySelector(`#controls`),b;function x(){let e=new te(d),t=new $e;b?.dispose(),b=e.fromScene(t,.055),f.environment=b.texture,f.environmentIntensity=.34,t.dispose(),e.dispose()}x(),d.shadowMap.enabled=!a,d.shadowMap.type=1;let{printSign:S,targets:C,act:w,tick:T,revealTray:E,armPosition:k,engaged:A,putDown:ee}=await rn(f,a,i,t);g.append(h),f.background=new D(2630964);let j=document.createElement(`span`);j.id=`tip`,j.role=`status`,e.append(j);let M=0;function P(e){clearTimeout(M),j.textContent=e,M=window.setTimeout(()=>j.textContent=``,4500)}let F=(e,t,n)=>new U(e,t,n),I=F(.2,.52,0),L=F(1.63,.24,0),R=L.clone(),z=!1,B=!1,H=`home`,W=0,G=0,ne=``,K=1,q=new Set,J=new y;function Y(e){return C[e].getWorldPosition(new U)}let re={ring:.085,tape:.26,phone:.33,mac:.65,monitor:.89,mouse:.29,key:.64,adam:.67,logo:.57},ie=F(.58,.68,0),oe=!1;function se(e){let t=Y(e),n=e===`aiaiai`,r=C[e].userData.progress||0,i=V.smoothstep(r,.13,.95);L.set(t.x-.327*i,t.y+.229*i,t.z+(n?.03:.016)*i),I.copy(L).add(F(-(p.aspect<1?.328:.273),.151-.118*i,(n?.113:.067)-.206*i))}function ce(e){oe=!i&&B&&p.position.z>.4&&[`ring`,`mouse`,`tape`].includes(e),ne=e,B=!1,H=e,Me();let t=Y(e);if(e===`mic`&&t.add(F(-.067,.515,-.247)),(e===`mouse`||e===`key`)&&(E(),t.x=e===`mouse`?1.085:1.1),e===`desk`||e===`lamp`)le(),e===`desk`&&(L.y=0);else{if(e===`mirror`)I.set(-1.03,.22,p.aspect<1?-.53:-.33);else if(e===`mic`)I.set(p.aspect<1?.49:.856,.794,-.129);else if(e===`buds`)t.y+=.012,I.copy(t).add(F(p.aspect<1?-.118:-.085,.057,-.018));else if(e===`ath`||e===`aiaiai`)se(e);else if(e===`bag`)I.set(-.29,.19,-.99);else if(e===`bed`)I.set(.37,.71,.31);else if(e===`push`||e===`volt`){let n=e===`push`,r=Math.tan(p.fov*Math.PI/360),i=Math.max((n?.234:.165)/r,(n?.245:.189)/(r*p.aspect));n||(t.x-=.03),I.copy(t).add(F(-i*.557,i*.83,n?-.041:0))}else if(e===`sponsor`)I.copy(t).add(F(-Math.max(.82,.49/(p.aspect*Math.tan(p.fov*Math.PI/360))),.025,0));else if(e===`rack`)I.set(.73,.56,1.23);else{let n=(re[e]||.6)*(p.aspect<1?1.18:1);I.copy(t).add(F(-n*.84,n*([`key`,`mouse`,`phone`].includes(e)?.96:.38),-.13*n))}e!==`ath`&&e!==`aiaiai`&&L.copy(t),De()}}function le(){oe=!1,B=!1,ne=``,H=`home`,Me();let e=p.aspect*Math.tan(p.fov*Math.PI/360),t=V.clamp(1.21-.841/e,-1.31,.058);I.set(t,p.aspect<1?.646:.445,-.022),L.set(1.6,p.aspect<1?.232:.249,0),De()}function ue(){if(oe=!1,!B){let e=p.getWorldDirection(F(0,0,0));W=Math.atan2(e.z,e.x),G=Math.asin(e.y),I.copy(p.position),B=!0,H=`free`,ne=``,De()}}function de(e,t){let n=document.createElement(`button`);return n.textContent=e,n.onclick=t,v.append(n),n}de(`⌂`,le).setAttribute(`aria-label`,t.home);let fe=de(t.free,()=>{B?le():(ue(),P(t.drag))}),me=[`home`,`mac`,`push`,`ring`,`tape`,`logo`,`bag`,`mirror`],he=document.createElement(`div`);he.id=`scroll`,he.tabIndex=0,he.setAttribute(`aria-label`,t.guide),e.append(he);for(let e of me){let r=document.createElement(`button`);r.textContent=e===`home`?t.home:t[xe[e]]||xe[e],r.onclick=()=>e===`home`?ge(0):n(e),he.append(r)}function ge(e){let t=me[e];e===0?le():ce(t),H=`guide`,De()}he.onscroll=()=>{H===`guide`&&ge(Math.min(me.length-1,Math.round(he.scrollTop/he.clientHeight)))};let ye=de(t.guide,()=>{H===`guide`?le():(ge(0),he.scrollTop=0,he.focus(),P(t.guideStart+` ↓`))}),be=de(a?t.light:t.fine,async()=>{if(!s){s=!0,be.disabled=!0;try{a=!a,d.shadowMap.enabled=!a,d.shadowMap.needsUpdate=!0,f.traverse(e=>{e instanceof X&&(e.material.needsUpdate=!0)}),be.textContent=a?t.light:t.fine,Je()}catch{P(t.error)}finally{s=!1,be.disabled=!1}}}),Ce=de(`⚙`,()=>n(`settings`));Ce.setAttribute(`aria-label`,t.settings);let Te=document.createElement(`div`);Te.id=`dpad`,e.append(Te);for(let[e,t]of[[`w`,`↑`],[`a`,`←`],[`s`,`↓`],[`d`,`→`]]){let n=document.createElement(`button`);n.textContent=t,n.onpointerdown=t=>{n.setPointerCapture(t.pointerId),q.add(e)},n.onlostpointercapture=()=>q.delete(e),Te.append(n)}function De(){he.hidden=H!==`guide`,Te.hidden=!B,fe.setAttribute(`aria-pressed`,String(B)),ye.setAttribute(`aria-pressed`,String(H===`guide`))}let Oe=!1,ke=null;function je(e){Oe&&e.beta!==null&&e.gamma!==null&&B&&(ke||=[e.gamma,e.beta,W,G],W=ke[2]+V.clamp((e.gamma-ke[0])*.012,-1.2,1.2),G=ke[3]-V.clamp((e.beta-ke[1])*.012,-.86,.86))}function Me(){ke=null,Oe=!1,window.removeEventListener(`deviceorientation`,je)}async function Ne(){if(Oe)return Me(),!1;try{if(!isSecureContext||!window.DeviceOrientationEvent)throw Error();let e=DeviceOrientationEvent;if(e.requestPermission&&await e.requestPermission()!==`granted`)throw Error();return ue(),ke=null,Oe=!0,window.addEventListener(`deviceorientation`,je),setTimeout(()=>{!ke&&Oe&&(Me(),P(t.motionFail))},2300),!0}catch{return P(t.motionFail),!1}}function Pe(n){e.classList.toggle(`clean`,n),n?(j.textContent=``,h.tabIndex=0,h.setAttribute(`aria-label`,t.hideUi),h.focus({preventScroll:!0})):(h.removeAttribute(`tabindex`),h.removeAttribute(`aria-label`),e.open&&Ce.focus({preventScroll:!0}))}e.addEventListener(`cancel`,t=>{e.classList.contains(`clean`)&&(t.preventDefault(),Pe(!1))}),e.addEventListener(`close`,()=>Pe(!1));let Fe=[`mac`,`push`,`monitor`,`mic`,`tape`,`logo`,`mirror`,`sponsor`,`bag`,`bed`,`adam`,`ring`],Ie=Fe.map(e=>{let n=document.createElement(`button`);return n.type=`button`,n.dataset.id=e,n.title=t[xe[e]]||xe[e],n.setAttribute(`aria-label`,n.title),n.textContent=e===`sponsor`?``:e===`mirror`?`◈`:e===`logo`?`↗`:`+`,n.onclick=()=>Le(e),_.append(n),n});function Le(e){e===`logo`?window.open(_e,`_blank`,`noopener,noreferrer`):n(e)}function Re(e){let t=h.getBoundingClientRect();return J.setFromCamera(new N((e.clientX-t.left)/t.width*2-1,1-(e.clientY-t.top)/t.height*2),p),J.intersectObjects(f.children,!0)[0]}function ze(e){if(!e)return 0;if(e.object.userData.matrix&&e.instanceId!==void 0)return e.instanceId+1;if(e.object.parent!==C.push)return 0;let t=C.push.worldToLocal(e.point.clone());return t.y>=-.001?Wt(t.x,t.z):0}let Z,Be=new Map;h.onpointerdown=t=>{if(h.setPointerCapture(t.pointerId),!e.classList.contains(`clean`)){let e=Re(t),n=ze(e);if(n){Be.set(t.pointerId,{n}),ve(n);return}for(let n=e?.object;n;n=n.parent){let e=typeof n.userData.input==`number`,r=e?n.userData.input:n.userData.encoder;if(typeof r==`number`){Be.set(t.pointerId,{input:e,index:r,x:t.clientX,y:t.clientY,v:(e?Se.levels:Se.rows)[r]});return}}}Z||={id:t.pointerId,x:t.clientX,y:t.clientY,px:t.clientX,py:t.clientY,drag:!1}},h.onpointermove=e=>{let t=Be.get(e.pointerId);if(t){if(`n`in t){let n=ze(Re(e));n&&n!==t.n&&ve(t.n=n)}else{let{x:n,y:r,input:i,index:a}=t;we(i,a,t.v+(e.clientX-n+r-e.clientY)/155);let o=(i?Se.levels:Se.rows)[a];P((i&&a===4?`Monitor`:(i?`IN `:`Push `)+(a+1))+` · `+Math.round(o*100)+`%`)}}else if(Z&&Z.id===e.pointerId&&(Math.hypot(e.clientX-Z.x,e.clientY-Z.y)>5&&(Z.drag=!0),Z.drag)){ue();let t=ae(e.clientX-Z.px,e.clientY-Z.py,K);W+=t.yaw,G=V.clamp(G+t.pitch,-1.19,1.19),Z.px=e.clientX,Z.py=e.clientY}},h.onpointercancel=h.onlostpointercapture=e=>{Be.delete(e.pointerId),Z?.id===e.pointerId&&(Z=void 0)},h.onpointerup=t=>{if(Be.delete(t.pointerId)||Z?.id!==t.pointerId)return;let{drag:n}=Z;if(Z=void 0,n)return;if(e.classList.contains(`clean`)){Pe(!1);return}let r=Re(t);if(!r)return;let i=r.object;if(i.userData.note!==void 0){let e=i.userData.note;w(`note`,e),Ee(e)}else{for(;i&&!i.userData.id;)i=i.parent;i&&Le(i.userData.id)}};let Q=[`w`,`a`,`s`,`d`,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`,`q`,`e`];e.onkeydown=t=>{if(z)return;let n=t.key.toLowerCase(),r=e.classList.contains(`clean`);!t.altKey&&!t.ctrlKey&&!t.metaKey&&(t.code===`KeyH`||r&&(t.code===`Enter`||t.code===`Space`))?(t.preventDefault(),t.repeat||Pe(!r)):Q.includes(n)&&H!==`guide`&&(t.preventDefault(),ue(),q.add(n))},window.addEventListener(`keyup`,e=>q.delete(e.key.toLowerCase())),window.addEventListener(`blur`,()=>q.clear());let Ve=document.getElementById(`card`),He=0,Ue=1,We=!1,Ge=0,Ke=0,qe=0;function Je(){p.aspect=innerWidth/innerHeight,p.fov=p.aspect<1?74:55,p.updateProjectionMatrix(),o=Math.min(a?1:1.55,devicePixelRatio),d.setPixelRatio(o),d.setSize(innerWidth,innerHeight,!1),a||(m??=Qe(d,f,p),m.resize(o)),H===`home`?le():[`sponsor`,`push`,`volt`].includes(H)&&ce(H)}let Ye=F(0,0,0);function Xe(e){if(!We||document.hidden||c)return;let t=e-Ke,n=Math.min(.06,t*.001||.016);if(Ke=e,t>39&&t<300?qe++:qe=Math.max(0,qe-1),qe>16&&o>.69&&(o=Math.max(.65,o*.82),d.setPixelRatio(o),a||m?.resize(o),qe=0),B){let e=(e,t)=>Number(q.has(e)||!!t&&q.has(t)),t=e(`w`,`arrowup`)-e(`s`,`arrowdown`),r=e(`d`)-e(`a`);if(W+=n*1.6*(e(`arrowright`)-e(`arrowleft`)),G=V.clamp(G+n*(e(`e`)-e(`q`)),-1.19,1.19),t||r){let e=n/Math.hypot(t,r);I.z=V.clamp(I.z+e*(Math.sin(W)*t+Math.cos(W)*r),-1.58,1.5);let i=Math.abs(I.z)<.83?1.31:1.59,a=Math.max(i,I.x-2*n);I.x=V.clamp(I.x+e*(Math.cos(W)*t-Math.sin(W)*r),-1.64,a);let o=I.x<-.8&&Math.abs(I.z)<.8?.64:.51;I.y=V.damp(I.y,o,10,n)}L.copy(I).add(F(Math.cos(W)*Math.cos(G),Math.sin(G),Math.sin(W)*Math.cos(G)))}ee(ne),(ne===`ath`||ne===`aiaiai`)&&se(ne),oe&&p.position.distanceToSquared(ie)<.0025&&(oe=!1);let r=innerWidth>=1050&&Ve.open&&[`push`,`volt`,`sponsor`].includes(H),s=r?(Ve.offsetWidth/2+innerWidth*.015)*(document.documentElement.dir===`rtl`?-1:1):0,l=r?Math.min(1,p.aspect*(H===`sponsor`?.57:.53)):1,u=V.damp(Ue,l,13,n);(s!==He||l!==Ue)&&(He=s,Ue=p.zoom=i||Math.abs(u-l)<.001?l:u,s?p.setViewOffset(innerWidth,innerHeight,s,0,innerWidth,innerHeight):p.clearViewOffset());let h=i?1:1-Math.exp(-n*(B?24:z?8:oe?11:6));p.position.lerp(oe?ie:I,h),R.lerp(L,B?1:h),p.lookAt(R),p.updateMatrixWorld();let g=e=>(C[e].getWorldPosition(Ye),e===`sponsor`&&(Ye.x-=.056,Ye.y-=.11,Ye.z-=.137),e===`mic`&&(Ye.y+=.46,Ye.z+=.1),Ye.project(p)),_=g(`logo`);T(n,p,_.z<1&&Math.abs(_.x)<1&&Math.abs(_.y)<1);let v=[];Ie.forEach((e,t)=>{let n=Fe[t],r=g(n),i=(r.x*.5+.5)*innerWidth,a=(.5-r.y*.5)*innerHeight;e.hidden=n===`push`&&ne===`push`||H===`guide`||r.z>1||r.z<0||i<26||i>innerWidth-26||a<85||a>innerHeight-106||v.some(([e,t])=>Math.hypot(i-e,a-t)<56)||ne!==``&&ne!==n,e.hidden||(v.push([i,a]),e.style.left=i+`px`,e.style.top=(n===`logo`?a+34:a)+`px`)}),nt?.draw(n,f.environment),!a&&m?m.render():d.render(f,p),Ge=requestAnimationFrame(Xe)}async function Ze(){if(!e.open||c||i)return;oe=!1,z=!0,Me(),B=!1,q.clear(),e.classList.add(`through`);let t=Y(`mirror`),n=F(-1.03,.17,-.94);L.copy(t),I.copy(n),await new Promise(e=>setTimeout(e,480)),I.copy(t).add(F(0,.006,.052)),await new Promise(e=>setTimeout(e,720)),z=!1,e.classList.remove(`through`),ce(`mirror`)}function et(){We=!1,cancelAnimationFrame(Ge),q.clear(),Me()}function tt(){We||c||document.hidden||!e.open||(We=!0,Je(),Ke=performance.now(),Ge=requestAnimationFrame(Xe))}let nt;function rt(e,t){let n=Ae(d,C[e],t,i);return nt=n,{...n,close:()=>{nt===n&&(nt=void 0)}}}let it=()=>{document.hidden||document.querySelector(`#computer[open],#game[open]`)?et():tt()};return document.addEventListener(`visibilitychange`,it),h.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),c=!0,Pe(!1),et(),P(t.lost)}),h.addEventListener(`webglcontextrestored`,()=>{x(),c=!1,j.textContent=``,it()}),window.addEventListener(`resize`,Je),Je(),le(),p.position.copy(I),R.copy(L),{printSign:S,resume:tt,pause:et,armPosition:k,engaged:A,cross:Ze,clean:Pe,focus:ce,inspect:rt,act:w,motion:Ne,calibrate:()=>{ke=null},hasMotion:()=>Oe,light:()=>a,speed:e=>K=e,home:le}}export{an as createRoom};