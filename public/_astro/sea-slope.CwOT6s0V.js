import{k as e}from"./_...lang_.astro_astro_type_script_index_0_lang.E9zqbexm.js";import{Lt as t,tn as n}from"./three.module.tbNx42v-.js";function r(r){let i={value:null},a={value:!1};if(typeof Image<`u`){let o=new n().load(e+`tide/swell`+(r?`-s`:``)+`.webp`,()=>{a.value=!0},void 0,()=>{a.value=!1});o.wrapS=o.wrapT=t,o.colorSpace=``,o.flipY=!1,o.anisotropy=r?1:4,i.value=o}return{waveTile:i,waveReady:a}}var i=`
uniform sampler2D waveTile;
uniform bool waveReady;
vec2 chopNormal(vec2 metres,float clock){
 mat2 wind=mat2(.8,.6,-.6,.8);
 vec2 primary=texture2D(waveTile,(metres+vec2(.09,-.54)*clock)/6.7).rg*2.-1.;
 vec2 crossSea=texture2D(waveTile,(wind*metres+vec2(-.11,-.34)*clock)/2.31).rg*2.-1.;
 return .78*primary+.46*(crossSea*wind);
}
`;export{i as n,r as t};