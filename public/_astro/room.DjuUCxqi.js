import{C as e,D as t,E as n,S as r,T as i,_ as a,a as o,b as s,d as c,f as l,g as u,h as d,i as f,l as p,n as m,p as h,r as g,u as _,v,y}from"./_...lang_.astro_astro_type_script_index_0_lang.CVsUPKG9.js";import{A as b,At as x,Bt as S,C,Ct as w,D as T,E,Et as D,Ft as O,Gt as k,Ht as A,It as j,Jt as M,Lt as N,M as P,Mt as F,N as I,Nt as L,O as R,Pt as z,Qt as ee,R as te,Rt as B,S as ne,St as re,T as ie,Tt as ae,Ut as oe,Vt as se,W as V,Wt as H,X as ce,Yt as le,Z as ue,Zt as de,at as U,b as fe,bt as pe,c as me,cn as he,ct as ge,d as _e,dn as ve,en as ye,et as be,f as W,ft as G,g as xe,h as K,ht as Se,in as Ce,it as we,j as q,l as Te,ln as J,lt as Ee,n as De,nn as Oe,o as ke,on as Ae,ot as Y,p as je,pn as Me,r as Ne,rt as X,s as Pe,sn as Fe,st as Ie,t as Le,tn as Re,u as ze,un as Z,v as Be,w as Ve,x as He,xt as Ue,y as We,yt as Ge}from"./look.AtOKBIoo.js";import{t as Ke}from"./BufferGeometryUtils.B-U_uH3e.js";import{t as qe}from"./RoundedBoxGeometry.CbXNJEDE.js";import{n as Je,t as Ye}from"./display-state.Cx78rjri.js";function Xe(e,t){return e*e*(3-2*e)*1.17*Math.hypot(t,1)-.012}function Ze(e,t){return 1+.067*Math.sin(3*e+4*t)+.042*Math.cos(5*e-5*t)+.024*Math.sin(8*e+6*t)}function Qe(e,t){let n=Math.max(0,Xe(e,t)),r=[];for(let i=0;i<112;i++){let a=i*Math.PI/56,o=n*Ze(a,e);r.push((50+50*o*Math.cos(a)/t).toFixed(3)+`% `+(50-50*o*Math.sin(a)).toFixed(3)+`%`)}return`polygon(`+r.join(`,`)+`)`}function $e(e,t){return Math.min(.436,.245/e)/Math.tan(t*Math.PI/360)}function et(){let e=0,t=0,n=!1,r,i=new Promise(e=>{r=e});function a(){e=1,r()}return{ready:i,advance(t){return e=Math.min(1,e+Math.min(.045,Math.max(0,t))/1.18)},painted(){e===1&&a()},cancel(){n=!0,a()},get canOpen(){return!n&&e===1},peel(e,n){return t=Math.min(1,t+Math.min(.052,Math.max(0,e))/n)}}}function tt(e,t){let n=e/t,r=n<1,i=r?74:55,a=Math.tan(i*Math.PI/360),o=r?[1.87,1.236,.221]:[1.87,.55,1.288],s=Math.max(0,Math.min(1,(1080-t)/760)),c=r?.577:.457,l=r?.337+Math.min(.22,Math.max(0,(737-t)*.00115)):.225+.255*s,u,d=0;if(r)u=Math.min(-.386,1.21-.855/(n*a)),u=Math.max(-1.415,u);else{let e=Math.atan(.913*n*a),t=e=>Math.atan2(-.763,1.21-e),r=e=>Math.atan2(1.71,1.69-e),i=-1.42,o=.053;for(let n=0;n<14;n++){let n=(i+o)*.5;r(n)-t(n)>2*e?o=n:i=n}u=Math.min(i,.053-.43*s);let c=Math.max(0,Math.min((r(u)+t(u))*.5,r(u)-e));d=Math.tan(c)*(1.6-u)}return{mount:o,back:u,eye:c,aim:l,offset:d,fov:i}}function nt(e,t,n,r){let i=t.userData.id,a=i===`adam`,o=i===`mic`,s=i===`phone`,c=i===`ring`,u=i===`buds`,d=i===`ath`||i===`aiaiai`,f=new S,p=new q,m=new w(33,1.58,.003,o?4:a?2:1),h=(t.getObjectByName(`headset`)??t).clone();h.position.set(o?.18:0,o?-.264:u?-.009:d?-.004:0,d?.037:0),h.rotation.set(s?Math.PI/2:0,0,0),p.add(h);let g=[],_=[];if(a)for(let e of[`monitor-L`,`monitor-R`]){let n=t.getObjectByName(e),r=h.getObjectByName(e);r.position.set(g.length?.19:-.19,0,0),g.push(r),_.push({unit:n.getObjectByName(`diaphragm`),woofer:r.getObjectByName(`diaphragm`),roll:n.getObjectByName(`surround`),copy:r.getObjectByName(`surround`)})}let v=[];if(i===`tape`)for(let e of[`supply`,`takeup`])v.push([t.getObjectByName(e),h.getObjectByName(e)]);if(o){let e=(n,r)=>{n!==t&&n instanceof q&&v.push([n,r]),n.children.forEach((t,n)=>e(t,r.children[n]))};e(t,h)}let y=new ne(0xffe6c6,2.4),b=new ne(0x9abaff,3.8);if(y.position.set(-1,1,1.5),b.position.set(2,.5,-1),f.add(p,y,b,new I(0xfaf4f0,5463939,1.06)),f.background=new K(856087),a){f.environmentIntensity=.19,y.intensity=1.18,y.position.set(-2,1.3,1),b.color.setHex(6667775),b.intensity=3.1;let e=new ne(0xff7541,3.8);e.position.set(-1.6,.37,-1),f.add(e)}m.position.z=a?.83:o?1.84:s?.318:c?.059:u?.127:d?.397:.174;let x=document.createElement(`canvas`),C=x.getContext(`2d`,{alpha:!1});x.width=790,x.height=500,x.className=`inspect3d`,x.setAttribute(`aria-label`,n),x.setAttribute(`role`,`img`);let T=a?.078:s?-.073:d?1.19:u?.39:c?.189:.107,E=T,D=s?t.userData.phoneBack?Math.PI+.11:.11:d?-.72:(t.userData.turn??0)*l(i),O=!0;p.rotation.order=`YXZ`,p.rotation.x=E,p.rotation.y=D;let k,A=0,j=0;x.onpointerdown=e=>{k===void 0&&(k=e.pointerId,x.setPointerCapture(k),A=e.clientX,j=e.clientY)},x.onpointermove=e=>{e.pointerId===k&&(D+=(e.clientX-A)*.019,E=X.clamp(E+(e.clientY-j)*.016,-1.47,1.47),A=e.clientX,j=e.clientY,O=!0)},x.onlostpointercapture=x.onpointercancel=e=>{k===e.pointerId&&(k=void 0)},(i===`tape`||c||s||a)&&(x.tabIndex=0,x.setAttribute(`aria-keyshortcuts`,`ArrowLeft ArrowRight ArrowDown ArrowUp`),x.onkeydown=e=>{if(e.key===`ArrowLeft`||e.key===`ArrowRight`)D+=e.key===`ArrowLeft`?-.21:.21;else if(e.key===`ArrowDown`||e.key===`ArrowUp`)E=X.clamp(E+(e.key===`ArrowDown`?.15:-.15),-1.47,1.47);else return;e.stopPropagation(),e.preventDefault(),O=!0});let M=-1,N=-1,P=new ve;function F(n,i){for(let[e,t]of v)e.quaternion.equals(t.quaternion)||(t.quaternion.copy(e.quaternion),O=!0);a&&t.userData.solo!==N&&(N=t.userData.solo,O=!0);for(let{unit:e,woofer:t,roll:n,copy:r}of _)e.position.z!==t.position.z&&(t.position.z=e.position.z,r.morphTargetInfluences[0]=n.morphTargetInfluences[0],O=!0);if(s&&M!==t.userData.displayTick&&(M=t.userData.displayTick,O=!0),!O&&f.environment===i)return;f.environment=i;let o=r||k!==void 0?1:1-Math.exp(-n*12);if(p.rotation.y+=(D-p.rotation.y)*o,p.rotation.x+=(E-p.rotation.x)*o,O=Math.abs(D-p.rotation.y)+Math.abs(E-p.rotation.x)>5e-4,a){let e=p.rotation.x,t=p.rotation.y,n=.154+.039*Math.abs(Math.sin(t))+.045*Math.abs(Math.sin(e));g.forEach((r,i)=>{let a=i?1:-1;r.position.x=n*a,r.rotation.set(e,t-a*.13,0,`YXZ`)}),m.position.z=.83+.096*Math.abs(Math.sin(t))+.158*Math.abs(Math.sin(e)),h.quaternion.copy(p.quaternion).invert()}let c=e.domElement,l=e.getPixelRatio(),u=Math.min(c.width,Math.floor(c.height*1.58),790),d=Math.floor(u/1.58);e.getViewport(P);try{e.setViewport(0,0,u/l,d/l),e.setScissor(0,0,u/l,d/l),e.setScissorTest(!0),e.render(f,m),C.drawImage(c,0,c.height-d,u,d,0,0,790,500)}finally{e.setScissorTest(!1),e.setViewport(P)}}return{canvas:x,draw:F,rotate:e=>{if(a||d||u||o){D+=Math.PI/3,E=T,O=!0;return}let t=s?e*Math.PI+.11:e*l(i);D=t+Math.round((D-t)/(2*Math.PI))*2*Math.PI,E=T,O=!0}}}var rt={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},it=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},at=new Ue(-1,1,1,-1,0,1),ot=new class extends ze{constructor(){super(),this.setAttribute(`position`,new R([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new R([0,2,0,0,2,0],2))}},st=class{constructor(e){this._mesh=new Y(ot,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,at)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},ct=class extends it{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof se?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Ae.clone(e.uniforms),this.material=new se({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new st(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},lt=class extends it{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let a,o;this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},ut=class extends it{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},dt=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new J);this._width=n.width,this._height=n.height,t=new Me(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:P}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ct(rt),this.copyPass.material.blending=0,this.timer=new Re}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}lt!==void 0&&(r instanceof lt?n=!0:r instanceof ut&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new J);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},ft=class extends it{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new K}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i,a;this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},pt={name:`GTAOShader`,defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:`x`,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new J},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new U},cameraProjectionMatrixInverse:{value:new U},cameraWorldMatrix:{value:new U},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new Z(-1,-1,-1)},sceneBoxMax:{value:new Z(1,1,1)}},vertexShader:`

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
		}`},mt={name:`GTAODepthShader`,defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},ht={name:`GTAOBlendShader`,uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function gt(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=_t(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new Z(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}let a=new We(i,t,t);return a.wrapS=j,a.wrapT=j,a.needsUpdate=!0,a}function _t(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;)i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]===0?(r[i*t+a]=e++,a++,i--):(a-=2,i++);return r}var vt={name:`PoissonDenoiseShader`,defines:{SAMPLES:16,SAMPLE_VECTORS:yt(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new J},cameraProjectionMatrixInverse:{value:new U},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function yt(e,t,n){let r=bt(e,t,n),i=`vec3[SAMPLES](`;for(let t=0;t<e;t++){let n=r[t];i+=`vec3(${n.x}, ${n.y}, ${n.z})${t<e-1?`,`:`)`}`}return i}function bt(e,t,n){let r=[];for(let i=0;i<e;i++){let a=2*Math.PI*t*i/e,o=(i/(e-1))**n;r.push(new Z(Math.cos(a),Math.sin(a),o))}return r}var xt=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,r,i,a=.5*(Math.sqrt(3)-1),o=(e+t)*a,s=Math.floor(e+o),c=Math.floor(t+o),l=(3-Math.sqrt(3))/6,u=(s+c)*l,d=s-u,f=c-u,p=e-d,m=t-f,h,g;p>m?(h=1,g=0):(h=0,g=1);let _=p-h+l,v=m-g+l,y=p-1+2*l,b=m-1+2*l,x=s&255,S=c&255,C=this.perm[x+this.perm[S]]%12,w=this.perm[x+h+this.perm[S+g]]%12,T=this.perm[x+1+this.perm[S+1]]%12,E=.5-p*p-m*m;E<0?n=0:(E*=E,n=E*E*this._dot(this.grad3[C],p,m));let D=.5-_*_-v*v;D<0?r=0:(D*=D,r=D*D*this._dot(this.grad3[w],_,v));let O=.5-y*y-b*b;return O<0?i=0:(O*=O,i=O*O*this._dot(this.grad3[T],y,b)),70*(n+r+i)}noise3d(e,t,n){let r,i,a,o,s=(e+t+n)*(1/3),c=Math.floor(e+s),l=Math.floor(t+s),u=Math.floor(n+s),d=1/6,f=(c+l+u)*d,p=c-f,m=l-f,h=u-f,g=e-p,_=t-m,v=n-h,y,b,x,S,C,w;g>=_?_>=v?(y=1,b=0,x=0,S=1,C=1,w=0):g>=v?(y=1,b=0,x=0,S=1,C=0,w=1):(y=0,b=0,x=1,S=1,C=0,w=1):_<v?(y=0,b=0,x=1,S=0,C=1,w=1):g<v?(y=0,b=1,x=0,S=0,C=1,w=1):(y=0,b=1,x=0,S=1,C=1,w=0);let T=g-y+d,E=_-b+d,D=v-x+d,O=g-S+2*d,k=_-C+2*d,A=v-w+2*d,j=g-1+3*d,M=_-1+3*d,N=v-1+3*d,P=c&255,F=l&255,I=u&255,L=this.perm[P+this.perm[F+this.perm[I]]]%12,R=this.perm[P+y+this.perm[F+b+this.perm[I+x]]]%12,z=this.perm[P+S+this.perm[F+C+this.perm[I+w]]]%12,ee=this.perm[P+1+this.perm[F+1+this.perm[I+1]]]%12,te=.6-g*g-_*_-v*v;te<0?r=0:(te*=te,r=te*te*this._dot3(this.grad3[L],g,_,v));let B=.6-T*T-E*E-D*D;B<0?i=0:(B*=B,i=B*B*this._dot3(this.grad3[R],T,E,D));let ne=.6-O*O-k*k-A*A;ne<0?a=0:(ne*=ne,a=ne*ne*this._dot3(this.grad3[z],O,k,A));let re=.6-j*j-M*M-N*N;return re<0?o=0:(re*=re,o=re*re*this._dot3(this.grad3[ee],j,M,N)),32*(r+i+a+o)}noise4d(e,t,n,r){let i=this.grad4,a=this.simplex,o=this.perm,s=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,l,u,d,f,p,m=(e+t+n+r)*s,h=Math.floor(e+m),g=Math.floor(t+m),_=Math.floor(n+m),v=Math.floor(r+m),y=(h+g+_+v)*c,b=h-y,x=g-y,S=_-y,C=v-y,w=e-b,T=t-x,E=n-S,D=r-C,O=w>T?32:0,k=w>E?16:0,A=T>E?8:0,j=w>D?4:0,M=T>D?2:0,N=+(E>D),P=O+k+A+j+M+N,F=+(a[P][0]>=3),I=+(a[P][1]>=3),L=+(a[P][2]>=3),R=+(a[P][3]>=3),z=+(a[P][0]>=2),ee=+(a[P][1]>=2),te=+(a[P][2]>=2),B=+(a[P][3]>=2),ne=+(a[P][0]>=1),re=+(a[P][1]>=1),ie=+(a[P][2]>=1),ae=+(a[P][3]>=1),oe=w-F+c,se=T-I+c,V=E-L+c,H=D-R+c,ce=w-z+2*c,le=T-ee+2*c,ue=E-te+2*c,de=D-B+2*c,U=w-ne+3*c,fe=T-re+3*c,pe=E-ie+3*c,me=D-ae+3*c,he=w-1+4*c,ge=T-1+4*c,_e=E-1+4*c,ve=D-1+4*c,ye=h&255,be=g&255,W=_&255,G=v&255,xe=o[ye+o[be+o[W+o[G]]]]%32,K=o[ye+F+o[be+I+o[W+L+o[G+R]]]]%32,Se=o[ye+z+o[be+ee+o[W+te+o[G+B]]]]%32,Ce=o[ye+ne+o[be+re+o[W+ie+o[G+ae]]]]%32,we=o[ye+1+o[be+1+o[W+1+o[G+1]]]]%32,q=.6-w*w-T*T-E*E-D*D;q<0?l=0:(q*=q,l=q*q*this._dot4(i[xe],w,T,E,D));let Te=.6-oe*oe-se*se-V*V-H*H;Te<0?u=0:(Te*=Te,u=Te*Te*this._dot4(i[K],oe,se,V,H));let J=.6-ce*ce-le*le-ue*ue-de*de;J<0?d=0:(J*=J,d=J*J*this._dot4(i[Se],ce,le,ue,de));let Ee=.6-U*U-fe*fe-pe*pe-me*me;Ee<0?f=0:(Ee*=Ee,f=Ee*Ee*this._dot4(i[Ce],U,fe,pe,me));let De=.6-he*he-ge*ge-_e*_e-ve*ve;return De<0?p=0:(De*=De,p=De*De*this._dot4(i[we],he,ge,_e,ve)),27*(l+u+d+f+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,r){return e[0]*t+e[1]*n+e[2]*r}_dot4(e,t,n,r,i){return e[0]*t+e[1]*n+e[2]*r+e[3]*i}},St=class e extends it{constructor(e,t,n=512,r=512,i,a,o){super(),this.width=n,this.height=r,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=gt(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new Me(this.width,this.height,{type:P}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new se({defines:Object.assign({},pt.defines),uniforms:Ae.clone(pt.uniforms),vertexShader:pt.vertexShader,fragmentShader:pt.fragmentShader,blending:0,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=+!!this.camera.isPerspectiveCamera,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new Ee,this.normalMaterial.blending=0,this.pdMaterial=new se({defines:Object.assign({},vt.defines),uniforms:Ae.clone(vt.uniforms),vertexShader:vt.vertexShader,fragmentShader:vt.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new se({defines:Object.assign({},mt.defines),uniforms:Ae.clone(mt.uniforms),vertexShader:mt.vertexShader,fragmentShader:mt.fragmentShader,blending:0}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new se({uniforms:Ae.clone(rt.uniforms),vertexShader:rt.vertexShader,fragmentShader:rt.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this.blendMaterial=new se({uniforms:Ae.clone(ht.uniforms),vertexShader:ht.vertexShader,fragmentShader:ht.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:5,blendSrc:208,blendDst:200,blendEquation:100,blendSrcAlpha:206,blendDstAlpha:200,blendEquationAlpha:100}),this._fsQuad=new st(null),this._originalClearColor=new K,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),a!==void 0&&this.updateGtaoMaterial(a),o!==void 0&&this.updatePdMaterial(o)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e===void 0?(this.depthTexture=new He,this.depthTexture.format=fe,this.depthTexture.type=he,this.normalRenderTarget=new Me(this.width,this.height,{minFilter:Se,magFilter:Se,type:P,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0):(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1);let n=+!!this.normalTexture,r=this.depthTexture===this.normalTexture?`w`:`x`;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.defines.DEPTH_SWIZZLING=r,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.defines.DEPTH_SWIZZLING=r,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&+!!e.screenSpaceRadius!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=+!!e.screenSpaceRadius,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=yt(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(t,n,r){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(t,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(t,this.gtaoMaterial,this.gtaoRenderTarget,0xffffff,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(t,this.pdMaterial,this.pdRenderTarget,0xffffff,1),this.output){case e.OUTPUT.Off:break;case e.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(t,this.depthRenderMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n);break;case e.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=r.texture,this.copyMaterial.blending=0,this._renderPass(t,this.copyMaterial,this.renderToScreen?null:n),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(t,this.blendMaterial,this.renderToScreen?null:n);break;default:console.warn(`THREE.GTAOPass: Unknown output type.`)}}_renderPass(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_renderOverride(e,t,n,r,i){e.getClearColor(this._originalClearColor);let a=e.getClearAlpha(),o=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=o,e.setClearColor(this._originalClearColor),e.setClearAlpha(a)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(e){(e.isPoints||e.isLine||e.isLine2)&&e.visible&&(e.visible=!1,t.push(e))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new xt,n=e*e*4,r=new Uint8Array(n);for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=n,o=i;r[(n*e+i)*4]=(t.noise(a,o)*.5+.5)*255,r[(n*e+i)*4+1]=(t.noise(a+e,o)*.5+.5)*255,r[(n*e+i)*4+2]=(t.noise(a,o+e)*.5+.5)*255,r[(n*e+i)*4+3]=(t.noise(a+e,o+e)*.5+.5)*255}let i=new We(r,e,e,F,Fe);return i.wrapS=j,i.wrapT=j,i.needsUpdate=!0,i}};St.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Ct={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`},wt=class extends it{constructor(){super(),this.isOutputPass=!0,this.uniforms=Ae.clone(Ct.uniforms),this.material=new L({name:Ct.name,uniforms:this.uniforms,vertexShader:Ct.vertexShader,fragmentShader:Ct.fragmentShader}),this._fsQuad=new st(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},xe.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},Tt={name:`FXAAShader`,uniforms:{tDiffuse:{value:null},resolution:{value:new J(1/1024,1/512)}},vertexShader:`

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

		}`};function Et(e,t,n){let r=new dt(e);r.addPass(new ft(t,n));let i=n.clone(),a=new St(t,i,innerWidth,innerHeight);a.updateGtaoMaterial({radius:.23,thickness:.42,distanceExponent:1.75,scale:1.6,samples:14,screenSpaceRadius:!1}),a.updatePdMaterial({radius:5,rings:2,samples:12}),a.blendIntensity=.96,r.addPass(a);let o=new ct({uniforms:{tDiffuse:{value:null}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
  uniform sampler2D tDiffuse;
  varying vec2 v;
  void main(){
   vec3 c=texture2D(tDiffuse,v).rgb;
   vec2 d=v-.5;
   c*=1.-.62*dot(d,d);
   c=mix(c,c*vec3(.92,.98,1.06),1.-smoothstep(.0,.42,dot(c,vec3(.21,.72,.07))));
   gl_FragColor=vec4(c,1.);
  }`});r.addPass(o),r.addPass(new wt);let s=new ct(Tt);return r.addPass(s),{resize:e=>{r.setPixelRatio(e),r.setSize(innerWidth,innerHeight),s.uniforms.resolution.value.set(1/(innerWidth*e),1/(innerHeight*e))},render:()=>{i.copy(n,!1),i.layers.set(0),r.render()}}}var Dt=class extends S{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new me;e.deleteAttribute(`uv`);let t=new G({side:1}),n=new G,r=new D(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new Y(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new te(e,n,6),o=new Ge;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new Y(e,Ot(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new Y(e,Ot(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let l=new Y(e,Ot(17));l.position.set(14.904,12.198,-1.832),l.scale.set(.15,4.265,6.331),this.add(l);let u=new Y(e,Ot(43));u.position.set(-.462,8.89,14.52),u.scale.set(4.38,5.441,.088),this.add(u);let d=new Y(e,Ot(20));d.position.set(3.235,11.486,-12.541),d.scale.set(2.5,2,.1),this.add(d);let f=new Y(e,Ot(100));f.position.set(0,20,0),f.scale.set(1,.1,1),this.add(f)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Ot(e){return new ge({color:0,emissive:0xffffff,emissiveIntensity:e})}function kt(e){let t=e?18:36;function n(e,t,n,r=0,i=0,a=0){let o=new Y(t,n);return e.add(o),o.position.set(r,i,a),o}function r(e,t=0,n=0,r=0){let i=new q;return e.add(i),i.position.set(t,n,r),i}function i(t,r,i,a,o,s,c,l,u=0){return n(t,u?new qe(s,c,l,e?1:2,u):new me(s,c,l),r,i,a,o)}function a(e,r,i,a,o,s,c,l=s){return n(e,new Be(l,s,c,t),r,i,a,o)}function o(r,i,a,o,s,c,l){return n(r,new Oe(c,l,e?5:8,t),i,a,o,s)}function s(t,r,i,a,o=!1){let s=i.map(e=>new Z(...e));return n(t,new Ce(new W(s),o?s.length-1:(e?3:6)*(s.length-1),a,e?5:8),r)}return{mesh:n,pivot:r,panel:i,disc:a,ring:o,curve:s}}function At(e,t,n,r,i){let a=r?5:9,o=i.length*(r?3:6),s=i.map(()=>new Z),c=new W(s),l=new ze,u=[],d=new Te(new Float32Array(3*a*(o+1)),3).setUsage(Ve),f=new Te(new Float32Array(d.array.length),3).setUsage(Ve),p=Array.from({length:a},(e,t)=>[Math.cos(2*Math.PI*t/a),Math.sin(2*Math.PI*t/a)]);for(let e=0;e<o;e++)for(let t=0;t<a;t++){let n=e*a+t,r=e*a+(t+1)%a;u.push(n,r,n+a,r,r+a,n+a)}l.setAttribute(`position`,d),l.setAttribute(`normal`,f),l.setIndex(u);let m=new Y(l,t);m.frustumCulled=!1,e.add(m);let h=new U,g=new Z,_=new Z,v=new Z,y=new Z,b=new Z,S=new x,C=new Z,w=new Z;function T(){e.updateWorldMatrix(!0,!1),h.copy(e.matrixWorld).invert();for(let e=0;e<i.length;e++){let[t,n,r,a]=i[e];t.updateWorldMatrix(!0,!1),s[e].set(n,r,a).applyMatrix4(t.matrixWorld).applyMatrix4(h)}c.getPoint(0,g);for(let e=0;e<=o;e++){e<o&&c.getPoint((e+1)/o,b),e===0?(y.subVectors(b,g).normalize(),_.set(1,0,0),Math.abs(y.x)>.95&&_.set(0,1,0),_.addScaledVector(y,-_.dot(y)).normalize()):(C.subVectors(e===o?g:b,w).normalize(),S.setFromUnitVectors(y,C),_.applyQuaternion(S),y.copy(C)),v.crossVectors(y,_);for(let t=0;t<a;t++){let[r,i]=p[t],o=e*a+t;C.copy(_).multiplyScalar(r).addScaledVector(v,i),f.setXYZ(o,C.x,C.y,C.z),C.multiplyScalar(n).add(g),d.setXYZ(o,C.x,C.y,C.z)}w.copy(g),g.copy(b)}d.needsUpdate=f.needsUpdate=!0,l.computeBoundingSphere()}return{wire:m,update:T}}function jt(e,t){let n=new V(e.map(([e,t])=>new J(e*.001,t*.001)),t),r=e.map(([,,e])=>new K(e)),i=new Te(new Float32Array(n.attributes.position.count*3),3);for(let t=0;t<i.count;t++){let n=r[t%e.length];i.setXYZ(t,n.r,n.g,n.b)}return n.setAttribute(`color`,i),n}function Mt(){let e=new Uint8Array(9216).fill(255);for(let t=0;t<2304;t++){let n=(t%48+.5)*2/48-1,r=(Math.floor(t/48)+.5)*2/48-1;e[t*4+3]=255*Math.max(0,1-n*n-r*r)**4}let t=new We(e,48,48);t.minFilter=t.magFilter=ce,t.needsUpdate=!0;let n=new ee({map:t,color:0xff6a13,blending:2,depthWrite:!1,toneMapped:!1}),r=new de(n);return r.name=`Amber penumbra`,r.layers.set(1),r.scale.set(.074,.074,1),r.position.y=.0116,r}function Nt(e,t){let n=new q;n.name=`Amber uplight`,n.position.set(0,.01,.14),e.add(n);let r=new G({color:2959657,metalness:.66,roughness:.36}),i=At(e,r,.0032,t,[[e,.016,-.099,.129],[e,.022,-.054,.139],[e,.011,-.027,.144],[n,0,-.019,0],[n,0,-.01,0]]);i.wire.name=`Flexible lamp neck`;let a=i.wire.geometry,o=new Float32Array(a.getAttribute(`position`).count),s=t?5:9;for(let e=0;e<o.length;e++)o[e]=Math.floor(e/s)/(o.length/s-1);a.setAttribute(`axial`,new Te(o,1)),r.onBeforeCompile=e=>{e.vertexShader=`attribute float axial; varying float turn;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
turn=axial;`),e.fragmentShader=`varying float turn;
`+e.fragmentShader.replace(`#include <roughnessmap_fragment>`,`
   #include <roughnessmap_fragment>
   float turns=turn*71.;
   float grooves=cos(turns*6.2831853)*(1.-smoothstep(.2,.52,fwidth(turns)));
   roughnessFactor-=.09*grooves;
   diffuseColor.rgb*=1.+.66*grooves;
  `)};let c=1513242,l=3683640,u=0xb4804b,d=1052174,f=[[0,-13.6,d],[4.3,-13.6,c],[4.8,-13.1,l],[4.8,-10.7,c],[5.1,-10.5,u],[5.1,-9.6,u],[5.8,-9.4,c],[9,-8,c],[12.5,-4.7,l]];for(let e=0;e<(t?2:4);e++){let n=-4.5+e*(t?3.6:1.8);f.push([12.7,n,c],[13.6,n+.23,l],[13.6,n+.85,c],[12.7,n+1.1,d])}f.push([13.5,3.2,c],[13.8,3.5,l],[13.8,5.25,c],[13.75,5.4,u],[13.75,6.1,u],[13.3,6.22,d],[13.3,7.42,d],[13.8,7.6,c],[13.8,9.3,c],[13.54,10,l],[13.1,10.4,u],[11.68,10.4,u],[11.36,10.1,c],[11.36,8.35,d],[10.92,8,u],[9,7.4,u],[0,7.4,d]);let p=t?18:36,m=new Y(jt(f,p),new G({vertexColors:!0,roughness:.35,metalness:.58}));m.name=`Finned bronze bezel`;let h=new Ie({vertexColors:!0,toneMapped:!1}),g=jt([[11.4,8.64,0xff5810],[10.9,8.72,0xffb647],[10.4,8.74,0xff8723],[9,9.04,0xffb355],[6.5,9.52,0xffcc79],[4,9.89,0xffe6aa],[0,10.1,0xfff1d2]],p),_=jt([[13.35,6.18,0xed4511],[13.88,6.35,0xff8622],[13.88,7.32,0xffae34],[13.31,7.49,0xf36007]],p),v=new Y(Ke([g,_]),h);g.dispose(),_.dispose(),v.name=`Amber lens`;let y=Mt();n.add(m,v,y);let b=NaN;function x(e,t){let r=X.clamp(e,0,1),a=-X.degToRad(25)*X.clamp(t,-1,1);b!==a&&(b=a,n.rotation.set(-.64,0,b,`ZXY`),i.update()),h.color.setRGB(.026+2.6*r,.026+1.27*r,.036+.77*r),y.visible=r>.001,y.material.opacity=r*.58}return x(1,0),x}var Pt=2*Math.PI,Ft=-.034;function It(){let e=new A;return e.moveTo(-.098,-.1665),e.lineTo(.098,-.1665),e.lineTo(.098,.141),e.lineTo(.073,.1665),e.lineTo(-.073,.1665),e.lineTo(-.098,.141),e.closePath(),e}function Lt(e,t){return[[.013,-.156],[.016,-.148],[.072,-.126],[.081,-.125],[.086,-.13],[.086,-.153],[.082,-.157],[.019,-.157]].map(([n,r])=>[e*(.05+(n-.05)*t),-.144+(r+.144)*t])}function Rt(e,t,n){let r=[];for(let i=0;i<4;i++){let a=i===1||i===2?-1:1,o=i>1?-1:1;for(let s=0;s<5;s++){let c=(i+s/4)*Math.PI/2;r.push([a*(e-n)+Math.cos(c)*n,.098+o*(t-n)+Math.sin(c)*n])}}return r}function zt(e,t){let n=[],r=[],i=[],a=[],o=e[0].length;e.forEach((s,c)=>s.forEach(([s,l],u)=>{n.push(s,l,t[c]),r.push(u/o,c/e.length);let d=t.at(-1)<.1?[1,.72,.24,.036][c]:[1,.9,.55,.18,.1][c];if(i.push(d,d,d),c===0)return;let f=c*o+u,p=c*o+(u+1)%o;a.push(f,p,f-o,p,p-o,f-o)}));let s=new ze;return s.setAttribute(`position`,new R(n,3)),s.setAttribute(`uv`,new R(r,2)),s.setAttribute(`color`,new R(i,3)),s.setIndex(a),s.computeVertexNormals(),s}function Bt(e){let t=document.createElement(`canvas`);t.width=1024,t.height=e?1536:138;let n=t.getContext(`2d`);if(n.textAlign=`center`,n.textBaseline=`middle`,e){n.fillStyle=`#17171c`,n.fillRect(0,0,1024,1536),n.strokeStyle=`#878487`,n.lineWidth=3;for(let[e,t,r,i]of[[42,40,940,208],[42,292,940,452],[42,811,940,322],[42,1173,940,318]])n.strokeRect(e,t,r,i);n.fillStyle=`#ebe3d6`,n.font=`bold 92px Arial`,n.fillText(`A7V`,216,142),n.font=`bold 38px Arial`,n.fillText(`ADAM AUDIO`,744,142),n.font=`bold 26px Arial`,n.fillText(`ROOM ADAPTATION`,512,344);for(let[e,t]of[`BASS`,`DESK`,`PRESENCE`,`TREBLE`].entries()){n.fillText(t,185+e*218,679);for(let t=0;t<4;t++)n.fillRect(172+e*218,411+33*t,26,10)}n.fillText(`LEVEL`,220,1076),n.fillText(`INPUT`,790,1076),n.fillText(`POWER`,249,1436),n.fillText(`AC`,765,1436)}else n.fillStyle=`#ddd7c8`,n.font=`bold 108px Arial`,n.fillText(`ADAM AUDIO`,512,70,1006);let r=new _e(t);return r.colorSpace=B,r.anisotropy=4,new Ie({map:r,alphaTest:e?0:.46})}function Vt(){let e=new Uint8Array(65536),t=985;for(let n=0;n<e.length;n+=4){t=Math.imul(t,1664525)+0x3c6ef35f>>>0;let r=t>>>24;e[n]=e[n+2]=148+(r>>2),e[n+1]=160+Math.round(.37*r),e[n+3]=255}let n=new We(e,128,128);return n.wrapS=n.wrapT=j,n.repeat.set(7,7),n.minFilter=ue,n.magFilter=ce,n.generateMipmaps=!0,n.needsUpdate=!0,n}function Ht(e,t){let{mesh:n,pivot:r,panel:i,disc:a}=kt(t),o=Vt(),s=(e,t,n=0)=>new G({color:e,roughness:t,metalness:n}),c=s(1447451,.72),l=s(1645086,.78),u=s(1052951,.45,.26),d=s(1118743,.61),f=s(2369066,.84),p=s(4277068,.39,.62),m=s(0xe4aa51,.32,.54),h=s(8602642,.49,.39),g=new Ie({color:197382}),_=s(1052950,.65);_.side=2,_.vertexColors=!0;for(let e of[c,l,d,f])e.roughnessMap=o,t||(e.bumpMap=o,e.bumpScale=23e-5);let v=Bt(!1),y=Bt(!0),b=[],x=[],S=[],C=[],w=[];for(let o of[-1,1]){let s=x.length,T=r(e,.588*(o-1));T.name=o===1?`monitor-R`:`monitor-L`,T.rotation.y=-o*.2,x.push(T),b.push(T);let D=(e,t,n,r,i,o)=>{let s=a(T,e,t,n,r,i,o);return s.rotation.x=Math.PI/2,s},O=(e,t,n,r=1)=>{D(p,e,t,n,.0025,.0011);let i=D(g,e,t,n+r*62e-5,.00136,28e-5);i.rotation.z=.42};n(T,new E(It(),{depth:.222,bevelSegments:2,bevelThickness:.002,bevelSize:.002}),c,0,0,-.133);let k=It(),A=new re;A.absarc(0,Ft,.084,0,Pt),k.holes.push(A);function j(e){let t=new re(e.map(e=>new J(...e)));t.closePath(),k.holes.push(t)}let M=Rt(.062,.03,.006);j(M);for(let e of[-1,1]){let t=Lt(e,1);j(t),n(T,zt([t,Lt(e,.94),Lt(e,.82),Lt(e,.78)],[.134,.132,.123,.092]),_),i(T,g,e*.05,-.141,.091,.085,.04,.001)}n(T,new E(k,{depth:.041,curveSegments:t?15:24,bevelSegments:2,bevelSize:.002,bevelThickness:.002}),l,0,0,.093);let N=(e,r)=>{let i=new V(e.slice().reverse().map(e=>new J(...e)),t?52:92).rotateX(Math.PI/2);return n(T,i,r,0,Ft,0)},P=N([[.065,.127],[.067,.131],[.069,.135],[.072,.138],[.075,.1385],[.078,.137],[.08,.134],[.082,.132],[.084,.133],[.085,.134]],d),F=P.geometry.getAttribute(`position`),I=F.clone();for(let e=0;e<F.count;e++){let t=Math.hypot(F.getX(e),F.getY(e));I.setZ(e,F.getZ(e)+.0036*(1-X.smoothstep(t,.066,.081)))}P.geometry.morphAttributes.position=[I],P.updateMorphTargets(),P.name=`surround`,b.push(P),w.push(P);let L=N([[0,.12],[.009,.119],[.019,.116],[.025,.112],[.03,.105],[.032,.103],[.033,.104],[.036,.105],[.044,.111],[.054,.12],[.063,.127],[.067,.13]],f);L.name=`diaphragm`,C.push(L),b.push(L),N([[.081,.131],[.082,.136],[.084,.138],[.089,.138],[.09,.137],[.091,.134]],u);for(let e=0;e<8;e++){let t=Pt*(e+.5)/8;O(Math.sin(t)*.0862,Ft+Math.cos(t)*.0862,.138)}n(T,zt([M,Rt(.059,.028,.005),Rt(.043,.024,.004),Rt(.024,.021,.003),Rt(.019,.02,.002)],[.134,.132,.123,.108,.107]),_),i(T,g,0,.098,.101,.125,.061,.001);for(let e=-10;e<=10;e++)i(T,m,0,.098+e*.00181,.104,.035,.00127,55e-5).rotation.x=.64,i(T,h,0,.0987+e*.00181,.1036,.035,.00121,41e-5).rotation.x=-.49;for(let e=-3;e<=3;e++)i(T,u,0,.098+e*.0058,.108,.039,.00137,.0014);n(T,new ae(.061,.0082),v,0,.0618,.1365),D(u,0,.146,.1366,.0049,.0015);let R=new Ie({color:7864209});S.push(R);let z=D(R,0,.146,.138,.00251,.001);z.name=`lamp`,b.push(z),i(T,p,0,0,-.136,.174,.26,.002,.001),n(T,new ae(.171,.257),y,0,0,-.1372).rotation.y=Math.PI;for(let e of[-.079,.079])for(let t of[-.122,0,.122])O(e,t,-.1378,-1);for(let e of[-.054,-.018,.018,.054])D(u,e,.029,-.138,.007,.002);for(let e of[-.046,.049])D(u,e,-.03,-.138,.018,.002),D(p,e,-.03,-.139,.013,.001);for(let e of[0,1,2])D(g,-.046+Math.sin(e*Pt/3)*.006,-.03+.006*Math.cos(e*Pt/3),-.14,.0019,5e-4);i(T,g,-.04,-.087,-.138,.039,.026,.004),i(T,u,.041,-.087,-.138,.022,.031,.004),i(T,p,.041,-.089,-.139,.012,.017,.002),T.userData.channel=s}return{moving:b,cabinets:x,cones:C,update(t,n,r,i=`stereo`){e.userData.solo=i===`left`?0:i===`right`?1:-1;for(let[i,a]of C.entries()){let o=n[i],s=r?0:X.damp(a.position.z,o*.0036,o>.12?72:22,t);a.position.z=s<5e-6?0:s,w[i].morphTargetInfluences[0]=a.position.z/.0036,e.userData.solo>=0&&e.userData.solo!==i?S[i].color.setHex(0xf88538):S[i].color.setRGB(.054+o*.33,1.3+o*4,.136+o*.37)}}}}function Ut(e,t,n){let{panel:r,disc:i,mesh:a}=kt(n),o=new G({color:1052692,roughness:.55,envMapIntensity:.35}),s=new G({color:2236711,roughness:.33,metalness:.24,envMapIntensity:.63}),c=new G({color:6908270,roughness:.33,metalness:.73}),l=new G({color:526091,roughness:.97,envMapIntensity:.13}),u=new G({color:0xd9c4a0,roughness:.91,side:2}),d=new A;d.moveTo(-.28,-.022),d.lineTo(.281,-.022),d.lineTo(.281,-.141),d.bezierCurveTo(.281,-.235,.195,-.352,.215,-.555),d.bezierCurveTo(.221,-.625,.261,-.698,.261,-.721),d.quadraticCurveTo(.261,-.73,.249,-.73),d.lineTo(-.27,-.73),d.quadraticCurveTo(-.28,-.73,-.28,-.717),d.closePath();for(let u of[-1,1]){let f=new E(d,{depth:.046,bevelSegments:n?2:4,bevelThickness:.003,bevelSize:.003,curveSegments:n?7:14});f.rotateY(-Math.PI/2),a(e,f,o,u*.694+.023,0,0);for(let t of[-.225,.21])r(e,l,u*.694,-.739,t,.044,.012,.072,.004),r(e,s,u*.694,-.733,t,.046,.006,.076,.002);r(e,s,u*.665,-.092,.029,.008,.047,.48,.002),r(e,c,u*.66,-.094,.114,.004,.012,.321,.001),r(t,s,u*.657,-.009,0,.006,.031,.33,.0015);for(let t=0;t<3;t++){let n=i(e,c,u*.66,-.081,.241-.171*t,.003,.003);n.rotation.z=Math.PI/2}r(e,o,.583*u,.085,-.219,.047,.136,.174,.003),r(e,s,.583*u,.144,-.219,.068,.009,.196,.003),r(e,s,.583*u,.026,-.219,.067,.012,.19,.003),r(e,o,u*.116,.084,-.233,.016,.129,.19,.002)}r(t,o,0,-.026,.17,1.307,.02,.004,.0015),r(e,o,0,.087,-.315,.226,.13,.021,.002),r(e,l,0,.023,-.219,.216,.006,.175);for(let t=0;t<3;t++){let n=r(e,u,-.012,.03+t*.0012,-.188,.092,.001,.108);n.rotation.y=-.23+t*.017,n.rotation.z=.031}r(e,u,-.019,.063,-.188,.092,.001,.108).rotation.set(0,-.23,.71,`YXZ`)}var Wt=-745,Gt=new Z(0,1,0);function Kt(e,t){let n=new q;n.name=`Studio leads`,n.scale.setScalar(.001),e.add(n);let r=1184538,i=2105641,a=3947844,o=592141,s=new G({roughness:.48,vertexColors:!0}),c=t?7:12;function l(e,t,r,i,a){let o=new K(a),c=e.attributes.position.count,l=new Te(new Float32Array(c*3),3);for(let e=0;e<c;e++)l.setXYZ(e,o.r,o.g,o.b);e.setAttribute(`color`,l);let u=new Y(e,s);return u.position.set(t,r,i),n.add(u),u}function u(e,t,n,r,i,a,o,s=0){return l(s?new qe(i,a,o,1,s):new me(i,a,o),t,n,r,e)}function d(e,t,n,r,i,a,o,s=a){l(new Be(s,a,o,c),t,n,r,e).quaternion.setFromUnitVectors(Gt,new Z(...i).normalize())}let f=[0,0,1],p=[0,0,-1];function m(e,n,o,s,c){let l=new Z(...s).normalize(),u=(t,r,i,a,c=i)=>{let u=new Z(e,n,o).addScaledVector(l,t);d(r,u.x,u.y,u.z,s,i,a,c)};if(u(2,a,8,6),u(11,i,6.6,13),u(13,c,6.9,3.8),u(21,r,5.6,9,3.9),!t)for(let e=0;e<3;e++)u(18+e*2.7,a,6-e*.6,.8)}let h=[],g=[],_=[];function v(e,t){let{path:n,tubularSegments:r,radius:i}=e.parameters,a=i*t,o=-1;for(let e=0;e<=r;e++){let i=n.getPointAt(e/r).multiplyScalar(t),s=Math.max(0,i.y-Wt-a);if(s>65){o=-1;continue}let c=n.getTangentAt(e/r),l=(a*2.2+s*.35)/Math.max(.15,Math.hypot(c.x,c.z)),u=h.length/3;for(let e of[-1,0,1])h.push(i.x+e*l*c.z-s*.07,-744.63,i.z-e*l*c.x+s*.17),g.push(.012,.009,.017,e?0:.74*(1-s/65)**2);if(o>=0)for(let e=0;e<2;e++){let t=o+e,n=u+e;_.push(t,t+1,n,n,t+1,n+1)}o=u}}for(let t of e.children)t instanceof Y&&t.geometry instanceof Ce&&v(t.geometry,1e3);function y(e,n,i=r){let a=new W(e.map(e=>new Z(...e))),o=e.length*(t?4:8),s=new Ce(a,o,n,t?5:8);v(s,1),l(s,0,0,0,i)}for(let[e,n]of[[-1145,-482],[1030,-530]])if(u(0xe3ddd1,e,n,-394,88,84,12,4),u(0xc8c3bd,e,n,-387,66,61,3,2),d(o,e,n,-384,f,21,6),d(i,e,n,-376,f,17,14),d(r,e,n-6,-369,[0,-1,.12],9,21,6),!t)for(let t of[-1,1])d(9474198,e+36*t,n,-387,f,1.7,2);u(i,0,384,-191,55,26,47,3),u(o,0,384,-225,26,16,24,2),d(r,0,384,-244,p,7,18,4);for(let e of[-1,1]){let t=e<0?0xc2bdb2:0xb02923,n=e<0?-73:108;m(n,48,19,p,t);let r=e*588-46*Math.cos(.2)+e*140*Math.sin(.2),i=-190-140*Math.cos(.2)-e*46*Math.sin(.2);m(r,327.5,i,[e*Math.sin(.2),0,-Math.cos(.2)],t),y([[n,48,-5],[n,46,-46],[e*141,34,-91],[e*228,27,-132],[e*249,29,-233],[e*309,31,-324],[e*358,48,-347],[e*463,108,-356],[e*549,195,-364],[r+e*9,281,-365],[r+e*5,327.5,i-24]],3.4)}if(u(i,351,-686,-256,65,118,36,4),u(r,351,-686,-256,65.6,117,2),u(o,351,-731,-235,23,17,11,2),d(r,351,-623,-256,[0,1,0],6,13,4),d(r,351,-731,-226,f,6,12,4),!t)for(let e=0;e<7;e++)u(o,351,-641-e*3,-237.9,35,1.2,.7);u(i,499,35,-116,13,6,19,1.5).rotation.y=-.08,d(r,500,35,-130,p,3.9,12,3),y([[351,-618,-256],[344,-557,-253],[360,-389,-329],[396,-178,-352],[421,-35,-361],[436,17,-357],[453,26,-336],[495,23.5,-244],[501,25,-172],[500,35,-135]],2.6),d(i,133,-697,-191,[0,1,0],15,13),u(i,133,-680,-191,29,25,30,4),d(r,133,-664,-191,[0,1,0],7,13,4),y([[133,-658,-191],[132,-640,-183],[130,-649,-144],[139,-704,-104],[120,-735,-57],[47,-739,-18],[29,-740,66],[116,-740,116],[207,-739,98],[234,-740,32],[211,-740,-27],[125,-720,-53],[71,-735,-10],[49,-740,63],[118,-740,105],[224,-728,95],[270,-724,32],[278,-724,-50],[321,-741,-136],[350,-738,-187],[351,-731,-221]],3.45),u(3421243,118,-736,110,14,2,23,1);for(let e of[99,121])u(i,118,-740,e,14,8,2);t||u(7828602,117,-734.8,113,6,.6,2);let b=new ze;b.setAttribute(`position`,new R(h,3)),b.setAttribute(`color`,new R(g,4)),b.setIndex(_);let x=new Ie({vertexColors:!0,transparent:!0,depthWrite:!1,side:2});x.forceSinglePass=!0;let S=new Y(b,x);S.renderOrder=1,S.layers.set(1),S.raycast=()=>{},n.add(S)}var{PI:qt,cos:Jt,sin:Yt}=Math,Xt=2*qt;function Zt(e,t){let r=document.createElement(`canvas`),i=t?10:16;r.width=96*i,r.height=56*i;let a=r.getContext(`2d`);a.scale(i,i),a.direction=`ltr`;let o=`#14131a`,s=`#dcd6c7`,c=`#c6441e`;a.fillStyle=s,a.fillRect(0,0,96,56),a.fillStyle=o,a.fillRect(0,40.5,96,16);function l(e,t,n,r,o,s){a.font=`bold `+n*i+`px "IBM Plex Mono",monospace`,a.fillStyle=o,a.save(),a.scale(1/i,1/i),a.fillText(r,e*i,t*i,s*i),a.restore()}a.fillStyle=e?o:c,a.fillRect(3,2,8,7.8),l(5,8.4,6.6,e?`B`:`A`,s,5),l(13,7.9,5.75,e?`3   1   4   2`:`ETNA SONICA`,o,45),l(59,7.8,3.55,`DATA SISMIC #01`,o,35),a.fillStyle=o,a.fillRect(3,11,90,.38);for(let e of[25.5,70.5])a.beginPath(),a.arc(e,26,14.18,0,Xt),a.fill(),a.strokeStyle=s,a.lineWidth=.2,a.beginPath(),a.arc(e,26,13.66,0,Xt),a.stroke();for(let e=0;e<5;e++)a.fillRect(2.8+e*1.35,14,.62,14-e*2.35);for(let e=0;e<8;e++)a.fillRect(86+e*.97,28-e*.95,.4,10+e*.95);a.fillStyle=c,a.fillRect(40,16,16,1.3),l(41,36.3,2.38,`OS / 01`,o,14),l(3,47.6,3.9,e?`OPERA FESTIVAL`:`MATTEO NASINI`,s,35),l(3,52.3,2.6,`ETNASONICA`,s,28);for(let t=0;t<3;t++){a.beginPath(),a.strokeStyle=t?`#ef7842`:s,a.lineWidth=t?.19:.36;for(let r=0;r<=790;r++){let i=r*6/790,o=n(+!!e,i)*5.5*(Yt(i*113+t)*.45+Jt(57*i+t*3)*.47+Yt(i*357)*.14);a.lineTo(39+r*54/790,48+o+t*.51)}a.stroke()}let u=23,d=()=>(u=Math.imul(u,48271)>>>0)/4294967296;for(let e=0;e<32e3;e++)a.fillStyle=e%3?`#3a25131c`:`#fff9e42d`,a.fillRect(96*d(),56*d(),.04+.19*d(),.04+.13*d());let f=new _e(r);return f.colorSpace=B,f.anisotropy=4,new G({map:f,roughness:.83,metalness:0})}function Qt(e,t,n){let r=new A,i=e/2,a=t/2;return r.moveTo(-i+n,-a),r.lineTo(i-n,-a),r.quadraticCurveTo(i,-a,i,-a+n),r.lineTo(i,a-n),r.quadraticCurveTo(i,a,i-n,a),r.lineTo(-i+n,a),r.quadraticCurveTo(-i,a,-i,a-n),r.lineTo(-i,-a+n),r.quadraticCurveTo(-i,-a,-i+n,-a),r}function $t(e){for(let t of[-22.5,22.5]){let n=new re;n.absarc(t,2,12.95,0,Xt,!0),e.holes.push(n)}let t=new re;t.moveTo(-7,-3.5),t.lineTo(-7,7.5),t.lineTo(7,7.5),t.lineTo(7,-3.5),t.closePath(),e.holes.push(t)}function en(e,t){let n=new q;n.scale.setScalar(.001),e.add(n);let r=(e,t,n=0)=>new G({color:e,roughness:t,metalness:n}),i=r(2631473,.33),a=r(9210256,.24,.25),o=r(854800,.59),s=r(0xc3b7a3,.28,.84),c=r(2561554,.36,.15),l=r(0xf3edda,.46),u=r(0xe65a31,.48),d=t?28:56;function f(e,t,n,r,i,a){let o=new Y(t,n);return e.add(o),o.position.set(r,i,a),o}function p(e,t,n,r,i,a,o,s,c=0){return f(e,c?new qe(a,o,s,1,c):new me(a,o,s),t,n,r,i)}function m(e,t,n,r,i,a,o){return f(e,new Oe(a,o,5,d),t,n,r,i)}let h=Qt(108,69,3.1);$t(h),f(n,new E(h,{depth:12,bevelEnabled:!0,bevelSegments:2,bevelSize:.55,bevelThickness:.6,curveSegments:t?8:14}),a,0,0,-6);for(let e of[-54.3,54.3])p(n,i,e,0,0,.62,62,.72);for(let e of[-34.5,34.5])p(n,i,0,e,0,102,.6,.72);let g=[];for(let e of[-1,1]){let t=new q;t.name=e<0?`supply`:`takeup`,t.position.set(e*22.5,2,0),n.add(t),g.push(t);let r=(e,n,r)=>f(t,new Be(e,e,n,d).rotateX(qt/2),r,0,0,0);r(12.88,6,c),r(8.15,7.7,i),r(6.6,8.3,l),r(5.18,8.42,o);for(let e of[-1,1]){m(t,l,0,0,e*4.05,6.28,.55);for(let n=0;n<6;n++){let r=Xt*n/6;p(t,l,4.84*Jt(r),4.84*Yt(r),e*4.53,2.43,1.75,1.03,.22).rotation.z=r,p(t,n===0?u:a,8.48*Jt(r+.37),8.48*Yt(r+.37),e*3.23,1.63,.98,.44).rotation.z=r+.37}for(let n=0;n<4;n++)m(t,n%2?o:c,0,0,e*3.07,9.78+.8*n,.2)}}let _=new G({color:0xbad5fc,roughness:.12,transparent:!0,opacity:.105,depthWrite:!1});for(let e of[-1,1]){let r=new q;r.rotation.y=e<0?qt:0,n.add(r);let u=Qt(96,56,1.25);$t(u);let h=new oe(u,t?9:16),g=h.attributes.position;for(let e=0;e<g.count;e++)h.attributes.uv.setXY(e,.5+g.getX(e)/96,.5+g.getY(e)/56);f(r,h,Zt(e<0,t),0,0,6.72),p(r,o,0,2,2.6,14.1,11.1,1);for(let e of[-1,1]){p(r,c,e*5.2,2,4.6,3.59,10.96,.32);for(let t=0;t<5;t++)p(r,i,e*(4+t*.61),2,4.9,.26,11,.2);m(r,a,e*22.5,2,6.47,12.96,.39),m(r,i,e*22.5,2,5.2,12.6,.33);for(let t of[-1,1]){let n=e*49.76,a=t*29.84;m(r,i,n,a,6.6,2.07,.35),f(r,new Be(1.76,1.88,.5,14).rotateX(qt/2),s,n,a,6.76);for(let e of[0,qt/2])p(r,o,n,a,7.06,2.36,.44,.12).rotation.z=e+t*.31}for(let t of[-1,1])p(r,i,e*51.41,t*15,6.69,.55,23,.21);p(r,s,0,e*32.64,6.66,91,.38,.28);for(let t=0;t<8;t++)p(r,i,e*(40-t*1.4),-30.5,6.66,.56,2.85,.29)}for(let e=-2;e<=2;e++)p(r,l,2.16*e,2,5.63,.35,e?3.4:5.74,.44);p(r,_,0,2,6.04,13.92,10.74,.27);for(let e of[-1,1])f(r,new N(7.21,12.73,d),_,e*22.5,2,5.53)}return g}var{PI:tn,sin:nn,cos:rn,abs:an}=Math,on=2*tn;function sn(e,t){let n=new q;n.scale.setScalar(.001),e.add(n);let r=21347,i=()=>(r=Math.imul(r,48271)>>>0)/4294967296,a=document.createElement(`canvas`),o=a.getContext(`2d`);a.width=a.height=256,o.fillStyle=`#ccc`,o.fillRect(0,0,256,256);for(let e=0;e<32e3;e++)o.fillStyle=e%3?`#1e120c26`:`#ffffff65`,o.fillRect(256*i(),256*i(),2.3*i(),2.1*i());for(let e=0;e<82;e++){let e=256*i(),t=256*i();o.beginPath(),o.moveTo(e,t),o.lineTo(e+28*i(),t+(i()-.5)*16),o.lineWidth=.6,o.strokeStyle=`#4836215f`,o.stroke()}let s=new _e(a);s.wrapS=s.wrapT=j;let c=(e,t,n=.89)=>new G({color:e,roughness:t,metalness:n,map:s,roughnessMap:s,bumpMap:s,bumpScale:42e-6,side:2}),l=c(0xdcd9bf,.39),u=c(0x9a998e,.47,.86),d=c(2170401,.59,.63),f=c(1117714,.63,.54),p=t?64:112;function m(e,t,r=0,i=0){let a=e.attributes.position;for(let t=0;t<a.count;t++)e.attributes.uv.setXY(t,(a.getX(t)+.69*a.getZ(t))/15,(a.getY(t)+.25*a.getZ(t))/15);let o=new Y(e,t);o.position.z=r,o.rotation.z=i,n.add(o)}let h=e=>3.38+6.78*(1-X.smoothstep(an(e),.51,2.36));function g(e,t,n){let r=X.smoothstep(an(e),.43,1.06),i=X.lerp(12.37-.47*t*t,11.67*rn(e),r),a=X.lerp(14.86,11.67,r)*nn(e);return new Z(a+nn(e)*n,t*h(e),i+rn(e)*n)}let _=[[0,-.88,0],[0,.88,0],[0,.975,.18],[.2,1,-.04],[.92,1,-.04],[1,.96,-.12],[1,.91,.05],[1,.68,.12],[1,.36,.19],[1,0,.24],[1,-.36,.19],[1,-.68,.12],[1,-.91,.05],[1,-.96,-.12],[.92,-1,-.04],[.2,-1,-.04],[0,-.975,.18],[0,-.88,0]],v=new ae(1,1,p,_.length-1),y=v.attributes.position;for(let e=0;e<_.length;e++){let[t,n,r]=_[e];for(let i=0;i<=p;i++){let a=(i/p-.5)*on,o=new Z((9.46+r)*nn(a),.97*n*h(a),(9.46+r)*rn(a));o.lerp(g(a,n,r),t),y.setXYZ(i+e*(p+1),o.x,o.y,o.z)}}v.computeVertexNormals(),m(v,u);function b(e,n,r,i=0){let a=new W(e);m(new Ce(a,(t?2:4)*e.length,n,t?5:7),r,0,i)}for(let e of[-1,1]){let t=(t,n,r,i,a)=>Array.from({length:r},(o,s)=>g(e*X.lerp(t,n,s/(r-1)),i(s/(r-1)),a(s/(r-1))));for(let e of[-1,1]){b(t(.17,2.28,24,()=>e*.903,()=>.074),.29,l);let n=t=>e*.57*nn(t*tn*3.16+.2);b(t(.753,2.309,36,n,()=>.145),.92,d),b(t(.775,2.27,36,n,t=>.73+.24*e*rn(t*tn*3.16)),.43,l),b(t(.369,.827,8,t=>e*(.863-.478*t),()=>.074),.57,d),b(t(.38,.812,8,t=>e*(.86-.47*t),()=>.482),.24,l)}for(let t of[.807,1.352,1.913]){let n=g(e*t,0,.6);m(new pe(t<1.5?1.31:.87).scale(.7,1.27,.39).rotateY(t*e).translate(n.x,n.y,n.z),l)}}m(new V([[0,12.33],[8.95,12.33],[9.54,12.56],[9.46,12.91],[9.23,13.07],[8.78,13.12],[8.46,12.81],[0,12.81]].map(([e,t])=>new J(e,t)),p).rotateX(tn/2),f);for(let[e,n,r]of[[9.34,.27,u],[8.98,.406,l],[8.56,.171,d]])m(new Oe(e,n,t?7:12,p),r,13.04);function x(e,n,r){let i=e=>new W(e.map(([e,t])=>new Z(e,t,0))),a=i(e),o=i(n),s=t?15:32,c=[[-.01,-.36],[0,-.17],[.038,.017],[.117,.076],[.283,.14],[.5,.165],[.717,.14],[.883,.076],[.962,.017],[1,-.17],[1.01,-.36]],u=new ae(1,1,s,c.length-1);for(let e=0;e<=s;e++){let t=e/s,n=a.getPointAt(t),r=o.getPointAt(t),i=13+.65*Math.sin(tn*(.03+.965*t))-.54*X.smoothstep(t,.76,1),l=X.smoothstep(t,0,.07);for(let t=0;t<c.length;t++){let[a,o]=c[t];u.attributes.position.setXYZ(t*(s+1)+e,X.lerp(n.x,r.x,a),X.lerp(n.y,r.y,a),i+o-.32*(1-l))}}u.computeVertexNormals(),m(u,l,0,r)}for(let e=0;e<3;e++){let t=-e*on/3;x([[-3.63,4.38],[-2.15,3.98],[-.83,3.19],[.31,2.08],[1.14,.6],[1.45,-.58]],[[-3.85,2.49],[-2.76,2.24],[-1.78,1.71],[-1.06,1.12],[-.56,.31],[-.16,-.58]],t),x([[.4,3.19],[2.65,3.36],[4.74,2.67],[6.26,1.09],[6.83,-.93],[6.61,-3.12]],[[1.45,1.69],[2.84,1.72],[4.22,1.09],[5.49,-.13],[6.12,-1.47],[6.52,-3.05]],t);for(let e of[-1,1])b(Array.from({length:23},(t,n)=>{let r=n/22,i=r*9.425;return new Z(-2.44+8.74*r,5.93-8*(r-.35)**2+e*.66*nn(i),12.76+.41*nn(tn*r)+.25*e*rn(i)*nn(tn*r))}),.209,l,t);b(Array.from({length:11},(e,t)=>{let n=t/10;return new Z(-.25+3.03*n,5.59+1.4*nn(n*tn),12.69+.66*nn(tn*n))}),.213,u,t)}}function cn(e,t,n){if(n)return{open:0,disc:1};if(t)return{open:0,disc:0};let r=e%14,i=(e,t,n,i)=>X.smootherstep(r,e,t)*(1-X.smootherstep(r,n,i));return{open:i(3.2,5.75,10,12.95),disc:i(4.79,6.37,9.42,10.96)}}function ln(e,t){let n=new q;e.add(n);let r=new V([[.004,-.003],[.056,-.003],[.136,-.003],[.137,-.002],[.137,.002],[.136,.003],[.133,.003],[.131,.0016],[.067,.0016],[.061,.0024],[.056,.0024],[.004,.0024],[.004,-.003]].map(([e,t])=>new J(e,t)),t?64:112);r.rotateX(Math.PI/2);let i=new se({uniforms:{phase:{value:0},sheen:{value:new K}},vertexShader:`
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
   }`,toneMapped:!1});n.add(new Y(r,i));let a=document.createElement(`canvas`),o=a.getContext(`2d`);a.width=a.height=512;let s=new _e(a);s.colorSpace=B;let c=new Y(new N(.004,.059,80),new Ie({map:s,toneMapped:!1}));c.position.z=.0029,n.add(c);let l=new Y(new le(.0053,16,10),new G({color:0xffbc76,metalness:.8,roughness:.26}));l.position.z=.003,n.add(l);let u;function d(e,t,r){if(u&&(u.visible=!!r),r){if(!u){let e=document.createElement(`canvas`);e.width=e.height=512;let t=new _e(e);t.colorSpace=B,u=new Y(new N(.068,.131,80),new Ie({map:t,transparent:!0,depthWrite:!1,toneMapped:!1})),u.position.z=.0022,n.add(u)}let e=u.material.map,i=e.image.getContext(`2d`);i.setTransform(1.42,0,0,1.42,256,256),i.clearRect(-181,-181,362,362),p(i,t,r),e.needsUpdate=!0}if(n.visible=!!e,o.clearRect(0,0,512,512),e){let n=_[t];i.uniforms.sheen.value.set(n.base);let r=o.createLinearGradient(51,64,412,501);r.addColorStop(0,n.light),r.addColorStop(.4,n.base),r.addColorStop(1,n.edge),o.fillStyle=r,o.fillRect(0,0,512,512),o.strokeStyle=n.line,o.lineWidth=3;for(let e of[241,234,50])o.beginPath(),o.arc(256,256,e,0,Math.PI*2),o.stroke();o.fillStyle=`#24111a`,o.textAlign=`center`,o.direction=`inherit`,o.font=`800 79px "Manrope Variable", Arial, sans-serif`,o.fillText(e,256,178,382),o.font=`bold 34px monospace`,o.fillText(`CM   •   001   /   A`,256,361,362)}s.needsUpdate=!0}function f(e,t,r=!1){n.visible=t>.001,n.visible&&(n.scale.setScalar(t*(r?.77:.86)),i.uniforms.phase.value=e*1.41,n.position.set(r?.197:.194,.004*Math.sin(e*1.3),r?.138:.114),n.rotation.set(.115*Math.cos(e),-.16+.18*Math.sin(e),.31*Math.sin(e*.71)-.09))}return f(0,0),{print:d,pose:f}}function un(e,t,n,r){let i=e=>new Ie({color:e,toneMapped:!1}),a=(t,n,r,i,a)=>{let o=new Y(new qe(t,n,r,2,.014),a);o.position.z=i,e.add(o)};a(.769,.413,.104,-.022,new G({color:1972770,roughness:.29,metalness:.64}));let o=i(0xff754f);a(.755,.399,.034,.027,o),a(.748,.392,.032,.035,i(1314325));let s=document.createElement(`canvas`),c=s.getContext(`2d`);s.width=1536,s.height=768;let l=document.documentElement.dir===`rtl`;function u(e,t,n,r,i){c.fillStyle=r,c.font=`800 `+n+`px "Manrope Variable", Arial, sans-serif`;let a=Math.min(1,i/c.measureText(e).width);c.save(),c.translate(l?80+i:80,t),c.scale(a,Math.max(a,.8)),c.fillText(e,0,0),c.restore()}function d(e,n){let r=_[n];o.color.set(r.edge);let i=c.createRadialGradient(1275,388,10,1275,388,742);i.addColorStop(0,e?r.light:`#ed4914`),i.addColorStop(.24,e?r.edge:`#7b2027`),i.addColorStop(.59,e?r.wash:`#360f22`),i.addColorStop(1,`#140e15`),c.fillStyle=i,c.fillRect(0,0,1536,768),c.direction=l?`rtl`:`ltr`,c.textAlign=l?`right`:`left`,e?(u(t.badge.toUpperCase()+`   /   `+t.proof.toUpperCase(),78,47,r.light,832),u(e,224,132,`#fff6df`,832)):(u(t.sponsor.toUpperCase(),91,70,r.light,832),u(t.brand3d,243,125,`#fff6df`,791)),c.direction=`ltr`,c.textAlign=`left`,c.fillStyle=r.base,c.font=`800 216px "Manrope Variable", Arial, sans-serif`,c.fillText(`€50K+`,70,467,822),c.beginPath(),c.roundRect(75,538,827,157,79),c.fillStyle=r.base,c.fill(),c.direction=l?`rtl`:`ltr`,c.textAlign=l?`right`:`left`,c.translate(48,0),u(t.pitch,648,94,`#1c1120`,598),c.translate(-48,0),c.strokeStyle=`#1c1120`,c.lineWidth=15,c.beginPath(),c.moveTo(781,650),c.lineTo(847,584),c.lineTo(779,584),c.moveTo(847,584),c.lineTo(847,651),c.stroke()}d(``,`copper`);let f=new _e(s);f.colorSpace=B,f.anisotropy=n?2:6;let p=new Ie({map:f,toneMapped:!1}),m={value:-1};r||(p.onBeforeCompile=e=>{e.uniforms.sweep=m,e.fragmentShader=`uniform float sweep;
`+e.fragmentShader.replace(`#include <map_fragment>`,`
   #include <map_fragment>
   vec2 px=vMapUv*vec2(1536.,768.);
   vec2 rim=vec2(px.x-clamp(px.x,154.,823.),px.y-151.5);
   float band=1.-smoothstep(0.,95.,abs(px.x+.38*px.y-sweep));
   if(length(rim)<77.)diffuseColor.rgb*=1.+vec3(.18,.51,.69)*band;
  `)});let h=new Y(new ae(.732,.366),p);h.position.z=.052,e.add(h);let g=new se({toneMapped:!1,vertexShader:`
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
   }`}),v=new te(new Oe(.098,.0049,n?6:10,n?48:80),g,21),y=new Ge,b=-1;function x(e){if(e!==b){for(let t=0;t<21;t++){let n=t/20-.5,r=X.smoothstep(e,.23*(n+.5),.77+.23*(n+.5)),i=t*Math.PI*2/21,a=.052*r;y.position.set(Math.cos(i)*a,Math.sin(i)*a,.181*n*(1-r)),y.rotation.set(n*.95*(1-r),n*2.7*(1-r),n*3*(1-r)+i*r),y.scale.setScalar(X.lerp(.91+.14*Math.cos(n*6.28),1.025,r)),y.updateMatrix(),v.setMatrixAt(t,y.matrix),b<0&&v.setColorAt(t,new K(t%4==0?0xfff9ea:0xffac55))}v.instanceMatrix.needsUpdate=!0,b=e}}v.boundingSphere=new M(new Z,.235),v.position.set(.203,0,.159),e.add(v);let S=g.clone();S.defines={SOLAR_CORE:1};let C=new Y(new le(.056,n?20:36,n?12:24),S);v.add(C);let w=document.createElement(`canvas`);w.width=320,w.height=220;let T=w.getContext(`2d`);T.shadowColor=`#fff`,T.shadowBlur=28,T.fillStyle=`#fff`,T.fillRect(57,55,206,110);let E=new _e(w);E.colorSpace=B;let D=new Y(new ae(1.19,.82),new Ie({map:E,color:0xff521f,transparent:!0,opacity:.57,depthWrite:!1,blending:2}));D.layers.set(1),D.position.z=-.064,D.raycast=()=>{},e.add(D);let O=new Z,k,A=0,j;function N(){m.value=A%5.8*780-150;let{open:t,disc:i}=cn(A,r,!!j?.name);if(v.visible){x(t);let e=1-t;v.rotation.set((.35+.38*Math.sin(A*.91))*e,(.98+.43*Math.cos(A*.8))*e,-.62+A*.34),v.position.y=.009*Math.sin(A*1.1)*e,v.position.x=.203+.01*t,v.position.z=.159-.072*t,v.scale.setScalar(.655+.184*t),C.visible=i<.92,C.scale.setScalar(1-.99*i)}i>0&&!k&&(k=ln(e,n),k.print(`CM`,`copper`)),k?.pose(A,i,v.visible),D.material.opacity=.56+.065*Math.sin(A*1.42)+.08*t}N();function P(t,n){r||(e.getWorldPosition(O).project(n),O.z<0||O.z>1||Math.abs(O.x)>1.65||Math.abs(O.y)>1.45||(A+=t,N()))}function F(t){if(t?.name===j?.name&&t?.ink===j?.ink&&t?.cut===j?.cut)return;j=t;let{name:r,ink:i}=t??{name:``,ink:`copper`};d(r,i),f.needsUpdate=!0,D.material.color.set(_[i].edge),v.visible=!r,r&&(k??=ln(e,n)),k?.print(r||`CM`,i,t?.cut),N()}return{animate:P,print:F,proof:()=>j}}function dn(e,t){let{mesh:n,pivot:r,panel:i,disc:a,ring:o,curve:s}=kt(t),c=Math.PI*.5,l=Math.PI*2,u=(e,t,n=0)=>new G({color:e,roughness:t,metalness:n}),d=u(1644828,.39,.39);u(1052692,.89);let f=u(394761,.54),p=u(0x9a9896,.29,.7),m=u(3355191,.37,.45),h=u(0xad1212,.46),g=u(0xd0a157,.38,.55),_=u(526091,.45),v=r(e),y=r(v),b=r(y,0,.448),x=r(b,0,.41),S=r(x,-.054,-.009,.005),C=r(S);function w(e,n,r,i){let a=document.createElement(`canvas`);a.width=a.height=32;let o=a.getContext(`2d`);o.fillStyle=`#25262b`,o.fillRect(0,0,32,32);for(let e of[-1,1])for(let t=-1;t<=1;t++){o.beginPath(),o.moveTo(t*32,0),o.lineTo((t+e)*32,32);for(let[e,t]of[[8,`#676866`],[5,`#c7c7c9`],[2,`#eeefef`]])o.lineWidth=e,o.strokeStyle=t,o.stroke()}let s=new _e(a);s.wrapS=s.wrapT=j,s.repeat.set(e,n),s.anisotropy=t?1:4;let c=u(r,i,.12);return c.map=s,t||(c.bumpMap=s,c.bumpScale=23e-5),c}let T=w(86,28,5461083,.49),E=w(23,180,2105380,.87),D=document.createElement(`canvas`);D.width=512,D.height=128;let O=D.getContext(`2d`);O.font=`900 117px Arial,sans-serif`,O.fillStyle=`#f9f4e7`,O.textAlign=`center`,O.fillText(`RØDE`,256,105);let k=new _e(D);k.colorSpace=B,k.anisotropy=4;let A=new G({map:k,roughness:.72,alphaTest:.47});i(e,d,0,-.0215,-.047,.048,.015,.099,.004),i(e,_,0,-.0285,-.061,.046,.002,.071),i(e,d,0,-.0635,-.025,.044,.086,.013,.004),i(e,d,0,-.103,-.045,.044,.01,.065,.003),a(e,p,0,-.105,-.061,.0044,.064),a(e,f,0,-.058,-.061,.018,.007),a(e,m,0,-.069,-.061,.012,.016,.018),a(e,d,0,-.135,-.061,.008,.019),a(e,p,0,-.136,-.061,.003,.069).rotation.z=c;for(let t of[-1,1])a(e,_,t*.034,-.136,-.061,.0045,.005).rotation.z=c;a(e,d,0,-.002,0,.027,.035,.017),a(e,m,0,-.011,0,.028,.002);function M(e,t,n,r){a(e,d,t,n,0,r,.05).rotation.x=c;for(let i of[-1,1])a(e,f,t,n,i*.025,r*.91,.0036).rotation.x=c,o(e,m,t,n,i*.027,r*.81,85e-5),a(e,p,t,n,i*.0275,r*.25,.0034).rotation.x=c,a(e,_,t,n,i*.029,r*.108,.001).rotation.x=c}function N(e,t,r){let a=r?.047:.046,o=r?.331:t-.041;M(e,0,0,.0325);for(let n of[-1,1])i(e,d,n*.013,t/2,0,.012,t-.012,.028,.003);i(e,E,0,(a+o)/2,0,.049,o-a,.043,.008),i(e,_,-.0237,(a+o)/2,-.003,.002,o-a-.006,.003);for(let t of[a,o])i(e,d,0,t,0,.05,.009,.044,.004),i(e,m,0,t+.004,0,.05,.0014,.044);let s=n(e,new ae(.091,.027),A,0,r?.26:.307,.02175);s.rotation.z=r?-c:c;for(let t of r?[.076,.267,.322]:[.066,.252,.382])i(e,f,.023,t,.006,.015,.013,.031,.003),i(e,m,.029,t,.014,.013,.011,.014,.003),i(e,f,.031,t,.014,.002,.005,.015)}N(y,.448,!1),N(b,.41,!0),M(x,0,0,.026),a(x,p,-.029,-.004,0,.008,.056).rotation.z=c,a(x,f,-.049,-.004,.003,.013,.016).rotation.z=c,C.rotation.z=1.48;let P=r(C,0,.098,0);a(P,d,0,-.025,0,.026,.13,.0255),a(P,m,0,-.085,0,.0265,.006),a(P,_,0,-.076,0,.0262,.002),a(P,_,0,.051,0,.0235,.077),a(P,T,0,.053,0,.0258,.072),a(P,m,0,.09,0,.0255,.005,.022),a(P,T,0,.0924,0,.0218,.0016),a(P,d,0,.0165,0,.0266,.0045);for(let e of[-.025,.025])i(P,d,e,.054,0,.0018,.072,.003);a(P,g,0,.002,.0255,.0029,.0017).rotation.x=c;for(let e of[-.066,-.018])o(P,_,0,e,0,.028,.0035).rotation.x=c,o(P,d,0,e,0,.058,.0023).rotation.x=c;for(let e=0;e<8;e++){let t=e/8*l,n=Math.sin(t),r=Math.cos(t);a(P,d,.058*n,-.042,.058*r,.0017,.057);for(let e of[-1,1]){let i=t+e*.49;s(P,f,[[n*.058,-.067,r*.058],[Math.sin(i)*.029,-.042,Math.cos(i)*.029],[n*.058,-.016,r*.058]],.00124,!0)}}s(P,d,[[0,-.05,-.058],[0,-.08,-.061],[0,-.098,-.047],[0,-.098,0]],.005);for(let e of[-1,1])s(P,d,[[.045*e,-.067,-.036],[.036*e,-.094,-.028],[0,-.098,-.023]],.0033);a(P,m,0,-.096,0,.014,.016),a(P,d,0,-.124,0,.0105,.047),a(P,p,0,-.113,0,.0108,.004),a(P,f,0,-.149,0,.0108,.024,.008);for(let e=0;e<4;e++)a(P,d,0,-.143-.004*e,0,.0106-65e-5*e,.0014);let F=w(115,115,1381660,.97);Object.assign(F,{transparent:!0,opacity:.76,depthWrite:!1,side:2});let I=r(P,0,.045,.128);o(I,d,0,0,0,.078,.0035),o(I,_,0,0,.001,.074,.0018),n(I,new je(.076,t?36:72),F),s(P,d,[[0,-.043,.058],[0,-.055,.071],[0,-.055,.11],[0,-.049,.128],[0,-.031,.128]],.0035),i(I,d,0,-.077,0,.021,.013,.014,.003),a(I,m,0,-.09,0,.0078,.015);let L=At(e,h,.0039,t,[[e,.003,.01,.019],[e,.024,.013,.022],[y,.029,.066,.014],[y,.029,.252,.014],[y,.029,.382,.014],[y,.037,.433,.015],[y,.034,.466,.016],[b,.034,.012,.014],[b,.029,.076,.014],[b,.029,.267,.014],[b,.029,.322,.014],[b,.034,.393,.012],[x,-.018,.034,.017],[P,.014,-.186,.003],[P,0,-.179,0],[P,0,-.154,0]]),R=-1;function z(e){if(e===R)return;R=e,v.rotation.y=.087+.57*e,y.rotation.z=-.348+.245*e;let t=1.135+.174*e;b.rotation.z=t-y.rotation.z,x.rotation.z=-t,S.rotation.y=-1.047-.19*e,S.rotation.x=.033-.12*e,L.update()}return z(0),{pose:z,moving:[v,y,b,x,S,L.wire],head:P}}function fn(e,t){let{panel:n,disc:r,pivot:i,mesh:a}=kt(t),o=i(e);o.scale.setScalar(.001);let s=new G({color:0xe9e9ee,roughness:.245}),c=new G({color:0xc2c3c7,roughness:.41}),l=new G({color:0x9ea0a6,roughness:.28,metalness:.65}),u=new G({color:5132371,roughness:.54}),d=new G({color:723982,roughness:.59}),f=new G({color:8488578,emissive:3599992,emissiveIntensity:0}),p=(e,n,r,i,o,s,c,l)=>{let u=a(e,new le(1,t?13:24,t?9:16),n,r,i,o);return u.scale.set(s,c,l),u};function m(e,n){let r=t?28:56,i=[],o=[],c=[],l=e=>Math.sign(e)*Math.abs(e)**.77;for(let[e,[t,a,s]]of n.entries())for(let u=0;u<r;u++){let d=2*Math.PI*u/r;i.push(t*l(Math.cos(d)),s,a*l(Math.sin(d))),o.push(u/r,e/n.length);let f=r*e+u,p=r*e+(u+1)%r;e&&c.push(f-r,f,p,p,p-r,f-r)}let u=new ze;u.setAttribute(`position`,new R(i,3)),u.setAttribute(`uv`,new R(o,2)),u.setIndex(c),u.computeVertexNormals(),a(e,u,s)}m(o,[[0,0,-16],[18,6,-16],[23,8,-15.8],[26.8,9.3,-14.5],[29,10.38,-12],[30.1,10.99,-8],[30.3,11.3,-1],[30.25,11.2,9],[30,11,10],[28,9.7,10],[27,9.2,8],[0,0,7]]);let h=i(o,0,10,-11.45),g=i(h,0,-10,11.45);m(g,[[0,0,23.5],[17,5.75,23.5],[22,7.85,22.9],[25,8.88,20.78],[27.2,9.3,18.3],[27.7,9.45,12.5],[27.9,9.7,10.3],[29.8,11,10.3],[30.12,11.16,11],[29.92,10.99,17.4],[29,10.75,21],[26.4,9.38,24],[23,8.14,25.25],[19,6,25.82],[12,4,26],[0,0,26]]);for(let e of[-1,1]){let n=new le(1,t?14:28,t?6:14,0,2*Math.PI,0,Math.PI/2);n.scale(11.9,10.96,9.13),n.scale(-1,1,1);let r=n.attributes.normal;for(let e=0;e<r.count;e++)r.setXYZ(e,-r.getX(e),-r.getY(e),-r.getZ(e));a(g,n,c,e*13.3,11.8,0)}p(g,s,0,17.4,0,2.1,5.6,8.7),n(o,l,0,9,-11.18,24,3.8,.87,.38),r(o,l,0,10,-11.45,1.1,24).rotation.z=Math.PI/2,p(o,c,0,8.2,0,29,1.93,10.2),p(o,u,0,9.25,11,9,.67,.34),p(o,f,0,1.7,11.26,.78,.78,.17),n(o,l,0,-15.9,0,10,.39,3.64,.17),n(o,d,0,-16.081,0,8.3,.16,2.52);let _=[];for(let e of[-1,1]){let t=i(o,13.3*e,9.3,-.25);_.push(t),p(o,u,e*13.4,9.76,0,11,.59,8.5),p(t,s,0,4,.5,8,7.36,8.1).rotation.z=-.49*e,p(t,s,e*3,-1,4,3.8,6,3.87),p(t,c,-6.8*e,3,-.45,4.7,4.8,5.6),p(t,d,-10*e,3,-.5,1.65,2.8,3.3),p(t,d,-e,10.9,1,1.24,.52,3).rotation.y=-.44*e,p(t,d,3.7*e,3.5,7.62,1.15,2.57,.54).rotation.z=-.43*e,p(t,l,-3.3*e,5.4,7.9,.8,.86,.27)}return{moving:[h,..._],pose:e=>{h.rotation.x=-1.87*e,f.emissiveIntensity=2.2*e;for(let[t,n]of _.entries()){let r=X.smoothstep(e,.7+.04*t,1);n.rotation.z=(t?1:-1)*r*.16,n.position.y=9.3+.64*r}}}}function pn(e,t,n){let r=t===`ath`,i=r?.074:.133,a=r?1.078:1,o=new q;o.scale.setScalar(.001),e.add(o);let s=(e,t,n=0)=>new G({color:e,roughness:t,metalness:n}),c=s(r?1908003:2237224,r?.32:.58),l=s(1381658,.86),u=s(r?2368297:1908001,r?.43:.7),d=s(3289399,.52),f=s(592141,.63),p=s(r?0xb5b0a7:6645105,.34,.61),m=s(4473673,.29,.26);function h(e,t,n,r=0,i=0,a=0){let o=new Y(t,n);return o.position.set(r,i,a),e.add(o),o}function g(e,t,r,i=n?7:14){let a=new W(e.map(e=>new Z(...e)));h(o,new Ce(a,i,t,n?4:6,!1),r)}function _(e,t,r,i,a,s){h(o,new Be(i,i,a,n?9:16),s,e,t,r).rotation.z=Math.PI/2}let v=41.45*a*(n?Math.cos(Math.PI/38):1)-37.5;function y(e,t,r,i,a=!1){let s=n?17:36,c=e.length,l=[],u=[],d=[];for(let n=0;n<=s;n++){let r=(2*n/s-1)*i,o=Math.sin(r),f=Math.cos(r),p=a?.35+.65*Math.sqrt(Math.max(0,1-(r/i)**4)):1;for(let r=0;r<c;r++){let[i,a]=e[r],m=t+i*p;if(l.push(m*o,v+a*p-9*f,-56-(m+5)*f),u.push(n/s,r/c),n===s)continue;let h=n*c+r,g=n*c+(r+1)%c;d.push(h,g,h+c,g,g+c,h+c)}}for(let e of[0,s*c])for(let t=1;t<c-1;t++)e?d.push(e,e+t,e+t+1):d.push(0,t+1,t);let f=new ze;f.setAttribute(`position`,new R(l,3)),f.setAttribute(`uv`,new R(u,2)),f.setIndex(d),f.computeVertexNormals(),h(o,f,r)}let b=r?61:59,x=r?14:11;if(y([[3,-x+2],[3,x-2],[2,x],[0,x],[-2,x-2],[-2,2-x],[0,-x],[2,-x]],b,c,Math.PI/2),y([[1,-x+1],[1,x-1],[-1,x],[-5,x-1],[-8,x-5],[-9,0],[-8,5-x],[-5,1-x],[-1,-x]],b-2,u,r?1.24:1.04,!0),!n)for(let e of[-1,1])g(Array.from({length:15},(t,n)=>{let r=(n-7)*.208;return[(b+2.7)*Math.sin(r),v-9*Math.cos(r)+e*(x-2),-56-(b+7.7)*Math.cos(r)]}),.49,d,34);for(let e of[-1,1]){let t=new q;t.position.set(35*e,v,-2),t.rotation.y=(e<0?Math.PI:0)-e*i,o.add(t);function s(e,r,i=!1){let o=new V(e.map(([e,t])=>new J(e,t-35)),n?19:40);if(o.rotateZ(-Math.PI/2),i&&!n){let e=o.getAttribute(`position`);for(let t=0;t<e.count;t++){let n=e.getY(t),r=e.getZ(t),i=Math.atan2(n,r),a=.5+.5*Math.sin(16*i+Math.sin(7*i)+.11*e.getX(t)),o=1-.009*a**4*Math.cos(i)**2;e.setXYZ(t,e.getX(t)+.33*a,n*o,r*o)}}o.scale(1,a,1),h(t,o,r)}if(s([[0,25],[27,25],[30,27]],l),s(n?[[22,27],[21,11],[24,6],[32,5],[39,8],[41,14],[41,21],[38,27],[22,27]]:[[22,27],[21,23],[20,15],[21,10],[24,6],[28,4.7],[33,4.9],[37,6],[40,9],[41,13],[41,20],[40,24],[38,27],[22,27]],u,!0),s([[40,21],[41.45,22],[41.2,23],[40,23.5]],d),s([[38,25],[39,26],[39,29],[37,30]],f),s(r?[[36,29],[38,30],[38,32],[35,34],[34,42],[32,45],[28,46],[0,46]]:[[36,29],[38,30],[38,36],[37,39],[34,42],[28,44],[0,44]],c),r?(s([[33,42],[34,43],[33,45],[31,46],[29.5,46],[29,45]],p),s([[29,45],[29.6,46.6],[27,49],[19,51.4],[0,51.4]],c),s([[23,50],[23,51],[22.6,51.3],[22.1,51]],m)):(s([[26,43],[27,44],[26,45],[24,45],[24,44]],f),s([[20,44],[20,46],[18,47],[0,47]],c)),h(o,new me(4,r?16:12,27),m,e*(b-.6),v,-48),h(o,new me(7,r?23:18,13),f,e*b,v,-56),r){for(let t of[-1,1])g([[61*e,v,-36],[59*e,v+t*21,-30],[48*e,v+t*34,-19],[37*e,v+t*38,-3]],3.2,c),_(38*e,v+t*36,-4,4.9,12,m),_(44*e,v+t*36,-4,2.4,1.3,p);g([[59*e,v-8,-53],[52*e,v-12,-48],[46*e,v-10,-50],[41*e,v-8,-36]],1.18,f)}else g([[59*e,v,-43],[60*e,v,-27],[58*e,v,-6],[49*e,v,0]],5,c),_(53*e,v,0,13.3,16,c),_(61*e,v,0,9.3,1.2,m),_(62*e,v,0,7.7,1.3,c),g([[57*e,v-7,-50],[61*e,v-13,-34],[50*e,v-18,-18],[43*e,v-14,-28]],1.5,f);if(_(b*e,v,-56,3,8.5,m),!n)for(let t=0;t<4;t++)_((b+2)*e,v,-48+t*4,1.1,1,f)}let S=r?-47:-46,C=r?-10:-9,w=r?49:51;function T(e,t,r,i){h(o,new Be(t,t,r,n?10:16),i,S,C,w-e).rotation.x=Math.PI/2}if(g([[-37,C,25],[-41,C,31],[S,C,35],[S,C,39]],4.8,c),T(13,5.25,14,c),T(6,4.35,2,p),T(3,3.8,6,f),r)T(.25,2.35,.8,m);else for(let e=0;e<3;e++)T(1.7+e*1.35,4,.65,c)}function mn(e,t){let n=new q;n.scale.setScalar(.001),n.position.y=-.025,e.add(n);let r=new G({color:2368810,roughness:.5}),i=new G({color:1513500,roughness:.84}),a=new G({color:460811,roughness:.62}),o=new G({color:8882058,metalness:.65,roughness:.29}),s=(e,t,r=0,i=0,a=0)=>{let o=new Y(e,t);return o.position.set(r,i,a),n.add(o),o},c=[[-60,1,3,5,0],[-58,1,18,16,0],[-53,1,27,19,0],[-37,0,30,26,2],[-16,0,30,35,7],[9,-1,31,45,13],[26,-1,31,44,12],[43,-2,28,34,8],[55,-4,20,19,3],[60,-5,2,7,0]],l=new W(c.map(([e,t,n])=>new Z(t,n,e)),!1,`catmullrom`),u=new W(c.map(([e,,,t,n])=>new Z(t,n,e)),!1,`catmullrom`);function d(e,t){let n=l.getPoint(e),r=u.getPoint(e),i=n.x+t*n.y,a=5+(r.x-5)*(1-.32*t**4-.156*t-.088*t*t);return new Z(i,a,n.z)}function f(e,n){let r=t?12:26,i=t?28:52,a=[],o=[];for(let e=0;e<=i;e++)for(let t=0;t<=r;t++){let s=e*(r+1)+t;a.push(n(e/i,t/r)),e<i&&t<r&&o.push(s,s+r+1,s+1,s+1,s+r+1,s+r+2)}let c=new ze().setFromPoints(a);return c.setIndex(o),c.setAttribute(`uv`,new Te(new Float32Array(a.length*2),2)),c.computeVertexNormals(),s(c,e)}f(a,(e,t)=>d(e,t*2-1).add(new Z(0,-1.7,0))),f(r,(e,t)=>d(.445+.555*e,t*2-1));for(let e of[-1,1])f(r,(t,n)=>d(.436*t,e<0?n*.977-1:.023+n*.977)),f(i,(t,n)=>{let r=d(t,e),i=e<0?1-n:n,a=e<0?u.getPoint(t).y:0;return r.x+=e*(a*i**5+1.6*Math.sin(i*Math.PI*2)),r.y=r.y*(1-i)+2*i,r});f(a,(e,t)=>{let n=d(e,1-t*2);return n.y=1.98,n.x-=t*u.getPoint(e).y,n});for(let e of[0,1])f(i,(t,n)=>{let r=d(e,e?1-2*n:2*n-1);return r.y=2+t*(r.y-2),r});function p(e,t,r,a,s,c=!1){let l=new q;n.add(l),l.position.set(e,t,r),c&&(l.rotation.y=Math.PI/2);let u=new Y(new Be(a,a,s,32),o);u.rotation.z=Math.PI/2,l.add(u);for(let e=0;e<28;e++){let t=e*Math.PI/14,n=new Y(new me(s-.5,.48,.68),i);n.position.set(0,Math.sin(t)*a,Math.cos(t)*a),n.rotation.x=-t,l.add(n)}}s(new qe(11,7,23,2,3),a,0,24,-33).rotation.x=-.37,p(0,26,-32,7.3,8),p(-31,20,-17,5.3,19,!0),s(new qe(8,3,7,2,1.4),a,0,36,-13).rotation.x=-.35;for(let e of[-19,-5])s(new qe(4,4,12,2,1.5),a,-30,12,e);s(new qe(12,2,11,2,1),r,-36,3,9);for(let e=0;e<8;e++){let t=[];for(let n=0;n<=12;n++){let r=d(.45+n*.019+e*.012,-1),i=.15+e*.075,a=u.getPoint(.45+n*.019+e*.012).y;r.x-=a*i**5+1.6*Math.sin(i*Math.PI*2)+.08,r.y=r.y*(1-i)+2*i,t.push(r)}s(new Ce(new W(t),14,.38,4,!1),r)}}var hn=[`esc F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 ◇ ▣`,`± 1 2 3 4 5 6 7 8 9 0 - = ⌫:2`,`tab:1.5 Q W E R T Y U I O P [ ] ↵:1.5`,`caps:1.8 A S D F G H J K L : ; enter:2.2`,`shift:2.3 Z X C V B N M , . / shift:2.7`,`fn ctrl alt ⌘:1.3 _:4.4 ⌘:1.3 alt ← ↑ ↓ →`],gn=[`del end pg↑ pg↓`,`num / × −`,`7 8 9 +`,`4 5 6 =`,`1 2 3 ↵`,`0:2 . ↲`];function _n(e,t,n){let r=[],i=t?.28:.424,a=t?.103:.129,o=i/(t?15:19.25),s=a/6,c=t?.0034:.009,l=t?.008:.013,u=document.createElement(`canvas`);u.width=n?1024:2048,u.height=Math.round(u.width*a/i);let d=u.width/i,f=u.getContext(`2d`);f.textBaseline=`middle`,f.textAlign=`center`;let p=new _e(u);p.colorSpace=B,p.anisotropy=n?2:6;let m=new G({map:p,roughness:.48,metalness:.07,emissiveMap:p,emissive:0xffffff,emissiveIntensity:t?.19:.45}),h=[],g=new q;e.add(g);let _=(e,n,u,p,_,v)=>{let y=p*o,b=s,x=t?.0016:.0012,S=e===`_`,C=(n+i/2)*d,w=(u+a/2)*d,T=12+208*(.5+.5*Math.sin(13*n+.2*_));f.fillStyle=t?`#17161b`:`hsl(`+T+` 83% 56%)`,f.fillRect(C-y*d/2-1,w-b*d/2-1,y*d+2,b*d+2),f.fillStyle=S&&!t?`#bc1e15`:!t&&v===0&&_===0?`#ab1c1a`:t?`#131317`:`#17171b`;let E=(t?5e-4:.00135)*d;f.beginPath(),f.roundRect(C-y*d/2+E,w-b*d/2+E,y*d-2*E,b*d-2*E,d*.0018),f.fill(),f.fillStyle=t?`#d7d4ce`:`#f6efe5`,f.font=`600 `+Math.round(d*(e.length===1?.0053:.0037))+`px sans-serif`,S||f.fillText(e,C,w,y*d*.72);let D=new qe(y-x,c,b-x,1,t?.0013:.0023),O=D.getAttribute(`position`),k=D.getAttribute(`uv`);for(let e=0;e<O.count;e++){let r=t?1:1-.09*(O.getY(e)/c+.5),o=O.getX(e),s=O.getZ(e);k.setXY(e,.5+(n+o*r)/i,.5-(u+s*r)/a);let l=Math.max(0,1-(o*o+s*s)*12e3);O.getY(e)>0&&O.setY(e,O.getY(e)-l*38e-5)}if(D.computeVertexNormals(),D.translate(n,l+c*.5,u),!t&&n<o*5.45&&_===3&&v>=1&&v<=8){let e=new Y(D,m);e.userData.note=r.length,g.add(e),r.push(e)}else h.push(D)};return hn.forEach((e,n)=>{let r=-i*.5,a=e=>e.split(` `).forEach((e,t)=>{let[i,a]=e===`:`?[`:`,`1`]:e.split(`:`),c=Number(a||1);_(i,r+o*c*.5,(n-2.5)*s,c,n,t),r+=o*c});a(e),t||(r=-i*.5+15.25*o,a(gn[n]))}),g.add(new Y(Ke(h),m)),h.forEach(e=>e.dispose()),r}function vn(e){let t=new G({color:723727,roughness:.43,metalness:.1,envMapIntensity:.22});return t.onBeforeCompile=t=>{t.uniforms.benchLight={value:e},t.vertexShader=`varying vec3 bench;
`+t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
bench=position;`),t.fragmentShader=`
   varying vec3 bench;
   uniform vec3 benchLight;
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
     // Trace against the wall in desk space. At a grazing angle the
     // laminate stretches the reflected light along the grain.
     vec3 eye=vec3(cameraPosition.z,cameraPosition.y,1.55-cameraPosition.x);
     vec3 refl=reflect(normalize(bench-eye),vec3(0.,1.,0.));
     vec2 hit=bench.xy+refl.xy*(bench.z+.39)/max(.08,-refl.z);
     float scatter=.006*grooves+.013*fibre+.006*dust;
     float offset=(hit.x-.258-.147*benchLight.z+scatter)/(.060+.103*depth);
     float blue=(hit.x+.226+scatter)/(.12+.23*depth);
     float fades=smoothstep(.03,.46,-refl.z);
     float warm=exp(-offset*offset-.95*pow(abs(hit.y-.209),2.))*benchLight.x;
     float cool=exp(-blue*blue-.86*hit.y*hit.y)*benchLight.y;
     vec3 bounce=vec3(.77,.084,.001)*warm+vec3(.002,.021,.17)*cool;
     outgoingLight*=.57+finish;
     outgoingLight+=bounce*(.28+1.12*rake+finish*1.95)*fades;
    }
    #include <opaque_fragment>
   `)},{material:t}}var yn=[`▤`,`›_`,`◎`,`♫`,`▧`,`☼`],bn=[`#ff926b`,`#6ed5ed`,`#92eba2`],xn=2*Math.PI;function Sn(e,t,n,r,i,a,o){e.fillStyle=o,e.beginPath(),e.roundRect(t,n,r,i,a),e.fill()}function Cn(e,t){let n=document.createElement(`canvas`);return n.width=e,n.height=t,n.getContext(`2d`)}function wn(e,t){let n=t?496:816,r=n*9/16,i=Cn(n,r),a=i.createImageData(n,r),o=a.data;for(let t=0,i=0;t<r;t++)for(let a=0;a<n;a++,i+=4){let s=a/n,c=t/r,l=c+(Math.sin(6*s-2.8*c+e)*.13+.28*s)+.07*Math.sin(c*4+s*5),u=l*4.3-Math.floor(l*4.3),d=Math.sin(a*77+t*17)*3,f=(.3+.7*s)*(.58*(1-u)**3+.36*(1-c)+.23*Math.cos(l*8.6)),p=Math.exp(-u*137)*(.4+.6*c);o[i]=d+18+(e?51:137)*f+69*p,o[i+1]=d+18+(e?72:62)*f+56*p,o[i+2]=d+30+(e?122:102)*f+48*p,o[i+3]=255}return i.putImageData(a,0,0),i.canvas}var Tn=new Map;function En(e,t,n,r,i){let a=r+`-`+i,o=Tn.get(a);if(!o){let e=Math.ceil(r*1.35),t=Cn(2*e,2*e);Dn(t,e,e,r,i),o=t.canvas,Tn.set(a,o)}e.drawImage(o,t-o.width/2,n-o.height/2)}function Dn(e,t,n,r,i){e.save(),e.translate(t,n),e.strokeStyle=i;for(let t=0;t<52;t++){let n=r*(.29+.0123*t);e.beginPath(),e.globalAlpha=.44+.44*Math.cos(t*.17);for(let r=0;r<=180;r++){let i=r*xn/180,a=n*(1+.085*Math.cos(i*4+.032*t)+.14*Math.sin(i*2-.019*t));e.lineTo(a*Math.cos(i+.2),a*Math.sin(i+.2))}e.stroke()}e.restore()}var On=[`27.seq`,`A-Z.txt`,`80.mid`,`León.webp`];function kn(e,t,n,r,i){let a=1120,o=bn[n?.theme??0],c=`#f3eee6`,l=`#92c6ff`,u=`#a3afbf`,d=(t,n,r,i=18,a=c,o=!1,s=1100)=>{e.fillStyle=a,e.font=(o?`650 `:``)+i+`px `+(o?`sans-serif`:`monospace`),e.fillText(t,n,r,s)};e.save(),e.scale(e.canvas.width/a,e.canvas.height/630),e.drawImage(r,0,0,a,630),e.fillStyle=`#11151cde`,e.fillRect(0,0,a,39),d(`S / 27`,19,26,21,o,!0),d(t?`B    GAWFOLK`:`A    MACBOOK`,128,26,16),d(`●    80 BPM     ◖◗    48 kHz`,802,26,16,c,!1,297);let f=n?n.windows.filter(e=>e.side===t):[{side:t,id:t?`player`:`files`,x:t?.58:.24,y:.41,title:t?`FILO DI RITORNO`:`CAMERA MIA`}];f.length||En(e,540,308,216,t?l:o);let p=s();for(let{id:t,title:r,x:a,y:s}of f){e.save();let f=26+Math.round(a*198),m=53+Math.round(s*79);if(e.translate(f,m),e.shadowBlur=24,e.shadowOffsetY=9,e.shadowColor=`#08051499`,Sn(e,0,0,868,428,15,`#505363`),e.shadowBlur=e.shadowOffsetY=0,e.shadowColor=`transparent`,Sn(e,1,1,866,426,14,n?.contrast?`#020305`:`#151820`),Sn(e,2,2,864,44,13,`#30323b`),d(yn[Ye.indexOf(t)]+`   `+r,24,31,20,c,!0,620),d(`⇄    −    ×`,702,31,20,u),t===`files`){d(`04  /  04`,26,91,16,l),On.forEach((t,r)=>{let i=114+63*r;(n?.file===t||!n&&!r)&&Sn(e,17,i,249,51,9,`#354459`),Sn(e,33,i+15,21,21,4,[o,l,`#a8cd85`,`#cf9cff`][r]),d(t,73,i+34,22)});for(let[t,n,r,i]of[[535,243,92,l],[684,151,46,`#83cf98`],[711,295,58,o],[410,133,52,`#d292e8`],[408,324,20,`#9cc0fc`]]){e.strokeStyle=i+`88`,e.beginPath(),e.moveTo(536,243),e.lineTo(t,n),e.stroke();for(let a=0;a<82;a++){let o=a*2.39996,s=r*Math.sqrt(a/81),c=t+Math.sin(o)*s,l=n+Math.cos(o)*s*.91;e.strokeStyle=i+`71`,e.beginPath(),e.moveTo(t,n),e.lineTo(c,l),e.stroke(),Sn(e,c,l,a%9?3:7,a%9?3:7,2,i)}}d(n?.file||`S / 27`,25,398,19,o)}else if(t===`player`){Sn(e,24,70,249,250,6,`#213044`),En(e,149,193,113,o),d(`FGG   /   01`,306,107,17,l),d(`Filo di ritorno`,305,166,48,c,!0),d(`80 BPM    ·    00:48`,306,205,20,u);let t=p?.buffer.getChannelData(0),n=p?p.time/p.duration:0;for(let r=0;r<174;r++){let i=0;if(t){let e=Math.floor(t.length*r/174);for(let n=0;n<90;n++)i=Math.max(i,Math.abs(t[e+n*29]||0))}else i=.26*Math.abs(Math.sin(r*.154)*Math.cos(r*.088))+.045*Math.cos(r*r);let a=3+Math.min(.5,Math.abs(i))*100;e.fillStyle=r/174<n?c:o,e.fillRect(305+r*3.06,273-a,2,a*2)}Sn(e,29,359,806,4,2,`#3b4454`),Sn(e,29,359,806*n,4,2,o),Sn(e,26+806*n,355,12,12,6,c),d((p?`Ⅱ`:`▷`)+`   00:`+String(Math.floor(n*48)).padStart(2,`0`),29,402,18),d(`D3     A3     E4     F4`,569,402,17,u)}else if(t===`gate`){let t=n?.stage||0;d(`S / 27     ›_`,37,115,31,o);for(let n=0;n<4;n++){let r=38+n*204;Sn(e,r,158,180,123,8,n<t?`#315346`:`#222a35`),d(String(n+1).padStart(2,`0`),r+23,236,48,n<=t?o:u),Sn(e,r,297,180,5,2,n<t?`#87e2bc`:`#39475b`)}d(`›   `+String(t)+` / 4    _`,38,385,25,l)}else if(t===`photos`){let t=i[n?.slide??0];if(t?.naturalWidth){let n=Math.min(804/t.naturalWidth,352/t.naturalHeight);e.drawImage(t,434-t.naturalWidth*n*.5,235-t.naturalHeight*n*.5,t.naturalWidth*n,t.naturalHeight*n)}d(n?.slide?`02  /  02`:`01  /  02`,29,399,16,c)}else if(t===`web`){d(`←    →    +`,36,94,23,l),d(n?.page||`Flavio Giorgio Guarini`,40,203,44,c,!0,785),d(`CAMERA MIA     /     VISIONOIR     /     NOCTURNE`,43,265,19,o);for(let t=0;t<4;t++)Sn(e,41,306+18*t,670-t*t*48,6,3,`#454e5b`)}else d(`S / 27`,36,132,34,c,!0),bn.forEach((t,n)=>{Sn(e,42+204*n,190,170,86,8,t),d(`0`+(n+1),42+204*n,320,25)}),d(`◐   `+(n?.contrast?`1`:`0`),42,382,24,o);e.restore()}Sn(e,340,553,440,64,18,`#181c24e0`),Ye.forEach((t,n)=>{let r=358+n*69;Sn(e,r,559,52,48,12,[o,l,`#83c3b0`,`#fa956d`,`#b492eb`,`#ced0d5`][n]),d(yn[n],r+13,592,24,`#1c2431`,!0,34),f.some(e=>e.id===t)&&Sn(e,r+20,610,12,3,2,c)}),e.restore()}function An(e,t){let n,i=!1,a=-1,o=!0,c=[],l=[0,1].map(t=>{let n=t===0?e?672:1008:e?896:1456,r=Cn(n,Math.round(n*(t?.554:.606))),i=new _e(r.canvas);return i.colorSpace=B,i.anisotropy=e?2:6,{material:new G({color:329224,metalness:.18,roughness:.22,emissive:0xffffff,emissiveMap:i,emissiveIntensity:1.04}),index:t,ctx:r,map:i,background:wn(t,e)}});function u(){let u=!!s(),d=performance.now();if((Je!==n||i!==u)&&(o=!0),!o&&(!u||t||d-a<(e?500:250)))return;let f=Je;if(f?.windows.some(e=>e.id===`photos`)&&!c[f.slide]){let e=new Image;e.onload=()=>{o=!0},e.src=r+`art/`+(f.slide?`leon`:`studio`)+`.webp`,c[f.slide]=e}for(let e of l){let{ctx:t,map:n,index:r,background:i}=e,a=f?f.windows.some(e=>e.side===r&&e.id===`player`):r===1;(o||a)&&(kn(t,r,f,i,c),n.needsUpdate=!0)}a=d,n=f,i=u,o=!1}return u(),{left:l[0].material,right:l[1].material,update:u}}var jn=-4.5;function Mn(){let e=new Uint8Array(262144),t=812;for(let n=0;n<e.length;n++)t=Math.imul(t,1664525)+0x3c6ef35f>>>0,e[n]=t>>>24;let n=new We(e,256,256);return n.wrapS=n.wrapT=j,n.generateMipmaps=!0,n.minFilter=ue,n.magFilter=ce,n.needsUpdate=!0,n}var Nn=`
varying vec3 world;
uniform sampler2D field;
uniform float time,dusk;
uniform vec3 origin;
const vec3 sun=vec3(.2365,.110,-.9654);
float n(vec2 p){
 vec2 a=floor(p),b=fract(p);
 return texture2D(field,(a+b*b*(3.-2.*b)+.5)/256.).r;
}
float wisps(vec2 p){
 mat2 r=mat2(1.71,1.08,-1.08,1.71);
 float s=.51*n(p);p=r*p;
 s+=.255*n(p);p=r*p;
 s+=.128*n(p);p=r*p;
 s+=.064*n(p);p=r*p;
 return s+.032*n(p);
}
vec3 sky(vec3 d){
 float y=clamp(d.y,0.,1.);
 float a=length(d-sun);
 float halo=exp(-a*3.9);
 vec3 c=mix(vec3(2.15,1.46,1.10),vec3(.083,.32,.78),1.-exp(-y*8.9));
 c+=halo*vec3(2.52,1.015,.238);
 vec3 night=mix(vec3(.11,.087,.174),vec3(.007,.017,.068),1.-exp(-y*7.2));
 c=mix(c,night+vec3(.076,.15,.235)*exp(-a*7.),dusk);
 return c;
}
`,Pn=`
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,Fn=Nn+`
void main(){
 vec3 d=normalize(world-cameraPosition);
 float a=length(d-sun);
 float y=max(.001,d.y);
 vec3 c=sky(d);
 float angle=atan(d.x,-d.z);
 vec2 p=vec2(d.x,-d.z)*1.72/(y+.093);
 p.x+=time*.016;
 float cover=wisps(p*.45+vec2(4.,2.));
 float fine=wisps(p*1.52+vec2(2.,time*.019));
 float cloud=smoothstep(.49,.72,.56*cover+.44*fine)*smoothstep(.007,.13,y);
 float rim=smoothstep(.31,.6,fine)*(1.-smoothstep(.59,.77,cover));
 float glint=exp(-a*4.3);
 vec3 silver=vec3(1.34,1.2,1.13)+vec3(3.9,2.1,1.)*glint;
 vec3 mass=mix(silver+rim*vec3(1.6,1.42,1.14),vec3(.56,.55,.72),smoothstep(.5,.91,cover));
 mass=mix(mass,vec3(.015,.021,.048)+vec3(.10,.119,.187)*glint*rim,dusk);
 vec2 cell=vec2(angle,y)*231.;
 vec2 f=fract(cell)-.5;
 vec4 stars=texture2D(field,(floor(cell)+.5)/256.);
 float star=1.-smoothstep(.012,.14,length(f-(stars.gb-.5)*.64));
 c+=dusk*step(.981,stars.r)*star*smoothstep(.12,.29,y)*stars.a*1.5;
 c=mix(c,mass,cloud*.94);
 float sunDisc=1.-smoothstep(.024,.026,a);
 float moon=1.-smoothstep(.015,.0167,a);
 float maria=n(d.xy*244.)*.3+.7;
 c+=mix(vec3(1.,.73,.42)*(sunDisc*11.+exp(-a*29.)*4.4),
        vec3(.82,.93,1.)*(moon*maria*2.7+.31*exp(-a*43.)),dusk)*(1.-.91*cloud);
 // Low ridges leave a strip of clear horizon between the two headlands.
 float h=.008+smoothstep(.125,.63,abs(angle+.025))*(.023+.113*wisps(vec2(angle*16.,13.)));
 vec3 ridge=mix(vec3(.85,.83,.88),vec3(.022,.035,.075),dusk);
 c=mix(c,ridge+glint*vec3(.8,.37,.09)*(1.-dusk),1.-smoothstep(h-.001,h+.001,d.y));
 float coast=h*.47+.019*wisps(vec2(angle*31.,18.));
 c=mix(c,mix(vec3(.29,.385,.48),vec3(.007,.014,.026),dusk),1.-smoothstep(coast-.0009,coast,d.y));
 float lights=texture2D(field,vec2(angle*1.54,.51)).b;
 c+=vec3(2.,.98,.41)*dusk*smoothstep(.69,.94,lights)*exp(-abs(d.y-.0015)*1120.);
 if(d.y<0.)c=mix(vec3(.51,.68,.77),vec3(.019,.046,.09),dusk);
 gl_FragColor=vec4(c,1.);
`+Pn,In=Nn+`
varying vec2 tilt;
varying vec4 projected;
uniform sampler2D reflection;
void main(){
 vec3 ray=world-cameraPosition;
 vec3 view=normalize(ray);
 vec2 xy=(world-origin).xz;
 vec2 p=xy*vec2(.93,1.86);
 vec2 drift=time*vec2(.19,-.805);
 vec2 choppy=texture2D(field,(p*1.61+drift)/256.).gb-.5;
 choppy+=.67*(texture2D(field,(p*3.15-drift*2.04+xy.x*.124)/256.).ra-.5);
 choppy+=.45*(texture2D(field,(p*7.+drift*4.3)/256.).gb-.5);
 choppy+=.26*(texture2D(field,(p*13.9-drift*9.3)/256.).ra-.5);
 vec3 normal=normalize(vec3(tilt.x+.193*choppy.x,1.,tilt.y+.249*choppy.y));
 vec3 r=reflect(view,normal);
 float fresnel=.063+.92*pow(1.-clamp(dot(-view,normal),.0,1.),4.);
 float caustic=.45+.35*choppy.y+.15*n(xy*.43);
 vec3 water=mix(vec3(.016,.253,.309)*caustic,vec3(.003,.012,.033),dusk);
 vec3 c=mix(water,.47*sky(r)*vec3(.59,.87,1.),fresnel);
 float a=length(r-sun);
 vec3 glitter=mix(vec3(8.5,4.23,1.64),vec3(1.09,1.96,2.86),dusk);
 c+=glitter*(exp(-a*16.)*.34+smoothstep(.928,1.,1.-a)*1.91);
 // Broadband reflections of the sea wall and of the revolving harbour light.
 float x=xy.x*(37./max(1.,-xy.y))+choppy.x*1.34;
 float jetty=(1.-smoothstep(-7.9,-6.2,x))*smoothstep(-42.,-33.,xy.y);
 float tower=exp(-abs(x+10.)*1.47);
 c*=1.-jetty*(.35+.53*tower)*(1.-smoothstep(-31.,-11.,xy.y+choppy.y*3.));
 float blink=pow(max(0.,cos(time*.93-.42)),12.);
 vec2 uv=projected.xy/projected.w*.5+.5;
 uv+=vec2(normal.x*.049,normal.z*.141)*min(1.,.017*length(ray));
 vec4 pier=texture2D(reflection,clamp(uv,.001,.999));
 float glare=min(1.,2.*abs(uv.x-.5));
 float sheen=.52*(1.-smoothstep(.97,1.,glare))*(1.-smoothstep(-2.,-.3,xy.y));
 c=c*(1.-pier.a*sheen)+pier.rgb*sheen*.87;
 c+=vec3(1.85,.56,.11)*dusk*jetty*(.65+blink)*tower*max(.0,choppy.y+.18);
 c=mix(c,mix(vec3(.61,.73,.77),vec3(.017,.044,.08),dusk),smoothstep(74.,230.,length(ray)));
 gl_FragColor=vec4(c,1.);
`+Pn,Ln=`
 vec4 w=modelMatrix*vec4(p,1.);
 world=w.xyz;
 gl_Position=projectionMatrix*viewMatrix*w;
`,Rn=`
 varying vec2 tilt;
 varying vec4 projected;
 void swell(inout vec3 p,vec2 k,float rate,float a){
   float phase=dot(k,position.xz)+rate*time;
   p.y+=a*sin(phase);
   tilt-=a*k*cos(phase);
 }
 void main(){
  vec3 p=position;
  tilt=vec2(0.);
  swell(p,vec2(.36,1.24),1.75,.064);
  swell(p,vec2(-.72,.67),1.04,.031);
  swell(p,vec2(.82,2.98),2.64,.017);
  swell(p,vec2(1.67,-4.16),2.87,.008);
`+Ln+`projected=gl_Position;}`;function zn(e,t,n){let r={reflection:{value:n},time:{value:0},dusk:{value:0},field:{value:Mn()},origin:{value:e.getWorldPosition(new Z)}};function i(t,n,i){let a=new se({uniforms:r,fragmentShader:n,vertexShader:`varying vec3 world; uniform float time;`+i}),o=new Y(t,a);return e.add(o),o.layers.set(1),o.raycast=()=>{},o}let a=i(new ae(2300,1600),Fn,`void main(){vec3 p=position;`+Ln+`gl_Position.z=.9999999*gl_Position.w;}`);a.position.z=-57,a.renderOrder=5;let o=t?64:128,s=new ae(1,1,o,o).rotateX(-Math.PI/2),c=s.attributes.position;for(let e=0;e<c.count;e++){let t=c.getX(e)*2,n=.5-c.getZ(e);c.setXYZ(e,t*(12+38*t*t+221*n*n),0,-.08-35*n-188*n*n*n)}let l=i(s,In,Rn);return l.position.y=jn,l.renderOrder=3,(e,t)=>{r.time.value=e,r.dusk.value=t}}var{sin:Bn,cos:Vn,PI:Hn}=Math;function Un(e,t){let n=[],r=[],i=[],a=[],o=new K;function s(e,t,a,s,c=1,l=0){return n.push(e,t,a),o.setHex(s).multiplyScalar(c),r.push(o.r+.009,o.g+.018,o.b+.028),i.push(l),i.length-1}function c(e,t,n,r){a.push(e,t,r,t,n,r)}function l(e,t,n,r,i,a){let o=Math.atan2(r-t,n-e),l=Bn(o)*i,u=-Vn(o)*i;c(s(e-l,t-u,.04,a),s(e+l,t+u,.04,a),s(n+l,r+u,.04,a),s(n-l,r-u,.04,a))}let u={value:0},d={value:0},f=new se({uniforms:{time:d,dusk:u},side:2,vertexShader:`
   uniform float time,dusk;
   attribute vec3 pigment;
   attribute float camber;
   varying vec3 rgb;
   void main(){
    vec3 v=position;
    v.z+=camber*.14*sin(time*2.7-position.x*1.6-position.y);
    v.y+=.018*camber*sin(5.*time+4.*v.x);
    rgb=mix(pigment,pigment*vec3(.029,.059,.11)+.004,dusk);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
   }`,fragmentShader:`
   varying vec3 rgb;
   void main(){
    gl_FragColor=vec4(rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});function p(){let t=new ze;t.setAttribute(`position`,new R(n,3)),t.setAttribute(`pigment`,new R(r,3)),t.setAttribute(`camber`,new R(i,1)),t.setIndex([...a]),n.length=r.length=i.length=a.length=0;let o=new Y(t,f);return e.add(o),o}let m=3156279,h=[[-.42,.61,2374481,.7],[.09,.84,1581101,.9],[.45,1,1258579,1],[.54,1.005,0xa3492a,.7],[.64,1,0xf3ddad,.8]];for(let e=0;e<h.length;e++){let[t,n,r,i]=h[e];for(let a=0;a<=26;a++){let o=a/26,l=o**3,u=n*(.24*(1-o)+.76*Bn(Hn*o)**.67),d=6.9*o-3.45+.49*t*l,f=t+.34*l+.07*(1-o),p=s(d,f,u,r,i);s(d,f,-u,r,i*.4),a&&e&&(c(p,p-2,p-56,p-54),c(p+1,p-1,p-55,p-53)),e===h.length-1&&a&&c(p-2,p,p+1,p-1)}}l(.53,.53,.53,7.23,.049,m),l(-3.16,1.01,.71,1.23,.036,9000250),l(-1.91,5.84,.61,6.85,.039,m),l(-3.32,.725,.53,7.18,.011,m),l(3.61,.97,.53,7.18,.011,m);for(let e of[-1,1]){let n=t?12:24,r=t?6:9;for(let t=0;t<=n;t++)for(let i=0;i<=r;i++){let a=i/r,o=t/n,l=e<0?3.5-1.3*o:2.79*(1-o),u=.53+e*(.097+a*l),d=1.27+o*5.42-a*(e<0?.21+.73*o:.09*(1-o)),f=Bn(Hn*a)*Bn(Hn*o)**.43,p=s(u,d,.52*f+a*l*.1,(e<0?o<.21||o>.835:o<.17)?0xbd4926:0xffe6be,(.83+.73*f-.34*a)*(t%(n/6)==0?.73:1),f);i&&t&&c(p-1,p,p-r-1,p-r-2)}}let g=p();g.name=`Ochre sails`;let _=[],v=[],y=[];for(let e of[-1,1]){let t=[[0,.035,.157],[.18,.092,.146],[.36,.147,.106],[.485,.084,.085],[.6,.049,.043],[.724,.018,.002]];for(let n=0;n<t.length;n++){let[r,i,a]=t[n],o=r*e;for(let e of[-1,1]){let t=s(o,i,e*a+.38*r,4539473,n>3?.21:1);_.push(t),v.push(i),y.push(r),n&&e===1&&c(t-3,t-2,t,t-1)}}}let b=p();b.name=`Kittiwake`;let x=[b];for(let n=1;n<(t?3:5);n++){let t=b.clone();t.geometry=b.geometry.clone(),e.add(t),x.push(t)}return(e,t)=>{u.value=t,d.value=e;let n=.185-e*.022;g.position.set(65*Bn(n),-4.49+.043*Bn(e*1.6),-71+7*Vn(n)),g.rotation.set(.115+.035*Vn(e*1.21),.22+.05*Bn(n),.028*Vn(e*1.48));for(let t=0;t<x.length;t++){let n=x[t],r=e*.192+t*.119-.21,i=3.08+Bn(r*4+t)*.74+t*.23;n.position.set(31*Bn(r),i,-28-7*Vn(r)+t*.8),n.rotation.set(.17,.95+.24*Bn(r*2),.36*Vn(r*3+1.5*t));let a=n.geometry.attributes.position,o=X.smoothstep(Bn(e*1.8+t),-.4,.66);for(let n=0;n<_.length;n++){let r=Bn(e*10.4-1.62*y[n]+t);a.setY(_[n],v[n]+y[n]*(.145+o*r*.53))}a.needsUpdate=!0}}}var{sin:Wn,cos:Gn,PI:Kn,max:qn,min:Jn}=Math;function Yn(e,t){let n={value:0},r={value:0},i=new se({uniforms:{night:n,flash:r},vertexShader:`
   attribute vec3 day, dusk;
   attribute float lens;
   uniform float night, flash;
   varying vec3 radiance;
   void main(){
    radiance=mix(day,dusk,night)+lens*flash*vec3(3.4,2.4,1.3);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,fragmentShader:`
   varying vec3 radiance;
   void main(){
    gl_FragColor=vec4(radiance,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}),a=5059,o=()=>(a=Math.imul(a,1664525)+0x3c6ef35f>>>0)/4294967296,s=new me,c=new C(1,0),l=new Z(0,1,0),u=t?16:32,d=[],f=[],p=[],m=[],h=[],g=[],_=new U,v=new we,y=new Z,b=new Z,S=new K;function w(e,t,n,r=[1,1,1],i=new x,a=0){let o=d.length/3,s=e.attributes;S.setHex(t),_.compose(y.set(...n),i,b.set(...r)),v.getNormalMatrix(_);for(let e=0;e<s.position.count;e++){y.fromBufferAttribute(s.position,e).applyMatrix4(_),b.fromBufferAttribute(s.normal,e).applyMatrix3(v).normalize(),d.push(y.x,y.y,y.z),f.push(b.x,b.y,b.z);let t=qn(0,.239*b.x+.11*b.y-.965*b.z),n=qn(0,b.x*.94+b.y*.25)**3,r=(.45+.19*b.y+.09*b.x)*Jn(1,qn(.27,(y.y+4.5)*.8)),i=t*2.7+n*.93,o=.018+.024*Jn(1,Math.abs(y.x+10)/34);p.push(S.r*(r+i)+o,S.g*(r*.94+i*.59)+o*.88,S.b*(r*1.04+i*.24)+o*.85);let c=.08*r+.033*n;a?m.push(S.r*2.5,S.g*1.8,S.b*1.1):m.push(.002+S.r*c*.45,.004+S.g*c*.88,.013+S.b*c*2.3),h.push(+(a===2))}for(let t=0;t<(e.index?.count??s.position.count);t++)g.push(o+(e.index?e.index.getX(t):t))}function T(t){let n=new ze;for(let[e,t]of Object.entries({position:d,normal:f,day:p,dusk:m,lens:h}))n.setAttribute(e,new R(t,e===`lens`?1:3)),t.length=0;n.setIndex(g),g.length=0;let r=new Y(n,i);return r.name=t,e.add(r),r}function E(e,t,n,r=0,i=0){w(s,e,t,n,new x().setFromAxisAngle(new Z(1,0,0),r),i)}function D(e,t,n,r,i=n,a=8,o=0){let s=new Be(i,n,r,a);w(s,e,t,[1,1,1],void 0,o),s.dispose()}function O(e,t,n,r){let i=new Z(...t),a=new Z(...n).sub(i),o=a.length();w(s,e,i.addScaledVector(a,.5).toArray(),[r,o,r],new x().setFromUnitVectors(l,a.normalize()))}let k=3289910,A=7360568,j=0xffebce,M=0xa4472d,N=2971983,P=0xffae50;E(7694433,[-36,-4.06,-37],[58,1.8,5.8]),E(0xc9ae8f,[-36,-3.18,-37],[58,.16,6.03]),E(6446677,[-36,-4.35,-34.06],[58,.32,.13]);for(let e=0;e<44;e++){let t=-7.6-e*1.27;E(o()<.4?0xac9881:0x9a8672,[t,-3.52,-34.075],[1.246,.51,.085]),e%3==0&&(D(k,[t,-2.97,-34.36],.122,.26),D(k,[t,-2.827,-34.36],.164,.097),E(k,[t,-3.94,-33.95],[.22,1.26,.19]))}for(let e=0;e<(t?40:76);e++){let t=o(),n=t<.46?-8.8+o()*4.6:-27-o()*32,r=t<.46?-39+o()*5.4:-32.75+o()*2.2,i=.4+o()*.63;w(c,[5327689,9008483,0xb7a58d,7630184][e%4],[n,-4.32+o()*.32,r],[i,.79*i,i*.83],new x().setFromEuler(new ie(o()*3,o()*3,o()*3)))}for(let e of[-9,-25]){for(let t of[-.25,.25])O(k,[e+t,-4.63,-33.84],[e+t,-2.64,-33.84],.062);for(let t=0;t<6;t++)E(k,[e,-4.38+.29*t,-33.84],[.49,.044,.062])}let F=-16.28;E(0xf4d4ab,[F,-1.62,-37.49],[7.94,2.96,4.2]),E(0xb19478,[F,-2.91,-37.49],[8.02,.37,4.29]);for(let e of[-1,1])E(M,[F,.21,-37.49+e*1.15],[8.43,.2,2.52],e*.338);if(O(A,[-20.54,.72,-37.49],[-12.02,.72,-37.49],.16),!t)for(let e=0;e<46;e++){let t=-20.42+e*.18;O(e%2?0xce683f:0xc15231,[t,.724,-37.48],[t,-.08,-35.17],.076)}E(0xdac6af,[-18.72,.68,-37.13],[.59,1.24,.53]),E(6375233,[-18.72,1.33,-37.13],[.75,.15,.68]);for(let e=0;e<5;e++){let t=F+(e-2)*1.57;if(e===2)E(N,[t,-2.01,-35.354],[1,2.17,.155]),E(j,[t,-.851,-35.31],[1.18,.137,.27]);else{E(k,[t,-1.52,-35.37],[.79,1.38,.112]),e!==3&&E(0xffbf6a,[t,-1.52,-35.3],[.681,1.23,.045],0,1),E(k,[t,-1.52,-35.26],[.063,1.29,.061]),E(k,[t,-1.47,-35.25],[.72,.058,.056]),E(j,[t,-2.23,-35.27],[.97,.112,.29]);for(let e of[-.53,.53])E(N,[t+e,-1.52,-35.3],[.262,1.31,.158])}}for(let e of[-23,-33,-43,-55])D(k,[e,-1.31,-34.59],.068,3.55),E(k,[e,.42,-34.59],[.26,.1,.26]),D(P,[e,.261,-34.59],.12,.21,.139,8,1);function I(e,t,n,r,i=t,a=0){D(r,[-10,e,-37],t,n,i,u,a)}I(-2.76,1.26,.68,0x9e8c79,1.147),I(-2.362,1.19,.13,j),I(.12,1.112,4.9,j,.759),I(2.57,.79,.162,0xe2cbae,.912),I(2.733,.92,.19,0xa58b77,1.19),I(2.883,1.24,.134,5851712),I(2.984,1.242,.073,j);for(let e=0;e<3;e++){let t=-1.52+1.516*e,n=-36.005-e*.106;E(k,[-10,t,n],[.278,.594,.165]),E(0xe4c49d,[-10,t-.34,n+.069],[.4,.091,.119])}for(let e=0;e<14;e++){let t=e/14*2*Kn,n=(e+1)/14*2*Kn,r=(e,t,n)=>[-10+Gn(n)*e,t,-37+Wn(n)*e];O(k,r(1.151,3,t),r(1.151,3.66,t),.044);for(let e of[3.27,3.656])O(k,r(1.151,e,t),r(1.151,e,n),.046);e%2==0&&O(k,r(.63,3.49,t),r(.63,4.4,t),.068)}I(3.268,.712,.51,M),I(3.55,.725,.099,k),I(3.982,.588,.798,4607828),I(4.022,.605,.485,0xffcf7f,.605,2),I(4.396,.775,.109,k),I(4.563,.774,.253,8538420,.612),I(4.823,.615,.279,A,.203),I(4.993,.207,.099,k),I(5.247,.028,.508,k);function L(e,t,n){function r(r){return[e+r*(n-e),-3.817+.92*r-1.6*r*(1-r),t+r*(-34.32-t)]}for(let e=0;e<5;e++)O(7561811,r(e/5),r((e+1)/5),.035)}L(-18.91,-30.83,-19.03),L(-13.36,-32.28,-15.22),L(-4.335,-30.203,-7.6),T(`Sea wall and lantern`);function z(e,t,n,r,i){let a=.5*n,o=[[-1,.14,.67],[-.72,.31,.51],[-.33,.364,.416],[.31,.353,.437],[.74,.23,.536],[1,.013,.78]],s=[];for(let e=1;e<o.length;e++)for(let t of[-1,1]){let[n,r,i]=o[e-1],[c,l,u]=o[e],d=[n*a,i,r*a*t],f=[c*a,u,l*a*t],p=[n*a*.847,-.32,r*a*t*.56],m=[c*a*.847,-.32,l*a*t*.56];t>0?s.push(...d,...p,...f,...p,...m,...f):s.push(...d,...f,...p,...p,...f,...m);let h=[n*a,i,0],g=[c*a,u,0];t>0?s.push(...h,...d,...f,...h,...f,...g):s.push(...h,...f,...d,...h,...g,...f),O(j,d,f,.083),O(k,[(d[0]+p[0])*.5,.087,(d[2]+p[2])*.5],[(f[0]+m[0])*.5,.087,(f[2]+m[2])*.5],.071)}let c=new ze;c.setAttribute(`position`,new R(s,3)),c.computeVertexNormals(),w(c,r,[0,0,0]),c.dispose();for(let e=-1;e<=1;e++){let t=e*.41*a;O(j,[t,.61,a*.25],[t,.29,a*.339],.028),D(j,[t,.27,a*.333],.077,.29)}E(r,[-a*.925,.224,0],[.056,.69,a*.314]),E(j,[-.14,.587,0],[n*.38,.387,a*.484]),E(2504509,[-.21,.835,0],[n*.24,.168,a*.473]),E(j,[-.23,.991,0],[n*.32,.139,a*.51]);let l=i?n*1.07:2.05;O(A,[.16,.41,0],[.16,l,0],.073),O(k,[-a*.68,.55,0],[.16,l-.31,0],.026),O(k,[a*.84,.663,0],[.16,l-.31,0],.026),O(j,[-a*.56,1.3,0],[.16,1.3,0],.15),E(P,[.16,l+.045,0],[.1,.116,.12],0,1);let u=T(`Moored fishing boat`);return u.position.set(e,-4.5,t),u}let ee=[z(-21.7,-30.58,5.92,2712695,!0),z(-15.33,-32.1,4.14,0xc75035,!1),z(-6.19,-30.6,4.09,4745080,!0)];s.dispose(),c.dispose();let te=new Y(new ae(3.2,3.2),new se({uniforms:{night:n,flash:r},transparent:!0,blending:2,depthWrite:!1,vertexShader:`varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
   varying vec2 v;
   uniform float flash,night;
   void main(){
    float d=length(v);
    float falloff=exp(-d*11.)*(1.-smoothstep(.34,.5,d));
    gl_FragColor=vec4(1.,.51,.196,falloff*(.03+.51*night+.86*flash));
    #include <colorspace_fragment>
   }`}));return te.layers.set(1),te.position.set(-9.78,4.02,-36.309),e.add(te),(e,t)=>{n.value=t,r.value=qn(0,Gn(e*.93-.42))**12;for(let t=0;t<ee.length;t++){let n=e*(1.16+t*.18)+2.23*t,r=ee[t];r.position.y=-4.5+.039*Wn(n)+.016*Gn(n*1.77),r.rotation.set(.036*Gn(n*.83),t===2?-.21:.09,.018*Wn(n*.91))}}}var{clamp:Xn,smoothstep:Zn}=X;function Qn(e,t,n,r){return r?Number(t):Xn(e+n*(t?1:-1)/1.21,0,1)}function $n(e){return .436-1.1*Zn(e,0,1)}function er(e,t,n){let r=new q;e.add(r);let i=new q;r.add(i);let a=new Me(t?320:720,t?256:512),o=zn(r,t,a.texture),s=Yn(i,t),c=Un(i,t);r.traverse(e=>{e.layers.set(1),e.raycast=()=>{}});let l=new se({transparent:!0,depthWrite:!1,uniforms:{dusk:{value:0}},vertexShader:`
    varying vec2 st;
    varying vec3 ray,normalAt;
    void main(){
     vec4 w=modelMatrix*vec4(position,1.);
     st=uv;ray=cameraPosition-w.xyz;normalAt=mat3(modelMatrix)*normal;
     gl_Position=projectionMatrix*viewMatrix*w;
    }`,fragmentShader:`
    varying vec2 st;
    varying vec3 ray,normalAt;
    uniform float dusk;
    float hash(vec2 p){
     vec3 k=fract(vec3(p.xyx)*.1031);
     k+=dot(k,k.yzx+33.33);
     return fract((k.x+k.y)*k.z);
    }
    void main(){
     vec3 d=normalize(ray);
     vec2 cell=st;
     vec2 edge=min(cell,1.-cell);
     float bevel=1.-smoothstep(.021,.083,min(edge.x,.5*edge.y));
     float grit=hash(floor(st*1675.));
     float rough=step(.994,grit)*.13;
     float f=pow(1.-abs(dot(d,normalize(normalAt))),3.);
     vec3 c=mix(vec3(.65,.75,.81),vec3(.11,.15,.25),dusk);
     float alpha=.031+.24*f+.092*bevel*grit+rough;
     gl_FragColor=vec4(c,alpha);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`});l.side=2,l.forceSinglePass=!0;let u=[],d=[],f=new G({color:0xe6e1d8,roughness:.43}),p=new G({color:0x9ca6ad,metalness:.78,roughness:.23}),m=new G({color:0xb8ab96,roughness:.54,metalness:.18}),h=new G({color:4800314,roughness:.56}),g=new G({color:5919825,roughness:.85});function _(t,n,r,i,a,o,s,c=e){let l=new Y(new qe(i,a,o,1,.002),s);return c.add(l),l.position.set(t,n,r),l.castShadow=!0,l.receiveShadow=!0,l}for(let t of[-1,1]){let n=.592*t;_(n,0,-.071,.041,1.407,.062,m),_(n,0,-.039,.021,1.34,.009,h);let r=new q;r.position.set(.563*t,0,.073),u.push(r),e.add(r);let i=new Y(new ae(.493,1.2),l);i.position.set(-t*.281,0,-.034),i.layers.set(1),r.add(i);for(let e of[.021,.539])_(-t*e,0,-.029,.041,1.284,.062,f,r),_(-t*(e<.1?.044:.516),0,-.012,.009,1.202,.013,g,r);for(let n of[-1,1]){_(-t*.281,n*.619,-.029,.493,.045,.062,f,r),_(-t*.281,n*.593,-.012,.48,.008,.012,g,r);let i=new Y(new Be(.01,.01,.095,14),p);e.add(i),i.position.set(.565*t,.475*n,.079)}let a=new q;a.position.set(-t*.535,.021,.012),d.push(a),u.push(a),r.add(a),_(-t*.535,-.013,.003,.026,.097,.012,p,r),_(0,0,.018,.018,.018,.042,p,a),_(.013*t,-.064,.047,.024,.143,.024,p,a)}_(0,.69,-.057,1.292,.15,.082,m);let v=.0348,y=new te(new qe(1.185,.033999999999999996,.012,1,.0026),m,38);y.frustumCulled=!1,y.instanceMatrix.setUsage(Ve),e.add(y);let x=new Y(new qe(1.187,.036,.023,1,.002),h);e.add(x);let C=new Y(new ae(1.217,1),h);e.add(C);let w=new U,T=new K;for(let e=0;e<38;e++)y.setColorAt(e,T.setScalar(.91+.04*Math.cos(e*44.86)));let E=new b,D=new U,O=e.getWorldPosition(new Z),k=new Pe().setFromCenterAndSize(O,new Z(1.3,1.47,.18)),A=new S,j=new q;A.add(j),j.scale.y=-1,j.position.y=2*(O.y-4.5);let M=i.clone();j.add(M),M.position.copy(O);let N=new K,P=0,F=0,I=-1,L=0,R=-1,z=new U,ee=!0;function B(e,n){if(!r.visible||F===1||!ee&&z.equals(D)&&Math.abs(P-R)<(t?.067:.033))return;z.copy(D),R=P,ee=!1,i.children.forEach((e,t)=>{M.children[t].position.copy(e.position),M.children[t].quaternion.copy(e.quaternion),M.children[t].visible=e.visible});let o=e.getRenderTarget(),s=e.getClearAlpha();e.getClearColor(N),e.setRenderTarget(a),e.setClearColor(0,0);try{e.render(A,n)}finally{e.setRenderTarget(o),e.setClearColor(N,s)}}function ne(e,t,i,a,f){L=n?Number(f):Xn(L+e*(f?1:-1)/.89,0,1);for(let[e,t]of[-1,1].entries())d[e].rotation.z=t*1.41*Zn(L,0,.23),u[2*e].rotation.y=t*1.47*Zn(L,.145+.097*e,1);if(Math.abs(l.uniforms.dusk.value-i)>.001&&(ee=!0),F=Qn(F,a,e,n),l.uniforms.dusk.value=i,F!==I){let e=$n(F);x.position.set(0,e,-.079),C.scale.y=.729-e,C.position.set(0,(e+.729)/2,-.091),y.count=Math.min(38,Math.ceil((.65-e)/v));for(let t=0;t<y.count;t++)w.makeRotationX(-.069),w.setPosition(0,e+.016+v*(.5+t),-.078),y.setMatrixAt(t,w);y.instanceMatrix.needsUpdate=!0,y.boundingSphere=null,I=F}return D.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),r.visible=F<1&&E.setFromProjectionMatrix(D).intersectsBox(k),r.visible&&(n||(P+=e),o(P,i),s(P,i),c(P,i)),Zn(F,0,1)}return{tick:ne,reflect:Object.assign(B,{invalidate(){ee=!0}}),moving:u}}function tr(e){let t=e*3/4,n=new Uint8Array(e*t).fill(255);function r(r,i,a,o,s,c){let l=(r+2)*e/4,u=(i+.8)*e/4,d=a*e/8,f=o*e/8,p=s*e/4,m=Math.max(0,Math.floor(l-d-p)),h=Math.min(e,Math.ceil(l+d+p)),g=Math.max(0,Math.floor(u-f-p)),_=Math.min(t,Math.ceil(u+f+p));for(let t=g;t<_;t++)for(let r=m;r<h;r++){let i=Math.abs(r+.5-l)-d,a=Math.abs(t+.5-u)-f,o=Math.sqrt(Math.max(0,i)**2+Math.max(0,a)**2)+Math.min(0,Math.max(i,a)),s=Math.max(0,Math.min(1,.5-o/(2*p)));n[t*e+r]=Math.round(n[t*e+r]*(1-c*s*s*(3-2*s)))}}for(let e of[-.588,.588])r(e+.048,.318,.24,.31,.145,.56),r(e+.016,.347,.225,.31,.047,.57),r(e,-.015,.082,.34,.1,.31);r(.118,.397,.626,.36,.175,.42),r(.041,.44,.628,.337,.135,.58),r(.039,.24,.061,.17,.1,.53),r(.017,.132,1.52,.092,.121,.75),r(.006,.161,1.47,.026,.067,.6),r(.023,-.067,1.54,.195,.156,.74),r(.002,-.006,1.55,.078,.057,.68);for(let e of[-.694,.694])r(e+.033,-.348,.099,.695,.112,.77);r(.382,.332,.066,.329,.122,.16);let i=new We(n,e,t,O);return i.generateMipmaps=!0,i.magFilter=ce,i.minFilter=ue,i.needsUpdate=!0,i}function nr(){let e=new Uint8Array(65536),t=375;for(let n=0;n<e.length;n++)e[n]=(t=Math.imul(t,1664525)+0x3c6ef35f)>>>24;let n=new We(e,256,256,O);return n.wrapS=n.wrapT=j,n.generateMipmaps=!0,n.minFilter=ue,n.magFilter=ce,n.needsUpdate=!0,n}function rr(e,t,n,r=new Z(.84,.78,0)){let i=new G({color:0xc9c0ae,roughness:.945}),a=nr(),o=tr(e?256:512);return i.addEventListener(`dispose`,()=>{a.dispose(),o.dispose()}),i.onBeforeCompile=e=>{e.uniforms.windowDay=t,e.uniforms.practicals={value:r},e.uniforms.mount={value:n.position},e.uniforms.plasterGrain={value:a},e.uniforms.deskOcclusion={value:o},e.vertexShader=`varying vec3 plasterPoint;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
plasterPoint=(modelMatrix*vec4(transformed,1.)).xyz;`),e.fragmentShader=`
   varying vec3 plasterPoint;
   uniform sampler2D plasterGrain, deskOcclusion;
   uniform float windowDay;
   uniform vec3 mount,practicals;
  `+e.fragmentShader.replace(`#include <color_fragment>`,`
   #include <color_fragment>
   vec3 q=plasterPoint;
   vec2 wall=q.zy;
   vec2 uv=vec2(q.x+q.z,q.y+.71*q.x-.42*q.z);
   float cloud=texture2D(plasterGrain,uv*.024).r-.5;
   float plaster=texture2D(plasterGrain,uv*.277).r-.5;
   float tooth=texture2D(plasterGrain,uv*1.76).r-.5;
   diffuseColor.rgb*=1.+cloud*.028+plaster*.052+tooth*.18;
   float reach=1.-smoothstep(-2.,-1.6,q.x);
   float hood=smoothstep(-.50,.17,wall.y);
   vec2 poolUV=(wall-vec2(-.45+.73*wall.y,.75))*vec2(.74,1.08);
   float spill=exp(-dot(poolUV,poolUV))*windowDay;
   diffuseColor.rgb*=mix(vec3(1.),vec3(.83+.17*hood)+vec3(.34,.45,.6)*spill,reach);
  `).replace(`#include <opaque_fragment>`,`
   // The middle distance to the six planes vanishes only along their joins.
   vec3 bounds=min(q-vec3(-2.089,-.745,-1.9575),vec3(1.949,2.075,1.966)-q);
   float edge=max(min(bounds.x,bounds.y),min(bounds.z,max(bounds.x,bounds.y)));
   outgoingLight*=.73+.27*smoothstep(-.039,.245,edge);
   if(q.x>1.92 && wall.y<2.07){
    vec2 sampleAt=(wall+vec2(2.,.8))/vec2(4.,3.);
    float soft=texture2D(deskOcclusion,sampleAt).r;
    vec2 delta=wall-mount.zy;
    vec2 bevel=abs(delta-vec2(.025,-.03))-vec2(.362,.19);
    float under=1.-smoothstep(-.03,.095,length(max(bevel,0.)));
    float shelf=1.-smoothstep(-.05,.25,wall.y);
    float block=shelf*(1.-smoothstep(.64,.86,abs(wall.x)));
    vec2 loft=(wall-vec2(-.89,.576))*vec2(.99,1.22);
    vec3 gain=vec3(1.)+windowDay*exp(-dot(loft,loft))*vec3(.15,.43,.69);
    gain*=(1.-.86*block)*soft*(1.-.7*under);
    vec2 led=(wall-vec2(.062,-.426))*vec2(2.92,4.2);
    float blue=exp(-dot(led,led))*(1.-smoothstep(-.23,-.05,wall.y));
    // The rim cuts a fan of amber across the plaster. Rotate its cross
    // section around the point where it emerges from behind the shelf.
    float pan=practicals.z*radians(25.);
    vec2 dir=vec2(sin(pan),cos(pan));
    vec2 ray=wall-vec2(.245+.08*practicals.z,.163);
    vec2 bulb=vec2(dot(ray,vec2(dir.y,-dir.x)),dot(ray,dir));
    float height=max(bulb.y,0.);
    float spread=.014+.94*height;
    float edge=.004+height*.065;
    float fan=1.-smoothstep(spread-edge,spread+edge,abs(bulb.x)+tooth*.002);
    float footprint=fan*smoothstep(-.012,.025,bulb.y)*(1.-smoothstep(.085,.29,height));
    float cone=footprint*exp(-height*6.8);
    vec2 glow=(bulb-vec2(0.,.135))*vec2(4.19,3.8);
    float warm=practicals.x*(.58+.42*windowDay);
    vec3 bounce=vec3(1.,.061,.001)*(7.8*cone+.24*exp(-dot(glow,glow)))*warm;
    gain*=1.-min(.981,footprint*warm*1.46);
    bounce+=vec3(.0001,.008,2.38)*blue*practicals.y*(.64+.36*windowDay);
    outgoingLight=outgoingLight*gain+bounce;
   }
   #include <opaque_fragment>
  `)},i}var{PI:ir,sin:ar,cos:or,abs:sr}=Math,cr=2*ir,lr=(e,t,n)=>new Z(e,t,n),ur=(e,t=.53)=>Math.sign(e)*sr(e)**t,dr=e=>Math.exp(-e*e);function fr(e,t,n){let r=[],i=[],a=[],o=[],s=new K;function c(e,t,n,c,l=!1){s.setHex(n);let u=r.length/3,d=(e,t)=>{r.push(e.x,e.y,e.z),i.push(s.r*t,s.g*t,s.b*t),a.push(e.x*18,(l?e.z:e.y)*18)};for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=u+n*e+t,i=u+n*e+(t+1)%e;d(...c(cr*t/e,n)),n>0&&o.push(r-e,i-e,r,i-e,i,r)}for(let n of[0,t-1]){let[t,i]=c(0,n);t.lerp(c(ir,n)[0],.5);let a=r.length/3;d(t,i);for(let t=0;t<e;t++){let r=u+n*e+t,i=u+n*e+(t+1)%e;n?o.push(a,r,i):o.push(a,i,r)}}}function l(){let s=new ze;s.setAttribute(`position`,new R(r,3)),s.setAttribute(`color`,new R(i,3)),s.setAttribute(`uv`,new R(a,2)),s.setIndex(o),s.computeVertexNormals();let c=new Y(s,new G({...n,vertexColors:!0}));c.name=t,c.castShadow=c.receiveShadow=!0,e.add(c)}return{loft:c,done:l}}function pr(){let e=new Uint8Array(65536);for(let t=0;t<128;t++)for(let n=0;n<128;n++){let r=n*ir*.5,i=t*ir*.5,a=((n>>2)+(t>>2))%2==0,o=226+Math.round(13*or(a?r:i)+6*ar((a?i:r)*.5)+5*or(17*r+13*i));e.set([o,o,o,255],4*(t*128+n))}let t=new We(e,128,128);return t.wrapS=t.wrapT=j,t.generateMipmaps=!0,t.magFilter=ce,t.minFilter=ue,t.needsUpdate=!0,t}function mr(e,t){let n=pr(),r=fr(e,`Swivel · stitched twill`,{roughness:.89,map:n,bumpMap:t?null:n,bumpScale:3e-4}),i=fr(e,`Swivel · graphite`,{roughness:.53,metalness:.16}),a=fr(e,`Swivel · satin steel`,{roughness:.31,metalness:.82}),o=t?32:60,s=t?8:14,c=[[.362,.148,.021,.42],[.369,.207,.04,.57],[.39,.229,.053,.74],[.438,.24,.055,.78],[.51,.249,.057,.84],[.58,.254,.066,.98],[.638,.256,.07,1],[.696,.255,.066,.97],[.75,.254,.062,1],[.82,.256,.059,.98],[.858,.26,.061,1],[.869,.259,.06,.94],[.873,.256,.057,.54],[.875,.256,.056,.38],[.878,.259,.06,1.23],[.884,.262,.062,1.07],[.911,.265,.063,1.02],[.968,.269,.064,1.02],[1.035,.271,.063,1.03],[1.079,.268,.062,1.02],[1.104,.26,.058,.99],[1.126,.238,.05,.97],[1.141,.196,.035,.92],[1.148,.134,.019,.88],[1.15,.058,.006,.84]];function l(e,t){let[n,r,i,a]=c[t],o=ur(ar(e),.64),s=ur(or(e),.51),l=dr((n-.994)/.12),u=dr((n-.656)/.124),d=dr((sr(o)-.87)/.14),f=t===0||t===c.length-1?0:d*(ar(50*n+o)+.67*ar(86*n-3*o)),p=.013*dr((sr(o)-.68)/.079)*Math.max(0,s)*(u+l)*(r/.27)**2,m=-.192-.144*(n-.42)+i*s+.037*(o*r/.27)**2+.013*u*Math.max(0,s);return[lr(r*o,n-.014*(o*r/.27)**2*l,m+.0022*f*s-p),a*(1+.051*f-13*p)]}r.loft(o,c.length,3487289,l);for(let e of[-1,1]){let n=c.slice(1,-1).map((t,n)=>l(e*cr*Math.round(o*.32)/o,n+1)[0]);i.loft(t?5:7,n.length,2697772,(e,t)=>{let r=n[t].clone();return r.x+=.0017*ar(e),r.z+=.0017*or(e),[r,1]})}if(!t)for(let e=20;e<40;e++){let t=l(cr*e/o,15)[0],n=l(cr*(e+1)/o,15)[0],r=Math.max(1,Math.round(t.distanceTo(n)/.006));for(let e=0;e<r;e++)i.loft(4,2,6644057,(i,a)=>{let o=t.clone().lerp(n,(e+.16+a*.68)/r);return o.y+=49e-5*or(i),o.z-=3e-4+49e-5*ar(i),[o,1]})}let u=[[.392,.169,.174,.35],[.396,.212,.211,.61],[.41,.247,.232,.73],[.434,.257,.241,.91],[.459,.261,.243,.95],[.471,.26,.242,.98],[.474,.258,.24,.46],[.477,.26,.242,1.24],[.487,.258,.241,1],[.508,.241,.217,1.02],[.515,.206,.187,1],[.511,.174,.163,.93],[.503,.143,.126,.9],[.498,.084,.067,.9],[.497,.033,.031,.89]];r.loft(o,u.length,3224118,(e,t)=>{let[n,r,i,a]=u[t],o=ur(ar(e)),s=ur(or(e)),c=o*r,l=i*s;return[lr(c,n+(.021*(c/.26)**2-.013*(l/.24)**4)*Math.min(1,t/2),l),a*(1-.64*dr((l+.205)/.062))]},!0);function d(e,t,n,r,a,o=i,c=s){let l=new W(e),u=l.computeFrenetFrames(a,!1),d=l.getPoints(a);o.loft(c,a+1,r,(e,r)=>[d[r].clone().addScaledVector(u.normals[r],t*or(e)).addScaledVector(u.binormals[r],n*ar(e)),1])}for(let e of[-1,1]){let n=(t,n,r)=>lr(e*t,n,r);d([n(.212,.424,.103),n(.269,.45,.095),n(.278,.613,.089),n(.272,.656,.049),n(.268,.653,-.117),n(.25,.611,-.172),n(.22,.476,-.162)],.017,.017,1513499,t?13:24);let i=[[-.169,.016,.009,.46],[-.153,.029,.016,.68],[-.12,.032,.02,.94],[.052,.035,.019,1],[.117,.032,.017,.95],[.139,.026,.014,.77],[.149,.013,.008,.63]];r.loft(t?12:20,i.length,2105638,(t,n)=>{let[r,a,o,s]=i[n];return[lr(e*(.269+.027*r)+a*ur(or(t)),.676-.63*r*r+o*ur(ar(t)),r),s]},!0)}function f(e,t,n,r,a=i,o=s){let c=sr(t.y)>.9?lr(1,0,0):lr(0,1,0),l=c.clone().cross(t);a.loft(o,n.length,r,(r,i)=>{let[a,o]=n[i];return[e.clone().addScaledVector(t,a).addScaledVector(c,o*ar(r)).addScaledVector(l,o*or(r)),1]})}let p=lr(0,1,0),m=lr(0,0,0);f(m,p,[[.069,.026],[.077,.046],[.119,.057],[.15,.052],[.165,.031],[.268,.028]],1644827),f(m,p,[[.262,.03],[.277,.03],[.279,.019],[.367,.019]],0xacafb3,a),f(m,p,[[.35,.034],[.355,.058],[.387,.132],[.412,.135]],1316121),d([lr(.07,.38,.01),lr(.143,.366,.022),lr(.18,.355,.043)],.006,.006,0x9d9c99,4,a),d([lr(.168,.357,.037),lr(.217,.356,.063),lr(.239,.355,.073)],.012,.012,1447705,4);for(let e=0;e<5;e++){let n=e*cr/5,r=or(n),o=ar(n),c=lr(.301*r,.032,.301*o),l=lr(-o,0,r),u=t?6:11;i.loft(s,u+1,2566187,(e,t)=>{let n=t/u,i=.029+.27*n,a=.132-.043*n*n,s=(.014*n-.029)*ur(or(e));return[lr(i*r-o*s,a+(.026-.011*n)*ur(ar(e)),i*o+r*s),.82+.18*ar(e)]}),f(c,p,[[0,.013],[.024,.02],[.045,.017],[.069,.016]],1973793),f(c,l,[[-.024,.024],[-.021,.032],[-.007,.032],[-.004,.017],[.004,.017],[.007,.032],[.021,.032],[.024,.024]],1250326,i,t?12:20),f(c,l,[[-.026,.009],[.026,.009]],6974317,a)}r.done(),i.done(),a.done()}function hr(e,t,n,r,i,a,o,s=256){let c=document.createElement(`canvas`);c.width=c.height=s;let l=c.getContext(`2d`);l.translate(s/2,s/2),l.scale(s/i,s/a);for(let[e,t,n,r,i,a=0]of o){l.save(),l.translate(e,t),l.rotate(a),l.scale(n,r);let o=l.createRadialGradient(0,0,0,0,0,1);o.addColorStop(0,`rgba(0,0,0,`+i+`)`),o.addColorStop(.52,`rgba(0,0,0,`+i*.7+`)`),o.addColorStop(1,`rgba(0,0,0,0)`),l.fillStyle=o,l.fillRect(-1,-1,2,2),l.restore()}let u=new _e(c);u.anisotropy=4;let d=new Ie({map:u,transparent:!0,depthWrite:!1,color:1052185}),f=new Y(new ae(i,a),d);f.position.set(t,n+8e-4,r),f.rotation.x=-Math.PI*.5,f.layers.set(1),f.renderOrder=-2,f.raycast=()=>{},e.add(f)}var Q=1250843,gr=2435116,_r=3685186,vr=2369073,yr=8946811,br=4540491,xr=0xbf5131,Sr=2184265;function Cr(e,t,n,r){let i=()=>({pos:[],colors:[],uv:[],ix:[]}),a=i(),o=i(),s=a,c=new K,l=new Z,u=new ie;function d([e,t,n],r,i,a,o=1){let l=s.pos.length/3;return s.pos.push(.001*e,.001*t,.001*n),s.uv.push(r,i),c.setHex(a).multiplyScalar(o),s.colors.push(c.r,c.g,c.b),l}function f(e){for(let t of[a,o]){let n=new ze;n.setAttribute(`position`,new R(t.pos,3)),n.setAttribute(`color`,new R(t.colors,3)),n.setAttribute(`uv`,new R(t.uv,2)),n.setIndex(t.ix),n.computeVertexNormals();let i=t===a?r.clone():new G({roughness:.36,metalness:.64});i.color.setHex(0xffffff),i.vertexColors=!0;let o=new Y(n,i);o.receiveShadow=o.castShadow=!0,e.add(o)}a=i(),o=i(),s=a}function p(e,t,r){let i=n?24:40,a=e=>Math.sign(e)*Math.abs(e)**t,o=-1;for(let t=0;t<e.length;t++){let[n,c,l,u,f,p]=e[t],m=s.pos.length/3,h=t===0||t===e.length-1?0:r;for(let e=0;e<i;e++){let r=e*Math.PI*2/i,o=a(Math.sin(r)),s=a(Math.cos(r)),m=Math.sin(r*7+t*.65)*.64+Math.sin(r*11-t*.71)*.36,g=1+h*m;d([u+o*c*g,n,f+s*l*g],(c*o-l*s)/470,n/470,p,(t===0?.34:t===1?.71:1)*(.93+.07*s+.055*m))}for(let e=0;e<i;e++){let t=(e+1)%i;o>=0&&s.ix.push(o+e,o+t,m+e,o+t,m+t,m+e)}if(t===0||t===e.length-1){let e=d([u,n,f],0,(n+l)/470,p,t===0?.35:.98);for(let n=0;n<i;n++){let r=m+n,a=m+(n+1)%i;t===0?s.ix.push(e,a,r):s.ix.push(e,r,a)}}o=m}}function m(e,t,r,i,a=[0,0,1],o=!1){let c=!o&&a[0]===1,l=new W(e.map(e=>new Z(...e))),u=(e.length-1)*(n?2:4),f=o?n?5:7:4,p=new Z(...a),m=new Z,h=new Z,g=new Z,_=-1;for(let e=0;e<=u;e++){let n=l.getPoint(e/u),a=l.getTangent(e/u),v=s.pos.length/3;m.crossVectors(a,p).normalize(),h.crossVectors(m,a).normalize();for(let a=0;a<f;a++){let l=a*2*Math.PI/f,p=o?Math.sin(l):a===0||a===3?-1:1,y=o?Math.cos(l):a<2?1:-1;g.copy(n).addScaledVector(m,(c?r:t)*.5*p).addScaledVector(h,(c?t:r)*.5*y),d([g.x,g.y,g.z],a/f*.06,e/u*.68,i,y>0?1:.72);let b=(a+1)%f;_>=0&&s.ix.push(_+a,_+b,v+a,_+b,v+b,v+a)}_=v}}function h(e,t,n,r=[0,0,1]){m(e,t,t,n,r,!0)}let g=new me;function _(e,t,n,r,i,c,f,p=0,m=!1){s=m?o:a;let{position:h,uv:_}=g.attributes,v=s.pos.length/3;u.set(0,0,p);for(let a=0;a<h.count;a++)l.set(h.getX(a)*r,h.getY(a)*i,h.getZ(a)*c).applyEuler(u),d([e+l.x,t+l.y,n+l.z],_.getX(a)*r/470,_.getY(a)*i/470,f);for(let e of g.index.array)s.ix.push(v+e);s=a}function v(e,t,n,r){_(e,t,n,11,8,7,yr,0,!0);let i=Math.sin(r),a=Math.cos(r);for(let o of[-1,1])_(e+i*12+o*3.6*a,t-a*12+o*3.6*i,n+4,2.1,22,2.5,br,r,!0);_(e+i*22,t-a*22,n+4,9,4,3,yr,r,!0),_(e+i*28,t-a*28,n+6,6,14,3,Q,r)}function y(e,t,n,r){for(let i of[-1,1])_(e+i*r/2,t,n,4,24,7,br,0,!0),_(e,t+i*10,n,r,4,7,br,0,!0);_(e,t,n+1,r,5,7,yr,0,!0)}p([[-216,105,73,0,2,Q],[-211,123,88,0,3,Q],[-186,132,95,0,3,gr],[-156,134,96,0,3,Q],[-151,133,96,0,4,_r],[-145,131,95,0,4,vr],[-84,132,98,1,1,vr],[3,129,96,2,-1,vr],[81,126,91,2,-4,vr],[126,120,87,1,-7,vr],[165,105,78,-1,-10,vr],[195,78,59,-3,-12,vr],[208,53,43,-5,-12,vr],[211,37,33,-5,-12,vr]],.55,.026);for(let e of[-1,1]){let t=e*127;p([[-179,8,35,t,0,Q],[-159,18,53,t,0,Q],[-111,22,54,t,-3,gr],[-46,18,52,t,-3,gr],[-37,20,53,t,-4,_r],[-31,18,52,t,-4,Q]],.65,.035),m([[e*52,174,-61],[e*76,135,-110],[e*94,45,-155],[e*103,-58,-151],[e*110,-111,-131]],49,15,gr,[1,0,0]),m([[e*109,-92,-129],[e*118,-147,-114],[e*118,-164,-59]],21,4,Q,[1,0,0]),m([[e*108,-96,-138],[e*132,-191,-166],[e*153,-212,-101],[e*176,-214,-50]],16,3,gr,[1,0,0]),h([[e*112,-102,83],[e*115,0,72],[e*109,83,73],[e*88,143,66],[e*51,179,59],[0,184,55]],3.4,_r)}let b=[[-133,-19,20],[-126,97,18],[-111,148,15],[-78,193,10],[-5,211,8],[69,196,10],[109,150,15],[128,91,19],[132,-21,20]];h(b,10,Q),h(b.map(([e,t,n])=>[e,t,n+4.4]),2.7,6579049),v(66,196,13,.4),v(78,188,14,.62),m([[-65,194,-19],[-52,235,-24],[-32,247,-24],[33,245,-25],[54,234,-24],[63,192,-18]],10,23,Q),m([[-40,244,-24],[-6,247,-24],[35,244,-25]],14,26,gr),p([[-181,78,18,0,86,Q],[-173,97,29,0,94,gr],[-146,106,35,0,99,vr],[-91,111,36,0,105,3158330],[-41,109,33,1,104,3158330],[-21,106,34,1,103,Q],[-14,103,32,1,102,_r],[5,99,29,0,95,gr],[21,83,19,1,85,gr]],.49,.022);let x=[[-104,-42,123],[-92,-21,132],[-51,-14,136],[2,-17,137],[73,-15,135],[101,-31,125]];h(x,8,Q),h(x.map(([e,t,n])=>[e,t,n+3.7]),2.1,9209469),v(-61,-14,140,-.29),_(4,-66,142,53,24,3,8543296,-.036);for(let e of[-1,1])_(4,-66+9*e,143.7,48,.85,.7,0xc39c6e,-.036),_(4+e*22,-66-e*.74,144,2.5,2.5,1.3,0xb0926b,0,!0);if(!n)for(let e of[-1,1]){h([[e*77,-167,120],[e*101,-138,125],[e*107,-81,125],[e*103,-42,124]],2.5,4671310);for(let t=0;t<6;t++)h([[e*145,-45-t*20,-8],[e*148,-54-t*20,2],[e*145,-65-t*20,8]],1.3,3487289,[1,0,0])}f(e);let S=-138;p([[S,542,172,0,0,Q],[-131,577,193,0,0,Q],[-114,588,201,0,0,Q],[-65,591,203,0,0,gr],[-11,590,202,0,0,gr],[-2,589,207,0,0,Q],[0,589,206,0,0,xr],[13,590,206,0,0,xr],[15,591,208,0,0,Q],[21,589,204,0,0,gr],[79,586,201,0,0,gr],[111,580,194,0,0,Q],[123,565,185,0,0,gr],[127,531,166,0,0,gr]],.31,.016);for(let e of[-1,1]){let t=e*149;m([[t,-127,191],[t,-85,205],[t,-8,212],[t,44,208],[t,107,199],[t,126,169],[t,127,87]],39,5,Q,[1,0,0]),y(t,-39,211,42);for(let e of[-1,1])h([[t+16*e,-100,205],[t+16*e,-47,210],[t+16*e,12,214],[t+16*e,93,207]],1.65,5329237);m([[e*531,-123,173],[e*543,-96,175],[e*545,-38,179],[e*548,17,178],[e*546,91,175],[e*521,122,169]],39,6,Q)}m([[-148,25,209],[-106,-22,235],[-49,-47,241],[49,-46,241],[112,-23,234],[148,25,209]],25,7,Q),m([[-62,-44,241],[0,-50,243],[64,-43,241]],34,15,gr),v(35,7,210,-.32),v(49,7,210,.16),p([[127,300,105,-98,-34,Q],[135,332,125,-98,-33,Q],[150,340,131,-98,-33,Sr],[187,344,133,-98,-33,Sr],[229,336,129,-98,-35,Sr],[239,330,127,-98,-35,Q],[244,327,124,-98,-35,5077090],[251,320,119,-98,-35,Sr],[259,292,102,-98,-35,Sr]],.38,.02);for(let e of[-347,151])m([[e,130,76],[e,157,99],[e,217,99],[e,249,88],[e,260,55],[e,261,-121],[e,239,-161],[e,148,-158]],34,5,Q,[1,0,0]),y(e,172,104,35);m([[-191,213,101],[-164,186,122],[-103,176,129],[-44,181,125],[-6,213,101]],18,7,gr),v(-221,240,93,-.33),p([[127,114,92,398,-36,Q],[141,137,111,398,-36,gr],[184,142,115,398,-36,vr],[221,139,112,398,-37,Q],[227,139,113,398,-37,_r],[234,138,111,398,-37,Q],[268,134,106,398,-37,vr],[280,118,92,398,-37,vr]],.35,.025),v(358,224,79,.17),m([[331,264,-15],[349,285,-8],[408,291,-11],[452,269,-16]],14,17,Q),p([[S,98,51,485,307,Q],[-127,123,66,485,305,Q],[-86,128,69,485,303,gr],[2,123,66,482,287,gr],[52,122,66,477,285,Q],[60,122,65,476,284,_r],[66,121,66,476,283,gr],[121,116,63,469,272,gr],[172,113,60,461,258,gr],[197,91,45,457,256,Q]],.41,.03),m([[416,183,247],[416,216,239],[456,226,237],[496,210,239],[500,174,248]],12,19,Q),m([[450,157,316],[454,87,344],[468,-23,360],[480,-111,375]],23,4,Q),y(460,34,358,25),v(512,57,351,.1),f(t),g.dispose()}var{sin:wr,cos:Tr,PI:Er}=Math;function Dr(e,t,n,r){let i=(e,t=0,n=.63)=>new G({color:e,metalness:t,roughness:n}),a=i(0xe4e1d8,.1,.32),o=i(0xc8bfa9,.83,.3),s=i(1513504,.21,.43),c=i(4413274,.33,.22),l=i(0xe6d6be),u=i(9323818,.055,.69),d=new Ie({color:0xff9e4f}),f=new Ie({color:1382682});function p(e,t,n,r,i,a){let o=new Y(t,n);return o.position.set(r,i,a),o.castShadow=o.receiveShadow=!0,e.add(o),o}function m(e,t,n,r,i,a,o,s,c=.002){return p(e,new qe(a,o,s,1,c),t,n,r,i)}function h(e,t,r,i,a,o,s,c=o){return p(e,new Be(c,o,s,n?20:36),t,r,i,a)}function g(e,t,r,i){let a=new W(i.map(e=>new Z(...e)));return p(e,new Ce(a,n?14:28,r,n?5:7),t,0,0,0)}function _(e,t,n,r,i=0){let a=new q;return a.position.set(t,n,r),a.rotation.y=i,e.add(a),a}let v=_(e,0,.217,0),y=_(v,-.102,0,.286,1.26);y.userData.id=`bed`,h(y,s,0,.008,0,.092,.015),h(y,a,0,.082,0,.093,.139,.088),h(y,o,0,.152,0,.089,.009),h(y,a,0,.162,0,.088,.013,.081);let b=document.createElement(`canvas`);b.width=512,b.height=96;let x=b.getContext(`2d`);x.fillStyle=`#ccc9c1`,x.fillRect(0,0,512,96);for(let e=3;e<96;e+=6)for(let t=1;t<512;t+=6)t<42||t>470||(x.fillStyle=`#413d39`,x.beginPath(),x.arc(t+(e%12==3?0:3),e,1.9,0,Er*2),x.fill());let S=new _e(b);S.colorSpace=B,S.anisotropy=4;let C=new G({map:S,roughness:.6});p(y,new Be(.0918,.0936,.051,n?24:48,1,!0),C,0,.048,0),h(y,s,0,.116,.087,.019,.005).rotation.x=Er/2,h(y,f,0,.116,.09,.012,.003).rotation.x=Er/2,m(y,o,0,.089,.09,.019,.003,.003);let w=_(y,0,.168,0);w.name=`oscillation`,h(w,a,0,.017,0,.071,.037,.046);function T(e,t,r,i,a){let o=Array.from({length:48},(n,r)=>new Z(e*Tr(Er*r/24),t*wr(Er*r/24),0));p(w,new Ce(new W(o,!0),n?42:76,i,n?6:9,!0),a,0,.239,r)}T(.106,.212,0,.028,a),T(.105,.211,.024,.007,o),T(.101,.207,.027,.005,s),T(.092,.198,.023,.006,a),T(.087,.193,.018,.0025,d),T(.104,.21,-.022,.008,a),g(e,s,.003,[[-.184,.235,.269],[-.273,.22,.337],[-.365,.218,.36],[-.363,.045,.36],[-.364,-.134,.25]]);for(let e=0;e<3;e++){let t=_(v,.107,e*.018,.108,[.19,-.055,.33][e]),n=[c,s,u][e],r=.207-.012*e,i=.134-.007*e;for(let e of[.001,.017])m(t,n,0,e,0,r,.002,i);m(t,l,0,.009,0,r-.007,.014,i-.006),m(t,n,0,.009,-i/2+.001,r,.017,.005);for(let e of[.005,.009,.013])m(t,o,r/2-.003,e,0,.0013,6e-4,i-.007)}let E=_(v,.039,0,-.045,.61);for(let e=0;e<4;e++)m(E,l,.001*e,.001+.0012*e,-.003*e,.113,.001,.067).rotation.y=e*.109;let D=_(v,.128,.004,.003,.98);h(D,s,0,0,0,.0036,.152).rotation.z=Er/2,h(D,o,.072,0,0,.0039,.009).rotation.z=Er/2;let O=_(v,.096,.066,.094,.19);for(let e of[-1,1]){let t=p(O,new Oe(.026,.0022,6,26),s,0,0,e*.034);t.rotation.y=Er/2,t.rotation.z=-.42,t.scale.y=.74,t.rotation.x=.45,g(O,o,.0018,[[0,0,e*.06],[.031,.003,e*.04],[.032,.005,-e*.041],[.023,.01,-e*.061]])}g(O,s,.002,[[0,.003,-.012],[0,.008,0],[0,.003,.012]]);let k=new G({vertexColors:!0,metalness:.18,roughness:.195}),A=(e,t,r,i,o)=>{let s=_(e,t,0,r,.46*o);s.scale.setScalar(i);let d=[[0,.006],[.031,.006],[.038,.001],[.043,.005],[.045,.019],[.043,.033]];for(let e=0;e<5;e++){let t=.037+e*.014;d.push([.041,t],[.044,t+.004],[.044,t+.011])}d.push([.04,.112],[.042,.186],[.045,.191],[.045,.208],[.042,.214],[.045,.218],[.043,.228],[.036,.245],[.019,.266],[.014,.272],[.014,.287],[0,.287]);let f=new V(d.map(([e,t])=>new J(e,t)),n?19:31),m=f.attributes.position,g=new Te(new Float32Array(m.count*3),3),v=new K([3765600,0xaccad1,7507090,2446662][o]);for(let e=0;e<m.count;e++){let t=m.getY(e),n=Math.atan2(m.getX(e),m.getZ(e)),r=1+(t<.034?.074:t<.114?.025:0)*Tr(6*n),i=(.79+.18*Tr(9*n)+.06*wr(21*n))*(t<.034?.68:t>.219?1.32:1);m.setXYZ(e,m.getX(e)*r,t,m.getZ(e)*r),g.setXYZ(e,v.r*i,v.g*i,v.b*i)}f.setAttribute(`color`,g),f.computeVertexNormals(),p(s,f,k,0,0,0),h(s,l,0,.149,0,.0427,.065,.044);let y=[c,a,c,u][o];for(let e of[.121,.125,.176])h(s,y,0,e,0,.0443,.002);h(s,a,0,.274,0,.019,.003),h(s,y,0,.287,0,.016,.02),h(s,y,0,.138,.043,.012,.003).rotation.x=Er/2};return A(v,-.239,-.367,1.08,0),A(v,-.079,-.403,.89,1),A(v,-.2,-.23,.72,2),A(_(t,.061,.019,0),0,0,1.14,3),{base:y,head:w,update:(e,t,n)=>{w.rotation.y=r?0:Math.sin(n*1.67)*.54,f.color.setHex(t?5236444:2499877),d.color.setRGB(.43+e*2.7,.36+e*.51,.298+e*.04)}}}var{sin:Or,cos:kr,exp:Ar,PI:jr,abs:Mr,max:Nr,min:Pr}=Math,Fr=e=>Ar(-e*e),Ir=(e,t,n)=>X.smoothstep(n,e,t);function Lr(e,t,n,r,i){let a=new ae(1,1,e,t),o=a.attributes.position,s=new Te(new Float32Array(o.count*3),3),c=new Z;for(let l=0;l<o.count;l++){let u=l%(e+1)/e,d=Math.floor(l/(e+1))/t,f=Math.max(.16,n(u,d,c));o.setXYZ(l,c.x,c.y,c.z),a.attributes.uv.setXY(l,u*r,d*i),s.setXYZ(l,f,f*(.958+.042*f),f*(.896+.104*f))}return a.setAttribute(`color`,s),a.computeVertexNormals(),a}var Rr=[[-.862,-.195,.47],[-.831,-.102,.64],[-.794,.007,.76],[-.73,.074,.9],[-.61,.086,.92],[-.38,.092,.98],[-.18,.109,.89],[-.032,.094,.74],[.043,.081,.43],[.064,.108,.41],[.013,.151,.6],[-.036,.189,.89],[.006,.222,1.03],[.117,.212,1],[.249,.134,.87],[.443,.104,.99],[.61,.086,.97],[.724,.071,.96],[.787,.012,.75],[.812,-.115,.63],[.855,-.205,.54]];function zr(e,t){let n=Math.min(Math.floor(e),Rr.length-2),r=e-n,i=Rr[Nr(0,n-1)][t],a=Rr[n][t],o=Rr[n+1][t],s=Rr[Pr(n+2,Rr.length-1)][t];return a+.5*r*(o-i+r*(2*i-5*a+4*o-s+r*(3*a-3*o+s-i)))}function Br(e,t,n,r){let i=n.clone(),a=r.clone(),o=r.clone();i.side=a.side=2,i.vertexColors=a.vertexColors=!0,i.normalScale.set(.27,.27),a.normalScale.set(.26,.26),o.color.setHex(0xcbbca6);function s(e,t,n,r){let i=new Y(t,n);return i.name=r,i.castShadow=i.receiveShadow=!0,e.add(i),i}function c(e,n,r,i=!1){let a=new W(n,i);s(e,new Ce(a,n.length,r,t?4:6,i),o,`cotton binding`)}let l=(e,n,r)=>{let i=[];for(let e=0;e<=(t?56:132);e++){let a=new Z;n(r,e/(t?56:132),a),i.push(a)}c(e,i,.004)},u=(e,t,n)=>{let r=t*(Rr.length-1),i=zr(r,0),a=zr(r,1),o=-.83+2.059*e,s=Ir(.874,1.19,o),c=Ir(-.81,-.43,o),l=.067+.34*o+.074*Or(4*o-.38)-.043*kr(8*o+.12),u=Ir(3,8,r)*(1-Ir(13,17,r)),d=r<8?Ir(-.73,.043,i):r<=13?1:Nr(0,(.724-i)/.607),f=u*(1-Ir(-.58,.024,o)),p=i*(1-f)+f*(r-10)*.059+d*l,m=Nr(0,o-.902),h=Ir(.69,.86,Mr(i)),g=o-.96*m+.109*Math.tanh(m/.109)+(.075+.038*Or(12*p)+.039*Or(6*p+.5))*(1-c),_=.39*Or(13*p+o*6)+.96*Or(10*o+p*4)+.48*kr(12*p-5*o),v=Fr((r-11.9)/2.45)*Ir(-.74,-.41,o),y=.123*Fr((o+.39)/.34)*Fr((p+.071)/.39)+.098*Fr((o-.61)/.34)*Fr((p-.56)/.29),b=.54+Pr(.46,Mr(Or(5.3*o-3*p))),x=Or(14*o-12*p+_)*.021+kr(22*p+9*o+_)*.015,S=Or(34*o+16*p+_*2)*.0079+Or(43*p-22*o+_*1.7)*.0063,C=Fr((o+.461)/.27)+.48*Fr((p-.53)/.22)+.69*Fr((o-.861)/.31),w=(.0033*kr(73*p+50*o+_*3)+.0031*Or(92*o-31*p+.6*_))*(1+1.35*C),T=Fr((o-.246*Or(p*5)-.28)/.054)*Fr((p+.47)/.41),E=Fr((o+.49)/.32)*(.5+.5*Or(25*p+_)),D=x*b+S+w-.037*T-.028*E,O=(a*(1-f)+f*(.097+.041*Fr((r-11)/2.58)))*(.31+.69*c)-.029*Fr((o+.452)/.171)*u+v*(.035*Or(o*6.4+1)+.022*kr(o*10.4))+(1-.7*h)*(y*(.19+.81*c)+D*(1-.26*u))-.895*m-.055*h*s+.02*h*Or(o*21+i*2),k=.02*Or(18*o+2.7*i)+.013*Or(30*o-14*i);n.set(g+s*(.013*Or(18*p+2*o)+.021*kr(10*p)+w),O,p+h*k+.015*Or(o*13+p*2)+.007*kr(26*o+4*p));let A=.57+.43*c;return(zr(r,2)*(1-f)+.92*f)*A*(.94+D*2.7+w*4-.19*T-.13*E)*(1-.18*s)};s(e,Lr(t?82:158,t?88:186,u,1.51,1.72),i,`folded ecru duvet`),l(e,u,0),l(e,u,1);for(let n of[0,1]){let r=[],i=t?65:108;for(let e=0;e<=i;e++){let t=new Z;u(e/i,n,t),r.push(t)}c(e,r,.004)}s(e,Lr(t?24:56,t?28:64,(e,t,n)=>{let r=(e-.5)*1.944,i=(t-.5)*1.46,a=Ir(.66,.735,Mr(i)),o=Or(23*r+11*i+Or(28*i));return n.set(r,.012+.0037*o-.034*a-.032*Ir(.887,.973,Mr(r)),i),.58+.076*o+.196*a-.29*Fr((r+.73)/.21)},1.3,1.2),a,`fitted sheet`);function d(n,r,o,l,u,d,f,p,m){let h=new q;h.position.set(n,r,o),h.rotation.set(.053*kr(m),p,f,`YXZ`),e.add(h);let g=e=>(t,n,r)=>{let i=2*t-1,a=2*n-1,o=Mr(i),s=Mr(a),c=1-o,f=1-s,p=1-Ir(0,.1,Pr(c,f)),h=Fr((Pr(c,f)-.076)/.028),g=Or(5*a+2.7*i+m)+.5*Or(12*i-5*a+m*3),_=kr(27*a+7*i+Or(11*i+m))*Fr((c-.136)/.142)+Or(27*i-7*a+kr(6*a+m))*Fr((f-.139)/.153),v=Nr(0,(1-i**4)*(1-a**4))**.45,y=i*a*(.022+.012*g),b=d*(1-.29*Fr((i-.11)/.49)*Fr((a-.07)/.31))+.007*g+.013*_,x=.013*Or(a*9+2.4*i+m)+.006*Or(i*11-6.2*a+.34*m),S=e*v*(b-.017*h)+y+.71*x+.005*g*p;return r.set(i*l*(.922+.099*a*a+.025*g),S,a*u*(.934+.084*i*i+.016*g)),.86+.074*e*v-.128*h+.052*_+.029*g},_=t?22:42,v=t?32:60,y=g(1);for(let e of[-1,1]){let t=Lr(_,v,g(e),.53,.81);if(e<0){let e=t.index.array;for(let t=0;t<e.length;t+=3){let n=e[t];e[t]=e[t+1],e[t+1]=n}t.computeVertexNormals()}s(h,t,m===3?a:i,`washed pillowcase`)}let b=[];for(let e=0;e<2*(_+v);e++){let t=new Z,n=e-_-v;e<_?y(e/_,0,t):n<0?y(1,(e-_)/v,t):n<_?y(1-n/_,1,t):y(0,1-(n-_)/v,t),b.push(t)}c(h,b,.0024,!0)}d(-.741,.16,-.314,.207,.308,.085,-.37,-.06,1),d(-.746,.164,.307,.214,.321,.091,-.19,.071,2),d(-.72,.302,.038,.187,.295,.088,-.842,-.29,3)}var Vr=new WeakMap,{sin:Hr,cos:Ur,PI:Wr,abs:Gr}=Math,$=(e,t,n)=>new Z(e,t,n),Kr=(e,t)=>Math.sign(e)*Gr(e)**t;function qr(){let e=[],t=[],n=[],r=[],i=new K;function a(a,o,s,c,l){let u=e.length/3,d=a+ +!s;i.setHex(c);for(let s=0;s<=o;s++)for(let c=0;c<d;c++){let f=c/a,p=s/o,[m,h,g=1]=l(f,p,c,s);if(e.push(m.x,m.y,m.z),n.push(f,p),t.push(i.r*h,i.g*h,i.b*h,g),s===o||c===a)continue;let _=u+s*d+c,v=u+s*d+(c+1)%d;r.push(_,v,_+d,v,v+d,_+d)}}function o(e,t,n,r,i=1){let o=$(0,0,0),s=$(0,0,0),c=$(1,0,0),l=$(0,0,0),u=new x,d=e.length-1;a(n,d,!0,r,(n,r,a,f)=>{a||(l.subVectors(e[Math.min(f+1,d)],e[Math.max(0,f-1)]).normalize(),f?c.applyQuaternion(u.setFromUnitVectors(o,l)):(Gr(l.x)>.8&&c.set(0,1,0),c.addScaledVector(l,-c.dot(l)).normalize()),o.copy(l),s.crossVectors(o,c));let p=2*Wr*n,m=typeof t==`number`?t:t[f];return[e[f].clone().addScaledVector(c,m*Ur(p)).addScaledVector(s,m*Hr(p)),1,i]})}function s(i,a){let o=new ze;o.setAttribute(`position`,new R(e,3)),o.setAttribute(`uv`,new R(n,2)),o.setAttribute(`color`,new R(t,4)),o.setIndex(r),o.computeVertexNormals();let s=new Y(o,a);s.castShadow=s.receiveShadow=!0,i.add(s)}return{patch:a,tube:o,add:s}}function Jr(e,t,n){let r=e.parent??e,i=Vr.get(r);i||(i=[new G({vertexColors:!0,metalness:.89,roughness:.177,envMapIntensity:1.55}),new G({vertexColors:!0,transparent:!0,side:2,depthWrite:!1,forceSinglePass:!0,roughness:.24,metalness:.035,envMapIntensity:1.2}),new G({vertexColors:!0,side:2,roughness:.944})],Vr.set(r,i));let a=qr(),o=qr(),s=qr(),c=t?8:12,l=t?4:8,u=(n?-.444:-.441)+.015,d=e=>[$(e*.183,-.021,-.177),$(e*.183,-.021,.18),$(e*.2,u,.212),$(e*.201,u,-.184)],f=[...d(-1),...d(1).reverse()],p=[f[0]];for(let e=1;e<f.length-1;e++){let t=f[e],n=e===3||e===4?.038:.048,r=t.clone().lerp(f[e-1],n/t.distanceTo(f[e-1])),i=t.clone().lerp(f[e+1],n/t.distanceTo(f[e+1]));for(let e=0;e<=l;e++){let n=e/l;p.push(r.clone().multiplyScalar((1-n)**2).addScaledVector(t,2*n*(1-n)).addScaledVector(i,n*n))}}p.push(f[f.length-1]),a.tube(p,.0116,c,0xc5c9ca);for(let e of[-1,1]){for(let t of[-.103,.122]){let n=[-.021,-.018,.018,.021].map(n=>$(e*(.2005-.003*(t+n)),u,t+n));a.tube(n,[.0115,.015,.015,.0115],c,4276287);let r=[-.018,-.012,-.009,.006,.008].map(n=>$(e*.183,n,t));a.tube(r,[.011,.016,.018,.018,1e-4],c,0xa3a5a5)}a.tube([-.171,-.179,-.184].map(t=>$(e*.183,-.021,t)),[.0118,.0116,.001],c,4802632)}a.add(e,i[0]);let m=new W([$(.188,-.024,.216),$(.211,.001,.205),$(.218,.006,.176),$(.221,.001,.09),$(.214,-.004,-.046),$(.209,.005,-.133),$(.214,.035,-.173),$(.221,.109,-.193),$(.224,.211,-.201),$(.22,.312,-.223),$(.215,.347,-.23),$(.188,.363,-.234)]),h=t?14:28,g=t?16:30;function _(e,t){let n=m.getPoint(t),r=e*2-1,i=X.smoothstep(t,.4,.68);return n.x*=r,n.y+=r*r*(.014*(1-i)-.019*X.smoothstep(t,.73,1)),n.z+=r*r*(.035*i-.021*(1-X.smoothstep(t,0,.24))),n}o.patch(h,g,!1,0xe3edfa,(e,t)=>{let n=(2*e-1)**6;return[_(e,t),.87+.11*n,.43+.23*n+.08*Ur(t*Wr*2)]});let v=[];for(let e=0;e<h;e++)v.push(_(e/h,0));for(let e=0;e<g;e++)v.push(_(1,e/g));for(let e=h;e>0;e--)v.push(_(e/h,1));for(let e=g;e>=0;e--)v.push(_(0,e/g));o.tube(v,.0048,t?5:8,0xdae4ed,.73),o.add(e,i[1]);function y(e,n,r,i,a,o,c,l,u){let d=Ur(l),f=Hr(l);function p(e,t){let s=e*2*Wr,l=(t-.5)*Wr,p=Math.max(1e-8,Ur(l))**.61,m=Kr(Hr(s),.73)*p,h=Kr(Ur(s),.78)*p,g=Hr(9*m+1.8*Hr(h*2.7+u)+u)+.36*Hr(17*h+2*m),_=(.5+.5*Ur(13*m-2*h*h+u))**3,v=a*(m+.036*g*p+.045*h),y=c*(h+.055*p*Hr(6*m+u)+.029*g*p),b=o*(Kr(Hr(l),.68)+t*(.14*g-.21*_+.1*h));return[$(n+d*v+f*y,r+b,i-f*v+d*y),(.59+.44*t)*(.96+.09*g-.29*_)]}let m=t?18:36;if(s.patch(m,t?9:16,!0,e,p),t&&r<.09)return;let h=Array.from({length:m+1},(e,t)=>p(t/m,.49+.038*Hr(4*Wr*t/m+u))[0]);s.tube(h,.0018,t?3:5,e)}let b=n?1:-1;if(y(n?5256249:9467495,.006,.034,.045,.195,.023,.156,-.08*b,.47),y(1907490,-.015*b,.078,.049,.189,.044,.147,.165*b,2.1),y(n?2697772:1513504,.027*b,.126,.024,.159,.039,.096,-.23*b,5.4),y(2697003,-.018*b,.098,.161,.155,.037,.053,.21*b,1.3),n){let e=new W([$(.221,.046,-.093),$(.219,.107,-.116),$(.215,.237,-.142),$(.222,.35,-.164),$(.228,.379,-.181),$(.233,.391,-.218),$(.232,.38,-.254),$(.228,.351,-.269),$(.22,.242,-.264),$(.225,.053,-.251),$(.234,-.125,-.256)]);function n(t,n){let r=e.getPoint(n),i=t*2-1,a=Math.exp(-((n-.5)**2)*63),o=1-2*X.smoothstep(n,.4,.61),s=i+.086*(n-.47)*Hr(5*i+2)+.032*Hr(8*n+3*i),c=Hr(17*s+.38*Hr(n*11))+.42*Hr(33*s+.9)+.16*Ur(58*s-2*n),l=.011*c+.008*Hr(6*s+n*3);return r.x=r.x*i-.013+.011*Hr(n*5.7),r.y+=a*(.53*l-.014*i*i)+(1-a)*(.039*i+.018*Hr(6*i+n)-.034*i**4),r.z+=o*l+.012*i*i,[r,(.8+.146*c+.044*Hr(53*s))*(.8+.21*a)]}let r=t?32:56,i=t?20:36;s.patch(r,i,!1,0xa89381,n);for(let e of[0,1])s.tube(Array.from({length:i+1},(t,r)=>n(e,r/i)[0]),.0031,t?4:6,9929071),s.tube(Array.from({length:r+1},(t,i)=>n(i/r,e)[0]),.0038,t?4:6,0x9e8776)}s.add(e,i[2])}var Yr=[[1974304,3487802,2631464,4342077,1381913,1.04,1.08,1.19],[0xc6b898,0xe5d6b7,9536625,0xefe9d9,7559505,.96,.91,.83],[4143158,6706505,3222569,9927005,2629920,1.01,1.06,1.04],[0x9c9b95,0xd3cfc5,0xebe6d9,0xf5f2eb,4868945,.98,.89,1.08],[1513500,3750202,4736581,7828850,1578777,1,.96,.97],[0xe3e1d8,0xf5f1e7,0xece7df,0xecece6,0x9d998e,.99,.97,1.03],[1910324,3159882,1513505,2369337,0xb0293b,1.05,1.02,1.09]];function Xr(e,t){let n=t?16:30,r=new K,i=0,a=0,o=0,s=1,c=0,l=()=>({pos:[],colors:[],ix:[]}),u=l(),d=l(),f=d;function p(e,t,n,r){i=e,a=t,o=n,s=Math.cos(r),c=Math.sin(r)}function m([e,t,n],l,u=1){let d=f.pos.length/3;return f.pos.push((i+e*s+n*c)*.001,(a+t)*.001,(o+n*s-e*c)*.001),r.setHex(l).multiplyScalar(u),f.colors.push(r.r,r.g,r.b),d}function h(e,t,n,r=!0){for(let i=0;i<n-+!r;i++){let r=(i+1)%n;f.ix.push(e+i,e+r,t+i,e+r,t+r,t+i)}}function g(e,t,n){let r=f.pos.length/3;for(let[i,a,o]of e)m([i-t[0],a-t[1],o-t[2]],n,.7),m([i+t[0],a+t[1],o+t[2]],n,1.09),r+2<f.pos.length/3&&(h(r,r+2,2,!1),r+=2)}for(let e=0;e<Yr.length;e++)for(let r of[-1,1]){let[i,a,o,s,c,l,_,v]=Yr[e],y=e===6,b=e*2+(r+1)/2,x=y?r*.088-.045:.018*Math.sin(b*7.61)+r*.024;p(y?382+r*59:(b%4-1.51)*136,y?.4:34+Math.floor(b/4)*155,y?340+r*6:Math.sin(b*4.3)*6,x);let S=e=>26*v+(e-26)*_,C=e===3||e===6?c:a,w=e===1?6640451:e===5?0xb7b2a7:1513755,T=[[119,-110,50,0,0,w],[126,-117,54,6,7,w],[127,-118,55,8,9,o],[126,-118,54.5,19,24,o],[124,-116,52,21,26,o]];t||T.splice(3,0,[127,-118,55.4,11,12,o],[126,-118,54,14,16,o]);let E=[[124,-116,52,21,26,a],[121,-115,51,32,41,a],[113,-113,49,41,57,a],[108,-113,48,44,59,i],[88,-112,46,49,73,i],[65,-111,43,52,84,i],[43,-110,40,59,91,a],[18,-109,37,74,97,a],[-5,-108,34,89,102,a],[-18,-106,33,96,105,C],[-23,-102,28,95,105,c],[-26,-98,25,88,100,c],[-32,-94,22,44,51,1118483]];function D(e,t,n=!1){let[i,a,o,s,c]=e,u=Math.cos(t),d=Math.sin(t),f=(i+a+(i-a)*u)*.5,p=Math.max(0,-f/117),m=Math.max(0,f/126),h=(1-u)*.5,g=o*(.97+.16*u+.09*Math.sin(u*4.7))*d-r*m*m*6+r*3*Math.exp(-((f+18)**2)/1100),_=s+(c-s)*h,y=m**5*12+p**6*4;return[g,(n?_*v:S(_))+y,f*l]}function O(e,t){let r=-1;for(let i=0;i<e.length;i++){let o=e[i],s=f.pos.length/3;for(let r=0;r<n;r++){let s=r/n*Math.PI*2,c=Math.cos(s),l=!t&&i>3&&i<9&&c<-.66,u=t?i===0?.37:i===1?.71:1:i===0?.51:i===e.length-1?.14:i===e.length-2?.41:1;m(D(o,s,t),l?a:o[5],u*(.92+.08*c))}if(r>=0&&h(r,s,n),t&&i===0||!t&&i===e.length-1){let e=m(t?[0,.12,0]:[0,38,-62],o[5],.15);for(let t=0;t<n;t++)f.ix.push(e,s+(t+1)%n,s+t)}r=s}}f=d,O(T,!0),f=u,O(E,!1);function k(e,t,n=0){let r=e*3.89,i=Math.floor(r)+5,a=D(E[i],t*.61),o=D(E[i+1],t*.61),s=r%1;return[a[0]+(o[0]-a[0])*s,a[1]+(o[1]-a[1])*s+1.3+n,a[2]+(o[2]-a[2])*s+n*.48]}let A=t?4:6,j=-1;for(let e=0;e<=5;e++){let t=f.pos.length/3;for(let t=0;t<=A;t++){let n=t/A*2-1,r=k(Math.min(1,e/4),n*.85);e===5&&(r[1]+=10-5*n*n,r[2]-=5),m(r,e===5?C:i,t===0||t===A?.58:1)}j>=0&&h(j,t,A+1,!1),j=t}let M=t?4:5;for(let e=0;e<M;e++)for(let n of[-1,1]){let r=.14+e*(.73/(M-1)),i=t?4:7,o=[];for(let e=0;e<=i;e++){let t=e/i*2-1;o.push(k(r+t*n*.069,t,1.3+(1-t*t)*(n===1?4.7:2.1)))}if(g(o,[0,1.06,-1.69],s),!t){let e=k(r+.069,n,1.6),t=m(e,2367780);for(let r=0;r<8;r++){let i=r*Math.PI/4,o=Math.cos(i)*3.1;m([e[0]+o,e[1]+Math.sin(i)*1.6-o*n*.39,e[2]-Math.sin(i)*2.65],a,1.5),f.ix.push(t,t+1+r,t+1+(r+1)%8)}}}let N=[];for(let e=-Math.floor(n*.21);e<=Math.floor(n*.21);e++){let t=e*Math.PI*2/n,r=D(E[3],t);r[0]+=Math.sin(t)*.5,r[1]+=.51,r[2]+=Math.cos(t)*.59,N.push(r)}g(N,[0,.78,-.32],a);for(let t of[-1,1]){let n=[];for(let e=0;e<=8;e++){let r=D(E[e],t*(1.93-e*.102));r[0]+=t*.72,n.push(r)}g(n,[0,.42,1.65],e===6?c:a)}if(!t){let e=[];for(let t=2;t<=9;t++){let n=D(E[t],Math.PI);n[2]-=.95,e.push(n)}g(e,[5,0,0],C);for(let e=-8;e<=8;e++){let t=[];for(let n of[-.024,.024]){let r=e*.086+n,i=D(E[2],r);i[0]+=Math.sin(r)*1.35,i[1]+=.76,i[2]+=Math.cos(r)*1.37,t.push(i)}g(t,[0,.41,-.29],s)}}}f=d,p(0,499,0,-.021);function _(e,t,n,r,i){let a=[[e-4,0,t],[e,0,t-4],[e,0,4-t],[e-4,0,-t],[4-e,0,-t],[-e,0,4-t],[-e,0,t-4],[4-e,0,t]],o=-1;for(let[e,t,s]of[[n,.988,.52],[n+2,1,.84],[n+r-2,1,1],[n+r,.99,1.09]]){let n=f.pos.length/3;for(let[n,,r]of a)m([n*t,e,r*t],i,s);o>=0&&h(o,n,8),o=n}let s=m([0,n+r,0],i,1.08);for(let e=0;e<8;e++)f.ix.push(s,o+e,o+(e+1)%8)}_(194,116,0,112,0xd9d8d1),_(199,120,110,27,0xf2f1e9),g([[-102,57,116.6],[104,57,116.6]],[0,26,0],0xb94445),g([[-102,80,116.8],[104,80,116.8]],[0,.88,0],0xe69084);let v=m([0,110,117.1],3683381);for(let e=0;e<=12;e++){let t=e*Math.PI/12;m([18*Math.cos(t),110-14*Math.sin(t),117.1],5064260),e&&f.ix.push(v,v+e+1,v+e)}for(let t of[d,u]){let n=new ze;n.setAttribute(`position`,new R(t.pos,3)),n.setAttribute(`color`,new R(t.colors,3)),n.setIndex(t.ix),n.computeVertexNormals();let r=new G({vertexColors:!0,roughness:t===d?.66:.87,side:2}),i=new Y(n,r);i.receiveShadow=i.castShadow=!0,e.add(i)}}async function Zr(e,t,n,i,a){let o=new q;e.add(o);let s=new ye;async function c(e,t,i){let a=await s.loadAsync(r+`materials/`+e+`.webp`);return a.wrapS=a.wrapT=j,a.repeat.set(t,i),a.anisotropy=n?2:8,e.endsWith(`albedo`)&&(a.colorSpace=B),a}let[l,u,d,f,p]=await Promise.all([c(`oak-albedo`,1.96,2.1),c(`oak-normal`,1.96,2.1),c(`oak-roughness`,1.96,2.1),c(`weave-normal`,5,5),c(`weave-roughness`,5,5)]),m=(e,t={})=>new G({color:e,...t}),h=m(0xd79c89,{map:l,normalMap:u,normalScale:new J(.58,.58),roughness:1.55,roughnessMap:d,envMapIntensity:.35}),g={value:1},_=rr(n,g,t.sponsor,a),v=e=>m(e,{normalMap:f,normalScale:new J(.44,.44),roughnessMap:p,roughness:.97}),y=v(0xe2d6c2),b=v(0xffeed9),x=v(2631992),S=v(7575967),C=m(0xb9c2c2,{metalness:.78,roughness:.25}),w=m(0xf6ede5,{roughness:.3}),T=0xf2e5d1,E=1316121,O=0xe6e1d8,k=new Map,A=1057,M=()=>(A=Math.imul(A,1664525)+0x3c6ef35f>>>0)/4294967296;function N(e){return typeof e==`number`?(k.has(e)||k.set(e,m(e,{roughness:.66})),k.get(e)):e}function P(e,t,n,r,i,a){let o=new Y(t,N(n));return o.position.set(r,i,a),e.add(o),o.receiveShadow=!0,o.castShadow=n!==_,o}let F=(e,t,r,i,a,o,s,c,l=0)=>P(e,l?new qe(o,s,c,n?1:2,l):new me(o,s,c),t,r,i,a),I=(e,t,r,...i)=>P(e,new Ce(new W(i.map(e=>new Z(...e))),n?13:24,r,8),t,0,0,0),L=(e,t,n,r,i,a,o,s=a)=>P(e,new Be(a,s,o,24),t,n,r,i),R=(e,t,n,r=0)=>{let i=new q;return o.add(i),i.position.set(e,t,n),i.rotation.y=r,i},z=-.745,ee=2.86,te=.6849999999999999,ne=P(o,new ae(4.23,4.14),h,-.05,z,0);ne.rotation.x=-Math.PI*.5,ne.castShadow=!1,F(o,_,-.05,2.1149999999999998,0,4.2,.08,4.18);for(let e of[-2.129,1.989])F(o,_,e,te,0,.08,ee,4.03),F(o,O,e+(e>0?-.048:.048),-.699,0,.03,.095,4.02,.005);F(o,_,-.07,te,2.01,4.1,ee,.088),F(o,O,-.07,-.699,1.954,4.1,.095,.028,.006);let re=(e,t,n,r)=>F(o,_,(e+t)/2,(n+r)/2,-2.015,t-e,r-n,.115);re(-2.11,-.115,z,2.11),re(1.184,1.965,z,2.11),re(-.115,1.184,z,.115),re(-.115,1.184,1.584,2.11),F(o,O,-.07,-.699,-1.944,4.05,.095,.027,.005);let ie=R(.535,.86,-1.997);ie.userData.id=`window`,t.window=ie;let oe=er(ie,n,i);for(let e of[-.61,.61])F(ie,O,e,0,.018,.072,1.47,.085,.006),F(ie,w,e,0,.072,.036,1.46,.036,.005);for(let e of[-.699,.68])F(ie,O,0,e,.031,1.31,.102,.107,.009);F(ie,w,0,-.754,.08,1.39,.047,.259,.006);let se=new D(0xcce7ff,2.93,4.2,1.7);se.position.set(.66,.83,-1.76),e.add(se);let V=R(1.337,.316,1.92,Math.PI);F(V,O,0,0,0,.984,2.13,.066,.008);for(let e of[-.472,.472])F(V,w,e,0,.032,.079,2.18,.076,.008);F(V,w,0,1.078,.032,1.018,.086,.076,.007);for(let e of[-.56,.401])F(V,w,0,e,.033,.69,e<0?.65:1.04,.02,.01),F(V,O,0,e,.045,.643,e<0?.606:.992,.014,.006);F(V,C,.34,-.108,.05,.058,.202,.019,.008),I(V,C,.014,[.347,-.06,.049],[.34,-.06,.115],[.296,-.059,.126],[.21,-.06,.126]);for(let e of[-1.94,1.93])for(let t of[-1.695,.803])F(o,O,t,.158,e,.116,.094,.035,.01),F(o,w,t,.158,e-Math.sign(e)*.021,.061,.048,.014,.006);let H=R(-1.04,1.03,-1.91);for(let[e,t,n,r,i]of[[-.24,.095,.22,.21,2322257],[.027,-.029,.38,.54,1522540],[.321,.071,.157,.298,2975661]]){F(H,i,e,t,0,n,r,.012);for(let i of[-1,1])L(H,C,e+i*n*.41,t+r*.439,.012,.007,.012).rotation.x=1.57}I(H,0xbe874b,.006,[-.11,.12,.021],[-.059,.165,.021],[-.065,-.151,.021],[.005,-.157,.021],[.011,.133,.021],[.079,.123,.021],[.086,-.158,.021],[.154,-.146,.021],[.151,.114,.021]);for(let e=0;e<4;e++)F(H,0xbb513b,.321,.019+e*.043,.015,.111-e*.022,.035,.016).rotation.z=e*.36;let ce=R(.53,-.738,-.948);F(ce,S,0,0,0,1.726,.014,.75,.007);for(let e of[-1,1])for(let t=0;t<3;t++)F(ce,4745082,0,.008,(.36-t*.011)*e,1.71,.002,.003);for(let e=-3;e<=3;e++)for(let t=-1;t<2;t++)F(ce,6981258,e*.213,.008,t*.205,.053,.001,.083).rotation.y=.19;let le=t.bed;le.position.set(-1.086,-.231,0),le.userData.id=`bed`,F(le,x,-.015,-.298,0,1.935,.321,1.44,.05);for(let e of[-.82,.82])for(let t of[-.59,.59])F(le,x,e,-.484,t,.088,.06,.088,.008);F(le,y,0,-.124,0,1.957,.238,1.475,.093),Br(le,n,b,y);let ue=R(-1.691,-.517,1.32);F(ue,O,0,0,0,.69,.434,.995,.012);for(let e of[-.24,.24])F(ue,w,.354,0,e,.016,.4,.466,.006),F(ue,C,.371,.12,e,.035,.021,.13,.006);let de=R(-1.78,-.31,-.85);F(de,T,0,0,0,.395,.039,.249,.012);for(let e of[-1,1])F(de,C,e*.161,-.211,0,.021,.416,.197);let U=Dr(ue,de,n,i);t.fan=U.base;for(let e of[-1,1])Jr(e<0?R(-1.759,-.301,-1.467,1.45):R(.534,-.304,1.652,Math.PI),n,e<0);let fe=R(.51,-.607,-1.715);Cr(t.bag,fe,n,x);let pe=R(1.751,z,-1.346,-Math.PI/2);for(let e=0;e<4;e++)F(pe,O,0,e*.155+.025,0,.596,.018,.283,.009);for(let e of[-1,1])for(let t of[-1,1])L(pe,C,.281*e,.255,.123*t,.01,.51);Xr(pe,n);let he=t.rack;he.position.set(1.67,-.3879,1.642);for(let e of[-1,1])F(he,E,0,e*.34,0,.091,.032,.485,.01),F(he,E,.022*e,0,0,.024,.72,.027).rotation.x=.17*e;L(o,8551803,1.611,-.609,.962,.109,.266,.085),L(o,2434865,1.611,-.474,.962,.098,.006);for(let e=0;e<7;e++)F(o,T,1.57+M()*.067,-.515+M()*.051,.936+M()*.025,.055,.024,.038,.006).rotation.y=e*.45;let ge=R(.542,z,.79,-1.94);t.chair=ge,ge.userData.id=`chair`,mr(ge,n),hr(o,0,z,0,4.16,4.08,[[-1.12,-.015,1.39,1.049,.77],[-1.761,1.301,.658,.724,.78],[-.542,-1.62,.231,.179,.86],[.48,-1.71,.89,.395,.87],[1,-1.422,.24,.137,.74],[1.776,-1.39,.32,.49,.59],[1.435,-.953,.227,.177,.67],[-1.722,-1.481,.397,.38,.38],[.53,1.67,.37,.31,.37],[1.639,.98,.18,.18,.78],[1.65,1.626,.13,.346,.68],[1.55,0,.66,1.17,.54],[1.56,.74,.53,.091,.87],[1.56,-.74,.53,.091,.87],[-1.063,-1.869,.563,.174,.53],[0,2,3.8,.088,.56],[0,-2,3.8,.088,.56],[1.986,0,.112,3.8,.59],[-2.13,0,.114,3.8,.54]],512),hr(ue,0,.217,0,.683,.985,[[-.102,.286,.169,.142,.86],[-.137,.295,.176,.198,.39],[.11,.107,.173,.124,.74,-.21],[-.239,-.363,.083,.073,.74],[-.079,-.403,.064,.071,.73],[-.2,-.23,.061,.057,.69]]),hr(de,0,.0195,0,.388,.239,[[.061,0,.087,.08,.84]],128),hr(ge,0,.001,0,.84,.83,[[0,0,.365,.36,.53]],128);let _e=[o,ie,...oe.moving,ge,le,he,U.base,U.head];for(let e of _e){e.updateWorldMatrix(!0,!0);let t=new Map;e.traverse(n=>{if(n instanceof Y&&!Array.isArray(n.material)&&n.name!==`folded ecru duvet`&&n.castShadow){for(let t=n.parent;t&&t!==e;t=t.parent)if(_e.some(e=>e===t))return;t.has(n.material)||t.set(n.material,[]),t.get(n.material).push(n)}});for(let[n,r]of t){if(r.length<2)continue;let t=e.matrixWorld.clone().invert(),i=r.map(e=>(e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone()).applyMatrix4(t.clone().multiply(e.matrixWorld))),a=Ke(i);a&&(P(e,a,n,0,0,0),r.forEach(e=>{e.removeFromParent(),e.geometry.dispose()})),i.forEach(e=>e.dispose())}}let ve=new K(6396415),be=new K(0xcce7ff),xe=new D(0xff7734,0,2.1,1.8);xe.position.set(-1.667,.105,1.59),o.add(xe);let Se=!0,we=0,Te=0,Ee=0;function De(t,n,r,a,o,s){let c=(e,n)=>i?n:X.damp(e,n,4,t);Ee=c(Ee,Number(a)),!i&&Ee>.003&&(Te=(Te+t*Ee)%(2*Math.PI/1.67)),we=c(we,Number(r));let l=oe.tick(t,n,we,o,s);g.value=(1-we)*(1-.72*l),U.update(we,a,Te),se.color.lerpColors(be,ve,we),se.intensity=(3.88-2.85*we)*(1-.92*l),xe.intensity=.575*we,e.environmentIntensity=(.34-.287*we)*(1-.63*l);let u=1-X.smoothstep(n.position.x,-1.03,-.31),d=ge.userData.seated,f=d?Math.PI/2:2.08-.48*u,p=d?0:.892+.12*u;return ge.rotation.y=Se?f:c(ge.rotation.y,f),ge.position.z=Se?p:c(ge.position.z,p),Se=!1,l}return Object.assign(De,{reflect:oe.reflect})}function Qr(){let e=Array.from({length:4},()=>new Z(0,0,9)),t=3;return{points:e,tick(t){for(let n of e)n.z=Math.min(9,n.z+t)},tap(n,r){let i=e[t];return i.z<.045||i.z<.16&&Math.hypot(i.x-n,i.y-r)<.09?!1:(t=(t+1)%e.length,e[t].set(n,r,0),!0)}}}var $r=`
 varying vec2 st;
 varying vec3 world,slope,screen;
 uniform float time,approach,dive;
 uniform vec3 wake[4];
 float relief(vec2 uv){
  vec2 p=uv*vec2(1.,1.83);
  float r=length(p);
  float t=.79*time+dive*2.;
  float freeze=1.-smoothstep(.82,1.,max(abs(uv.x),abs(uv.y)));
  vec2 q=p+.125*vec2(sin(p.y*4.8+.84*t),cos(p.x*4.35-t));
  float h=.0084*sin(q.x*6.4+q.y*3.1+1.23*t)+.0045*cos(q.y*8.9-q.x*3.7-t);
  h+=.0023*cos(15.7*length(q+vec2(.24,-.08))-.93*t);
  h+=.0013*sin(q.y*29.+3.7*sin(q.x*5.-t)+1.2*t);
  // A pair of capillary ridges around the living aperture. The second
  // follows the first with a progressively shorter wavelength.
  float r0=length(p*vec2(1.,.817));
  float front=r0-(.165+.42*approach)*(1.-smoothstep(.27,.91,dive));
  front+=.033*sin(6.7*p.x+t+cos(6.*p.y+t))+.021*cos(9.*p.y-t);
  h+=.024*exp(-49.*front*front)+.0037*cos(38.*front-t*1.6)*exp(-9.*front*front);
  for(int i=0;i<4;i++){
   vec3 touch=wake[i];
   if(touch.z>=2.6)continue;
   float ring=length(p-touch.xy)-1.12*touch.z;
   h+=.0097*cos(ring*32.)*exp(-44.*ring*ring-1.6*touch.z);
  }
  return freeze*(.008+.031*tanh((h-.008)/.031));
 }
 void main(){
  st=uv*2.-1.;
  vec3 p=position;
  float h=relief(st);
  p.z+=h;
  // Metres per UV unit. The same displacement drives the silhouette
  // and reflected normal, including the wakes of individual touches.
  vec2 g=(vec2(relief(st+vec2(.003,0.)),relief(st+vec2(0.,.003)))-h)/(.003*vec2(.306,.56));
  slope=vec3(g,h);
  world=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
  screen=gl_Position.xyw;
 }`,ei=`
vec3 alloy(vec3 dir,vec3 normal,float depth){
 vec3 r=reflect(dir,normal);
 float f=pow(1.-clamp(abs(dot(normal,dir)),0.,1.),4.);
 float y=r.y+.12*r.x+.054*sin(5.*r.x+time*.3);
 vec3 cold=vec3(.39,.69,.97),fire=vec3(1.,.50,.19);
 vec3 steel=mix(vec3(.006,.013,.028),vec3(.047,.075,.106),smoothstep(-.4,.05,y));
 steel+=cold*(.36+.24*r.x)*smoothstep(.055,.105,y)*(1.-smoothstep(.28,.65,y));
 float stripe=smoothstep(.47,.795,y)*(1.-smoothstep(.795,.82,y));
 steel+=cold*(.23*stripe+.12*exp(-abs(r.x-.2)*8.));
 steel*=.4+.68*smoothstep(-.4,.74,r.x);
 steel+=vec3(.39,.8,.99)*.73*exp(-abs(r.x+.31+.25*r.y)*32.)*smoothstep(.42,.93,y);
 steel+=fire*(.36+.33*r.y)*smoothstep(.23,.94,-r.x)*(.5+.4*cos(16.*y));
 steel+=vec3(1.,.98,.93)*.94*exp(-abs(y+.537+.17*r.x)*112.)*smoothstep(-.71,.12,r.x);
 steel+=vec3(.2,.52,.9)*(.28+.26*cos(17.*r.y+6.*r.x))*smoothstep(.25,.82,-r.y);
 float line=abs(y-.147);
 steel+=vec3(.87,.97,1.)*(2.25*exp(-line*74.)+.61*exp(-line*21.));
 steel+=cold*1.4*exp(-abs(y-.54)*104.);
 steel+=fire*(.48+.41*r.x)*exp(-abs(y+.21+.24*r.x)*23.);
 steel+=fire*.71*exp(-abs(y+.262+.24*r.x)*94.);
 steel+=cold*(.83*exp(-abs(r.x-.81)*31.)+1.2*exp(-abs(r.x+.64)*62.))*(.33+.67*abs(y));
 steel+=vec3(.94,.78,.62)*pow(max(0.,dot(r,normalize(vec3(-.69,.2,.91)))),82.)*3.;
 return steel*(.92+smoothstep(-.018,.032,depth)*.33)+cold*(.42*f);
}`;function ti(e,t,n){let r=new se({uniforms:{time:n},vertexShader:`
   varying vec3 v,n;
   void main(){
    vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
    mat3 m=mat3(instanceMatrix);
    vec3 scale=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
    n=mat3(modelMatrix)*m*(normal/scale);
    v=p.xyz-cameraPosition;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,fragmentShader:`
   uniform float time;
   varying vec3 v,n;
   `+ei+`
   void main(){
    vec3 nor=normalize(n),eye=normalize(v);
    float edge=pow(1.-max(0.,dot(-eye,nor)),2.);
    gl_FragColor=vec4(alloy(eye,nor,.021)+vec3(.31,.78,1.)*edge,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}),i=new te(new le(1,12,8),r,42);i.frustumCulled=!1,i.raycast=()=>{},i.name=`Mercury · spray`,e.add(i);let a=new Ge,o=new Z,s=new Z(0,0,1);function c(t,n,r){if(i.visible=t>.012&&t<.93,!i.visible)return;e.worldToLocal(o.copy(r.position));let c=Math.tan(r.fov*Math.PI/360)/r.zoom;for(let e=0;e<i.count;e++){let r=e%3,l=Math.floor(e/3)*2.39996,u=X.smoothstep(t,.025+.018*r,.68+.13*Math.cos(l)),d=l+t*.36+.052*r,f=Math.sin(Math.PI*u),p=.046+(f*(.16+.076*Math.sin(e))+.06)*(o.z-.056),m=(o.z-p)*c,h=n*Ze(d,t)+.041+(.135+.076*Math.cos(e))*f+.067*r*u,g=Math.max(1e-7,(.036-r*.012)*m*f*(.79+.41*Math.sin(l)));a.position.set(m*Math.cos(d)*h,m*Math.sin(d)*h,p),a.scale.set(g*(2.43-u*1.74),g*.86,g),a.quaternion.setFromAxisAngle(s,d+.029*Math.sin(l+6*t)),a.updateMatrix(),i.setMatrixAt(e,a.matrix)}i.instanceMatrix.needsUpdate=!0}function l(e){i.count=e?20:42}l(t);function u(e,t,n){if(i.visible=t>.025&&n<.81,i.visible){for(let r=0;r<i.count;r++){let o=r%3,s=Math.floor(r/3)*2.39996,c=(e*(.26+.034*Math.sin(r))+s*.79+.973*o)%1,l=s+e*.188+o*.047+.34*c,u=Math.sin(c*Math.PI),d=(.0066-o*.00175)*(.77+.27*Math.sin(r*1.47))*u*t*(1-X.smoothstep(n,.28,.81)),f=(.063+.12*t+.025*u+.023*Math.sin(s+3.1*l))*(1-.5*n);a.position.set(Math.cos(l)*f,Math.sin(l)*f*1.227,.019+u*(.088+.036*Math.cos(r))),a.scale.set(d*(1+c*.53)+1e-6,d+1e-6,d*(1.71-c)+1e-6),a.rotation.set(.49*u,-.83*Math.cos(l),l),a.updateMatrix(),i.setMatrixAt(r,a.matrix)}i.instanceMatrix.needsUpdate=!0}}return{tick:u,quality:l,burst:c,hide(){i.visible=!1}}}var ni=`
varying vec2 st;
varying vec3 world,slope,screen;
uniform float time,approach,dive;
uniform vec3 opening;
uniform mat3 basis;
${ei}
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
 float h=p.y+.025;
 vec2 beam=p-vec2(-.30,.084);
 float d=length(beam);
 float glow=exp(-d*3.8);
 vec3 sun=vec3(1.,.51,.21);
 vec3 fog=vec3(.23,.48,.64)*.58+sun*glow*1.39;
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
void main(){
 vec2 p=st*vec2(1.,1.83);
 float h=length(p*vec2(1.,.817));
 float t=time*.79+dive*2.;
 vec2 slope2=slope.xy;
 // Only the smallest capillary waves are finer than the displacement grid.
 float cap=sin(21.*p.x+t+3.*sin(9.*p.y-time));
 slope2+=.031*vec2(cap,cos(27.*p.y-t+cap*1.4));
 #ifndef LIGHT
 slope2+=.014*vec2(cos(74.*p.y+time+cap),sin(61.*p.x-t+cap));
 #endif
 float d=0.,drift=0.,band=0.;
 if(dive>.48){
  vec2 point=screen.xy/screen.z*vec2(opening.z,1.);
  float a=atan(point.y,point.x+.00001);
  float u=opening.x;
  float k=1.+.067*sin(3.*a+4.*u)+.042*cos(5.*a-5.*u)+.024*sin(8.*a+6.*u);
  d=length(point)-max(0.,opening.y)*k;
  drift=sin(11.*a+time*3.+4.*p.y);
  float crest=exp(-abs(d-.037)*19.);
  band=exp(-abs(d-.08)*8.);
  float pull=cos(44.*d-2.37*u-.51*drift)*band*.51+1.01*crest;
  float spin=sin(9.*a-4.*u+3.*d)*.127;
  slope2+=smoothstep(.48,.91,dive)*smoothstep(.0,.13,u)*
    (vec2(cos(a),sin(a))*pull+vec2(-sin(a),cos(a))*spin*band);
 }
 vec3 normal=normalize(vec3(-slope2,1.));
 vec3 dir=normalize((world-cameraPosition)*basis);
 vec3 gold=vec3(1.,.57,.26),ice=vec3(.26,.86,1.);
 vec3 metal=alloy(dir,normal,slope.z);
 float edge=max(abs(st.x),abs(st.y));
 metal+=ice*(.12+.09*sin(time+8.*p.y))*pow(edge,54.);
 float rim=h-(.165+.42*approach)*(1.-smoothstep(.27,.91,dive));
 rim+=.033*sin(6.7*p.x+t+cos(6.*p.y+t))+.021*cos(9.*p.y-t);
 rim+=.014*sin(25.*p.x+time+sin(11.*p.y))+.008*cap;
 vec3 color=metal;
 if(rim<.21&&dive<.92){
  // The scene follows the incident ray in mirror coordinates. Refraction
  // is strongest next to the curled lip and settles towards the centre.
  vec2 vista=dir.xy/max(.32,-dir.z)*1.8+vec2(0.,.236)+slope2*(.02+.136*smoothstep(-.23,.0,rim));
  float window=1.-smoothstep(.64,.92,dive);
  vec3 horizon=passage(vista);
  float mask=1.-smoothstep(-.065,.001,rim);
  color=mix(metal,horizon,window*mask);
  color+=window*ice*(.21*exp(-abs(rim)*12.)+1.8*exp(-abs(rim)*119.));
  color+=window*gold*.95*exp(-abs(rim-.053)*163.);
 }
 if(dive>.48){
  float rings=cos(d*42.-time*6.+1.5*drift);
  float close=smoothstep(.48,.97,dive);
  color*=1.-close*.46;
  color+=close*ice*band*(.12+.095*rings);
  color+=close*ice*(1.9*exp(-abs(d-.009)*116.)+.34*exp(-abs(d)*21.));
  color+=close*gold*exp(-abs(d-.051-.007*drift)*172.);
 }
 gl_FragColor=vec4(color,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;function ri(e,t,n){let r={value:.5},i={value:0},a={value:0},o=Qr(),s=new Z(0,0,1),c=new we,l=new se({uniforms:{time:r,approach:i,dive:a,wake:{value:o.points},opening:{value:s},basis:{value:c}},defines:t?{LIGHT:1}:{},side:2,vertexShader:$r,fragmentShader:ni}),u=e=>new ae(.612,1.12,e?48:96,e?88:176),d=new Y(u(t),l);d.position.z=.006,d.userData.liquid=!0,e.add(d);let f=ti(e,t,r),p=new D(7462655,.34,1.7);p.position.set(0,0,.19),e.add(p);let m=new b,h=new U,g=new Z;return{tick(t,l){m.setFromProjectionMatrix(h.multiplyMatrices(l.projectionMatrix,l.matrixWorldInverse)).intersectsObject(d)?(e.getWorldPosition(g),c.setFromMatrix4(e.matrixWorld),i.value=1-X.smoothstep(l.position.distanceTo(g),1.2,2.95),n||(r.value+=t,o.tick(t),p.intensity=.38+.1*Math.sin(r.value*1.53)+.26*a.value),s.x>0&&l instanceof w?f.burst(s.x,s.y,l):f.tick(r.value,i.value,a.value)):f.hide()},quality(e){t!==e&&(t=e,l.defines=e?{LIGHT:1}:{},l.needsUpdate=!0,d.geometry.dispose(),d.geometry=u(e),f.quality(e))},touch(e){n||o.tap(2*e.x-1,(2*e.y-1)*1.83)},dive(e,t=0,n=1){a.value=e,s.set(t,Xe(t,n),n)}}}var ii=B,ai=class e extends be{constructor(e){super(e),this.defaultDPI=90,this.defaultUnit=`px`}load(e,t,n,r){let i=this,a=new T(i.manager);a.setPath(i.path),a.setRequestHeader(i.requestHeader),a.setWithCredentials(i.withCredentials),a.load(e,function(n){try{t(i.parse(n))}catch(t){r?r(t):console.error(t),i.manager.itemError(e)}},n,r)}parse(e){let t=this;function n(e,t){if(e.nodeType!==1)return;let a=y(e),o=!1,m=null;switch(e.nodeName){case`svg`:t=p(e,t);break;case`style`:i(e);break;case`g`:t=p(e,t);break;case`path`:t=p(e,t),e.hasAttribute(`d`)&&(m=r(e));break;case`rect`:t=p(e,t),m=s(e);break;case`polygon`:t=p(e,t),m=c(e);break;case`polyline`:t=p(e,t),m=l(e);break;case`circle`:t=p(e,t),m=u(e);break;case`ellipse`:t=p(e,t),m=d(e);break;case`line`:t=p(e,t),m=f(e);break;case`defs`:o=!0;break;case`use`:t=p(e,t);let a=(e.getAttributeNS(`http://www.w3.org/1999/xlink`,`href`)||``).substring(1),h=e.viewportElement.getElementById(a);h?n(h,t):console.warn(`SVGLoader: 'use node' references non-existent node id: `+a)}m&&(t.fill!==void 0&&t.fill!==`none`&&m.color.setStyle(t.fill,ii),x(m,I),D.push(m),m.userData={node:e,style:t});let h=e.childNodes;for(let e=0;e<h.length;e++){let r=h[e];o&&r.nodeName!==`style`&&r.nodeName!==`defs`||n(r,t)}a&&(k.pop(),k.length>0?I.copy(k[k.length-1]):I.identity())}function r(e){let t=new H,n=new J,r=new J,i=new J,o=!0,s=!1,c=e.getAttribute(`d`);if(c===``||c===`none`)return null;let l=c.match(/[a-df-z][^a-df-z]*/gi);for(let e=0,c=l.length;e<c;e++){let c=l[e],u=c.charAt(0),d=c.slice(1).trim();o===!0&&(s=!0,o=!1);let f;switch(u){case`M`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`H`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.x=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`V`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.y=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`L`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x=f[e+0],n.y=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`C`:f=h(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(f[e+0],f[e+1],f[e+2],f[e+3],f[e+4],f[e+5]),r.x=f[e+2],r.y=f[e+3],n.x=f[e+4],n.y=f[e+5],e===0&&s===!0&&i.copy(n);break;case`S`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(m(n.x,r.x),m(n.y,r.y),f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`Q`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(f[e+0],f[e+1],f[e+2],f[e+3]),r.x=f[e+0],r.y=f[e+1],n.x=f[e+2],n.y=f[e+3],e===0&&s===!0&&i.copy(n);break;case`T`:f=h(d);for(let e=0,a=f.length;e<a;e+=2){let a=m(n.x,r.x),o=m(n.y,r.y);t.quadraticCurveTo(a,o,f[e+0],f[e+1]),r.x=a,r.y=o,n.x=f[e+0],n.y=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`A`:f=h(d,[3,4],7);for(let e=0,o=f.length;e<o;e+=7){if(f[e+5]==n.x&&f[e+6]==n.y)continue;let o=n.clone();n.x=f[e+5],n.y=f[e+6],r.x=n.x,r.y=n.y,a(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],o,n),e===0&&s===!0&&i.copy(n)}break;case`m`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,e===0?t.moveTo(n.x,n.y):t.lineTo(n.x,n.y),e===0&&i.copy(n);break;case`h`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.x+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`v`:f=h(d);for(let e=0,a=f.length;e<a;e++)n.y+=f[e],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`l`:f=h(d);for(let e=0,a=f.length;e<a;e+=2)n.x+=f[e+0],n.y+=f[e+1],r.x=n.x,r.y=n.y,t.lineTo(n.x,n.y),e===0&&s===!0&&i.copy(n);break;case`c`:f=h(d);for(let e=0,a=f.length;e<a;e+=6)t.bezierCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3],n.x+f[e+4],n.y+f[e+5]),r.x=n.x+f[e+2],r.y=n.y+f[e+3],n.x+=f[e+4],n.y+=f[e+5],e===0&&s===!0&&i.copy(n);break;case`s`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.bezierCurveTo(m(n.x,r.x),m(n.y,r.y),n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`q`:f=h(d);for(let e=0,a=f.length;e<a;e+=4)t.quadraticCurveTo(n.x+f[e+0],n.y+f[e+1],n.x+f[e+2],n.y+f[e+3]),r.x=n.x+f[e+0],r.y=n.y+f[e+1],n.x+=f[e+2],n.y+=f[e+3],e===0&&s===!0&&i.copy(n);break;case`t`:f=h(d);for(let e=0,a=f.length;e<a;e+=2){let a=m(n.x,r.x),o=m(n.y,r.y);t.quadraticCurveTo(a,o,n.x+f[e+0],n.y+f[e+1]),r.x=a,r.y=o,n.x+=f[e+0],n.y+=f[e+1],e===0&&s===!0&&i.copy(n)}break;case`a`:f=h(d,[3,4],7);for(let e=0,o=f.length;e<o;e+=7){if(f[e+5]==0&&f[e+6]==0)continue;let o=n.clone();n.x+=f[e+5],n.y+=f[e+6],r.x=n.x,r.y=n.y,a(t,f[e],f[e+1],f[e+2],f[e+3],f[e+4],o,n),e===0&&s===!0&&i.copy(n)}break;case`Z`:case`z`:t.currentPath.autoClose=!0,t.currentPath.curves.length>0&&(n.copy(i),t.currentPath.currentPoint.copy(n),o=!0);break;default:console.warn(c)}s=!1}return t}function i(e){if(e.sheet&&e.sheet.cssRules&&e.sheet.cssRules.length)for(let t=0;t<e.sheet.cssRules.length;t++){let n=e.sheet.cssRules[t];if(n.type!==1)continue;let r=n.selectorText.split(/,/gm).filter(Boolean).map(e=>e.trim());for(let e=0;e<r.length;e++){let t=Object.fromEntries(Object.entries(n.style).filter(([,e])=>e!==``));O[r[e]]=Object.assign(O[r[e]]||{},t)}}}function a(e,t,n,r,i,a,s,c){if(t==0||n==0){e.lineTo(c.x,c.y);return}r=r*Math.PI/180,t=Math.abs(t),n=Math.abs(n);let l=(s.x-c.x)/2,u=(s.y-c.y)/2,d=Math.cos(r)*l+Math.sin(r)*u,f=-Math.sin(r)*l+Math.cos(r)*u,p=t*t,m=n*n,h=d*d,g=f*f,_=h/p+g/m;if(_>1){let e=Math.sqrt(_);t=e*t,n=e*n,p=t*t,m=n*n}let v=p*g+m*h,y=(p*m-v)/v,b=Math.sqrt(Math.max(0,y));i===a&&(b=-b);let x=b*t*f/n,S=-b*n*d/t,C=Math.cos(r)*x-Math.sin(r)*S+(s.x+c.x)/2,w=Math.sin(r)*x+Math.cos(r)*S+(s.y+c.y)/2,T=o(1,0,(d-x)/t,(f-S)/n),E=o((d-x)/t,(f-S)/n,(-d-x)/t,(-f-S)/n)%(Math.PI*2);e.currentPath.absellipse(C,w,t,n,T,T+E,a===0,r)}function o(e,t,n,r){let i=e*n+t*r,a=Math.sqrt(e*e+t*t)*Math.sqrt(n*n+r*r),o=Math.acos(Math.max(-1,Math.min(1,i/a)));return e*r-t*n<0&&(o=-o),o}function s(e){let t=v(e.getAttribute(`x`)||0),n=v(e.getAttribute(`y`)||0),r=v(e.getAttribute(`rx`)||e.getAttribute(`ry`)||0),i=v(e.getAttribute(`ry`)||e.getAttribute(`rx`)||0),a=v(e.getAttribute(`width`)),o=v(e.getAttribute(`height`)),s=.448084975506,c=new H;return c.moveTo(t+r,n),c.lineTo(t+a-r,n),(r!==0||i!==0)&&c.bezierCurveTo(t+a-r*s,n,t+a,n+i*s,t+a,n+i),c.lineTo(t+a,n+o-i),(r!==0||i!==0)&&c.bezierCurveTo(t+a,n+o-i*s,t+a-r*s,n+o,t+a-r,n+o),c.lineTo(t+r,n+o),(r!==0||i!==0)&&c.bezierCurveTo(t+r*s,n+o,t,n+o-i*s,t,n+o-i),c.lineTo(t,n+i),(r!==0||i!==0)&&c.bezierCurveTo(t,n+i*s,t+r*s,n,t+r,n),c}function c(e){function t(e,t,n){let a=v(t),o=v(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new H,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!0,r}function l(e){function t(e,t,n){let a=v(t),o=v(n);i===0?r.moveTo(a,o):r.lineTo(a,o),i++}let n=/([+-]?\d*\.?\d+(?:e[+-]?\d+)?)(?:,|\s)([+-]?\d*\.?\d+(?:e[+-]?\d+)?)/g,r=new H,i=0;return e.getAttribute(`points`).replace(n,t),r.currentPath.autoClose=!1,r}function u(e){let t=v(e.getAttribute(`cx`)||0),n=v(e.getAttribute(`cy`)||0),r=v(e.getAttribute(`r`)||0),i=new re;i.absarc(t,n,r,0,Math.PI*2);let a=new H;return a.subPaths.push(i),a}function d(e){let t=v(e.getAttribute(`cx`)||0),n=v(e.getAttribute(`cy`)||0),r=v(e.getAttribute(`rx`)||0),i=v(e.getAttribute(`ry`)||0),a=new re;a.absellipse(t,n,r,i,0,Math.PI*2);let o=new H;return o.subPaths.push(a),o}function f(e){let t=v(e.getAttribute(`x1`)||0),n=v(e.getAttribute(`y1`)||0),r=v(e.getAttribute(`x2`)||0),i=v(e.getAttribute(`y2`)||0),a=new H;return a.moveTo(t,n),a.lineTo(r,i),a.currentPath.autoClose=!1,a}function p(e,t){t=Object.assign({},t);let n={};if(e.hasAttribute(`class`)){let t=e.getAttribute(`class`).split(/\s/).filter(Boolean).map(e=>e.trim());for(let e=0;e<t.length;e++)n=Object.assign(n,O[`.`+t[e]])}e.hasAttribute(`id`)&&(n=Object.assign(n,O[`#`+e.getAttribute(`id`)]));function r(r,i,a){a===void 0&&(a=function(e){return e.startsWith(`url`)&&console.warn(`SVGLoader: url access in attributes is not implemented.`),e}),e.hasAttribute(r)&&(t[i]=a(e.getAttribute(r))),n[i]&&(t[i]=a(n[i])),e.style&&e.style[r]!==``&&(t[i]=a(e.style[r]))}function i(e){return Math.max(0,Math.min(1,v(e)))}function a(e){return Math.max(0,v(e))}return r(`fill`,`fill`),r(`fill-opacity`,`fillOpacity`,i),r(`fill-rule`,`fillRule`),r(`opacity`,`opacity`,i),r(`stroke`,`stroke`),r(`stroke-opacity`,`strokeOpacity`,i),r(`stroke-width`,`strokeWidth`,a),r(`stroke-linejoin`,`strokeLineJoin`),r(`stroke-linecap`,`strokeLineCap`),r(`stroke-miterlimit`,`strokeMiterLimit`,a),r(`visibility`,`visibility`),t}function m(e,t){return e-(t-e)}function h(e,t,n){if(typeof e!=`string`)throw TypeError(`Invalid input: `+typeof e);let r={SEPARATOR:/[ \t\r\n\,.\-+]/,WHITESPACE:/[ \t\r\n]/,DIGIT:/[\d]/,SIGN:/[-+]/,POINT:/\./,COMMA:/,/,EXP:/e/i,FLAGS:/[01]/},i=0,a=!0,o=``,s=``,c=[];function l(e,t,n){let r=SyntaxError(`Unexpected character "`+e+`" at index `+t+`.`);throw r.partial=n,r}function u(){o!==``&&(s===``?c.push(Number(o)):c.push(Number(o)*10**Number(s))),o=``,s=``}let d,f=e.length;for(let p=0;p<f;p++)if(d=e[p],Array.isArray(t)&&t.includes(c.length%n)&&r.FLAGS.test(d))i=1,o=d,u();else{if(i===0){if(r.WHITESPACE.test(d))continue;if(r.DIGIT.test(d)||r.SIGN.test(d)){i=1,o=d;continue}if(r.POINT.test(d)){i=2,o=d;continue}r.COMMA.test(d)&&(a&&l(d,p,c),a=!0)}if(i===1){if(r.DIGIT.test(d)){o+=d;continue}if(r.POINT.test(d)){o+=d,i=2;continue}if(r.EXP.test(d)){i=3;continue}r.SIGN.test(d)&&o.length===1&&r.SIGN.test(o[0])&&l(d,p,c)}if(i===2){if(r.DIGIT.test(d)){o+=d;continue}if(r.EXP.test(d)){i=3;continue}r.POINT.test(d)&&o[o.length-1]===`.`&&l(d,p,c)}if(i===3){if(r.DIGIT.test(d)){s+=d;continue}if(r.SIGN.test(d)){if(s===``){s+=d;continue}s.length===1&&r.SIGN.test(s)&&l(d,p,c)}}r.WHITESPACE.test(d)?(u(),i=0,a=!1):r.COMMA.test(d)?(u(),i=0,a=!0):r.SIGN.test(d)?(u(),i=1,o=d):r.POINT.test(d)?(u(),i=2,o=d):l(d,p,c)}return u(),c}let g=[`mm`,`cm`,`in`,`pt`,`pc`,`px`],_={mm:{mm:1,cm:.1,in:1/25.4,pt:72/25.4,pc:6/25.4,px:-1},cm:{mm:10,cm:1,in:1/2.54,pt:72/2.54,pc:6/2.54,px:-1},in:{mm:25.4,cm:2.54,in:1,pt:72,pc:6,px:-1},pt:{mm:25.4/72,cm:2.54/72,in:1/72,pt:1,pc:6/72,px:-1},pc:{mm:25.4/6,cm:2.54/6,in:1/6,pt:12,pc:1,px:-1},px:{px:1}};function v(e){let n=`px`;if(typeof e==`string`||e instanceof String)for(let t=0,r=g.length;t<r;t++){let r=g[t];if(e.endsWith(r)){n=r,e=e.substring(0,e.length-r.length);break}}let r;return n===`px`&&t.defaultUnit!==`px`?r=_.in[t.defaultUnit]/t.defaultDPI:(r=_[n][t.defaultUnit],r<0&&(r=_[n].in*t.defaultDPI)),r*parseFloat(e)}function y(e){if(!(e.hasAttribute(`transform`)||e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))))return null;let t=b(e);return k.length>0&&t.premultiply(k[k.length-1]),I.copy(t),k.push(t),t}function b(e){let t=new we,n=A;if(e.nodeName===`use`&&(e.hasAttribute(`x`)||e.hasAttribute(`y`))){let n=v(e.getAttribute(`x`)||0),r=v(e.getAttribute(`y`)||0);t.translate(n,r)}if(e.hasAttribute(`transform`)){let r=e.getAttribute(`transform`).split(`)`);for(let e=r.length-1;e>=0;e--){let i=r[e].trim();if(i===``)continue;let a=i.indexOf(`(`),o=i.length;if(a>0&&a<o){let e=i.slice(0,a),t=h(i.slice(a+1));switch(n.identity(),e){case`translate`:if(t.length>=1){let e=t[0],r=0;t.length>=2&&(r=t[1]),n.translate(e,r)}break;case`rotate`:if(t.length>=1){let e=0,r=0,i=0;e=t[0]*Math.PI/180,t.length>=3&&(r=t[1],i=t[2]),j.makeTranslation(-r,-i),M.makeRotation(e),N.multiplyMatrices(M,j),j.makeTranslation(r,i),n.multiplyMatrices(j,N)}break;case`scale`:if(t.length>=1){let e=t[0],r=e;t.length>=2&&(r=t[1]),n.scale(e,r)}break;case`skewX`:t.length===1&&n.set(1,Math.tan(t[0]*Math.PI/180),0,0,1,0,0,0,1);break;case`skewY`:t.length===1&&n.set(1,0,0,Math.tan(t[0]*Math.PI/180),1,0,0,0,1);break;case`matrix`:t.length===6&&n.set(t[0],t[2],t[4],t[1],t[3],t[5],0,0,1)}}t.premultiply(n)}}return t}function x(e,t){function n(e){F.set(e.x,e.y,1).applyMatrix3(t),e.set(F.x,F.y)}function r(e){let n=e.xRadius,r=e.yRadius,i=Math.cos(e.aRotation),a=Math.sin(e.aRotation),o=new Z(n*i,n*a,0),s=new Z(-r*a,r*i,0),c=o.applyMatrix3(t),l=s.applyMatrix3(t),u=A.set(c.x,l.x,0,c.y,l.y,0,0,0,1),d=j.copy(u).invert(),f=M.copy(d).transpose().multiply(d).elements,p=E(f[0],f[1],f[4]),m=Math.sqrt(p.rt1),h=Math.sqrt(p.rt2);if(e.xRadius=1/m,e.yRadius=1/h,e.aRotation=Math.atan2(p.sn,p.cs),!((e.aEndAngle-e.aStartAngle)%(2*Math.PI)<2**-52)){let n=j.set(m,0,0,0,h,0,0,0,1),r=M.set(p.cs,p.sn,0,-p.sn,p.cs,0,0,0,1),i=n.multiply(r).multiply(u),a=e=>{let{x:t,y:n}=new Z(Math.cos(e),Math.sin(e),0).applyMatrix3(i);return Math.atan2(n,t)};e.aStartAngle=a(e.aStartAngle),e.aEndAngle=a(e.aEndAngle),S(t)&&(e.aClockwise=!e.aClockwise)}}function i(e){let n=w(t),r=T(t);e.xRadius*=n,e.yRadius*=r;let i=n>2**-52?Math.atan2(t.elements[1],t.elements[0]):Math.atan2(-t.elements[3],t.elements[4]);e.aRotation+=i,S(t)&&(e.aStartAngle*=-1,e.aEndAngle*=-1,e.aClockwise=!e.aClockwise)}let a=e.subPaths;for(let e=0,o=a.length;e<o;e++){let o=a[e].curves;for(let e=0;e<o.length;e++){let a=o[e];a.isLineCurve?(n(a.v1),n(a.v2)):a.isCubicBezierCurve?(n(a.v0),n(a.v1),n(a.v2),n(a.v3)):a.isQuadraticBezierCurve?(n(a.v0),n(a.v1),n(a.v2)):a.isEllipseCurve&&(P.set(a.aX,a.aY),n(P),a.aX=P.x,a.aY=P.y,C(t)?r(a):i(a))}}}function S(e){let t=e.elements;return t[0]*t[4]-t[1]*t[3]<0}function C(e){let t=e.elements,n=t[0]*t[3]+t[1]*t[4];if(n===0)return!1;let r=w(e),i=T(e);return Math.abs(n/(r*i))>2**-52}function w(e){let t=e.elements;return Math.sqrt(t[0]*t[0]+t[1]*t[1])}function T(e){let t=e.elements;return Math.sqrt(t[3]*t[3]+t[4]*t[4])}function E(e,t,n){let r,i,a,o,s,c=e+n,l=e-n,u=Math.sqrt(l*l+4*t*t);return c>0?(r=.5*(c+u),s=1/r,i=e*s*n-t*s*t):c<0?i=.5*(c-u):(r=.5*u,i=-.5*u),a=l>0?l+u:l-u,Math.abs(a)>2*Math.abs(t)?(s=-2*t/a,o=1/Math.sqrt(1+s*s),a=s*o):Math.abs(t)===0?(a=1,o=0):(s=-.5*a/t,a=1/Math.sqrt(1+s*s),o=s*a),l>0&&(s=a,a=-o,o=s),{rt1:r,rt2:i,cs:a,sn:o}}let D=[],O={},k=[],A=new we,j=new we,M=new we,N=new we,P=new J,F=new Z,I=new we,L=new DOMParser().parseFromString(e,`image/svg+xml`);return n(L.documentElement,{fill:`#000`,fillOpacity:1,strokeOpacity:1,strokeWidth:1,strokeLineJoin:`miter`,strokeLineCap:`butt`,strokeMiterLimit:4}),{paths:D,xml:L.documentElement}}static createShapes(e){let t=999999999,n={ORIGIN:0,DESTINATION:1,BETWEEN:2,LEFT:3,RIGHT:4,BEHIND:5,BEYOND:6},r={loc:n.ORIGIN,t:0};function i(e,t,i,o){let s=e.x,c=t.x,l=i.x,u=o.x,d=e.y,f=t.y,p=i.y,m=o.y,h=(u-l)*(d-p)-(m-p)*(s-l),g=(c-s)*(d-p)-(f-d)*(s-l),_=(m-p)*(c-s)-(u-l)*(f-d),v=h/_,y=g/_;if(_===0&&h!==0||v<=0||v>=1||y<0||y>1)return null;if(h===0&&_===0){for(let l=0;l<2;l++){if(a(l===0?i:o,e,t),r.loc==n.ORIGIN){let e=l===0?i:o;return{x:e.x,y:e.y,t:r.t}}if(r.loc==n.BETWEEN)return{x:+(s+r.t*(c-s)).toPrecision(10),y:+(d+r.t*(f-d)).toPrecision(10),t:r.t}}return null}for(let s=0;s<2;s++)if(a(s===0?i:o,e,t),r.loc==n.ORIGIN){let e=s===0?i:o;return{x:e.x,y:e.y,t:r.t}}return{x:+(s+v*(c-s)).toPrecision(10),y:+(d+v*(f-d)).toPrecision(10),t:v}}function a(e,t,i){let a=i.x-t.x,o=i.y-t.y,s=e.x-t.x,c=e.y-t.y,l=a*c-s*o;if(e.x===t.x&&e.y===t.y){r.loc=n.ORIGIN,r.t=0;return}if(e.x===i.x&&e.y===i.y){r.loc=n.DESTINATION,r.t=1;return}if(l<-(2**-52)){r.loc=n.LEFT;return}if(l>2**-52){r.loc=n.RIGHT;return}if(a*s<0||o*c<0){r.loc=n.BEHIND;return}if(Math.sqrt(a*a+o*o)<Math.sqrt(s*s+c*c)){r.loc=n.BEYOND;return}let u;u=a===0?c/o:s/a,r.loc=n.BETWEEN,r.t=u}function o(e,t){let n=[],r=[];for(let a=1;a<e.length;a++){let o=e[a-1],s=e[a];for(let e=1;e<t.length;e++){let a=i(o,s,t[e-1],t[e]);a!==null&&n.find(e=>e.t<=a.t+2**-52&&e.t>=a.t-2**-52)===void 0&&(n.push(a),r.push(new J(a.x,a.y)))}}return r}function s(e,t,n){let r=new J;t.getCenter(r);let i=[];return n.forEach(t=>{t.boundingBox.containsPoint(r)&&o(e,t.points).forEach(e=>{i.push({identifier:t.identifier,isCW:t.isCW,point:e})})}),i.sort((e,t)=>e.point.x-t.point.x),i}function c(e,t,n,r,i){(i==null||i===``)&&(i=`nonzero`);let a=new J;e.boundingBox.getCenter(a);let o=s([new J(n,a.y),new J(r,a.y)],e.boundingBox,t);o.sort((e,t)=>e.point.x-t.point.x);let c=[],l=[];o.forEach(t=>{t.identifier===e.identifier?c.push(t):l.push(t)});let u=c[0].point.x,d=[],f=0;for(;f<l.length&&l[f].point.x<u;)d.length>0&&d[d.length-1]===l[f].identifier?d.pop():d.push(l[f].identifier),f++;if(d.push(e.identifier),i===`evenodd`){let t=d.length%2==0,n=d[d.length-2];return{identifier:e.identifier,isHole:t,for:n}}if(i===`nonzero`){let n=!0,r=null,i=null;for(let e=0;e<d.length;e++){let a=d[e];n?(i=t[a].isCW,n=!1,r=a):i!==t[a].isCW&&(i=t[a].isCW,n=!0)}return{identifier:e.identifier,isHole:n,for:r}}console.warn(`fill-rule: "`+i+`" is currently not implemented.`)}let l=t,u=-999999999,d=e.subPaths.map(e=>{let n=e.getPoints(),r=-999999999,i=t,a=-999999999,o=t;for(let e=0;e<n.length;e++){let t=n[e];t.y>r&&(r=t.y),t.y<i&&(i=t.y),t.x>a&&(a=t.x),t.x<o&&(o=t.x)}return u<=a&&(u=a+1),l>=o&&(l=o-1),{curves:e.curves,points:n,isCW:k.isClockWise(n),identifier:-1,boundingBox:new ke(new J(o,i),new J(a,r))}});d=d.filter(e=>e.points.length>1);for(let e=0;e<d.length;e++)d[e].identifier=e;let f=d.map(t=>c(t,d,l,u,e.userData?e.userData.style.fillRule:void 0)),p=[];return d.forEach(e=>{if(!f[e.identifier].isHole){let t=new A;t.curves=e.curves,f.filter(t=>t.isHole&&t.for===e.identifier).forEach(e=>{let n=d[e.identifier],r=new re;r.curves=n.curves,t.holes.push(r)}),p.push(t)}}),p}static getStrokeStyle(e,t,n,r,i){return e=e===void 0?1:e,t=t===void 0?`#000`:t,n=n===void 0?`miter`:n,r=r===void 0?`butt`:r,i=i===void 0?4:i,{strokeColor:t,strokeWidth:e,strokeLineJoin:n,strokeLineCap:r,strokeMiterLimit:i}}static pointsToStroke(t,n,r,i){let a=[],o=[],s=[];if(e.pointsToStrokeWithBuffers(t,n,r,i,a,o,s)===0)return null;let c=new ze;return c.setAttribute(`position`,new R(a,3)),c.setAttribute(`normal`,new R(o,3)),c.setAttribute(`uv`,new R(s,2)),c}static pointsToStrokeWithBuffers(e,t,n,r,i,a,o,s){let c=new J,l=new J,u=new J,d=new J,f=new J,p=new J,m=new J,h=new J,g=new J,_=new J,v=new J,y=new J,b=new J,x=new J,S=new J,C=new J,w=new J;n=n===void 0?12:n,r=r===void 0?.001:r,s=s===void 0?0:s,e=se(e);let T=e.length;if(T<2)return 0;let E=e[0].equals(e[T-1]),D,O=e[0],k,A=t.strokeWidth/2,j=1/(T-1),M=0,N,P,F,I,L=!1,R=0,z=s*3,ee=s*2;te(e[0],e[1],c).multiplyScalar(A),h.copy(e[0]).sub(c),g.copy(e[0]).add(c),_.copy(h),v.copy(g);for(let n=1;n<T;n++){D=e[n],k=n===T-1?E?e[1]:void 0:e[n+1];let r=c;if(te(O,D,r),u.copy(r).multiplyScalar(A),y.copy(D).sub(u),b.copy(D).add(u),N=M+j,P=!1,k!==void 0){te(D,k,l),u.copy(l).multiplyScalar(A),x.copy(D).sub(u),S.copy(D).add(u),F=!0,u.subVectors(k,O),r.dot(u)<0&&(F=!1),n===1&&(L=F),u.subVectors(k,D),u.normalize();let e=Math.abs(r.dot(u));if(e>2**-52){let n=A/e;u.multiplyScalar(-n),d.subVectors(D,O),f.copy(d).setLength(n).add(u),C.copy(f).negate();let r=f.length(),i=d.length();d.divideScalar(i),p.subVectors(k,D);let a=p.length();switch(p.divideScalar(a),d.dot(C)<i&&p.dot(C)<a&&(P=!0),w.copy(f).add(D),C.add(D),I=!1,P?F?(S.copy(C),b.copy(C)):(x.copy(C),y.copy(C)):re(),t.strokeLineJoin){case`bevel`:ie(F,P,N);break;case`round`:ae(F,P),F?ne(D,y,x,N,0):ne(D,S,b,N,1);break;default:let e=A*t.strokeMiterLimit/r;if(e<1){if(t.strokeLineJoin!==`miter-clip`){ie(F,P,N);break}ae(F,P),F?(p.subVectors(w,y).multiplyScalar(e).add(y),m.subVectors(w,x).multiplyScalar(e).add(x),B(y,N,0),B(p,N,0),B(D,N,.5),B(D,N,.5),B(p,N,0),B(m,N,0),B(D,N,.5),B(m,N,0),B(x,N,0)):(p.subVectors(w,b).multiplyScalar(e).add(b),m.subVectors(w,S).multiplyScalar(e).add(S),B(b,N,1),B(p,N,1),B(D,N,.5),B(D,N,.5),B(p,N,1),B(m,N,1),B(D,N,.5),B(m,N,1),B(S,N,1))}else P?(F?(B(g,M,1),B(h,M,0),B(w,N,0),B(g,M,1),B(w,N,0),B(C,N,1)):(B(g,M,1),B(h,M,0),B(w,N,1),B(h,M,0),B(C,N,0),B(w,N,1)),F?x.copy(w):S.copy(w)):F?(B(y,N,0),B(w,N,0),B(D,N,.5),B(D,N,.5),B(w,N,0),B(x,N,0)):(B(b,N,1),B(w,N,1),B(D,N,.5),B(D,N,.5),B(w,N,1),B(S,N,1)),I=!0}}else re()}else re();!E&&n===T-1&&oe(e[0],_,v,F,!0,M),M=N,O=D,h.copy(x),g.copy(S)}if(!E)oe(D,y,b,F,!1,N);else if(P&&i){let e=w,t=C;L!==F&&(e=C,t=w),F?(I||L)&&(t.toArray(i,0),t.toArray(i,9),I&&e.toArray(i,3)):(I||!L)&&(t.toArray(i,3),t.toArray(i,9),I&&e.toArray(i,0))}return R;function te(e,t,n){return n.subVectors(t,e),n.set(-n.y,n.x).normalize()}function B(e,t,n){i&&(i[z]=e.x,i[z+1]=e.y,i[z+2]=0,a&&(a[z]=0,a[z+1]=0,a[z+2]=1),z+=3,o&&(o[ee]=t,o[ee+1]=n,ee+=2)),R+=3}function ne(e,t,r,i,a){c.copy(t).sub(e).normalize(),l.copy(r).sub(e).normalize();let o=Math.PI,s=c.dot(l);Math.abs(s)<1&&(o=Math.abs(Math.acos(s))),o/=n,u.copy(t);for(let t=0,r=n-1;t<r;t++)d.copy(u).rotateAround(e,o),B(u,i,a),B(d,i,a),B(e,i,.5),u.copy(d);B(d,i,a),B(r,i,a),B(e,i,.5)}function re(){B(g,M,1),B(h,M,0),B(y,N,0),B(g,M,1),B(y,N,0),B(b,N,1)}function ie(e,t,n){t?e?(B(g,M,1),B(h,M,0),B(y,N,0),B(g,M,1),B(y,N,0),B(C,N,1),B(y,n,0),B(x,n,0),B(C,n,.5)):(B(g,M,1),B(h,M,0),B(b,N,1),B(h,M,0),B(C,N,0),B(b,N,1),B(b,n,1),B(C,n,0),B(S,n,1)):e?(B(y,n,0),B(x,n,0),B(D,n,.5)):(B(b,n,1),B(S,n,0),B(D,n,.5))}function ae(e,t){t&&(e?(B(g,M,1),B(h,M,0),B(y,N,0),B(g,M,1),B(y,N,0),B(C,N,1),B(y,M,0),B(D,N,.5),B(C,N,1),B(D,N,.5),B(x,M,0),B(C,N,1)):(B(g,M,1),B(h,M,0),B(b,N,1),B(h,M,0),B(C,N,0),B(b,N,1),B(b,M,1),B(C,N,0),B(D,N,.5),B(D,N,.5),B(C,N,0),B(S,M,1)))}function oe(e,n,r,a,s,f){switch(t.strokeLineCap){case`round`:s?ne(e,r,n,f,.5):ne(e,n,r,f,.5);break;case`square`:if(s)c.subVectors(n,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e),a?(u.toArray(i,3),d.toArray(i,0),d.toArray(i,9)):(u.toArray(i,3),o[7]===1?d.toArray(i,9):u.toArray(i,9),d.toArray(i,0));else{c.subVectors(r,e),l.set(c.y,-c.x),u.addVectors(c,l).add(e),d.subVectors(l,c).add(e);let t=i.length;a?(u.toArray(i,t-3),d.toArray(i,t-6),d.toArray(i,t-12)):(d.toArray(i,t-6),u.toArray(i,t-3),d.toArray(i,t-12))}}}function se(e){let t=!1;for(let n=1,i=e.length-1;n<i;n++)if(e[n].distanceTo(e[n+1])<r){t=!0;break}if(!t)return e;let n=[];n.push(e[0]);for(let t=1,i=e.length-1;t<i;t++)e[t].distanceTo(e[t+1])>=r&&n.push(e[t]);return n.push(e[e.length-1]),n}}},oi=[-113,-76,-39,-2],si=[97,122],ci=[`IN 3-4`,`IN 1-2`,`OUT 3-4`,`OUT 1-2`],li=[31,42.3,53.6,64.9,89.1,100.4,111.7,123],ui=e=>22+Math.max(0,-2-e)*.19;function di(e){let t=document.createElement(`canvas`),n=e?3:6;t.width=300*n,t.height=200*n;let r=t.getContext(`2d`);r.scale(n,n),r.translate(150,0),r.textAlign=`center`,r.textBaseline=`middle`;let i=`#fff5de`,a=`#302d2c`,o=(e,t,n,a=2.9,o=i)=>{r.fillStyle=o,r.font=`bold `+a+`px Arial, sans-serif`,r.fillText(e,t,n)},s=(e,t,n)=>{let i=r.createRadialGradient(e,t,0,e,t,n);i.addColorStop(0,`rgba(9,8,7,.94)`),i.addColorStop(.75,`rgba(9,8,7,.54)`),i.addColorStop(1,`rgba(9,8,7,0)`),r.fillStyle=i,r.fillRect(e-n,t-n,2*n,2*n)},c=(e,t,n,a=i)=>{r.fillStyle=a,r.beginPath(),r.arc(e,t,n,0,Math.PI*2),r.fill()},l=r.createLinearGradient(-150,0,150,0);l.addColorStop(0,`#beb6a9`),l.addColorStop(.43,`#e1dbcb`),l.addColorStop(1,`#c9bfb0`),r.fillStyle=l,r.fillRect(-150,0,300,200),r.fillStyle=`#48484b`,r.fillRect(-150,34,300,79),r.fillStyle=`#555354`,r.fillRect(-150,0,300,33.85),r.fillStyle=`#2d2b2c`,r.fillRect(-150,33.8,300,.48),r.fillRect(-150,112.8,300,.46);let u=476,d=()=>(u=Math.imul(u,1664525)+0x3c6ef35f>>>0)/4294967296;for(let e=0;e<7e3;e++)r.fillStyle=d()<.5?`rgba(75,58,39,.047)`:`rgba(255,253,239,.049)`,r.fillRect(d()*355-205,d()*200,d()*76,.13);o(`UNIVERSAL AUDIO`,-102,16,5.1),o(`INPUT`,48,6.6,3.2),o(`OUTPUT`,106,6.6,3.2),o(`HOST`,77,29,2.4);for(let e of li)for(let t=0;t<5;t++)r.fillStyle=`#252225`,r.fillRect(e-4.45,24.3-t*3.7,8.9,2.05);for(let[e,t]of oi.entries()){for(let[e,n]of[`VOC`,`GTR`,`FAST`].entries()){let i=t+(e-1)*7.5;o(n,i,38.6,2.2),r.fillStyle=`#201f21`,r.fillRect(i-2.55,40.5,5.1,1.3)}s(t,51.3,6.7),s(t,68.3,6.7),s(t,94.7,17),o(`76 COMPRESSOR`,t,59.7,2.78),o(`VINTAGE`,t,76.8,2.87),o(`GAIN `+(e+1),t,110,3.1);for(let e of[-1,1])c(t+e*7.3,106,.55);s(t,168,16),o(`INPUT `+(e+1),t,153,3,a)}for(let[e,t]of[-129,-97,-60,-23,14].entries())s(t,146.5,6.8),o(e?`INST`:`48V`,t,139.8,2.63,a);for(let e of si){s(e,147.2,7.2),s(e,164.4,7);for(let t of[-1,1])c(e+t*3.3,153,.42,a)}o(`VOLUME`,109.5,140,2.9,a),o(`HEADPHONES`,109.5,157.5,2.8,a),r.strokeStyle=a,r.lineWidth=.6,r.beginPath(),r.arc(109.5,152,2.6,-Math.PI,0),r.stroke(),r.fillStyle=a;for(let e of[106.5,111.4])r.fillRect(e,151.6,1.1,1.7);o(`MONITOR`,121,37.9,2.72),o(`SOURCE`,121,41.1,2.72);for(let e=0;e<4;e++)s(121,51.4+17*e,6.8),o(ci[e],121,59.5+17*e,2.74);s(44,102,6.8),o(`MONO`,44,110,2.9),s(77,78.6,26),o(`MONITOR`,77,99.9,3.32);for(let e of[-1,1])c(77+e*11.3,95.7,.58);o(`VOLT`,68,46.6,8.4),r.strokeStyle=i,r.lineWidth=.5,r.strokeRect(81,43.2,16.9,6.9),r.fillStyle=i,r.fillRect(81,43.2,5.4,6.9),o(`4`,83.7,46.9,5.4,a),o(`76P`,92.2,46.9,5.4);let f=new _e(t);return f.colorSpace=B,f.anisotropy=e?2:6,f}function fi(e,t){let n=new A;n.moveTo(35,-27),n.lineTo(35,25.9),n.quadraticCurveTo(35,28.27,33,27.89),n.lineTo(2,22),n.lineTo(-77,22),n.lineTo(-82,21.5),n.lineTo(-93.1,20.45),n.quadraticCurveTo(-95,20.3,-95,18.6),n.lineTo(-95,-26),n.quadraticCurveTo(-95,-28,-93,-28),n.lineTo(34,-28),n.closePath();let r=e?5.5:284,i=new E(n,{depth:r,steps:1,bevelEnabled:e,bevelSize:.72,bevelThickness:.7,bevelSegments:t?1:3,curveSegments:t?2:4});i.rotateY(Math.PI/2),i.translate(-r/2,0,0);let a=i.attributes.position,o=i.attributes.uv;for(let t=0;t<a.count;t++){let n=a.getX(t),r=a.getY(t),i=a.getZ(t);e?o.setXY(t,(i+35+n*.76)/135,(r+31+n*.42)/61):o.setXY(t,(n+150)/300,1-(i>94.99?157-r:36+i)/200)}return i.scale(.001,.001,.001)}function pi(){let e=document.createElement(`canvas`);e.width=384,e.height=176;let t=e.getContext(`2d`);t.fillStyle=`#a57550`,t.fillRect(0,0,384,176);for(let e=0;e<400;e++){let n=e*.46-3;t.strokeStyle=e%3?`rgba(92,45,24,.24)`:`rgba(242,183,120,.27)`,t.lineWidth=.7+.46*Math.sin(e*81.3),t.beginPath();for(let r=0;r<=384;r+=8)t.lineTo(r,n+1.9*Math.sin(r*.021+n*.09)+.72*Math.sin(e*13.9+r*.055));t.stroke()}let n=new _e(e);return n.colorSpace=B,new G({map:n,roughness:.48})}function mi(e,t,n){let r=n?48:112,i=[],a=[],o=[],s=(e,t,n,r)=>{i.push(e*.001,t*.001,n*.001),a.push(r.r,r.g,r.b)},c=new K(4473928),l=new K(2236966),u=new K(9210246),d=new K(5394773),f=new K(0xfff8e6),p=[0,t-.68,t-.14,t];for(let t=0;t<4;t++)for(let n=0;n<r;n++){let i=n*2*Math.PI/r,a=t<2?e-t*.38-n%2*.21:e-(t===2?.71:1);s(a*Math.sin(i),p[t],a*Math.cos(i),t<2?n%2?l:c:t===2?u:d);let f=t*r+n,m=t*r+(n+1)%r;t<3&&o.push(f,m,m+r,f,m+r,f+r)}for(let n=0;n<r;n++){let i=n*2*Math.PI/r;s((e-1)*Math.sin(i),t,(e-1)*Math.cos(i),d),o.push(5*r,4*r+n,4*r+(n+1)%r)}s(0,t,0,d);let m=5*r+1;for(let n of[-.54,.54])s(n,t+.095,-e*.15,f),s(n,t+.095,-e+.53,f);o.push(m,m+2,m+3,m,m+3,m+1);let h=new ze;return h.setAttribute(`position`,new R(i,3)),h.setAttribute(`color`,new R(a,3)),h.setIndex(o),h.computeVertexNormals(),h}function hi(e,t){let{mesh:n,pivot:r,panel:i}=kt(t),a=new G({map:di(t),metalness:.24,roughness:.39}),o=pi(),s=new G({color:0xd9d3c7,metalness:.59,roughness:.23}),c=new G({color:1118483,roughness:.75}),l=new G({color:3289397,metalness:.25,roughness:.32}),u=new G({color:0xa9a6a0,metalness:.32,roughness:.29}),d=new G({vertexColors:!0,metalness:.3,roughness:.31});n(e,fi(!1,t),a);for(let r of[-1,1])n(e,fi(!0,t),o,r*.1455);function f(r,i,a,o,s,c=!1,l=t?16:28){let u=[];for(let e=0;e<s.length;e+=2)u.push(new J(s[e]*.001,s[e+1]*.001));let d=n(e,new V(u,l),r,i*.001,a*.001,o*.001);c&&(d.rotation.x=Math.PI/2)}for(let e of[-118,118])for(let t of[-20,80])f(c,e,-31,t,[0,0,7,0,8,3.5]);for(let t of[-1,1])for(let r of[-23,83])for(let a of[-17,10]){let o=n(e,new Be(.0025,.0029,9e-4,12),s,t*.149,a*.001,r*.001);o.rotation.z=-t*Math.PI/2,i(e,c,t*.1495,a*.001,r*.001,11e-5,55e-5,.003).rotation.x=.64}function p(e,t,n,r=!1,i=!1){f(l,e,t,n,[5.45,0,5.35,.55,4.7,1,3.68,1],r),f(s,e,t,n,[4.7,.95,4.54,1.15,3.85,1.15],r),f(i?s:u,e,t,n,[3.57,.82,3.53,3.55,3.15,3.96,0,3.96],r)}for(let e of[-129,-97,-60,-23,14])p(e,10.5,95,!0);for(let t of oi){p(t,22,15.3),p(t,22,32.3),f(c,t,-11,95,[13.4,0,13.2,1.06,12.2,1.48,10.99,1.48,10.85,.29,0,.29],!0),f(l,t,-11,95,[11.7,1.47,11.4,1.63,11.1,1.54,10.85,.5],!0),f(l,t,-11,95,[9.18,.23,9.12,1.09,8.74,1.46,3.43,1.46,3.09,.39],!0);for(let[e,n]of[[-4.42,0],[4.42,0],[0,-4.42]])f(c,t+e,-11+n,95,[1.73,1.24,1.6,1.56,0,1.56],!0,12);i(e,c,t*.001,-.0025,.09665,.0025,.0013,9e-4)}for(let e=0;e<4;e++)p(121,22,15.4+17*e,!1,e===3);p(44,22,66);for(let r of si){f(l,r,9.8,95,[6.36,0,6.1,.9,0,.9],!0),n(e,mi(5.85,14,t),d,r*.001,.0098,.0959).rotation.set(Math.PI/2,r===97?.52:-.14,0),f(c,r,-7,95,[6.75,0,6.6,.72,5.48,1.19,0,1.19],!0),f(s,r,-7,95,[5.75,.65,5.61,1.83,4.16,1.83,4.16,3,5.3,3.4,5.24,17.5,4.75,18.3,0,18.3],!0),f(l,r,-7,95,[5.31,5,5.31,6.1,5.21,6.2,5.21,14.4,5.31,14.4,5.31,15.42],!0),f(c,r,-7,95,[4.71,18,4.87,18.7,4.87,26.8,3.52,34,0,34],!0);for(let e=0;e<3;e++)f(l,r,-7,95,[4.65,20+2*e,5,20.3+2*e,5,21+2*e,4.7,21.3+2*e],!0)}let m=[];for(let[i,a]of[...oi,77].entries()){let o=i===4,s=o?41:58,l=o?20:13;f(c,a,22,s,[l+.27,0,l,.76,0,.76]);let u=r(e,a*.001,.02272,s*.001);u.userData.input=i,u.name=o?`MONITOR`:`GAIN `+(i+1),n(u,mi(l,o?15.6:13.3,t),d),m.push(u)}let h=new te(new me(.008,36e-5,.00138),new Ie({toneMapped:!1}),42),g=new Ge,_=new K(3156777);function v(e,t,n){g.rotation.x=Math.atan(.19),g.position.set(t*.001,(ui(n)+.21)*.001,n*.001),g.updateMatrix(),h.setMatrixAt(e,g.matrix),h.setColorAt(e,_)}for(let e=0;e<8;e++)for(let t=0;t<5;t++)v(e*5+t,li[e],-10.7-t*3.7);v(40,77,-10.7),h.setColorAt(40,new K(5423359).multiplyScalar(2)),g.position.set(.121,.02605,.0664),g.rotation.x=0,g.scale.set(.6,1,1),g.updateMatrix(),h.setMatrixAt(41,g.matrix),h.setColorAt(41,new K(0xffac43).multiplyScalar(2)),h.instanceColor.setUsage(Ve),e.add(h);let y=[...m,h],b=[.012,.07,.25,.6,.96],x=[9632368,0xb9f74f,0xffd447,0xff981c,0xff2a10].map(e=>new K(e).multiplyScalar(2.4)),S=new Float32Array(6),C=new Int8Array(6),w=!0,T=0;function E(e,t,n,r,i,a){T+=e;let o=w||i?1:1-Math.exp(-e*20);for(let e=0;e<5;e++){let n=(.5-X.clamp(t[e]??0,0,1))*Math.PI*5/3;m[e].rotation.y+=(n-m[e].rotation.y)*o}let s=w||!i||T>=.26;w=!1,s&&(T=0);let c=!1,l=Math.exp(-e*(i?3:5));for(let e=0;e<6;e++){let t=e<4?a[e+2]:e===4?n:r;if(S[e]=Math.max(S[e]*l,t),!s)continue;let i=0;for(;i<5&&S[e]>=b[i];)i++;if(i!==C[e]){C[e]=i,c=!0;for(let t=0;t<5;t++)h.setColorAt(e*5+t,t<i?x[t]:_)}}c&&(h.instanceColor.needsUpdate=!0)}return{moving:y,knobs:m,update:E}}var gi=.001,_i=1,vi=29.125,yi=21.875,bi=e=>-103+vi*e,xi=e=>-16.625+yi*e;function Si(e,t){let n=Math.round((e/gi-bi(0))/vi),r=Math.round((t/gi-xi(0))/yi);return n>=0&&n<8&&r>=0&&r<8?1+r*8+n:0}var Ci=e=>Math.min(1,Math.max(0,e)),wi=2*Math.PI,Ti=[0xff8561,0xffbc59,0xffdf8a,8055499,5689332,9088255,0xb599ff,0xfa86be],Ei=1316377,Di=2631722,Oi=3749946,ki=592140,Ai=`#e6e5df`,ji=`#bfbdbc`,Mi=`#99feda`;function Ni(e){let t=document.createElement(`canvas`),n=e?.625:1;t.width=1280*n,t.height=224*n;let r=t.getContext(`2d`,{alpha:!1});r.scale(n,n);let i=new _e(t);i.colorSpace=B,i.anisotropy=e?2:6;let a=new Int16Array(8),o=new Int16Array(8),s=new Int16Array(8),c=Ti.map(e=>`#`+e.toString(16).padStart(6,`0`)),l=1,u=-1,d=-2;function f(t,n,f,p,m,h){if(l+=t,l<1/(e?10:16))return;let g=u!==h||d!==p;for(let e=0;e<8;e++){let t=0,r=0;for(let n=0;n<8;n++){let i=e*8+n;t=Math.max(t,m[i]||0),f.has(i+1)&&(r|=1<<n)}let i=Math.round(Ci(n[e]??.75)*100),c=Math.round(Ci(t)*12);(a[e]!==i||o[e]!==c||s[e]!==r)&&(g=!0),a[e]=i,o[e]=c,s[e]=r}if(g){u=h,d=p,l=0,r.fillStyle=`#080a10`,r.fillRect(0,0,1280,224),r.textBaseline=`middle`,r.textAlign=`left`,r.font=`bold 22px monospace`,r.fillStyle=Ai,r.fillText(`CAMERA MIA`,14,17),r.fillStyle=p<0?`#aaaeb9`:Mi,r.fillText(p<0?`■  STOP`:`▶  1.`+(p+1),1033,17),r.fillStyle=Ai,r.fillText(Math.round(h)+` BPM`,1160,17);for(let e=0;e<8;e++){let t=e*160,n=c[e],i=a[e]/100,l=o[e];r.fillStyle=`#151821`,r.fillRect(t+4,41,152,174),r.fillStyle=n,r.fillRect(t+4,41,152,6),r.font=`bold 21px monospace`,r.fillText(`0`+(e+1),t+13,68),r.fillStyle=Ai,r.fillText(a[e]+`%`,t+75,68),r.fillStyle=`#383d49`,r.fillRect(t+12,91,112,5),r.fillStyle=n,r.fillRect(t+12,91,112*i,5);for(let e=0;e<12;e++)r.fillStyle=e>=l?`#384251`:e>9?`#ffbf5b`:Mi,r.fillRect(t+135,175-8*e,10,6);r.fillStyle=n;for(let n=0;n<38;n++){let a=Math.sin(n*.84+e)*.56+Math.cos(n*(e+3)*.131)*.44,o=1+Math.abs(a)*(.56+.44*Math.sin(n*.34))*i*(26+l*.68);r.fillRect(t+12+3*n,140-o,2,o*2)}for(let i=0;i<8;i++)r.fillStyle=p===i?Ai:s[e]&1<<i?n:`#343746`,r.fillRect(t+12+i*17,190,13,12)}i.needsUpdate=!0}}return{map:i,redraw:f}}function Pi(e,t){let n=[],r=[],i=new G({vertexColors:!0,roughness:.48,metalness:.27}),a=new G({vertexColors:!0,roughness:.77,metalness:.038}),o=new Ie({vertexColors:!0});function s(e,t,n,r,i,s,c=a){let l=new K(s),u=t.getAttribute(`position`),d=t.getAttribute(`normal`),f=new Float32Array(u.count*3);for(let e=0;e<u.count;e++){let t=c===o?1:.86+.14*d.getY(e);f[3*e]=l.r*t,f[3*e+1]=l.g*t,f[3*e+2]=l.b*t}t.setAttribute(`color`,new Te(f,3)),t.deleteAttribute(`uv`);let p=new Y(t,c);return p.position.set(n*gi,r*gi,i*gi),e.add(p),p}function c(t,n,r,i,o,c,l,u=0,d=a,f=e){return s(f,u?new qe(o*gi,c*gi,l*gi,1,u*gi):new me(o*gi,c*gi,l*gi),n,r,i,t,d)}function l(n,r,i,o,c,l,u=a,d=e){return s(d,new Be(c*gi,c*gi,l*gi,t?16:32),r,i,o,n,u)}c(Ei,0,-15,0,376,21,314,3.8,i),c(ki,0,-5,0,378,1.9,316,.8),c(2565932,0,-1.7,0,380,5.4,318,2.4,i),c(2171174,0,.7,0,377,.62,315,.25);for(let e of[-1,1]){for(let t of[-137,137])l(ki,168*e,-26.75,t,11,2.5);for(let t=0;t<18;t++)c(ki,188.03*e,-14,-115+t*6,.26,6,2.6);for(let t of[-141,141])l(3552825,180*e,1.08,t,1.43,.22,i)}for(let e=0;e<8;e++){let t=-137+e*19;for(let[e,n,r]of[[ki,6.7,1.7],[7829626,5.3,1.95],[ki,3.4,2.1]])l(e,t,-13,-157,n,r,i).rotation.x=Math.PI/2}for(let e of[51,72,93,135,156])c(ki,e,-13,-157,13,6,1.8,.53);let u=document.createElement(`canvas`),d=t?3:6;u.width=380*d,u.height=318*d;let f=u.getContext(`2d`);f.scale(d,d),f.translate(190,159),f.textBaseline=`middle`,f.textAlign=`center`;let p=new _e(u);p.colorSpace=B,p.anisotropy=t?2:6;let m=new Ie({map:p,alphaTest:.16}),h=[],g=[],_=[];function v(e,t,n,r,i,a,o=3.1,s=Ai){let c=h.length/3;for(let[a,o]of[[-1,-1],[-1,1],[1,1],[1,-1]]){let s=e+a*r*.5,c=t+o*i*.5;h.push(s*gi,n*gi,c*gi),g.push(.5+s/380,.5-c/318)}_.push(c,c+1,c+2,c,c+2,c+3),f.font=`600 `+o+`px Arial, sans-serif`,f.fillStyle=s;let l=a.split(`|`);l.forEach((n,i)=>f.fillText(n,e,t+(i-.5*(l.length-1))*o*1.14,r-1))}function y(e,n,r,i,a=``,o=3.1,s=Ai){c(ki,e,1.11,n,r+.68,.24,i+.68),c(Di,e,1.88,n,r,1.76,i,t?0:.66),a&&v(e,n,2.84,r-.4,i-.3,a,o,s)}c(723983,-1,1.14,-78,239,.36,48,.15);let b=Ni(t),x=new Y(new ae(.232,.0415),new Ie({map:b.map}));x.rotation.x=-Math.PI/2,x.position.set(-.001,.00142,-.078),e.add(x);for(let e=0;e<8;e++){let t=bi(e);for(let n of[-1,1]){let r=-78+37.8*n;y(t,r,26.8,12.7),c(n>0?Ti[e]:e===0?0xf9dfaa:6120816,t,2.79,r-n*3,20.8,.17,1.3,0,o)}}c(ki,-136.9,1.26,59.7,21.2,.64,174,.31),c(1973794,-137,1.65,59.7,19,.49,172,.2);for(let e=0;e<31;e++)c(e===15?0xf7dfc7:7898260,-131.6,1.961,-21+e*5.36,.98,.15,3.96,0,o);for(let[e,t]of[`Sets`,`Setup`,`Learn`,`User`].entries())y(-176.1+e*14.35,-115.7,13.8,12.5,t,2.52,ji);y(-132.9,-93,12.7,12.8,`Undo`,2.4),y(-132.9,-63.5,12.7,12.8,`Save`,2.4);for(let[e,t]of[`▣`,`□`,`M`,`S`].entries())y(-176.1+e*14.35,-40.2,13.8,12.5,t,3.6);for(let[e,t,n]of[[4.5,17,`Tap|Tempo`],[19.8,12.5,`● ○`],[31.4,10,`Quantize`],[54.5,10.7,`Fixed Length`],[66,10.7,`Automate`],[88.7,10,`New`],[100.1,10.9,`⌗`],[115.1,17.4,`◎`],[136.4,19.1,`▶`]])y(-169.4,e,27.5,t,n,e===136.4?7:e===115.1?6:n===`⌗`?4:2.9,e===136.4?Mi:e===115.1?`#ff8979`:Ai);for(let[e,t]of[`◠`,`▥`,`▣`,`|||`].entries())y(131+e*14.3,-115.7,13.7,12.5,t,4.2);y(130.5,-93,12.7,12.8,`+`,5.9),y(130.5,-63.5,12.7,12.8,`⇄`,5.9),y(130.5,-40.2,12.7,12.7),c(0xfaf1c6,130.5,2.8,-43,9.3,.16,1.2,0,o);for(let e=0;e<8;e++)y(130.5,xi(e),12.7,19.55,[`1/32t`,`1/32`,`1/16t`,`1/16`,`1/8t`,`1/8`,`1/4t`,`1/4`][e]+`|▷`,2.8,e===3?Mi:ji);let S=163.2;y(S,-26.9,39.6,39.6);for(let[e,t,n]of[[0,-13,`⌃`],[-14,0,`‹`],[14,0,`›`],[0,13,`⌄`]])v(S+e,-26.9+t,2.86,8,8,n,5.8);y(S,-26.9,13,13,`·`,5.4);for(let[e,t,n,r]of[[4.9,19.4,`⠿`,`▥`],[21.25,12.1,`Scale`,`Layout`],[48.6,18.3,`Repeat`,`Accent`],[68.1,14.4,`Double|Loop`,`Duplicate`],[83.6,14.7,`Convert`,`Delete`],[141,9.1,`Shift`,`Select`]])y(153.2,e,19.45,t,n,e===4.9?6.6:2.83),y(173.2,e,19.45,t,r,e===4.9?6.6:2.83);y(S,113.5,39.6,39.5),v(S,101.4,2.84,16,10,`Octave|⌃`,3),v(S,125.45,2.84,16,10,`⌄|Octave`,3),v(153.2,113.5,2.84,17,7,`Page  ‹`,3),v(173.2,113.5,2.84,17,7,`›  Page`,3);let C=new ze;C.setAttribute(`position`,new R(h,3)),C.setAttribute(`uv`,new R(g,2)),C.setIndex(_),C.computeVertexNormals(),e.add(new Y(C,m));function w(o,u,d,f,p=-1){let m=new q;m.position.set(o*gi,_i*gi,u*gi),e.add(m),p>=0&&(m.userData.encoder=p,r.push(m),n.push(m)),l(ki,o,1.19,u,d+1.55,.37),l(5329237,o,1.4,u,d+.8,.22,i);let h=d>14?t?40:76:t?20:44,g=[[.91,.56],[1,1.07],[1,f-1.42],[.98,f-.55],[.905,f-.1],[.831,f],[.784,f-.32],[.008,f-.28]],_=[],v=[];for(let e=0;e<g.length;e++){let[t,n]=g[e];for(let r=0;r<h;r++){let i=r*wi/h,a=d*t-(r&1&&e>0&&e<3?.265:0);if(_.push(a*Math.sin(i)*gi,n*gi,a*Math.cos(i)*gi),e){let t=e*h+r,n=e*h+(r+1)%h;v.push(t-h,n-h,t,n-h,n,t)}}}let y=new ze;y.setAttribute(`position`,new R(_,3)),y.setIndex(v),y.computeVertexNormals(),s(m,y,0,0,0,Oi),l(2368810,0,f-.215,0,d*.78,.18,a,m),d>14?(l(ki,0,f-.095,-d*.535,3.54,.1,a,m),l(3355191,0,f-.04,-d*.535,3.06,.09,a,m)):c(0xd0cec5,0,f-.035,-d*.517,1.06,.17,d*.441,0,a,m)}for(let e=0;e<8;e++)w(bi(e),-137,6.42,15.46,e);w(-169.4,-78,12.41,12.6),w(-169.4,-18,8.2,12.8),w(163.25,-78,19.22,8.2),c(ki,-1.06,1.21,59.94,234,.54,175.8,.26);let T=new qe(.02675,.00385,.01966,t?1:2,.00138),E=T.getAttribute(`normal`),D=new Float32Array(3*E.count);for(let e=0;e<E.count;e++){let t=.36+.64*Math.max(0,E.getY(e));D.set([t,t,t],3*e)}T.setAttribute(`color`,new Te(D,3));let O=new te(T,new Ie({vertexColors:!0}),64);O.userData.matrix=!0,O.instanceMatrix.setUsage(Ve),n.push(O),e.add(O);let k=new U,A=new K,j=new K(0xffefd7),M=Ti.map(e=>new K(e)),N=M.map(e=>new K(0xbebed9).lerp(e,.13)),P=new Int16Array(64).fill(-1),F=new Int16Array(64).fill(-1);function I(e,t,n,i,a,o,s){let c=!1,l=!1;for(let n=0;n<8;n++){let i=r[n],a=(.5-Ci(t[n]??.75))*4.79,o=a-i.rotation.y;Math.abs(o)>1e-5&&(i.rotation.y=s||Math.abs(o)<.001?a:i.rotation.y+o*(1-Math.exp(-e*21)))}for(let e=0;e<64;e++){let t=e>>3,r=e&7,o=Math.round(32*Ci(a[e]||0)),u=n.has(e+1),d=i===r,f=o+(u?64:0)+(d?128:0);if(f!==P[e]){P[e]=f;let n=u?M[t]:N[t];A.copy(n).multiplyScalar((u?1.03:.7)*(.962+e*37%11*.006)),d&&A.lerp(j,u?.46:.28),o&&A.lerp(u?j:M[t],o/34).multiplyScalar(1+o*.014),O.setColorAt(e,A),l=!0}let p=s?0:o;p!==F[e]&&(F[e]=p,k.makeTranslation(bi(r)*gi,(3.59-p*.04)*gi,xi(t)*gi),O.setMatrixAt(e,k),c=!0)}c&&(O.instanceMatrix.needsUpdate=!0),l&&O.instanceColor&&(O.instanceColor.needsUpdate=!0),b.redraw(e,t,n,i,a,o)}return I(0,[],new Set,-1,[],96,!0),O.instanceColor?.setUsage(Ve),O.computeBoundingSphere(),O.boundingSphere&&(O.boundingSphere.radius+=.0013),{moving:n,encoders:r,pads:O,update:I}}function Fi(e,t,n){let r=[],i=[],a=[],o=[],s=new K;function c(e,t,c,l,u,d=n?4:8,f=!0){s.setHex(t);let p=u[0].length===2,m=4*(p?d:d+1),h=(t,n,o,u,d)=>{let f=c,p=o,m=l;switch(e){case`front`:f+=t,m-=n;break;case`back`:f-=t,p=-o,m-=n;break;case`left`:f=-o,p=c+n,m+=t;break;case`right`:f=o,p=c+n,m-=t;break;case`foot`:f+=t,p=l+n,m=o}r.push(f*.001,p*.001,m*.001),i.push(u,d),a.push(s.r,s.g,s.b)},g=0;for(let e=0;e<u.length;e++){let t=u[e],n=t[0],[i,a,s]=t.length===2?[t[1]*2,t[1]*2,t[1]]:[t[1],t[2],t[3]];g=r.length/3;for(let t=0;t<m;t++){let r=Math.floor(4*t/m),c=p?2*Math.PI*t/m:(r+t%(d+1)/d)*Math.PI*.5,l=(r===0||r===3?1:-1)*(i*.5-s)+s*Math.cos(c),u=(r<2?1:-1)*(a*.5-s)+s*Math.sin(c);h(l,u,n,l/i+.5,u/a+.5);let f=g+t,_=g+(t+1)%m;e&&o.push(f-m,_-m,f,_-m,_,f)}}if(f){let e=r.length/3;h(0,0,u[u.length-1][0],.5,.5);for(let t=0;t<m;t++)o.push(e,g+t,g+(t+1)%m)}}function l(){let n=new ze;n.setAttribute(`position`,new R(r,3)),n.setAttribute(`uv`,new R(i,2)),t.vertexColors&&n.setAttribute(`color`,new R(a,3)),n.setIndex(o),n.computeVertexNormals();let s=new Y(n,t);return e.add(s),s}return{form:c,finish:l}}function Ii(e,t,n){let r=(n,r)=>Fi(e,new G({vertexColors:!0,roughness:n,metalness:r}),t),i=r(.75,.025),a=r(.26,.64),o=r(.15,.16),s=Fi(e,new Ie({vertexColors:!0}),t),c=526608,l=9344160,u=6053997,d=t?5:10;i.form(`front`,1908260,0,0,[[-6.2,74,157,11.3],[-5.98,76.4,159.4,12.4],[-5.42,77.9,160.9,13.2],[-4.3,79,162,13.7],[5.53,79,162,13.7],[6.36,78.4,161.4,13.4],[6.64,77.68,160.68,13.05],[6.64,76.2,159.2,12.3],[6.34,75.2,158.2,11.92],[5.45,75,158,11.84]],d,!1),i.form(`back`,1908260,0,0,[[6.2,74,157,11.3]],d),o.form(`front`,c,0,0,[[5.76,75.18,158.18,11.9]],d);let f=Fi(e,n,t);f.form(`front`,0xffffff,0,0,[[0,72.4,156.8,11.1]],d);let p=f.finish();p.name=`Display`,p.position.y=.006,o.form(`front`,c,0,-70.5,[[5.87,23.5,6.42,3.2],[6.22,23.1,6.1,3.04]]),s.form(`front`,329226,0,-70.5,[[6.3,22.94,5.96,2.96]]),o.form(`front`,2569026,7.99,-70.5,[[6.4,1.98]]),s.form(`front`,791585,7.99,-70.5,[[6.48,1.41]]),s.form(`front`,6718098,8.52,-71.07,[[6.54,.34]],3),s.form(`front`,c,0,-79.96,[[6.73,12.6,.64,.31]],2);function m(e,t,n){s.form(e,c,0,t,[[39.61,n+1.2,4.52,1.97]],3),i.form(e,4474449,0,t,[[39.4,n,3.84,1.75],[40.35,n-.35,3.41,1.59],[40.54,n-1,2.94,1.43]],3)}m(`left`,-42,8),m(`left`,-24,13.7),m(`left`,-7.5,13.7),m(`right`,-20.5,19),a.form(`right`,u,0,39.2,[[39.64,18.3,5.31,2.55]],3),o.form(`right`,1513504,0,39.2,[[39.82,17.1,4.53,2.21]],3),a.form(`foot`,u,0,0,[[81.12,12,5.13,2.5]],3),s.form(`foot`,c,0,0,[[81.24,10.81,4.18,2.01]],3),a.form(`foot`,l,0,0,[[81.34,7.04,.84,.41]],2);for(let e of[-1,1])for(let n=0;n<(e<0?4:6);n++){let r=e*(11.7+n*2.35);t||a.form(`foot`,u,r,0,[[81.12,.91]],3),s.form(`foot`,c,r,0,[[81.24,.72]],3)}i.form(`back`,2368811,0,-56.6,[[6.07,72,42.4,10.7],[7.06,71.5,41.9,10.45],[9.99,70.1,40.5,9.75],[10.8,68.6,39,9],[10.8,66.8,37.2,8.1],[10.24,66.02,36.42,7.71],[8.02,65.72,36.12,7.56]],d,!1),a.form(`back`,5001306,0,-56.6,[[8.26,65.88,36.28,7.64]],d);for(let[e,n,r]of[[20.18,-65.36,8.26],[20.18,-47.84,8.26],[4.32,-56.6,8.47]]){let i=t?4:9;a.form(`back`,l,e,n,[[8.18,r],[9.85,r],[10.24,r-.41],[10.24,r-1],[9.81,r-1.28]],i,!1),o.form(`back`,c,e,n,[[9.97,r-1.18]],i),a.form(`back`,5463662,e,n,[[10.08,r*.58]],i),o.form(`back`,1251638,e,n,[[10.17,r*.51],[10.29,r*.43],[10.35,r*.23]],i),s.form(`back`,461589,e,n,[[10.44,r*.24]],i),s.form(`back`,0xa2c8ea,e+1.38,n-1.41,[[10.53,.61]],3),t||s.form(`back`,7560122,e-1.57,n+1.45,[[10.53,.39]],3)}if(a.form(`back`,l,-22.9,-66,[[8.52,4.12]]),s.form(`back`,0xe8d8ba,-22.9,-66,[[8.64,3.48]]),!t)for(let e of[-1,1])s.form(`back`,0xfff0cc,-22.9+e*1.35,-66,[[8.75,1.17]],3);return o.form(`back`,c,-22.9,-47,[[8.53,4.5]]),o.form(`back`,2962512,-22.9,-47,[[8.64,2.33]]),s.form(`back`,c,-25.1,-56.35,[[8.5,.89]],3),i.finish(),a.finish(),o.finish(),s.finish(),p}var Li=(e,t,n)=>e+Math.sign(t-e)*Math.min(Math.abs(e-t),n),Ri=(e,t=0,n=1)=>X.smoothstep(e,t,n);function zi(e,t){let n=Ri(e,0,.92),r=Ri(e,.25,1);return{x:-.205,y:.02931633+.152*n,z:.18+.123*Ri(e,.1,.97),angle:.0397714+1.228*r,roll:Math.PI*Ri(t),yaw:-.077*r}}function Bi(e,t,n){let r=h(document.documentElement.lang,t,n),i=new _e(r.canvas);i.colorSpace=B,i.generateMipmaps=!1,i.minFilter=ce;let a=Ii(e,t,new G({color:1119516,emissive:0xffffff,roughness:.165,metalness:.22,emissiveMap:i,emissiveIntensity:1.04,envMapIntensity:.12})),o=0,s=0,c=!1,l=!1,u=!1;function d(t){u!==t&&(u=t,c=t,l=!1,e.userData.phoneBack=!1)}function f(t){t?e.userData.phoneBack=l=!l:c=!c}function p(t,a){s=n?Number(u&&l):Li(s,Number(u&&l&&o>=.81),t*2.08),o=n?Number(u):Li(o,Number(u||!!s),t*1.53);let d=zi(o,s);return e.position.set(d.x,d.y,d.z),e.rotation.set(d.angle,d.yaw,d.roll,`YXZ`),e.userData.progress=o,r.frame(c,a)&&(i.needsUpdate=!0,e.userData.displayTick=i.version),o}return p(0,0),{act:f,focus:d,update:p,glass:a,awake:()=>c,back:()=>l}}function Vi(e,t,n){let r=Math.PI,i=n?4:8,a=0xbebfc3,o=0xd6d8dd,s=3289398,c=1052949,l=new G({vertexColors:!0,metalness:.62,roughness:.31}),u=new G({vertexColors:!0,metalness:.12,roughness:.46}),d=new Map;function f(e,t,n=l){let r=new K(t),i=e.attributes.position.count,a=new Te(new Float32Array(i*3),3);for(let e=0;e<i;e++)a.setXYZ(e,r.r,r.g,r.b);e.setAttribute(`color`,a),d.has(n)||d.set(n,[]),d.get(n).push(e)}function p(t){for(let[n,i]of d){let a=Ke(i).scale(.001,.001,.001);t===e&&a.rotateX(-r/2),t.add(new Y(a,n));for(let e of i)e.dispose()}d.clear()}function m(e,t,n,a=0,o=0,s){let c=[];for(let l=0;l<4;l++){let u=a+(l===0||l===3?1:-1)*(e/2-n),d=o+(l<2?1:-1)*(t/2-n);for(let e=0;e<=i;e++){let t=r*.5*(l+e/i);c.push(new J(u+n*Math.cos(t),d+n*Math.sin(t)))}if(l===2&&s!==void 0)for(let e of[-43,-40,-36,-32,32,36,40,43])c.push(new J(e,-t/2+s*(1-X.smoothstep(Math.abs(e),32,43))))}return c}function h(e,t,n=[]){let r=new A(e);return r.holes=n.map(e=>new re(e)),new oe(r).translate(0,0,t)}function g(e,t,n,r,i=!1){let a=[],o=[],s=[];for(let c=0;c<e.length;c++){let l=(c+1)%e.length,u=e[c],d=e[l];if(i&&Math.abs(u.y-d.y)>180)continue;let f=n[l],p=n[c],m=a.length/3;a.push(u.x,u.y,t,d.x,d.y,t,f.x,f.y,r,p.x,p.y,r),o.push(0,0,1,0,1,1,0,1),s.push(m,m+1,m+2,m,m+2,m+3)}let c=new ze;return c.setAttribute(`position`,new R(a,3)),c.setAttribute(`uv`,new R(o,2)),c.setIndex(s),c.computeVertexNormals(),c}function _(e,t,i,a,o){return new Be(a,a,o,n?16:28).rotateX(r/2).translate(e,t,i)}let v=m(316,219,8,0,0,0),y=m(325,228,11,0,0,0),b=m(322,225,10,0,0,0),x=m(324.3,227.3,10.65,0,0,0);f(h(v,8).rotateX(r),0xa4a4a8),f(g(v,-8,b,-7.2),a),f(g(b,-7.2,x,-5.7),a),f(g(x,-5.7,y,-4.3),a),f(g(y,-4.3,y,4.7,!0),a);let S=m(325,228,11,0,0,3.8),C=m(323.9,226.9,10.45,0,0,4);f(g(y,4.7,S,7.45),a),f(g(S,7.45,C,8),o);for(let e of[-1,1]){for(let t of[-1,1])f(_(e*141,t*92,-8.92,8,2.16),c,u),f(_(e*141,t*92,-8.19,8.5,.57),s);let t=t=>t.rotateX(r/2).rotateZ(e*r/2).translate(e*162.5,0,0),n=[];function i(r,i,a,c){let l=-e*r,d=m(i,a,c,l,.55),p=m(i-.48,a-.48,c-.24,l,.55);n.push(d),f(t(g(d,0,p,-.32)),o),f(t(g(p,-.32,p,-2.14)),s,u),f(t(h(p,-2.14)),329224,u)}function l(n){i(n,9.3,3.78,1.8),f(t(h(m(6.7,.69,.32,-e*n,.55),-1.21)),8487817)}if(e<0){i(-82,14.4,4.62,1.9);for(let e=-2;e<=2;e++)f(t(_(-82+1.86*e,.55,-1.7,.56,1)),0xd6ac60);l(-62),l(-47),i(-25,4.25,4.25,2.12)}else i(-83,15.5,5.6,.89),f(t(h(m(11.9,1.12,.47,83,1.26),-1.4)),s,u),l(-62),i(-30,27,2.96,.68);f(t(h([new J(-103,-4.3),new J(103,-4.3),new J(103,4.7),new J(-103,4.7)],0,n)),a)}let w=m(282.6,106,4,0,38),T=m(281.2,104.6,3.3,0,38),E=m(149.6,82,5,0,-63),D=m(148.2,80.6,4.3,0,-63),O=m(275,8.8,3,0,106),k=[-150,150].map(e=>[new J(e-5,-12),new J(e+5,-12),new J(e+5,88),new J(e-5,88)]);f(h(C,8,[w,E,O,...k]),a),f(g(w,8,T,7.42),6974320),f(h(T,7.42),789264,u),f(g(E,8,D,7.61),4473674,u),f(h(D,7.61),0xb8b8bf,u),f(g(O,8,O,5.2),s),f(h(O,5.2),c,u),f(new Be(3.5,3.5,272,18).rotateZ(r/2).translate(0,106,8.8),c,u);for(let e of[-1,1])f(new Be(3.59,3.59,14,18).rotateZ(r/2).translate(e*127,106,8.8),s);for(let e of k)f(h(e,7.63),c,u),f(g(e,8,e,7.63),s,u);let j=[],M=[],N=[],P=n?4:6,F=10*P,I=10/P;for(let e of[-1,1])for(let t=0;t<F;t++)for(let n=0;n<P;n++){let i=e*150-5+(n+.5)*I,a=-12+(t+.5)*I,o=j.length/3;for(let e=0;e<12;e++){let t=(e-3)*r/4,n=e<4?e===0||e===3?.5:-.5:.35*Math.cos(t),o=e<4?e<2?.5:-.5:.35*Math.sin(t);j.push(i+I*n,a+I*o,8),M.push(n+.5,o+.5)}for(let e=0;e<4;e++){let t=(e+1)%4,n=o+e,r=o+t,i=o+4+2*e,a=o+4+2*t;N.push(n,r,i+1,n,i+1,i,r,a,i+1)}}let L=new ze;L.setAttribute(`position`,new R(j,3)),L.setAttribute(`uv`,new R(M,2)),L.setIndex(N),L.computeVertexNormals(),f(L,a),p(e);let z=m(325,211,10,0,106),ee=m(320,206,7.5,0,106),te=m(322.8,208.8,8.9,0,106),B=m(320,206,7.5,0,106);f(h(ee,4).rotateX(r).translate(0,212,0),a),f(g(ee,-4,z,-2.3),a),f(g(z,-2.3,z,1.6),a),f(g(z,1.6,te,2.7),o),f(g(te,2.7,B,3.93),2697776,u),f(h(B,3.93),592140,u);let ne=m(32,7.7,2.6,0,200.3);f(g(ne,3.94,ne,6.41),c,u),f(h(ne,6.41),526349,u),f(_(0,200.1,6.52,1.55,.29),3355461),f(_(0,200.1,6.75,1.18,.28),1385276,u),f(_(.36,200.44,6.91,.25,.08),0x9db8d3),p(t)}function Hi(e,t){let n=new G({vertexColors:!0,roughness:.54}),r=new Ie({color:0xff6a23,toneMapped:!1}),i=1513504,a=3158073,o=723985,s=394761,c=0xe6e1d8,l=7960965,u=new Z(0,1,0),d=t?10:20;for(let f of[-1,1]){let p=new q;p.position.set(f<0?-.131:.105,-.745,f<0?-.165:-.191),p.scale.setScalar(.001),e.add(p);function m(e,t,i,a,o){if(o>=0){let t=new K(o),n=new Te(new Float32Array(e.attributes.position.count*3),3);for(let e=0;e<n.count;e++)n.setXYZ(e,t.r,t.g,t.b);e.setAttribute(`color`,n)}let s=new Y(e,o<0?r:n);return s.position.set(t,i,a),p.add(s),s}function h(e,t,n,r,i,a,o,s=0){return m(s?new qe(i,a,o,1,s):new me(i,a,o),t,n,r,e)}function g(e,t,n,r,i,a,o=d){return m(new Be(i,i,a,o),t,n,r,e)}h(i,0,10.5,0,222,16,65,4.2),h(o,0,18,0,219,5,62,2),h(2368813,0,30,0,222,22,65,5);for(let e of[-1,1]){for(let t of[-1,1])h(o,94*e,1.5,t*22,18,3,11);if(h(a,e*109.5,21.8,0,6,36,64,2.7),!t)for(let t of[-19,19])g(s,e*112.6,22,t,2.6,.6,10).rotation.z=Math.PI/2,h(l,e*113,22,t,.45,.6,2.8)}let _=f*56;h(s,_,41.2,21,23,2,13,1),h(7743258,_,42.4,21,19,3.8,9,1.6).rotation.z=-.085*f,h(-1,_-f*4,44.7,21,6,.6,3).rotation.z=-.085*f;for(let e of[-84,-28,28,84]){if(g(a,e,41.3,0,20,1.5),g(s,e,42,0,18.3,.7),e===-84&&f>0||e===28){g(i,e,42.3,0,15.7,.6);for(let n of[-1,1])g(s,e+9.4*n,42.7,0,2.6,.4,t?6:10),t||h(l,e,42.7,n*15,4,.65,2.2);continue}let n=f>0&&e===-28,r=n?c:Math.abs(e)===84?i:a,d=n?39:Math.abs(e)===84?30:34,p=n?38:29;if(g(n?0xbdb7ae:o,e,46,0,15,8),h(r,e,64,0,d,39,p,5),h(n?0xb7b2ac:o,e,57,0,d+.3,1.45,p+.3,.7),!t)for(let t of[-1,1])for(let r=0;r<4;r++)h(n?0xc7c3bb:1052951,e+9-6*r,69,t*p/2,1.7,10,1);let _=e===-84?new Z(0,26,14):f<0?e<0?new Z(-55,33,0):new Z(0,26,-8):e<0?new Z(7,51,23):new Z(4,31,11);_.normalize();let v=m(new V([[6,-16],[7,-9],[7,-6],[5.3,-4],[5,7],[4.5,9]].map(([e,t])=>new J(e,t)),t?7:12),e,89,0,n?0xc8c4bd:o);if(v.quaternion.setFromUnitVectors(u,_),!t)for(let t of[-3,0,3]){let r=g(n?c:a,e,89,0,5.7,1.15,12);r.position.addScaledVector(_,t),r.quaternion.copy(v.quaternion)}}let v=new Z(f,f<0?-.28:-.23,f<0?0:-.37).normalize();m(new V([[9,-21],[9,-14],[7.3,-12],[7.3,-8],[6.5,-7],[6,6]].map(([e,t])=>new J(e,t)),d),f*126,21,0,o).quaternion.setFromUnitVectors(u,v)}}async function Ui(e,n,i,o){let s=new q;s.rotation.y=-Math.PI/2,s.position.set(1.55,0,0),e.add(s);let u={},d=new Map;function p(e){return typeof e==`number`?(d.has(e)||d.set(e,new G({color:e,roughness:.65})),d.get(e)):e}let m=e=>new Ie({color:e});function h(e,t,n,r,i,a){let o=new Y(t,p(n));return e.add(o),o.position.set(r,i,a),o}function _(e,t,r,i,a,o,s,c,l=0){return h(e,l?new qe(o,s,c,n?1:2,l):new me(o,s,c),t,r,i,a)}function y(e,t,r,i,a,o,s,c=!1){let l=h(e,new Be(o,o,s,n?20:36),t,r,i,a);return c&&(l.rotation.x=Math.PI/2),l}function x(e,t,r,i=.003){let a=new W(r.map(e=>new Z(...e)));return h(e,new Ce(a,n?16:36,i,n?5:9,!1),t,0,0,0)}function S(e,t,n,r,i){let a=new q;return t.add(a),a.position.set(n,r,i),e&&(a.userData.id=e,u[e]=a),a}function C(e,t){let r=document.createElement(`canvas`);r.width=e,r.height=t;let i=r.getContext(`2d`),a=new _e(r);return a.colorSpace=B,a.anisotropy=n?1:4,{ctx:i,map:a,material:new Ie({map:a})}}let w=855571,T=2960691,O=0xc31b10,k=new G({color:0xb8b3a5,metalness:.43,roughness:.24}),A=m(6328063),j=m(7339909),M=S(`lamp`,s,.214,.12,-.195),N=new Z(t.amber,t.blue,t.angle);S(`bag`,e,-.54,-.529,-1.628);let P=S(`desk`,s,0,0,0);_(P,vn(N).material,0,0,0,1.57,.04,.68,.007),_(P,w,0,.16,-.22,1.49,.025,.21,.005);let F=S(`key`,P,0,-.086,.16);Ut(P,F,n),_(F,1118230,0,-.026,0,1.32,.022,.34,.005),_(F,w,0,.001,0,.446,.024,.15,.009),_(F,O,0,.001,.076,.435,.009,.002);let L=S(``,F,-.547,-.011,.036);L.rotation.y=-.23,_(L,w,0,0,0,.043,.012,.091,.005);for(let e=0;e<15;e++)y(L,e===0?O:e%2?T:0xbdb7b7,(e%3-1)*.012,.006,Math.floor(e/3)*.016-.032,.0037,.002);for(let e=0;e<2;e++){let t=S(``,F,.499+e*.08,.001,.079-e*.031);t.rotation.y=e?.017:-.17,_(t,e?0xe2dacb:9801573,0,0,0,.076,.026,.13,.002),_(t,0xf5ebdf,0,-.003,.002,.077,.016,.131)}let R=S(`mouse`,F,.357,.01,.015);mn(R,n);let z=S(`mac`,P,-.435,.03,.093);z.rotation.y=.148;let ee=S(``,z,0,.009,-.106);ee.rotation.x=-.19,Vi(z,ee,n),_n(S(``,z,0,0,-.038),!0,n);let re=_n(F,!1,n),ie=-1,oe=0,se=S(`monitor`,P,0,.46,-.156);function V(e){let t=e.getAttribute(`position`),n=1.8;for(let e=0;e<t.count;e++){let r=t.getX(e);t.setZ(e,t.getZ(e)+n-Math.sqrt(n*n-r*r))}return e.computeVertexNormals(),e}h(se,V(new me(.627,.358,.026,40,1,1)),w,0,0,0),h(se,V(new me(.623,.008,.003,32,1,1)),1579035,0,-.174,.014),y(se,j,.29,-.174,.041,85e-5,.0015,!0),_(se,w,0,-.185,-.028,.036,.195,.037);for(let e of[-1,1])_(se,T,(e<0?.045:.072)*e,-.281,-.013,e<0?.103:.17,.008,.029).rotation.y=-.23*e;let{left:H,right:ce,update:le}=An(n,i),ue=_(ee,H,0,.107,.005,.311,.189,.002),de=h(se,V(new ae(.608,.336,48,1)),ce,0,.002,.0139),fe=Ht(S(`adam`,P,.588,.3575,-.19),n),pe=hi(S(`volt`,P,.015,.052,.054),n),he=S(`push`,P,.435,.048,.045);he.rotation.y=-.08;let ge=Pi(he,n),ve=dn(S(`mic`,P,.338,.202,-.081),n),ye=(e,t,r=.0035)=>{let i=new W(t.map(e=>new Z(...e))),a=t.length*(n?5:9),o=i.getPoints(a).map(e=>(e.y=Math.max(e.y,-.744+r),e.z=Math.max(e.z,-.37),e));h(P,new Ce(new W(o),a,r,n?5:8),e,0,0,0)};ye(O,[[.341,.212,-.062],[.293,.163,-.059],[.294,.124,-.082],[.32,.08,-.28],[.28,.032,-.354],[.28,-.04,-.36],[.25,-.32,-.32],[.26,-.59,-.19],[.325,-.727,-.12],[.48,-.738,-.1],[.51,-.738,.08],[.439,-.738,.189],[.28,-.738,.12],[.39,-.726,-.1],[.52,-.72,-.16],[.441,-.735,-.285],[.242,-.738,-.306],[.118,-.738,-.261],[.025,-.738,-.26],[-.018,-.68,-.263],[-.064,-.38,-.333],[-.061,-.076,-.355],[-.136,.012,-.359],[-.155,.054,-.281],[-.141,.037,-.162],[-.118,.052,-.057],[-.118,.052,.025]],.0042),ye(w,[[-.655,.2705,-.318],[-.662,.268,-.347],[-.629,.211,-.36],[-.534,.18,-.35],[-.485,.073,-.357],[-.451,-.095,-.36],[-.427,-.448,-.287],[-.367,-.703,-.21],[-.302,-.738,-.135],[-.204,-.701,-.099],[-.093,-.584,-.179],[-.047,-.63,-.173],[-.047,-.656,-.165]],.004),ye(w,[[.577,.2705,-.334],[.583,.269,-.361],[.61,.212,-.364],[.61,.12,-.362],[.55,.006,-.36],[.58,-.275,-.32],[.537,-.604,-.18],[.468,-.708,-.105],[.318,-.696,-.106],[.243,-.578,-.146],[.193,-.625,-.18],[.189,-.656,-.191]],.0041),ye(w,[[0,.384,-.25],[.03,.22,-.336],[-.009,.12,-.361],[.017,-.02,-.358],[.014,-.35,-.34],[-.03,-.713,-.284],[-.167,-.729,-.254],[-.335,-.686,-.232],[-.332,-.677,-.079],[-.273,-.674,-.128],[-.263,-.695,-.233],[-.25,-.635,-.216],[-.214,-.623,-.165],[-.159,-.656,-.165]]),ye(0xd0cec5,[[-.515,.037,-.003],[-.656,.032,.016],[-.79,.031,.201],[-.8,-.032,.22],[-.808,-.665,.235],[-.724,-.73,.385],[-.439,-.727,.315],[-.413,-.715,.218],[-.254,-.729,.238],[-.177,-.736,.08],[-.066,-.667,.06],[.01,-.527,-.061],[.084,-.605,-.168],[.077,-.656,-.191]],.0033),ye(w,[[.231,-.724,-.191],[.295,-.739,-.215],[.322,-.715,-.335],[.481,-.727,-.356],[.705,-.735,-.315],[.897,-.738,-.268],[1.015,-.723,-.341],[1.03,-.53,-.393]],.005),ye(w,[[-.257,-.724,-.165],[-.275,-.729,-.165],[-.385,-.731,-.265],[-.621,-.736,-.333],[-.743,-.737,-.316],[-.831,-.737,-.18],[-1.11,-.72,-.233],[-1.145,-.482,-.382]],.0045);let be=[`ath`,`aiaiai`].map((e,t)=>{let r=t?-.302:-.153,i=S(``,S(e,P,r,.21,-.184),0,0,0);return i.name=`headset`,pn(i,e,n),{id:e,pivot:i,x:r,progress:0}}),xe=be[1].pivot,Se=At(P,p(1447451),.00195,n,[[xe,-.046,-.009,.049],[xe,-.046,-.009,.061],[xe,-.034,-.012,.075],[P,-.25,.182,-.104],[P,-.222,.153,-.049],[P,-.183,.041,.018],[P,-.158,.026,.089],[P,-.146,.025,.162],[P,-.085,.025,.19],[P,.014,.025,.192],[P,.089,.03,.203],[P,.112,.045,.181]]);Se.update();let we=fn(S(`buds`,P,.015,.1888,-.132),n),Te=Bi(S(`phone`,P,-.205,.03,.18),n,i),J=S(`tape`,P,-.087,.05515,.242),Ee=en(J,n),De=S(`ring`,P,.225,.18275,-.157);sn(De,n);let Oe=S(`logo`,s,-.405,.68,-.14),ke=await new ai().loadAsync(r+`art/visionoir.svg`);for(let e of ke.paths)for(let t of ai.createShapes(e)){let e=new E(t,{depth:51,bevelEnabled:!0,bevelSize:3,bevelThickness:4,bevelSegments:2});e.center(),e.scale(22e-5,-22e-5,22e-5),h(Oe,e,new G({color:0xf5cba1,emissive:9528138,metalness:.25,roughness:.27}),0,0,0)}let Ae=S(`mirror`,e,-1.03,-.1491,-1.778);Ae.rotation.x=-.105;let je=new G({color:0xe1c494,metalness:.18,roughness:.43}),Me=new G({color:4532772,metalness:.7,roughness:.29});_(Ae,2169890,0,0,-.048,.689,1.188,.05,.016);for(let e of[-1,1])_(Ae,je,e*.324,0,0,.039,1.192,.04,.008),_(Ae,je,0,e*.578,0,.68,.039,.041,.008),_(Ae,Me,e*.312,0,.019,.016,1.128,.01,.002),_(Ae,Me,0,e*.564,.634,.014,.01,.002),_(Ae,k,e*.309,0,.022,.005,1.119,.005),_(Ae,k,0,e*.559,.022,.619,.005,.005);let Ne=ri(Ae,n,i),Pe=S(`sponsor`,e,1.87,.55,1.288);Pe.rotation.y=-Math.PI/2;let Fe=un(Pe,o,n,i);S(`bed`,e,-1.17,.08,.05),S(`rack`,e,1.79,.032,1.68);let Le=await Zr(e,u,n,i,N),Re=new D(0xff4a02,.13,.69),ze=new D(533247,.68,1.58);Re.position.set(.29,.262,-.29),ze.position.set(.12,-.32,-.23),s.add(Re,ze);let Ve=S(``,P,0,0,0);_(Ve,A,0,-.035,.12,1.26,.009,.009);let He=Ze(394522,.82);He.blending=1,h(P,new ae(2.37,1.18),He,0,-.7446,-.015).rotation.x=-Math.PI*.5;let Ue=new I(0xfff0dc,9209518,1.62),We=new ne(0xffe6d6,1.27);We.position.set(.33,1.46,-1.75),We.target.position.set(1.37,-.06,0),e.add(We.target),We.castShadow=!0,We.shadow.mapSize.set(n?1024:2048,n?1024:2048),Object.assign(We.shadow.camera,{left:-2.75,right:2.75,top:2.25,bottom:-2.25,near:.05,far:6}),We.shadow.radius=3.25,We.shadow.camera.updateProjectionMatrix(),We.shadow.bias=-2e-4,We.shadow.normalBias=.003,e.add(Ue,We),x(P,w,[[.137,.045,.182],[.145,.027,.235],[.236,.028,.252],[.203,.025,-.05],[.181,.037,-.147],[.091,.046,-.125],[.095,.043,-.021],[.095,.043,.024]],.0033),ye(w,[[-.573,.044,.014],[-.691,.038,.071],[-.79,.034,.25],[-.816,-.07,.216],[-.8,-.664,.073],[-.778,-.73,.258],[-.718,-.733,.325],[-.657,-.724,.312],[-.596,-.725,.217],[-.514,-.724,.09],[-.48,-.737,-.012],[-.392,-.73,-.112],[-.328,-.712,-.103],[-.26,-.648,-.096],[-.215,-.63,-.151],[-.215,-.656,-.165]],.0038);for(let e of[-.118,.095])y(P,T,e,.048,-.001,e<0?.009:.007,.044,!0),y(P,k,e,.048,.015,e<0?.0096:.0076,.012,!0);x(P,w,[[-.454,.032,.003],[-.291,.031,.065],[-.236,.043,-.043],[-.167,.05,.034],[-.128,.045,.042]],.003),Hi(P,n),Kt(P,n);let Ge=new Ie({color:new K(.48,2.8,9.3)}),Je=[[-.88,.124,-.359],[-.28,.176,-.352],[.62,.31,-.354],[1.12,.47,-.35],[1.01,.739,-.353],[.48,1.26,-.357]];x(Ve,5526106,Je,.0011);let Ye=new W(Je.map(e=>new Z(...e)));for(let e=0;e<=67;e++){let t=Ye.getPointAt(e/67);y(Ve,Ge,t.x,t.y,t.z,.004,.006,!0)}let Xe=Nt(M,n);y(M,w,.016,-.0967,.129,.012,.006),y(M,k,.016,-.0933,.129,.006,.0014);function Ze(e,t){let n=C(128,128),r=n.ctx,i=r.createRadialGradient(64,64,0,64,64,64);for(let[e,t]of[[0,1],[.12,.84],[.36,.41],[.7,.095],[1,0]])i.addColorStop(e,`rgba(255,255,255,`+t+`)`);r.fillStyle=i,r.fillRect(0,0,128,128);let a=n.material;return a.color.setHex(e),a.transparent=!0,a.depthWrite=!1,a.blending=2,a.opacity=t,a.toneMapped=!1,a.userData.spill=!0,a}let Qe=Ze(732159,.82);Qe.blending=1,h(Ve,new ae(1.26,.53),Qe,.01,-.743,-.123).rotation.x=-Math.PI*.5;let $e=Ze(3317503,.86),et=[];for(let e=0;e<=67;e++){let t=Ye.getPointAt(e/67);et.push(new ae(.038,.038).translate(t.x,t.y,t.z+.004))}h(Ve,Ke(et),$e,0,0,0),et.forEach(e=>e.dispose());for(let e of[-.588,.588])_(S(``,P,e,.18075,-.219),2105641,0,0,0,.234,.0165,.205,.004);let tt=C(128,128),nt=tt.ctx.createRadialGradient(64,64,1,64,64,64);nt.addColorStop(0,`#000e`),nt.addColorStop(1,`#0000`),tt.ctx.fillStyle=nt,tt.ctx.fillRect(0,0,128,128),tt.material.transparent=!0,tt.material.depthWrite=!1,tt.material.userData.spill=!0;for(let[e,t,n,r]of[[-.43,.09,.55,.37],[.02,.063,.48,.29],[.43,.04,.6,.51]])h(P,new ae(n,r),tt.material,e,.021,t).rotation.x=-1.57;for(let[e,t]of[[-.131,-.165],[.105,-.191]])h(P,new ae(.505,.181),tt.material,e,-.744,t).rotation.x=-Math.PI*.5;function rt(e,t,n,r,a){let o=h(P,new ae(n,r),tt.material.clone(),t.position.x,a,t.position.z);o.rotation.x=-Math.PI*.5;let s=t.position.clone(),u=0,d=0,f=-1/0;function p(n){let r=c(e,u,d,i?1:(n-f)/1e3);t.rotation.set(r.x,r.yaw,r.tilt,`YXZ`),t.position.set(s.x,s.y+r.y,s.z+r.z),o.rotation.z=r.yaw,o.material.opacity=r.opacity,o.position.z=s.z+r.z,(i||n-f>=756)&&(f=-1/0)}return{turn(n){f=performance.now(),u=t.rotation.y,d=n*l(e),t.userData.turn=n,i&&p(f)},tick(e){f!==-1/0&&p(e)}}}let it=h(P,new ae(.134,.249),tt.material.clone(),-.205,.0206,.18);it.rotation.x=-Math.PI*.5;let at={ring:rt(`ring`,De,.048,.04,.1728),tape:rt(`tape`,J,.19,.064,.0206)},ot=0,st=e=>{i||(ot=e,Ee[0].rotation.z=e*2.88,Ee[1].rotation.z=e*3.71)};for(let[e,t,n,r]of[[-.302,-.211,.192,.226],[-.153,-.211,.192,.226],[.015,-.132,.081,.047]])h(P,new ae(n,r),tt.material,e,.17286,t).rotation.x=-Math.PI*.5;let ct=new Set([...Object.values(u),...Ee,...ve.moving,...we.moving,...be.map(e=>e.pivot),Se.wire,ee,Te.glass,...fe.moving,...pe.moving,...ge.moving,...re,Ve,M.getObjectByName(`Amber uplight`)]),lt=new Map;s.updateMatrixWorld(!0),s.traverse(e=>{if(e instanceof Y&&e.material.userData?.spill&&e.layers.set(1),!(e instanceof Y)||e instanceof te||ct.has(e)||Array.isArray(e.material)||e.material.transparent)return;let t=e.parent;for(;t!==s&&!ct.has(t);)t=t.parent;lt.has(t)||lt.set(t,new Map);let n=lt.get(t);n.has(e.material)||n.set(e.material,[]),n.get(e.material).push(e)}),lt.forEach((e,t)=>e.forEach((e,n)=>{if(e.length<2)return;let r=t.matrixWorld.clone().invert(),i=e.map(e=>{let t=e.geometry.index?e.geometry.toNonIndexed():e.geometry.clone();return t.applyMatrix4(r.clone().multiply(e.matrixWorld)),t}),a=Ke(i);if(a){h(t,a,n,0,0,0);for(let t of e)t.removeFromParent(),t.geometry.dispose();i.forEach(e=>e.dispose())}})),s.traverse(e=>{e instanceof Y&&!e.material.transparent&&(e.castShadow=!0,e.receiveShadow=!0)});let ut=!1,dt=!1,ft=!1,pt=!1,mt=!1,ht=0,gt=0,_t=0,vt=``,yt=!1;function bt(e,t){e===`note`&&t!==void 0&&(ie=t,oe=performance.now()+165),(e===`desk`||e===`key`)&&(mt=!mt,!mt&&vt===`mouse`&&(vt=``)),e===`mouse`&&(mt=!0),(e===`lamp`||e===`bed`)&&(ut=!ut),e===`window`&&(ft=!ft),e===`sash`&&(dt=!dt),e===`fan`&&(pt=!pt),e===`mic`&&(ht=t===void 0?ht>.5?0:1:X.clamp(t,0,1)),e===`phone`&&Te.act(t===1),e===`buds`&&(yt=!yt),(e===`tape`||e===`ring`)&&at[e].turn(t??(u[e].userData.turn??0)+1),[`ath`,`aiaiai`,`mouse`].includes(e)&&(vt=vt===e?``:e),(e===`mac`||e===`monitor`)&&(H.emissiveIntensity=1.22,ce.emissiveIntensity=1.22)}let xt=Ue.color.clone(),St=new K(8427516),Ct=0,wt=new b,Tt=new U,Et=(e,t,n)=>i?t:X.damp(e,t,9,n);function Dt(e,n,r){let o=performance.now();Fe.animate(e,n),!i&&r&&(Oe.rotation.y+=e*.46),Ct=Et(Ct,Number(ut),e),N.set(Et(N.x,t.amber,e),Et(N.y,t.blue,e),Et(N.z,t.angle,e)),Math.abs(N.z-t.angle)<1e-4&&(N.z=t.angle),Xe(N.x,N.z),Ve.visible=N.y>.001,$e.opacity=.89*N.y,Qe.opacity=.87*N.y,Ge.color.setRGB(.42*N.y,2.52*N.y,9.3*N.y),A.color.setRGB(.12*N.y,.27*N.y,N.y),Ue.color.lerpColors(xt,St,Ct);let s=Le(e,n,ut,pt,ft,dt);Ue.intensity=(1.62-1.2*Ct)*(1-.63*s),We.intensity=(1.27-1.17*Ct)*(1-.96*s),Re.position.set(.234+.065*N.z,.15,-.174),Re.intensity=(.113-.044*Ct)*N.x,ze.intensity=(.59-.24*Ct)*N.y,re.forEach((t,n)=>t.position.y=Et(t.position.y,n===ie&&o<oe?-.0038:0,e)),R.rotation.y=Et(R.rotation.y,vt===`mouse`?.74:0,e),!i&&!vt&&R.position.y<.011&&(R.rotation.y=0);let c=vt===`mouse`&&(i||F.position.z>.433);R.position.y=Et(R.position.y,c?.072:.01,e),F.position.z=Et(F.position.z,mt||R.position.y>.016?.45:.16,e),gt=Et(gt,ht,e),Math.abs(gt-ht)<1e-4&&(gt=ht),ve.pose(gt),_t=Et(_t,+!!yt,e),we.pose(_t);let l=Te.update(e,o);it.material.opacity=1-.97*l,it.position.z=.18+.035*l,at.tape.tick(o),at.ring.tick(o);for(let t of be){let{id:n,pivot:r,progress:a}=t,o=+(vt===n);if(o===a)continue;let s=t.progress=i?o:a+Math.sign(o-a)*Math.min(Math.abs(o-a),e*1.12);u[n].userData.progress=s;let c=(e,t)=>X.smoothstep(s,e,t),l=n===`aiaiai`,d=c(l?.42:0,l?.92:.69),f=c(l?.18:.44,l?.54:.89);r.position.set(l?-.091*c(0,.22)+.121*c(.66,1):.016*c(.69,1),.167*f,.327*d),r.rotation.set(.98*c(.68,1),-.74*c(.72,1),-.12*c(.74,1),`YXZ`),l&&Se.update()}let d=v();fe.update(e,d,i,a()),pe.update(e,f.levels,d[0],d[1],i,d),ge.update(e,f.rows,f.steps,f.column,f.velocity,f.tempo,i),g(e),wt.setFromProjectionMatrix(Tt.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse)),(wt.intersectsObject(ue)||wt.intersectsObject(de))&&le(),Ne.tick(e,n)}return{reflect:Le.reflect,ripple:Ne,spool:st,wound:()=>ot,proof:Fe.proof,printSign:Fe.print,targets:u,tick:Dt,act:bt,armPosition:()=>ht,engaged:e=>e===`sash`?dt:e===`window`?ft:e===`phone`?Te.awake():e===`phone-back`?Te.back():e===`fan`?pt:e===`bed`||e===`lamp`?ut:e===`buds`?yt:e===`mic`?ht>.5:e===`desk`?mt:vt===e,putDown:e=>{Te.focus(e===`phone`),(vt===`aiaiai`||vt===`ath`)&&vt!==e&&(vt=``)},revealTray:()=>{mt=!0}}}async function Wi(t,n,r){let a=matchMedia(`(prefers-reduced-motion: reduce)`).matches,s=innerWidth<800,c=1,l=!1,p=!1,h=document.createElement(`canvas`),g=h.getContext(`webgl2`,{antialias:!s,powerPreference:`high-performance`});if(!g)throw Error(n.error);let v=new Ne({canvas:h,context:g}),b=new S,x=new w(56,1,.012,245);x.layers.enable(1),v.toneMapping=6,v.toneMappingExposure=.97;let C,T=v.domElement,E=t.querySelector(`#world`),D=t.querySelector(`#tags`),O=t.querySelector(`#controls`),k;function A(){let e=new De(v),t=new Dt;k?.dispose(),k=e.fromScene(t,.055),b.environment=k.texture,b.environmentIntensity=.34,t.dispose(),e.dispose()}A(),v.shadowMap.enabled=!s,v.shadowMap.type=1;let{reflect:j,ripple:M,spool:N,wound:P,proof:F,printSign:I,targets:L,act:R,tick:ee,revealTray:te,armPosition:B,engaged:ne,putDown:re}=await Ui(b,s,a,n);E.append(T),b.background=new K(2630964);let ie=document.createElement(`span`);ie.id=`tip`,ie.role=`status`,t.append(ie);let ae=0;function oe(e){clearTimeout(ae),ie.textContent=e,ae=window.setTimeout(()=>ie.textContent=``,4500)}function se(){ie.textContent===n.drag&&(clearTimeout(ae),ie.textContent=``)}let V=(e,t,n)=>new Z(e,t,n),H=V(.2,.52,0),ce=V(1.63,.24,0),le=ce.clone(),ue=!1,de=!1,U=`home`,fe=0,pe=0,me=``,he=1,ge=new Set,_e=new z;function ve(e){return L[e].getWorldPosition(new Z)}let ye={ring:.085,tape:.26,mac:.65,monitor:.89,mouse:.29,key:.64,logo:.57},be=V(.58,.68,0),W=!1;function G(e){let t=ve(e),n=e===`aiaiai`,r=L[e].userData.progress||0,i=X.smoothstep(r,.13,.95);ce.set(t.x-.327*i,t.y+.229*i,t.z+(n?.03:.016)*i),H.copy(ce).add(V(-(x.aspect<1?.328:.273),.151-.118*i,(n?.113:.067)-.206*i))}function xe(e){let t=L.chair,n=e===`sit`||e===`wires`;if(W=!a&&(n||U===`wires`||t.userData.seated||de&&x.position.z>.4&&[`ring`,`mouse`,`tape`].includes(e)),t.userData.seated=e===`sit`,se(),me=e,re(e),de=!1,U=e,Ge(),n||e===`chair`){e===`sit`?(H.set(x.aspect<1?.5:.65,.487,x.aspect<1?.14:0),ce.set(1.63,x.aspect<1?.62:.32,x.aspect<1?.161:0),me=``):e===`wires`?(H.set(.375,-.245,0),ce.set(1.58,-.54,0)):(H.set(x.aspect<1?-.61:-.515,.35,.19),ce.set(.542,-.13,.91)),Ve();return}if(e===`lamp`||e===`lens`){if(e===`lens`)H.set(1.553,.229,.257),ce.set(1.605,.102,.216);else{let e=x.aspect<1;H.set(e?.58:.635,.214,e?.237:.225),ce.set(1.61,.045,e?.179:.141)}Ve();return}let r=ve(e);if(e===`mic`&&r.add(V(-.067,.515,-.247)),(e===`mouse`||e===`key`)&&(te(),r.x=e===`mouse`?1.085:1.1),e===`desk`)Se(),ce.y=0;else{if(e===`mirror`){let e=Math.tan(x.fov*Math.PI/360);H.copy(r).add(V(0,x.aspect<1?.224:.39,Math.max(.764/e,.417/(e*x.aspect))))}else if(e===`window`){let e=Math.tan(x.fov*Math.PI/360);H.copy(r).add(V(-.006,-.084,Math.min(1.6,Math.max(.805/e,.624/(e*x.aspect))))),r.y-=.036}else if(e===`phone`){r.set(1.247,.18132,-.205);let e=Math.max(.219,.145/Math.tan(x.fov*Math.PI/360),.077/(x.aspect*Math.tan(x.fov*Math.PI/360)));H.copy(r).add(V(-.955*e,.3*e,-.073*e))}else if(e===`mic`)H.set(x.aspect<1?.49:.856,.794,-.129);else if(e===`buds`)r.y+=.012,H.copy(r).add(V(x.aspect<1?-.118:-.085,.057,-.018));else if(e===`ath`||e===`aiaiai`)G(e);else if(e===`bag`)H.set(-.29,.19,-.99);else if(e===`fan`)r.y+=.31,H.copy(r).add(V(x.aspect<1?.73:.84,.078,x.aspect<1?-.135:-.227));else if(e===`bed`)r.y+=.19,x.aspect<1?H.set(.88,1.075,.008):H.set(.64,.655,.038);else if(e===`push`||e===`volt`){let t=e===`push`,n=Math.tan(x.fov*Math.PI/360),i=Math.max((t?.234:.165)/n,(t?.245:.189)/(n*x.aspect));t||(r.x-=.03),H.copy(r).add(V(-i*.557,i*.83,t?-.041:0))}else if(e===`tape`||e===`ring`){let t=e===`tape`,n=Math.tan(x.fov*Math.PI/360),i=Math.max(t?.189:.061,(t?.082:.022)/(n*x.aspect));r.y+=t?.015:.008,H.copy(r).add(V(-i,i*.245,-i*.13))}else if(e===`adam`){let e=.14+Math.max(.404,.165/(x.aspect*Math.tan(x.fov*Math.PI/360)));H.copy(r).add(V(-e*.98,.036,-e*.1987))}else if(e===`sponsor`)H.copy(r).add(V(-Math.max(.82,.49/(x.aspect*Math.tan(x.fov*Math.PI/360))),.025,0));else if(e===`rack`)H.set(.73,.56,1.23);else{let t=(ye[e]||.6)*(x.aspect<1?1.18:1);H.copy(r).add(V(-t*.84,t*([`key`,`mouse`].includes(e)?.96:.38),-.13*t))}e!==`ath`&&e!==`aiaiai`&&ce.copy(r),Ve()}}function Se(){W=!a&&(U===`wires`||!!L.chair.userData.seated),L.chair.userData.seated=!1,se(),de=!1,me=``,U=`home`,Ge();let{back:e,eye:t,aim:n,offset:r}=tt(innerWidth,innerHeight);H.set(e,t,-.022),ce.set(1.6,n,r),Ve()}function Ce(){if(se(),W=!1,!de){let e=x.getWorldDirection(V(0,0,0));fe=Math.atan2(e.z,e.x),pe=Math.asin(e.y),H.copy(x.position),de=!0,U=`free`,me=``,Ve()}}function we(e,t){let n=document.createElement(`button`);return n.textContent=e,n.onclick=t,O.append(n),n}we(`⌂`,Se).setAttribute(`aria-label`,n.home);let q=we(n.free,()=>{de?Se():(Ce(),oe(n.drag))}),Te=[`home`,`mac`,`push`,`ring`,`tape`,`logo`,`bag`,`mirror`],Ee=document.createElement(`div`);Ee.id=`scroll`,Ee.tabIndex=0,Ee.setAttribute(`aria-label`,n.guide),t.append(Ee);for(let t of Te){let i=document.createElement(`button`);i.textContent=t===`home`?n.home:n[e[t]]||e[t],i.onclick=()=>t===`home`?Oe(0):r(t),Ee.append(i)}function Oe(e){let t=Te[e];e===0?Se():xe(t),U=`guide`,Ve()}Ee.onscroll=()=>{U===`guide`&&Oe(Math.min(Te.length-1,Math.round(Ee.scrollTop/Ee.clientHeight)))};let ke=we(n.guide,()=>{U===`guide`?Se():(Oe(0),Ee.scrollTop=0,Ee.focus(),oe(n.guideStart+` ↓`))}),Ae=we(s?n.light:n.fine,async()=>{if(!l){l=!0,Ae.disabled=!0;try{s=!s,M.quality(s),v.shadowMap.enabled=!s,v.shadowMap.needsUpdate=!0,b.traverse(e=>{e instanceof Y&&(e.material.needsUpdate=!0)}),Ae.textContent=s?n.light:n.fine,vt()}catch{oe(n.error)}finally{l=!1,Ae.disabled=!1}}}),je=we(`⚙`,()=>r(`settings`));je.setAttribute(`aria-label`,n.settings);let Me=document.createElement(`div`);Me.id=`dpad`,t.append(Me);for(let[e,t]of[[`w`,`↑`],[`a`,`←`],[`s`,`↓`],[`d`,`→`]]){let n=document.createElement(`button`);n.textContent=t,n.onpointerdown=t=>{se(),n.setPointerCapture(t.pointerId),ge.add(e)},n.onlostpointercapture=()=>ge.delete(e),Me.append(n)}let Pe=document.createElement(`div`);Pe.id=`sill`,Pe.setAttribute(`role`,`group`),Pe.setAttribute(`aria-label`,n.harbour),t.append(Pe);let Fe=we(``,()=>ze(`sash`)),Ie=we(``,()=>ze(`window`)),Re=we(``,()=>ze(`lamp`));Pe.append(Fe,Ie,Re);function ze(e){R(e),y(e,ne(e),148),Be()}function Be(){Fe.textContent=ne(`sash`)?n.closeSash:n.openSash,Ie.textContent=ne(`window`)?n.liftBlind:n.lowerBlind,Re.textContent=ne(`lamp`)?n.morning:n.evening}function Ve(){Pe.hidden=U!==`window`,Pe.hidden||Be(),Ee.hidden=U!==`guide`,Me.hidden=!de,q.setAttribute(`aria-pressed`,String(de)),ke.setAttribute(`aria-pressed`,String(U===`guide`))}let He=!1,Ue=null;function We(e){He&&e.beta!==null&&e.gamma!==null&&de&&(Ue||=[e.gamma,e.beta,fe,pe],fe=Ue[2]+X.clamp((e.gamma-Ue[0])*.012,-1.2,1.2),pe=Ue[3]-X.clamp((e.beta-Ue[1])*.012,-.86,.86))}function Ge(){Ue=null,He=!1,window.removeEventListener(`deviceorientation`,We)}async function Ke(){if(He)return Ge(),!1;try{if(!isSecureContext||!window.DeviceOrientationEvent)throw Error();let e=DeviceOrientationEvent;if(e.requestPermission&&await e.requestPermission()!==`granted`)throw Error();return Ce(),Ue=null,He=!0,window.addEventListener(`deviceorientation`,We),setTimeout(()=>{!Ue&&He&&(Ge(),oe(n.motionFail))},2300),!0}catch{return oe(n.motionFail),!1}}function qe(e){t.classList.toggle(`clean`,e),e?(ie.textContent=``,T.tabIndex=0,T.setAttribute(`aria-label`,n.hideUi),T.focus({preventScroll:!0})):(T.removeAttribute(`tabindex`),T.removeAttribute(`aria-label`),t.open&&je.focus({preventScroll:!0}))}t.addEventListener(`cancel`,e=>{t.classList.contains(`clean`)&&(e.preventDefault(),qe(!1))}),t.addEventListener(`close`,()=>qe(!1));let Je=[`sponsor`,`mac`,`push`,`monitor`,`mic`,`tape`,`logo`,`mirror`,`window`,`bag`,`bed`,`adam`,`ring`,`chair`,`lamp`],Ye=Je.map(t=>{let r=document.createElement(`button`);if(r.type=`button`,r.dataset.id=t,r.title=n[e[t]]||e[t],r.setAttribute(`aria-label`,r.title),t===`sponsor`){let e=document.createElement(`span`),t=document.createElement(`bdi`);t.dir=`ltr`,t.textContent=`€50K+ ↗`,e.append(n.badge,t),r.append(e),r.setAttribute(`aria-label`,r.title+` · €50K+`)}else r.textContent=t===`mirror`?`◈`:t===`logo`?`↗`:t===`lamp`?`☼`:`+`;let i=!1;return r.onpointerdown=e=>{e.button!==0||at||(i=!1,r.setPointerCapture(e.pointerId),st(e))},r.onpointermove=e=>{at?.id===e.pointerId&&(ct(e),i=at.drag)},r.onpointerup=r.onpointercancel=r.onlostpointercapture=e=>{at?.id===e.pointerId&&(at=void 0)},r.onclick=e=>{i&&e.detail||(t===`mirror`&&M.touch(new J(.5,.15)),Ze(t))},D.append(r),r});function Xe(e){I(e);let t=_[e?.ink??`copper`],n=Ye[Je.indexOf(`sponsor`)];n.style.setProperty(`--disc`,t.base),n.style.setProperty(`--glint`,t.light),n.style.setProperty(`--vinyl`,t.wash)}function Ze(e){e===`logo`?window.open(i,`_blank`,`noopener,noreferrer`):r(e)}function rt(e){let t=T.getBoundingClientRect();return _e.setFromCamera(new J((e.clientX-t.left)/t.width*2-1,1-(e.clientY-t.top)/t.height*2),x),_e.intersectObjects(b.children,!0)[0]}function it(e){if(!e)return 0;if(e.object.userData.matrix&&e.instanceId!==void 0)return e.instanceId+1;if(e.object.parent!==L.push)return 0;let t=L.push.worldToLocal(e.point.clone());return t.y>=-.001?Si(t.x,t.z):0}let at,ot=new Map;function st(e){at={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,drag:!1}}T.onpointerdown=e=>{if(T.setPointerCapture(e.pointerId),!t.classList.contains(`clean`)){let t=rt(e),n=it(t);if(t?.object.userData.liquid&&t.uv&&(M.touch(t.uv),me===`mirror`&&!at)){at={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,drag:!1,water:!0};return}if(n){ot.set(e.pointerId,{n}),o(n);return}for(let n=t?.object;n;n=n.parent){let t=typeof n.userData.input==`number`,r=t?n.userData.input:n.userData.encoder;if(typeof r==`number`){ot.set(e.pointerId,{input:t,index:r,x:e.clientX,y:e.clientY,v:(t?f.levels:f.rows)[r]});return}}}at||st(e)},T.onpointermove=e=>{let t=ot.get(e.pointerId);if(t){if(`n`in t){let n=it(rt(e));n&&n!==t.n&&o(t.n=n)}else{let{x:n,y:r,input:i,index:a}=t;m(i,a,t.v+(e.clientX-n+r-e.clientY)/155);let o=(i?f.levels:f.rows)[a];oe((i&&a===4?`Monitor`:(i?`IN `:`Push `)+(a+1))+` · `+Math.round(o*100)+`%`)}}else ct(e)};function ct(e){if(at&&at.id===e.pointerId){if(Math.hypot(e.clientX-at.x,e.clientY-at.y)>5&&(at.drag=!0),at.drag&&at.water){let t=rt(e);t?.object.userData.liquid&&t.uv&&M.touch(t.uv)}else if(at.drag){Ce();let t=Le(e.clientX-at.px,e.clientY-at.py,he);fe+=t.yaw,pe=X.clamp(pe+t.pitch,-1.19,1.19),at.px=e.clientX,at.py=e.clientY}}}T.onpointercancel=T.onlostpointercapture=e=>{ot.delete(e.pointerId),at?.id===e.pointerId&&(at=void 0)},T.onpointerup=e=>{if(ot.delete(e.pointerId)||at?.id!==e.pointerId)return;let{drag:n}=at;if(at=void 0,n)return;if(t.classList.contains(`clean`)){qe(!1);return}let r=rt(e);if(!r)return;let i=r.object;if(i.userData.note!==void 0){let e=i.userData.note;R(`note`,e),u(e)}else{for(;i&&!i.userData.id;)i=i.parent;i&&Ze(i.userData.id)}};let lt=[`w`,`a`,`s`,`d`,`arrowup`,`arrowdown`,`arrowleft`,`arrowright`,`q`,`e`];t.onkeydown=e=>{if(ue)return;let n=e.key.toLowerCase(),r=t.classList.contains(`clean`);!e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.code===`KeyH`||r&&(e.code===`Enter`||e.code===`Space`))?(e.preventDefault(),e.repeat||qe(!r)):lt.includes(n)&&U!==`guide`&&(e.preventDefault(),Ce(),ge.add(n))},window.addEventListener(`keyup`,e=>ge.delete(e.key.toLowerCase())),window.addEventListener(`blur`,()=>ge.clear());let ut=document.getElementById(`card`),dt=0,ft=0,pt=1,mt=!1,ht=0,gt=0,_t=0;function vt(){let e=tt(innerWidth,innerHeight);x.aspect=innerWidth/innerHeight,x.fov=e.fov,x.updateProjectionMatrix(),L.sponsor.position.fromArray(e.mount),c=Math.min(s?1.76:1.55,devicePixelRatio,Math.max(1,Math.sqrt((s?108e4:26e5)/(innerWidth*innerHeight)))),v.setPixelRatio(c),v.setSize(innerWidth,innerHeight,!1),s||(C??=Et(v,b,x),C.resize(c)),U===`home`?Se():!ue&&[`sponsor`,`push`,`volt`,`mirror`,`ring`,`tape`,`adam`,`bed`,`window`,`fan`,`phone`,`sit`,`wires`,`chair`,`lamp`,`lens`].includes(U)&&xe(U)}let yt=[V(1.562,-.368,.076),V(1.562,-.246,.076),V(1.605,.13,.214),V(1.905,.203,-.112),V(1.903,.406,.947),V(1.905,.147,-.78),V(1.903,.739,1.01),V(1.904,.872,.891)],bt=V(0,0,0);function xt(e){if(!mt||document.hidden||p)return;let t=e-gt,n=Math.min(.06,t*.001||.016);if(gt=e,t>39&&t<300?_t++:_t=Math.max(0,_t-1),_t>16&&c>.69&&(c=Math.max(.65,c*.82),v.setPixelRatio(c),s||C?.resize(c),_t=0),de){let e=(e,t)=>Number(ge.has(e)||!!t&&ge.has(t)),t=e(`w`,`arrowup`)-e(`s`,`arrowdown`),r=e(`d`)-e(`a`);if(fe+=n*1.6*(e(`arrowright`)-e(`arrowleft`)),pe=X.clamp(pe+n*(e(`e`)-e(`q`)),-1.19,1.19),t||r){L.chair.userData.seated=!1;let e=n/Math.hypot(t,r);H.z=X.clamp(H.z+e*(Math.sin(fe)*t+Math.cos(fe)*r),-1.58,1.5);let i=Math.abs(H.z)<.83?1.31:1.59,a=Math.max(i,H.x-2*n);if(H.x=X.clamp(H.x+e*(Math.cos(fe)*t-Math.sin(fe)*r),-1.64,a),ne(`sash`)){let e=1-X.smoothstep(Math.abs(H.x-.535),.66,.94);H.z=Math.max(H.z,-1.58+.39*e)}let o=H.x<-.8&&Math.abs(H.z)<.8?.64:.51;H.y=X.damp(H.y,o,10,n)}ce.copy(H).add(V(Math.cos(fe)*Math.cos(pe),Math.sin(pe),Math.sin(fe)*Math.cos(pe)))}re(me),(me===`ath`||me===`aiaiai`)&&G(me),W&&x.position.distanceToSquared(be)<.0025&&(W=!1);let r=ut.open&&ut.dataset.item===`lamp`&&(U===`lamp`||U===`lens`),i=r&&innerWidth>=640&&innerWidth>innerHeight,o=i||innerWidth>=1050&&ut.open&&[`push`,`volt`,`sponsor`,`mirror`,`ring`,`tape`,`phone`,`chair`,`adam`,`window`].includes(U),l=St?.advance(n)??0,u=X.smoothstep(l,0,.49),d=St?St.offset*(1-u):o?(ut.offsetWidth/2+innerWidth*.015)*(document.documentElement.dir===`rtl`?-1:1):0,f=r&&!i?Math.min(innerHeight*.32,ut.offsetHeight/2+6):0,m=r?i?Math.min(1,(innerWidth-ut.offsetWidth)/innerHeight):.95:o?Math.min(1,x.aspect*(U===`sponsor`?.57:.53)):1,h=X.damp(pt,m,13,n);(d!==dt||f!==ft||m!==pt)&&(dt=d,ft=f,pt=x.zoom=a||Math.abs(h-m)<.001?m:h,d||f?x.setViewOffset(innerWidth,innerHeight,d,f,innerWidth,innerHeight):x.clearViewOffset());let g=0;if(St){let e=X.smoothstep(l,.18,1),t=X.lerp(1.09,$e(x.aspect,x.fov),e),r=L.mirror;H.copy(r.localToWorld(bt.set(0,0,t))),ce.copy(r.position),Ct&&(g=St.peel(n,Ct.duration),Ct.canvas.style.clipPath=Qe(g,x.aspect)),M.dive(e,g,x.aspect),x.position.lerpVectors(St.start,H,u),le.lerpVectors(St.aim,ce,u)}else{let e=a?1:1-Math.exp(-n*(de?24:W?11:6));x.position.lerp(W?be:H,e),le.lerp(ce,de?1:e)}x.lookAt(le),x.updateMatrixWorld();let _=e=>{if(L[e].getWorldPosition(bt),e===`chair`&&(bt.y+=.82),e===`lamp`){for(let e of yt){bt.copy(e).project(x);let t=(bt.x*.5+.5)*innerWidth,n=(.5-bt.y*.5)*innerHeight;if(n>=85&&n<=innerHeight-106&&t>=26&&t<=innerWidth-26&&!w.some(([e,r,i])=>i?Math.abs(n-r)<54&&Math.abs(t-e)<i+24:Math.hypot(t-e,n-r)<56))break}return bt}return e===`mirror`&&(bt.y-=.406),e===`sponsor`&&(bt.x-=.056,bt.y-=.11,bt.z-=.137),e===`mic`&&(bt.y+=.46,bt.z+=.1),bt.project(x)},y=_(`logo`);ee(n,x,y.z<1&&Math.abs(y.x)<1&&Math.abs(y.y)<1);let S=e=>{if(!de&&U!==`home`)return;let{x:t,y:n,z:r}=L.sponsor.getWorldPosition(bt);if(t-x.position.x<.18||(bt.x-=.056,bt.project(x),bt.z<0||bt.z>1||Math.abs(bt.x)>.92||Math.abs(bt.y)>.9))return;let i=(bt.x*.5+.5)*innerWidth,a=bt.set(t-.056,n,r-.366).project(x).x,o=bt.set(t-.056,n,r+.366).project(x).x;if(Math.abs(o-a)*innerWidth*.5>Math.max(203,.225*innerHeight)+(e.hasAttribute(`data-far`)?20:0))return;let s=X.clamp(i,104,innerWidth-104),c=Me.getBoundingClientRect();for(let e of!de&&x.aspect<1?[1,-1]:[-1,1]){let i=(.5-bt.set(t-.056,n+e*.207,r).project(x).y*.5)*innerHeight-e*32;if(!(i<104||i>innerHeight-106)&&!(s<c.right+102&&i>c.top-30&&i<c.bottom+30))return[s,i]}},w=[];Ye.forEach((e,t)=>{let n=Je[t],r=n===`sponsor`?S(e):void 0,i=_(n),a=r?.[0]??(i.x*.5+.5)*innerWidth,o=r?.[1]??(.5-i.y*.5)*innerHeight+(n===`logo`?34:0);n===`sponsor`&&e.toggleAttribute(`data-far`,!!r),e.hidden=n===`lamp`&&(U!==`home`||de)||(n===`push`||n===`adam`||n===`window`)&&me===n||U===`guide`||i.z>1||i.z<0||a<26||a>innerWidth-26||o<85||o>innerHeight-106||w.some(([e,t,n])=>r||n?Math.abs(o-t)<54&&Math.abs(a-e)<(r?100:24)+(n||24):Math.hypot(a-e,o-t)<56)||me!==``&&me!==n,e.hidden||(w.push([a,o,r?100:0]),e.style.left=a+`px`,e.style.top=o+`px`)}),j(v,x),jt?.draw(n,b.environment),!s&&C?C.render():v.render(b,x),St?.painted(),g>=1&&wt(),mt&&(ht=requestAnimationFrame(xt))}let St,Ct;function wt(){if(!Ct)return;let{canvas:e,done:t}=Ct;Ct=void 0,e.style.removeProperty(`clip-path`),t()}function Tt(){if(!t.open||p||a||!mt||document.hidden)return;xe(`mirror`),W=!1,ue=!0,at=void 0,ot.clear(),ge.clear(),t.classList.add(`through`);let e=St=Object.assign(et(),{start:x.position.clone(),aim:le.clone(),offset:dt});return{ready:e.ready,reveal(t,n,r){e!==St||!e.canOpen||p||!mt||document.hidden||!CSS.supports(`clip-path`,`polygon(0 0,100% 0,100% 100%)`)?r():(t.style.clipPath=Qe(0,x.aspect),Ct={canvas:t,duration:n,done:r})}}}function Ot(){ue&&(St?.cancel(),St=void 0,wt(),ue=!1,M.dive(0),t.classList.remove(`through`),xe(`mirror`),x.position.copy(H),le.copy(ce))}function kt(){d(),mt=!1,cancelAnimationFrame(ht),ge.clear(),Ge(),St?.cancel(),wt()}function At(){mt||p||document.hidden||!t.open||(mt=!0,vt(),gt=performance.now(),ht=requestAnimationFrame(xt))}let jt;function Mt(e,t){let n=nt(v,L[e],t,a);jt=n;let r=0,i=performance.now();function o(e){jt!==n||mt||(!p&&!document.hidden&&n.draw(Math.min(.06,(e-i)/1e3),b.environment),i=e,r=requestAnimationFrame(o))}return mt||(r=requestAnimationFrame(o)),{...n,close:()=>{cancelAnimationFrame(r),jt===n&&(jt=void 0)}}}let Nt=()=>{document.hidden||document.querySelector(`#computer[open],#game[open]:not(.diving,.surfacing)`)?kt():At()};return document.addEventListener(`visibilitychange`,Nt),T.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),p=!0,qe(!1),kt(),oe(n.lost)}),T.addEventListener(`webglcontextrestored`,()=>{A(),j.invalidate(),p=!1,ie.textContent=``,Nt()}),window.addEventListener(`resize`,vt),vt(),Se(),x.position.copy(H),le.copy(ce),{turns:e=>Number(L[e].userData.turn??0),printSign:Xe,proof:F,spool:N,wound:P,switchLabels:Be,leaveWater:Ot,resume:At,pause:kt,armPosition:B,engaged:ne,cross:Tt,clean:qe,focus:xe,inspect:Mt,act:R,motion:Ke,calibrate:()=>{Ue=null},hasMotion:()=>He,light:()=>s,speed:e=>he=e,home:Se}}export{Wi as createRoom};