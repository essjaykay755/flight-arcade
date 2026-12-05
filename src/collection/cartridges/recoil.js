(()=>{

// Batch stationary, untextured architecture without touching gameplay reference meshes.
function batchStatic(C,parents,skip=[]){
 const T=C.T,P=new T.Vector3(),N=new T.Vector3(),NM=new T.Matrix3(),excluded=new Set([...skip,...C.anchors.map(a=>a.marker)]);
 for(const parent of parents){
  const bins=new Map();
  for(const m of parent.children){
   const g=m.geometry,q=m.material;
   if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||m.children.length||excluded.has(m)||!g?.attributes?.position||!g.attributes.normal||!q?.isMeshStandardMaterial||q.transparent||q.opacity!==1||q.vertexColors||q.map||q.alphaMap||q.normalMap||q.roughnessMap||q.metalnessMap||q.emissiveMap||q.emissive.getHex()!==0)continue;
   const key=[q.side,q.roughness,q.metalness,q.fog,q.flatShading,m.receiveShadow,m.castShadow].join(':');
   if(!bins.has(key))bins.set(key,[]);bins.get(key).push(m);
  }
  for(const meshes of bins.values()){
   if(meshes.length<4)continue;
   const vertices=[],normals=[],colors=[],first=meshes[0],q=first.material;
   for(const m of meshes){
    m.updateMatrix();NM.getNormalMatrix(m.matrix);
    const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,ix=g.index,c=m.material.color;
    for(let i=0,end=ix?ix.count:p.count;i<end;i++){
     const j=ix?ix.getX(i):i;
     P.fromBufferAttribute(p,j).applyMatrix4(m.matrix);
     N.fromBufferAttribute(n,j).applyNormalMatrix(NM);
     vertices.push(P.x,P.y,P.z);normals.push(N.x,N.y,N.z);colors.push(c.r,c.g,c.b);
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
   geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   geo.computeBoundingSphere();
   const mat=new T.MeshStandardMaterial({side:q.side,roughness:q.roughness,metalness:q.metalness,fog:q.fog,flatShading:q.flatShading,vertexColors:true}),mesh=new T.Mesh(geo,mat);
   mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;parent.remove(...meshes);parent.add(mesh);
  }
 }
}

register({
 id:"recoil",title:"RECOIL",tagline:"POINT ONE WAY. FLY THE OTHER.",controls:["WASD + MOUSE / move & aim","LMB or F / impulse pulse","E / launch from pressure vents","Q / air brake","R / return to last dock"],sky:0xddc499,land:0xa99c66,grapple:false,emergency:false,playerColor:0xb06642,spawn:[0,1,-10],
 build(C){
  const {T,V,scene}=C,D=C.data;
  D.sectors=[];D.drones=[];D.waves=[];D.flue=[];D.route=[];
  const steel=0x405b59,cast=0x354846,bronze=0xb9804c,cream=0xe8d5aa,red=0xa9553f,turq=0x669785,amber=0xf4b970;
  const unitCylinder=new T.CylinderGeometry(1,1,1,12),ringGeo=new T.TorusGeometry(1,.1,8,30),round=new T.DodecahedronGeometry(1,0);
  const part=(g,geom,color,x,y,z,sx=1,sy=1,sz=1)=>{const m=C.mesh(g,geom,color,x,y,z);m.scale.set(sx,sy,sz);return m;};
  const pipe=(g,a,b,r,color=steel)=>{const v=V(...b).sub(V(...a)),m=part(g,unitCylinder,color,...V(...a).addScaledVector(v,.5).toArray(),r,v.length(),r);m.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return m};
  const deck=(g,x,z,w,l,h=.09,col=cream)=>C.box(g,[x,h/2,z],[w,h,l],col);
  const rim=(g,x,z,y,h,r)=>{part(g,unitCylinder,steel,x,y,z,r,h,r);for(const k of [-1,1])part(g,unitCylinder,bronze,x,y+k*h*.42,z,r*1.02,.18,r*1.02)};
  const guard=(g,x,z,n,L,dir=0)=>{const s=Math.sin(dir),c=Math.cos(dir);for(let k=0;k<=n;k++)C.box(g,[x+s*L*k/n,.68,z+c*L*k/n],[.15,1.35,.15],cast);for(const h of [.43,1.18]){const r=C.box(g,[x+s*L/2,h,z+c*L/2],[.11,.13,L],bronze);r.rotation.y=dir;}};
  const chimney=(g,x,z,h)=>{part(g,unitCylinder,red,x,h*.5,z,.87,h,.87);part(g,unitCylinder,cream,x,h-.48,z,.94,.55,.94);part(g,unitCylinder,cast,x,h+.07,z,.99,.19,.99);
    for(let j=0;j<7;j++){const m=part(g,round,0xc8b5a0,x,h+j*.8,z,.62,.53,.62);m.material.transparent=true;m.material.opacity=.26;D.flue.push({m,x,y:h,z,j})} };
  const station=[
   {x:0,y:0,z:0,rx:18,rz:17,label:"BRASS DOCK",fuse:[0,3.25,7],jet:[0,1,11.8]},
   {x:11,y:4,z:40,rx:19,rz:17,label:"COPPER FOUNDRY",fuse:[11,7.35,47],jet:[12,5,52.2]},
   {x:-2,y:9,z:83,rx:19,rz:17,label:"NORTH CONDENSER",fuse:[-2,12.35,89],jet:[-2,10,94]}
  ];
  for(let i=0;i<station.length;i++){
   const s=station[i],g=C.island({...s,theme:i%2?"industrial":"stone"});
   s.g=g;
   C.house(g,-9,-3,8.3,9.8,4.5,i===1?red:cream,steel);
   C.house(g,10,1,7.5,6.2,4.25,red,i===2?steel:0x797d65);
   for(const a of [-1,1])guard(g,a*4.55,-11,7,23,0);
   deck(g,0,-4,8.5,19,.11,0xcdb18c);
   for(let j=0;j<12;j++){const z=-11+j*1.74;for(const d of [-1,1])C.box(g,[d*4.04,.13,z],[.18,.08,.83],steel);}
   for(const xx of [-12,-8])chimney(g,xx,2,9+i*2);
   rim(g,10,6,2.18,4.2,2.18);
   C.solid(g,10,2.17,6,4.03,4.34,4.03);
   for(const x of [7.34,12.75]){pipe(g,[x,.4,6],[x,2.9,6],.29);pipe(g,[x,2.9,6],[10,2.9,6],.29);part(g,ringGeo,bronze,x,1.4,6.3,.42,.42,.42);}
   const bar=C.box(g,[0,4.9,7],[8,.44,.65],steel);
   for(const a of [-1,1]){
     rim(g,3.8*a,7,2.37,4.69,.21);
     pipe(g,[a*3.8,3.28,7],[a*2.14,4.82,7],.16,bronze);
     C.anchor(V(3.8*a,5.3,7),"Gantry",g);
   }
   s.target=V(...s.fuse);
   s.core=part(g,round,amber,0,3.25,7,.59,.74,.59);
   s.core.material=new T.MeshStandardMaterial({color:amber,emissive:0x8c3f17,emissiveIntensity:.6,roughness:.41});
   s.halo=C.ring(s.target.clone(),amber,1.16);s.halo.rotation.y=Math.PI;
   s.pad=V(...s.jet);
   const pad=C.ring(s.pad.clone().add(V(0,-.88,0)),turq,1.9);pad.rotation.x=-Math.PI/2;
   s.padMesh=pad;
   C.box(g,[s.pad.x-s.x,.06,s.pad.z-s.z],[4.43,.09,4.43],cast);
   for(const q of [-1,1]){C.box(g,[q*1.47,.19,s.pad.z-s.z],[.25,.08,2.36],cream);}
   if(i>0){
    const rail=new T.Group();rail.position.set(s.x-6,s.y+2,s.z-2);scene.add(rail);
    part(rail,round,red,0,0,0,.81,.66,.81);
    part(rail,unitCylinder,cast,0,0,0,.95,.16,.95);
    const halo=part(rail,ringGeo,amber,0,.29,0,.63,.63,.63);
    D.drones.push({g:rail,halo,home:rail.position.clone(),dead:false,v:V(),sector:i,phase:.7+i*2.51});
   }
   const c=new T.Group();scene.add(c);c.position.copy(s.pad);c.position.y= s.y;C.box(c,[0,.38,0],[.62,.76,.62],cast);const f=part(c,round,turq,0,1.04,0,.35,.48,.35);f.material=new T.MeshStandardMaterial({color:turq,emissive:0x345f50,emissiveIntensity:.45});
   c.position.x+=2.44;
  }
  const extra=C.island({x:32,y:-3,z:20,rx:9,rz:11,theme:"industrial"});
  C.house(extra,1,0,5.5,6,3,red,steel);chimney(extra,-4,3,9);chimney(extra,-2,4,7);
  const extra2=C.island({x:-34,y:2,z:60,rx:11,rz:8,theme:"stone"});for(const x of [-4,1,5])chimney(extra2,x,0,8+x*.25);
  for(let i=0;i<14;i++){const m=part(scene,ringGeo,0xffd38e,0,-80,0,.3,.3,.3);m.material=new T.MeshBasicMaterial({color:0xffce82,transparent:true,depthWrite:false});m.visible=false;D.waves.push({m,age:0,life:0,v:V()});}
  D.sectors=station;batchStatic(C,[...station.map(s=>s.g),extra,extra2],station.map(s=>s.core));
  C.setSpawn(V(0,1,-10));
 },
 start(C){const d=C.data;d.stage=0;d.time=0;d.cd=0;d.shots=0;d.bank=0;d.reset=0;d.saved=0;d.peak=0;d.routeT=0;d.flight=null;d.done=false;C.say("Pulse the amber fuse. Every shot kicks you backward.");},
 respawn(C){C.data.flight=null;C.data.bank=0;},
 step(C,dt){
  const d=C.data,{V}=C;if(d.done)return;
  d.time+=dt;d.cd=Math.max(0,d.cd-dt);d.bank=Math.max(0,d.bank-dt);d.peak=Math.max(d.peak,C.v.length());
  let s=d.sectors[d.stage];
  const ship=(p,vel)=>{const q=d.waves.find(q=>q.life<=0)||d.waves[0];q.m.position.copy(p);q.v.copy(vel);q.m.quaternion.setFromUnitVectors(V(0,0,1),vel.clone().normalize());q.m.visible=true;q.age=0;q.life=.46};
  for(const q of d.waves)if(q.life>0){q.life-=dt;q.age+=dt;q.m.position.addScaledVector(q.v,dt);q.m.scale.setScalar(.36+q.age*4.8);q.m.material.opacity=Math.max(0,q.life/.46);q.m.visible=q.life>0;}
  for(const q of d.flue){const t=(d.time*.57+q.j*.19)%1;q.m.position.set(q.x+2*t+Math.sin(q.z+t*4)*.5,q.y+t*8,q.z+.88*t);q.m.scale.setScalar(.62+t*1.05);q.m.rotation.y=t*2;q.m.material.opacity=Math.sin(t*Math.PI)*.29;}
  for(const e of d.drones){const q=e.g;if(!e.dead){
    const t=d.time+e.phase;
    if(e.v.lengthSq()>1){q.position.addScaledVector(e.v,dt);e.v.y-=12*dt;e.v.multiplyScalar(1-dt*.64);if(q.position.distanceTo(e.home)>13){e.dead=true;d.reset++;C.fx(q.position,0xedb571,20);C.sound(120,.17);C.say("PATROL DISPLACED");}}
    else q.position.set(e.home.x+Math.cos(t*1.03)*2.4,e.home.y+Math.sin(t*2.3)*.6,e.home.z+Math.sin(t*1.03)*4.5);
    q.rotation.y=t*1.3;e.halo.rotation.z=t*1.6;
    if(s&&e.sector===d.stage&&d.stage>0&&C.p.distanceTo(q.position)<1.8&&d.cd<.09){C.v.addScaledVector(C.p.clone().sub(q.position).normalize(),8);d.cd=.2;}
   }else{q.position.addScaledVector(e.v,dt);e.v.y-=11*dt;if(q.position.y<-25)q.visible=false;}
  }
  for(let k=0;k<d.sectors.length;k++){const r=d.sectors[k];r.core.rotation.y+=dt*1.2;r.halo.quaternion.setFromAxisAngle(V(0,1,0),Math.PI+d.time*.25);const pl=k===d.stage&&!r.on;r.core.visible=k===d.stage||!!r.on;r.halo.visible=k===d.stage;r.core.material.color.setHex(r.on?0x80c59f:0xffbc71);r.core.material.emissive.setHex(r.on?0x326a48:0x8c401a);r.halo.scale.setScalar(pl?1+.1*Math.sin(d.time*6):.87);}
  if(d.flight){
   const h=d.flight;h.life-=dt;
   const q=h.landing.clone().sub(C.p);q.y=0;const range=q.length();
   const want=q.normalize().multiplyScalar(Math.min(range*2.7,22.0));want.sub(C.v.clone().setY(0));
   if(!C.keys.has("KeyQ")&&h.life>.09)C.v.addScaledVector(want,dt*2.1);
   if(C.ground&&C.p.y>=h.next.y+.8&&h.life<1.08&&range<15){
    d.stage++;C.checkpoint(h.landing,0);d.flight=null;s=h.next;C.say("LANDED / "+s.label);
   }else if(h.life<-.70){d.flight=null;}
  }
  const f=C.dir(),canPhase=!d.flight&&C.p.distanceTo(s.target)<23&&!s.on;
  if(d.cd===0&&(C.click[0]||C.tap("KeyF"))){
   d.cd=.5;d.shots++;
   const dir=f.clone();
   const to=s.target.clone().sub(C.p),distance=to.length();
   // Gentle assist in the marked fuse cone; precision remains when aiming elsewhere.
   const normalized=to.clone().normalize(),lock=canPhase&&normalized.dot(dir)>.86;
   if(lock)dir.lerp(normalized,.84).normalize();
   const pulse=C.p.clone().addScaledVector(dir,1.1);ship(pulse,dir.clone().multiplyScalar(44));C.fx(pulse,0xffd594,10);C.sound(116,.16);
   C.v.addScaledVector(dir,C.ground?-13.8:-16.6);if(C.ground&&dir.y<-.19)C.v.y=Math.max(C.v.y,13.2);
   if(lock){s.on=true;d.saved++;C.fx(s.target,0xc6f5bf,24);C.sound(591,.19);C.say("FUSE ONLINE / "+s.label);}
   for(const e of d.drones){if(e.dead||e.sector!==d.stage)continue;const q=e.g.position.clone().sub(C.p);if(q.length()<26&&q.clone().normalize().dot(dir)>.855){e.v.copy(dir).multiplyScalar(23);e.v.y+=6;C.fx(e.g.position,0xf4c080,12);}}
  }
  if(C.keys.has("KeyQ")){C.v.x*=Math.exp(-dt*4.2);C.v.z*=Math.exp(-dt*4.2);if(C.v.y>2)C.v.y*=Math.exp(-dt*1.7);}
  if(s.on && d.stage===2 && C.p.distanceTo(s.pad)<4.6){d.done=true;C.win("FOUNDRY RESTARTED",d.shots+" impulses  /  "+d.reset+" patrols displaced  /  peak "+Math.round(d.peak)+" m/s");return;}
  if(s.on&&d.stage<2&&!d.flight&&d.bank===0&&C.tap("KeyE")&&C.p.distanceTo(s.pad)<5.0){
   const next=d.sectors[d.stage+1],landing=V(next.x,next.y+1,next.z-10),dir=landing.clone().sub(C.p);dir.y=0;dir.normalize();
   let launch=C.p.clone().addScaledVector(dir,-.95).add(V(0,-.45,0));ship(launch,dir.clone().multiplyScalar(-34).add(V(0,-18,0)));C.fx(s.pad,0xffc17a,26);C.sound(96,.22);
   C.v.copy(dir.multiplyScalar(20.9));C.v.y=17.5;d.bank=.9;d.flight={next,landing,life:1.56};
   C.say("COUNTERPULSE / "+next.label);
  }
  if(d.routeT>0){d.routeT-=dt;const pos=V(s.x,s.y+1,s.z-9),to=pos.sub(C.p);to.y=0;if(to.length()>5)C.v.addScaledVector(to.normalize(),dt*3);}
  d.pre=C.v.clone();if(d.bounceUntil===undefined)d.bounceUntil=0;
  const dest=d.flight?d.flight.landing:(s.on?s.pad:s.target);C.target(dest,d.flight?"LANDING DOCK":s.on?(d.stage===2?"EXTRACT":"VENT · E"):"FUSE · PULSE");
  d.qa={sector:d.stage,flight:!!d.flight,fuses:d.saved,shots:d.shots,patrols:d.reset,time:d.time};
  C.hud("FUSES",d.saved+" / 3",d.flight?"Air brake: Q / steer to the landing dock":s.on?(d.stage===2?"Reach the extraction pad":"At the vent: E to blast across"):(d.stage===0?"Aim at the amber fuse. LMB or F to pulse.":"Pulse this sector's amber fuse"));
 },
 after(C){const d=C.data;if(d&&!d.done&&!C.ground&&d.pre&&d.pre.length()>13&&d.bounceUntil!==undefined&&d.bounceUntil<C.t){
   let lost=C.V();if(Math.abs(d.pre.x)>6&&Math.abs(C.v.x)<Math.abs(d.pre.x)*.18)lost.x=-d.pre.x*.55;
   if(Math.abs(d.pre.z)>6&&Math.abs(C.v.z)<Math.abs(d.pre.z)*.18)lost.z=-d.pre.z*.55;
   if(lost.lengthSq()>11){C.v.add(lost);C.v.y=Math.max(C.v.y,3.4);d.bounceUntil=C.t+.32;C.sound(168,.11);C.fx(C.p,0xf8cea1,10);C.say("WALL BANK");}}
 }
});

})();
