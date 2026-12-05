/* DOUBLE TROUBLE: elastic two-pilot expedition. CPU co-pilot or local two-player. */
(() => {
const MINT=0x86dbbb, RED=0xe4815b, DUSK=0x446b62, BONE=0xf4dfb2, METAL=0x40656b, IRON=0x304a49, WOOD=0x885e49, FLAG=0xdec382;
const TAU=Math.PI*2,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const labels=['Catch the slip','Tandem test','Canopy bridge','Summit beacon'];
function g(C,p,x=0,y=0,z=0){const a=new C.T.Group();a.position.set(x,y,z);(p||C.scene).add(a);return a;}
function b(C,p,x,y,z,sx,sy,sz,c){return C.box(p,[x,y,z],[sx,sy,sz],c)}
function rod(C,p,a,b,rad,c,sides=7){const d=b.clone().sub(a),o=C.mesh(p,new C.T.CylinderGeometry(rad,rad,d.length(),sides),c,...a.clone().lerp(b,.5).toArray());o.quaternion.setFromUnitVectors(C.V(0,1,0),d.normalize());return o}
function beacon(C,p,ge,hex,x,y,z,glow=.3){const o=C.mesh(p,ge,hex,x,y,z);if(o.material&&o.material.emissive){o.material=o.material.clone();o.material.emissive.setHex(hex);o.material.emissiveIntensity=glow;}return o}
function flag(C,p,x,y,z,col){
 const o=g(C,p,x,y,z); b(C,o,0,0,0,.09,1.22,.09,IRON);for(let k=0;k<5;k++)b(C,o,.14+k*.19,.38,0,.208,.49-.029*k,.039,k%2===0?col:BONE);
 return o;
}
function print(C,p,x,y,z,text,w,col=IRON){const c=document.createElement('canvas');c.width=480;c.height=96;const d=c.getContext('2d');d.fillStyle='#304a49';d.fillRect(0,0,480,96);d.strokeStyle='#cdc59b';d.lineWidth=3;d.strokeRect(8,7,464,82);d.fillStyle='#fff9dd';d.font='900 39px Arial';d.textAlign='center';d.textBaseline='middle';d.fillText(text,240,49,450);const tex=new C.T.CanvasTexture(c);const mat=new C.T.MeshBasicMaterial({map:tex,side:C.T.DoubleSide});const a=new C.T.Mesh(new C.T.PlaneGeometry(w,w*.2),mat);a.position.set(x,y,z);a.rotation.y=Math.PI;p.add(a);return a;}
function gantry(C,p,x,z,span,h,label,y=0){
 const a=g(C,p,x,y,z), V=C.V;
 for(const d of [-1,1]){
   const xx=d*span*.5;b(C,a,xx,h*.5,0,.35,h,.44,WOOD);
   b(C,a,xx,.53,0,.79,1.06,.76,0xab997a);
   b(C,a,xx,h-.26,0,.74,.62,.75,DUSK);
   rod(C,a,V(xx,h-2.7,0),V(xx-d*2.18,h-.35,0),.12,IRON);
   C.anchor(V(xx,h-.09,-.32),label,a);
 }
 b(C,a,0,h,0,span+.7,.37,.55,WOOD);
 for(let i=-span*.5;i<span*.5;i+=1.27)b(C,a,i,h+.24,0,.31,.16,.68,FLAG);
 print(C,a,0,h-.67,-.32,label,Math.min(span*.75,6.2));return a;
}
function plant(C,p,x,y,z,k){const T=C.T,V=C.V;
 rod(C,p,V(x,y,z),V(x+.3,y+2.4+k*.5,z+.17),.21,WOOD,6);
 for(let q=0;q<7;q++){
   let a=q*TAU/7+k,px=x+Math.cos(a)*(q<5?.86:.22),pz=z+Math.sin(a)*(q<5?.83:.22),h=y+2.35+k*.48+(q>4?1.02:0);
   C.mesh(p,new T.IcosahedronGeometry(.95,0),[0x839560,0x91a872,0x65916d][q%3],px,h,pz).scale.set(1.13,1.06,1.25);
 }
}
function viaduct(C,p,z,span,y){
 for(const d of [-1,1]){b(C,p,d*(span/2+.72),y+2.65,z,1.32,5.3,2.52,0xc5a881);
   C.solid(p,d*(span/2+.72),y+2.65,z,1.32,5.3,2.52);}
 for(let q=0;q<=12;q++){const a=Math.PI*q/12,x=Math.cos(a)*span/2,y2=y+3.45+Math.sin(a)*2.33;
   b(C,p,x,y2,z,.76,.48,2.61,q%2?0xe6cca3:0xc6ad86).rotation.z=a-Math.PI/2;}
 b(C,p,0,y+6.34,z,span+3.52,1.10,2.89,BONE);C.solid(p,0,y+6.34,z,span+3.52,1.10,2.89);
 print(C,p,0,y+6.55,z-1.46,'NORTH SPAN',5.4);
 C.anchor(C.V(-span*.54,y+6.93,z-.12),'Viaduct west',p);C.anchor(C.V(span*.54,y+6.93,z-.12),'Viaduct east',p);
}
function partner(C){
 const o=g(C,C.scene);const T=C.T;
 const torso=C.mesh(o,new T.IcosahedronGeometry(.55,1),MINT,0,.14,-.07);torso.scale.set(.93,1.18,.70);
 C.mesh(o,new T.SphereGeometry(.30,12,8),BONE,0,.64,0);
 C.mesh(o,new T.BoxGeometry(.43,.15,.16),IRON,0,.67,.22);C.mesh(o,new T.BoxGeometry(.29,.11,.07),0x8eccc0,0,.67,.31);
 C.mesh(o,new T.BoxGeometry(.42,.47,.29),DUSK,0,.17,-.33);
 C.mesh(o,new T.CylinderGeometry(.076,.076,.48,6),FLAG,.09,.18,-.49).rotation.z=.21;
 const legs=[],arms=[];
 for(const s of [-1,1]){
   const l=g(C,o,s*.225,-.17,0);C.mesh(l,new T.IcosahedronGeometry(.205,0),METAL,0,-.23,0).scale.set(.66,1.51,.77);C.mesh(l,new T.BoxGeometry(.24,.19,.36),IRON,0,-.55,.06);legs.push(l);
   const aa=g(C,o,s*.48,.26,0);C.mesh(aa,new T.IcosahedronGeometry(.183,0),BONE,0,-.16,0).scale.set(.8,1.45,.76);C.mesh(aa,new T.CylinderGeometry(.102,.102,.24,7),MINT,0,-.39,0);arms.push(aa);
 }
 const diamond=beacon(C,o,new T.OctahedronGeometry(.20),MINT,0,1.48,0,.68);
 return {o,legs,arms,diamond,p:C.V(),v:C.V(),link:null,on:false};
}
function pad(C,P,p,x,y,z,which) {
 const T=C.T,col=which===0?RED:MINT;const pos=C.V(x,y,z);
 const d=g(C,p,x,y,z);C.mesh(d,new T.CylinderGeometry(2.2,2.3,.18,22),IRON,0,-.091,0);
 const rim=beacon(C,d,new T.TorusGeometry(2.09,.111,6,40),col,0,.07,0,.3);rim.rotation.x=Math.PI/2;
 C.mesh(d,new T.CircleGeometry(1.82,30),which===0?0x946453:0x4c8a7b,0,.006,0).rotation.x=-Math.PI/2;
 for(const v of [-1,1]){const r=b(C,d,0,.013,v*.33,1.0,.026,.18,BONE);r.rotation.y=which!==0?Math.PI/2:0;}
 const bb=g(C,d,0,1.25,-1.85);
 print(C,bb,0,0,0,which===0?'01 · YOU':'02 · FINCH',2.88);
 for(const s of [-1,1])b(C,d,s*1.28,.52,-1.83,.08,1.12,.08,WOOD);
 return {d,pos:p.localToWorld(pos),col,rim,which};
}
function batchBuildings(C,root,exclude=[]){
 const T=C.T,keep=new Set([...exclude,...(C.anchors||[]).map(a=>a.marker)]),objects=root.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!keep.has(o)&&o.material?.color&&!o.material.vertexColors&&!o.material.map&&o.geometry.attributes.normal);
 if(objects.length<15)return;
 const positions=[],normals=[],colors=[],nm=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3();
 for(const o of objects){
   o.updateMatrix();nm.getNormalMatrix(o.matrix);const g=o.geometry,pp=g.attributes.position,nn=g.attributes.normal,ii=g.index,col=o.material.color;
   const len=ii?ii.count:pp.count;
   for(let k=0;k<len;k++){const j=ii?ii.getX(k):k;p.fromBufferAttribute(pp,j).applyMatrix4(o.matrix);n.fromBufferAttribute(nn,j).applyNormalMatrix(nm);
     positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);colors.push(col.r,col.g,col.b);}
   root.remove(o);
 }
 const geom=new T.BufferGeometry();for(const [key,v] of [['position',positions],['normal',normals],['color',colors]])geom.setAttribute(key,new T.Float32BufferAttribute(v,3));
 geom.computeBoundingSphere();const m=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide}));m.castShadow=m.receiveShadow=true;root.add(m);
}

function build(C){
 const T=C.T,V=C.V,D=C.data;D.pads=[];D.flags=[];D.posts=[];
 const levels=[
 {x:0,y:0,z:0,rx:18,rz:18,n:'SOUTH TRAILHEAD',gate:3,az:10.8,roof:0x916754},
 {x:-2,y:2.8,z:39,rx:16,rz:17,n:'TANDEM STATION',gate:2,az:9.4,roof:0x47766f},
 {x:2,y:6,z:75,rx:16.5,rz:16,n:'CANOPY BRIDGE',gate:2,az:8.4,roof:0x95694e},
 {x:0,y:9.2,z:110,rx:17,rz:16,n:'SUMMIT LANTERN',gate:1,az:10.3,roof:0x4d6965}
 ];
 D.levels=levels;
 for(const [i,L] of levels.entries()){
  const p=C.island({...L,theme:{grass:0x8fa775,stone:0xb0a286}});L.group=p;p.updateMatrixWorld(true);
  for(let z=-13;z<=13;z+=1.05){
    b(C,p,0,.046,z,6.6,.08,.91,z%2<0?0xc3af82:0xcbbb90);
    for(const s of [-1,1])if(i===1||Math.abs(z)>6)b(C,p,s*3.25,.13,z,.38,.18,1.02,0xd6bd93);
  }
  gantry(C,p,0,-10.6,8.4,7.15+i*.58,L.n);
  gantry(C,p,0,L.az,8.6,8.3+i*.29,'TETHER BRIDGE');
  if(i<3){
   b(C,p,0,.096,11.45,6.10,.10,4.95,DUSK);
   for(const d of [-1,1])for(let j=0;j<3;j++){const r=b(C,p,d*(1.28+j*.39),.158,10.28+j*1.14,1.91,.04,.175,j===1?FLAG:BONE);r.rotation.y=d*.31;}
   for(const d of [-1,1]){b(C,p,d*3.06,.168,11.45,.12,.06,4.94,FLAG);rod(C,p,V(d*3.10,.15,9.2),V(d*3.10,1.19,9.2),.06,IRON);}
   const sign=print(C,p,-4.25,1.27,9.18,'E · TANDEM LAUNCH',2.85);sign.castShadow=false;
  }
  if(i===2)viaduct(C,p,2,8.1,0);
  C.house(p,i%2?-9.35:9.25,-5.6,5.3,7.6,4.5+i*.42,0xe0c9a0,L.roof);
  C.tower(p,i%2?8.7:-9.5,5.95,11+i*.9,2.2,0xc4ab83);
  C.anchor(V(i%2?8.7:-9.5,12.2+i*.9,5.85),'Trail watch',p);
  for(const [x,z,j] of [[-10.3,-6.9,1],[9,7.6,2],[-8.7,8.9,0],[10.8,-1.2,1],[-6.75,3,0]])plant(C,p,x,0,z,j);
  for(const s of [-1,1])D.flags.push(flag(C,p,s*5.3,3,-12.75,s>0?MINT:RED));
  if(i>0){
   const F=pad(C,D,p,-3.3,.10,6,0),S=pad(C,D,p,3.3,.10,6,1);
   D.pads.push({left:F,right:S,level:i,progress:0});
  }
 }
 const bridgeSite=C.island({x:-27,y:-2.2,z:59,rx:7.9,rz:10.1,theme:{grass:0x8fa775,stone:0xb0a286}});
 gantry(C,bridgeSite,0,-1,5,14,'HIGH PULLEY');plant(C,bridgeSite,-3,0,2,0);
 const summit=D.levels[3].group;
 const cap=g(C,summit,0,0,10.9);
 const top=C.mesh(cap,new T.ConeGeometry(3.5,3.2,7),0x396b65,0,12.1,0);top.rotation.y=.49;
 C.mesh(cap,new T.CylinderGeometry(2.64,2.95,.43,7),BONE,0,10.29,0);
 for(let i=0;i<6;i++){const a=i*TAU/6;rod(C,cap,V(Math.cos(a)*2.24,0,Math.sin(a)*2.24),V(Math.cos(a)*2.24,10.35,Math.sin(a)*2.24),.14,WOOD);}
 D.lamp=beacon(C,cap,new T.OctahedronGeometry(1.66),FLAG,0,9.10,0,.17);
 C.anchor(V(0,13.75,10.90),'Beacon cap',summit);
 const trail=D.levels[0].group;
 const head=V(4.25,3.8,19.25);
 rod(C,trail,V(4.25,.1,14.36),V(4.25,3.8,14.36),.21,WOOD,8);
 rod(C,trail,V(4.25,1.85,14.36),head,.13,IRON);
 rod(C,trail,V(4.25,3.8,14.36),head,.16,WOOD,8);
 C.mesh(trail,new T.TorusGeometry(.41,.092,7,16),FLAG,head.x,head.y,head.z).rotation.y=Math.PI/2;
 D.belayHead=head;C.setSpawn(V(0,1,4.6));
 D.mate=partner(C);
 const lineMat=new T.CylinderGeometry(.084,.084,1,7);
 D.rope=Array.from({length:6},(_,i)=>C.mesh(C.scene,lineMat,i%3===0?FLAG:DUSK,0,0,0));
 D.hook=C.mesh(C.scene,new T.CylinderGeometry(.045,.045,1,5),MINT,0,0,0);D.hook.visible=false;
 for(const n of levels)batchBuildings(C,n.group);batchBuildings(C,bridgeSite);
}
function start(C){
 const D=C.data;D.stage=0;D.pending=0;D.elapsed=0;D.taut=0;D.rescue=0;D.local=false;D.cool=0;D.crosses=0;D.catches=0;D.combo=0;D.lastGround=(C.p?.clone()||C.V(0,1,0)).y;D.wall=0;
 D.belay=0;D.mate.p.set(4.3,-3.4,19.43);D.mate.v.set(0,0,0);D.mate.o.position.copy(D.mate.p);D.mate.link=null;
 D.check=C.V(0,1,4.6);
 C.say('FINCH SLIPPED · E TO CATCH');
}
function capture(C){
 const D=C.data, m=D.mate,dir=C.p.clone().sub(m.p);
 if (D.cool>0)return;
 if(D.stage===0&&dir.length()<=20){
   m.v.addScaledVector(dir.normalize(),10.2);m.v.y=Math.max(m.v.y,11.7);D.rescue=.78;D.belay=.74;D.cool=.68;D.stage=1;D.catches++;
   C.fx(m.p,MINT,27);C.sound(344,.25);C.say('GOOD CATCH  /  FIRST TANDEM TEST');return;
 }
 const launch=D.levels[D.stage-1],cross=D.levels[D.stage];
 if(launch&&cross&&C.ground&&Math.abs(C.p.x-launch.x)<3.65&&C.p.z-launch.z>8.8&&C.p.z-launch.z<14.7&&Math.abs(C.p.y-launch.y)<2.0&&Math.abs(m.p.y-C.p.y)<7&&dir.length()<19){
   const toward=C.V(cross.x-C.p.x,0,cross.z+1-C.p.z).normalize();
   C.v.copy(toward.clone().multiplyScalar(23.8));C.v.y=14.8;
   m.v.addScaledVector(toward,12.25);m.v.y=Math.max(7.3,m.v.y);
   D.cool=1.32;D.rescue=.53;D.crosses++;C.fx(C.p,FLAG,33);C.sound(247,.28);C.say('TANDEM LAUNCH · GRAPPLE TO STEER');return;
 }
 if(C.p.y<m.p.y-3.7&&dir.length()<23){
   C.v.addScaledVector(dir.normalize(),-11.35);C.v.y=Math.max(10.4,C.v.y+12);D.rescue=.85;D.cool=2.3;
   C.fx(C.p,FLAG,22);C.sound(398,.15);C.say('FINCH HOLDS THE LINE');
 }else if(m.p.y<C.p.y-3.7&&dir.length()<23){
   m.v.addScaledVector(dir.normalize(),12);m.v.y=Math.max(9,m.v.y+9);D.rescue=.64;D.cool=2.6;
   C.fx(m.p,MINT,20);C.sound(324,.16);C.say('CO-PILOT RECOVERED');
 }else if(D.taut>.28&&dir.length()>11.5&&D.cool<=0){
   const along=C.flat();C.v.addScaledVector(along,10.7);C.v.y=Math.max(5.2,C.v.y+3.9);
   m.v.addScaledVector(along,8.3);m.v.y=Math.max(4.9,m.v.y+3.8);D.crosses++;D.cool=2.9;
   C.fx(C.p,FLAG,28);C.sound(194,.21);C.say('TANDEM RELEASE');
 }
}
function line(O,a,b,C){const d=b.clone().sub(a);O.position.copy(a).lerp(b,.5);O.scale.y=Math.max(.02,d.length());if(d.lengthSq()>.0001)O.quaternion.setFromUnitVectors(C.V(0,1,0),d.normalize());}
function surface(C,m){
 let y=-Infinity;for(const L of C.data.levels){if(((m.p.x-L.x)/L.rx)**2+((m.p.z-L.z)/L.rz)**2<.82)y=Math.max(y,L.y);}return y;
}
function partnerStep(C,D,dt){
 const m=D.mate;
 if(C.tap('KeyP')){D.local=!D.local;m.link=null;C.say(D.local?'LOCAL PILOT · I J K L / U / O':'FINCH AI TAKES OVER');C.sound(415,.14);}
 if(D.stage===0){m.p.y=-3.4+Math.sin(C.t*2.35)*.19;m.p.x=4.3+Math.sin(C.t*1.9)*.30;m.p.z=19.43+Math.sin(C.t*1.25)*.45;m.v.set(0,0,0);return;}
 if(D.belay>0&&m.p.y<1.14){m.p.y=Math.min(1.14,m.p.y+dt*10.9);m.v.set(0,10.9,0);return;}
 const pad=D.pads[Math.min(D.stage-1,2)],L=D.levels[Math.min(D.stage,3)],prev=D.levels[Math.min(D.stage-1,2)];
 const a=pad.right.pos;const cp=C.p;const d=m.p.distanceTo(cp);
 if(D.local){
   const cx=(C.keys.has('KeyJ')?1:0)-(C.keys.has('KeyL')?1:0),cz=(C.keys.has('KeyI')?1:0)-(C.keys.has('KeyK')?1:0);
   const u=C.V(cx,0,cz);if(u.length()>0)u.normalize();m.v.addScaledVector(u,(m.on?39:16)*dt);
   if(m.on){const kv=Math.max(0,1-dt*3.0);m.v.x*=kv;m.v.z*=kv;}else m.v.multiplyScalar(Math.max(0,1-dt*.13));
   if(C.tap('KeyU')&&m.on)m.v.y=8.9;
   if(C.tap('KeyO')){if(m.link){m.link=null}else{
     const candidates=[...D.levels.flatMap(L=>[-4.1,4.1].flatMap(x=>[C.V(L.x+x,L.y+8.4,L.z-10.6),C.V(L.x+x,L.y+8.7,L.z+L.az)])), C.V(-27,12.5,58)];
     const v=C.V(cx,0,cz);if(v.lengthSq()<.01)v.set(0,0,1);
     const ahead=candidates.filter(p=>p.distanceTo(m.p)<45&&v.dot(p.clone().sub(m.p))>-.75);
     ahead.sort((a,b)=>a.distanceTo(m.p)-b.distanceTo(m.p));
     if(ahead[0])m.link={a:ahead[0],len:Math.max(4,m.p.distanceTo(ahead[0])*.8)};
   }}
   m.v.y-=18*dt;
 }else {
    // AI queues at its own station pad once player nears the same station. It never completes the human pad.
    const finalDist=Math.hypot(cp.x-L.x,cp.z-L.z);
    const canReady=finalDist<13&&cp.y>L.y-2.25;
    const forward=Math.max(0,Math.sign(C.v.z));
    const target=canReady?C.V(a.x,a.y+1,a.z):C.V(cp.x+3.7,cp.y+.28,cp.z-1.4);
    if(!canReady&&m.p.z<prev.z+prev.rz*.65&&cp.z>prev.z+4)target.y=Math.max(prev.y+1,target.y);
    if(!canReady&&cp.y<surface(C,m)-3.3)target.y=surface(C,m)+1;
    if(D.rescue>0)target.y=Math.max(cp.y+.12,target.y);
    const rel=target.sub(m.p),dist=rel.length();
    const desire=rel.normalize().multiplyScalar(Math.min(D.rescue>0?16:12.6,dist*(canReady?3.05:2.05)));
    m.v.lerp(desire,Math.min(1,dt*(D.rescue>0?2.8:4.0)));
    if(!canReady&&d>11&&m.p.z<cp.z){m.v.z+=dt*3.1*forward;}
    const airRise=Math.max(m.p.y,cp.y+2.2),canSwing=forward>0&&(!m.on||Math.abs(cp.y-m.p.y)>2||d>6)&&!canReady;
    if(canSwing&&!m.link){
      const candidates=D.levels.map(n=>C.V(n.x+4.3,n.y+8.5,n.z-10.6)).filter(p=>p.z>m.p.z+.8&&p.y>m.p.y);
      const a=candidates.sort((x,y)=>x.distanceTo(m.p)-y.distanceTo(m.p))[0];
      if(a&&a.distanceTo(m.p)<33)m.link={a,len:m.p.distanceTo(a)*.94};
    } else if(m.link&&!canSwing)m.link=null;
 }
 if(m.link){
   const v=m.link.a.clone().sub(m.p),delta=v.length()-m.link.len;
   if(delta>0)m.v.addScaledVector(v.normalize(),dt*Math.min(27,delta*12.5));
   if(!D.local&&m.link.a.z<m.p.z-.25)m.link=null;
 }
 const f=surface(C,m);const origin=m.p.y;m.on=false;
 m.v.clampLength(0,D.local?34:20);m.p.addScaledVector(m.v,dt);
 if(Number.isFinite(f)&&m.p.y<f+1&&origin>f+.56){m.p.y=f+1;m.v.y=Math.max(0,m.v.y);m.on=true;}
 if(m.p.y<-41||m.p.distanceTo(cp)>75){m.p.copy(D.check).add(C.V(3,0,-1));m.v.set(0,0,0);m.link=null;C.say('FINCH REGROUPED AT CAMP');}
}
function tether(C,D,dt){
 const m=D.mate,p=C.p,delta=p.clone().sub(m.p),dist=delta.length(),stretch=Math.max(0,dist-9.3),a=delta.normalize();
 D.taut=clamp(stretch/8.2,0,1);
 if(D.stage>0&&D.belay<=0&&stretch>0){
    const rel=C.v.clone().sub(m.v).dot(a),f=clamp(stretch*13.2+rel*1.78,0,94);
    const factor=m.on?1.03:1;
    C.v.addScaledVector(a,-dt*f*factor*.47);m.v.addScaledVector(a,dt*f*.56);
    if(dist>23.3&&!m.on&&m.p.y<p.y-4)m.v.y+=dt*6.4;
 }
 const x0=p.clone().add(C.V(0,.22,0)),y0=m.p.clone().add(C.V(0,.23,0)),length=D.rope.length;
 const sag=.74*(1-D.taut)*clamp(dist*.12,0,1);
 function pt(u){let o=x0.clone().lerp(y0,u);o.y-=Math.sin(u*Math.PI)*sag;o.x+=Math.sin(u*TAU+C.t*7)*D.taut*.04*Math.sin(u*Math.PI);return o;}
 if(D.stage===0||D.belay>0){
   const pin=D.belayHead,head=x0.distanceTo(pin),tail=y0.distanceTo(pin),split=head/(head+tail);
   const hoist=(u)=>u<split?x0.clone().lerp(pin,u/split):pin.clone().lerp(y0,(u-split)/(1-split));
   for(let i=0;i<length;i++)line(D.rope[i],hoist(i/length),hoist((i+1)/length),C);
 }else for(let i=0;i<length;i++)line(D.rope[i],pt(i/length),pt((i+1)/length),C);
 const pp=m.p; m.o.position.copy(pp);if(Math.hypot(m.v.x,m.v.z)>.64)m.o.rotation.y=Math.atan2(m.v.x,m.v.z);
 m.o.rotation.z=clamp(-m.v.x*.018,-.35,.35);m.diamond.rotation.y=C.t*2.3;
 for(let i=0;i<2;i++){m.legs[i].rotation.x=Math.sin(C.t*8+i*Math.PI)*(m.on?.64:.24);m.arms[i].rotation.x=m.link?-1.7:Math.sin(C.t*8+(1-i)*Math.PI)*.58;}
 D.hook.visible=!!m.link;if(m.link)line(D.hook,m.p.clone().add(C.V(0,.35,0)),m.link.a,C);
}
function respawn(C){
 const D=C.data;if(D.stage<=0)return;D.mate.p.copy(D.check).add(C.V(3,.09,-.85));D.mate.v.set(0,0,0);D.mate.link=null;D.belay=0;
}
function step(C,dt){
 const D=C.data,p=C.p,m=D.mate;D.qa={stage:D.stage,t:D.elapsed,local:D.local,mate:m.p.toArray(),rope:D.taut,catches:D.catches,boosts:D.crosses,pads:D.pads.map(q=>({left:q.left.pos.toArray(),right:q.right.pos.toArray(),sync:q.progress}))};
 D.elapsed+=dt;D.cool=Math.max(0,D.cool-dt);D.rescue=Math.max(0,D.rescue-dt);D.belay=Math.max(0,D.belay-dt);
 if(C.tap('KeyE'))capture(C);
 partnerStep(C,D,dt);tether(C,D,dt);
 const i=Math.min(2,D.stage-1),pad=D.pads[i];
 for(const [j,q] of D.pads.entries()){
    const isActive=i===j&&D.stage>0;const lit=j<i;
    q.left.rim.material.emissiveIntensity=q.right.rim.material.emissiveIntensity=isActive?(.30+.12*Math.sin(C.t*4.0)):lit?.55:.07;
 }
 D.lamp.rotation.y=C.t*.62;
 for(const [j,f] of D.flags.entries()){for(let i=1;i<6;i++)f.children[i].position.z=Math.sin(C.t*4.4+j*.68+i*.76)*i*.035;}
 if(D.stage===0){C.target(m.p,'FINCH  ·  E TO CATCH');C.hud('TETHER / FINCH','01 / 04','Approach the dangling pilot and press E.');return;}
 if(!pad)return;
 const lp=pad.left.pos,rp=pad.right.pos;
 const left=Math.hypot(lp.x-p.x,lp.z-p.z)<2.04&&Math.abs(lp.y+1-p.y)<1.55;
 const right=Math.hypot(rp.x-m.p.x,rp.z-m.p.z)<2.16&&Math.abs(rp.y+1-m.p.y)<1.65;
 if(left&&right)pad.progress+=dt;else pad.progress=Math.max(0,pad.progress-dt*1.8);
 if(pad.progress>.62){
    C.fx(lp,RED,21);C.fx(rp,MINT,21);C.sound(469+D.stage*81,.19);
    D.check.copy(lp).add(C.V(0,1,-2.4));C.checkpoint(D.check.clone());D.stage++;
    if(D.stage===4){
      D.lamp.material.emissiveIntensity=1.3;C.fx(D.lamp.getWorldPosition(C.V()),FLAG,75);
      C.win('BEACON RELIT','All four tandem trials complete  /  '+Math.floor(D.elapsed)+' seconds  /  '+D.crosses+' tandem boosts');
      return;
    }
    C.say(labels[D.stage].toUpperCase()+' · NEXT DISTRICT');
 }
 const label=(D.local?'LOCAL PAIR':'TETHER / FINCH')+'  '+Math.round(D.taut*100)+'%';
 const departure=D.levels[D.stage-1],atLaunch=departure&&C.ground&&Math.abs(C.p.x-departure.x)<3.65&&C.p.z-departure.z>8.8&&C.p.z-departure.z<14.7;
 C.hud(label,'0'+(i+2)+' / 04',left&&!right?(D.local?'Hold your pad; Finch uses IJKL for the green pad.':'Hold position while Finch reaches the green pad.'):left&&right?'SYNC '+Math.round(clamp(pad.progress/.62,0,1)*100)+'%':atLaunch?'E  /  TANDEM LAUNCH':labels[D.stage]+'  /  stand on your orange pad.');
 C.target(lp,labels[D.stage].toUpperCase());
}
register({id:'double-trouble',title:'Double Trouble',tagline:'Four aerial trials. One elastic lifeline.',goal:'FINCH SLIPPED · PRESS E TO CATCH',controls:['Press E near a dangling partner to rescue them. Use E again with a stretched line for a tandem boost.','Use E on a striped launch deck or grapple to cross the gaps. Stand on orange while your partner reaches green.','Press P for local co-op: Player 2 moves with IJKL, jumps with U, and attaches/releases a hook with O. Press P again for AI Finch.'],emergency:false,sky:0xb9dbcd,horizon:0xe0dbb1,land:0x9bad81,build,start,step,respawn});
})();
