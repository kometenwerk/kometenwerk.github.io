/* FLARESSA Football – Material für die Blender-Spieler.
   Färbt die Bereiche (Haut, Trikot, Hose, Stutzen, Schuhe, Haare, Augen) im Shader.
   Trikot-Muster, Rückenname/-nummer und Brust-Sponsor werden direkt auf den Körper projiziert,
   so dass sie mit dem Körper mitgehen. Die Frisur wird über eine Kennung ausgewählt. */
window.makeSpielerMat=function(o){
 const C=h=>new THREE.Color(h);
 const U={uSkin:{value:C(o.skin)},uS1:{value:C(o.c1)},uS2:{value:C(o.c2)},uCol:{value:C(o.collar||o.c2)},uSh:{value:C(o.shorts)},uShS:{value:C(o.stripe||o.shorts)},
  uSo:{value:C(o.socks)},uSo2:{value:C(o.sockBand||o.c2)},uBo:{value:C(o.boots)},uSole:{value:C(o.sole||'#e5e7eb')},uHair:{value:C(o.hair)},uGl:{value:C(o.gloves||o.skin)},
  uPat:{value:{plain:0,streifen:1,ringel:2,halb:3,schaerpe:4,brust:5,nadel:6,karo:7,verlauf:8,galaxie:9}[o.pattern]||0},uSty:{value:o.style||0},uHasG:{value:o.gloves?1:0},
  uBack:{value:o.back||null},uFront:{value:o.front||null},uHasB:{value:o.back?1:0},uHasF:{value:o.front?1:0}};
 const m=new THREE.MeshLambertMaterial({vertexColors:true,skinning:true});
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvB=position;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vB;uniform vec3 uSkin,uS1,uS2,uCol,uSh,uShS,uSo,uSo2,uBo,uSole,uHair,uGl;uniform float uPat,uSty,uHasB,uHasF,uHasG;uniform sampler2D uBack,uFront;`)
  .replace('#include <color_fragment>',`
 float reg=floor(vColor.r*20.0);float sty=floor(vColor.g*20.0);
 if(reg>4.5&&reg<5.5&&abs(sty-uSty)>0.5)discard;
 vec3 c=uSkin;
 if(reg>0.5&&reg<1.5){
  float ang=atan(vB.x,vB.z);c=uS1;
  if(uPat>0.5&&uPat<1.5&&mod(floor((ang+3.14159)/6.28318*12.0),2.0)>0.5)c=uS2;
  if(uPat>1.5&&uPat<2.5&&mod(floor((vB.y-0.97)/0.08),2.0)>0.5)c=uS2;
  if(uPat>2.5&&uPat<3.5&&vB.x>0.0)c=uS2;
  if(uPat>3.5&&uPat<4.5&&abs(vB.y-1.22-vB.x*0.9)<0.05)c=uS2;
  if(uPat>4.5&&uPat<5.5&&vB.y>1.16&&vB.y<1.25)c=uS2;
  if(uPat>5.5&&uPat<6.5&&fract((ang+3.14159)/6.28318*40.0)<0.16)c=uS2;
  if(uPat>6.5&&uPat<7.5&&mod(floor((ang+3.14159)/6.28318*10.0)+floor((vB.y-0.97)/0.09),2.0)>0.5)c=uS2;
  if(uPat>7.5&&uPat<8.5)c=mix(uS2,uS1,smoothstep(0.98,1.45,vB.y));
  if(uPat>8.5&&uPat<9.5){c=mix(uS1,uS1*1.9+vec3(0.05,0.0,0.1),0.5+0.5*sin(ang*2.0+vB.y*7.0));vec2 q=floor(vec2(ang*24.0,vB.y*48.0));float h=fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);if(h>0.92)c=uS2;}
  if(vB.y>1.46&&abs(vB.x)<0.13)c=uCol;
  if(abs(vB.x)>0.215&&vB.y<1.3&&vB.y>1.245)c=uCol;
  if(uHasB>0.5&&vB.z<-0.03&&abs(vB.x)<0.15&&vB.y>1.08&&vB.y<1.42){vec4 t=texture2D(uBack,vec2(0.5-vB.x/0.3,1.0-(vB.y-1.08)/0.34));c=mix(c,t.rgb,t.a);}
  if(uHasF>0.5&&vB.z>0.03&&abs(vB.x)<0.12&&vB.y>1.24&&vB.y<1.31){vec4 t=texture2D(uFront,vec2(0.5+vB.x/0.24,1.0-(vB.y-1.24)/0.07));c=mix(c,t.rgb,t.a);}
 }else if(reg>1.5&&reg<2.5){c=uSh;if(abs(vB.x)>0.145&&vB.y>0.74)c=uShS;}
 else if(reg>2.5&&reg<3.5){c=uSo;if(vB.y>0.4&&vB.y<0.47)c=uSo2;}
 else if(reg>3.5&&reg<4.5){c=uBo;if(vB.y<0.012)c=uSole;}
 else if(reg>4.5&&reg<5.5)c=uHair;
 else if(reg>5.5&&reg<6.5)c=vec3(0.04,0.035,0.03);
 else if(reg>6.5&&reg<7.5)c=uHair*0.7;
 else if(reg>7.5&&reg<8.5)c=uSkin*vec3(0.85,0.68,0.66);
 if(reg<0.5&&uHasG>0.5&&vB.y<0.93&&abs(vB.x)>0.3)c=uGl;
 diffuseColor.rgb=c*mix(0.55,1.0,smoothstep(0.15,0.95,vColor.b));`)};
 m.userData.U=U;
 return m};
