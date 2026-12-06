(()=>{
'use strict';
const T=THREE,$=id=>document.getElementById(id),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.25,420);
let renderer;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch(e){$('home').innerHTML='<div class="panel pad"><h2>WebGL is unavailable</h2><p>Open this file in a desktop browser with hardware acceleration enabled.</p></div>';return}
$('game').appendChild(renderer.domElement);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.NoToneMapping;
scene.background=new T.Color(0xd7dfbf);scene.fog=new T.FogExp2(0xd9dfc1,.0055);
const hemi=new T.HemisphereLight(0xffefd2,0x8c9384,1.75);scene.add(hemi);
const sun=new T.DirectionalLight(0xffe1ad,1.9);sun.position.set(-55,91,-20);scene.add(sun,sun.target);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00033;sun.shadow.normalBias=.063;sun.shadow.camera.left=-49;sun.shadow.camera.right=49;sun.shadow.camera.top=49;sun.shadow.camera.bottom=-49;sun.shadow.camera.far=168;sun.shadow.radius=2;
const w=makeWorld(T,scene),V=w.V,{islands,anchors,solid}=w;
const sky=new T.Mesh(new T.SphereGeometry(270,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;
 void main(){vec3 v=normalize(d);float y=v.y;vec3 tint=mix(vec3(.904,.841,.672),vec3(.710,.824,.737),smoothstep(-.32,.51,y));tint=mix(tint,vec3(.506,.697,.693),smoothstep(.29,.94,y));float q=dot(v,normalize(vec3(-.67,.27,-.38)));tint=mix(tint,vec3(.982,.901,.712),pow(max(q,0.),7.)*.48);float disk=smoothstep(.9986,.9992,q);gl_FragColor=vec4(mix(tint,vec3(.997,.945,.798),disk*.9),1.);}`}));
sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const dt=1/120, G=20.2, WALK=9.8, TOP=55, RADIUS=.54, SOLE=.99, CABLE_MAX=68, RECOVER_MAX=79;
const forward=(yaw,pitch=0)=>V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
const right=yaw=>V(-Math.cos(yaw),0,Math.sin(yaw));
const blank=()=>({x:0,z:0,brace:false,slide:false,jump:false,boost:false});
let setting={res:1,shadow:true,mute:false,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,sens:1};
try{Object.assign(setting,JSON.parse(localStorage.getItem('slingshot.options.1')||'{}'));}catch{}
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.5)*setting.res);renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.shadowMap.enabled=setting.shadow;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;}
resize();addEventListener('resize',resize);
let rng=32434;const ran=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
const materialCache=new Map();
function M(color,glow=0){const key=color+':'+glow;let m=materialCache.get(key);if(!m){m=new T.MeshStandardMaterial({color,roughness:.78,emissive:color,emissiveIntensity:glow});materialCache.set(key,m)}return m}
function mesh(g,c,p,x,y,z,a,b,d,glow=0){let m=new T.Mesh(typeof g==='string'?w.G[g]:g,M(c,glow));m.position.set(x,y,z);m.scale.set(a,b,d);m.castShadow=true;p.add(m);return m}
function pivot(p,x,y,z){const g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function makeFigure(color){
 const root=pivot(scene,0,0,0),hip=pivot(root,0,0,0),chest=pivot(hip,0,.04,0),cloth=pivot(chest,0,.30,-.135),cream=0xeadfbe,dark=0x2c3b37,boot=0x53483c,brass=0xc69657;
 mesh('ball',dark,hip,0,-.17,0,.29,.17,.19);
 mesh('ball',color,chest,0,.09,0,.355,.40,.225);mesh('ball',cream,chest,0,.22,.135,.235,.18,.116);
 mesh('box',boot,chest,0,-.17,0,.57,.11,.36);mesh('box',brass,chest,0,-.165,.195,.15,.115,.065);
 let head=pivot(chest,0,.49,.031);mesh('ball',cream,head,0,.028,0,.276,.3,.254);mesh('ball',color,head,0,.13,-.033,.281,.23,.254);
 mesh('ball',dark,head,0,.037,.20,.238,.125,.106);for(const x of [-.105,.105]){mesh('ball',brass,head,x,.038,.26,.097,.102,.063);mesh('ball',0x88c9be,head,x,.038,.302,.071,.075,.028,.25);mesh('box',0xd6e7b1,head,x-.013,.062,.328,.044,.009,.006);}
 for(const x of [-.262,.262]){let m=mesh('cyl',brass,head,x,.015,0,.093,.057,.093);m.rotation.z=Math.PI/2;}
 mesh('ball',dark,chest,0,.069,-.236,.234,.284,.143);for(const x of [-.147,.147]){let m=mesh('cyl',brass,chest,x,.102,-.304,.098,.38,.102);m.rotation.x=.25;}
 mesh('ball',color,chest,0,.384,0,.282,.077,.205);mesh('box',color,cloth,0,-.135,-.30,.19,.058,.52);const hem=pivot(cloth,0,-.14,-.52);mesh('box',color,hem,.025,-.035,-.11,.15,.043,.27);
 const arms=[],legs=[],wrists=[];
 for(const s of [1,-1]){
 const a=pivot(chest,s*.34,.255,0),f=pivot(a,0,-.278,0),gl=pivot(f,0,-.28,0);arms.push([a,f]);wrists.push(gl);
 mesh('ball',cream,a,0,-.087,0,.109,.171,.115);mesh('ball',dark,f,0,-.025,0,.087,.082,.087);mesh('ball',color,f,0,-.138,0,.099,.135,.105);
 mesh('ball',boot,gl,0,-.015,0,.092,.119,.102);mesh('cyl',brass,gl,s*.096,.06,0,.066,.19,.068);
 const l=pivot(hip,s*.152,-.193,.01),k=pivot(l,0,-.323,0),b=pivot(k,0,-.316,0);legs.push([l,k,b]);mesh('ball',dark,l,0,-.139,0,.126,.195,.142);
 mesh('ball',cream,k,0,-.04,.031,.102,.105,.10);mesh('ball',color,k,0,-.178,0,.108,.153,.111);mesh('ball',boot,b,0,-.067,.07,.126,.085,.228);
 }
 return {root,hip,chest,head,cloth,hem,arms,legs,wrists};
}
function body(name,color,isBot=false){
const fig=makeFigure(color);return {name,color,fig,isBot,p:V(),prev:V(),v:V(),cables:[null,null],charge:0,cargo:0,score:0,stunts:0,combo:1,comboTime:0,air:0,wall:V(),ground:false,health:4,recover:0,hit:0,yaw:0,step:0,land:0,take:0,style:new Map(),sinceCore:0,release:null,roll:0,route:null,anchorAge:0,blocked:0,targetID:-1,prevDist:Infinity,stuck:0,guide:0,spawnId:0};
}
let orbitAngle=null,orbitSweep=0;
const player=body('YOU',0xb54f37),bots=[body('FINCH',0x387b6e,true),body('PIP',0xdbac44,true),body('ROOK',0x586685,true)],all=[player,...bots];
const wires=[0x345451,0x7d4936].map((c,i)=>[mesh('cyl',c,scene,0,0,0,.036,1,.036),mesh('cyl',c,scene,0,0,0,.036,1,.036)]);
const sparkGeo=new T.BoxGeometry(.115,.115,.115), sparks=new T.InstancedMesh(sparkGeo,new T.MeshBasicMaterial(),132),pool=Array.from({length:132},()=>({p:V(),v:V(),life:0,max:0,c:0}));sparks.instanceMatrix.setUsage(T.DynamicDrawUsage);sparks.frustumCulled=false;scene.add(sparks);let ptr=0;
function burst(p,n,color,scale=4){for(let j=0;j<n;j++){const b=pool[ptr++%pool.length];b.p.copy(p);b.v.set((ran()-.5)*scale,ran()*scale*.61,(ran()-.5)*scale);b.life=b.max=.26+ran()*.38;b.c=color;}}
const cores=[];function createCore(pos,id,extra=false){const g=pivot(scene,pos.x,pos.y,pos.z);mesh('oct',0x469891,g,0,0,0,.36,.55,.36,.25);mesh('ring',0xe7cd82,g,0,0,0,.46,.46,.46,.92,0,0);mesh('ball',0xddfff0,g,0,.10,.16,.11,.18,.10,.65);const b={g,p:pos.clone(),id,extra,timer:0};cores.push(b);return b;}
for(const i of islands){createCore(i.core,i.id);let j=i.core.clone().lerp(i.drop,.44);j.x+=i.id===0?-3.4:i.id===1?-3.4:1.45;if(i.id===1)j.z-=2.6;createCore(j,i.id);}
const deliver=pivot(scene,0,0,0);mesh('circ',0x38463e,deliver,0,-1.18,0,2.33,.19,2.33);mesh('ring',0xf6d683,deliver,0,-1.07,0,2.13,2.13,.30,Math.PI/2,0,0,.32);const halo=mesh('ring',0xf7e6ae,deliver,0,.13,0,1.9,1.9,.35,Math.PI/2,0,0,.65);
for(let i=0;i<4;i++){let a=i*TAU/4,x=Math.cos(a)*1.8,z=Math.sin(a)*1.8;mesh('box',0x9c744b,deliver,x,-.4,z,.22,1.6,.22);mesh('ball',0xf4ce7e,deliver,x,.44,z,.18,.18,.18,.68);}
const routeMarkers=w.rings.map((r,i)=>{const p=pivot(scene,r.p.x,r.p.y,r.p.z);p.rotation.y=r.a;const group=pivot(p,0,0,0);for(let j=0;j<12;j++){let a=j*TAU/12;mesh('box',0xeec27c,group,Math.cos(a)*r.radius,Math.sin(a)*r.radius,0,.080,.36,.09,0.36).rotation.z=a;}return {...r,group,done:false};});
const brackets=[mesh('ring',0xf4e990,scene,0,0,0,.56,.56,.32,0,0,0,.62),mesh('ring',0xffe3ba,scene,0,0,0,.56,.56,.32,0,0,0,.62)];
let audio=null,noise=null,air=null,master=null;
function audioOn(){if(setting.mute)return;try{if(!audio){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;audio=new A();master=audio.createGain();master.gain.value=.34;const comp=audio.createDynamicsCompressor();master.connect(comp).connect(audio.destination);noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);const ch=noise.getChannelData(0);let v=0;for(let i=0;i<ch.length;i++){v=(v+(Math.random()*2-1)*.06)*.97;ch[i]=v*2.9;}const src=audio.createBufferSource(),f=audio.createBiquadFilter();src.buffer=noise;src.loop=true;f.type='lowpass';f.frequency.value=405;air=audio.createGain();air.gain.value=.022;src.connect(f).connect(air).connect(master);src.start();}if(audio.state!=='running')audio.resume().catch(()=>{});master.gain.value=.34;}catch{}}
function tone(f,g=.16,s=.22,end=.54,type='sine',delay=0){
 if(!audio||setting.mute)return;let time=audio.currentTime+delay;const o=audio.createOscillator(),v=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,time);o.frequency.exponentialRampToValueAtTime(Math.max(20,f*end),time+s);v.gain.setValueAtTime(.001,time);v.gain.exponentialRampToValueAtTime(g,time+.014);v.gain.exponentialRampToValueAtTime(.001,time+s);o.connect(v).connect(master);o.start(time);o.stop(time+s+.011);
}
let mode='home',paused=false,dialog='',t=0,gameTime=0,elapsed=0,routeStep=0,extract=0,routeDelay=0,message='',msgTime=0,coach=0,training=false,phase=0,pointer=false,yaw=0,pitch=.095,lastMouse=[0,0],roll=0;
let lookDelay=0;let aim=[null,null],camPoint=V(),viewAt=V(),camReady=false,keys=new Set(),pressed=new Set(),mouse=[false,false],lockSeen=false,showHints=true,events={attach:0,launch:0,core:0,delivery:0,bump:0,ring:0,obstruction:0,recover:0},prevV=V();
const dropOrder=[0,2,4,1,5,3,6],rank=()=>[...all].sort((a,b)=>b.score-a.score);
function nearIsland(p){let best=islands[0],d=Infinity;for(const i of islands){let d2=(p.x-i.x)**2+(p.z-i.z)**2+.32*(p.y-i.y)**2;if(d2<d){d=d2;best=i}}return best}
function pointDist(p,i){return Math.hypot(p.x-i.x,p.z-i.z);}
function dashNotice(s,life=1.45){message=s;msgTime=life;}
function resetBody(b,i,position=i.spawn){b.p.copy(position);b.prev.copy(b.p);b.v.set(0,0,0);b.cables=[null,null];b.yaw=i.id===0?0:Math.atan2(-i.x,26-i.z);b.ground=false;b.health=4;b.recover=0;b.hit=0;b.release=null;b.charge=0;b.wall.set(0,0,0);b.land=0;b.roll=0;b.anchorAge=0;b.stuck=0;b.air=0;b.jumpBuffer=0;b.prevDist=Infinity;b.targetID=-1;b.spawnId=i.id;b.sinceCore=0;}
function reset(modeName){mode=modeName;gameTime=0;elapsed=0;routeStep=0;extract=0;routeDelay=0;msgTime=0;coach=0;paused=false;training=showHints&&!setting.hintsSeen;camReady=false;yaw=0;pitch=.095;rng=32434;keys.clear();pressed.clear();mouse=[false,false];events={attach:0,launch:0,core:0,delivery:0,bump:0,ring:0,obstruction:0,recover:0};all.forEach((b,j)=>{b.score=b.cargo=b.stunts=0;b.style.clear();b.combo=1;b.comboTime=0;resetBody(b,islands[[0,1,2,4][j]]);b.fig.root.visible=j===0||mode==='rush';});for(let j=cores.length-1;j>=0;j--){let c=cores[j];if(c.extra){scene.remove(c.g);cores.splice(j,1);}else c.timer=0;}routeMarkers.forEach(x=>x.done=false);$('home').classList.add('hide');$('hud').classList.remove('hide');hideDialog();audioOn();update(0);draw(0);}
function respawn(b,manual=false){const old=nearIsland(b.p),i=pointDist(b.p,old)<old.rx+10?old:islands[b.spawnId];if(b.cargo&&!manual)dropCargo(b,b.cargo);if(manual)b.cargo=0;b.combo=1;b.comboTime=0;resetBody(b,i);if(b===player){camReady=false;yaw=b.yaw;pitch=.09;dashNotice('BACK AT '+i.name,1.4);}}
function slab(from,to,ob,pad=0,limit=.99){
 let lo=0,hi=limit;
 for(const k of ['x','y','z']){const v=to[k]-from[k],a=ob.min[k]-pad,b=ob.max[k]+pad;if(Math.abs(v)<.00001){if(from[k]<=a||from[k]>=b)return Infinity;continue}
 let f=(a-from[k])/v,g=(b-from[k])/v;if(f>g)[f,g]=[g,f];lo=Math.max(lo,f);hi=Math.min(hi,g);if(hi<=lo)return Infinity;}
 return lo;
}
function blocked(from,to,end=.965){const d=from.distanceTo(to);const limit=Math.min(end,1-1.05/Math.max(d,1.1));for(const o of solid)if(slab(from,to,o,0,limit)!==Infinity)return true;return false;}
function selectAim(){let best=[null,null],q=[Infinity,Infinity];const f=forward(yaw,pitch),side=right(yaw);
 for(const a of anchors){const d=a.p.clone().sub(player.p),len=d.length();if(len>CABLE_MAX||len<2.6)continue;d.divideScalar(len);const dot=d.dot(f);if(dot<.858)continue;const signed=d.dot(side);
 for(let j=0;j<2;j++){if(player.cables[1-j]?.a===a)continue;let target=j===0?-.19:.19;let s=(1-dot)*2.1+Math.abs(signed-target)*.31+len*.001+(a.kind==='launch gantry'?-.022:0);
 if(s<q[j]&&!blocked(player.p,a.p)){best[j]=a;q[j]=s;}}}
 return best;
}
function style(b,key,label,amount=4){
 const last=b.style.get(key)??-60;if(gameTime-last<3.2)return;b.style.set(key,gameTime);b.combo=b.comboTime>0?Math.min(5,b.combo+1):1;b.comboTime=5.8;b.stunts+=amount*b.combo;
 if(b===player){dashNotice(label+(b.combo>1?'  ×'+b.combo:''));tone(565+b.combo*92,.075,.17,1.3,'triangle');}
}
function latch(b,j,a,emergency=false){
 if(!a||b.cables[j]||b.cables[1-j]?.a===a)return false;
 const d=b.p.distanceTo(a.p);if(d<1.8||d>(emergency?RECOVER_MAX:CABLE_MAX)||blocked(b.p,a.p))return false;
 b.cables[j]={a,len:Math.max(2.15,d*(emergency?.52:.97)),ob:0};b.anchorAge=0;
 if(b===player){events.attach++;burst(a.p,8,0xf1d181,3);tone(j===0?350:430,.145,.126,.51,'triangle');if(!b.ground&&b.air>1){b.guide++;if(b.guide%2===0)style(b,'chain','AIRBORNE CHAIN',5);}}
 return true;
}
function detach(b,j,reason='manual'){
 const link=b.cables[j];if(!link)return;
 const dual=!!b.cables[1-j];
 if(reason==='manual'&&dual&&b.charge>.13){let axis=V();for(const c of b.cables){const d=c.a.p.clone().sub(b.p);let stretch=Math.max(0,d.length()-c.len);axis.addScaledVector(d.normalize(),.28+stretch);}
 if(axis.lengthSq()>.001)b.release={dir:axis.normalize(),power:b.charge,rest:.16};}
 b.cables[j]=null;
 if(reason!=='manual'){b.release=null;if(!b.cables.some(Boolean))b.charge=0;return;}
 if(!b.cables.some(Boolean)&&b.release){const {dir,power}=b.release;b.release=null;const mass=1+b.cargo*.24;
 const boost=(11+25*Math.sqrt(power))/Math.sqrt(mass);b.v.addScaledVector(dir,boost);b.v.y+=b.ground?.35:1.3+3.8*power;b.v.clampLength(0,TOP);b.ground=false;b.charge=0;b.roll=.65;
 if(b===player){events.launch++;burst(b.p,22,0xebc179,9);tone(99,.28,.42,.30,'sawtooth');tone(634,.14,.30,.18,'triangle');style(b,'launch',power>.53?'PERFECT RELEASE':'SLINGSHOT',power>.53?12:6);}}
}
function recovery(b){if(b.recover>0)return false;const ideal=nearIsland(b.p),candidates=anchors.filter(a=>a.p.y>b.p.y+3&&b.p.distanceTo(a.p)<RECOVER_MAX).sort((a,c)=>{const cost=q=>b.p.distanceTo(q.p)-.44*(q.p.y-b.p.y)+(q.island===ideal?0:8);return cost(a)-cost(c);});for(const a of candidates){let j=b.cables[0]?1:0;if(latch(b,j,a,true)){b.recover=7;b.v.y=Math.max(7,b.v.y);if(b===player){events.recover++;dashNotice('RECOVERY LINE');}return true;}}return false;}
const slideFrom=V(),slideTo=V(),delta=V(),normal=V(),bodyOffset=V(0,(.83-SOLE)*.5,0),bodyPad=V(RADIUS,(SOLE+.83)*.5,RADIUS),ca=V(),cb=V();
function boxHit(from,to){
 let first=null;ca.copy(from).add(bodyOffset);cb.copy(to).add(bodyOffset);
 for(const o of solid){
   if(Math.max(ca.x,cb.x)+bodyPad.x<o.min.x||Math.min(ca.x,cb.x)-bodyPad.x>o.max.x||
      Math.max(ca.y,cb.y)+bodyPad.y<o.min.y||Math.min(ca.y,cb.y)-bodyPad.y>o.max.y||
      Math.max(ca.z,cb.z)+bodyPad.z<o.min.z||Math.min(ca.z,cb.z)-bodyPad.z>o.max.z)continue;
   const h=Contact.sweep(ca,cb,o.min,o.max,bodyPad);
   if(h&&(!first||h.t<first.t||h.t===first.t&&h.depth<first.depth))first={...h,o};
 }
 return first;
}
function collider(b,step){
 const p=b.p,v=b.v,old=b.prev,wasGround=b.ground;b.ground=false;b.wall.multiplyScalar(.96);
 slideFrom.copy(old);slideTo.copy(p);
 for(let i=0;i<5;i++){
   const hit=boxHit(slideFrom,slideTo);
   if(!hit){slideFrom.copy(slideTo);break;}
   const {axis,sign,o}=hit;
   if(i===0&&wasGround&&axis!=='y'){
    const raise=o.max.y+SOLE+.0004-slideFrom.y;
    if(raise>.006&&raise<.31){
     const at=slideFrom.clone().add(V(0,raise,0)),to=slideTo.clone();to.y=Math.max(at.y,to.y+raise);
     if(!boxHit(slideFrom,at)&&!boxHit(at,to)){slideFrom.copy(to);b.ground=true;v.y=0;break;}
    }
   }
   delta.subVectors(slideTo,slideFrom).multiplyScalar(1-hit.t);
   if(delta[axis]*sign<0)delta[axis]=0;
   slideFrom.lerp(slideTo,hit.t);slideFrom[axis]+=sign*(hit.depth+.0004);slideTo.copy(slideFrom).add(delta);
   if(axis==='y'){
    if(sign>0){b.land=Math.max(b.land,Math.min(1,-v.y/21));b.ground=true;}
    if(v.y*sign<0)v.y=0;
   }else{
    normal.set(0,0,0);normal[axis]=sign;p.copy(slideFrom);if(impact(b,normal))return;
   }
 }
 p.copy(slideFrom);
 let f=w.floorAt(p.x,p.z,old.y-SOLE+.15);
 for(const k of w.slopes)if(Math.abs(p.x-k.x)<k.w&&Math.abs(p.z-k.z)<k.d){
   const roof=k.y+k.ridge*(1-Math.abs(p.x-k.x)/k.w)+.075;
   const previous=k.y+k.ridge*(1-clamp(Math.abs(old.x-k.x)/k.w,0,1))+.075;
   if(old.y-SOLE>=previous-.13&&old.y-SOLE>=roof-.37)f=Math.max(f,roof);
 }
 if(Number.isFinite(f)&&p.y-SOLE<=f&&v.y<=0){
   const land=V(p.x,f+SOLE,p.z);
   if(!boxHit(land,land)){b.land=Math.max(b.land,Math.min(1,-v.y/21));p.copy(land);v.y=0;b.ground=true;}
 }
 if(b.ground){b.air=0;b.guide=0;const i=nearIsland(p);b.spawnId=i.id;}
}
function impact(b,n){const d=b.v.dot(n);b.wall.copy(n);if(d<0)b.v.addScaledVector(n,-d*(d<-23?1.14:1));if(d< -22&&b.hit===0){if(b===player){tone(76,.19,.34,.44,'triangle');burst(b.p,15,0xd4ab74,6);dashNotice('HARD LANDING');}b.hit=.62;b.health--;if(b.cargo)dropCargo(b,1);if(b.health<=0){respawn(b);return true;}}return false;}
function integrate(b,cmd){
 const p=b.p,v=b.v,ground=b.ground;b.prev.copy(p);
 b.air+=dt;b.anchorAge+=dt;b.sinceCore+=dt;b.land=Math.max(0,b.land-dt*3.2);b.roll=Math.max(0,b.roll-dt);b.hit=Math.max(0,b.hit-dt);b.recover=Math.max(0,b.recover-dt);b.comboTime=Math.max(0,b.comboTime-dt);if(!b.comboTime)b.combo=1;
 if(b.release){b.release.rest-=dt;if(b.release.rest<=0)b.release=null;}
 const axis=V(cmd.x,0,cmd.z),len=axis.length(),n=b.cables.filter(Boolean).length,mass=1+b.cargo*.24;
 b.jumpBuffer=Math.max(0,b.jumpBuffer-dt);if(b===player&&cmd.jump&&!cmd.slide&&!n)b.jumpBuffer=.105;
 if(len>1)axis.divideScalar(len);
 if(ground){
   const hv=Math.hypot(v.x,v.z),accel=cmd.brace&&n===2?40:hv<WALK+1?49:18;
   if(len<.1||hv>WALK){const factor=Math.max(0,1-dt*(cmd.slide? .57 : (len<.1?6.5:2.9)));v.x*=factor;v.z*=factor;}
   if(len>.01&&(!cmd.slide||hv<4))v.addScaledVector(axis,dt*accel/mass);
   if(n===0&&!cmd.slide&&Math.hypot(v.x,v.z)>WALK&&hv<WALK+.24){const hv2=Math.hypot(v.x,v.z);v.x*=WALK/hv2;v.z*=WALK/hv2;}
 }else {v.addScaledVector(axis,dt*(cmd.brace&&n===2?25:12.2)/mass);v.multiplyScalar(1-dt*.088);}
 if((cmd.jump||b.jumpBuffer>0)&&n===0){
  if(ground||b.air<.095){b.jumpBuffer=0;v.y=10.05;b.ground=false;b.air=.13;if(b===player)tone(161,.062,.18,1.72,'triangle');}
  else if(b.wall.lengthSq()>.16){b.jumpBuffer=0;v.addScaledVector(b.wall,13.2);v.y=10.4;b.wall.set(0,0,0);b.roll=.46;if(b===player)style(b,'wall','WALL KICK',4);}
 }
 if(cmd.slide&&!ground&&cmd.jump&&n===0){v.y=Math.min(v.y,-10);b.roll=.61;}
 v.y-=G*dt;
 let charge=0;
 for(let j=0;j<2;j++){const k=b.cables[j];if(!k)continue;
 if(cmd.reel)k.len=Math.max(2.25,k.len-dt*11.5);
 if(cmd.extend)k.len=Math.min(CABLE_MAX,k.len+dt*11.8);
 const d=k.a.p.clone().sub(p),length=d.length(),stretch=Math.max(0,length-k.len);
 if(length>CABLE_MAX+12||length<.35){detach(b,j,'over');continue}
 const unit=d.multiplyScalar(1/length);
 if(n===2&&cmd.brace){charge+=clamp(stretch/9,0,.68);const kSpring=ground?6.2:10.3;v.addScaledVector(unit,dt*Math.max(0,stretch*kSpring-v.dot(unit)*1.2)/mass);if(ground)v.y=Math.min(v.y,1.38);}
 else if(stretch>0){const stiff=n===1?28:19;v.addScaledVector(unit,dt*clamp(stretch*stiff-v.dot(unit)*3.35,0,98)/mass);charge+=clamp(stretch/13,0,.45);}
 if((Math.floor(gameTime*30)+j)%3===0){if(blocked(p,k.a.p))k.ob+=dt*3;else k.ob=Math.max(0,k.ob-dt*6);if(k.ob>.085){detach(b,j,'obstruction');if(b===player){events.obstruction++;dashNotice('LINE BLOCKED',.8);}}}
 }
 if(n===2){if(cmd.brace){const pull=!!isFinite(charge)&&charge>.10;b.charge=clamp(b.charge+dt*((pull?.19:.025)+Math.min(.89,charge*.86)),0,1);if(player===b&&b.charge>.2)coach=Math.max(coach,2);}else b.charge=Math.max(charge*.61,b.charge-dt*.92);}
 else b.charge=Math.max(0,b.charge-dt*1.1);
 v.clampLength(0,TOP);p.addScaledVector(v,dt);collider(b,dt);
 if(b===player&&b.ground&&!ground&&b.land>.37){burst(p.clone().add(V(0,-.91,0)),9,0xc8b289,4.8);tone(78,.11,.16,.55,'triangle');if(Math.hypot(v.x,v.z)>15)style(b,'land','RUNNING LANDING',5);}
 if(b===player&&cmd.slide&&b.ground&&Math.hypot(v.x,v.z)>8&&ran()<dt*13)burst(p.clone().add(V(0,-.9,0)),1,0xd2b790,2.9);
 if(p.y<-55||Math.abs(p.x)>250||Math.abs(p.z)>265)respawn(b);
}
const graph=[[1,2,4],[0,3,5],[0,4,5],[1,5,6],[0,2],[1,2,3,6],[3,5]];
function hop(a,b){if(a===b)return b;let q=[[a,-1]],seen=new Set([a]);while(q.length){const [i,f]=q.shift();for(const e of graph[i])if(!seen.has(e)){const f2=f<0?e:f;if(e===b)return f2;seen.add(e);q.push([e,f2]);}}return b;}
function botAI(b,idx){
 if(b.p.y<-8&&!b.ground)recovery(b);
 const at=nearIsland(b.p),here=at.id,delivery=islands[extract].drop;
 let core=null,dist=Infinity;
 if(b.cargo<2)for(const c of cores){if(c.timer>0||c.extra)continue;const d=c.p.distanceTo(b.p)+(c.id===here?0:8);if(d<dist){dist=d;core=c;}}
 let target,targetId;
 const intercept=b.cargo===0&&player.cargo>0&&player.p.distanceTo(b.p)<39&&idx===2&&gameTime%27>12&&gameTime%27<22;
 if(intercept){target=player.p.clone().addScaledVector(player.v,.45);targetId=nearIsland(target).id;}
 else if(b.cargo&&(b.cargo>=2||!core||core.id!==here||b.sinceCore>14||here===extract)){target=delivery;targetId=extract;}
 else if(core){target=core.p;targetId=core.id;}else{target=delivery;targetId=extract;}
 if(targetId!==b.targetID){b.stuck=0;b.prevDist=Infinity;b.targetID=targetId;}
 const stage=hop(here,targetId),remote=here!==targetId || (!b.ground&&b.p.y<at.y+1&&pointDist(b.p,at)>at.rx*.86),to=remote?(islands[stage]||at).v.clone().add(V(0,3,0)):target;
 const dir=to.clone().sub(b.p);dir.y=0;let d=dir.length();dir.normalize();let cmd={x:dir.x,z:dir.z,slide:false,brace:false,reel:false,jump:false};
 const facing=Math.atan2(dir.x,dir.z),delta=Math.atan2(Math.sin(facing-b.yaw),Math.cos(facing-b.yaw));b.yaw+=delta*dt*7;
 if(d<b.prevDist-.27){b.prevDist=d;b.stuck=0;}else b.stuck+=dt;
 const has=b.cables.filter(Boolean).length;
 if(b.ground&&b.stuck>.43){cmd.jump=true;if(b.stuck>1.10){const side=b.name==='PIP'?1:-1;cmd.x+=dir.z*side*.95;cmd.z-=dir.x*side*.95;}if(b.stuck>2.20){cmd.x=-dir.z;cmd.z=dir.x;if(b.stuck>3.4){b.stuck=0;b.prevDist=Infinity;}}}
 if(!remote&&d<2.1){cmd.x*=.34;cmd.z*=.34;cmd.slide=false;}
 if(remote||!b.ground&&b.p.y<to.y+.8){
  if(remote&&b.ground&&d>16&&d<70)cmd.jump=true;
  const seek=islands[stage]||at;
  if(!has||has===1&&idx!==1&&b.anchorAge<.50&&remote&&d>23){
    let aBest=null,q=-1e4;
    for(const a of anchors){
      const away=a.p.clone().sub(b.p),len=away.length(),on=a.island===seek;
      if(len<5||len>CABLE_MAX-3||a.p.y<b.p.y-2||b.cables.some(c=>c?.a===a))continue;
      const align=away.clone().setY(0).normalize().dot(dir),s=(on?24:0)+align*14+Math.min(20,away.y)*.4-len*.16;
      if(s>q&&align>.16&&!blocked(b.p,a.p)){q=s;aBest=a;}
    }
    if(aBest)latch(b,b.cables[0]?1:0,aBest);
  }
  const n=b.cables.filter(Boolean).length;
  if(n===2&&b.anchorAge<1.18&&remote){cmd.brace=true;cmd.x*=-.28;cmd.z*=-.28;}
  if(n&&b.anchorAge>(n===2?1.06:.80+idx*.19)){
   const a=b.cables.find(Boolean).a,ad=a.p.distanceTo(b.p);
   if(n===2||ad<13||b.v.y>6&&b.v.dot(dir)>13||b.anchorAge>3.05){detach(b,0);detach(b,1);}
   else cmd.reel=true;
  }
 }else if(has&&b.anchorAge>.42){detach(b,0);detach(b,1);}
 return cmd;
}
function dropCargo(b,amount){amount=Math.min(b.cargo,amount);const i=nearIsland(b.p),f=w.floorAt(b.p.x,b.p.z);for(let k=0;k<amount;k++){const p=Number.isFinite(f)&&b.p.y-f<6?b.p.clone().add(V((ran()-.5)*3,.12,(ran()-.5)*3)):i.core.clone().add(V((ran()-.5)*2,0,(ran()-.5)*2));p.y=Math.min(p.y,i.y+2.5);const c=createCore(p,i.id,true);c.timer=.8;c.expiry=15;}
 b.cargo-=amount;if(b===player&&amount)dashNotice(amount===1?'CORE DROPPED':'CARGO LOST');
}
function objectives(step,actors){
 const stop=islands[extract];
 for(let k=cores.length-1;k>=0;k--){const c=cores[k];
  if(c.extra){c.expiry-=step;if(c.expiry<=0){scene.remove(c.g);cores.splice(k,1);continue;}}
  c.timer=Math.max(0,c.timer-step);c.g.visible=c.timer===0;
  if(!c.g.visible)continue;
  c.g.position.copy(c.p);c.g.position.y+=.22*Math.sin(t*2.2+k*1.7);c.g.rotation.y=t*.7+k;
  if(mode!=='rush')continue;
  for(const b of actors){if(b.p.distanceTo(c.g.position)>1.75||b.cargo>=4)continue;b.cargo++;b.sinceCore=0;
   if(b===player){events.core++;burst(c.g.position,14,0xb2d5a5,4);tone(547,.13,.37,1.3,'triangle');tone(817,.105,.28,1.18,'sine',.08);dashNotice(b.cargo===1?'CORE SECURED':'CARGO ×'+b.cargo,1.45);}
   if(c.extra){scene.remove(c.g);cores.splice(k,1);}else {c.timer=16;c.g.visible=false;}break;
  }
 }
 if(mode==='rush'){
 for(const b of actors){if(b.cargo&&b.p.distanceTo(stop.drop)<3.15){const bonus=Math.min(b.cargo*7,Math.round(b.stunts*.55));const points=b.cargo*10+bonus;b.score+=points;b.cargo=0;b.stunts=0;b.prevDist=Infinity;
 if(b===player){events.delivery++;dashNotice('DELIVERED  +'+points,2.15);burst(stop.drop,26,0xfbe7ad,8);for(let j=0;j<3;j++)tone([330,495,660][j],.17,.43,1.02,'triangle',j*.055);}}
 }
 for(let i=0;i<actors.length;i++)for(let j=i+1;j<actors.length;j++){const a=actors[i],b=actors[j];if(a.hit||b.hit||a.p.distanceToSquared(b.p)>2.2**2)continue;if(a.v.distanceTo(b.v)<11)continue;const strong=a.v.lengthSq()>b.v.lengthSq()?a:b,weak=strong===a?b:a,dir=weak.p.clone().sub(strong.p).normalize();weak.v.addScaledVector(dir,7.1);strong.v.multiplyScalar(.78);weak.health--;a.hit=b.hit=.94;if(weak.cargo)dropCargo(weak,1);if(weak.health<=0)respawn(weak);
 if(a===player||b===player){events.bump++;burst(a.p.clone().lerp(b.p,.5),19,0xf1cf8b,7);tone(67,.25,.405,.44,'triangle');if(strong===player)style(player,'tackle','MID-AIR INTERCEPT',12);}}
 }
 for(const r of routeMarkers){
   r.group.visible=!r.done&&player.p.distanceToSquared(r.p)<64**2;
   if(r.done||player.v.length()<(mode==='roam'?5:9)||player.p.distanceTo(r.p)>r.radius*.85)continue;
   r.done=true;events.ring++;burst(r.p,18,0xf0d596,4);style(player,r.name,r.name,9);if(mode==='roam'){player.score++;if(routeMarkers.every(r=>r.done))finishRoute();}
 }
}
function update(step){
 t+=step;
 if(step>0&&mode!=='home'&&!paused){
  gameTime+=step;elapsed+=step;msgTime=Math.max(0,msgTime-step);
  if(mode==='rush'){
    const cycle=Math.min(dropOrder.length-1,Math.floor(elapsed/43));if(cycle!==routeStep){routeStep=cycle;extract=dropOrder[cycle];dashNotice('EXTRACTION MOVED',2.7);tone(344,.11,.44,1.56,'triangle');}
    if(elapsed>=300){mode='finish';finish();return;}
  }
  const cmd=blank(),f=forward(yaw),s=right(yaw),k=(...ks)=>ks.some(x=>keys.has(x));
  f.multiplyScalar((k('KeyW','ArrowUp')?1:0)-(k('KeyS','ArrowDown')?1:0));s.multiplyScalar((k('KeyD','ArrowRight')?1:0)-(k('KeyA','ArrowLeft')?1:0));f.add(s);cmd.x=f.x;cmd.z=f.z;
  cmd.brace=k('ShiftLeft','ShiftRight');cmd.slide=k('ControlLeft','ControlRight','KeyC');cmd.jump=pressed.has('Space');cmd.reel=k('Space');cmd.extend=k('KeyX');
  if(pressed.has('KeyE'))recovery(player);if(pressed.has('KeyR'))respawn(player,true);
  if((!mouse[0]&&player.cables[0]&&player.recover<=0)||(!mouse[1]&&player.cables[1]&&player.recover<=0)){for(let j=0;j<2;j++)if(!mouse[j]&&player.cables[j])detach(player,j,'quiet');}
  for(let j=0;j<2;j++){if(mouse[j]&&!player.cables[j]&&aim[j])latch(player,j,aim[j]);}
  if(player.cables.every(Boolean))coach=Math.max(coach,1);
  if(events.launch>0&&coach<3){coach=3;try{setting.hintsSeen=true;localStorage.setItem('slingshot.options.1',JSON.stringify(setting));}catch{}}
  integrate(player,cmd);
  const orbitRadius=Math.hypot(player.p.x,player.p.z-11),orbitA=Math.atan2(player.p.z-11,player.p.x);
  if(!player.ground&&orbitRadius>5.4&&orbitRadius<15.7&&player.p.y>2.8&&player.p.y<23&&player.v.length()>9){if(orbitAngle!=null){const d=orbitA-orbitAngle;orbitSweep+=Math.atan2(Math.sin(d),Math.cos(d));if(Math.abs(orbitSweep)>TAU*.96){style(player,'clock orbit','CLOCKTOWER LOOP',16);orbitSweep=0;}}orbitAngle=orbitA;}else{orbitAngle=null;orbitSweep=0;}
  if(!player.ground&&player.v.length()>24&&(Math.floor(gameTime*120)%6===0)){
    for(const o of solid){const q=player.p,dx=Math.max(0,o.min.x-q.x,q.x-o.max.x),dy=Math.max(0,o.min.y-q.y,q.y-o.max.y),dz=Math.max(0,o.min.z-q.z,q.z-o.max.z),d2=dx*dx+dy*dy+dz*dz;
      if(d2>.52**2&&d2<1.56**2&&o.max.y-o.min.y>3&&player.hit===0){style(player,'close pass','NEAR MISS',7);break;}}
  }
  if(mode==='rush')bots.forEach((b,j)=>integrate(b,botAI(b,j)));
  objectives(step,mode==='rush'?all:[player]);pressed.clear();
 }
}
const dummy=new T.Object3D();
function segment(m,a,b,width){const ctr=a.clone().lerp(b,.5),dir=b.clone().sub(a);m.position.copy(ctr);m.scale.set(width,Math.max(.001,dir.length()),width);m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());}
function visualize(b,step){
 const o=b.fig,p=b.p,v=b.v,sp=Math.hypot(v.x,v.z),phase=b.step+=step*sp*2.7,fast=clamp(sp/14,0,1),ground=b.ground,link=b.cables.some(Boolean);
 o.root.position.copy(p);
 if(b===player){let target=sp>.8?Math.atan2(v.x,v.z):yaw;if(link){const a=b.cables.find(Boolean).a.p.clone().sub(p);target=b.charge>.17?Math.atan2(a.x,a.z):Math.atan2(Math.sin(target)*.62+Math.sin(Math.atan2(a.x,a.z))*.38,Math.cos(target)*.62+Math.cos(Math.atan2(a.x,a.z))*.38);}
 let d=target-b.yaw;b.yaw+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,step*8.4);}
 o.root.rotation.y=b.yaw;
 o.hip.position.y=ground?Math.sin(phase*2)*.028*fast-b.land*.13:.05;
 o.hip.rotation.z=ground?Math.sin(phase)*.081*fast:.11*Math.sin(t*5)*(link?1:.36);
 o.chest.rotation.x=ground?fast*.31-b.charge*.70:clamp(.17-v.y*.018,-.31,.42);
 o.chest.rotation.y=Math.sin(phase)*.11*fast*(ground?1:0);
 o.head.rotation.x=-o.chest.rotation.x*.62+(b===player?-pitch*.24:0);o.head.rotation.z=-o.hip.rotation.z*.7;
 o.cloth.rotation.x=.10+Math.min(1.24,sp*.036)+.14*Math.sin(t*8+b.yaw);o.cloth.rotation.y=Math.sin(t*7)*(.14+fast*.22);o.hem.rotation.x=.27*Math.sin(t*9.5-1)*(.22+fast);
 const inv=new T.Quaternion().setFromAxisAngle(V(0,1,0),-b.yaw);
 for(let j=0;j<2;j++){const s=j===0?1:-1,[a,f]=o.arms[j],[l,k,boot]=o.legs[j],u=phase+j*Math.PI;
 a.rotation.set(ground?-Math.sin(u)*.86*fast:-.51-j*.17,0,s*(ground?.17:.61));f.rotation.x=ground?-.23-fast*.34:-.48;
 if(b.cables[j]){const dir=b.cables[j].a.p.clone().sub(p).applyQuaternion(inv).normalize();a.quaternion.setFromUnitVectors(V(0,-1,0),dir);f.rotation.x=-.13+b.charge*.20;}
 l.rotation.x=ground?Math.sin(u)*.78*fast:(j===0?-.58:-.22)-(b.roll>.25?.42:0);
 k.rotation.x=ground?Math.max(0,-Math.sin(u))*.95*fast+.05:.32+j*.32;boot.rotation.x=-l.rotation.x*.43-k.rotation.x*.32;
 }
 if(!ground&&b.roll>.24)o.hip.rotation.z+=Math.sin((.65-b.roll)*9)*.31;
 o.root.updateMatrixWorld();
}
let rankMarkup='';
function ui(){
 const i=nearIsland(player.p),sp=player.v.length(),time=Math.ceil(Math.max(0,300-elapsed)),mins=Math.floor(time/60),sec=time%60;
 $('score').textContent=String(player.score).padStart(2,'0');
 $('mode').textContent=mode==='rush'?'SCORE':'STUNT ROUTE';
 $('time').textContent=mode==='rush'?('0'+mins+':'+String(sec).padStart(2,'0')):'FREE ROAM';
 $('cargo').textContent=mode==='rush'?'CORES '+player.cargo+' / 4':'GATES '+routeMarkers.filter(r=>r.done).length+' / '+routeMarkers.length;
 $('banner').textContent=mode==='rush'?'MOMENTUM RUSH':'FLIGHT DECK';
 $('zone').textContent=i.label+'  /  '+i.name;
 $('health').textContent='HULL  '+'■'.repeat(Math.max(0,player.health))+'□'.repeat(4-Math.max(0,player.health))+'  /  '+(player.recover>0?'RECHARGING':'READY');
 $('speed').textContent=String(Math.round(sp)).padStart(2,'0');$('wind').style.opacity=setting.calm?'0':String(clamp((sp-20)/30,0,.48)*(.74+Math.sin(t*18)*.26));
 $('cross').classList.toggle('valid',aim.some(Boolean));
 [0,1].forEach(j=>{const el=$(['lCable','rCable'][j]);el.classList.toggle('on',!!player.cables[j]);el.classList.toggle('ready',!!aim[j]&&!player.cables[j]);});
 $('stunt').textContent=msgTime>0?message:'AIR POST   /   '+i.label;
 $('rivalLabel').classList.toggle('hide',mode!=='rush');$('board').classList.toggle('hide',mode!=='rush');
 if(mode==='rush'){const html=rank().map((b,j)=>'<div><span class="place">'+(j+1)+'</span><strong>'+b.name+'</strong><b>'+String(b.score).padStart(2,'0')+'</b></div>').join('');if(html!==rankMarkup){$('board').innerHTML=html;rankMarkup=html;}}
 $('objective').textContent=mode==='roam'?'THREAD THE GOLD GATES':player.cargo?'DELIVER TO '+islands[extract].name:'FIND GLOWING CORES';
 const tips=['AIM AT THE GANTRY · HOLD BOTH MOUSE BUTTONS','HOLD SHIFT + S TO STRETCH BOTH CABLES','LET GO OF BOTH BUTTONS TO LAUNCH'];
 $('tip').classList.toggle('hide',!training||coach>=3||gameTime>45);$('tip').textContent=tips[Math.min(coach,2)];
 [...$('tension').children].forEach((el,j)=>el.classList.toggle('on',player.charge>(j+.38)/10));
}
function aimCamera(step){
 if(mode==='home'){const a=.35+Math.sin(t*.115)*.19;viewAt.set(-14,8,41);camPoint.set(-75+Math.sin(a)*29,24+Math.cos(t*.13)*8,-82+Math.cos(a)*19);camera.fov=54;camera.position.copy(camPoint);camera.lookAt(viewAt);camera.updateProjectionMatrix();return;}
 const p=player.p,y=yaw,v=player.v,sp=v.length(),dir=forward(y,pitch),r=right(y);
 const target=p.clone().add(V(0,.62,0)).addScaledVector(v,setting.calm?0:.043);
 const focus=target.clone().addScaledVector(dir,setting.calm?7:9).addScaledVector(r,.83);
 const eye=target.clone().addScaledVector(dir,-(6.6+Math.min(4.2,sp*.115)+player.charge*2.05)).add(V(0,3.07,0)).addScaledVector(r,1.10);
 let min=1;for(const o of solid)min=Math.min(min,slab(target,eye,o,.19,.99));if(min<1)eye.lerp(target,Math.max(0,1-min+.10));
 const f=w.floorAt(eye.x,eye.z);if(Number.isFinite(f)&&player.p.y>f-.8)eye.y=Math.max(f+.19,eye.y);
 if(!camReady){camPoint.copy(eye);viewAt.copy(focus);camReady=true;}
 const a=1-Math.exp(-Math.max(.001,step)*12.8);camPoint.lerp(eye,a);viewAt.lerp(focus,a);
 // Guard the *interpolated* camera as well as the desired camera.
 min=1;for(const o of solid)min=Math.min(min,slab(target,camPoint,o,.14,.99));if(min<1)camPoint.lerp(target,Math.max(0,1-min+.11));
 camera.position.copy(camPoint);camera.lookAt(viewAt);
 roll=lerp(roll,setting.calm?0:clamp(v.dot(r)*.0016,-.071,.071),a*.5);camera.rotateZ(roll);
 const targetFov=setting.calm?63:63+Math.min(13,sp*.31);camera.fov=lerp(camera.fov,targetFov,a*.27);camera.updateProjectionMatrix();
}
let drawTick=0,lastShadow=V(9999,9999,9999);
function draw(step){
 const active=mode!=='home';w.update(t);aimCamera(step);sky.position.copy(camera.position);
 w.bg.forEach(([m,x,y,z],j)=>m.position.x=x+Math.sin(t*.027+j*.73)*5);
 for(const b of all){b.fig.root.visible=active&&(b===player||mode==='rush'||mode==='finish');if(b.fig.root.visible)visualize(b,step);}
 aim=active&&!paused&&mode!=='finish'?selectAim():[null,null];
 for(let j=0;j<2;j++){
  const bracket=brackets[j],h=player.cables[j],a=aim[j];bracket.visible=active&&!!a&&!h;if(bracket.visible){bracket.position.copy(a.p);bracket.quaternion.copy(camera.quaternion);}
  for(const m of wires[j])m.visible=active&&!!h;
  if(!active||!h)continue;
  const from=V();player.fig.wrists[j].getWorldPosition(from);const to=h.a.p,dr=to.clone().sub(from),l=dr.length();
  let mid=from.clone().lerp(to,.5);mid.y-=Math.max(0,(h.len-l)*.23);if(!setting.calm)mid.x+=Math.sin(t*53+j)*player.charge*.10;
  if(blocked(from,mid,.985)||blocked(mid,to,.984)){for(const m of wires[j])m.visible=false;continue;}
  segment(wires[j][0],from,mid,.031+player.charge*.011);segment(wires[j][1],mid,to,.031+player.charge*.011);
 }
 deliver.visible=mode==='rush';deliver.position.copy(islands[extract].drop);halo.position.y=.23+Math.sin(t*2.4)*.42;halo.rotation.z=t*.6;
 if(mode!=='rush')for(const c of cores)c.g.visible=false;
 if(mode==='home')for(const m of routeMarkers)m.group.visible=false;
 for(let i=0;i<pool.length;i++){const b=pool[i];if(b.life>0){b.life-=paused?0:step;b.p.addScaledVector(b.v,step);b.v.y-=step*9;dummy.position.copy(b.p);dummy.scale.setScalar(Math.min(1,b.life*3));dummy.rotation.set(b.p.y,b.p.z,b.p.x);sparks.setColorAt(i,new T.Color(b.c));}else {dummy.position.set(0,-400,0);dummy.scale.setScalar(.001);}dummy.updateMatrix();sparks.setMatrixAt(i,dummy.matrix);}sparks.instanceMatrix.needsUpdate=true;if(sparks.instanceColor)sparks.instanceColor.needsUpdate=true;
 const sunFocus=active?player.p:V(-8,3,26);
 if(setting.shadow&&(lastShadow.distanceTo(sunFocus)>2||drawTick%13===0)){
  sun.target.position.set(sunFocus.x,Math.min(25,Math.max(0,sunFocus.y)),sunFocus.z);sun.position.copy(sun.target.position).add(V(-55,91,-32));lastShadow.copy(sunFocus);sun.shadow.needsUpdate=true;
 }
 renderer.render(scene,camera);drawTick++;
 if(active){if(drawTick%2===0||!setting.shadow)ui();
   $('beacon').classList.toggle('hide',mode!=='rush');
   if(mode==='rush'){
    const dest=player.cargo?islands[extract].drop:cores.filter(c=>c.timer===0).sort((a,b)=>a.p.distanceToSquared(player.p)-b.p.distanceToSquared(player.p))[0]?.p;
    if(dest){const q=dest.clone().add(V(0,player.cargo?3.0:1.1,0)).project(camera),inFront=dest.clone().sub(camera.position).dot(camera.getWorldDirection(V()))>0;
    const nx=clamp((q.x*.5+.5)*innerWidth,92,innerWidth-92),ny=clamp((-.5*q.y+.5)*innerHeight,innerHeight*.23,innerHeight*.75);
    $('beacon').style.left=(inFront?nx:innerWidth-93)+'px';$('beacon').style.top=ny+'px';
    $('beacon').textContent=(inFront?'':'↶ ')+(player.cargo?'EXTRACT':'CORE')+'  '+Math.round(player.p.distanceTo(dest))+' M';}
    else $('beacon').classList.add('hide');
   }
 }
 if(audio&&air){air.gain.setTargetAtTime(Math.min(.19,.026+player.v.length()*.0026),audio.currentTime,.2);}
}
function hideDialog(){$('dialog').classList.add('hide');dialog='';}
function showDialog(kind,body){dialog=kind;$('dialogBody').innerHTML=body;$('dialog').classList.remove('hide');$('dialogBody').querySelector('button')?.focus({preventScroll:true});}
const back='<button id="back">BACK</button>';
function controls(){showDialog('controls','<small>FRONTIER AIR POST</small><h2>Flight manual</h2><p><kbd>W A S D</kbd> Run and steer. Mouse to look. Click the world to capture your mouse.</p><p><kbd>LMB</kbd> <kbd>RMB</kbd> Hold to attach each wrist cable. One line swings. Two lines make a slingshot. The pale rings mark anchor points.</p><p><kbd>SHIFT + S</kbd> Pull away to stretch both lines. Release both buttons to launch. <kbd>SPACE</kbd> Jump, wall kick, or reel in a line. <kbd>X</kbd> Pay out cable.</p><p><kbd>CTRL</kbd> Slide. <kbd>CTRL + SPACE</kbd> Dive. <kbd>E</kbd> Recovery line. <kbd>R</kbd> Return to the nearest district, losing held cargo. <kbd>ESC</kbd> Pause.</p><p>In Rush, take glowing cores to the marked platform. Extra cargo makes you heavier. Fast collisions can spill it. In Free Roam, thread the gold gates at speed.</p>'+back);$('back').onclick=backDialog;}
function options(){showDialog('settings','<small>FLIGHT DECK</small><h2>Settings</h2><label>Render scale &nbsp; <select id="resolution"><option value="1">100%</option><option value=".8">80%</option><option value=".62">62%</option></select></label><label><input id="shadow" type="checkbox"> Dynamic shadows</label><label><input id="mute" type="checkbox"> Mute</label><label><input id="calm" type="checkbox"> Reduced camera motion</label><label>Mouse sensitivity &nbsp; <input id="sensitivity" type="range" min=".45" max="1.9" step=".05"></label><label><input id="hints" type="checkbox"> Show launcher tutorial on start</label>'+back);
 $('resolution').value=setting.res===.8?'.8':setting.res===.62?'.62':'1';$('shadow').checked=setting.shadow;$('mute').checked=setting.mute;$('calm').checked=setting.calm;$('sensitivity').value=setting.sens;$('hints').checked=!setting.hintsSeen;
 for(const id of ['resolution','shadow','mute','calm','sensitivity','hints'])$(id).onchange=()=>{setting.res=+$('resolution').value;setting.shadow=$('shadow').checked;setting.mute=$('mute').checked;setting.calm=$('calm').checked;setting.sens=+$('sensitivity').value;setting.hintsSeen=!$('hints').checked;try{localStorage.setItem('slingshot.options.1',JSON.stringify(setting));}catch{}if(master)master.gain.value=setting.mute?0:.34;if(!setting.mute)audioOn();resize();};
 $('back').onclick=backDialog;
}
function backDialog(){if(mode==='home')hideDialog();else pause();}
function unlock(){if(document.pointerLockElement)document.exitPointerLock();}
function lock(){if(document.pointerLockElement===renderer.domElement||!renderer.domElement.requestPointerLock)return;try{const p=renderer.domElement.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch{}}
function pause(){if(mode==='home'||mode==='finish')return;paused=true;player.jumpBuffer=0;player.release=null;keys.clear();pressed.clear();mouse=[false,false];unlock();showDialog('pause','<small>FRONTIER AIR POST</small><h2>Flight paused</h2><div class="menu"><button id="resume">RESUME</button><button id="pauseControls">CONTROLS</button><button id="pauseOptions">SETTINGS</button><button id="restart">RESTART</button><button id="leave">MAIN MENU</button></div>');$('resume').onclick=()=>{paused=false;hideDialog();lock();audioOn();};$('pauseControls').onclick=controls;$('pauseOptions').onclick=options;$('restart').onclick=()=>{reset(mode);lock();};$('leave').onclick=home;}
function home(){mode='home';paused=false;keys.clear();pressed.clear();mouse=[false,false];unlock();hideDialog();$('home').classList.remove('hide');$('hud').classList.add('hide');}
function record(key,n,lower){try{const name='flight.records.02.slingshot.'+key,old=Number(localStorage.getItem(name));const best=!old||(lower?n<old:n>old);if(best&&n>0)localStorage.setItem(name,String(n));return best&&n>0;}catch{return false;}}
function finishRoute(){mode='finish';paused=true;unlock();const best=record('route',elapsed,true);showDialog('finish','<small>FLIGHT DECK  /  FINAL</small><h2>All ten gates cleared.</h2><p>'+elapsed.toFixed(1)+' seconds'+(best?' · New personal best':'')+'</p><div class="menu"><button id="again">FLY AGAIN</button><button id="freeAfter">MOMENTUM RUSH</button><button id="leave">MAIN MENU</button></div>');$('again').onclick=()=>{reset('roam');lock();};$('freeAfter').onclick=()=>{reset('rush');lock();};$('leave').onclick=home;tone(660,.20,.35,1.5,'triangle');}
function finish(){paused=true;unlock();const r=rank(),j=r.indexOf(player)+1,best=record('rush',player.score,false);showDialog('finish','<small>MOMENTUM RUSH  /  FINAL</small><h2>'+(j===1?'You won the run.':r[0].name+' wins the run.')+'</h2>'+(best?'<p>New personal best: '+player.score+'</p>':'')+'<div class="rank">'+r.map((b,k)=>'<div><span>'+String(k+1).padStart(2,'0')+' &nbsp; '+b.name+'</span><b>'+b.score+'</b></div>').join('')+'</div><div class="menu"><button id="again">PLAY AGAIN</button><button id="freeAfter">FREE ROAM</button><button id="leave">MAIN MENU</button></div>');
 $('again').onclick=()=>{reset('rush');lock();};$('freeAfter').onclick=()=>{reset('roam');lock();};$('leave').onclick=home;}
$('play').onclick=()=>{reset('rush');lock();};$('roam').onclick=()=>{reset('roam');lock();};$('showControls').onclick=controls;$('showSettings').onclick=options;
$('tension').innerHTML='<i></i>'.repeat(10);
const allowed=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','ControlLeft','ControlRight','KeyC','Space','KeyE','KeyR','KeyX']);
addEventListener('keydown',e=>{
 if(e.code==='Escape'){if(mode==='home'){hideDialog();return;}if(mode!=='finish'&&!paused)pause();else if(dialog==='pause')$('resume')?.click();else if(dialog==='controls'||dialog==='settings')backDialog();return;}
 if(mode==='home'||mode==='finish'||paused||!allowed.has(e.code))return;
 e.preventDefault();audioOn();if(!keys.has(e.code))pressed.add(e.code);keys.add(e.code);
});
addEventListener('keyup',e=>keys.delete(e.code));
renderer.domElement.addEventListener('mousedown',e=>{
 if(!['rush','roam'].includes(mode)||paused)return;e.preventDefault();audioOn();if(!pointer)lock();
 const j=e.button===0?0:e.button===2?1:-1;if(j<0)return;lookDelay=performance.now()+26;mouse[j]=true;aim=selectAim();latch(player,j,aim[j]);
});
addEventListener('mouseup',e=>{const j=e.button===0?0:e.button===2?1:-1;if(j<0)return;mouse[j]=false;if(!paused&&mode!=='home')detach(player,j);});
renderer.domElement.addEventListener('contextmenu',e=>{if(mode!=='home')e.preventDefault();});
document.addEventListener('pointerlockchange',()=>{const was=pointer;pointer=document.pointerLockElement===renderer.domElement;if(pointer){lockSeen=true;lookDelay=performance.now()+115;}if(was&&!pointer&&lockSeen&&!paused&&['rush','roam'].includes(mode))pause();});
document.addEventListener('mousemove',e=>{if(!['rush','roam'].includes(mode)||paused)return;
 if(pointer&&e.isTrusted&&(performance.now()<lookDelay||Math.abs(e.movementX)>185||Math.abs(e.movementY)>155))return;
 const dx=pointer?e.movementX:(e.buttons===4?e.clientX-lastMouse[0]:0),dy=pointer?e.movementY:(e.buttons===4?e.clientY-lastMouse[1]:0);lastMouse=[e.clientX,e.clientY];yaw-=dx*.00228*setting.sens;pitch=clamp(pitch-dy*.00220*setting.sens,-.95,.95);});
window.addEventListener('blur',()=>{if(['roam','rush'].includes(mode)&&!paused)pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&['roam','rush'].includes(mode)&&!paused)pause();});
let acc=0,last=performance.now(),sample=0,sampleCount=0,avgRender=0,physicsMs=0,frameMs=0,frames=0;
function frame(now){
 requestAnimationFrame(frame);const real=Math.max(0,(now-last)/1000),step=clamp(real,0,.095);last=now;frames++;if(real>.001)frameMs=lerp(frameMs,real*1000,.036);
 const start=performance.now();if(!paused&&mode!=='home'){acc+=step;while(acc>=dt){if(frames%3===0&&sample===0)w.update(t);update(dt);acc-=dt;sample++;}}else if(mode==='home')update(step);
 physicsMs=lerp(physicsMs,performance.now()-start,.038);sample=0;
 draw(paused?0:step);avgRender=lerp(avgRender,performance.now()-start,.035);
}
const tuple=v=>v.toArray().map(n=>Math.round(n*1000)/1000);
window.__slingshot=Object.freeze({read:()=>({mode,paused,elapsed,extract,yaw,pitch,coach,pointer,p:tuple(player.p),v:tuple(player.v),cables:player.cables.map(c=>c?.a.name??null),charge:player.charge,ground:player.ground,aim:aim.map(a=>a?.name??null),rank:rank().map(b=>({name:b.name,score:b.score,cargo:b.cargo,p:tuple(b.p),v:tuple(b.v),cables:b.cables.filter(Boolean).length})),events:{...events},brief:islands.map(i=>({name:i.name,spawn:tuple(i.spawn),drop:tuple(i.drop),core:tuple(i.core)})),gates:routeMarkers.map(r=>r.done),renderer:{calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,frameMs,physicsMs,submissionMs:avgRender,frames}})});
home();requestAnimationFrame(frame);
})();
