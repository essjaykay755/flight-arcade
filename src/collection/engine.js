'use strict';
let flightSpec;
function register(s){flightSpec=s;}
function mountFlightArcade(){
const S=flightSpec,T=THREE,$=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),TAU=Math.PI*2,LERP=(a,b,t)=>a+(b-a)*t;
if(!S)return;
document.title=S.title+' | Flight Arcade';$('title').textContent=S.title;$('tag').textContent=S.tagline||'';$('edition').textContent=S.edition||'FLIGHT ARCADE  /  ISOLATED WORLDS';
$('emergencyHint').classList.toggle('hidden',S.emergency===false&&!S.actionHint);if(S.grapple===false)$('common').innerHTML='<kbd>WASD</kbd> steer <kbd>SPACE</kbd> jump<br><kbd>R</kbd> recover <kbd>ESC</kbd> pause';if(S.actionHint)$('emergencyHint').textContent=S.actionHint;
let rend;try{rend=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});}catch{$('tag').textContent='This game needs WebGL. Enable hardware acceleration and reload.';$('play').disabled=true;return;}
$('view').appendChild(rend.domElement);rend.outputColorSpace=T.SRGBColorSpace;rend.shadowMap.type=T.PCFSoftShadowMap;
let opts={scale:1,shade:true,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,mute:false,sens:1};try{Object.assign(opts,JSON.parse(localStorage.getItem('flight.arcade.01')||'{}'));}catch{}
opts.sens=clamp(Number(opts.sens)||1,.45,1.9);
const brief={
recoil:['F','Fire a pulse to send yourself the opposite way.'],
'tug-of-world':['HOLD E','Stand on the dockyard plate and pull the district into bridge range.'],
polarity:['F / Q','Attract with F, repel with Q. Start by charging the first grid.'],
'sky-heist':['GET CLOSE','Pick up five ingots by approaching them, then reach the getaway quay.'],
anchorless:['E','Take a core from a drifting dock. Deposit it at your home winch.'],
switchback:['1–6','Flip gravity. Touch the numbered seals in order.'],
'wrecking-crew':['HOLD E','Board the wrecking ball. Pump with W / S until you can smash a striped wall.'],
ricochet:['E / F','Launch from the round springs with E. Flip in the air with F.'],
'loose-cannon':['Q','Throw or recall the tethered sphere. E lets out the line; F uses its weight.'],
'big-sweep':['SPACE','Jump into a gold wind lane. Bring drifting freight to the depot.'],
'the-city-that-unwinds':['HOLD E','Wind each machine at its brass plate, collect its core, then return to the bell.'],
highline:['LMB / RMB','Carry speed through gold gates. Link aerial tricks to build a multiplier.'],
skyball:['E','Volley the ball into the orange ring. You can grapple the ball.'],
getaway:['E','Get close enough to tag the courier. Carry the case past the roof seals.'],
'chain-reaction':['E','Dive while airborne. Hit striped walls square-on at speed.'],
'last-island':['R','Recover at the last safe signal. Keep moving as the islands sink.'],
orbit:['E → F','Hold E in the copper lane. Launch with F when the bank hits 60%.'],
'parcel-panic':['E','Load at the marked stand. Land gently with fragile cargo.'],
'double-trouble':['E','Rescue Finch first. Keep the tether loose during the crossings.']
}[S.id]||['WASD','Steer toward the marked objective.'];
const bestKey='flight.records.02.'+S.id;
function bestRun(){try{const v=Number(localStorage.getItem(bestKey));return v>0&&Number.isFinite(v)?v:null;}catch{return null;}}
function refreshBrief(){const best=bestRun();$('menuBest').textContent=best?'BEST CLEAR  /  '+best.toFixed(1)+' S':'';$('menuKey').textContent=brief[0];$('menuTip').textContent=brief[1];}
const camera=new T.PerspectiveCamera(62,1,.22,425);
function resize(){rend.setPixelRatio(Math.min(devicePixelRatio||1,1.6)*opts.scale);rend.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();rend.shadowMap.enabled=opts.shade;if(sun)sun.shadow.needsUpdate=true;}
let sun=null;resize();addEventListener('resize',resize);
const geom={box:new T.BoxGeometry(),ball:new T.IcosahedronGeometry(1,1),cyl:new T.CylinderGeometry(1,1,1,16),cone:new T.ConeGeometry(1,1,10),ring:new T.TorusGeometry(1,.065,7,28),hex:new T.CylinderGeometry(1,1,1,6)};
const savedMat=new Map();
const mat=(hex=0xeed7ac)=>{if(hex?.isMaterial)return hex;if(!savedMat.has(hex))savedMat.set(hex,new T.MeshStandardMaterial({color:hex,roughness:.85}));return savedMat.get(hex);};
const colors={stone:0xc0a27a,sand:0xd5bb8b,grass:0xa0a86a,plaster:0xe8d3ab,white:0xf2d6a2,pipe:0x586760,wood:0x775a45,roof:0xa15543,sea:0x5f8278,glass:0x405953,brass:0xeacc89};
let staticMeshes=[];let scene, islands=[], solids=[],anchors=[],cables=[null,null],char,wires,tipMarkers,cloud,pool,parts,decor,worldTime=0,time=0,mode='menu',whichDialog='',seed=173,p=V(),v=V(),prior=V(),up=V(0,1,0),support=null,ground=false,spawn=V(0,1,-8),spawnYaw=0,safe=spawn.clone(),safeYaw=0,yaw=0,pitch=.08,cam=V(),look=V(),camReady=false,drag=null,lock=false,lookBlock=0,afterRelease=null,recover=0,charge=0,air=0,aim=[null,null], notice='',noticeUntil=0,statLabel='PROGRESS',statValue='00',objective='',goalPoint=null,goalLabel='',frameCount=0,aimTick=-8,summary=null,history={falls:0,grapples:0,momentum:0},acc=0,musicWait=0,footPhase=0,armed=false;
const keys=new Set(),down=new Set(),mouse=[false,false],click=[false,false],pending=[false,false],dummy=new T.Object3D();
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function group(parent=scene){const g=new T.Group();parent.add(g);return g;}
function mesh(parent,g,hex,x=0,y=0,z=0){const m=new T.Mesh(typeof g==='string'?geom[g]:g,mat(hex));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;(parent||scene).add(m);return m;}
function box(parent,a,b,c){const m=mesh(parent,geom.box,c,...a);m.scale.set(...b);return m;}
function cylinder(parent,a,r,h,c,sides=16){return mesh(parent,new T.CylinderGeometry(r,r,h,sides),c,...a);}
function bar(parent,a,b,w,c,d=w){const delta=b.clone().sub(a),m=box(parent,a.clone().lerp(b,.5).toArray(),[w,delta.length(),d],c);m.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return m;}
function solid(g,x,y,z,w,h,d){const o={g:g||scene,owner:g||scene,p:V(x,y,z),half:V(w/2,h/2,d/2),active:true,b:new T.Box3(),prevBox:new T.Box3(),bounds:new T.Box3(),inverse:new T.Matrix4(),prevInverse:new T.Matrix4(),normal:new T.Matrix3(),matrix:new T.Matrix4(),live:false,moved:false};solids.push(o);return o;}
function ring(pos,c=0xf1d795,r=1,parent=scene){const m=mesh(parent,geom.ring,c,pos.x,pos.y,pos.z);m.scale.setScalar(r);m.castShadow=false;return m;}
function anchor(pos,name='RIG',parent=null){const a={p:pos.clone(),local:pos.clone(),parent,name,active:true};const m=ring(pos,0xf3d58e,.36,parent||scene);a.marker=m;anchors.push(a);return a;}
function island({x=0,y=0,z=0,rx=15,rz=15,theme=null}={}){
 const g=group();g.position.set(x,y,z);const shape=typeof theme==='object'&&theme!==null?theme:{},grass=new T.Color(shape.grass??S.land??colors.grass),rock=new T.Color(shape.stone??colors.stone);
 const n=22,outline=Array.from({length:n},(_,i)=>.94+rand()*.08+Math.sin(i*2.63)*.04);
 const pos=[],cols=[],dep=8+Math.max(rx,rz)*.32;const layers=[[1,0],[1.02,-.54],[.98,-2.16],[.89,-dep*.25],[.63,-dep*.63],[.30,-dep*.96],[.07,-dep*1.10]];
 function vtx(k,j){const a=k*TAU/n;return [rx*Math.cos(a)*outline[k%n]*layers[j][0],layers[j][1]+(j?Math.sin(k*2.61)*Math.min(j*.29,1.54):0),rz*Math.sin(a)*outline[k%n]*layers[j][0]];}
 const tone=new T.Color();function tri(a,b,c,base,f){pos.push(...a,...b,...c);tone.copy(base).multiplyScalar(f*(.91+rand()*.16));for(let j=0;j<3;j++)cols.push(tone.r,tone.g,tone.b);}
 for(let j=0;j<n;j++){tri([0,0,0],vtx(j+1,0),vtx(j,0),grass,.87+rand()*.16);for(let k=0;k<layers.length-1;k++){const col=k===0?grass:rock;tri(vtx(j,k),vtx(j+1,k),vtx(j,k+1),col,1.07-k*.114);tri(vtx(j+1,k),vtx(j+1,k+1),vtx(j,k+1),col,1.02-k*.10);}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}));m.receiveShadow=true;g.add(m);
 const inst=new T.InstancedMesh(geom.hex,mat(0xffffff),68);for(let k=0;k<68;k++){const a=k*2.39996,r=Math.sqrt(rand())*.87;dummy.position.set(Math.cos(a)*rx*r,.08,Math.sin(a)*rz*r);dummy.scale.set(.053+rand()*.08,.15+rand()*.26,.08+rand()*.12);dummy.rotation.set(.2,rand()*TAU,.12);dummy.updateMatrix();inst.setMatrixAt(k,dummy.matrix);inst.setColorAt(k,k%4===0?new T.Color(0xcdb488):grass.clone().multiplyScalar(k%2?.72:1.17));}
 inst.computeBoundingSphere();g.add(inst);
 const edges=outline.map((d,j)=>({x:Math.cos(j*TAU/n)*d,z:Math.sin(j*TAU/n)*d}));
 islands.push({g,rx,rz,outline,edges,inv:new T.Matrix4(),active:true});
 return g;
}
function tree(g,x,z,s=1,y=0){
 const trunk=cylinder(g,[x,y+.89*s,z],.13*s,1.86*s,colors.wood,7);trunk.rotation.z=.13;
 for(let j=0;j<5;j++){let a=j*2.39,m=mesh(g,geom.ball,[0x8a9a62,0x9eaa70,0x7f935e,0xb1b47b,0x839254][j],x+Math.sin(a)*s*.41,y+(1.52+j*.19)*s,z+Math.cos(a)*s*.37);m.scale.set(.91*s,.85*s,.91*s);}
}
function markBatch(root,skip=[]){const keep=new Set(skip);root.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||keep.has(m)||m.geometry.type==='TorusGeometry'||!m.material?.isMeshStandardMaterial||m.material.map||m.material.vertexColors||m.geometry.attributes.color||m.material.transparent||m.material.emissiveIntensity&&m.material.emissive?.getHex())return;staticMeshes.push(m);});}
function staticBatch(){
 const by=new Map(),pp=V(),nn=V(),norm=new T.Matrix3(),white=new T.Color(0xffffff);
 for(const m of new Set(staticMeshes)){if(!m.parent)continue;const a=by.get(m.parent)||[];by.set(m.parent,a);a.push(m);}
 for(const [g,arr] of by){if(arr.length<6)continue;
 const p=[],n=[],c=[];
 for(const m of arr){
  m.updateMatrix();norm.getNormalMatrix(m.matrix);const a=m.geometry.attributes,i=m.geometry.index,count=i?i.count:a.position.count,q=m.material.color||white;
  for(let j=0;j<count;j++){const k=i?i.getX(j):j;pp.fromBufferAttribute(a.position,k).applyMatrix4(m.matrix);nn.fromBufferAttribute(a.normal,k).applyNormalMatrix(norm);p.push(pp.x,pp.y,pp.z);n.push(nn.x,nn.y,nn.z);c.push(q.r,q.g,q.b);}
  g.remove(m);
 }
 const geo=new T.BufferGeometry();for(const [key,list] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(list,3));geo.computeBoundingSphere();const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87}));m.receiveShadow=m.castShadow=true;g.add(m);
 }
 staticMeshes=[];
}
function house(g,x,z,w,d,h,c=colors.plaster,ro=colors.roof,y=0){
 if(typeof c==='object'&&!c.isColor&&!c.isMaterial){y=c.y??y;ro=c.roof??ro;c=c.color??colors.plaster;}
 const b=(x0,y0,z0,sx,sy,sz,col,rx=0,ry=0,rz=0)=>{const m=box(g,[x+x0,y+y0,z+z0],[sx,sy,sz],col);m.rotation.set(rx,ry,rz);staticMeshes.push(m);return m;};
 b(0,h*.5,0,w,h,d,c);b(0,.19,0,w+.18,.38,d+.18,colors.stone);b(0,h-.19,0,w+.23,.18,d+.23,colors.white);solid(g,x,y+h*.5,z,w,h,d);
 const r=w*.26,ang=Math.atan2(r,w*.5+.30),len=Math.hypot(r,w*.5+.3),roofCol=new T.Color(ro);
 for(const sign of [-1,1]){
  const roofPart=b(sign*(w*.25+.15),h+r*.5,0,len,.16,d+.64,ro,0,0,-sign*ang);
  // Keep the collision proxy under the house, not the render mesh (which is batched away).
  const roofFrame=group(g);roofFrame.position.copy(roofPart.position);roofFrame.rotation.copy(roofPart.rotation);
  const roofSolid=solid(roofFrame,0,0,0,len,.16,d+.64);roofSolid.roof=true;
  for(let j=1;j<8;j++){const f=j/8;b(sign*f*(w*.5+.27),h+r*(1-f)+.104,0,.065,.065,d+.59,roofCol.clone().multiplyScalar(j%2?.85:.98));}
  b(sign*(w*.5+.34),h-.075,0,.13,.18,d+.65,colors.pipe);
  for(const end of [-1,1]){
   const tri=new T.Shape();tri.moveTo(-w/2,0);tri.lineTo(w/2,0);tri.lineTo(0,r);tri.closePath();
   if(sign===1){const e=mesh(g,new T.ShapeGeometry(tri),new T.MeshStandardMaterial({color:c,side:T.DoubleSide}),x,y+h,z+end*d/2);e.rotation.y=end>0?0:Math.PI;}
   bar(g,V(x,y+h+r,z+end*(d*.5+.329)),V(x+sign*(w*.5+.32),y+h,z+end*(d*.5+.329)),.16,colors.wood);
   const q=sign*w*.285;for(const yi of h>4?[1.56,h-1.03]:[Math.min(h*.53,1.63)]){
    b(q,yi,end*(d*.5+.046),.98,1.18,.094,colors.wood);
    b(q,yi,end*(d*.5+.107),.77,.93,.039,colors.glass);
    b(q,yi,end*(d*.5+.137),.044,.95,.037,colors.white);b(q,yi,end*(d*.5+.142),.76,.042,.039,colors.white);
    b(q,yi-.56,end*(d*.5+.144),1.16,.13,.21,colors.white);
   }
  }
  b(sign*(w*.5+.05),1.48,0,.10,1.18,.99,colors.wood);b(sign*(w*.5+.11),1.48,0,.046,.96,.80,colors.glass);
  b(sign*(w*.5+.148),1.48,0,.047,.95,.047,colors.white);b(sign*(w*.5+.148),.91,0,.23,.11,1.18,colors.white);
 }
 b(0,1,d*.5+.08,1.15,1.99,.126,colors.wood);b(0,.99,d*.5+.157,.91,1.74,.04,colors.pipe);b(.30,.93,d*.5+.201,.085,.09,.043,colors.brass);
 b(w*.23,h+r*.64,-d*.22,.66,1.29,.63,0xa87358);b(w*.23,h+r*.64+.65,-d*.22,.79,.16,.76,colors.white);
 if(w>=4)for(const sign of [-1,1]){const xq=sign*(w*.5-.17);for(let j=.43;j<h-.2;j+=.53)b(xq,j,d*.5+.04,.29,.12,.098,colors.white);}
 return g;
}
function tower(g,x,z,h,r=2.15,c=colors.stone,y=0){
 if(typeof r==='object'){const s=r;r=s.radius??2.15;c=s.color??c;y=s.y??y;}
 const m=cylinder(g,[x,y+h*.5,z],r,h,c,10);m.rotation.y=Math.PI/10;solid(g,x,y+h*.5,z,r*1.77,h,r*1.77);
 for(const t of [.44,h*.28,h*.62,h-.20])cylinder(g,[x,y+t,z],r*1.07,.17,colors.white,10).rotation.y=Math.PI/10;
 for(let j=0;j<8;j++){const a=j*TAU/8,q=mesh(g,geom.box,colors.wood,x+Math.sin(a)*r*.963,y+h*.77,z+Math.cos(a)*r*.963);q.scale.set(.31,1.04,.104);q.rotation.y=a;}
 const top=mesh(g,geom.cone,colors.sea,x,y+h+r*.63,z);top.scale.set(r*1.21,r*1.39,r*1.21);
 for(let k=0;k<4;k++){const a=k*TAU/4,rx=Math.sin(a),rz=Math.cos(a);bar(g,V(x+rx*r*.82,y+.63,z+rz*r*.82),V(x+rx*r*.93,y+h-.15,z+rz*r*.93),.11,0xb48d65);}
 return g;
}
function fence(g,x,z,len=4,angle=0,y=0){const sx=Math.sin(angle),sz=Math.cos(angle);for(let j=0;j<=len+.02;j+=1.5){box(g,[x+sx*j,y+.47,z+sz*j],[.17,.94,.17],colors.wood);box(g,[x+sx*j,y+.98,z+sz*j],[.22,.12,.22],colors.white);}for(const h of [.34,.72])box(g,[x+sx*len/2,y+h,z+sz*len/2],[.095,.13,len],colors.wood).rotation.y=angle;}
function path(g,x,z,w,d,y=.015){box(g,[x,y,z],[w,.049,d],colors.sand);for(const s of [-1,1])for(let j=-d/2+.49;j<d/2;j+=.97)box(g,[x+s*w*.475,y+.038,z+j],[.24,.025,.85],colors.white);}
function avatar(){
 const root=group(),waist=group(root),body=group(waist),head=group(body),drop=group(body);head.position.set(0,.51,.025);const limbs=[],legs=[],hands=[];
 const red=S.playerColor??0xbc5943,blue=0x314644,bone=0xf1e3bd,leather=0x57483d;
 const b=(p,x,y,z,a,d,e,c)=>{const m=mesh(p,geom.ball,c,x,y,z);m.scale.set(a,d,e);return m;};
 b(waist,0,-.159,0,.27,.16,.18,blue);b(body,0,.13,0,.326,.359,.211,red);b(body,0,.20,.13,.26,.174,.114,bone);b(head,0,.034,0,.265,.28,.245,bone);b(head,0,.13,-.024,.26,.20,.24,red);b(head,0,.04,.191,.248,.105,.11,blue);
 for(const s of [-1,1]){b(head,s*.103,.043,.273,.088,.081,.044,colors.brass);b(head,s*.103,.047,.307,.062,.061,.014,0x9bccb8);}
 b(body,0,.067,-.252,.224,.227,.156,leather);
 box(body,[0,.057,-.402],[.255,.258,.07],blue);
 box(body,[0,.09,-.442],[.187,.116,.027],bone);
 box(body,[0,.075,-.461],[.106,.022,.016],colors.brass);
 for(const k of [-1,1]){box(body,[k*.147,.13,-.36],[.031,.38,.058],leather);b(body,k*.191,.047,-.31,.044,.118,.071,colors.brass);}
 b(head,0,.151,-.232,.19,.034,.046,leather);b(body,0,-.113,0,.294,.065,.18,leather);drop.position.set(0,.34,-.13);
 box(drop,[0,-.041,-.23],[.168,.042,.48],red);box(drop,[.026,-.051,-.46],[.145,.045,.15],red);
 for(const s of [1,-1]){const a=group(body),f=group(a),hand=group(f),l=group(waist),k=group(l),boot=group(k);a.position.set(s*.325,.245,0);f.position.y=-.259;hand.position.y=-.24;l.position.set(s*.15,-.16,0);k.position.y=-.306;boot.position.y=-.299;limbs.push([a,f]);legs.push([l,k,boot]);hands.push(hand);
 b(a,0,-.123,0,.105,.177,.102,bone);b(f,0,-.10,0,.090,.161,.093,red);b(hand,0,-.018,0,.105,.109,.102,leather);b(hand,s*.048,.028,-.038,.086,.095,.08,colors.brass);
 b(l,0,-.136,0,.118,.182,.13,blue);b(k,0,-.113,0,.098,.176,.102,red);b(boot,0,-.058,.052,.111,.085,.202,leather);}
 return {root,waist,head,body,drop,limbs,legs,hands,yaw:0};
}
let audio=null,volume=null;
function startAudio(){if(opts.mute)return;try{if(!audio){audio=new(window.AudioContext||window.webkitAudioContext)();volume=audio.createGain();volume.gain.value=.20;volume.connect(audio.createDynamicsCompressor()).connect(audio.destination);}if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}}
function sound(f=320,a=.12){if(!audio||opts.mute)return;const now=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type=f<200?'triangle':'sine';o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(Math.max(29,f*.59),now+.188);g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(clamp(a,.002,.6),now+.016);g.gain.exponentialRampToValueAtTime(.001,now+.20);o.connect(g).connect(volume);o.start(now);o.stop(now+.211);}
function fx(pos,color=0xffd38a,count=15){if(!pool)return;for(let j=0;j<count;j++){const q=pool[parts++%pool.length];q.p.copy(pos);q.v.set((rand()-.5)*7,rand()*5,(rand()-.5)*7);q.c=new T.Color(color);q.life=.24+rand()*.43;}}
function say(s,secs=1.72){notice=s;noticeUntil=time+secs;}
function hud(l,v,o){statLabel=l;statValue=v;objective=o;}
function target(p,l){goalPoint=p;goalLabel=l||'GOAL';}
function baseDir(){
 const standard=V(0,0,1);if(Math.abs(up.dot(standard))>.9)standard.set(0,1,0);
 return standard.addScaledVector(up,-standard.dot(up)).normalize();
}
function flat(){const f=baseDir(),s=V().crossVectors(up,f);return f.multiplyScalar(Math.cos(yaw)).addScaledVector(s,Math.sin(yaw));}
function right(){return V().crossVectors(flat(),up).normalize();}
function dir(){return flat().multiplyScalar(Math.cos(pitch)).addScaledVector(up,Math.sin(pitch)).normalize();}
function updateWorld(advance=false){
 for(const i of islands){i.g.updateWorldMatrix(true,false);i.inv.copy(i.g.matrixWorld).invert();}
 for(const o of solids){
  const live=enabled(o.g)&&o.active;if(!live){o.live=false;continue;}
  o.g.updateWorldMatrix(true,false);const first=!o.live;o.live=true;
  const m=o.g.matrixWorld;o.moved=advance&&!first&&!o.matrix.equals(m);
  if(!first&&!o.moved&&o.matrix.equals(m))continue;
  o.prevInverse.copy(o.inverse);o.prevBox.copy(o.b);o.matrix.copy(m);
  o.inverse.copy(m).invert();o.normal.getNormalMatrix(m);
  o.bounds.min.copy(o.p).sub(o.half);o.bounds.max.copy(o.p).add(o.half);
  o.b.copy(o.bounds).applyMatrix4(m);
 }
 for(const a of anchors){if(a.parent)a.parent.localToWorld(a.p.copy(a.local));else a.p.copy(a.local);a.marker.visible=a.active;}
}
function enabled(g){for(let q=g;q;q=q.parent)if(q.visible===false||q.userData?.active===false)return false;return true;}
function supportAt(x,z,ceiling=Infinity){
 let support=null,height=-Infinity;
 for(const i of islands){
  if(!enabled(i.g))continue;
  const e=i.inv.elements;if(e[5]<.55)continue;
  const y=-(e[1]*x+e[9]*z+e[13])/e[5];
  if(y>ceiling||y<=height)continue;
  const px=(e[0]*x+e[4]*y+e[8]*z+e[12])/i.rx,pz=(e[2]*x+e[6]*y+e[10]*z+e[14])/i.rz;
  if(px*px+pz*pz>1.16||!Contact.polygon(px,pz,i.edges))continue;
  height=y;support=i;
 }
 return {y:height,i:support};
}
function floorAt(x,z,ceiling=Infinity){return supportAt(x,z,ceiling).y;}
const rayA=V(),rayB=V(),rayPad=V();
function trace(a,b,o,pad=0,until=.995){
 if(!o.live||!o.active||!enabled(o.g))return Infinity;
 const broad=o.b;
 if(Math.max(a.x,b.x)<broad.min.x-pad||Math.min(a.x,b.x)>broad.max.x+pad||
    Math.max(a.y,b.y)<broad.min.y-pad||Math.min(a.y,b.y)>broad.max.y+pad||
    Math.max(a.z,b.z)<broad.min.z-pad||Math.min(a.z,b.z)>broad.max.z+pad)return Infinity;
 const e=o.inverse.elements;
 rayPad.set(pad*Math.hypot(e[0],e[4],e[8]),pad*Math.hypot(e[1],e[5],e[9]),pad*Math.hypot(e[2],e[6],e[10]));
 const h=Contact.sweep(rayA.copy(a).applyMatrix4(o.inverse),rayB.copy(b).applyMatrix4(o.inverse),o.bounds.min,o.bounds.max,rayPad,until);
 return h?.t??Infinity;
}
function occluded(a,b){const dist=a.distanceTo(b),cap=1-Math.min(.33,1.05/Math.max(1,dist));return solids.some(o=>trace(a,b,o,0,cap)!==Infinity);}
function choose(max=68,strict=.80){let best=[null,null],score=[Infinity,Infinity],f=dir(),r=right();for(const a of anchors){if(!a.active||a.parent&&!enabled(a.parent))continue;const d=a.p.clone().sub(p),len=d.length();if(len>max||len<1.4)continue;d.divideScalar(len);const dot=d.dot(f);if(dot<strict)continue;const side=d.dot(r);for(let j=0;j<2;j++){if(cables[1-j]?.a===a)continue;const s=(1-dot)*2.1+Math.abs(side-(j?.153:-.153))*.19+len*.0022;if(s>=score[j]||occluded(p,a.p))continue;score[j]=s;best[j]=a;}}
 return best;}
function nearestAnchor(max=68){return choose(max,.76).filter(Boolean).sort((a,b)=>b.p.clone().sub(p).normalize().dot(dir())-a.p.clone().sub(p).normalize().dot(dir()))[0]||null;}
function latch(j,a,panic=false){if(!a||!a.active||cables[j]||cables[1-j]?.a===a)return false;if(occluded(p,a.p))return false;const len=p.distanceTo(a.p);if(len>(panic?86:68)||len<1.4)return false;cables[j]={a,len:Math.max(2,len*(panic?.62:.94)),ob:0,panic};history.grapples++;sound(j?460:370,.20);fx(a.p,0xffd28a,7);return true;}
function release(j,manual=true){
 if(!cables[j])return;const other=cables[1-j],link=cables[j];
 if(manual&&other&&charge>.18){const a=link.a.p.clone().sub(p),b=other.a.p.clone().sub(p);afterRelease={v:a.normalize().add(b.normalize()).normalize(),until:time+.16,power:charge};}
 cables[j]=null;
 if(!manual)afterRelease=null;
 if(!cables.some(Boolean)&&afterRelease&&afterRelease.until>=time){v.addScaledVector(afterRelease.v,15+23*afterRelease.power);if(!ground)v.addScaledVector(up,2.5);v.clampLength(0,55);history.momentum++;sound(118,.32);fx(p,0xeec47e,18);say('PERFECT RELEASE',1.15);afterRelease=null;}
}
function emergency(){if(recover>0)return;const list=anchors.filter(a=>a.active&&(!a.parent||enabled(a.parent))&&a.p.clone().sub(p).dot(up)>2&&p.distanceTo(a.p)<80).sort((a,b)=>a.p.distanceToSquared(p)-b.p.distanceToSquared(p));for(const a of list)if(latch(cables[0]?1:0,a,true)){recover=6;if(v.dot(up)<0)v.addScaledVector(up,-v.dot(up)+4);say('RECOVERY LINE');return;}}
function setSpawn(vec,y=0){spawn.copy(vec);safe.copy(vec);spawnYaw=safeYaw=y;}
function checkpoint(vec,y=yaw){safe.copy(vec);safeYaw=y;}
function respawn(count=true){if(count)history.falls++;wall.set(0,0,0);jumpBuffer=0;p.copy(safe);prior.copy(safe);v.set(0,0,0);up.set(0,1,0);yaw=safeYaw;pitch=.08;cables[0]=cables[1]=null;afterRelease=null;recover=0;support=null;ground=false;air=0;camReady=false;charge=0;say('BACK AT CHECKPOINT',.82);if(S.respawn)S.respawn(C);}
function end(win,title,message){if(mode!=='play')return;const previous=bestRun(),record=win&&time>0&&(!previous||time<previous);if(record){try{localStorage.setItem(bestKey,String(time));}catch{}}summary={won:win,title,message};mode='result';clearInput();unlock();panel('result','<div class="label">'+(win?'MISSION COMPLETE':'RUN ENDED')+'</div><h2 id="resultTitle"></h2><p id="resultMessage"></p><div class="runStats" id="runStats"></div><div class="menu"><button id="again">Play again</button><button id="backHome">Main menu</button></div>');$('resultTitle').textContent=title||S.title;$('resultMessage').textContent=message||('Time: '+time.toFixed(1)+' seconds');$('runStats').textContent=(record?'NEW BEST  /  ':'')+time.toFixed(1)+' S  ·  '+history.falls+' FALL'+(history.falls===1?'':'S')+(S.grapple!==false?'  ·  '+history.grapples+' GRAPPLES':'');$('again').onclick=()=>start(true);$('backHome').onclick=home;sound(win?660:118,.30);}
const C={T,V,get scene(){return scene},p,v,up,get ground(){return ground},get speed(){return v.length()},get t(){return time},get root(){return char.root},get spawn(){return spawn},get inputEnabled(){return mode==='play'},keys,mouse,click,cables,get anchors(){return anchors},data:{},tap:key=>down.has(key),dir,flat,right,setSpawn,checkpoint,respawn,anchor,box,mesh,island,solid,house,tower,ring,fx,sound,say,hud,target,nearestAnchor,floorAt,path,tree,fence,bar,group,cylinder,colors,rand,markBatch,dragLines:false,gravityScale:1,win:(a,b)=>end(true,a,b),lose:(a,b)=>end(false,a,b)};
function dispose(){if(!scene)return;const keep=new Set(Object.values(geom)),geo=new Set(),mats=new Set(savedMat.values());scene.traverse(o=>{if(o.geometry&&!keep.has(o.geometry))geo.add(o.geometry);if(o.isMesh){for(const m of Array.isArray(o.material)?o.material:[o.material])if(m&&!mats.has(m))m.dispose();}});geo.forEach(g=>g.dispose());}
function createWorld(){
 jumpBuffer=0;feedback=0;visualTurn=0;footPhase=0;poseGround=1;poseFall=poseSpeed=0;wall.set(0,0,0);musicWait=0;dispose();scene=new T.Scene();staticMeshes=[];islands=[];solids=[];anchors=[];cables[0]=cables[1]=null;afterRelease=null;recover=0;charge=0;air=0;ground=false;support=null;spawn.set(0,1,-8);spawnYaw=safeYaw=0;safe.copy(spawn);time=0;seed=173;parts=0;summary=null;notice='';noticeUntil=0;statLabel='PROGRESS';statValue='00';objective=S.goal||S.story||S.tagline||'';goalPoint=null;C.data={};C.gravityScale=1;C.dragLines=false;history={falls:0,grapples:0,momentum:0};
 const sky=S.sky??0xc3d5b8,hi=new T.Color(sky),low=new T.Color(S.horizon??0xe8d9af);scene.background=hi;scene.fog=new T.FogExp2(low,.0053);
 const sd=new T.Mesh(new T.SphereGeometry(255,28,14),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{hi:{value:hi},lo:{value:low}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform vec3 hi;uniform vec3 lo;void main(){vec3 v=normalize(d);float b=smoothstep(-.37,.71,v.y);vec3 c=mix(lo,hi,b);float s=dot(v,normalize(vec3(-.64,.37,-.44)));c=mix(c,vec3(1.0,.88,.64),pow(max(0.,s),14.)*.29);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'}));sd.frustumCulled=false;sd.renderOrder=-20;scene.add(sd);sd.name='sky';
 const hemi=new T.HemisphereLight(0xfff0d2,0x829984,1.72);scene.add(hemi);
 sun=new T.DirectionalLight(0xffe0ac,1.90);sun.position.set(-44,70,-33);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=sun.shadow.camera.bottom=-41;sun.shadow.camera.right=sun.shadow.camera.top=41;sun.shadow.camera.far=142;sun.shadow.normalBias=.065;sun.shadow.bias=-.00036;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;scene.add(sun,sun.target);
 const cs=new T.InstancedMesh(geom.ball,new T.MeshBasicMaterial({color:low.clone().lerp(new T.Color(0xffffff),.32)}),67);for(let j=0;j<67;j++){let a=j*2.39996,r=27+Math.sqrt(rand())*165;dummy.position.set(Math.cos(a)*r,-23-rand()*22,Math.sin(a)*r+24);dummy.scale.set(4.1+rand()*12,.85+rand()*2,2.1+rand()*7);dummy.rotation.set(0,rand()*TAU,0);dummy.updateMatrix();cs.setMatrixAt(j,dummy.matrix);}scene.add(cs);cloud=cs;
 const far=new T.Group(),tone=new T.Color(sky).lerp(new T.Color(S.land??colors.stone),.22).lerp(low,.20);
 const mesas=new T.InstancedMesh(geom.hex,new T.MeshBasicMaterial({color:tone}),28);
 for(let j=0;j<28;j++){const h=(Math.sin(j*81.762)+1)*.5,a=j*TAU/28,r=136+34*h;
   dummy.position.set(Math.cos(a)*r,-99+10*h,Math.sin(a)*r+24);dummy.rotation.set(0,j*.41,0);
   dummy.scale.set(15+19*h,40+46*h,12+14*h);dummy.updateMatrix();mesas.setMatrixAt(j,dummy.matrix);}
 far.add(mesas);scene.add(far);
 char=avatar();
 wires=[0x2f4a46,0x9d513b].map(c=>[mesh(scene,geom.cyl,c),mesh(scene,geom.cyl,c)]);
 tipMarkers=[ring(V(),0xfce7ac,.65),ring(V(),0xffe4b3,.65)];tipMarkers.forEach(a=>a.visible=false);
 pool=Array.from({length:96},()=>({p:V(),v:V(),life:0,c:new T.Color(0xffffff)}));decor=new T.InstancedMesh(new T.BoxGeometry(.105,.105,.105),new T.MeshBasicMaterial(),pool.length);decor.frustumCulled=false;scene.add(decor);
 S.build?.(C);staticBatch();updateWorld();p.copy(spawn);prior.copy(spawn);v.set(0,0,0);up.set(0,1,0);yaw=spawnYaw;pitch=.08;camReady=false;aim=[null,null];aimTick=-5;lastShade.set(9999,9999,9999);
}
let wall=V(),visualTurn=0,jumpBuffer=0,feedback=0,poseGround=1,poseSpeed=0,poseFall=0;
const DT=1/120;
const hitA=V(),hitB=V(),hitPad=V(),hitN=V(),hitPos=V(),travel=V(),startPos=V(),endPos=V();
const SKIN=.00035;
function findContact(from,to,moving,horizontalOnly=false){
 let near=null;
 const loX=Math.min(from.x,to.x)-1.01,hiX=Math.max(from.x,to.x)+1.01;
 const loY=Math.min(from.y,to.y)-1.01,hiY=Math.max(from.y,to.y)+1.01;
 const loZ=Math.min(from.z,to.z)-1.01,hiZ=Math.max(from.z,to.z)+1.01;
 for(const o of solids){
  if(!o.live||!o.active)continue;
  const a=o.b,b=moving&&o.moved&&o!==support?o.prevBox:a;
  if(hiX<Math.min(a.min.x,b.min.x)||loX>Math.max(a.max.x,b.max.x)||hiY<Math.min(a.min.y,b.min.y)||loY>Math.max(a.max.y,b.max.y)||hiZ<Math.min(a.min.z,b.min.z)||loZ>Math.max(a.max.z,b.max.z))continue;
  const e=o.inverse.elements;
  // Radius plus the axial segment of a capsule, projected on each local face.
  hitPad.set(.49*Math.hypot(e[0],e[4],e[8])+.51*Math.abs(e[0]*up.x+e[4]*up.y+e[8]*up.z),
   .49*Math.hypot(e[1],e[5],e[9])+.51*Math.abs(e[1]*up.x+e[5]*up.y+e[9]*up.z),
   .49*Math.hypot(e[2],e[6],e[10])+.51*Math.abs(e[2]*up.x+e[6]*up.y+e[10]*up.z));
  const localFrom=hitA.copy(from).applyMatrix4(a===b?o.inverse:o.prevInverse),localTo=hitB.copy(to).applyMatrix4(o.inverse);
  const hit=Contact.sweep(localFrom,localTo,o.bounds.min,o.bounds.max,hitPad);
  if(!hit)continue;
  hitN.set(0,0,0);hitN[hit.axis]=hit.sign;hitN.applyNormalMatrix(o.normal);
  if(horizontalOnly&&Math.abs(hitN.dot(up))>.35)continue;
  if(near&&(hit.t>near.t+1e-7||Math.abs(hit.t-near.t)<1e-7&&hit.depth>=near.depth))continue;
  hitPos.copy(localFrom).lerp(localTo,hit.t);hitPos[hit.axis]+=hit.sign*(hit.depth+SKIN);
  near={...hit,o,n:hitN.clone(),p:hitPos.clone().applyMatrix4(o.matrix)};
 }
 return near;
}
function collide(){
 const pre=ground;
 ground=false;wall.multiplyScalar(.924);let platform=null;
 startPos.copy(prior);endPos.copy(p);
 for(let iter=0;iter<5;iter++){
  const h=findContact(startPos,endPos,iter===0);
  if(!h){startPos.copy(endPos);break;}
  const {o,n}=h,slope=n.dot(up),incoming=v.dot(n);
  // Rise onto shallow stair treads without shrinking the body at walls.
  if(iter===0&&pre&&up.y>.95&&Math.abs(slope)<.10&&!o.roof&&Math.abs(o.normal.elements[4]-1)<.01){
   const raise=o.b.max.y+1+SKIN-startPos.y;
   if(raise>.006&&raise<=.31){
    const raisedFrom=startPos.clone().add(V(0,raise,0)),raisedEnd=endPos.clone();raisedEnd.y=Math.max(raisedFrom.y,raisedEnd.y+raise);
    if(!findContact(startPos.clone().add(V(0,.002,0)),raisedFrom,false,true)&&!findContact(raisedFrom,raisedEnd,false)){
     startPos.copy(raisedEnd);v.y=Math.max(0,v.y);ground=true;platform=o;break;
    }
   }
  }
  travel.subVectors(endPos,startPos).multiplyScalar(1-h.t);
  const into=travel.dot(n);if(into<0)travel.addScaledVector(n,-into);
  startPos.copy(h.p);endPos.copy(startPos).add(travel);
  if(incoming<0)v.addScaledVector(n,-incoming*(Math.abs(slope)<.24&&incoming<-18?1.12:1));
  if(slope>.57){ground=true;platform=o;if(!pre&&incoming<-6){feedback=Math.max(feedback,clamp(-incoming/25,.22,1));fx(startPos.clone().addScaledVector(up,-.9),0xd7bc8f,8);sound(84,.12);}}
  else if(Math.abs(slope)<.28){wall.copy(n);if(incoming<-17){feedback=Math.max(feedback,.4);fx(startPos,0xffe2ae,6);sound(91,.08);}}
 }
 p.copy(startPos);
 if(up.y>.85&&v.y<=.2){
  const {i,y}=supportAt(p.x,p.z,prior.y-1+.17);
  if(i&&p.y-1<=y&&prior.y-1>=y-.17){
   if(!pre&&v.y<-6){feedback=Math.max(feedback,clamp(-v.y/25,.22,1));fx(V(p.x,y+.1,p.z),0xd7bc8f,8);sound(84,.12);}
   const landed=V(p.x,y+1,p.z);
   if(!findContact(landed,landed,false)){p.copy(landed);v.y=0;ground=true;platform=i;}
  }
 }
 // When a ledge disappears or the player walks off it, there is no stale carrier.
 support=ground?platform:null;
 if(ground)air=0;
}
function physics(step){
 time+=step;air+=step;jumpBuffer=Math.max(0,jumpBuffer-step);feedback=Math.max(0,feedback-step*4.5);recover=Math.max(0,recover-step);C.dragLines=false;const up0x=up.x,up0y=up.y,up0z=up.z;
 if(!armed){aim=choose();armed=true;}
 for(let j=0;j<2;j++){
   if(pending[j]){release(j,false);pending[j]=false;}
   if(cables[j]?.a?.active===false||cables[j]?.a?.parent&&!enabled(cables[j].a.parent))release(j,false);
 }
 if(S.grapple!==false){
  for(let j=0;j<2;j++)if(mouse[j]&&!cables[j]&&(click[j]||time*120%3<1.1)){if(click[j])aim=choose();latch(j,aim[j]);}
  if(down.has('KeyE')&&S.emergency!==false)emergency();
 }
 if(down.has('KeyR')&&S.defaultReset!==false)respawn(false);
 S.step?.(C,step);
 if(mode!=='play')return;
 if(up.x*up0x+up.y*up0y+up.z*up0z<.9){ground=false;support=null;air=.11;jumpBuffer=0;wall.set(0,0,0);}
 if(support&&(support.active===false||!enabled(support.g))){support=null;ground=false;}
 if(support){
   const local=p.clone().applyMatrix4(support.inverse||support.inv);support.g.updateWorldMatrix(true,false);p.copy(local.applyMatrix4(support.g.matrixWorld));
 }
 updateWorld(true);
 const k=(...items)=>items.some(x=>keys.has(x));
 const f=flat(),r=right(),axis=f.multiplyScalar((k('KeyW','ArrowUp')?1:0)-(k('KeyS','ArrowDown')?1:0)).addScaledVector(r,(k('KeyD','ArrowRight')?1:0)-(k('KeyA','ArrowLeft')?1:0));if(axis.lengthSq()>1)axis.normalize();
 const vert=v.dot(up),hv=v.clone().addScaledVector(up,-vert),sp=hv.length(),on=cables.filter(Boolean).length,slide=k('ControlLeft','ControlRight','KeyC'),brace=on===2&&k('ShiftLeft','ShiftRight');
 if(ground){const rate=slide?.6:axis.lengthSq()<.001?8.4:sp>12?2.55:1.30;v.addScaledVector(hv,-Math.min(1,step*rate));if(axis.lengthSq()>.001&&(sp<10.3||hv.dot(axis)<9||brace))v.addScaledVector(axis,(brace?39:45)*step);}
 else {v.addScaledVector(axis,step*12.8);v.multiplyScalar(1-step*.072);}
 if(down.has('Space')&&!on&&!slide&&S.spaceJump!==false)jumpBuffer=.105;
 if((down.has('Space')||jumpBuffer>0)&&!on&&(ground||air<.075||wall.lengthSq()>.20)&&S.spaceJump!==false){jumpBuffer=0;v.addScaledVector(up,10.3-v.dot(up));if(!ground&&wall.lengthSq()>.2){v.addScaledVector(wall,11);wall.set(0,0,0);}ground=false;air=.11;sound(188,.067);}
 if(down.has('Space')&&!ground&&!on&&slide&&S.spaceJump!==false){const z=v.dot(up);if(z> -11)v.addScaledVector(up,-11-z);}
 v.addScaledVector(up,-20.3*C.gravityScale*step);
 let str=0;for(let j=0;j<2;j++){const link=cables[j];if(!link)continue;
  if(k('Space')&&S.reel!==false)link.len=Math.max(2.25,link.len-step*12.5);
  if(k('KeyX'))link.len=Math.min(70,link.len+step*13);
  const d=link.a.p.clone().sub(p),len=d.length();if(len<.27||len>91){release(j,false);continue;}
  const stretch=Math.max(0,len-link.len);str+=stretch*.085;d.divideScalar(len);
  if(stretch>0&&!C.dragLines){const f=brace?(ground?6.4:13):on>1?20:31,force=clamp(stretch*f-v.dot(d)*(brace?1.05:3.12),0,115);v.addScaledVector(d,force*step);if(brace&&ground&&v.dot(up)>1.13)v.addScaledVector(up,1.13-v.dot(up));}
  if(Math.floor(time*120)%8===0){if(occluded(p,link.a.p))link.ob+=step*8;else link.ob=0;if(link.ob>.13){release(j,false);say('LINE BLOCKED',.45);}}
 }
 charge=on===2?(brace?clamp(charge+step*(.045+Math.min(.95,str)),0,1):Math.max(0,Math.max(str*.30,charge-step*.8))):Math.max(0,charge-step*1.15);
 v.clampLength(0,55);prior.copy(p);p.addScaledVector(v,step);collide();
 if(p.y<-52||Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))>300){if(S.autoRescue!==false)respawn();else if(!S.after)S.lose&&S.lose(C);}
 S.after?.(C,step);
 if(ground&&v.length()>3.4&&time>musicWait){musicWait=time+.30;sound(106,.038);}
 down.clear();click[0]=click[1]=false;
}
function chain(mesh,a,b,width){const d=b.clone().sub(a);mesh.position.copy(a).lerp(b,.5);mesh.scale.set(width,Math.max(.003,d.length()),width);mesh.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());}
function animateChar(step){
 const orient=V().crossVectors(up,flat()).normalize(),matrix=new T.Matrix4().makeBasis(orient,up,flat());char.root.quaternion.setFromRotationMatrix(matrix);char.root.position.copy(p);
 const sp=v.clone().addScaledVector(up,-v.dot(up)).length(),ease=1-Math.exp(-step*18);
 poseGround=LERP(poseGround,ground?1:0,ease);poseSpeed=LERP(poseSpeed,sp,ease);poseFall=LERP(poseFall,v.dot(up),ease);
 footPhase+=step*poseSpeed*2.15;
 const stride=Math.min(.87,poseSpeed*.082);
 const rot=V().crossVectors(up,flat()),forward=flat();let dest=sp>1?Math.atan2(v.dot(rot),v.dot(forward)):0;
 if(cables.some(Boolean)){const d=cables.find(Boolean).a.p.clone().sub(p);dest=Math.atan2(d.dot(rot),d.dot(forward));}
 const d=dest-visualTurn;visualTurn+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,step*9.9);
 char.waist.rotation.y=visualTurn;char.waist.position.y=LERP(.015,Math.sin(footPhase*2)*stride*.045-feedback*.075,poseGround);
 char.body.rotation.x=LERP(clamp(.14-poseFall*.016,-.38,.32),Math.min(.30,poseSpeed*.028)-charge*.61+feedback*.12,poseGround);
 char.body.rotation.y=Math.cos(footPhase)*stride*.17*poseGround;char.waist.rotation.z=Math.sin(footPhase)*stride*.047*poseGround;
 char.drop.rotation.x=.18+Math.min(1.06,poseSpeed*.039)+Math.sin(worldTime*7.5)*.15;char.head.rotation.x=-.53*char.body.rotation.x;char.head.rotation.y=-char.body.rotation.y*.66;
 char.root.updateMatrixWorld(true);
 const q=char.body.getWorldQuaternion(new T.Quaternion()).invert();
 for(let j=0;j<2;j++){const ph=footPhase+j*Math.PI,fast=stride,s=j===0?1:-1,[ar,el]=char.limbs[j],[leg,k,boot]=char.legs[j];leg.rotation.x=LERP(-.52+j*.29,Math.sin(ph)*fast,poseGround);k.rotation.x=LERP(.48-j*.18,Math.max(0,-Math.sin(ph))*.99*fast+.07,poseGround);boot.rotation.x=-leg.rotation.x*.45-k.rotation.x*.22;
 ar.rotation.set(LERP(-.43,-Math.sin(ph)*fast,poseGround),0,s*LERP(.59,.15,poseGround));el.rotation.x=LERP(-.58,-.40,poseGround);if(cables[j]){ar.quaternion.setFromUnitVectors(V(0,-1,0),cables[j].a.p.clone().sub(ar.getWorldPosition(V())).normalize().applyQuaternion(q));el.rotation.x=-.11;}
 }
 char.root.updateMatrixWorld(true);
}
const lastShade=V(9999,9999,9999);
function cameraFrame(step){
 if(mode==='menu'){
  const count=islands.length,focus=count>0?islands[Math.min(1,count-1)].g.position.clone().lerp(islands[0].g.position,.58):V();
  if(S.menuFocus)focus.copy(V(...S.menuFocus));focus.y+=5;
  const a=.70+Math.sin(worldTime*.16)*.16,dist=S.menuDistance??55;
  camera.position.copy(focus).add(V(-Math.sin(a)*dist,23,-Math.cos(a)*dist));camera.up.set(0,1,0);camera.lookAt(focus);camera.fov=54;camera.updateProjectionMatrix();return;
 }
 const d=dir(),r=right(),target=p.clone().addScaledVector(up,.59),a=1-Math.exp(-Math.max(.002,step)*(opts.calm?11:12.5));
 const at=target.clone().addScaledVector(d,8.15).addScaledVector(r,.67).addScaledVector(v,opts.calm?0:.038);
 const eye=target.clone().addScaledVector(d,-(6.6+Math.min(3.9,v.length()*.11)+charge*1.10)).addScaledVector(up,2.82-(opts.calm?0:feedback*.18)).addScaledVector(r,.86);
 let min=1;for(const o of solids)if(o.active&&enabled(o.g))min=Math.min(min,trace(target,eye,o,.17));if(min<1)eye.lerp(target,Math.max(0,1-min+.06));
 const floor=up.y>.85?floorAt(eye.x,eye.z):-Infinity;if(Number.isFinite(floor)&&p.y>=floor-.5)eye.y=Math.max(floor+.21,eye.y);
 if(!camReady){cam.copy(eye);look.copy(at);camReady=true;}cam.lerp(eye,a);look.lerp(at,a);
 min=1;for(const o of solids)if(o.active&&enabled(o.g))min=Math.min(min,trace(target,cam,o,.12));if(min<1)cam.lerp(target,Math.max(0,1-min+.04));
 camera.position.copy(cam);camera.up.lerp(up,a*.85).normalize();if(camera.up.lengthSq()<.2)camera.up.copy(up);camera.lookAt(look);
 if(!opts.calm&&cables.some(Boolean))camera.rotateZ(clamp(v.dot(r)*-.00185,-.060,.06));camera.fov=LERP(camera.fov,opts.calm?63:63+Math.min(12,v.length()*.29),a*.56);camera.updateProjectionMatrix();
}
function visual(step){
 cameraFrame(step);scene.getObjectByName('sky').position.copy(camera.position);cloud.position.x=Math.sin(worldTime*.052)*4.2;
 char.root.visible=mode!=='menu'&&camera.position.distanceToSquared(p)>3;
 if(char.root.visible)animateChar(step);
 if(mode==='play'&&S.grapple!==false)aim=choose();
 for(let j=0;j<2;j++){const a=cables[j],m=tipMarkers[j];m.visible=mode==='play'&&!!aim[j]&&!a&&S.grapple!==false;
 if(m.visible){m.position.copy(aim[j].p);m.quaternion.copy(camera.quaternion);}
 for(const n of wires[j])n.visible=!!a&&mode!=='menu';if(!a||mode==='menu')continue;
 const f=char.hands[j].getWorldPosition(V()),t=a.a.p,mid=f.clone().lerp(t,.5);mid.addScaledVector(up,-Math.max(0,a.len-f.distanceTo(t))*.24);mid.x+=opts.calm?0:Math.sin(worldTime*55+j)*charge*.08;
 if(occluded(f,mid)||occluded(mid,t)){for(const n of wires[j])n.visible=false;continue;}
 chain(wires[j][0],f,mid,.030+charge*.009);chain(wires[j][1],mid,t,.030+charge*.009);
 }
 for(let j=0;j<pool.length;j++){const n=pool[j];if(n.life>0){n.life-=step;n.p.addScaledVector(n.v,step);n.v.y-=step*8;dummy.position.copy(n.p);dummy.scale.setScalar(Math.min(1,n.life*4));dummy.rotation.set(n.p.y,n.p.z,0);decor.setColorAt(j,n.c);}else{dummy.position.set(0,-380,0);dummy.scale.setScalar(.001);}dummy.updateMatrix();decor.setMatrixAt(j,dummy.matrix);}decor.instanceMatrix.needsUpdate=true;if(decor.instanceColor)decor.instanceColor.needsUpdate=true;
 if(opts.shade&&(frameCount%13===0||lastShade.distanceToSquared(p)>10)){const g=mode==='menu'?V(0,4,8):p;sun.target.position.copy(g);sun.position.copy(g).add(V(-44,72,-29));sun.shadow.needsUpdate=true;lastShade.copy(g);}
 if(mode!=='menu')drawHUD();
 rend.render(scene,camera);frameCount++;
}
function put(id,text){const node=$(id);if(node.textContent!==text)node.textContent=text;}
function drawHUD(){
 put('statLabel',String(statLabel??'PROGRESS'));put('stat',String(statValue??'0'));put('objective',String(objective??''));
 const timeFloor=Math.floor(time);put('clock',String(Math.floor(timeFloor/60)).padStart(2,'0')+':'+String(timeFloor%60).padStart(2,'0'));
 put('speed',String(Math.round(v.length())).padStart(2,'0'));$('cross').classList.toggle('active',aim.some(Boolean));$('leftLine').classList.toggle('on',!!cables[0]);$('rightLine').classList.toggle('on',!!cables[1]);$('cableUI').classList.toggle('hidden',S.grapple===false);
 $('leftLine').classList.toggle('ready',!!aim[0]&&!cables[0]);$('rightLine').classList.toggle('ready',!!aim[1]&&!cables[1]);
 $('tensionBar').style.setProperty('--fill',charge.toFixed(3));$('tensionBar').classList.toggle('shown',cables.every(Boolean));
 $('flightTip').classList.toggle('hidden',mode!=='play'||time>13||!brief[1]);
 $('speedTrack').style.setProperty('--fill',clamp(v.length()/55,0,1).toFixed(3));
 $('notice').classList.toggle('hidden',!notice||noticeUntil<=time);put('notice',notice);
 $('wind').style.opacity=opts.calm?'0':String(clamp((v.length()-22)/39,0,.60)*(.70+Math.sin(worldTime*21)*.22));
 if(!goalPoint||mode!=='play')$('target').classList.add('hidden');
 else {const q=goalPoint.clone().project(camera),d=goalPoint.clone().sub(camera.position).dot(camera.getWorldDirection(V())),dist=goalPoint.distanceTo(p);const x=d>0?clamp((.5+q.x*.50)*innerWidth,84,innerWidth-84):(.5+.36*(goalPoint.clone().sub(p).dot(right())>0?1:-1))*innerWidth,y=clamp((.5-q.y*.5)*innerHeight,innerHeight*.232,innerHeight*.728);
 $('target').classList.remove('hidden');$('target').style.left=x+'px';$('target').style.top=y+'px';put('target',(d>0?'':'↶ ')+goalLabel+' '+Math.ceil(dist)+' M');}
}
function clearInput(){keys.clear();drag=null;jumpBuffer=0;down.clear();for(let i=0;i<2;i++){mouse[i]=click[i]=false;pending[i]=!!cables[i];}}
function panel(which,html){whichDialog=which;$('card').innerHTML=html;$('overlay').classList.remove('hidden');$('card').querySelector('button')?.focus({preventScroll:true});}
function hide(){whichDialog='';$('overlay').classList.add('hidden');}
function unlock(){if(document.pointerLockElement)document.exitPointerLock();}
function capture(){if(document.pointerLockElement||!rend.domElement.requestPointerLock)return;try{const request=rend.domElement.requestPointerLock();if(request?.catch)request.catch(()=>{});}catch{}}
function home(){mode='menu';refreshBrief();clearInput();unlock();hide();$('menu').classList.remove('hidden');$('hud').classList.add('hidden');createWorld();}
function start(doCapture){clearInput();mode='play';$('menu').classList.add('hidden');$('hud').classList.remove('hidden');hide();createWorld();startAudio();if(doCapture)capture();S.start?.(C);$('guideKey').textContent=brief[0];$('guideTip').textContent=brief[1];armed=false;acc=0;pending[0]=pending[1]=false;}
function pause(){if(mode!=='play')return;mode='pause';clearInput();unlock();panel('pause','<span class="label">FLIGHT ARCADE</span><h2>Paused</h2><div class="menu"><button id="resume">Resume</button><button id="pauseGuide">How to play</button><button id="pauseSettings">Settings</button><button id="restart">Restart</button><button id="backHome">Main menu</button></div>');$('resume').onclick=()=>{mode='play';hide();capture();};$('pauseGuide').onclick=help;$('pauseSettings').onclick=options;$('restart').onclick=()=>start(true);$('backHome').onclick=home;}
function returnPanel(){if(mode==='pause'){mode='play';pause();}else hide();}
function help(){panel('help','<span class="label">FIELD MANUAL</span><h2>How to play</h2><div id="helptext"></div><p><kbd>WASD</kbd> steer · <kbd>SPACE</kbd> jump'+(S.grapple!==false?' or reel · Hold either mouse button to grapple. Release to coast. Hold both, brace with Shift, then release for a boost.':'')+'<br><kbd>R</kbd> checkpoint · <kbd>ESC</kbd> pause<br>Mouse to look. If pointer lock is disabled, middle-button drag to look.</p><button id="return">Back</button>');const c=S.controls;if(Array.isArray(c)){const ul=document.createElement('ul');for(const item of c){const li=document.createElement('li');li.textContent=typeof item==='string'?item:Array.isArray(item)?item.join(' · '):Object.values(item).join(' · ');ul.append(li);}$('helptext').append(ul);}else $('helptext').textContent=c||S.goal||S.tagline||'';$('return').onclick=returnPanel;}
function options(){panel('settings','<span class="label">FLIGHT DECK</span><h2>Settings</h2><p><label>Render scale <select id="quality"><option value="1">100%</option><option value="0.8">80%</option><option value="0.62">62%</option></select></label></p><p><label><input type="checkbox" id="shadeopt"> Shadows</label></p><p><label><input type="checkbox" id="motionopt"> Reduced camera motion</label></p><p><label><input type="checkbox" id="muteopt"> Mute audio</label></p><p><label>Mouse sensitivity <input id="senseopt" type="range" min=".45" max="1.9" step=".05"></label></p><button id="return">Back</button>');$('quality').value=String(opts.scale);$('shadeopt').checked=opts.shade;$('motionopt').checked=opts.calm;$('muteopt').checked=opts.mute;$('senseopt').value=opts.sens;for(const id of ['quality','shadeopt','motionopt','muteopt','senseopt'])$(id).onchange=()=>{opts={scale:+$('quality').value,shade:$('shadeopt').checked,calm:$('motionopt').checked,mute:$('muteopt').checked,sens:+$('senseopt').value};if(volume)volume.gain.value=opts.mute?0:.20;try{localStorage.setItem('flight.arcade.01',JSON.stringify(opts));}catch{}resize();};$('return').onclick=returnPanel;}
$('play').onclick=()=>start(true);$('guide').onclick=help;$('settings').onclick=options;
addEventListener('keydown',e=>{if(e.code==='Escape'){if(mode==='play')pause();else if(mode==='pause'&&whichDialog==='pause')$('resume')?.click();else if(whichDialog==='help'||whichDialog==='settings')returnPanel();return;}if(mode!=='play'||e.metaKey)return;if(['Tab','F5','F11','F12'].includes(e.code))return;if(!e.ctrlKey||!['KeyR','KeyW','KeyT','KeyL','KeyN'].includes(e.code))e.preventDefault();if(!keys.has(e.code))down.add(e.code);keys.add(e.code);});
addEventListener('keyup',e=>keys.delete(e.code));
rend.domElement.addEventListener('mousedown',e=>{if(mode!=='play')return;e.preventDefault();startAudio();if(e.button===1){drag=[e.clientX,e.clientY];return;}if(!lock)capture();if(e.button!==0&&e.button!==2)return;lookBlock=performance.now()+24;const j=e.button===0?0:1;mouse[j]=click[j]=true;});
addEventListener('mouseup',e=>{if(e.button===1)drag=null;const j=e.button===0?0:e.button===2?1:-1;if(j<0)return;mouse[j]=false;if(mode==='play'){release(j);pending[j]=false;}});
rend.domElement.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('pointerlockchange',()=>{const was=lock;lock=document.pointerLockElement===rend.domElement;if(lock)lookBlock=performance.now()+110;else if(was&&mode==='play')pause();});
document.addEventListener('mousemove',e=>{if(mode!=='play')return;let dx=0,dy=0;if(lock){if(e.isTrusted&&(performance.now()<lookBlock||Math.abs(e.movementX)>185||Math.abs(e.movementY)>155))return;dx=e.movementX;dy=e.movementY;}else if(drag){dx=e.clientX-drag[0];dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];}yaw-=dx*.0025*opts.sens;pitch=clamp(pitch-dy*.00245*opts.sens,-1.10,1.10);});
window.addEventListener('blur',()=>{if(mode==='play')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause();});
const tup=q=>q.toArray().map(x=>Math.round(x*1000)/1000);
window.__flight=Object.freeze({read:()=>({id:S.id,mode,t:time,p:tup(p),v:tup(v),up:tup(up),ground,yaw,pitch,charge,history:{...history},cables:cables.map(x=>x?.a.name||null),aim:aim.map(a=>a?.name||null),statLabel,statValue,objective,notice,target:goalPoint?tup(goalPoint):null,spawn:tup(spawn),result:summary,custom:C.data.qa?JSON.parse(JSON.stringify(C.data.qa)):null,draws:rend.info.render.calls,triangles:rend.info.render.triangles})});
home();let last=performance.now(),nextPauseFrame=0;
function loop(now){requestAnimationFrame(loop);const step=clamp((now-last)/1000,0,.094);last=now;if(mode==='play'){worldTime+=step;acc+=step;while(acc>=DT&&mode==='play'){physics(DT);acc-=DT;}}else if(mode==='menu'){worldTime+=step;}if(mode!=='pause'||now>=nextPauseFrame){visual(mode==='pause'?0:step);nextPauseFrame=now+125;}}
requestAnimationFrame(loop);
}
