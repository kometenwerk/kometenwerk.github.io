/* FLARESSA Football – Figuren im „Kometen-Stil“
   Comic-Fußballer mit Cel-Shading und Umrandung. Jede Figur ist EIN Mesh mit eigenem Skelett
   (starre Teile, je ein Knochen), dadurch nur 2 Zeichenaufrufe pro Spieler (Figur + Umrandung). */
(function(){
const T3=THREE;
const KF={};
const HAIRSTYLES=['kurz','locken','dutt','irokese','glatze','lang','afro','scheitel'];
const BODIES={schmal:{w:.9,l:.88,h:1.02},normal:{w:1,l:1,h:1},kraeftig:{w:1.13,l:1.14,h:.97}};
KF.HAIRSTYLES=HAIRSTYLES;KF.BODIES=Object.keys(BODIES);

const col=h=>{const c=new T3.Color(h);return[c.r,c.g,c.b]};
let gradTex=null;
function gradient(){if(gradTex)return gradTex;const d=new Uint8Array([70,70,70,255,150,150,150,255,255,255,255,255]);gradTex=new T3.DataTexture(d,3,1,T3.RGBAFormat);gradTex.minFilter=gradTex.magFilter=T3.NearestFilter;gradTex.needsUpdate=true;return gradTex}

/* Teile sammeln: Geometrie (nicht indiziert), Farbe je Dreieck, Knochen */
function Builder(){this.pos=[];this.nor=[];this.col=[];this.bone=[];this.ow=[];this.noOutline=false}
Builder.prototype.add=function(geo,bone,colorFn,mat){
 const g=geo.index?geo.toNonIndexed():geo.clone();
 if(!g.attributes.normal)g.computeVertexNormals();
 const L=g.attributes.position.array.slice();
 if(mat)g.applyMatrix4(mat);
 const P=g.attributes.position.array,N=g.attributes.normal.array;
 for(let i=0;i<P.length;i+=9){
  const c3=a=>(a[i]+a[i+3]+a[i+6])/3,c3y=a=>(a[i+1]+a[i+4]+a[i+7])/3,c3z=a=>(a[i+2]+a[i+5]+a[i+8])/3;
  const c=typeof colorFn==='function'?colorFn(c3(P),c3y(P),c3z(P),c3(L),c3y(L),c3z(L)):colorFn;
  for(let k=0;k<3;k++){this.pos.push(P[i+k*3],P[i+k*3+1],P[i+k*3+2]);this.nor.push(N[i+k*3],N[i+k*3+1],N[i+k*3+2]);this.col.push(c[0],c[1],c[2]);this.bone.push(bone);this.ow.push(this.noOutline?0:1)}}
 g.dispose()};
Builder.prototype.geometry=function(){
 const g=new T3.BufferGeometry(),n=this.bone.length;
 g.setAttribute('position',new T3.Float32BufferAttribute(this.pos,3));
 g.setAttribute('normal',new T3.Float32BufferAttribute(this.nor,3));
 g.setAttribute('color',new T3.Float32BufferAttribute(this.col,3));
 g.setAttribute('ow',new T3.Float32BufferAttribute(this.ow,1));
 const si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=this.bone[i];sw[i*4]=1}
 g.setAttribute('skinIndex',new T3.BufferAttribute(si,4));g.setAttribute('skinWeight',new T3.BufferAttribute(sw,4));
 g.computeBoundingSphere();return g};

const M=(x,y,z,sx,sy,sz,rx,ry,rz)=>{const m=new T3.Matrix4();m.compose(new T3.Vector3(x,y,z),new T3.Quaternion().setFromEuler(new T3.Euler(rx||0,ry||0,rz||0)),new T3.Vector3(sx??1,sy??sx??1,sz??sx??1));return m};
/* Kapsel als Drehkörper, hängt von y=0 nach unten (Länge len) */
function limb(r1,r2,len,seg,extra){const pts=[],n=4;
 for(let i=0;i<=n;i++){const a=-Math.PI/2+i/n*Math.PI/2;pts.push(new T3.Vector2(Math.max(0,Math.cos(a)*r2),-len+Math.sin(a)*r2))}
 (extra||[]).forEach(e=>pts.push(new T3.Vector2(r2+(r1-r2)*(e+len)/len,e)));
 for(let i=0;i<=n;i++){const a=i/n*Math.PI/2;pts.push(new T3.Vector2(Math.max(0,Math.cos(a)*r1),Math.sin(a)*r1))}
 pts.sort((a,b)=>a.y-b.y);return new T3.LatheGeometry(pts,seg||12)}
const lathe=(pts,seg)=>new T3.LatheGeometry(pts.map(p=>new T3.Vector2(p[0],p[1])),seg);

/* Muster fürs Trikot: Winkel um die Körperachse und Höhe */
function shirtColor(kit){const c1=col(kit.c1),c2=col(kit.c2);
 return(x,y,z,lx,ly,lz)=>{const ang=Math.atan2(lx,lz);
  switch(kit.pattern){
   case'streifen':return Math.floor((ang+Math.PI)/(Math.PI*2)*10)%2?c2:c1;
   case'ringel':return Math.floor((y-.945)/.09)%2?c2:c1;
   case'halb':return lx>0?c2:c1;
   case'brust':return(y>1.18&&y<1.3&&z>0)?c2:c1;
   default:return c1}}}

KF.build=function(o){
 /* o: {skin,hair,hairStyle,body,kit:{c1,c2,pattern,shorts,socks,boots,collar,num}} */
 const B=new Builder(),bd=BODIES[o.body]||BODIES.normal,kit=o.kit;
 const SK=col(o.skin),HR=col(o.hair),SH=col(kit.shorts),SO=col(kit.socks),BO=col(kit.boots),CO=col(kit.collar||kit.c2),C1=col(kit.c1),C2=col(kit.c2);
 const DK=col('#14161c'),WH=col('#ffffff'),MO=col('#7a2a2a');
 const skinD=SK.map(v=>v*.86);
 const w=bd.w,lw=bd.l;
 /* Knochen-Indizes */
 const BN=['root','body','head','thighL','kneeL','thighR','kneeR','armL','elbowL','armR','elbowR','browL','browR'];
 const I=n=>BN.indexOf(n);
 /* Rumpf */
 const sc=shirtColor(kit);
 B.add(lathe([[0,.93],[.155,.94],[.16,.99],[.165,1.035],[.17,1.08],[.18,1.125],[.188,1.17],[.192,1.18],[.198,1.215],[.203,1.26],[.207,1.3],[.21,1.305],[.214,1.35],[.212,1.395],[.205,1.44],[.185,1.465],[.15,1.49],[.1,1.51],[0,1.515]],20),I('body'),(x,y,z,lx,ly,lz)=>y>1.465?CO:sc(x,y,z,lx,ly,lz),M(0,0,0,w,1,.64*w));
 B.add(lathe([[0,.78],[.17,.8],[.175,.9],[.168,.99],[0,1]],20),I('root'),(x,y,z)=>(Math.abs(x)>.15&&kit.stripe)?col(kit.stripe):SH,M(0,0,0,w,1,.7*w));
 B.add(limb(.06,.06,.12,10),I('body'),SK,M(0,1.6,0));
 /* Kopf */
 const hy=1.71;
 B.add(new T3.SphereGeometry(.165,18,14),I('head'),SK,M(0,hy,0,1,1.07,1.02));
 B.noOutline=true;
 for(const s of[-1,1]){B.add(new T3.SphereGeometry(.035,8,6),I('head'),skinD,M(s*.163,hy,0,.6,1,1));
  B.add(new T3.SphereGeometry(.033,10,8),I('head'),WH,M(s*.058,hy+.02,.142,1,1.15,.7));
  B.add(new T3.SphereGeometry(.018,8,6),I('head'),DK,M(s*.058,hy+.018,.165,1,1.2,.6));
  B.add(new T3.BoxGeometry(.065,.016,.02),I(s<0?'browR':'browL'),HR.map(v=>v*.7),M(s*.058,hy+.072,.15))}
 B.add(new T3.SphereGeometry(.027,8,6),I('head'),skinD,M(0,hy-.015,.168,1,1,1.1));
 B.add(new T3.BoxGeometry(.065,.012,.012),I('head'),MO,M(0,hy-.075,.152));
 B.noOutline=false;
 hair(B,o.hairStyle,I('head'),HR,hy);
 /* Arme: Ärmel, Arm, Unterarm, Hand */
 for(const s of[-1,1]){const arm=s>0?'armL':'armR',el=s>0?'elbowL':'elbowR',ax=s*(.25*w);
  B.add(limb(.075*w,.068*w,.17,12),I(arm),(x,y)=>y<1.29?CO:C1,M(ax,1.44,0));
  B.add(limb(.058*lw,.052*lw,.29,10),I(arm),SK,M(ax,1.43,0));
  B.add(limb(.05*lw,.042*lw,.25,10),I(el),SK,M(ax,1.15,0));
  B.add(new T3.SphereGeometry(.052,10,8),I(el),o.gloves?col(o.gloves):SK,M(ax,.88,.01,1,1.15,.8))}
 /* Beine: Hosenbein, Oberschenkel, Stutzen, Schuh */
 for(const s of[-1,1]){const th=s>0?'thighL':'thighR',kn=s>0?'kneeL':'kneeR',lx=s*.1*w;
  B.add(limb(.105*w,.098*w,.15,12),I(th),(x,y)=>(kit.stripe&&s*x>s*lx+.07)?col(kit.stripe):SH,M(lx,.92,0));
  B.add(limb(.085*lw,.07*lw,.43,12),I(th),SK,M(lx,.92,0));
  B.add(limb(.074*lw,.055*lw,.42,12,[-.06,-.1]),I(kn),(x,y)=>(y>.39&&y<.44)?(kit.sockBand?col(kit.sockBand):C2):SO,M(lx,.5,0));
  B.add(new T3.SphereGeometry(.075,12,8),I(kn),(x,y)=>y<.045?WH:BO,M(lx,.06,.06,.85,.55,1.65))}
 const geo=B.geometry();
 /* Skelett (Ruhehaltung: Arme hängen gerade nach unten) */
 const bones=BN.map(n=>{const b=new T3.Bone();b.name=n;return b});
 const P={root:[0,.93,0],body:[0,0,0],head:[0,.59,0],thighL:[.1*w,-.01,0],kneeL:[0,-.42,0],thighR:[-.1*w,-.01,0],kneeR:[0,-.42,0],armL:[.25*w,.51,0],elbowL:[0,-.28,0],armR:[-.25*w,.51,0],elbowR:[0,-.28,0],browL:[.058,.262,.15],browR:[-.058,.262,.15]};
 const PAR={body:'root',head:'body',thighL:'root',kneeL:'thighL',thighR:'root',kneeR:'thighR',armL:'body',elbowL:'armL',armR:'body',elbowR:'armR',browL:'head',browR:'head'};
 bones.forEach(b=>{const p=P[b.name];b.position.set(p[0],p[1],p[2]);if(PAR[b.name])bones[I(PAR[b.name])].add(b)});
 /* Brauen-Knochen: Geometrie liegt in Modellkoordinaten, deshalb Knochen genau dort */
 const mat=new T3.MeshToonMaterial({vertexColors:true,gradientMap:gradient(),skinning:true});
 const mesh=new T3.SkinnedMesh(geo,mat);mesh.add(bones[0]);mesh.updateMatrixWorld(true);
 const skel=new T3.Skeleton(bones);mesh.bind(skel);mesh.frustumCulled=false;
 const om=new T3.MeshBasicMaterial({color:0x0d1220,side:T3.BackSide,skinning:true});
 om.onBeforeCompile=sh=>{sh.vertexShader='attribute float ow;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed = vec3( position ) + normal * 0.022 * ow;')};
 const out=new T3.SkinnedMesh(geo,om);out.bind(skel,mesh.matrixWorld);out.frustumCulled=false;
 const g=new T3.Group();g.add(mesh);g.add(out);g.scale.setScalar(bd.h);
 const map={};bones.forEach(b=>map[b.name]=b);
 return{group:g,bones:map,mesh,outline:out,dispose(){geo.dispose();mat.dispose();om.dispose()}}};

function hair(B,st,bi,HR,hy){
 const cap=(r,cut)=>new T3.SphereGeometry(r,16,10,0,Math.PI*2,0,Math.PI*(cut||.5));
 switch(st){
  case'glatze':return;
  case'kurz':B.add(cap(.172,.42),bi,HR,M(0,hy+.012,-.008,1,1.05,1.03));return;
  case'scheitel':B.add(cap(.174,.45),bi,HR,M(0,hy+.01,-.01,1,1.06,1.04));B.add(new T3.SphereGeometry(.09,10,8),bi,HR,M(.05,hy+.13,.08,1.3,.55,.8,0,0,-.3));return;
  case'locken':B.add(cap(.17,.45),bi,HR,M(0,hy+.01,-.01));for(let i=0;i<11;i++){const a=i/11*Math.PI*2,r=.12;B.add(new T3.SphereGeometry(.05,8,6),bi,HR,M(Math.cos(a)*r,hy+.12+(i%2)*.025,Math.sin(a)*r-.01))}B.add(new T3.SphereGeometry(.07,8,6),bi,HR,M(0,hy+.17,-.01));return;
  case'dutt':B.add(cap(.173,.48),bi,HR,M(0,hy+.008,-.01,1,1.04,1.05));B.add(new T3.SphereGeometry(.068,10,8),bi,HR,M(0,hy+.19,-.08));return;
  case'irokese':B.add(cap(.168,.4),bi,HR.map(v=>v*.6+.08),M(0,hy+.005,0));B.add(new T3.BoxGeometry(.04,.1,.3),bi,HR,M(0,hy+.17,-.01,1,1,1,.15,0,0));return;
  case'lang':B.add(cap(.176,.55),bi,HR,M(0,hy+.005,-.012,1,1.06,1.06));B.add(limb(.13,.1,.2,12),bi,HR,M(0,hy+.02,-.07,1,1,.6));return;
  case'afro':B.add(new T3.SphereGeometry(.22,16,12),bi,HR,M(0,hy+.1,-.065,1.05,.9,.95));return;
 }}

/* Haltung setzen. v: {l0,l1,k0,k1,a0,a1,e,sp,lean,brow} – gleiche Vorzeichen wie die alten Figuren */
KF.pose=function(f,v){const b=f.bones;
 b.thighR.rotation.x=v.l0;b.thighL.rotation.x=v.l1;b.kneeR.rotation.x=v.k0;b.kneeL.rotation.x=v.k1;
 b.armR.rotation.set(v.a0,0,-v.sp);b.armL.rotation.set(v.a1,0,v.sp);b.elbowR.rotation.x=v.e;b.elbowL.rotation.x=v.e;
 b.body.rotation.x=v.lean*.35;b.head.rotation.x=-v.lean*.3;
 const br=v.brow||0;b.browL.rotation.z=-br*.45;b.browR.rotation.z=br*.45;b.browL.position.y=.262+(br<0?-br*.02:0);b.browR.position.y=b.browL.position.y};

/* ===== Sportlicher Stil: echte Proportionen, kein Comic, weiches Licht ===== */
function prof(pts,seg){return new T3.LatheGeometry(pts.map(p=>new T3.Vector2(p[0],p[1])),seg||14)}
function hairS(B,st,bi,HR,hy,r){
 const cap=(rr,cut)=>new T3.SphereGeometry(rr,16,10,0,Math.PI*2,0,Math.PI*(cut||.5));
 switch(st){
  case'glatze':return;
  case'kurz':B.add(cap(r*1.05,.4),bi,HR,M(0,hy+.01,-.006,.95,1.08,1.02));return;
  case'scheitel':B.add(cap(r*1.06,.44),bi,HR,M(0,hy+.008,-.008,.96,1.1,1.04));B.add(new T3.SphereGeometry(r*.5,10,8),bi,HR,M(.03,hy+r*.85,.045,1.4,.45,.9,0,0,-.25));return;
  case'locken':B.add(cap(r*1.08,.46),bi,HR,M(0,hy+.01,-.01,.97,1.1,1.04));for(let i=0;i<9;i++){const a=i/9*Math.PI*2;B.add(new T3.SphereGeometry(r*.26,7,5),bi,HR,M(Math.cos(a)*r*.62,hy+r*.82,Math.sin(a)*r*.62-.01))}return;
  case'dutt':B.add(cap(r*1.06,.48),bi,HR,M(0,hy+.006,-.01,.96,1.08,1.05));B.add(new T3.SphereGeometry(r*.38,10,8),bi,HR,M(0,hy+r*.95,-r*.6));return;
  case'irokese':B.add(cap(r*1.03,.38),bi,HR.map(v=>v*.55+.1),M(0,hy+.004,0,.95,1.06,1));B.add(new T3.BoxGeometry(.026,r*.45,r*1.6),bi,HR,M(0,hy+r*1.0,-.01,1,1,1,.12,0,0));return;
  case'lang':B.add(cap(r*1.1,.56),bi,HR,M(0,hy+.004,-.012,.97,1.1,1.06));B.add(limb(r*.75,r*.6,.13,12),bi,HR,M(0,hy+.0,-.045,1,1,.6));return;
  case'afro':B.add(new T3.SphereGeometry(r*1.45,16,12),bi,HR,M(0,hy+r*.55,-r*.35,1,.85,.95));return;
 }}
KF.buildSport=function(o){
 const B=new Builder(),bd=BODIES[o.body]||BODIES.normal,kit=o.kit;
 const SK=col(o.skin),HR=col(o.hair),SH=col(kit.shorts),SO=col(kit.socks),BO=col(kit.boots),CO=col(kit.collar||kit.c2),C1=col(kit.c1),C2=col(kit.c2);
 const DK=col('#1a1410'),LIP=SK.map(v=>v*.78),skinD=SK.map(v=>v*.9),WH=col('#f4f4f4');
 const w=bd.w,lw=bd.l;
 const BN=['root','body','head','thighL','kneeL','thighR','kneeR','armL','elbowL','armR','elbowR','browL','browR'];const I=n=>BN.indexOf(n);
 const sc=shirtColor(kit);
 /* Rumpf: V-Form (breite Schultern, schmale Hüfte) */
 B.add(prof([[0,.92],[.148,.93],[.15,.98],[.146,1.035],[.154,1.08],[.166,1.125],[.178,1.17],[.186,1.18],[.196,1.215],[.205,1.26],[.213,1.3],[.215,1.305],[.224,1.35],[.228,1.395],[.222,1.44],[.2,1.465],[.15,1.49],[.07,1.515],[0,1.52]],20),I('body'),(x,y,z,lx,ly,lz)=>y>1.47?CO:sc(x,y,z,lx,ly,lz),M(0,0,0,w,1,.56*w));
 B.add(prof([[0,.8],[.15,.805],[.158,.86],[.156,.93],[.15,.99],[0,1]],18),I('root'),(x,y,z,lx)=>(Math.abs(lx)>.15&&kit.stripe)?col(kit.stripe):SH,M(0,0,0,w,1,.62*w));
 B.add(limb(.058,.062,.11,10),I('body'),SK,M(0,1.6,0,1,1,1.05));
 /* Kopf: ovale Form, schlichtes Gesicht */
 const hy=1.7,hr=.112;
 B.add(new T3.SphereGeometry(hr,18,14),I('head'),SK,M(0,hy,0,.9,1.13,1));
 B.add(new T3.SphereGeometry(hr*.7,12,8),I('head'),SK,M(0,hy-.05,.03,.9,.75,.95));
 B.noOutline=true;
 for(const s of[-1,1]){B.add(new T3.SphereGeometry(.022,8,6),I('head'),skinD,M(s*.1,hy,0,.5,1,.9));
  B.add(new T3.SphereGeometry(.013,8,6),I('head'),DK,M(s*.036,hy+.012,.098,1.3,.8,.5));
  B.add(new T3.BoxGeometry(.036,.007,.012),I(s<0?'browR':'browL'),HR.map(v=>v*.65),M(s*.037,hy+.04,.099,1,1,1,0,0,s*-.08))}
 B.add(new T3.SphereGeometry(.016,8,6),I('head'),skinD,M(0,hy-.012,.106,.9,1.3,1));
 B.add(new T3.BoxGeometry(.036,.007,.008),I('head'),LIP,M(0,hy-.052,.094));
 B.noOutline=false;
 hairS(B,o.hairStyle,I('head'),HR,hy,hr);
 /* Arme */
 for(const s of[-1,1]){const arm=s>0?'armL':'armR',el=s>0?'elbowL':'elbowR',ax=s*(.262*w);
  B.add(new T3.SphereGeometry(.064*w,12,10),I(arm),C1,M(ax*.97,1.425,0,1,.8,.85));
  B.add(limb(.066*w,.06*w,.19,12),I(arm),(x,y)=>y<1.27?CO:C1,M(ax,1.44,0));
  if(o.captain&&s>0)B.add(limb(.064*w,.064*w,.03,12),I(arm),col('#ffd23f'),M(ax,1.33,0));
  B.add(prof([[0,-.29],[.044,-.285],[.05,-.2],[.056,-.1],[.054,-.02],[0,0]].map(p=>[p[0]*lw,p[1]]),12),I(arm),SK,M(ax,1.43,0));
  B.add(prof([[0,-.26],[.034,-.255],[.038,-.18],[.048,-.07],[.046,-.01],[0,0]].map(p=>[p[0]*lw,p[1]]),12),I(el),SK,M(ax,1.15,0));
  B.add(new T3.SphereGeometry(.042,10,8),I(el),o.gloves?col(o.gloves):SK,M(ax,.87,.008,.8,1.25,.6))}
 /* Beine mit Muskeln */
 for(const s of[-1,1]){const th=s>0?'thighL':'thighR',kn=s>0?'kneeL':'kneeR',lx=s*.098*w;
  B.add(limb(.097*w,.092*w,.13,12),I(th),(x,y,z,llx)=>(kit.stripe&&s*llx>.065)?col(kit.stripe):SH,M(lx,.93,0));
  B.add(prof([[0,-.45],[.058,-.44],[.064,-.38],[.074,-.3],[.086,-.18],[.09,-.08],[.088,0],[0,.01]].map(p=>[p[0]*lw,p[1]]),12),I(th),SK,M(lx,.93,0));
  B.add(prof([[0,-.44],[.044,-.43],[.046,-.36],[.052,-.3],[.066,-.17],[.069,-.1],[.064,-.05],[.062,-.04],[.06,0],[0,.01]].map(p=>[p[0]*lw,p[1]]),12),I(kn),(x,y,z,llx,lly)=>(lly>-.1&&lly<-.04)?(kit.sockBand?col(kit.sockBand):C2):SO,M(lx,.5,0));
  B.add(new T3.SphereGeometry(.06,12,8),I(kn),(x,y)=>y<.035?col(kit.sole||'#e2e8f0'):BO,M(lx,.055,.055,.8,.55,1.75))}
 const geo=B.geometry();
 const bones=BN.map(n=>{const b=new T3.Bone();b.name=n;return b});
 const P={root:[0,.93,0],body:[0,0,0],head:[0,.67,0],thighL:[.098*w,0,0],kneeL:[0,-.43,0],thighR:[-.098*w,0,0],kneeR:[0,-.43,0],armL:[.262*w,.5,0],elbowL:[0,-.28,0],armR:[-.262*w,.5,0],elbowR:[0,-.28,0],browL:[.037,.1,.099],browR:[-.037,.1,.099]};
 const PAR={body:'root',head:'body',thighL:'root',kneeL:'thighL',thighR:'root',kneeR:'thighR',armL:'body',elbowL:'armL',armR:'body',elbowR:'armR',browL:'head',browR:'head'};
 bones.forEach(b=>{const p=P[b.name];b.position.set(p[0],p[1],p[2]);if(PAR[b.name])bones[I(PAR[b.name])].add(b)});
 const mat=new T3.MeshLambertMaterial({vertexColors:true,skinning:true});
 const mesh=new T3.SkinnedMesh(geo,mat);mesh.add(bones[0]);mesh.updateMatrixWorld(true);
 const skel=new T3.Skeleton(bones);mesh.bind(skel);mesh.frustumCulled=false;
 const g=new T3.Group();g.add(mesh);g.scale.setScalar(bd.h*1.01);
 const map={};bones.forEach(b=>map[b.name]=b);
 return{group:g,bones:map,mesh,sport:true,dispose(){geo.dispose();mat.dispose()}}};
const _pose=KF.pose;
KF.pose=function(f,v){_pose(f,v);if(f.sport){const b=f.bones;b.browL.position.y=.1+(v.brow<0?-v.brow*.008:0);b.browR.position.y=b.browL.position.y;b.body.rotation.y=(v.twist||0)}};

/* Rückenname, Nummer, Brust-Sponsor, Wappen */
const texCache={};
function ctex(key,w,h,draw){if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.anisotropy=4;return texCache[key]=t}
KF.decals=function(f,o){if(!f.sport)return;const body=f.bones.body,w=(BODIES[o.body]||BODIES.normal).w;
 const fg=o.fg||'#ffffff';
 const back=ctex('b'+o.name+o.num+fg,128,140,(g,W,H)=>{g.fillStyle=fg;g.textAlign='center';g.font='700 19px Arial,sans-serif';g.fillText(String(o.name).toUpperCase(),W/2,24);g.font='700 92px Arial,sans-serif';g.fillText(o.num,W/2,118)});
 const m1=new T3.Mesh(new T3.PlaneGeometry(.23,.25),new T3.MeshBasicMaterial({map:back,transparent:true,depthWrite:false}));m1.position.set(0,.34,-.126*w);m1.rotation.y=Math.PI;body.add(m1);
 if(o.sponsor){const sp=ctex('s'+o.sponsor+fg,160,40,(g,W,H)=>{g.fillStyle=fg;g.textAlign='center';g.font='700 24px Arial,sans-serif';g.fillText(o.sponsor,W/2,29)});
  const m2=new T3.Mesh(new T3.PlaneGeometry(.2,.05),new T3.MeshBasicMaterial({map:sp,transparent:true,depthWrite:false}));m2.position.set(0,.33,.127*w);body.add(m2)}
 if(o.crest){const cr=ctex('c'+o.crest+o.crest2,64,64,(g)=>{g.fillStyle=o.crest2||'#fff';g.beginPath();g.moveTo(32,4);g.lineTo(58,14);g.lineTo(54,42);g.lineTo(32,60);g.lineTo(10,42);g.lineTo(6,14);g.closePath();g.fill();g.fillStyle=o.crest;g.beginPath();g.arc(32,30,14,0,7);g.fill()});
  const m3=new T3.Mesh(new T3.PlaneGeometry(.045,.045),new T3.MeshBasicMaterial({map:cr,transparent:true,depthWrite:false}));m3.position.set(.085*w,.43,.118*w);m3.rotation.y=.35;body.add(m3)}};
window.KometenFiguren=KF;
})();
